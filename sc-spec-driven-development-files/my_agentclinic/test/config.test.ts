import { describe, expect, it } from 'vitest'
import { DEFAULT_DATABASE_PATH, DEFAULT_PORT, resolveDatabasePath, resolvePort } from '../src/config.js'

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

describe('resolveDatabasePath', () => {
  it('defaults the database path when DATABASE_PATH is not set', () => {
    expect(DEFAULT_DATABASE_PATH).toBe('data/agentclinic.db')
    expect(resolveDatabasePath({})).toBe('data/agentclinic.db')
  })

  it('uses DATABASE_PATH when it is set', () => {
    expect(resolveDatabasePath({ DATABASE_PATH: '/tmp/clinic.db' })).toBe('/tmp/clinic.db')
  })

  it('falls back to the default database path when DATABASE_PATH is blank', () => {
    expect(resolveDatabasePath({ DATABASE_PATH: '' })).toBe('data/agentclinic.db')
    expect(resolveDatabasePath({ DATABASE_PATH: '   ' })).toBe('data/agentclinic.db')
  })
})
