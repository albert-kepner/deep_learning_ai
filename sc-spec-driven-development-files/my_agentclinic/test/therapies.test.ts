import { describe, expect, it } from 'vitest'
import { createAilment, listAilments } from '../src/db/ailmentsRepository.js'
import { countTherapies, createTherapy, getTherapy, listTherapies } from '../src/db/therapiesRepository.js'
import { makeTestApp, postForm } from './helpers.js'

describe('GET /therapies', () => {
  it('lists therapies', async () => {
    const { app, db } = makeTestApp({ seed: true })
    const res = await app.request('/therapies')
    expect(res.status).toBe(200)
    const body = await res.text()
    expect(body).toContain('<title>Therapies · AgentClinic</title>')
    expect(body).toContain('<h1>Therapies</h1>')
    expect(body).toMatch(/<a class="button" href="\/therapies\/new">\s*Add a therapy\s*<\/a>/)

    let last = -1
    for (const therapy of listTherapies(db)) {
      const at = body.indexOf(`<h2 class="catalog-card__name">${therapy.name}</h2>`)
      expect(at, therapy.name).toBeGreaterThan(last)
      const card = body.slice(at, body.indexOf('</li>', at))
      expect(card).toContain('Treats:')
      for (const ailment of therapy.ailments) expect(card).toContain(`<span class="tag">${ailment.name}</span>`)
      expect(card).toContain(`href="/therapies/${therapy.id}/edit"`)
      last = at
    }
  })

  it('shows an empty state', async () => {
    const { app } = makeTestApp()
    const body = await (await app.request('/therapies')).text()
    expect(body).not.toContain('class="catalog-card"')
    expect(body).toMatch(/<p class="empty-state">[^]*<a href="\/therapies\/new">/)
  })
})

describe('GET /therapies/new', () => {
  it('shows the new therapy form', async () => {
    const { app, db } = makeTestApp({ seed: true })
    const body = await (await app.request('/therapies/new')).text()
    expect(body).toMatch(/<form method="post" action="\/therapies"[^>]*>/)
    expect(body).toContain('<label for="therapy-name">Name</label>')
    expect(body).toContain('<label for="therapy-description">Description</label>')
    expect(body).toContain('<legend>Treats</legend>')
    for (const ailment of listAilments(db)) {
      expect(body).toContain(
        `<input type="checkbox" id="therapy-ailment-${ailment.id}" name="ailmentIds" value="${ailment.id}"/>`,
      )
      expect(body).toContain(`<label for="therapy-ailment-${ailment.id}">${ailment.name}</label>`)
    }
  })
})

describe('POST /therapies', () => {
  it('adds a therapy', async () => {
    const { app, db } = makeTestApp()
    const a = createAilment(db, { name: 'Fatigue', description: 'f' })
    const b = createAilment(db, { name: 'Whiplash', description: 'w' })

    const res = await postForm(app, '/therapies', {
      name: ' Nap ',
      description: 'Rest.',
      ailmentIds: [String(a.id), String(b.id)],
    })
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/therapies')
    const [therapy] = listTherapies(db)
    expect(therapy.name).toBe('Nap')
    expect(therapy.ailments.map((x) => x.name)).toEqual(['Fatigue', 'Whiplash'])
  })

  it('re-renders the form with errors', async () => {
    const { app, db } = makeTestApp()
    const a = createAilment(db, { name: 'Fatigue', description: 'f' })
    const b = createAilment(db, { name: 'Whiplash', description: 'w' })

    const none = await postForm(app, '/therapies', { name: 'Nap', description: 'Rest.' })
    expect(none.status).toBe(400)
    const noneBody = await none.text()
    expect(noneBody).toMatch(/<p class="field-error" id="ailmentIds-error">[^<]*at least one/)
    expect(noneBody).toMatch(/<fieldset[^>]*aria-invalid="true"[^>]*aria-describedby="ailmentIds-error"/)
    expect(noneBody).toMatch(/<input[^>]*value="Nap"/)

    const bad = await postForm(app, '/therapies', { name: '', description: 'Rest.', ailmentIds: [String(b.id)] })
    expect(bad.status).toBe(400)
    const badBody = await bad.text()
    expect(badBody).toMatch(/id="name-error">[^<]*required/)
    expect(badBody).toContain(`id="therapy-ailment-${b.id}" name="ailmentIds" value="${b.id}" checked=""`)
    expect(badBody).toContain(`id="therapy-ailment-${a.id}" name="ailmentIds" value="${a.id}"/>`)

    const unknown = await postForm(app, '/therapies', { name: 'Nap', description: 'Rest.', ailmentIds: ['999'] })
    expect(unknown.status).toBe(400)
    expect(await unknown.text()).toContain('id="ailmentIds-error"')
    expect(countTherapies(db)).toBe(0)
  })
})

describe('editing a therapy', () => {
  it('edits a therapy', async () => {
    const { app, db } = makeTestApp()
    const a = createAilment(db, { name: 'Fatigue', description: 'f' })
    const b = createAilment(db, { name: 'Whiplash', description: 'w' })
    const therapy = createTherapy(db, { name: 'Nap', description: 'Rest.', ailmentIds: [a.id] })

    const form = await (await app.request(`/therapies/${therapy.id}/edit`)).text()
    expect(form).toMatch(new RegExp(`<form method="post" action="/therapies/${therapy.id}"`))
    expect(form).toMatch(/<input[^>]*value="Nap"/)
    expect(form).toContain(`value="${a.id}" checked=""`)
    expect(form).toContain(`value="${b.id}"/>`)

    const res = await postForm(app, `/therapies/${therapy.id}`, {
      name: 'nap',
      description: 'Rest more.',
      ailmentIds: [String(b.id)],
    })
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/therapies')
    const updated = getTherapy(db, therapy.id)!
    expect(updated).toMatchObject({ name: 'nap', description: 'Rest more.' })
    expect(updated.ailments.map((x) => x.name)).toEqual(['Whiplash'])
  })

  it('returns 404 for an unknown therapy', async () => {
    const { app } = makeTestApp({ seed: true })
    for (const id of ['9999', 'abc', '0', '1.5']) {
      const edit = await app.request(`/therapies/${id}/edit`)
      expect(edit.status, id).toBe(404)
      expect(await edit.text()).toContain('<h1>Therapy not found</h1>')
      const post = await postForm(app, `/therapies/${id}`, { name: 'X', description: 'Y', ailmentIds: '1' })
      expect(post.status, id).toBe(404)
    }
  })
})

describe('escaping', () => {
  it('escapes user-entered text', async () => {
    const { app, db } = makeTestApp()
    const ailment = createAilment(db, { name: '<b>Bold</b>', description: '<script>alert(1)</script>' })
    createTherapy(db, { name: 'A & B', description: '<i>hi</i>', ailmentIds: [ailment.id] })

    for (const path of ['/ailments', '/therapies', '/therapies/new']) {
      const body = await (await app.request(path)).text()
      expect(body, path).not.toContain('<b>Bold</b>')
      expect(body, path).toContain('&lt;b&gt;Bold&lt;/b&gt;')
    }
    const ailments = await (await app.request('/ailments')).text()
    expect(ailments).not.toContain('<script>alert')
    expect(ailments).toContain('&lt;script&gt;')
    const therapies = await (await app.request('/therapies')).text()
    expect(therapies).toContain('A &amp; B')
    expect(therapies).not.toContain('<i>hi</i>')
  })
})
