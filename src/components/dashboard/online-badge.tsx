import { Icon } from '@/components/icon/icon'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function OnlineBadge({ online }: { online: boolean }) {
  return (
    <Badge variant="outline" className={cn(online ? 'text-success' : 'text-muted-foreground')}>
      <Icon name={online ? 'online' : 'offline'} />
      {online ? 'En línea' : 'Sin conexión'}
    </Badge>
  )
}
