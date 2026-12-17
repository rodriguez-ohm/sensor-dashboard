import { useSensorData } from './hooks/useSensorData'

export default function App() {
  const readings = useSensorData()
  const latest = readings.at(-1)

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-slate-100">
      <h1 className="text-3xl font-bold">Sensor Dashboard</h1>
      <p className="mt-2 text-slate-400">
        Monitoreo de temperatura, humedad y voltaje en tiempo real.
      </p>

      {/* Vista provisional para comprobar el simulador; en la fase 3 llegan las gráficas. */}
      {latest && (
        <dl className="mt-8 grid max-w-xl grid-cols-3 gap-4">
          <div className="rounded-lg bg-slate-900 p-4">
            <dt className="text-sm text-slate-400">Temperatura</dt>
            <dd className="text-2xl font-semibold">{latest.temperature.toFixed(1)} °C</dd>
          </div>
          <div className="rounded-lg bg-slate-900 p-4">
            <dt className="text-sm text-slate-400">Humedad</dt>
            <dd className="text-2xl font-semibold">{latest.humidity.toFixed(1)} %</dd>
          </div>
          <div className="rounded-lg bg-slate-900 p-4">
            <dt className="text-sm text-slate-400">Voltaje</dt>
            <dd className="text-2xl font-semibold">{latest.voltage.toFixed(2)} V</dd>
          </div>
        </dl>
      )}
      <p className="mt-4 text-sm text-slate-500">Lecturas en memoria: {readings.length}</p>
    </main>
  )
}