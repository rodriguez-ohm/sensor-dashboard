import { readingSchema, thresholdSchema } from './schemas'
import { computeStats, withinWindow } from './stats'
import { evaluate, worst } from './thresholds'

const reading = (timestamp: number, temperature: number) => ({
  deviceId: 'd1',
  timestamp,
  temperature,
  humidity: 50,
  voltage: 3.3,
})

describe('evaluate', () => {
  const above = { direction: 'above', warning: 30, critical: 35 } as const
  const below = { direction: 'below', warning: 3.15, critical: 3 } as const

  it.each([
    [25, 'normal'],
    [30, 'warning'],
    [36, 'critical'],
  ])('above: %d → %s', (value, expected) => expect(evaluate(value, above)).toBe(expected))

  it.each([
    [3.3, 'normal'],
    [3.1, 'warning'],
    [2.9, 'critical'],
  ])('below: %d → %s', (value, expected) => expect(evaluate(value, below)).toBe(expected))

  it('returns the worst severity', () => {
    expect(worst(['normal', 'critical', 'warning'])).toBe('critical')
    expect(worst([])).toBe('normal')
  })
})

describe('schemas', () => {
  it('rejects readings outside physical ranges', () => {
    expect(readingSchema.safeParse(reading(1, 24)).success).toBe(true)
    expect(readingSchema.safeParse({ ...reading(1, 24), humidity: 140 }).success).toBe(false)
    expect(readingSchema.safeParse({ ...reading(1, 24), deviceId: '' }).success).toBe(false)
  })

  it('requires critical to be more extreme than warning', () => {
    expect(thresholdSchema.safeParse({ direction: 'above', warning: 30, critical: 25 }).success).toBe(
      false,
    )
    expect(thresholdSchema.safeParse({ direction: 'below', warning: 3.1, critical: 3 }).success).toBe(
      true,
    )
  })
})

describe('stats', () => {
  const data = [reading(1000, 20), reading(2000, 30), reading(3000, 25)]

  it('computes min, max, avg and last', () => {
    expect(computeStats(data, 'temperature')).toEqual({ min: 20, max: 30, avg: 25, last: 25 })
    expect(computeStats([], 'temperature')).toBeNull()
  })

  it('keeps only readings inside the window', () => {
    expect(withinWindow(data, 1500, 3000).map((r) => r.timestamp)).toEqual([2000, 3000])
    expect(withinWindow(data, 100, 9000)).toEqual([])
  })
})
