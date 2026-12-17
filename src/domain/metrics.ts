import { z } from 'zod'

export const METRIC_KEYS = ['temperature', 'humidity', 'voltage'] as const

export const metricKeySchema = z.enum(METRIC_KEYS)
export type MetricKey = z.infer<typeof metricKeySchema>

export interface MetricDefinition {
  key: MetricKey
  label: string
  unit: string
  decimals: number
}

export const METRICS: Record<MetricKey, MetricDefinition> = {
  temperature: { key: 'temperature', label: 'Temperatura', unit: '°C', decimals: 1 },
  humidity: { key: 'humidity', label: 'Humedad', unit: '%', decimals: 1 },
  voltage: { key: 'voltage', label: 'Voltaje', unit: 'V', decimals: 2 },
}

export function formatMetric(key: MetricKey, value: number): string {
  const { decimals, unit } = METRICS[key]
  return `${value.toFixed(decimals)} ${unit}`
}
