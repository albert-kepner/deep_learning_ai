import { createApp } from '../src/app.js'
import { openDatabase } from '../src/db/database.js'
import { seedClinic } from '../src/db/seed.js'

/** The fixed test clock: Monday 4 January 2027, 10:30 local time. */
export const TEST_NOW = new Date(2027, 0, 4, 10, 30)

/** A fresh app backed by its own in-memory database, with a fixed clock. */
export function makeTestApp({ seed = false, now = () => TEST_NOW }: { seed?: boolean; now?: () => Date } = {}) {
  const db = openDatabase(':memory:')
  if (seed) seedClinic(db)
  return { app: createApp({ db, now }), db }
}

type FormFields = Record<string, string | string[]>

/** Posts URL-encoded form fields to the app; an array value sends the field once per item. */
export function postForm(app: ReturnType<typeof createApp>, path: string, fields: FormFields) {
  const body = new URLSearchParams()
  for (const [name, value] of Object.entries(fields)) {
    for (const v of Array.isArray(value) ? value : [value]) body.append(name, v)
  }
  return app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })
}
