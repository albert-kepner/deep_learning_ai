import { describe, expect, it } from 'vitest'
import { DEFAULT_PORT, resolvePort } from '../src/config.js'

describe('resolvePort', () => {
  it('defaults to 3000 when PORT is not set', () => {
    expect(DEFAULT_PORT).toBe(3000)
    expect(resolvePort({})).toBe(3000)
  })

  it('uses PORT when it is set', () => {
    expect(resolvePort({ PORT: '4000' })).toBe(4000)
  })

  it('falls back to 3000 when PORT is not a valid port', () => {
    expect(resolvePort({ PORT: '' })).toBe(3000)
    expect(resolvePort({ PORT: 'abc' })).toBe(3000)
    expect(resolvePort({ PORT: '70000' })).toBe(3000)
  })
})
