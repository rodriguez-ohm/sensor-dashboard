import { Icon } from '@/components/icon/icon'
import { formatDistanceStrict } from 'date-fns'
import { es } from 'date-fns/locale'
import { Link } from 'react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { METRIC_KEYS, METRICS, formatMetric } from '@/domain/metrics'
import type { Device, Reading, Severity } from '@/domain/schemas'
import { worst } from '@/domain/thresholds'
import type { DeviceStatus } from '@/store/sensor-store'
import { cn } from '@/lib/utils'
import { OnlineBadge } from './online-badge'
import { SeverityBadge } from './severity-badge'

interface DeviceCardProps {
  device: Device
  status: DeviceStatus
  latest: Reading | undefined
  severities: Record<string, Severity> | undefined
  now: number
}

export function DeviceCard({ device, status, latest, severities, now }: DeviceCardProps) {
  const severity = worst(Object.values(severities ?? {}))
  return (
    <Card className="group focus-within:ring-ring relative gap-3 transition-shadow focus-within:ring-2 hover:shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">
              <Link
                to={`/dispositivos/${device.id}`}
                className="outline-none after:absolute after:inset-0"
              >
                {device.name}
              </Link>
            </CardTitle>
            <CardDescription>
              {device.zone} · <span className="font-mono text-xs">{device.id}</span>
            </CardDescription>
          </div>
          <Icon
            name="chevron-right"
            className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OnlineBadge online={status.online} />
          {status.online && <SeverityBadge severity={severity} />}
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-3 gap-2 text-sm">
          {METRIC_KEYS.map((key) => (
            <div key={key}>
              <dt className="sr-only">{METRICS[key].label}</dt>
              <dd
                className={cn(
                  'tabular-nums',
                  severities?.[key] === 'warning' &&
                    'decoration-warning font-semibold underline decoration-2 underline-offset-4',
                  severities?.[key] === 'critical' &&
                    'decoration-critical font-semibold underline decoration-2 underline-offset-4',
                )}
              >
                {latest ? formatMetric(key, latest[key]) : '—'}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-muted-foreground mt-3 text-xs">
          {status.lastSeen
            ? `Última lectura hace ${formatDistanceStrict(status.lastSeen, Math.max(now, status.lastSeen), { locale: es })}`
            : 'Esperando datos…'}
        </p>
      </CardContent>
    </Card>
  )
}
