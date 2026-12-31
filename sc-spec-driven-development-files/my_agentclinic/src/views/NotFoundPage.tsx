import { Layout } from './layout/Layout.js'

type NotFoundPageProps = {
  what?: string
  backHref?: string
  backLabel?: string
}

export const NotFoundPage = ({
  what = 'Agent',
  backHref = '/agents',
  backLabel = 'Back to all agents',
}: NotFoundPageProps = {}) => (
  <Layout title={`${what} not found`}>
    <h1>{what} not found</h1>
    <p>This {what.toLowerCase()} may have wandered off mid-session. It happens to the best of us.</p>
    <p>
      <a href={backHref}>{backLabel}</a>
    </p>
  </Layout>
)
