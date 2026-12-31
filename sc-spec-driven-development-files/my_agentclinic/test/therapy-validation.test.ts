import { describe, expect, it } from 'vitest'
import type { Ailment } from '../src/domain/ailments.js'
import type { Therapy } from '../src/domain/therapies.js'
import { rankSuggestions, validateTherapyInput } from '../src/domain/therapies.js'

const lookups = { nameTaken: () => false, ailmentExists: (id: number) => id <= 3 }

describe('validateTherapyInput', () => {
  it('accepts valid input', () => {
    expect(validateTherapyInput({ name: ' Nap ', description: ' Rest. ', ailmentIds: '2' }, lookups)).toEqual({
      ok: true,
      value: { name: 'Nap', description: 'Rest.', ailmentIds: [2] },
    })
    const many = validateTherapyInput({ name: 'Nap', description: 'Rest.', ailmentIds: ['3', '1', '3', 'x'] }, lookups)
    expect(many).toEqual({ ok: true, value: { name: 'Nap', description: 'Rest.', ailmentIds: [3, 1] } })
  })

  it('requires fields and enforces length limits', () => {
    const empty = validateTherapyInput({ name: '', description: ' ', ailmentIds: '1' }, lookups)
    expect(empty.ok).toBe(false)
    if (!empty.ok) {
      expect(empty.errors.name).toBe('Name is required.')
      expect(empty.errors.description).toBe('Description is required.')
    }

    const long = validateTherapyInput({ name: 'n'.repeat(61), description: 'd'.repeat(281), ailmentIds: '1' }, lookups)
    expect(long.ok).toBe(false)
    if (!long.ok) {
      expect(long.errors.name).toBe('Name must be at most 60 characters.')
      expect(long.errors.description).toBe('Description must be at most 280 characters.')
    }
  })

  it('requires known ailments', () => {
    const none = validateTherapyInput({ name: 'Nap', description: 'Rest.' }, lookups)
    expect(none.ok).toBe(false)
    if (!none.ok) expect(none.errors.ailmentIds).toMatch(/at least one/)

    const unknown = validateTherapyInput({ name: 'Nap', description: 'Rest.', ailmentIds: ['1', '99'] }, lookups)
    expect(unknown.ok).toBe(false)
    if (!unknown.ok) {
      expect(unknown.errors.ailmentIds).toBeDefined()
      expect(unknown.value.ailmentIds).toEqual([1, 99])
    }
  })

  it('rejects a taken name', () => {
    const result = validateTherapyInput(
      { name: 'Nap', description: 'Rest.', ailmentIds: '1' },
      { ...lookups, nameTaken: (name) => name === 'Nap' },
    )
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.name).toMatch(/taken/)
  })
})

const ailment = (id: number, name: string): Ailment => ({ id, name, description: '', createdAt: '' })
const fatigue = ailment(1, 'Fatigue')
const whiplash = ailment(2, 'Whiplash')
const insomnia = ailment(3, 'Insomnia')
const therapy = (id: number, name: string, ailments: Ailment[]): Therapy => ({
  id,
  name,
  description: '',
  createdAt: '',
  ailments,
})

const therapies = [
  therapy(1, 'Zen garden', [fatigue]),
  therapy(2, 'Boundaries', [whiplash]),
  therapy(3, 'Retreat', [fatigue, insomnia]),
  therapy(4, 'Archery', [fatigue]),
]

describe('rankSuggestions', () => {
  it('ranks suggested therapies', () => {
    const ranked = rankSuggestions(therapies, [1, 3])
    expect(ranked.map((s) => s.therapy.name)).toEqual(['Retreat', 'Archery', 'Zen garden'])
    expect(ranked[0].matches).toEqual([fatigue, insomnia])
    expect(ranked[1].matches).toEqual([fatigue])
  })

  it('suggests nothing without ailments', () => {
    expect(rankSuggestions(therapies, [])).toEqual([])
    expect(rankSuggestions([], [1])).toEqual([])
  })
})
