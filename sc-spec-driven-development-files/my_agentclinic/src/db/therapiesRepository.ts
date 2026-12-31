import type { Database } from 'better-sqlite3'
import type { Ailment } from '../domain/ailments.js'
import type { Therapy, TherapyInput } from '../domain/therapies.js'
import { toAilment } from './ailmentsRepository.js'

type TherapyRow = { id: number; name: string; description: string; created_at: string }
type LinkRow = { therapy_id: number; id: number; name: string; description: string; created_at: string }

const columns = 'id, name, description, created_at'

/** Loads the ailments for the given therapy rows, sorted by name. */
function withAilments(db: Database, rows: TherapyRow[]): Therapy[] {
  if (rows.length === 0) return []
  const placeholders = rows.map(() => '?').join(', ')
  const links = db
    .prepare(
      `SELECT therapy_ailments.therapy_id, ailments.id, ailments.name, ailments.description, ailments.created_at
       FROM therapy_ailments JOIN ailments ON ailments.id = therapy_ailments.ailment_id
       WHERE therapy_ailments.therapy_id IN (${placeholders})
       ORDER BY ailments.name COLLATE NOCASE, ailments.id`,
    )
    .all(...rows.map((r) => r.id)) as LinkRow[]

  const byTherapy = new Map<number, Ailment[]>()
  for (const link of links) {
    const list = byTherapy.get(link.therapy_id) ?? []
    list.push(toAilment(link))
    byTherapy.set(link.therapy_id, list)
  }
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
    ailments: byTherapy.get(row.id) ?? [],
  }))
}

/** Every therapy with the ailments it treats, sorted by name. */
export function listTherapies(db: Database): Therapy[] {
  const rows = db.prepare(`SELECT ${columns} FROM therapies ORDER BY name COLLATE NOCASE, id`).all() as TherapyRow[]
  return withAilments(db, rows)
}

export function getTherapy(db: Database, id: number): Therapy | undefined {
  const row = db.prepare(`SELECT ${columns} FROM therapies WHERE id = ?`).get(id) as TherapyRow | undefined
  return row && withAilments(db, [row])[0]
}

/** Whether another therapy (other than `exceptId`) already uses `name`, ignoring case. */
export function isTherapyNameTaken(db: Database, name: string, exceptId?: number): boolean {
  return (
    db.prepare('SELECT 1 FROM therapies WHERE name = ? COLLATE NOCASE AND id IS NOT ?').get(name, exceptId ?? null) !==
    undefined
  )
}

function linkAilments(db: Database, therapyId: number, ailmentIds: number[]) {
  const insert = db.prepare('INSERT OR IGNORE INTO therapy_ailments (therapy_id, ailment_id) VALUES (?, ?)')
  for (const ailmentId of ailmentIds) insert.run(therapyId, ailmentId)
}

export function createTherapy(db: Database, input: TherapyInput): Therapy {
  const id = db.transaction(() => {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO therapies (name, description) VALUES (?, ?)')
      .run(input.name, input.description)
    const therapyId = Number(lastInsertRowid)
    linkAilments(db, therapyId, input.ailmentIds)
    return therapyId
  })()
  return getTherapy(db, id)!
}

/** Updates a therapy and replaces the ailments it treats, in one transaction. */
export function updateTherapy(db: Database, id: number, input: TherapyInput): Therapy | undefined {
  db.transaction(() => {
    db.prepare('UPDATE therapies SET name = ?, description = ? WHERE id = ?').run(input.name, input.description, id)
    db.prepare('DELETE FROM therapy_ailments WHERE therapy_id = ?').run(id)
    linkAilments(db, id, input.ailmentIds)
  })()
  return getTherapy(db, id)
}

export function countTherapies(db: Database): number {
  return (db.prepare('SELECT COUNT(*) AS n FROM therapies').get() as { n: number }).n
}
