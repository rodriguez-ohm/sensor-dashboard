import type { MetricKey } from '@/domain/metrics'
import type { Reading } from '@/domain/schemas'

export type SeriesRow = { timestamp: number } & Record<string, number>

export function latestTimestamp(readings: Record<string, Reading[]>): number {
  let latest = 0
  for (const list of Object.values(readings)) {
    const ts = list.at(-1)?.timestamp ?? 0
    if (ts > latest) latest = ts
  }
  return latest
}

/** One row per timestamp with a column per device. */
export function buildSeries(
  readings: Record<string, Reading[]>,
  metric: MetricKey,
  from: number,
): SeriesRow[] {
  const rows = new Map<number, SeriesRow>()
  for (const [deviceId, list] of Object.entries(readings)) {
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i]!
      if (r.timestamp < from) break
      const row = rows.get(r.timestamp) ?? ({ timestamp: r.timestamp } as SeriesRow)
      row[deviceId] = r[metric]
      rows.set(r.timestamp, row)
    }
  }
  return [...rows.values()].sort((a, b) => a.timestamp - b.timestamp)
}

/** Fleet average per timestamp. */
export function averageSeries(
  readings: Record<string, Reading[]>,
  metric: MetricKey,
  from: number,
): { timestamp: number; value: number }[] {
  return buildSeries(readings, metric, from).map(({ timestamp, ...devices }) => {
    const values = Object.values(devices)
    return { timestamp, value: values.reduce((a, b) => a + b, 0) / values.length }
  })
}
