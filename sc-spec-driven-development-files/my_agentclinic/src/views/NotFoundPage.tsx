import { Layout } from './layout/Layout.js'

export const NotFoundPage = () => (
  <Layout title="Agent not found">
    <h1>Agent not found</h1>
    <p>This agent may have wandered off mid-session. It happens to the best of us.</p>
    <p>
      <a href="/agents">Back to all agents</a>
    </p>
  </Layout>
)
