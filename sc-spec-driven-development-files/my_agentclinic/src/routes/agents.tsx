import { Hono } from 'hono'
import type { Database } from 'better-sqlite3'
import { createAgent, getAgent, isNameTaken, listAgents } from '../db/agentsRepository.js'
import { attachAilments, detachAilment, getAilment, listAgentAilments, listAilments } from '../db/ailmentsRepository.js'
import { listUpcomingAppointments } from '../db/appointmentsRepository.js'
import { listTherapies } from '../db/therapiesRepository.js'
import type { Agent } from '../domain/agents.js'
import { validateAgentInput } from '../domain/agents.js'
import { toSlot } from '../domain/appointments.js'
import { rankSuggestions } from '../domain/therapies.js'
import { idList, positiveId } from '../domain/validation.js'
import { render } from '../render.js'
import { AgentPage } from '../views/AgentPage.js'
import { AgentsPage } from '../views/AgentsPage.js'
import { NewAgentPage } from '../views/NewAgentPage.js'
import { NotFoundPage } from '../views/NotFoundPage.js'

/** Everything the agent page shows besides the agent itself. */
function agentPageData(db: Database, agent: Agent, now: Date) {
  const ailments = listAgentAilments(db, agent.id)
  const have = new Set(ailments.map((a) => a.id))
  return {
    agent,
    ailments,
    reportable: listAilments(db).filter((a) => !have.has(a.id)),
    suggestions: rankSuggestions(listTherapies(db), [...have]),
    upcoming: listUpcomingAppointments(db, agent.id, toSlot(now)),
  }
}

export function agentRoutes(db: Database, now: () => Date = () => new Date()) {
  const routes = new Hono()

  const findAgent = (param: string) => {
    const id = positiveId(param)
    return id === undefined ? undefined : getAgent(db, id)
  }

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
    const agent = findAgent(c.req.param('id'))
    return agent ? render(c, <AgentPage {...agentPageData(db, agent, now())} />) : render(c, <NotFoundPage />, 404)
  })

  routes.post('/:id/ailments', async (c) => {
    const agent = findAgent(c.req.param('id'))
    if (!agent) return render(c, <NotFoundPage />, 404)

    const body = await c.req.parseBody({ all: true })
    const ids = idList(body.ailmentIds)
    const reportError =
      ids.length === 0
        ? 'Choose at least one ailment to report.'
        : !ids.every((id) => getAilment(db, id))
          ? 'Choose only ailments from the list.'
          : undefined
    if (reportError) {
      return render(c, <AgentPage {...agentPageData(db, agent, now())} reportError={reportError} />, 400)
    }
    attachAilments(db, agent.id, ids)
    return c.redirect(`/agents/${agent.id}`, 303)
  })

  routes.post('/:id/ailments/:ailmentId/delete', (c) => {
    const agent = findAgent(c.req.param('id'))
    const ailmentId = positiveId(c.req.param('ailmentId'))
    if (!agent) return render(c, <NotFoundPage />, 404)
    if (ailmentId === undefined || !detachAilment(db, agent.id, ailmentId)) {
      return render(
        c,
        <NotFoundPage what="Ailment" backHref={`/agents/${agent.id}`} backLabel={`Back to ${agent.name}`} />,
        404,
      )
    }
    return c.redirect(`/agents/${agent.id}`, 303)
  })

  return routes
}
