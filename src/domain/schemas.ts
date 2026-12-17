import { z } from 'zod'
import { metricKeySchema } from './metrics'

export const readingSchema = z.object({
  deviceId: z.string().min(1),
  timestamp: z.number().int().positive(),
  temperature: z.number().min(-40).max(125),
  humidity: z.number().min(0).max(100),
  voltage: z.number().min(0).max(5.5),
})
export type Reading = z.infer<typeof readingSchema>

export const deviceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  zone: z.string().min(1),
})
export type Device = z.infer<typeof deviceSchema>

export const severitySchema = z.enum(['normal', 'warning', 'critical'])
export type Severity = z.infer<typeof severitySchema>

export const thresholdSchema = z
  .object({
    direction: z.enum(['above', 'below']),
    warning: z.number({ error: 'Introduce un número' }),
    critical: z.number({ error: 'Introduce un número' }),
  })
  .refine((t) => (t.direction === 'above' ? t.critical > t.warning : t.critical < t.warning), {
    path: ['critical'],
    error: 'El umbral crítico debe ser más extremo que el de advertencia',
  })
export type Threshold = z.infer<typeof thresholdSchema>

export const thresholdsSchema = z.record(metricKeySchema, thresholdSchema)
export type Thresholds = z.infer<typeof thresholdsSchema>

export const alertSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  metric: z.union([metricKeySchema, z.literal('connectivity')]),
  severity: severitySchema.exclude(['normal']),
  value: z.number().nullable(),
  threshold: z.number().nullable(),
  timestamp: z.number(),
  acknowledged: z.boolean(),
})
export type Alert = z.infer<typeof alertSchema>
export type AlertSeverity = Alert['severity']
