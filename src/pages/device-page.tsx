import { formatDistanceStrict } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState } from 'react'
import { useParams } from 'react-router'
import { PageHeader } from '@/components/dashboard/page-header'
import { RealtimeChart } from '@/components/dashboard/realtime-chart'
import { SeverityBadge } from '@/components/dashboard/severity-badge'
import { TimeWindowSelect } from '@/components/dashboard/time-window-select'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { findDevice } from '@/domain/devices'
import { formatMetric, METRIC_KEYS, METRICS } from '@/domain/metrics'
import { computeStats, withinWindow } from '@/domain/stats'
import { useNow } from '@/hooks/use-now'
import { buildSeries } from '@/lib/series'
import { cn } from '@/lib/utils'
import { useSensorStore } from '@/store/sensor-store'
import { NotFoundPage } from './not-found-page'

export function DevicePage() {
  const { deviceId = '' } = useParams()
  const device = findDevice(deviceId)
  const readings = useSensorStore((s) => s.readings[deviceId])
  const status = useSensorStore((s) => s.deviceStatus[deviceId])
  const severities = useSensorStore((s) => s.severities[deviceId])
  const thresholds = useSensorStore((s) => s.thresholds)
  const now = useNow()
  const [windowMs, setWindowMs] = useState(300_000)

  if (!device || !readings) return <NotFoundPage />

  const latest = readings.at(-1)?.timestamp ?? 0
  const visible = withinWindow(readings, windowMs, latest)
  const lastSeen = status?.lastSeen

  return (
    <>
      <PageHeader
        title={device.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {device.zone} · <span className="font-mono text-xs">{device.id}</span>
            <Badge
              variant="outline"
              className={cn(status?.online ? 'text-success' : 'text-muted-foreground')}
            >
              {status?.online ? 'En línea' : 'Sin conexión'}
            </Badge>
            {lastSeen && (
              <span>
                Última lectura hace{' '}
                {formatDistanceStrict(lastSeen, Math.max(now, lastSeen), { locale: es })}
              </span>
            )}
          </span>
        }
        actions={<TimeWindowSelect value={windowMs} onChange={setWindowMs} />}
      />

      <div className="grid gap-4">
        {METRIC_KEYS.map((metric) => {
          const stats = computeStats(visible, metric)
          const data = buildSeries({ [device.id]: readings }, metric, latest - windowMs)
          const summary = stats
            ? `${METRICS[metric].label}: actual ${formatMetric(metric, stats.last)}, mínimo ${formatMetric(metric, stats.min)}, máximo ${formatMetric(metric, stats.max)}, media ${formatMetric(metric, stats.avg)}.`
            : 'Sin datos todavía.'
          return (
            <Card key={metric}>
              <CardHeader>
                <CardTitle>{METRICS[metric].label}</CardTitle>
                <CardAction>
                  <SeverityBadge severity={severities?.[metric] ?? 'normal'} />
                </CardAction>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-[1fr_12rem]">
                <RealtimeChart
                  metric={metric}
                  data={data}
                  deviceIds={[device.id]}
                  threshold={thresholds[metric]}
                  summary={summary}
                  height={240}
                />
                <dl className="grid grid-cols-2 gap-3 text-sm lg:grid-cols-1">
                  {(
                    [
                      ['Actual', stats?.last],
                      ['Mínimo', stats?.min],
                      ['Máximo', stats?.max],
                      ['Media', stats?.avg],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label} className="bg-muted/50 rounded-md px-3 py-2">
                      <dt className="text-muted-foreground text-xs">{label}</dt>
                      <dd className="font-semibold tabular-nums">
                        {value === undefined ? '—' : formatMetric(metric, value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </>
  )
}
