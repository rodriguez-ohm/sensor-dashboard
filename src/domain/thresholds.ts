import type { Severity, Threshold, Thresholds } from './schemas'

export const DEFAULT_THRESHOLDS: Thresholds = {
  temperature: { direction: 'above', warning: 30, critical: 35 },
  humidity: { direction: 'above', warning: 80, critical: 90 },
  voltage: { direction: 'below', warning: 3.15, critical: 3.0 },
}

export function evaluate(value: number, threshold: Threshold): Severity {
  const exceeds = (limit: number) =>
    threshold.direction === 'above' ? value >= limit : value <= limit
  if (exceeds(threshold.critical)) return 'critical'
  if (exceeds(threshold.warning)) return 'warning'
  return 'normal'
}

const RANK: Record<Severity, number> = { normal: 0, warning: 1, critical: 2 }

export function worst(severities: Severity[]): Severity {
  return severities.reduce<Severity>((acc, s) => (RANK[s] > RANK[acc] ? s : acc), 'normal')
}

export function isEscalation(previous: Severity, next: Severity): boolean {
  return RANK[next] > RANK[previous]
}
