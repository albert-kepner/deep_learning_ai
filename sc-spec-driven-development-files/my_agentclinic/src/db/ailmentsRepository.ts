import type { Database } from 'better-sqlite3'
import type { Ailment, AilmentCount, AilmentInput } from '../domain/ailments.js'

type AilmentRow = { id: number; name: string; description: string; created_at: string }

export const toAilment = (row: AilmentRow): Ailment => ({
  id: row.id,
  name: row.name,
  description: row.description,
  createdAt: row.created_at,
})

const columns = 'ailments.id, ailments.name, ailments.description, ailments.created_at'

// Catalog

export function listAilments(db: Database): Ailment[] {
  const rows = db.prepare(`SELECT ${columns} FROM ailments ORDER BY name COLLATE NOCASE, id`).all() as AilmentRow[]
  return rows.map(toAilment)
}

export function getAilment(db: Database, id: number): Ailment | undefined {
  const row = db.prepare(`SELECT ${columns} FROM ailments WHERE id = ?`).get(id) as AilmentRow | undefined
  return row && toAilment(row)
}

/** Whether another ailment (other than `exceptId`) already uses `name`, ignoring case. */
export function isAilmentNameTaken(db: Database, name: string, exceptId?: number): boolean {
  return (
    db.prepare('SELECT 1 FROM ailments WHERE name = ? COLLATE NOCASE AND id IS NOT ?').get(name, exceptId ?? null) !==
    undefined
  )
}

export function createAilment(db: Database, input: AilmentInput): Ailment {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO ailments (name, description) VALUES (?, ?)')
    .run(input.name, input.description)
  return getAilment(db, Number(lastInsertRowid))!
}

export function updateAilment(db: Database, id: number, input: AilmentInput): Ailment | undefined {
  db.prepare('UPDATE ailments SET name = ?, description = ? WHERE id = ?').run(input.name, input.description, id)
  return getAilment(db, id)
}

export function countAilments(db: Database): number {
  return (db.prepare('SELECT COUNT(*) AS n FROM ailments').get() as { n: number }).n
}

// Agent reports

/** An agent's open ailments, sorted by name. */
export function listAgentAilments(db: Database, agentId: number): Ailment[] {
  const rows = db
    .prepare(
      `SELECT ${columns} FROM ailments
       JOIN agent_ailments ON agent_ailments.ailment_id = ailments.id
       WHERE agent_ailments.agent_id = ?
       ORDER BY ailments.name COLLATE NOCASE, ailments.id`,
    )
    .all(agentId) as AilmentRow[]
  return rows.map(toAilment)
}

/** Adds open ailments for an agent; ones it already has are ignored. */
export function attachAilments(db: Database, agentId: number, ailmentIds: number[]): void {
  const insert = db.prepare('INSERT OR IGNORE INTO agent_ailments (agent_id, ailment_id) VALUES (?, ?)')
  db.transaction(() => {
    for (const ailmentId of ailmentIds) insert.run(agentId, ailmentId)
  })()
}

/** Removes an open ailment; returns whether one was removed. */
export function detachAilment(db: Database, agentId: number, ailmentId: number): boolean {
  return db.prepare('DELETE FROM agent_ailments WHERE agent_id = ? AND ailment_id = ?').run(agentId, ailmentId).changes > 0
}

// Dashboard

/** Number of open agent–ailment pairs. */
export function countOpenAilments(db: Database): number {
  return (db.prepare('SELECT COUNT(*) AS n FROM agent_ailments').get() as { n: number }).n
}

/** Ailments with at least one agent, most common first, then by name. */
export function listOpenAilmentCounts(db: Database): AilmentCount[] {
  return db
    .prepare(
      `SELECT ailments.id AS id, ailments.name AS name, COUNT(*) AS agentCount
       FROM agent_ailments JOIN ailments ON ailments.id = agent_ailments.ailment_id
       GROUP BY ailments.id
       ORDER BY agentCount DESC, ailments.name COLLATE NOCASE, ailments.id`,
    )
    .all() as AilmentCount[]
}
