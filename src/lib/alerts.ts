import { formatMetric, METRICS } from '@/domain/metrics'
import type { Alert } from '@/domain/schemas'

export function alertDescription(alert: Alert): string {
  if (alert.metric === 'connectivity') return 'Dispositivo sin conexión'
  const label = METRICS[alert.metric].label
  return alert.value === null ? label : `${label}: ${formatMetric(alert.metric, alert.value)}`
}
