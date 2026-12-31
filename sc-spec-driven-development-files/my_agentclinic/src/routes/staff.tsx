import { Hono } from 'hono'
import type { Database } from 'better-sqlite3'
import { countAgents } from '../db/agentsRepository.js'
import { countOpenAilments, listOpenAilmentCounts } from '../db/ailmentsRepository.js'
import { listAppointmentsOn } from '../db/appointmentsRepository.js'
import { today } from '../domain/appointments.js'
import { render } from '../render.js'
import { StaffDashboardPage } from '../views/StaffDashboardPage.js'

export function staffRoutes(db: Database, now: () => Date = () => new Date()) {
  const routes = new Hono()

  routes.get('/', (c) =>
    render(
      c,
      <StaffDashboardPage
        agentCount={countAgents(db)}
        openAilmentCount={countOpenAilments(db)}
        ailmentCounts={listOpenAilmentCounts(db)}
        appointments={listAppointmentsOn(db, today(now()))}
      />,
    ),
  )

  return routes
}
