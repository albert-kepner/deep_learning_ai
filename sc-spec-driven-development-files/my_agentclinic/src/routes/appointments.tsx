import { Hono } from 'hono'
import type { Database } from 'better-sqlite3'
import { getAgent } from '../db/agentsRepository.js'
import {
  bookAppointment,
  cancelAppointment,
  getAppointment,
  listBookedSlots,
} from '../db/appointmentsRepository.js'
import { getTherapy, listTherapies } from '../db/therapiesRepository.js'
import type { Agent } from '../domain/agents.js'
import type { BookingErrors, BookingValues } from '../domain/appointments.js'
import { availableSlots, toSlot, validateBooking } from '../domain/appointments.js'
import { positiveId } from '../domain/validation.js'
import { render } from '../render.js'
import { BookAppointmentPage } from '../views/BookAppointmentPage.js'
import { NotFoundPage } from '../views/NotFoundPage.js'

/** Booking and cancelling, under `/agents/:id/appointments…`. Mounted at `/agents`. */
export function appointmentRoutes(db: Database, now: () => Date = () => new Date()) {
  const routes = new Hono()

  const findAgent = (param: string) => {
    const id = positiveId(param)
    return id === undefined ? undefined : getAgent(db, id)
  }

  const openSlots = (at: Date) => availableSlots(at, listBookedSlots(db, toSlot(at)))

  const bookingPage = (agent: Agent, at: Date, values?: BookingValues, errors?: BookingErrors) => (
    <BookAppointmentPage agent={agent} therapies={listTherapies(db)} slots={openSlots(at)} values={values} errors={errors} />
  )

  routes.get('/:id/appointments/new', (c) => {
    const agent = findAgent(c.req.param('id'))
    if (!agent) return render(c, <NotFoundPage />, 404)
    const therapyId = positiveId(c.req.query('therapyId'))
    const preselected = therapyId !== undefined && getTherapy(db, therapyId) ? therapyId : undefined
    return render(c, bookingPage(agent, now(), { therapyId: preselected, startsAt: '' }))
  })

  routes.post('/:id/appointments', async (c) => {
    const agent = findAgent(c.req.param('id'))
    if (!agent) return render(c, <NotFoundPage />, 404)

    const at = now()
    const body = await c.req.parseBody()
    const result = validateBooking(body, {
      therapyExists: (id) => getTherapy(db, id) !== undefined,
      availableSlots: openSlots(at),
    })
    if (!result.ok) return render(c, bookingPage(agent, at, result.value, result.errors), 400)

    if (!bookAppointment(db, agent.id, result.value)) {
      return render(c, bookingPage(agent, at, result.value, { startsAt: 'That time was just taken.' }), 400)
    }
    return c.redirect(`/agents/${agent.id}`, 303)
  })

  routes.post('/:id/appointments/:appointmentId/cancel', (c) => {
    const agent = findAgent(c.req.param('id'))
    if (!agent) return render(c, <NotFoundPage />, 404)

    const appointmentId = positiveId(c.req.param('appointmentId'))
    const appointment = appointmentId === undefined ? undefined : getAppointment(db, appointmentId)
    const cancellable =
      appointment &&
      appointment.agentId === agent.id &&
      appointment.status === 'booked' &&
      appointment.startsAt >= toSlot(now())
    if (!cancellable || !cancelAppointment(db, appointment.id)) {
      return render(
        c,
        <NotFoundPage what="Appointment" backHref={`/agents/${agent.id}`} backLabel={`Back to ${agent.name}`} />,
        404,
      )
    }
    return c.redirect(`/agents/${agent.id}`, 303)
  })

  return routes
}
