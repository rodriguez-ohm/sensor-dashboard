import { useEffect } from 'react'
import { DEVICES } from '@/domain/devices'
import { SimulatedSource } from '@/services/sources/simulated-source'
import type { SensorSource } from '@/services/sources/types'
import { useSensorStore } from '@/store/sensor-store'

export function useSensorSource(factory: () => SensorSource = () => new SimulatedSource(DEVICES)) {
  useEffect(() => {
    const source = factory()
    const { ingest, setConnection, setDeviceOnline } = useSensorStore.getState()
    const unsubscribe = source.subscribe((event) => {
      if (event.type === 'reading') ingest(event.payload)
      else if (event.type === 'status') setConnection(event.status)
      else setDeviceOnline(event.deviceId, event.online, event.timestamp)
    })
    source.connect()
    return () => {
      unsubscribe()
      source.disconnect()
      setConnection('disconnected')
    }
    // The source is created once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
