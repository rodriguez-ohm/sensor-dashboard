import { Badge } from '@/components/ui/badge'
import type { Severity } from '@/domain/schemas'
import { cn } from '@/lib/utils'

const CONFIG: Record<Severity, { label: string; className: string }> = {
  normal: { label: 'Normal', className: 'bg-success/15 text-success' },
  warning: { label: 'Advertencia', className: 'bg-warning/20 text-warning' },
  critical: { label: 'Crítico', className: 'bg-destructive/15 text-destructive' },
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const { label, className: color } = CONFIG[severity]
  return (
    <Badge variant="secondary" className={cn(color, className)}>
      {label}
    </Badge>
  )
}
