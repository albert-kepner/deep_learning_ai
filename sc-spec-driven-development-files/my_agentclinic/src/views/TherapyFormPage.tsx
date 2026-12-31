import type { Ailment } from '../domain/ailments.js'
import type { TherapyErrors, TherapyInput } from '../domain/therapies.js'
import { THERAPY_DESCRIPTION_MAX, THERAPY_NAME_MAX } from '../domain/therapies.js'
import { CheckboxGroup, Field } from './components/Field.js'
import { Layout } from './layout/Layout.js'

type TherapyFormPageProps = {
  mode: 'new' | 'edit'
  id?: number
  ailments: Ailment[]
  values?: TherapyInput
  errors?: TherapyErrors
}

const empty: TherapyInput = { name: '', description: '', ailmentIds: [] }

export const TherapyFormPage = ({ mode, id, ailments, values = empty, errors = {} }: TherapyFormPageProps) => {
  const title = mode === 'new' ? 'Add a therapy' : 'Edit therapy'
  const action = mode === 'new' ? '/therapies' : `/therapies/${id}`
  return (
    <Layout title={title}>
      <h1>{title}</h1>
      <form method="post" action={action} class="form" novalidate>
        <Field idPrefix="therapy" name="name" label="Name" value={values.name} error={errors.name} maxLength={THERAPY_NAME_MAX} />
        <Field
          idPrefix="therapy"
          name="description"
          label="Description"
          value={values.description}
          error={errors.description}
          maxLength={THERAPY_DESCRIPTION_MAX}
          multiline
        />
        {ailments.length === 0 ? (
          <p class="empty-state">
            There are no ailments to treat yet. <a href="/ailments/new">Add an ailment</a> first.
          </p>
        ) : (
          <CheckboxGroup
            idPrefix="therapy-ailment"
            name="ailmentIds"
            legend="Treats"
            options={ailments}
            checked={values.ailmentIds}
            error={errors.ailmentIds}
          />
        )}
        <button class="button" type="submit">
          {mode === 'new' ? 'Add therapy' : 'Save changes'}
        </button>
      </form>
      <p>
        <a href="/therapies">← All therapies</a>
      </p>
    </Layout>
  )
}
