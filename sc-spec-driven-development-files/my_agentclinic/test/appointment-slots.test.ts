import { describe, expect, it } from 'vitest'
import { availableSlots, clinicSlots, formatSlot, toSlot, today } from '../src/domain/appointments.js'

// Monday 4 January 2027
const mondayMorning = new Date(2027, 0, 4, 0, 0)
const now = new Date(2027, 0, 4, 10, 30)

describe('clinic slots', () => {
  it('lists weekday clinic slots', () => {
    const slots = clinicSlots(mondayMorning)
    expect(slots).toHaveLength(5 * 8)
    expect(slots[0]).toBe('2027-01-04T09:00')
    expect(slots[7]).toBe('2027-01-04T16:00')
    expect(slots[8]).toBe('2027-01-05T09:00')
    expect(slots.at(-1)).toBe('2027-01-08T16:00')

    const days = new Set(slots.map((s) => s.slice(0, 10)))
    expect([...days]).toEqual(['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08'])
    expect(slots.every((s) => /T(09|1[0-6]):00$/.test(s))).toBe(true)

    // From a Saturday: Sat/Sun skipped, then Mon–Fri of the next week (Sat + 6 days = Fri).
    const fromSaturday = clinicSlots(new Date(2027, 0, 9, 8, 0))
    expect(fromSaturday[0]).toBe('2027-01-11T09:00')
    expect(fromSaturday.at(-1)).toBe('2027-01-15T16:00')
    expect(fromSaturday).toHaveLength(5 * 8)
  })

  it('skips past slots', () => {
    const slots = clinicSlots(now)
    expect(slots[0]).toBe('2027-01-04T11:00')
    expect(slots.filter((s) => s.startsWith('2027-01-04'))).toHaveLength(6)
    expect(slots).toHaveLength(6 + 4 * 8)

    // A slot starting exactly now has already started.
    expect(clinicSlots(new Date(2027, 0, 4, 11, 0))[0]).toBe('2027-01-04T12:00')
  })

  it('removes booked slots', () => {
    const slots = availableSlots(now, ['2027-01-04T11:00', '2027-01-05T14:00', '2027-01-04T09:00'])
    expect(slots[0]).toBe('2027-01-04T12:00')
    expect(slots).not.toContain('2027-01-05T14:00')
    expect(slots).toHaveLength(6 + 4 * 8 - 2)
  })

  it('formats slots', () => {
    expect(toSlot(new Date(2027, 0, 4, 14, 0))).toBe('2027-01-04T14:00')
    expect(toSlot(now)).toBe('2027-01-04T10:30')
    expect(today(now)).toBe('2027-01-04')
    expect(formatSlot('2027-01-04T14:00')).toBe('Mon 4 Jan, 14:00')
    expect(formatSlot('2027-12-31T09:00')).toBe('Fri 31 Dec, 09:00')
  })
})
