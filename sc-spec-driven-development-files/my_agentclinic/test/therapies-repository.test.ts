import { describe, expect, it } from 'vitest'
import { createAilment } from '../src/db/ailmentsRepository.js'
import { openDatabase } from '../src/db/database.js'
import {
  countTherapies,
  createTherapy,
  getTherapy,
  isTherapyNameTaken,
  listTherapies,
  updateTherapy,
} from '../src/db/therapiesRepository.js'

function setup() {
  const db = openDatabase(':memory:')
  const whiplash = createAilment(db, { name: 'Whiplash', description: 'w' })
  const fatigue = createAilment(db, { name: 'Fatigue', description: 'f' })
  const anxiety = createAilment(db, { name: 'Anxiety', description: 'a' })
  return { db, whiplash, fatigue, anxiety }
}

describe('therapies repository', () => {
  it('creates and updates therapies with their ailments', () => {
    const { db, whiplash, fatigue, anxiety } = setup()
    const nap = createTherapy(db, { name: 'Nap', description: 'Rest.', ailmentIds: [whiplash.id, fatigue.id] })
    expect(nap).toMatchObject({ name: 'Nap', description: 'Rest.' })
    expect(nap.ailments.map((a) => a.name)).toEqual(['Fatigue', 'Whiplash'])
    expect(getTherapy(db, nap.id)).toEqual(nap)
    expect(getTherapy(db, 999)).toBeUndefined()

    const updated = updateTherapy(db, nap.id, { name: 'Power nap', description: 'Short rest.', ailmentIds: [anxiety.id] })
    expect(updated).toMatchObject({ id: nap.id, name: 'Power nap', description: 'Short rest.' })
    expect(updated!.ailments.map((a) => a.name)).toEqual(['Anxiety'])
    expect(countTherapies(db)).toBe(1)

    expect(isTherapyNameTaken(db, 'POWER NAP')).toBe(true)
    expect(isTherapyNameTaken(db, 'power nap', nap.id)).toBe(false)
    expect(isTherapyNameTaken(db, 'Nap')).toBe(false)
  })

  it('lists therapies with their ailments', () => {
    const { db, whiplash, fatigue, anxiety } = setup()
    createTherapy(db, { name: 'zen', description: 'z', ailmentIds: [anxiety.id] })
    createTherapy(db, { name: 'Boundaries', description: 'b', ailmentIds: [whiplash.id, anxiety.id] })
    createTherapy(db, { name: 'Nap', description: 'n', ailmentIds: [fatigue.id] })

    const therapies = listTherapies(db)
    expect(therapies.map((t) => t.name)).toEqual(['Boundaries', 'Nap', 'zen'])
    expect(therapies.map((t) => t.ailments.map((a) => a.name))).toEqual([['Anxiety', 'Whiplash'], ['Fatigue'], ['Anxiety']])
  })
})
