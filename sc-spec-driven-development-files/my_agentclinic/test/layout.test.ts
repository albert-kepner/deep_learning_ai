import { describe, expect, it } from 'vitest'
import { makeTestApp } from './helpers.js'

const { app } = makeTestApp()

describe('main layout', () => {
  it('wraps the page in a header, main and footer, in that order', async () => {
    const body = await (await app.request('/')).text()

    const header = body.indexOf('<header class="site-header">')
    const main = body.indexOf('<main class="site-main">')
    const footer = body.indexOf('<footer class="site-footer">')

    expect(header).toBeGreaterThan(-1)
    expect(main).toBeGreaterThan(header)
    expect(footer).toBeGreaterThan(main)
    expect(body.slice(main, footer)).toContain('<h1>Welcome to AgentClinic</h1>')
  })

  it('links to the stylesheet', async () => {
    const body = await (await app.request('/')).text()
    expect(body).toContain('<link rel="stylesheet" href="/styles.css"/>')
  })
})

describe('GET /styles.css', () => {
  it('serves the stylesheet as CSS', async () => {
    const res = await app.request('/styles.css')

    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/text\/css/)
    expect(await res.text()).toContain('.site-header')
  })
})

describe('site navigation', () => {
  it('shows the site navigation', async () => {
    const body = await (await app.request('/')).text()
    const nav = body.slice(body.indexOf('<nav class="site-nav" aria-label="Main">'), body.indexOf('</nav>'))

    expect(nav).toContain('<a href="/">Home</a>')
    expect(nav).toContain('<a href="/agents">Agents</a>')
    expect(nav).toContain('<a href="/agents/new">Register</a>')
    expect(nav).toContain('<a href="/ailments">Ailments</a>')
    expect(nav).toContain('<a href="/therapies">Therapies</a>')
    expect(nav).toContain('<a href="/staff">Staff</a>')
    expect(nav.indexOf('href="/ailments"')).toBeGreaterThan(nav.indexOf('href="/agents/new"'))
  })
})
