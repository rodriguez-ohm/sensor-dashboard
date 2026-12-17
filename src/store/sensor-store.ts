import { z } from 'zod'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { DEVICES } from '@/domain/devices'
import { METRIC_KEYS, type MetricKey } from '@/domain/metrics'
import {
  alertSchema,
  readingSchema,
  thresholdsSchema,
  type Alert,
  type Reading,
  type Severity,
  type Thresholds,
} from '@/domain/schemas'
import { DEFAULT_THRESHOLDS, evaluate, isEscalation } from '@/domain/thresholds'
import type { ConnectionStatus } from '@/services/sources/types'

export const BUFFER_SIZE = 900
export const MAX_ALERTS = 500

export interface DeviceStatus {
  online: boolean
  lastSeen: number | null
}

interface SensorState {
  connection: ConnectionStatus
  paused: boolean
  readings: Record<string, Reading[]>
  deviceStatus: Record<string, DeviceStatus>
  severities: Record<string, Record<MetricKey, Severity>>
  alerts: Alert[]
  rejected: number
  thresholds: Thresholds

  ingest: (payload: unknown) => void
  setConnection: (status: ConnectionStatus) => void
  setDeviceOnline: (deviceId: string, online: boolean, timestamp: number) => void
  togglePaused: () => void
  acknowledgeAlert: (id: string) => void
  acknowledgeAll: () => void
  clearAlerts: () => void
  setThresholds: (thresholds: Thresholds) => void
  resetThresholds: () => void
}

const normalSeverities = (): Record<MetricKey, Severity> => ({
  temperature: 'normal',
  humidity: 'normal',
  voltage: 'normal',
})

const initialData = () => ({
  connection: 'disconnected' as ConnectionStatus,
  paused: false,
  readings: Object.fromEntries(DEVICES.map((d) => [d.id, [] as Reading[]])),
  deviceStatus: Object.fromEntries(
    DEVICES.map((d) => [d.id, { online: false, lastSeen: null } as DeviceStatus]),
  ),
  severities: Object.fromEntries(DEVICES.map((d) => [d.id, normalSeverities()])),
  alerts: [] as Alert[],
  rejected: 0,
})

const persistedSchema = z.object({
  thresholds: thresholdsSchema,
  alerts: z.array(alertSchema).max(MAX_ALERTS).catch([]),
})

let alertSeq = 0
const nextAlertId = () => `al-${Date.now().toString(36)}-${(alertSeq++).toString(36)}`

export const useSensorStore = create<SensorState>()(
  persist(
    (set, get) => ({
      ...initialData(),
      thresholds: DEFAULT_THRESHOLDS,

      ingest: (payload) => {
        if (get().paused) return
        const parsed = readingSchema.safeParse(payload)
        if (!parsed.success) {
          set((s) => ({ rejected: s.rejected + 1 }))
          return
        }
        const reading = parsed.data
        const { thresholds, severities, readings, alerts } = get()
        const previous = severities[reading.deviceId] ?? normalSeverities()
        const next = { ...previous }
        const newAlerts: Alert[] = []

        for (const metric of METRIC_KEYS) {
          const threshold = thresholds[metric]
          const severity = evaluate(reading[metric], threshold)
          next[metric] = severity
          if (severity !== 'normal' && isEscalation(previous[metric], severity)) {
            newAlerts.push({
              id: nextAlertId(),
              deviceId: reading.deviceId,
              metric,
              severity,
              value: reading[metric],
              threshold: threshold[severity],
              timestamp: reading.timestamp,
              acknowledged: false,
            })
          }
        }

        const buffer = readings[reading.deviceId] ?? []
        set((s) => ({
          readings: {
            ...readings,
            [reading.deviceId]: [...buffer.slice(-(BUFFER_SIZE - 1)), reading],
          },
          severities: { ...severities, [reading.deviceId]: next },
          deviceStatus: {
            ...s.deviceStatus,
            [reading.deviceId]: { online: true, lastSeen: reading.timestamp },
          },
          alerts: newAlerts.length ? [...newAlerts, ...alerts].slice(0, MAX_ALERTS) : alerts,
        }))
      },

      setConnection: (connection) => set({ connection }),

      setDeviceOnline: (deviceId, online, timestamp) =>
        set((s) => {
          const status = s.deviceStatus[deviceId] ?? { online: false, lastSeen: null }
          const alerts = online
            ? s.alerts
            : [
                {
                  id: nextAlertId(),
                  deviceId,
                  metric: 'connectivity' as const,
                  severity: 'warning' as const,
                  value: null,
                  threshold: null,
                  timestamp,
                  acknowledged: false,
                },
                ...s.alerts,
              ].slice(0, MAX_ALERTS)
          return { deviceStatus: { ...s.deviceStatus, [deviceId]: { ...status, online } }, alerts }
        }),

      togglePaused: () => set((s) => ({ paused: !s.paused })),

      acknowledgeAlert: (id) =>
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
        })),

      acknowledgeAll: () =>
        set((s) => ({ alerts: s.alerts.map((a) => ({ ...a, acknowledged: true })) })),

      clearAlerts: () => set({ alerts: [] }),

      setThresholds: (thresholds) => set({ thresholds: thresholdsSchema.parse(thresholds) }),

      resetThresholds: () => set({ thresholds: DEFAULT_THRESHOLDS }),
    }),
    {
      name: 'sensor-dashboard:settings',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ thresholds: s.thresholds, alerts: s.alerts }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted)
        return parsed.success ? { ...current, ...parsed.data } : current
      },
    },
  ),
)

export function resetSensorStore() {
  useSensorStore.setState({ ...initialData(), thresholds: DEFAULT_THRESHOLDS })
}
