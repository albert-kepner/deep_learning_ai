import { fileURLToPath } from 'node:url'
import { serveStatic } from '@hono/node-server/serve-static'
import type { Database } from 'better-sqlite3'
import { Hono } from 'hono'
import { render } from './render.js'
import { agentRoutes } from './routes/agents.js'
import { ailmentRoutes } from './routes/ailments.js'
import { appointmentRoutes } from './routes/appointments.js'
import { staffRoutes } from './routes/staff.js'
import { therapyRoutes } from './routes/therapies.js'
import { HomePage } from './views/HomePage.js'

/** `public/` at the project root; works from both `src/` (dev, tests) and `dist/` (build). */
const publicDir = fileURLToPath(new URL('../public', import.meta.url))

export type AppOptions = {
  db: Database
  /** The current time; tests pass a fixed clock. */
  now?: () => Date
}

export function createApp({ db, now = () => new Date() }: AppOptions) {
  const app = new Hono()

  app.use('/styles.css', serveStatic({ root: publicDir }))

  app.get('/', (c) => render(c, <HomePage />))

  app.route('/agents', agentRoutes(db, now))
  app.route('/agents', appointmentRoutes(db, now))
  app.route('/ailments', ailmentRoutes(db))
  app.route('/therapies', therapyRoutes(db))
  app.route('/staff', staffRoutes(db, now))

  return app
}
