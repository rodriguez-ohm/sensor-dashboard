import { readingSchema } from '@/domain/schemas'
import { SimulatedSource } from './simulated-source'
import type { SourceEvent } from './types'

const devices = [
  { id: 'a', name: 'A', zone: 'Z' },
  { id: 'b', name: 'B', zone: 'Z' },
]

describe('SimulatedSource', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('connects and emits valid readings for every device each tick', () => {
    const source = new SimulatedSource(devices, { offlineProbability: 0, connectDelayMs: 100 })
    const events: SourceEvent[] = []
    source.subscribe((e) => events.push(e))

    source.connect()
    expect(events).toEqual([{ type: 'status', status: 'connecting' }])

    vi.advanceTimersByTime(100 + 2000)
    const readings = events.filter((e) => e.type === 'reading')
    expect(events[1]).toEqual({ type: 'status', status: 'connected' })
    expect(readings).toHaveLength(6)
    for (const r of readings) expect(readingSchema.safeParse(r.payload).success).toBe(true)
  })

  it('stops emitting after disconnect', () => {
    const source = new SimulatedSource(devices, { connectDelayMs: 0 })
    const listener = vi.fn()
    source.subscribe(listener)
    source.connect()
    vi.advanceTimersByTime(10)
    source.disconnect()
    listener.mockClear()
    vi.advanceTimersByTime(5000)
    expect(listener).not.toHaveBeenCalled()
  })

  it('reports devices going offline', () => {
    const source = new SimulatedSource(devices, {
      connectDelayMs: 0,
      offlineProbability: 1,
      reconnectProbability: 0,
    })
    const events: SourceEvent[] = []
    source.subscribe((e) => events.push(e))
    source.connect()
    vi.advanceTimersByTime(0)
    expect(events.filter((e) => e.type === 'device')).toHaveLength(2)
    expect(events.some((e) => e.type === 'reading')).toBe(false)
  })
})
