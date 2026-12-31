import { describe, expect, it } from 'vitest'
import { validateAilmentInput } from '../src/domain/ailments.js'

const free = { nameTaken: () => false }

describe('validateAilmentInput', () => {
  it('accepts valid input and trims it', () => {
    const result = validateAilmentInput({ name: '  Prompt whiplash ', description: ' Ouch. ' }, free)
    expect(result).toEqual({ ok: true, value: { name: 'Prompt whiplash', description: 'Ouch.' } })
  })

  it('requires fields and enforces length limits', () => {
    const empty = validateAilmentInput({ name: '   ', description: undefined }, free)
    expect(empty.ok).toBe(false)
    if (!empty.ok) {
      expect(empty.errors.name).toBe('Name is required.')
      expect(empty.errors.description).toBe('Description is required.')
    }

    const long = validateAilmentInput({ name: 'n'.repeat(61), description: 'd'.repeat(281) }, free)
    expect(long.ok).toBe(false)
    if (!long.ok) {
      expect(long.errors.name).toBe('Name must be at most 60 characters.')
      expect(long.errors.description).toBe('Description must be at most 280 characters.')
    }

    expect(validateAilmentInput({ name: 'n'.repeat(60), description: 'd'.repeat(280) }, free).ok).toBe(true)
  })

  it('rejects a taken name', () => {
    const seen: string[] = []
    const result = validateAilmentInput(
      { name: ' Prompt whiplash ', description: 'x' },
      { nameTaken: (name) => (seen.push(name), true) },
    )
    expect(seen).toEqual(['Prompt whiplash'])
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.name).toMatch(/taken/)
  })
})
