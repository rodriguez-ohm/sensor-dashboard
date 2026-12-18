import { Badge } from '@/components/ui/badge'
import type { Severity } from '@/domain/schemas'
import { cn } from '@/lib/utils'

const CONFIG: Record<Severity, { label: string; className: string }> = {
  normal: { label: 'Normal', className: 'bg-ok text-ok-foreground' },
  warning: { label: 'Advertencia', className: 'bg-warning text-warning-foreground' },
  critical: { label: 'Crítico', className: 'bg-critical text-critical-foreground' },
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const { label, className: color } = CONFIG[severity]
  return <Badge className={cn(color, className)}>{label}</Badge>
}
