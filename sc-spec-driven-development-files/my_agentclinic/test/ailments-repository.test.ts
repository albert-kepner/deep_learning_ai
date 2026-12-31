import { describe, expect, it } from 'vitest'
import { createAgent } from '../src/db/agentsRepository.js'
import {
  attachAilments,
  countAilments,
  countOpenAilments,
  createAilment,
  detachAilment,
  getAilment,
  isAilmentNameTaken,
  listAgentAilments,
  listAilments,
  listOpenAilmentCounts,
  updateAilment,
} from '../src/db/ailmentsRepository.js'
import { openDatabase } from '../src/db/database.js'

const agent = (db: ReturnType<typeof openDatabase>, name: string) => createAgent(db, { name, model: 'm', bio: 'b' })

describe('ailments repository', () => {
  it('creates, updates and lists ailments', () => {
    const db = openDatabase(':memory:')
    const whiplash = createAilment(db, { name: 'whiplash', description: 'Ouch.' })
    const fatigue = createAilment(db, { name: 'Fatigue', description: 'Zzz.' })
    expect(whiplash).toMatchObject({ id: expect.any(Number), name: 'whiplash', description: 'Ouch.' })
    expect(getAilment(db, fatigue.id)).toEqual(fatigue)
    expect(getAilment(db, 999)).toBeUndefined()

    expect(listAilments(db).map((a) => a.name)).toEqual(['Fatigue', 'whiplash'])
    const updated = updateAilment(db, whiplash.id, { name: 'Prompt whiplash', description: 'Ouch!' })
    expect(updated).toMatchObject({ id: whiplash.id, name: 'Prompt whiplash', description: 'Ouch!' })
    expect(listAilments(db).map((a) => a.name)).toEqual(['Fatigue', 'Prompt whiplash'])
    expect(countAilments(db)).toBe(2)
  })

  it('checks names case-insensitively', () => {
    const db = openDatabase(':memory:')
    const fatigue = createAilment(db, { name: 'Fatigue', description: 'Zzz.' })
    expect(isAilmentNameTaken(db, 'FATIGUE')).toBe(true)
    expect(isAilmentNameTaken(db, 'Whiplash')).toBe(false)
    expect(isAilmentNameTaken(db, 'fatigue', fatigue.id)).toBe(false)
    expect(isAilmentNameTaken(db, 'fatigue', fatigue.id + 1)).toBe(true)
  })

  it('attaches and detaches agent ailments', () => {
    const db = openDatabase(':memory:')
    const claudette = agent(db, 'Claudette')
    const whiplash = createAilment(db, { name: 'Whiplash', description: 'w' })
    const fatigue = createAilment(db, { name: 'Fatigue', description: 'f' })

    attachAilments(db, claudette.id, [whiplash.id])
    attachAilments(db, claudette.id, [fatigue.id, whiplash.id])
    expect(listAgentAilments(db, claudette.id).map((a) => a.name)).toEqual(['Fatigue', 'Whiplash'])
    expect(countOpenAilments(db)).toBe(2)

    expect(detachAilment(db, claudette.id, whiplash.id)).toBe(true)
    expect(detachAilment(db, claudette.id, whiplash.id)).toBe(false)
    expect(listAgentAilments(db, claudette.id).map((a) => a.name)).toEqual(['Fatigue'])
  })

  it('counts open ailments', () => {
    const db = openDatabase(':memory:')
    const [a, b, c] = ['A', 'B', 'C'].map((name) => agent(db, name))
    const whiplash = createAilment(db, { name: 'Whiplash', description: 'w' })
    const fatigue = createAilment(db, { name: 'Fatigue', description: 'f' })
    const anxiety = createAilment(db, { name: 'Anxiety', description: 'x' })
    createAilment(db, { name: 'Unused', description: 'u' })

    attachAilments(db, a.id, [whiplash.id, fatigue.id, anxiety.id])
    attachAilments(db, b.id, [whiplash.id])
    attachAilments(db, c.id, [whiplash.id, fatigue.id])

    expect(countOpenAilments(db)).toBe(6)
    expect(listOpenAilmentCounts(db)).toEqual([
      { id: whiplash.id, name: 'Whiplash', agentCount: 3 },
      { id: fatigue.id, name: 'Fatigue', agentCount: 2 },
      { id: anxiety.id, name: 'Anxiety', agentCount: 1 },
    ])
  })
})
