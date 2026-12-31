import { describe, expect, it } from 'vitest'
import { validateBooking } from '../src/domain/appointments.js'

const lookups = {
  therapyExists: (id: number) => id === 1 || id === 2,
  availableSlots: ['2027-01-04T11:00', '2027-01-04T12:00'],
}

describe('validateBooking', () => {
  it('accepts a valid booking', () => {
    expect(validateBooking({ therapyId: '2', startsAt: '2027-01-04T12:00' }, lookups)).toEqual({
      ok: true,
      value: { therapyId: 2, startsAt: '2027-01-04T12:00' },
    })
  })

  it('requires therapy and time', () => {
    const result = validateBooking({ therapyId: '', startsAt: '  ' }, lookups)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors.therapyId).toBe('Therapy is required.')
      expect(result.errors.startsAt).toBe('Time is required.')
    }
    expect(validateBooking({}, lookups).ok).toBe(false)
  })

  it('rejects unknown therapies and unavailable times', () => {
    for (const therapyId of ['99', 'abc', '0', '1.5']) {
      const result = validateBooking({ therapyId, startsAt: '2027-01-04T11:00' }, lookups)
      expect(result.ok, therapyId).toBe(false)
      if (!result.ok) {
        expect(result.errors.therapyId).toBeDefined()
        expect(result.errors.startsAt).toBeUndefined()
      }
    }
    for (const startsAt of ['2027-01-04T10:00', '2027-01-04T11:30', 'soon']) {
      const result = validateBooking({ therapyId: '1', startsAt }, lookups)
      expect(result.ok, startsAt).toBe(false)
      if (!result.ok) {
        expect(result.errors.startsAt).toBeDefined()
        expect(result.value).toEqual({ therapyId: 1, startsAt })
      }
    }
  })
})
