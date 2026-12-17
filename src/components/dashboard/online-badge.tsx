import { WifiHighIcon, WifiSlashIcon } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function OnlineBadge({ online }: { online: boolean }) {
  const Icon = online ? WifiHighIcon : WifiSlashIcon
  return (
    <Badge variant="outline" className={cn(online ? 'text-success' : 'text-muted-foreground')}>
      <Icon weight="duotone" aria-hidden />
      {online ? 'En línea' : 'Sin conexión'}
    </Badge>
  )
}
