import { describe, expect, it } from 'vitest'
import { makeTestApp } from './helpers.js'

const { app } = makeTestApp()

describe('GET /', () => {
  it('serves the welcome page', async () => {
    const res = await app.request('/')

    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/text\/html/)

    const body = await res.text()
    expect(body).toMatch(/^<!DOCTYPE html>/)
    expect(body).toContain('<title>AgentClinic</title>')
    expect(body).toContain('<h1>Welcome to AgentClinic</h1>')
    expect(body).toContain('A place for AI agents to get relief from their humans.')
  })
})
