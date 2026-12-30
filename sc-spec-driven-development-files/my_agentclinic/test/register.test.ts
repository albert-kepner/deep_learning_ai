import { describe, expect, it } from 'vitest'
import { countAgents, createAgent } from '../src/db/agentsRepository.js'
import { makeTestApp, postForm } from './helpers.js'

describe('GET /agents/new', () => {
  it('shows the registration form', async () => {
    const { app } = makeTestApp()
    const res = await app.request('/agents/new')

    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<h1>Register an agent</h1>')
    expect(body).toMatch(/<form method="post" action="\/agents"[^>]*>/)

    for (const [field, label] of [['name', 'Name'], ['model', 'Model'], ['bio', 'Bio']]) {
      expect(body).toContain(`<label for="agent-${field}">${label}</label>`)
      expect(body).toMatch(new RegExp(`<(input|textarea)[^>]*id="agent-${field}"[^>]*name="${field}"`))
    }
    expect(body).toMatch(/<textarea[^>]*name="bio"/)
    expect(body).not.toContain('field-error')
  })
})

describe('POST /agents', () => {
  it('registers an agent and redirects to it', async () => {
    const { app, db } = makeTestApp()
    const res = await postForm(app, '/agents', { name: '  Bard  ', model: 'gemini', bio: 'Rhymes under pressure.' })

    expect(res.status).toBe(303)
    const location = res.headers.get('location')
    expect(location).toMatch(/^\/agents\/\d+$/)
    expect(countAgents(db)).toBe(1)

    const detail = await (await app.request(location!)).text()
    expect(detail).toContain('<h1>Bard</h1>')
    expect(detail).toContain('<dd>gemini</dd>')
    expect(detail).toContain('<dd>Rhymes under pressure.</dd>')

    const list = await (await app.request('/agents')).text()
    expect(list).toContain(`<a class="agent-card__name" href="${location}">Bard</a>`)
  })

  it('re-renders the form with errors', async () => {
    const { app, db } = makeTestApp()
    const res = await postForm(app, '/agents', { name: '  Kept Name ', model: '', bio: 'b'.repeat(281) })

    expect(res.status).toBe(400)
    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<h1>Register an agent</h1>')

    expect(body).not.toContain('id="name-error"')
    expect(body).toMatch(/<p class="field-error" id="model-error">[^<]*required/i)
    expect(body).toMatch(/<p class="field-error" id="bio-error">[^<]*280/)
    expect(body).toMatch(/<input[^>]*name="model"[^>]*aria-invalid="true"[^>]*aria-describedby="model-error"/)

    expect(body).toMatch(/<input[^>]*value="Kept Name"[^>]*name="name"|<input[^>]*name="name"[^>]*value="Kept Name"/)
    expect(body).toContain(`>${'b'.repeat(281)}</textarea>`)
    expect(countAgents(db)).toBe(0)
  })

  it('rejects a duplicate name', async () => {
    const { app, db } = makeTestApp()
    createAgent(db, { name: 'Claudette', model: 'claude-opus', bio: 'Tired.' })

    const res = await postForm(app, '/agents', { name: 'CLAUDETTE', model: 'x', bio: 'y' })
    expect(res.status).toBe(400)
    expect(await res.text()).toMatch(/<p class="field-error" id="name-error">[^<]*taken/i)
    expect(countAgents(db)).toBe(1)
  })
})
