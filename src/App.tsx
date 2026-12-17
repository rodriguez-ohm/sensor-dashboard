import { useSensorSource } from '@/hooks/use-sensor-source'
import { useSensorStore } from '@/store/sensor-store'

export default function App() {
  useSensorSource()
  const connection = useSensorStore((s) => s.connection)
  return <main className="p-8">Sensor Dashboard · {connection}</main>
}
