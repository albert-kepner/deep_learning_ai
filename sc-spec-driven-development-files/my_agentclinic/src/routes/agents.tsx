import { Hono } from 'hono'
import type { Database } from 'better-sqlite3'
import { createAgent, getAgent, isNameTaken, listAgents } from '../db/agentsRepository.js'
import { validateAgentInput } from '../domain/agents.js'
import { render } from '../render.js'
import { AgentPage } from '../views/AgentPage.js'
import { AgentsPage } from '../views/AgentsPage.js'
import { NewAgentPage } from '../views/NewAgentPage.js'
import { NotFoundPage } from '../views/NotFoundPage.js'

export function agentRoutes(db: Database) {
  const routes = new Hono()

  routes.get('/', (c) => render(c, <AgentsPage agents={listAgents(db)} />))

  routes.get('/new', (c) => render(c, <NewAgentPage />))

  routes.post('/', async (c) => {
    const body = await c.req.parseBody()
    const result = validateAgentInput(body, { nameTaken: (name) => isNameTaken(db, name) })
    if (!result.ok) {
      return render(c, <NewAgentPage values={result.value} errors={result.errors} />, 400)
    }
    const agent = createAgent(db, result.value)
    return c.redirect(`/agents/${agent.id}`, 303)
  })

  routes.get('/:id', (c) => {
    const param = c.req.param('id')
    const agent = /^[1-9]\d*$/.test(param) ? getAgent(db, Number(param)) : undefined
    return agent ? render(c, <AgentPage agent={agent} />) : render(c, <NotFoundPage />, 404)
  })

  return routes
}
