import { describe, expect, it } from 'vitest'
import { createAgent } from '../src/db/agentsRepository.js'
import { createAilment } from '../src/db/ailmentsRepository.js'
import {
  bookAppointment,
  cancelAppointment,
  getAppointment,
  listAppointmentsOn,
  listBookedSlots,
  listUpcomingAppointments,
} from '../src/db/appointmentsRepository.js'
import { openDatabase } from '../src/db/database.js'
import { createTherapy } from '../src/db/therapiesRepository.js'

function setup() {
  const db = openDatabase(':memory:')
  const ailment = createAilment(db, { name: 'Fatigue', description: 'f' })
  const nap = createTherapy(db, { name: 'Nap', description: 'n', ailmentIds: [ailment.id] })
  const zen = createTherapy(db, { name: 'Zen', description: 'z', ailmentIds: [ailment.id] })
  const claudette = createAgent(db, { name: 'Claudette', model: 'm', bio: 'b' })
  const gepetto = createAgent(db, { name: 'Gepetto', model: 'm', bio: 'b' })
  return { db, nap, zen, claudette, gepetto }
}

describe('appointments repository', () => {
  it('books appointments one per slot', () => {
    const { db, nap, claudette, gepetto } = setup()
    const appointment = bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-04T11:00' })
    expect(appointment).toEqual({
      id: expect.any(Number),
      agentId: claudette.id,
      therapyId: nap.id,
      therapyName: 'Nap',
      agentName: 'Claudette',
      startsAt: '2027-01-04T11:00',
      status: 'booked',
    })
    expect(getAppointment(db, appointment!.id)).toEqual(appointment)
    expect(bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: '2027-01-04T11:00' })).toBeUndefined()
    expect(listBookedSlots(db, '2027-01-04T10:30')).toEqual(['2027-01-04T11:00'])
    expect(listBookedSlots(db, '2027-01-04T11:30')).toEqual([])
  })

  it('lists upcoming appointments', () => {
    const { db, nap, zen, claudette, gepetto } = setup()
    bookAppointment(db, claudette.id, { therapyId: zen.id, startsAt: '2027-01-06T09:00' })
    bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-04T09:00' })
    bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-05T14:00' })
    bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: '2027-01-05T15:00' })
    const cancelled = bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-05T10:00' })!
    cancelAppointment(db, cancelled.id)

    const upcoming = listUpcomingAppointments(db, claudette.id, '2027-01-04T10:30')
    expect(upcoming.map((a) => [a.startsAt, a.therapyName])).toEqual([
      ['2027-01-05T14:00', 'Nap'],
      ['2027-01-06T09:00', 'Zen'],
    ])
  })

  it('cancels an appointment', () => {
    const { db, nap, claudette, gepetto } = setup()
    const appointment = bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-04T11:00' })!

    expect(cancelAppointment(db, appointment.id)).toBe(true)
    expect(getAppointment(db, appointment.id)?.status).toBe('cancelled')
    expect(cancelAppointment(db, appointment.id)).toBe(false)
    expect(listBookedSlots(db, '2027-01-04T00:00')).toEqual([])
    expect(bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: '2027-01-04T11:00' })).toBeDefined()
  })

  it("lists a day's appointments", () => {
    const { db, nap, zen, claudette, gepetto } = setup()
    bookAppointment(db, gepetto.id, { therapyId: zen.id, startsAt: '2027-01-04T15:00' })
    bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-04T11:00' })
    bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-05T11:00' })
    const cancelled = bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: '2027-01-04T13:00' })!
    cancelAppointment(db, cancelled.id)

    expect(listAppointmentsOn(db, '2027-01-04').map((a) => [a.startsAt, a.agentName, a.therapyName])).toEqual([
      ['2027-01-04T11:00', 'Claudette', 'Nap'],
      ['2027-01-04T15:00', 'Gepetto', 'Zen'],
    ])
    expect(listAppointmentsOn(db, '2027-01-06')).toEqual([])
  })
})
