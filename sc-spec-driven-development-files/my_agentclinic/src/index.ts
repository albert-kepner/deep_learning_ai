import { serve } from '@hono/node-server'
import { createApp } from './app.js'
import { resolveDatabasePath, resolvePort } from './config.js'
import { openDatabase } from './db/database.js'
import { seedAgents } from './db/seed.js'

const db = openDatabase(resolveDatabasePath())
seedAgents(db)

serve({ fetch: createApp({ db }).fetch, port: resolvePort() }, (info) => {
  console.log(`AgentClinic is open at http://localhost:${info.port}`)
})
