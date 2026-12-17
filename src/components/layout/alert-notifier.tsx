import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { findDevice } from '@/domain/devices'
import { formatMetric, METRICS } from '@/domain/metrics'
import { useSensorStore } from '@/store/sensor-store'

export function AlertNotifier() {
  const navigate = useNavigate()

  useEffect(
    () =>
      useSensorStore.subscribe((state, prev) => {
        const latest = state.alerts[0]
        if (!latest || latest === prev.alerts[0] || latest.severity !== 'critical') return
        if (latest.metric === 'connectivity' || latest.value === null) return
        const device = findDevice(latest.deviceId)?.name ?? latest.deviceId
        toast.error(`${METRICS[latest.metric].label} crítica en ${device}`, {
          id: `${latest.deviceId}-${latest.metric}`,
          description: `Valor ${formatMetric(latest.metric, latest.value)}`,
          action: { label: 'Ver alertas', onClick: () => navigate('/alertas') },
        })
      }),
    [navigate],
  )

  return null
}
