import { serve } from '@hono/node-server'
import { app } from './app.js'
import { resolvePort } from './config.js'

serve({ fetch: app.fetch, port: resolvePort() }, (info) => {
  console.log(`AgentClinic is open at http://localhost:${info.port}`)
})
