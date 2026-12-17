import { MapTrifoldIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <MapTrifoldIcon weight="duotone" className="text-muted-foreground size-10" aria-hidden />
      <div>
        <h1 className="text-2xl font-semibold">Página no encontrada</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          La ruta o el dispositivo que buscas no existe.
        </p>
      </div>
      <Button asChild>
        <Link to="/">Volver al resumen</Link>
      </Button>
    </div>
  )
}
