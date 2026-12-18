import { Icon } from '@/components/icon/icon'
import type { IconName } from '@/components/icon/glyphs'
import { Badge } from '@/components/ui/badge'
import type { Severity } from '@/domain/schemas'
import { cn } from '@/lib/utils'

const CONFIG: Record<Severity, { label: string; className: string; icon: IconName }> = {
  normal: { label: 'Normal', className: 'bg-success/15 text-success', icon: 'success' },
  warning: { label: 'Advertencia', className: 'bg-warning/20 text-warning', icon: 'warning' },
  critical: { label: 'Crítico', className: 'bg-destructive/15 text-destructive', icon: 'critical' },
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const { label, className: color, icon } = CONFIG[severity]
  return (
    <Badge variant="secondary" className={cn(color, className)}>
      <Icon name={icon} />
      {label}
    </Badge>
  )
}
