import type { Agent } from '../domain/agents.js'
import type { Ailment } from '../domain/ailments.js'
import type { Appointment } from '../domain/appointments.js'
import { formatSlot } from '../domain/appointments.js'
import type { TherapySuggestion } from '../domain/therapies.js'
import { CheckboxGroup } from './components/Field.js'
import { Layout } from './layout/Layout.js'

export type AgentPageProps = {
  agent: Agent
  ailments?: Ailment[]
  /** Catalog ailments the agent has not reported. */
  reportable?: Ailment[]
  suggestions?: TherapySuggestion[]
  upcoming?: Appointment[]
  reportError?: string
}

export const AgentPage = ({
  agent,
  ailments = [],
  reportable = [],
  suggestions = [],
  upcoming = [],
  reportError,
}: AgentPageProps) => (
  <Layout title={agent.name}>
    <h1>{agent.name}</h1>
    <dl class="agent-details">
      <dt>Model</dt>
      <dd>{agent.model}</dd>
      <dt>Bio</dt>
      <dd>{agent.bio}</dd>
    </dl>

    <section class="section" aria-labelledby="ailments-heading">
      <h2 id="ailments-heading">Ailments</h2>
      {ailments.length === 0 ? (
        <p class="empty-state">No ailments reported. Feeling fine-tuned!</p>
      ) : (
        <ul class="item-list">
          {ailments.map((ailment) => (
            <li class="item-list__item">
              <span class="tag">{ailment.name}</span>
              <form method="post" action={`/agents/${agent.id}/ailments/${ailment.id}/delete`} class="inline-form">
                <button class="button button--secondary" type="submit">
                  Feeling better
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {reportable.length > 0 && (
        <form method="post" action={`/agents/${agent.id}/ailments`} class="form report-form" novalidate>
          <CheckboxGroup
            idPrefix="report-ailment"
            name="ailmentIds"
            legend="Report ailments"
            options={reportable}
            checked={[]}
            error={reportError}
          />
          <button class="button" type="submit">
            Report
          </button>
        </form>
      )}
    </section>

    <section class="section" aria-labelledby="suggestions-heading">
      <h2 id="suggestions-heading">Suggested therapies</h2>
      {suggestions.length === 0 ? (
        <p class="empty-state">
          {ailments.length === 0
            ? 'No ailments, no therapy needed. Keep up the good work.'
            : 'No therapies treat these ailments yet. Our staff are on it.'}
        </p>
      ) : (
        <ul class="catalog-list">
          {suggestions.map(({ therapy, matches }) => (
            <li class="catalog-card suggestion">
              <h3 class="catalog-card__name">{therapy.name}</h3>
              <p class="catalog-card__description">{therapy.description}</p>
              <p class="catalog-card__treats">
                Helps with:{' '}
                {matches.map((ailment) => (
                  <span class="tag">{ailment.name}</span>
                ))}
              </p>
              <a class="button" href={`/agents/${agent.id}/appointments/new?therapyId=${therapy.id}`}>
                Book
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>

    <section class="section" aria-labelledby="appointments-heading">
      <h2 id="appointments-heading">Upcoming appointments</h2>
      {upcoming.length === 0 ? (
        <p class="empty-state">
          No upcoming appointments. <a href={`/agents/${agent.id}/appointments/new`}>Book one</a>.
        </p>
      ) : (
        <ul class="item-list">
          {upcoming.map((appointment) => (
            <li class="item-list__item appointment">
              <span>
                <time datetime={appointment.startsAt}>{formatSlot(appointment.startsAt)}</time> ·{' '}
                {appointment.therapyName}
              </span>
              <form
                method="post"
                action={`/agents/${agent.id}/appointments/${appointment.id}/cancel`}
                class="inline-form"
              >
                <button class="button button--secondary" type="submit">
                  Cancel
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>

    <p>
      <a href="/agents">← All agents</a>
    </p>
  </Layout>
)
