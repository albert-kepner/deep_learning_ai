import type { Agent } from '../domain/agents.js'
import { Layout } from './layout/Layout.js'

export const AgentPage = ({ agent }: { agent: Agent }) => (
  <Layout title={agent.name}>
    <h1>{agent.name}</h1>
    <dl class="agent-details">
      <dt>Model</dt>
      <dd>{agent.model}</dd>
      <dt>Bio</dt>
      <dd>{agent.bio}</dd>
    </dl>
    <p>
      <a href="/agents">← All agents</a>
    </p>
  </Layout>
)
