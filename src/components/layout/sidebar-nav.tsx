import { Icon } from '@/components/icon/icon'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { DEVICES } from '@/domain/devices'
import { useSensorStore } from '@/store/sensor-store'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
    isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-muted-foreground',
  )

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pending = useSensorStore((s) => s.alerts.filter((a) => !a.acknowledged).length)
  const deviceStatus = useSensorStore((s) => s.deviceStatus)

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-2 px-2">
        <div className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-md">
          <Icon name="logo" className="size-5" aria-hidden />
        </div>
        <div className="leading-tight">
          <p className="font-semibold">Sensor Dashboard</p>
          <p className="text-muted-foreground text-xs">Monitoreo IoT</p>
        </div>
      </div>

      <nav aria-label="Principal" className="flex flex-col gap-1">
        <NavLink to="/" end className={linkClass} onClick={onNavigate}>
          <Icon name="dashboard" className="size-4" aria-hidden />
          Resumen
        </NavLink>
        <NavLink to="/alertas" className={linkClass} onClick={onNavigate}>
          <Icon name="bell" className="size-4" aria-hidden />
          Alertas
          {pending > 0 && (
            <Badge variant="destructive" className="ml-auto tabular-nums">
              {pending}
              <span className="sr-only"> sin reconocer</span>
            </Badge>
          )}
        </NavLink>
        <NavLink to="/configuracion" className={linkClass} onClick={onNavigate}>
          <Icon name="settings" className="size-4" aria-hidden />
          Configuración
        </NavLink>
      </nav>

      <nav aria-label="Dispositivos" className="flex flex-col gap-1">
        <p className="text-muted-foreground px-3 text-xs font-medium tracking-wide uppercase">
          Dispositivos
        </p>
        {DEVICES.map((device) => {
          const online = deviceStatus[device.id]?.online ?? false
          return (
            <NavLink
              key={device.id}
              to={`/dispositivos/${device.id}`}
              className={linkClass}
              onClick={onNavigate}
            >
              <span
                className={cn(
                  'size-2 rounded-full',
                  online ? 'bg-success' : 'bg-muted-foreground/40',
                )}
                aria-hidden
              />
              <span className="truncate">{device.name}</span>
              <span className="sr-only">{online ? '(en línea)' : '(sin conexión)'}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="text-muted-foreground mt-auto space-y-1 px-3 text-xs">
        <p>Fuente de datos: simulador de nodos ESP32</p>
        <p>
          <a
            href="https://www.flaticon.com/uicons"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground underline underline-offset-2"
          >
            Uicons by Flaticon
          </a>
        </p>
      </div>
    </div>
  )
}
