import { describe, expect, it } from 'vitest'
import { countAgents, listAgents } from '../src/db/agentsRepository.js'
import { openDatabase, runMigrations } from '../src/db/database.js'
import { SAMPLE_AGENTS, seedAgents } from '../src/db/seed.js'

describe('database', () => {
  it('creates the agents table', () => {
    const db = openDatabase(':memory:')
    const columns = (db.prepare('PRAGMA table_info(agents)').all() as { name: string }[]).map((c) => c.name)
    expect(columns).toEqual(['id', 'name', 'model', 'bio', 'created_at'])
  })

  it('runs each migration only once', () => {
    const db = openDatabase(':memory:')
    const before = db.prepare('SELECT name FROM schema_migrations ORDER BY name').all()
    expect(before).toContainEqual({ name: '001_create_agents.sql' })

    expect(() => runMigrations(db)).not.toThrow()
    expect(db.prepare('SELECT name FROM schema_migrations ORDER BY name').all()).toEqual(before)
  })

  it('seeds sample agents into an empty database', () => {
    const db = openDatabase(':memory:')
    seedAgents(db)
    expect(countAgents(db)).toBe(SAMPLE_AGENTS.length)
    expect(SAMPLE_AGENTS.length).toBeGreaterThanOrEqual(3)

    seedAgents(db)
    expect(countAgents(db)).toBe(SAMPLE_AGENTS.length)
  })

  it('does not seed when agents exist', () => {
    const db = openDatabase(':memory:')
    db.prepare("INSERT INTO agents (name, model, bio) VALUES ('Solo', 'm', 'b')").run()
    seedAgents(db)
    expect(listAgents(db).map((a) => a.name)).toEqual(['Solo'])
  })
})
