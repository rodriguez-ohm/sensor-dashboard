import { useEffect, useState } from 'react'
import { generateReading } from '../lib/simulator'
import type { Reading } from '../types/sensor'

interface Options {
  /** Milisegundos entre lecturas. */
  intervalMs?: number
  /** Cuántas lecturas recientes se guardan (las más antiguas se descartan). */
  maxReadings?: number
}

/**
 * Devuelve el historial de lecturas simuladas, de la más antigua a la más reciente.
 * Añade una lectura nueva cada `intervalMs` y conserva solo las últimas `maxReadings`.
 */
export function useSensorData({ intervalMs = 1000, maxReadings = 60 }: Options = {}) {
  const [readings, setReadings] = useState<Reading[]>([])

  useEffect(() => {
    const tick = () => {
      setReadings((current) => {
        const next = generateReading(current.at(-1))
        return [...current, next].slice(-maxReadings)
      })
    }

    tick() // primera lectura inmediata, sin esperar al primer intervalo
    const id = setInterval(tick, intervalMs)
    // Al desmontar el componente (o cambiar las opciones) se detiene el temporizador.
    return () => clearInterval(id)
  }, [intervalMs, maxReadings])

  return readings
}