import { describe, expect, it } from 'vitest'
import { createAgent } from '../src/db/agentsRepository.js'
import { attachAilments, createAilment } from '../src/db/ailmentsRepository.js'
import { bookAppointment, cancelAppointment } from '../src/db/appointmentsRepository.js'
import { createTherapy } from '../src/db/therapiesRepository.js'
import { makeTestApp } from './helpers.js'

function setup() {
  const { app, db } = makeTestApp()
  const [a, b, c] = ['Claudette', 'Gepetto', 'Lama Lou'].map((name) => createAgent(db, { name, model: 'm', bio: 'b' }))
  const fatigue = createAilment(db, { name: 'Fatigue', description: 'f' })
  const whiplash = createAilment(db, { name: 'Whiplash', description: 'w' })
  createAilment(db, { name: 'Unused', description: 'u' })
  attachAilments(db, a.id, [fatigue.id, whiplash.id])
  attachAilments(db, b.id, [whiplash.id])
  attachAilments(db, c.id, [whiplash.id])
  const nap = createTherapy(db, { name: 'Nap', description: 'n', ailmentIds: [fatigue.id] })
  const zen = createTherapy(db, { name: 'Zen', description: 'z', ailmentIds: [whiplash.id] })
  bookAppointment(db, b.id, { therapyId: zen.id, startsAt: '2027-01-04T15:00' })
  bookAppointment(db, a.id, { therapyId: nap.id, startsAt: '2027-01-04T09:00' })
  bookAppointment(db, a.id, { therapyId: nap.id, startsAt: '2027-01-05T09:00' })
  cancelAppointment(db, bookAppointment(db, c.id, { therapyId: nap.id, startsAt: '2027-01-04T12:00' })!.id)
  return { app, agents: [a, b, c] }
}

const section = (body: string, heading: string) => {
  const start = body.indexOf(`>${heading}</h2>`)
  return body.slice(start, body.indexOf('</section>', start))
}

describe('GET /staff', () => {
  it('shows the summary counts', async () => {
    const { app } = setup()
    const res = await app.request('/staff')
    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toContain('<title>Staff dashboard · AgentClinic</title>')
    expect(body).toContain('<h1>Staff dashboard</h1>')
    expect(body).toMatch(/<ul class="stat-tiles">/)
    expect(body).toMatch(/id="stat-agents">3<\/span><span class="stat-tile__label">Agents</)
    expect(body).toMatch(/id="stat-open-ailments">4<\/span><span class="stat-tile__label">Open ailments</)
    expect(body).toMatch(/id="stat-appointments-today">2<\/span><span class="stat-tile__label">Appointments today</)
  })

  it('lists open ailments', async () => {
    const { app } = setup()
    const open = section(await (await app.request('/staff')).text(), 'Open ailments')
    expect(open).toContain('<td>Whiplash</td><td>3</td>')
    expect(open).toContain('<td>Fatigue</td><td>1</td>')
    expect(open.indexOf('Whiplash')).toBeLessThan(open.indexOf('Fatigue'))
    expect(open).not.toContain('Unused')
  })

  it("lists today's appointments", async () => {
    const { app, agents } = setup()
    const today = section(await (await app.request('/staff')).text(), 'Today&#39;s appointments')
    const nine = today.indexOf('>09:00</time>')
    const three = today.indexOf('>15:00</time>')
    expect(nine).toBeGreaterThan(-1)
    expect(three).toBeGreaterThan(nine)
    expect(today).toContain(`<a href="/agents/${agents[0].id}">Claudette</a>`)
    expect(today).toContain(`<a href="/agents/${agents[1].id}">Gepetto</a>`)
    expect(today).toContain('<td>Zen</td>')
    expect(today).not.toContain('12:00')
    expect(today).not.toContain('Lama Lou')
    expect(today.match(/<tr>/g)).toHaveLength(3) // header + 2 rows
  })

  it('shows empty states', async () => {
    const { app } = makeTestApp()
    const body = await (await app.request('/staff')).text()
    expect(body).toMatch(/id="stat-agents">0</)
    expect(section(body, 'Open ailments')).toContain('<p class="empty-state">')
    expect(section(body, 'Today&#39;s appointments')).toContain('<p class="empty-state">')
    expect(body).not.toContain('<table')
  })

  it('links to the catalogs', async () => {
    const { app } = makeTestApp()
    const body = await (await app.request('/staff')).text()
    const main = body.slice(body.indexOf('<main'), body.indexOf('</main>'))
    expect(main).toMatch(/<a [^>]*href="\/ailments"/)
    expect(main).toMatch(/<a [^>]*href="\/therapies"/)
  })
})
