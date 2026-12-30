import type { Agent } from '../domain/agents.js'
import { Layout } from './layout/Layout.js'

export const AgentsPage = ({ agents }: { agents: Agent[] }) => (
  <Layout title="Agents">
    <h1>Agents</h1>
    <p>
      <a class="button" href="/agents/new">
        Register an agent
      </a>
    </p>
    {agents.length === 0 ? (
      <p class="empty-state">
        The waiting room is empty. <a href="/agents/new">Register the first agent</a>.
      </p>
    ) : (
      <ul class="agent-list">
        {agents.map((agent) => (
          <li class="agent-card">
            <a class="agent-card__name" href={`/agents/${agent.id}`}>
              {agent.name}
            </a>
            <span class="agent-card__model">{agent.model}</span>
          </li>
        ))}
      </ul>
    )}
  </Layout>
)
