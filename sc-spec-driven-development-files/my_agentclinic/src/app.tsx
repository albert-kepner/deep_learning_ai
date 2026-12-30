import { fileURLToPath } from 'node:url'
import { serveStatic } from '@hono/node-server/serve-static'
import type { Database } from 'better-sqlite3'
import { Hono } from 'hono'
import { render } from './render.js'
import { agentRoutes } from './routes/agents.js'
import { HomePage } from './views/HomePage.js'

/** `public/` at the project root; works from both `src/` (dev, tests) and `dist/` (build). */
const publicDir = fileURLToPath(new URL('../public', import.meta.url))

export function createApp({ db }: { db: Database }) {
  const app = new Hono()

  app.use('/styles.css', serveStatic({ root: publicDir }))

  app.get('/', (c) => render(c, <HomePage />))

  app.route('/agents', agentRoutes(db))

  return app
}
