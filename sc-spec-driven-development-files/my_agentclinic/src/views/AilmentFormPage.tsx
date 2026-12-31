import type { AilmentErrors, AilmentInput } from '../domain/ailments.js'
import { AILMENT_DESCRIPTION_MAX, AILMENT_NAME_MAX } from '../domain/ailments.js'
import { Field } from './components/Field.js'
import { Layout } from './layout/Layout.js'

type AilmentFormPageProps = {
  mode: 'new' | 'edit'
  id?: number
  values?: AilmentInput
  errors?: AilmentErrors
}

const empty: AilmentInput = { name: '', description: '' }

export const AilmentFormPage = ({ mode, id, values = empty, errors = {} }: AilmentFormPageProps) => {
  const title = mode === 'new' ? 'Add an ailment' : 'Edit ailment'
  const action = mode === 'new' ? '/ailments' : `/ailments/${id}`
  return (
    <Layout title={title}>
      <h1>{title}</h1>
      <form method="post" action={action} class="form" novalidate>
        <Field idPrefix="ailment" name="name" label="Name" value={values.name} error={errors.name} maxLength={AILMENT_NAME_MAX} />
        <Field
          idPrefix="ailment"
          name="description"
          label="Description"
          value={values.description}
          error={errors.description}
          maxLength={AILMENT_DESCRIPTION_MAX}
          multiline
        />
        <button class="button" type="submit">
          {mode === 'new' ? 'Add ailment' : 'Save changes'}
        </button>
      </form>
      <p>
        <a href="/ailments">← All ailments</a>
      </p>
    </Layout>
  )
}
