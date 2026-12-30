import { describe, expect, it } from 'vitest'
import { createAgent, listAgents } from '../src/db/agentsRepository.js'
import { makeTestApp } from './helpers.js'

describe('GET /agents', () => {
  it('lists agents', async () => {
    const { app, db } = makeTestApp({ seed: true })
    const res = await app.request('/agents')

    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/text\/html/)
    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<title>Agents · AgentClinic</title>')
    expect(body).toContain('<h1>Agents</h1>')

    const agents = listAgents(db)
    expect(agents.length).toBeGreaterThan(0)
    let last = -1
    for (const agent of agents) {
      const at = body.indexOf(`<a class="agent-card__name" href="/agents/${agent.id}">${agent.name}</a>`)
      expect(at).toBeGreaterThan(last)
      expect(body).toContain(agent.model)
      last = at
    }
  })

  it('shows an empty state', async () => {
    const { app } = makeTestApp()
    const body = await (await app.request('/agents')).text()

    expect(body).not.toContain('class="agent-card"')
    expect(body).toMatch(/<p class="empty-state">[^]*<a href="\/agents\/new">/)
  })
})

describe('GET /agents/:id', () => {
  it('shows an agent', async () => {
    const { app, db } = makeTestApp()
    const agent = createAgent(db, { name: 'Gepetto', model: 'gpt-4o', bio: 'Make it pop.' })

    const res = await app.request(`/agents/${agent.id}`)
    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<title>Gepetto · AgentClinic</title>')
    expect(body).toContain('<h1>Gepetto</h1>')
    expect(body).toContain('<dd>gpt-4o</dd>')
    expect(body).toContain('<dd>Make it pop.</dd>')
    expect(body).toContain('<a href="/agents">← All agents</a>')
  })

  it('returns 404 for an unknown agent', async () => {
    const { app } = makeTestApp({ seed: true })
    const res = await app.request('/agents/9999')

    expect(res.status).toBe(404)
    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<header class="site-header">')
    expect(body).toContain('<h1>Agent not found</h1>')
    expect(body).toContain('href="/agents"')
  })

  it('returns 404 for a non-numeric id', async () => {
    const { app } = makeTestApp({ seed: true })
    for (const id of ['abc', '1.5', '-1', '0', '01x']) {
      const res = await app.request(`/agents/${id}`)
      expect(res.status, id).toBe(404)
      expect(await res.text()).toContain('<h1>Agent not found</h1>')
    }
  })

  it('escapes user-entered text', async () => {
    const { app, db } = makeTestApp()
    const agent = createAgent(db, {
      name: '<b>Bold</b>',
      model: 'm & m',
      bio: '<script>alert("hi")</script>',
    })

    const detail = await (await app.request(`/agents/${agent.id}`)).text()
    expect(detail).not.toContain('<script>alert')
    expect(detail).not.toContain('<b>Bold</b>')
    expect(detail).toContain('&lt;script&gt;')
    expect(detail).toContain('&lt;b&gt;Bold&lt;/b&gt;')
    expect(detail).toContain('m &amp; m')

    const list = await (await app.request('/agents')).text()
    expect(list).not.toContain('<b>Bold</b>')
    expect(list).toContain('&lt;b&gt;Bold&lt;/b&gt;')
  })
})
