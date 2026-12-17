import { ArrowCounterClockwiseIcon, FloppyDiskIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/page-header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { METRIC_KEYS, METRICS, type MetricKey } from '@/domain/metrics'
import { thresholdsSchema, type Thresholds } from '@/domain/schemas'
import { DEFAULT_THRESHOLDS } from '@/domain/thresholds'
import { useSensorStore } from '@/store/sensor-store'

type Field = 'warning' | 'critical'
type FormValues = Record<MetricKey, Record<Field, string>>
type FormErrors = Partial<Record<`${MetricKey}.${Field}`, string>>

const toForm = (t: Thresholds): FormValues =>
  Object.fromEntries(
    METRIC_KEYS.map((k) => [k, { warning: String(t[k].warning), critical: String(t[k].critical) }]),
  ) as FormValues

const parseNumber = (v: string) => (v.trim() === '' ? NaN : Number(v.replace(',', '.')))

export function SettingsPage() {
  const thresholds = useSensorStore((s) => s.thresholds)
  const setThresholds = useSensorStore((s) => s.setThresholds)
  const [values, setValues] = useState<FormValues>(() => toForm(thresholds))
  const [errors, setErrors] = useState<FormErrors>({})

  const update = (metric: MetricKey, field: Field, value: string) =>
    setValues((v) => ({ ...v, [metric]: { ...v[metric], [field]: value } }))

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const candidate = Object.fromEntries(
      METRIC_KEYS.map((k) => [
        k,
        {
          direction: thresholds[k].direction,
          warning: parseNumber(values[k].warning),
          critical: parseNumber(values[k].critical),
        },
      ]),
    )
    const result = thresholdsSchema.safeParse(candidate)
    if (!result.success) {
      const next: FormErrors = {}
      for (const issue of result.error.issues) {
        const [metric, field] = issue.path
        next[`${String(metric) as MetricKey}.${String(field) as Field}`] = issue.message
      }
      setErrors(next)
      toast.error('Revisa los umbrales marcados')
      return
    }
    setErrors({})
    setThresholds(result.data)
    toast.success('Umbrales guardados')
  }

  const onReset = () => {
    setThresholds(DEFAULT_THRESHOLDS)
    setValues(toForm(DEFAULT_THRESHOLDS))
    setErrors({})
    toast.info('Umbrales restablecidos')
  }

  return (
    <>
      <PageHeader
        title="Configuración"
        description="Umbrales de alerta por métrica. Se guardan en este navegador."
      />
      <form onSubmit={onSubmit} noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Umbrales de alerta</CardTitle>
            <CardDescription>
              Se genera una alerta cuando una lectura alcanza el umbral. El crítico debe ser más
              extremo que el de advertencia.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-3">
            {METRIC_KEYS.map((metric) => {
              const { label, unit } = METRICS[metric]
              const direction =
                thresholds[metric].direction === 'above' ? 'por encima de' : 'por debajo de'
              return (
                <fieldset key={metric} className="grid gap-3 rounded-lg border p-4">
                  <legend className="px-1 text-sm font-medium">
                    {label} ({unit})
                  </legend>
                  <p className="text-muted-foreground text-xs">Alerta {direction} los valores:</p>
                  {(['warning', 'critical'] as const).map((field) => {
                    const id = `${metric}-${field}`
                    const error = errors[`${metric}.${field}`]
                    return (
                      <div key={field} className="grid gap-1.5">
                        <Label htmlFor={id}>
                          {field === 'warning' ? 'Advertencia' : 'Crítico'}
                        </Label>
                        <Input
                          id={id}
                          inputMode="decimal"
                          value={values[metric][field]}
                          onChange={(e) => update(metric, field, e.target.value)}
                          aria-invalid={!!error}
                          aria-describedby={error ? `${id}-error` : undefined}
                        />
                        {error && (
                          <p id={`${id}-error`} className="text-destructive text-xs">
                            {error}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </fieldset>
              )
            })}
          </CardContent>
          <CardFooter className="flex justify-end gap-2 border-t">
            <Button type="button" variant="outline" onClick={onReset}>
              <ArrowCounterClockwiseIcon aria-hidden /> Restablecer
            </Button>
            <Button type="submit">
              <FloppyDiskIcon aria-hidden /> Guardar
            </Button>
          </CardFooter>
        </Card>
      </form>
    </>
  )
}
