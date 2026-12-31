import { describe, expect, it } from 'vitest'
import { createAgent } from '../src/db/agentsRepository.js'
import { createAilment } from '../src/db/ailmentsRepository.js'
import { bookAppointment, getAppointment } from '../src/db/appointmentsRepository.js'
import { createTherapy } from '../src/db/therapiesRepository.js'
import { clinicSlots } from '../src/domain/appointments.js'
import { TEST_NOW, makeTestApp, postForm } from './helpers.js'

function setup() {
  const { app, db } = makeTestApp()
  const claudette = createAgent(db, { name: 'Claudette', model: 'm', bio: 'b' })
  const gepetto = createAgent(db, { name: 'Gepetto', model: 'm', bio: 'b' })
  const ailment = createAilment(db, { name: 'Fatigue', description: 'f' })
  const nap = createTherapy(db, { name: 'Nap', description: 'n', ailmentIds: [ailment.id] })
  const zen = createTherapy(db, { name: 'Zen', description: 'z', ailmentIds: [ailment.id] })
  return { app, db, claudette, gepetto, nap, zen }
}

const timeOptions = (body: string) => {
  const select = body.slice(body.indexOf('name="startsAt"'), body.indexOf('</select>', body.indexOf('name="startsAt"')))
  return [...select.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1])
}

const upcomingSection = (body: string) => {
  const start = body.indexOf('>Upcoming appointments</h2>')
  return body.slice(start, body.indexOf('</section>', start))
}

describe('booking appointments', () => {
  it('shows the booking form', async () => {
    const { app, claudette, nap, zen } = setup()
    const res = await app.request(`/agents/${claudette.id}/appointments/new`)
    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toContain('<h1>Book an appointment</h1>')
    expect(body).toMatch(new RegExp(`<form method="post" action="/agents/${claudette.id}/appointments"`))
    expect(body).toContain('<label for="booking-therapyId">Therapy</label>')
    expect(body).toContain('<label for="booking-startsAt">Time</label>')
    expect(body).toContain(`<option value="${nap.id}">Nap</option>`)
    expect(body).toContain(`<option value="${zen.id}">Zen</option>`)

    const times = timeOptions(body)
    expect(times[0]).toBe('2027-01-04T11:00')
    expect(times).toEqual(clinicSlots(TEST_NOW))
    expect(body).toContain('<option value="2027-01-04T14:00">Mon 4 Jan, 14:00</option>')

    const pre = await (await app.request(`/agents/${claudette.id}/appointments/new?therapyId=${zen.id}`)).text()
    expect(pre).toContain(`<option value="${zen.id}" selected="">Zen</option>`)
    const bogus = await (await app.request(`/agents/${claudette.id}/appointments/new?therapyId=999`)).text()
    expect(bogus).not.toMatch(/<option value="\d+" selected="">/)
  })

  it('says when the clinic is fully booked', async () => {
    const { app, db, claudette, gepetto, nap } = setup()
    for (const slot of clinicSlots(TEST_NOW)) bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: slot })
    const body = await (await app.request(`/agents/${claudette.id}/appointments/new`)).text()
    expect(body).not.toContain('name="startsAt"')
    expect(body).toMatch(/<p class="empty-state">[^<]*fully booked/)

    const { app: empty, db: emptyDb } = makeTestApp()
    const lonely = createAgent(emptyDb, { name: 'Lonely', model: 'm', bio: 'b' })
    const noTherapies = await (await empty.request(`/agents/${lonely.id}/appointments/new`)).text()
    expect(noTherapies).not.toContain('<form method="post"')
    expect(noTherapies).toMatch(/<p class="empty-state">[^<]*no therapies/i)
  })

  it('books an appointment', async () => {
    const { app, claudette, gepetto, nap } = setup()
    const res = await postForm(app, `/agents/${claudette.id}/appointments`, {
      therapyId: String(nap.id),
      startsAt: '2027-01-05T14:00',
    })
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe(`/agents/${claudette.id}`)

    const page = await (await app.request(`/agents/${claudette.id}`)).text()
    const upcoming = upcomingSection(page)
    expect(upcoming).toContain('Tue 5 Jan, 14:00')
    expect(upcoming).toContain('Nap')

    for (const agent of [claudette, gepetto]) {
      const form = await (await app.request(`/agents/${agent.id}/appointments/new`)).text()
      expect(timeOptions(form)).not.toContain('2027-01-05T14:00')
    }
  })

  it('rejects an invalid booking', async () => {
    const { app, db, claudette, gepetto, nap } = setup()
    bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: '2027-01-05T09:00' })
    const path = `/agents/${claudette.id}/appointments`

    const missing = await postForm(app, path, { therapyId: '', startsAt: '2027-01-05T10:00' })
    expect(missing.status).toBe(400)
    const missingBody = await missing.text()
    expect(missingBody).toMatch(/<p class="field-error" id="therapyId-error">[^<]*required/)
    expect(missingBody).toMatch(/<select[^>]*name="therapyId"[^>]*aria-invalid="true"[^>]*aria-describedby="therapyId-error"/)
    expect(missingBody).toContain('<option value="2027-01-05T10:00" selected="">')

    const unknown = await postForm(app, path, { therapyId: '999', startsAt: '2027-01-05T10:00' })
    expect(unknown.status).toBe(400)
    expect(await unknown.text()).toContain('id="therapyId-error"')

    for (const startsAt of ['2027-01-04T10:00', '2027-01-05T09:00', '2027-01-09T10:00', '']) {
      const res = await postForm(app, path, { therapyId: String(nap.id), startsAt })
      expect(res.status, startsAt).toBe(400)
      const body = await res.text()
      expect(body, startsAt).toContain('<p class="field-error" id="startsAt-error">')
      expect(body).toContain(`<option value="${nap.id}" selected="">Nap</option>`)
    }

    const page = await (await app.request(`/agents/${claudette.id}`)).text()
    expect(upcomingSection(page)).toContain('<p class="empty-state">')
  })

  it('cancels an appointment', async () => {
    const { app, db, claudette, nap } = setup()
    const appointment = bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-05T14:00' })!

    const before = await (await app.request(`/agents/${claudette.id}`)).text()
    expect(upcomingSection(before)).toContain(`action="/agents/${claudette.id}/appointments/${appointment.id}/cancel"`)

    const res = await postForm(app, `/agents/${claudette.id}/appointments/${appointment.id}/cancel`, {})
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe(`/agents/${claudette.id}`)
    expect(getAppointment(db, appointment.id)?.status).toBe('cancelled')

    const after = await (await app.request(`/agents/${claudette.id}`)).text()
    expect(upcomingSection(after)).not.toContain('Tue 5 Jan, 14:00')
    const form = await (await app.request(`/agents/${claudette.id}/appointments/new`)).text()
    expect(timeOptions(form)).toContain('2027-01-05T14:00')
  })

  it("refuses to cancel what it can't", async () => {
    const { app, db, claudette, gepetto, nap } = setup()
    const theirs = bookAppointment(db, gepetto.id, { therapyId: nap.id, startsAt: '2027-01-05T14:00' })!
    const past = bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-04T09:00' })!
    const done = bookAppointment(db, claudette.id, { therapyId: nap.id, startsAt: '2027-01-05T15:00' })!
    await postForm(app, `/agents/${claudette.id}/appointments/${done.id}/cancel`, {})

    for (const id of [String(theirs.id), String(past.id), String(done.id), '999', 'abc']) {
      const res = await postForm(app, `/agents/${claudette.id}/appointments/${id}/cancel`, {})
      expect(res.status, id).toBe(404)
    }
    expect(getAppointment(db, theirs.id)?.status).toBe('booked')
    expect(getAppointment(db, past.id)?.status).toBe('booked')
  })
})
