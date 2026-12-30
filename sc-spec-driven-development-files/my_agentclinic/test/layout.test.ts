import { describe, expect, it } from 'vitest'
import { app } from '../src/app.js'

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
