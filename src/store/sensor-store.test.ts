import { DEVICES } from '@/domain/devices'
import { resetSensorStore, useSensorStore } from './sensor-store'

const deviceId = DEVICES[0]!.id
const payload = (timestamp: number, temperature: number) => ({
  deviceId,
  timestamp,
  temperature,
  humidity: 50,
  voltage: 3.3,
})

describe('sensor store', () => {
  beforeEach(() => resetSensorStore())

  it('stores valid readings and counts rejected ones', () => {
    const { ingest } = useSensorStore.getState()
    ingest(payload(1, 24))
    ingest({ foo: 'bar' })
    const state = useSensorStore.getState()
    expect(state.readings[deviceId]).toHaveLength(1)
    expect(state.deviceStatus[deviceId]).toEqual({ online: true, lastSeen: 1 })
    expect(state.rejected).toBe(1)
  })

  it('raises an alert only when severity escalates', () => {
    const { ingest } = useSensorStore.getState()
    ingest(payload(1, 31))
    ingest(payload(2, 32))
    ingest(payload(3, 36))
    ingest(payload(4, 25))
    ingest(payload(5, 31))
    const alerts = useSensorStore.getState().alerts
    expect(alerts.map((a) => a.severity)).toEqual(['warning', 'critical', 'warning'])
  })

  it('ignores readings while paused', () => {
    useSensorStore.getState().togglePaused()
    useSensorStore.getState().ingest(payload(1, 24))
    expect(useSensorStore.getState().readings[deviceId]).toHaveLength(0)
  })

  it('acknowledges alerts', () => {
    useSensorStore.getState().ingest(payload(1, 40))
    const [alert] = useSensorStore.getState().alerts
    useSensorStore.getState().acknowledgeAlert(alert!.id)
    expect(useSensorStore.getState().alerts[0]!.acknowledged).toBe(true)
  })
})
