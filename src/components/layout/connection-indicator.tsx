import { cn } from '@/lib/utils'
import { useSensorStore } from '@/store/sensor-store'

const LABELS = {
  connected: 'Conectado',
  connecting: 'Conectando…',
  disconnected: 'Desconectado',
} as const

export function ConnectionIndicator() {
  const connection = useSensorStore((s) => s.connection)
  const paused = useSensorStore((s) => s.paused)
  const label = paused && connection === 'connected' ? 'En pausa' : LABELS[connection]

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium"
    >
      <span className="relative flex size-2" aria-hidden>
        {connection === 'connected' && !paused && (
          <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-60" />
        )}
        <span
          className={cn(
            'relative inline-flex size-2 rounded-full',
            connection === 'connected' && !paused && 'bg-success',
            connection === 'connecting' && 'bg-warning',
            (connection === 'disconnected' || paused) && 'bg-muted-foreground',
          )}
        />
      </span>
      {label}
    </div>
  )
}
