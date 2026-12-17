import type { Reading } from '../types/sensor'

/** Parámetros de cada magnitud simulada. */
interface Channel {
  /** Valor alrededor del cual oscila la señal. */
  target: number
  /** Cuánto puede cambiar como máximo en un paso (ruido). */
  noise: number
  /** Fuerza con la que vuelve hacia el objetivo (0–1). */
  pull: number
  min: number
  max: number
}

const CHANNELS = {
  temperature: { target: 24, noise: 0.3, pull: 0.05, min: -10, max: 60 },
  humidity: { target: 55, noise: 1, pull: 0.05, min: 0, max: 100 },
  voltage: { target: 3.3, noise: 0.02, pull: 0.2, min: 0, max: 5 },
} satisfies Record<string, Channel>

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const round = (value: number, decimals: number) =>
  Math.round(value * 10 ** decimals) / 10 ** decimals

/**
 * Calcula el siguiente valor de un canal: parte del anterior, se acerca un poco
 * al objetivo y suma un ruido pequeño. Así la señal cambia de forma suave,
 * como un sensor real, en vez de saltar al azar.
 */
function step(previous: number, channel: Channel): number {
  const towardTarget = (channel.target - previous) * channel.pull
  const noise = (Math.random() * 2 - 1) * channel.noise
  return clamp(previous + towardTarget + noise, channel.min, channel.max)
}

/** Genera una nueva lectura a partir de la anterior (o desde los objetivos si no hay). */
export function generateReading(previous?: Reading): Reading {
  return {
    timestamp: Date.now(),
    temperature: round(
      step(previous?.temperature ?? CHANNELS.temperature.target, CHANNELS.temperature),
      1,
    ),
    humidity: round(step(previous?.humidity ?? CHANNELS.humidity.target, CHANNELS.humidity), 1),
    voltage: round(step(previous?.voltage ?? CHANNELS.voltage.target, CHANNELS.voltage), 2),
  }
}