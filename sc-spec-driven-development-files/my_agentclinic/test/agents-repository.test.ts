import { describe, expect, it } from 'vitest'
import { createAgent, getAgent, isNameTaken, listAgents } from '../src/db/agentsRepository.js'
import { openDatabase } from '../src/db/database.js'

describe('agents repository', () => {
  it('creates and gets an agent', () => {
    const db = openDatabase(':memory:')
    const created = createAgent(db, { name: 'Claudette', model: 'claude-opus', bio: 'Tired.' })

    expect(created).toMatchObject({ name: 'Claudette', model: 'claude-opus', bio: 'Tired.' })
    expect(created.id).toBeGreaterThan(0)
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}/)
    expect(getAgent(db, created.id)).toEqual(created)
  })

  it('lists agents by name', () => {
    const db = openDatabase(':memory:')
    for (const name of ['mistral', 'Claudette', 'gepetto', 'Bard']) {
      createAgent(db, { name, model: 'm', bio: 'b' })
    }
    expect(listAgents(db).map((a) => a.name)).toEqual(['Bard', 'Claudette', 'gepetto', 'mistral'])
  })

  it('returns undefined for an unknown id', () => {
    const db = openDatabase(':memory:')
    expect(getAgent(db, 999)).toBeUndefined()
  })

  it('checks names case-insensitively', () => {
    const db = openDatabase(':memory:')
    createAgent(db, { name: 'Claudette', model: 'm', bio: 'b' })
    expect(isNameTaken(db, 'Claudette')).toBe(true)
    expect(isNameTaken(db, 'CLAUDETTE')).toBe(true)
    expect(isNameTaken(db, 'claudette')).toBe(true)
    expect(isNameTaken(db, 'Claude')).toBe(false)
  })
})
