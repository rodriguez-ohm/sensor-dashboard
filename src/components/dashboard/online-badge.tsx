import { Badge } from '@/components/ui/badge'

export function OnlineBadge({ online }: { online: boolean }) {
  return online ? (
    <Badge className="bg-ok text-ok-foreground">En línea</Badge>
  ) : (
    <Badge variant="outline" className="text-muted-foreground">
      Sin conexión
    </Badge>
  )
}
