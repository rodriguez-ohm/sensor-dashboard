import type { Device } from '@/domain/schemas'
import type { MetricKey } from '@/domain/metrics'
import type { SensorSource, SourceEvent, SourceListener } from './types'

interface Channel {
  base: number
  noise: number
  pull: number
  min: number
  max: number
  anomaly: { probability: number; delta: number }
}

type Profile = Record<MetricKey, Channel>

const PROFILES: Record<string, Partial<Record<MetricKey, number>>> = {
  'esp32-linea-a': { temperature: 27, humidity: 45 },
  'esp32-servidores': { temperature: 22, humidity: 38 },
  'esp32-invernadero': { temperature: 26, humidity: 70 },
  'esp32-almacen': { temperature: 18, humidity: 55 },
}

function buildProfile(deviceId: string): Profile {
  const base = PROFILES[deviceId] ?? {}
  return {
    temperature: {
      base: base.temperature ?? 24,
      noise: 0.25,
      pull: 0.04,
      min: -40,
      max: 125,
      anomaly: { probability: 0.006, delta: 9 },
    },
    humidity: {
      base: base.humidity ?? 50,
      noise: 0.8,
      pull: 0.04,
      min: 0,
      max: 100,
      anomaly: { probability: 0.004, delta: 22 },
    },
    voltage: {
      base: 3.3,
      noise: 0.015,
      pull: 0.15,
      min: 0,
      max: 5.5,
      anomaly: { probability: 0.005, delta: -0.4 },
    },
  }
}

interface DeviceState {
  device: Device
  profile: Profile
  values: Record<MetricKey, number>
  online: boolean
}

export interface SimulatedSourceOptions {
  intervalMs?: number
  connectDelayMs?: number
  offlineProbability?: number
  reconnectProbability?: number
  random?: () => number
}

const round = (v: number, decimals: number) => Math.round(v * 10 ** decimals) / 10 ** decimals

/** Emulates a fleet of ESP32 nodes: smooth drift, noise, occasional anomalies and dropouts. */
export class SimulatedSource implements SensorSource {
  private listeners = new Set<SourceListener>()
  private timers: ReturnType<typeof setTimeout>[] = []
  private interval: ReturnType<typeof setInterval> | null = null
  private states: DeviceState[]
  private readonly options: Required<SimulatedSourceOptions>

  constructor(devices: Device[], options: SimulatedSourceOptions = {}) {
    this.options = {
      intervalMs: 1000,
      connectDelayMs: 800,
      offlineProbability: 0.0015,
      reconnectProbability: 0.08,
      random: Math.random,
      ...options,
    }
    this.states = devices.map((device) => {
      const profile = buildProfile(device.id)
      return {
        device,
        profile,
        online: true,
        values: {
          temperature: profile.temperature.base,
          humidity: profile.humidity.base,
          voltage: profile.voltage.base,
        },
      }
    })
  }

  subscribe(listener: SourceListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  connect(): void {
    if (this.interval) return
    this.emit({ type: 'status', status: 'connecting' })
    const timer = setTimeout(() => {
      this.emit({ type: 'status', status: 'connected' })
      this.tick()
      this.interval = setInterval(() => this.tick(), this.options.intervalMs)
    }, this.options.connectDelayMs)
    this.timers.push(timer)
  }

  disconnect(): void {
    this.timers.forEach(clearTimeout)
    this.timers = []
    if (this.interval) clearInterval(this.interval)
    this.interval = null
    this.emit({ type: 'status', status: 'disconnected' })
  }

  private emit(event: SourceEvent) {
    this.listeners.forEach((listener) => listener(event))
  }

  private tick() {
    const timestamp = Date.now()
    const { random, offlineProbability, reconnectProbability } = this.options

    for (const state of this.states) {
      const { device } = state
      if (!state.online) {
        if (random() < reconnectProbability) {
          state.online = true
          this.emit({ type: 'device', deviceId: device.id, online: true, timestamp })
        } else continue
      } else if (random() < offlineProbability) {
        state.online = false
        this.emit({ type: 'device', deviceId: device.id, online: false, timestamp })
        continue
      }

      for (const key of Object.keys(state.profile) as MetricKey[]) {
        const ch = state.profile[key]
        const current = state.values[key]
        let next = current + (ch.base - current) * ch.pull + (random() * 2 - 1) * ch.noise
        if (random() < ch.anomaly.probability) next += ch.anomaly.delta
        state.values[key] = Math.min(ch.max, Math.max(ch.min, next))
      }

      this.emit({
        type: 'reading',
        payload: {
          deviceId: device.id,
          timestamp,
          temperature: round(state.values.temperature, 2),
          humidity: round(state.values.humidity, 2),
          voltage: round(state.values.voltage, 3),
        },
      })
    }
  }
}
