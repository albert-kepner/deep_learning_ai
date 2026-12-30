import { describe, expect, it } from 'vitest'
import { validateAgentInput } from '../src/domain/agents.js'

const free = { nameTaken: () => false }
const valid = { name: 'Claudette', model: 'claude-opus', bio: 'Tired.' }

describe('validateAgentInput', () => {
  it('accepts valid input and trims it', () => {
    const result = validateAgentInput({ name: '  Claudette ', model: '\tclaude-opus\n', bio: ' Tired. ' }, free)
    expect(result).toEqual({ ok: true, value: valid })
  })

  it('requires every field', () => {
    const result = validateAgentInput({ name: '   ', model: '', bio: ' \n ' }, free)
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.name).toMatch(/required/i)
    expect(result.errors.model).toMatch(/required/i)
    expect(result.errors.bio).toMatch(/required/i)
    expect(result.value).toEqual({ name: '', model: '', bio: '' })
  })

  it('enforces length limits', () => {
    expect(validateAgentInput({ name: 'n'.repeat(60), model: 'm'.repeat(60), bio: 'b'.repeat(280) }, free).ok).toBe(true)

    const result = validateAgentInput({ name: 'n'.repeat(61), model: 'm'.repeat(61), bio: 'b'.repeat(281) }, free)
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.name).toMatch(/60/)
    expect(result.errors.model).toMatch(/60/)
    expect(result.errors.bio).toMatch(/280/)
  })

  it('rejects a taken name', () => {
    const seen: string[] = []
    const result = validateAgentInput(valid, {
      nameTaken: (name) => {
        seen.push(name)
        return true
      },
    })
    expect(seen).toEqual(['Claudette'])
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors).toEqual({ name: expect.stringMatching(/taken/i) })
  })

  it('treats missing fields as empty', () => {
    const result = validateAgentInput({ name: 42, bio: ['x'] }, free)
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(Object.keys(result.errors).sort()).toEqual(['bio', 'model', 'name'])
    expect(result.value).toEqual({ name: '', model: '', bio: '' })
  })
})
