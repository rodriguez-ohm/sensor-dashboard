import type { MetricKey } from './metrics'
import type { Reading } from './schemas'

export interface Stats {
  min: number
  max: number
  avg: number
  last: number
}

export function computeStats(readings: Reading[], metric: MetricKey): Stats | null {
  const last = readings.at(-1)
  if (!last) return null
  let min = Infinity
  let max = -Infinity
  let sum = 0
  for (const r of readings) {
    const v = r[metric]
    if (v < min) min = v
    if (v > max) max = v
    sum += v
  }
  return { min, max, avg: sum / readings.length, last: last[metric] }
}

export function withinWindow(readings: Reading[], windowMs: number, now: number): Reading[] {
  const from = now - windowMs
  const start = readings.findIndex((r) => r.timestamp >= from)
  return start === -1 ? [] : readings.slice(start)
}

export const TIME_WINDOWS = [
  { value: '60000', label: '1 min' },
  { value: '300000', label: '5 min' },
  { value: '900000', label: '15 min' },
] as const
