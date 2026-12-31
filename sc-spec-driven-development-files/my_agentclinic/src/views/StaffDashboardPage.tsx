import type { AilmentCount } from '../domain/ailments.js'
import type { Appointment } from '../domain/appointments.js'
import { Layout } from './layout/Layout.js'

type StaffDashboardPageProps = {
  agentCount: number
  openAilmentCount: number
  ailmentCounts: AilmentCount[]
  appointments: Appointment[]
}

export const StaffDashboardPage = ({ agentCount, openAilmentCount, ailmentCounts, appointments }: StaffDashboardPageProps) => (
  <Layout title="Staff dashboard">
    <h1>Staff dashboard</h1>
    <ul class="stat-tiles">
      <li class="stat-tile">
        <span class="stat-tile__value" id="stat-agents">{agentCount}</span>
        <span class="stat-tile__label">Agents</span>
      </li>
      <li class="stat-tile">
        <span class="stat-tile__value" id="stat-open-ailments">{openAilmentCount}</span>
        <span class="stat-tile__label">Open ailments</span>
      </li>
      <li class="stat-tile">
        <span class="stat-tile__value" id="stat-appointments-today">{appointments.length}</span>
        <span class="stat-tile__label">Appointments today</span>
      </li>
    </ul>

    <section class="section" aria-labelledby="open-ailments-heading">
      <h2 id="open-ailments-heading">Open ailments</h2>
      {ailmentCounts.length === 0 ? (
        <p class="empty-state">No open ailments. A quiet day at the clinic.</p>
      ) : (
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Ailment</th>
              <th scope="col">Agents</th>
            </tr>
          </thead>
          <tbody>
            {ailmentCounts.map((row) => (
              <tr>
                <td>{row.name}</td>
                <td>{row.agentCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>

    <section class="section" aria-labelledby="today-heading">
      <h2 id="today-heading">Today's appointments</h2>
      {appointments.length === 0 ? (
        <p class="empty-state">No appointments today. Time to tidy the therapy room.</p>
      ) : (
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Agent</th>
              <th scope="col">Therapy</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr>
                <td>
                  <time datetime={appointment.startsAt}>{appointment.startsAt.slice(11)}</time>
                </td>
                <td>
                  <a href={`/agents/${appointment.agentId}`}>{appointment.agentName}</a>
                </td>
                <td>{appointment.therapyName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>

    <section class="section" aria-labelledby="manage-heading">
      <h2 id="manage-heading">Manage the catalogs</h2>
      <p class="button-row">
        <a class="button button--secondary" href="/ailments">
          Manage ailments
        </a>
        <a class="button button--secondary" href="/therapies">
          Manage therapies
        </a>
      </p>
    </section>
  </Layout>
)
