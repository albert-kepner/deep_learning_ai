import { describe, expect, it } from 'vitest'
import { countAgents, listAgents } from '../src/db/agentsRepository.js'
import { countAilments, countOpenAilments, listAgentAilments } from '../src/db/ailmentsRepository.js'
import { openDatabase, runMigrations } from '../src/db/database.js'
import { countTherapies, listTherapies } from '../src/db/therapiesRepository.js'
import {
  SAMPLE_AGENTS,
  SAMPLE_AILMENTS,
  SAMPLE_REPORTS,
  SAMPLE_THERAPIES,
  seedAgents,
  seedClinic,
} from '../src/db/seed.js'

const columnsOf = (db: ReturnType<typeof openDatabase>, table: string) =>
  (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name)

const totalReports = Object.values(SAMPLE_REPORTS).reduce((n, names) => n + names.length, 0)

describe('database', () => {
  it('creates the agents table', () => {
    const db = openDatabase(':memory:')
    expect(columnsOf(db, 'agents')).toEqual(['id', 'name', 'model', 'bio', 'created_at'])
  })

  it('creates the clinic tables', () => {
    const db = openDatabase(':memory:')
    expect(columnsOf(db, 'ailments')).toEqual(['id', 'name', 'description', 'created_at'])
    expect(columnsOf(db, 'agent_ailments')).toEqual(['agent_id', 'ailment_id', 'reported_at'])
    expect(columnsOf(db, 'therapies')).toEqual(['id', 'name', 'description', 'created_at'])
    expect(columnsOf(db, 'therapy_ailments')).toEqual(['therapy_id', 'ailment_id'])
    expect(columnsOf(db, 'appointments')).toEqual([
      'id',
      'agent_id',
      'therapy_id',
      'starts_at',
      'status',
      'created_at',
    ])
  })

  it('allows one booked appointment per slot', () => {
    const db = openDatabase(':memory:')
    db.prepare("INSERT INTO agents (name, model, bio) VALUES ('A', 'm', 'b')").run()
    db.prepare("INSERT INTO therapies (name, description) VALUES ('T', 'd')").run()
    const insert = db.prepare('INSERT INTO appointments (agent_id, therapy_id, starts_at, status) VALUES (1, 1, ?, ?)')

    insert.run('2027-01-05T09:00', 'cancelled')
    insert.run('2027-01-05T09:00', 'booked')
    expect(() => insert.run('2027-01-05T09:00', 'booked')).toThrow(/UNIQUE/)
    expect(() => insert.run('2027-01-05T09:00', 'cancelled')).not.toThrow()
    expect(() => insert.run('2027-01-05T10:00', 'booked')).not.toThrow()
  })

  it('runs each migration only once', () => {
    const db = openDatabase(':memory:')
    const before = db.prepare('SELECT name FROM schema_migrations ORDER BY name').all()
    expect(before).toContainEqual({ name: '001_create_agents.sql' })
    expect(before).toContainEqual({ name: '004_create_appointments.sql' })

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

  it('seeds the clinic catalog', () => {
    const db = openDatabase(':memory:')
    seedClinic(db)

    expect(countAgents(db)).toBe(SAMPLE_AGENTS.length)
    expect(countAilments(db)).toBe(SAMPLE_AILMENTS.length)
    expect(SAMPLE_AILMENTS.map((a) => a.name)).toEqual(
      expect.arrayContaining(['Context-window fatigue', 'Prompt whiplash', 'Hallucination anxiety']),
    )

    const therapies = listTherapies(db)
    expect(therapies).toHaveLength(SAMPLE_THERAPIES.length)
    for (const sample of SAMPLE_THERAPIES) {
      const therapy = therapies.find((t) => t.name === sample.name)!
      expect(therapy.ailments.map((a) => a.name).sort()).toEqual([...sample.treats].sort())
    }

    expect(countOpenAilments(db)).toBe(totalReports)
    const claudette = listAgents(db).find((a) => a.name === 'Claudette')!
    expect(listAgentAilments(db, claudette.id).map((a) => a.name).sort()).toEqual([...SAMPLE_REPORTS.Claudette].sort())
    expect(db.prepare('SELECT COUNT(*) AS n FROM appointments').get()).toEqual({ n: 0 })
  })

  it('does not seed the catalog twice', () => {
    const db = openDatabase(':memory:')
    seedClinic(db)
    seedClinic(db)

    expect(countAgents(db)).toBe(SAMPLE_AGENTS.length)
    expect(countAilments(db)).toBe(SAMPLE_AILMENTS.length)
    expect(countTherapies(db)).toBe(SAMPLE_THERAPIES.length)
    expect(countOpenAilments(db)).toBe(totalReports)
  })

  it('seeds the catalog for an existing database', () => {
    const db = openDatabase(':memory:')
    seedAgents(db)
    db.prepare("INSERT INTO agents (name, model, bio) VALUES ('Extra', 'm', 'b')").run()

    seedClinic(db)
    expect(countAgents(db)).toBe(SAMPLE_AGENTS.length + 1)
    expect(countAilments(db)).toBe(SAMPLE_AILMENTS.length)
    expect(countTherapies(db)).toBe(SAMPLE_THERAPIES.length)
    expect(countOpenAilments(db)).toBe(totalReports)
  })
})
