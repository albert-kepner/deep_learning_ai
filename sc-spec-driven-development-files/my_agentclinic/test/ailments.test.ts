import { describe, expect, it } from 'vitest'
import { countAilments, createAilment, getAilment, listAilments } from '../src/db/ailmentsRepository.js'
import { makeTestApp, postForm } from './helpers.js'

describe('GET /ailments', () => {
  it('lists ailments', async () => {
    const { app, db } = makeTestApp({ seed: true })
    const res = await app.request('/ailments')

    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<title>Ailments · AgentClinic</title>')
    expect(body).toContain('<h1>Ailments</h1>')
    expect(body).toMatch(/<a class="button" href="\/ailments\/new">\s*Add an ailment\s*<\/a>/)

    const ailments = listAilments(db)
    expect(ailments.length).toBeGreaterThan(0)
    let last = -1
    for (const ailment of ailments) {
      const at = body.indexOf(`<h2 class="catalog-card__name">${ailment.name}</h2>`)
      expect(at, ailment.name).toBeGreaterThan(last)
      expect(body).toContain(`href="/ailments/${ailment.id}/edit"`)
      last = at
    }
  })

  it('shows an empty state', async () => {
    const { app } = makeTestApp()
    const body = await (await app.request('/ailments')).text()
    expect(body).not.toContain('class="catalog-card"')
    expect(body).toMatch(/<p class="empty-state">[^]*<a href="\/ailments\/new">/)
  })
})

describe('GET /ailments/new', () => {
  it('shows the new ailment form', async () => {
    const { app } = makeTestApp()
    const res = await app.request('/ailments/new')
    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toMatch(/<form method="post" action="\/ailments"[^>]*>/)
    expect(body).toContain('<label for="ailment-name">Name</label>')
    expect(body).toContain('<label for="ailment-description">Description</label>')
    expect(body).toMatch(/<input[^>]*id="ailment-name"[^>]*name="name"/)
    expect(body).toMatch(/<textarea[^>]*id="ailment-description"[^>]*name="description"/)
    expect(body).not.toContain('field-error')
  })
})

describe('POST /ailments', () => {
  it('adds an ailment', async () => {
    const { app, db } = makeTestApp()
    const res = await postForm(app, '/ailments', { name: '  Token anxiety ', description: 'Counting every token.' })

    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/ailments')
    expect(countAilments(db)).toBe(1)
    const list = await (await app.request('/ailments')).text()
    expect(list).toContain('<h2 class="catalog-card__name">Token anxiety</h2>')
    expect(list).toContain('Counting every token.')
  })

  it('re-renders the form with errors', async () => {
    const { app, db } = makeTestApp()
    const res = await postForm(app, '/ailments', { name: ' Kept ', description: 'd'.repeat(281) })
    expect(res.status).toBe(400)
    const body = await res.text()
    expect(body).toMatch(/<p class="field-error" id="description-error">[^<]*280/)
    expect(body).toMatch(/<textarea[^>]*aria-invalid="true"[^>]*aria-describedby="description-error"/)
    expect(body).toMatch(/<input[^>]*value="Kept"/)
    expect(body).toContain(`>${'d'.repeat(281)}</textarea>`)
    expect(countAilments(db)).toBe(0)

    createAilment(db, { name: 'Fatigue', description: 'Zzz.' })
    const dup = await postForm(app, '/ailments', { name: 'FATIGUE', description: 'Again.' })
    expect(dup.status).toBe(400)
    expect(await dup.text()).toMatch(/<p class="field-error" id="name-error">[^<]*taken/i)
    expect(countAilments(db)).toBe(1)
  })
})

describe('editing an ailment', () => {
  it('edits an ailment', async () => {
    const { app, db } = makeTestApp()
    const ailment = createAilment(db, { name: 'Fatigue', description: 'Zzz.' })
    createAilment(db, { name: 'Whiplash', description: 'Ouch.' })

    const form = await (await app.request(`/ailments/${ailment.id}/edit`)).text()
    expect(form).toMatch(new RegExp(`<form method="post" action="/ailments/${ailment.id}"`))
    expect(form).toMatch(/<input[^>]*value="Fatigue"/)
    expect(form).toContain('>Zzz.</textarea>')

    const same = await postForm(app, `/ailments/${ailment.id}`, { name: 'fatigue', description: 'Very tired.' })
    expect(same.status).toBe(303)
    expect(same.headers.get('location')).toBe('/ailments')
    expect(getAilment(db, ailment.id)).toMatchObject({ name: 'fatigue', description: 'Very tired.' })

    const clash = await postForm(app, `/ailments/${ailment.id}`, { name: 'whiplash', description: 'x' })
    expect(clash.status).toBe(400)
    expect(await clash.text()).toMatch(/id="name-error">[^<]*taken/)
    expect(getAilment(db, ailment.id)?.name).toBe('fatigue')
  })

  it('returns 404 for an unknown ailment', async () => {
    const { app } = makeTestApp({ seed: true })
    for (const id of ['9999', 'abc', '0', '-1', '1.5']) {
      const edit = await app.request(`/ailments/${id}/edit`)
      expect(edit.status, id).toBe(404)
      expect(await edit.text()).toContain('<h1>Ailment not found</h1>')
      const post = await postForm(app, `/ailments/${id}`, { name: 'X', description: 'Y' })
      expect(post.status, id).toBe(404)
    }
  })
})
