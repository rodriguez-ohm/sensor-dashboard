import { Icon } from '@/components/icon/icon'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AlertFeed } from '@/components/dashboard/alert-feed'
import { DeviceCard } from '@/components/dashboard/device-card'
import { MetricCard } from '@/components/dashboard/metric-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { RealtimeChart } from '@/components/dashboard/realtime-chart'
import { TimeWindowSelect } from '@/components/dashboard/time-window-select'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DEVICES } from '@/domain/devices'
import {
  formatMetric,
  METRIC_KEYS,
  METRICS,
  metricKeySchema,
  type MetricKey,
} from '@/domain/metrics'
import { worst } from '@/domain/thresholds'
import { useNow } from '@/hooks/use-now'
import { averageSeries, buildSeries, latestTimestamp } from '@/lib/series'
import { useSensorStore } from '@/store/sensor-store'

const MINUTE = 60_000

export function OverviewPage() {
  const readings = useSensorStore((s) => s.readings)
  const deviceStatus = useSensorStore((s) => s.deviceStatus)
  const severities = useSensorStore((s) => s.severities)
  const thresholds = useSensorStore((s) => s.thresholds)
  const alerts = useSensorStore((s) => s.alerts)
  const now = useNow()
  const [metric, setMetric] = useState<MetricKey>('temperature')
  const [windowMs, setWindowMs] = useState(5 * MINUTE)

  const latest = latestTimestamp(readings)
  const onlineIds = DEVICES.filter((d) => deviceStatus[d.id]?.online).map((d) => d.id)

  const kpis = METRIC_KEYS.map((key) => {
    const history = averageSeries(readings, key, latest - MINUTE)
    const first = history[0]
    const last = history.at(-1)
    return {
      key,
      history,
      value: last?.value ?? null,
      delta: first && last && history.length > 5 ? last.value - first.value : null,
      severity: worst(onlineIds.map((id) => severities[id]?.[key] ?? 'normal')),
    }
  })

  const series = useMemo(
    () => buildSeries(readings, metric, latest - windowMs),
    [readings, metric, latest, windowMs],
  )

  const current = kpis.find((k) => k.key === metric)
  const summary = current?.value
    ? `${METRICS[metric].label} media actual ${formatMetric(metric, current.value)} en ${onlineIds.length} dispositivos.`
    : 'Sin datos todavía.'

  return (
    <>
      <PageHeader
        title="Resumen"
        description={`${onlineIds.length} de ${DEVICES.length} dispositivos en línea · actualización cada segundo`}
      />

      <section aria-label="Indicadores" className="grid gap-4 md:grid-cols-3">
        {kpis.map((k) => (
          <MetricCard
            key={k.key}
            metric={k.key}
            value={k.value}
            delta={k.delta}
            severity={k.severity}
            history={k.history}
          />
        ))}
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Tiempo real</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Tabs value={metric} onValueChange={(v) => setMetric(metricKeySchema.parse(v))}>
                <TabsList aria-label="Métrica">
                  {METRIC_KEYS.map((key) => (
                    <TabsTrigger key={key} value={key}>
                      {METRICS[key].label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              <TimeWindowSelect value={windowMs} onChange={setWindowMs} />
            </div>
          </CardHeader>
          <CardContent>
            <RealtimeChart
              metric={metric}
              data={series}
              deviceIds={DEVICES.map((d) => d.id)}
              threshold={thresholds[metric]}
              summary={summary}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimas alertas</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/alertas">
                  Ver todas <Icon name="arrow-right" aria-hidden />
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <AlertFeed alerts={alerts.slice(0, 6)} />
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="devices-title" className="mt-6">
        <h2 id="devices-title" className="mb-3 text-lg font-semibold">
          Dispositivos
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {DEVICES.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              status={deviceStatus[device.id] ?? { online: false, lastSeen: null }}
              latest={readings[device.id]?.at(-1)}
              severities={severities[device.id]}
              now={now}
            />
          ))}
        </div>
      </section>
    </>
  )
}
