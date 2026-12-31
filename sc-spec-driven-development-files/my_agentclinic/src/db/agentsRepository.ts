import type { Database } from 'better-sqlite3'
import type { Agent, AgentInput } from '../domain/agents.js'

type AgentRow = { id: number; name: string; model: string; bio: string; created_at: string }

const toAgent = (row: AgentRow): Agent => ({
  id: row.id,
  name: row.name,
  model: row.model,
  bio: row.bio,
  createdAt: row.created_at,
})

const columns = 'id, name, model, bio, created_at'

export function listAgents(db: Database): Agent[] {
  const rows = db.prepare(`SELECT ${columns} FROM agents ORDER BY name COLLATE NOCASE, id`).all() as AgentRow[]
  return rows.map(toAgent)
}

export function getAgent(db: Database, id: number): Agent | undefined {
  const row = db.prepare(`SELECT ${columns} FROM agents WHERE id = ?`).get(id) as AgentRow | undefined
  return row && toAgent(row)
}

export function isNameTaken(db: Database, name: string): boolean {
  return db.prepare('SELECT 1 FROM agents WHERE name = ? COLLATE NOCASE').get(name) !== undefined
}

export function createAgent(db: Database, input: AgentInput): Agent {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO agents (name, model, bio) VALUES (?, ?, ?)')
    .run(input.name, input.model, input.bio)
  return getAgent(db, Number(lastInsertRowid))!
}

export function countAgents(db: Database): number {
  return (db.prepare('SELECT COUNT(*) AS n FROM agents').get() as { n: number }).n
}

export function findAgentByName(db: Database, name: string): Agent | undefined {
  const row = db.prepare(`SELECT ${columns} FROM agents WHERE name = ? COLLATE NOCASE`).get(name) as AgentRow | undefined
  return row && toAgent(row)
}
