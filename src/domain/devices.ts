import type { Device } from './schemas'

export const DEVICES: Device[] = [
  { id: 'esp32-linea-a', name: 'Línea de producción A', zone: 'Planta' },
  { id: 'esp32-servidores', name: 'Sala de servidores', zone: 'TI' },
  { id: 'esp32-invernadero', name: 'Invernadero norte', zone: 'Exterior' },
  { id: 'esp32-almacen', name: 'Almacén de materiales', zone: 'Logística' },
]

export const DEVICE_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
]

export function deviceColor(deviceId: string): string {
  const index = DEVICES.findIndex((d) => d.id === deviceId)
  return DEVICE_COLORS[index % DEVICE_COLORS.length] ?? 'var(--chart-5)'
}

export function findDevice(deviceId: string): Device | undefined {
  return DEVICES.find((d) => d.id === deviceId)
}
