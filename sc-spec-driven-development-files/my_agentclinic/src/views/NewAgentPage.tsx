import type { AgentErrors, AgentInput } from '../domain/agents.js'
import { BIO_MAX, MODEL_MAX, NAME_MAX } from '../domain/agents.js'
import { Layout } from './layout/Layout.js'

type FieldProps = {
  name: keyof AgentInput
  label: string
  value: string
  error?: string
  maxLength: number
  multiline?: boolean
}

const Field = ({ name, label, value, error, maxLength, multiline }: FieldProps) => {
  const id = `agent-${name}`
  const errorId = `${name}-error`
  const attrs = {
    id,
    name,
    maxlength: maxLength,
    required: true,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? errorId : undefined,
  }
  return (
    <div class="form__field">
      <label for={id}>{label}</label>
      {multiline ? <textarea rows={4} {...attrs}>{value}</textarea> : <input type="text" value={value} {...attrs} />}
      {error && (
        <p class="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}

type NewAgentPageProps = {
  values?: AgentInput
  errors?: AgentErrors
}

const empty: AgentInput = { name: '', model: '', bio: '' }

export const NewAgentPage = ({ values = empty, errors = {} }: NewAgentPageProps) => (
  <Layout title="Register an agent">
    <h1>Register an agent</h1>
    <form method="post" action="/agents" class="form" novalidate>
      <Field name="name" label="Name" value={values.name} error={errors.name} maxLength={NAME_MAX} />
      <Field name="model" label="Model" value={values.model} error={errors.model} maxLength={MODEL_MAX} />
      <Field name="bio" label="Bio" value={values.bio} error={errors.bio} maxLength={BIO_MAX} multiline />
      <button class="button" type="submit">
        Register
      </button>
    </form>
  </Layout>
)
