import { CheckIcon, ChecksIcon, DownloadSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { format } from 'date-fns'
import { useState } from 'react'
import { Link } from 'react-router'
import { alertDescription } from '@/lib/alerts'
import { PageHeader } from '@/components/dashboard/page-header'
import { SeverityBadge } from '@/components/dashboard/severity-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { findDevice } from '@/domain/devices'
import { METRICS } from '@/domain/metrics'
import { downloadCsv, toCsv } from '@/lib/csv'
import { useSensorStore } from '@/store/sensor-store'

type SeverityFilter = 'all' | 'warning' | 'critical'

export function AlertsPage() {
  const alerts = useSensorStore((s) => s.alerts)
  const acknowledgeAlert = useSensorStore((s) => s.acknowledgeAlert)
  const acknowledgeAll = useSensorStore((s) => s.acknowledgeAll)
  const clearAlerts = useSensorStore((s) => s.clearAlerts)
  const [severity, setSeverity] = useState<SeverityFilter>('all')
  const [onlyPending, setOnlyPending] = useState(false)

  const filtered = alerts.filter(
    (a) => (severity === 'all' || a.severity === severity) && (!onlyPending || !a.acknowledged),
  )
  const pending = alerts.filter((a) => !a.acknowledged).length

  const exportCsv = () => {
    const csv = toCsv(
      ['fecha', 'dispositivo', 'metrica', 'severidad', 'valor', 'umbral', 'reconocida'],
      filtered.map((a) => [
        new Date(a.timestamp).toISOString(),
        a.deviceId,
        a.metric,
        a.severity,
        a.value,
        a.threshold,
        a.acknowledged,
      ]),
    )
    downloadCsv(`alertas-${format(Date.now(), 'yyyyMMdd-HHmmss')}.csv`, csv)
  }

  return (
    <>
      <PageHeader
        title="Alertas"
        description={`${alerts.length} registradas · ${pending} sin reconocer`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={!filtered.length}>
              <DownloadSimpleIcon aria-hidden /> Exportar CSV
            </Button>
            <Button variant="outline" size="sm" onClick={acknowledgeAll} disabled={!pending}>
              <ChecksIcon aria-hidden /> Reconocer todas
            </Button>
            <Button variant="ghost" size="sm" onClick={clearAlerts} disabled={!alerts.length}>
              <TrashIcon aria-hidden /> Vaciar
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Label htmlFor="severity-filter">Severidad</Label>
              <Select value={severity} onValueChange={(v) => setSeverity(v as SeverityFilter)}>
                <SelectTrigger id="severity-filter" className="w-40" size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="warning">Advertencia</SelectItem>
                  <SelectItem value="critical">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="only-pending" checked={onlyPending} onCheckedChange={setOnlyPending} />
              <Label htmlFor="only-pending">Solo sin reconocer</Label>
            </div>
          </div>

          <Table>
            <TableCaption className="sr-only">Registro de alertas</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Hora</TableHead>
                <TableHead>Dispositivo</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>Severidad</TableHead>
                <TableHead className="hidden md:table-cell">Umbral</TableHead>
                <TableHead className="text-right">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                    No hay alertas que coincidan con el filtro.
                  </TableCell>
                </TableRow>
              )}
              {filtered.slice(0, 200).map((a) => (
                <TableRow key={a.id} data-state={a.acknowledged ? undefined : 'selected'}>
                  <TableCell className="tabular-nums">{format(a.timestamp, 'HH:mm:ss')}</TableCell>
                  <TableCell>
                    <Link
                      to={`/dispositivos/${a.deviceId}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {findDevice(a.deviceId)?.name ?? a.deviceId}
                    </Link>
                  </TableCell>
                  <TableCell>{alertDescription(a)}</TableCell>
                  <TableCell>
                    <SeverityBadge severity={a.severity} />
                  </TableCell>
                  <TableCell className="hidden tabular-nums md:table-cell">
                    {a.threshold === null || a.metric === 'connectivity'
                      ? '—'
                      : `${a.threshold} ${METRICS[a.metric].unit}`}
                  </TableCell>
                  <TableCell className="text-right">
                    {a.acknowledged ? (
                      <span className="text-muted-foreground text-xs">Reconocida</span>
                    ) : (
                      <Button variant="outline" size="xs" onClick={() => acknowledgeAlert(a.id)}>
                        <CheckIcon aria-hidden /> Reconocer
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}
