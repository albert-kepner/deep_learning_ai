import type { Database } from 'better-sqlite3'
import type { Appointment, AppointmentStatus, BookingInput } from '../domain/appointments.js'

type AppointmentRow = {
  id: number
  agent_id: number
  therapy_id: number
  therapy_name: string
  agent_name: string
  starts_at: string
  status: AppointmentStatus
}

const toAppointment = (row: AppointmentRow): Appointment => ({
  id: row.id,
  agentId: row.agent_id,
  therapyId: row.therapy_id,
  therapyName: row.therapy_name,
  agentName: row.agent_name,
  startsAt: row.starts_at,
  status: row.status,
})

const select = `SELECT appointments.id, appointments.agent_id, appointments.therapy_id,
    therapies.name AS therapy_name, agents.name AS agent_name, appointments.starts_at, appointments.status
  FROM appointments
  JOIN therapies ON therapies.id = appointments.therapy_id
  JOIN agents ON agents.id = appointments.agent_id`

/** Slots with a booked appointment, from `fromSlot` on. */
export function listBookedSlots(db: Database, fromSlot: string): string[] {
  const rows = db
    .prepare("SELECT starts_at FROM appointments WHERE status = 'booked' AND starts_at >= ? ORDER BY starts_at")
    .all(fromSlot) as { starts_at: string }[]
  return rows.map((r) => r.starts_at)
}

export function getAppointment(db: Database, id: number): Appointment | undefined {
  const row = db.prepare(`${select} WHERE appointments.id = ?`).get(id) as AppointmentRow | undefined
  return row && toAppointment(row)
}

/** Books a slot; returns `undefined` if another booking already holds it. */
export function bookAppointment(db: Database, agentId: number, input: BookingInput): Appointment | undefined {
  try {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO appointments (agent_id, therapy_id, starts_at) VALUES (?, ?, ?)')
      .run(agentId, input.therapyId, input.startsAt)
    return getAppointment(db, Number(lastInsertRowid))
  } catch (error) {
    if ((error as { code?: string }).code === 'SQLITE_CONSTRAINT_UNIQUE') return undefined
    throw error
  }
}

/** An agent's booked appointments from `fromSlot` on, soonest first. */
export function listUpcomingAppointments(db: Database, agentId: number, fromSlot: string): Appointment[] {
  const rows = db
    .prepare(
      `${select} WHERE appointments.agent_id = ? AND appointments.status = 'booked' AND appointments.starts_at >= ?
       ORDER BY appointments.starts_at`,
    )
    .all(agentId, fromSlot) as AppointmentRow[]
  return rows.map(toAppointment)
}

/** Marks an appointment cancelled, freeing its slot; returns whether a booked one was changed. */
export function cancelAppointment(db: Database, id: number): boolean {
  return db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ? AND status = 'booked'").run(id).changes > 0
}

/** Booked appointments on a local day (`YYYY-MM-DD`), by time. */
export function listAppointmentsOn(db: Database, day: string): Appointment[] {
  const rows = db
    .prepare(
      `${select} WHERE appointments.status = 'booked' AND substr(appointments.starts_at, 1, 10) = ?
       ORDER BY appointments.starts_at, appointments.id`,
    )
    .all(day) as AppointmentRow[]
  return rows.map(toAppointment)
}
