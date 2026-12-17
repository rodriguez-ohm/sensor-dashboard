import { CheckCircleIcon, WarningIcon, WarningOctagonIcon, type Icon } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
import type { Severity } from '@/domain/schemas'
import { cn } from '@/lib/utils'

const CONFIG: Record<Severity, { label: string; className: string; icon: Icon }> = {
  normal: { label: 'Normal', className: 'bg-success/15 text-success', icon: CheckCircleIcon },
  warning: { label: 'Advertencia', className: 'bg-warning/20 text-warning', icon: WarningIcon },
  critical: {
    label: 'Crítico',
    className: 'bg-destructive/15 text-destructive',
    icon: WarningOctagonIcon,
  },
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const { label, className: color, icon: Icon } = CONFIG[severity]
  return (
    <Badge variant="secondary" className={cn(color, className)}>
      <Icon weight="duotone" aria-hidden />
      {label}
    </Badge>
  )
}
