/** Una lectura de los sensores en un instante dado. */
export interface Reading {
  /** Momento de la lectura, en milisegundos desde 1970 (Date.now()). */
  timestamp: number
  /** Temperatura en grados Celsius. */
  temperature: number
  /** Humedad relativa en porcentaje (0–100). */
  humidity: number
  /** Tensión de alimentación en voltios. */
  voltage: number
}