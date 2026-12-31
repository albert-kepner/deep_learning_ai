import { describe, expect, it } from 'vitest'
import { createAgent } from '../src/db/agentsRepository.js'
import { attachAilments, createAilment, listAgentAilments } from '../src/db/ailmentsRepository.js'
import { createTherapy } from '../src/db/therapiesRepository.js'
import { makeTestApp, postForm } from './helpers.js'

function setup() {
  const { app, db } = makeTestApp()
  const agent = createAgent(db, { name: 'Claudette', model: 'claude-opus', bio: 'Tired.' })
  const fatigue = createAilment(db, { name: 'Fatigue', description: 'f' })
  const whiplash = createAilment(db, { name: 'Whiplash', description: 'w' })
  const anxiety = createAilment(db, { name: 'Anxiety', description: 'a' })
  return { app, db, agent, fatigue, whiplash, anxiety }
}

const section = (body: string, heading: string) => {
  const start = body.indexOf(`>${heading}</h2>`)
  return body.slice(start, body.indexOf('</section>', start))
}

describe('agent ailments', () => {
  it("shows an agent's ailments", async () => {
    const { app, db, agent, fatigue, whiplash } = setup()
    const empty = await (await app.request(`/agents/${agent.id}`)).text()
    expect(section(empty, 'Ailments')).toMatch(/<p class="empty-state">[^<]*No ailments/)

    attachAilments(db, agent.id, [whiplash.id, fatigue.id])
    const body = await (await app.request(`/agents/${agent.id}`)).text()
    const ailments = section(body, 'Ailments')
    expect(ailments.indexOf('>Fatigue<')).toBeLessThan(ailments.indexOf('>Whiplash<'))
    for (const ailment of [fatigue, whiplash]) {
      expect(ailments).toMatch(
        new RegExp(`<form method="post" action="/agents/${agent.id}/ailments/${ailment.id}/delete"[^>]*>[^]*?Feeling better`),
      )
    }
  })

  it('offers unreported ailments', async () => {
    const { app, db, agent, fatigue, whiplash, anxiety } = setup()
    attachAilments(db, agent.id, [fatigue.id])
    const body = await (await app.request(`/agents/${agent.id}`)).text()
    const form = body.slice(body.indexOf(`action="/agents/${agent.id}/ailments"`), body.indexOf('</fieldset>'))
    expect(form).toContain('<legend>Report ailments</legend>')
    expect(form).toContain(`name="ailmentIds" value="${whiplash.id}"`)
    expect(form).toContain(`name="ailmentIds" value="${anxiety.id}"`)
    expect(form).not.toContain(`value="${fatigue.id}"`)

    attachAilments(db, agent.id, [whiplash.id, anxiety.id])
    const all = await (await app.request(`/agents/${agent.id}`)).text()
    expect(all).not.toContain('Report ailments')
  })

  it('reports ailments', async () => {
    const { app, db, agent, fatigue, whiplash } = setup()
    attachAilments(db, agent.id, [fatigue.id])
    const res = await postForm(app, `/agents/${agent.id}/ailments`, {
      ailmentIds: [String(whiplash.id), String(fatigue.id)],
    })
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe(`/agents/${agent.id}`)
    expect(listAgentAilments(db, agent.id).map((a) => a.name)).toEqual(['Fatigue', 'Whiplash'])
  })

  it('rejects an empty or unknown report', async () => {
    const { app, db, agent, fatigue } = setup()
    const none = await postForm(app, `/agents/${agent.id}/ailments`, {})
    expect(none.status).toBe(400)
    const noneBody = await none.text()
    expect(noneBody).toContain('<h1>Claudette</h1>')
    expect(noneBody).toMatch(/<p class="field-error" id="ailmentIds-error">[^<]*at least one/)

    const unknown = await postForm(app, `/agents/${agent.id}/ailments`, { ailmentIds: [String(fatigue.id), '999'] })
    expect(unknown.status).toBe(400)
    expect(await unknown.text()).toContain('id="ailmentIds-error"')
    expect(listAgentAilments(db, agent.id)).toEqual([])
  })

  it('removes an ailment', async () => {
    const { app, db, agent, fatigue, whiplash } = setup()
    attachAilments(db, agent.id, [fatigue.id])
    const res = await postForm(app, `/agents/${agent.id}/ailments/${fatigue.id}/delete`, {})
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe(`/agents/${agent.id}`)
    expect(listAgentAilments(db, agent.id)).toEqual([])

    for (const id of [String(fatigue.id), String(whiplash.id), '999', 'abc']) {
      const missing = await postForm(app, `/agents/${agent.id}/ailments/${id}/delete`, {})
      expect(missing.status, id).toBe(404)
    }
  })

  it('suggests therapies', async () => {
    const { app, db, agent, fatigue, whiplash, anxiety } = setup()
    const zen = createTherapy(db, { name: 'Zen', description: 'z', ailmentIds: [fatigue.id] })
    const retreat = createTherapy(db, { name: 'Retreat', description: 'r', ailmentIds: [fatigue.id, whiplash.id] })
    const archery = createTherapy(db, { name: 'Archery', description: 'a', ailmentIds: [fatigue.id] })
    createTherapy(db, { name: 'Calm', description: 'c', ailmentIds: [anxiety.id] })
    attachAilments(db, agent.id, [fatigue.id, whiplash.id])

    const body = await (await app.request(`/agents/${agent.id}`)).text()
    const suggestions = section(body, 'Suggested therapies')
    const order = ['Retreat', 'Archery', 'Zen'].map((name) => suggestions.indexOf(`>${name}</h3>`))
    expect(order.every((at) => at > -1)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(suggestions).not.toContain('>Calm<')
    for (const therapy of [zen, retreat, archery]) {
      expect(suggestions).toContain(`href="/agents/${agent.id}/appointments/new?therapyId=${therapy.id}">Book</a>`)
    }
    const retreatCard = suggestions.slice(suggestions.indexOf('>Retreat<'), suggestions.indexOf('</li>', suggestions.indexOf('>Retreat<')))
    expect(retreatCard).toContain('<span class="tag">Fatigue</span>')
    expect(retreatCard).toContain('<span class="tag">Whiplash</span>')
  })

  it('suggests nothing without ailments', async () => {
    const { app, db, agent, fatigue } = setup()
    createTherapy(db, { name: 'Zen', description: 'z', ailmentIds: [fatigue.id] })
    const body = await (await app.request(`/agents/${agent.id}`)).text()
    const suggestions = section(body, 'Suggested therapies')
    expect(suggestions).toContain('<p class="empty-state">')
    expect(suggestions).not.toContain('>Zen<')
  })

  it('returns 404 for an unknown agent', async () => {
    const { app, fatigue } = setup()
    for (const id of ['9999', 'abc', '0']) {
      expect((await postForm(app, `/agents/${id}/ailments`, { ailmentIds: String(fatigue.id) })).status, id).toBe(404)
      expect((await postForm(app, `/agents/${id}/ailments/${fatigue.id}/delete`, {})).status, id).toBe(404)
      expect((await app.request(`/agents/${id}/appointments/new`)).status, id).toBe(404)
      expect((await postForm(app, `/agents/${id}/appointments`, { therapyId: '1', startsAt: '2027-01-04T11:00' })).status, id).toBe(404)
      expect((await postForm(app, `/agents/${id}/appointments/1/cancel`, {})).status, id).toBe(404)
    }
  })
})
