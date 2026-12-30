import { createApp } from '../src/app.js'
import { openDatabase } from '../src/db/database.js'
import { seedAgents } from '../src/db/seed.js'

/** A fresh app backed by its own in-memory database. */
export function makeTestApp({ seed = false }: { seed?: boolean } = {}) {
  const db = openDatabase(':memory:')
  if (seed) seedAgents(db)
  return { app: createApp({ db }), db }
}

/** Posts URL-encoded form fields to the app. */
export function postForm(app: ReturnType<typeof createApp>, path: string, fields: Record<string, string>) {
  return app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  })
}
