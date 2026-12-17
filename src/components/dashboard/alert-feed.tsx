import { BellSlashIcon } from '@phosphor-icons/react'
import { format } from 'date-fns'
import { findDevice } from '@/domain/devices'
import type { Alert } from '@/domain/schemas'
import { alertDescription } from '@/lib/alerts'
import { cn } from '@/lib/utils'
import { SeverityBadge } from './severity-badge'

export function AlertFeed({ alerts }: { alerts: Alert[] }) {
  if (alerts.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-sm">
        <BellSlashIcon weight="duotone" className="size-6" aria-hidden />
        Sin alertas recientes
      </div>
    )
  }
  return (
    <ul className="divide-y" aria-label="Últimas alertas">
      {alerts.map((alert) => (
        <li
          key={alert.id}
          className={cn('flex items-start gap-3 py-3', alert.acknowledged && 'opacity-60')}
        >
          <SeverityBadge severity={alert.severity} className="mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{alertDescription(alert)}</p>
            <p className="text-muted-foreground truncate text-xs">
              {findDevice(alert.deviceId)?.name ?? alert.deviceId}
            </p>
          </div>
          <time
            dateTime={new Date(alert.timestamp).toISOString()}
            className="text-muted-foreground shrink-0 text-xs tabular-nums"
          >
            {format(alert.timestamp, 'HH:mm:ss')}
          </time>
        </li>
      ))}
    </ul>
  )
}
