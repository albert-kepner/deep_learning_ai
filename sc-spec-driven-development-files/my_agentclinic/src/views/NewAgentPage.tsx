import type { AgentErrors, AgentInput } from '../domain/agents.js'
import { BIO_MAX, MODEL_MAX, NAME_MAX } from '../domain/agents.js'
import { Field } from './components/Field.js'
import { Layout } from './layout/Layout.js'

type NewAgentPageProps = {
  values?: AgentInput
  errors?: AgentErrors
}

const empty: AgentInput = { name: '', model: '', bio: '' }

export const NewAgentPage = ({ values = empty, errors = {} }: NewAgentPageProps) => (
  <Layout title="Register an agent">
    <h1>Register an agent</h1>
    <form method="post" action="/agents" class="form" novalidate>
      <Field idPrefix="agent" name="name" label="Name" value={values.name} error={errors.name} maxLength={NAME_MAX} />
      <Field idPrefix="agent" name="model" label="Model" value={values.model} error={errors.model} maxLength={MODEL_MAX} />
      <Field idPrefix="agent" name="bio" label="Bio" value={values.bio} error={errors.bio} maxLength={BIO_MAX} multiline />
      <button class="button" type="submit">
        Register
      </button>
    </form>
  </Layout>
)
