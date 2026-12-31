import type { Agent } from '../domain/agents.js'
import type { BookingErrors, BookingValues } from '../domain/appointments.js'
import { formatSlot } from '../domain/appointments.js'
import type { Therapy } from '../domain/therapies.js'
import { Layout } from './layout/Layout.js'

type BookAppointmentPageProps = {
  agent: Agent
  therapies: Therapy[]
  slots: string[]
  values?: BookingValues
  errors?: BookingErrors
}

type SelectOption = { value: string; label: string }

const SelectField = ({
  name,
  label,
  placeholder,
  options,
  value,
  error,
}: {
  name: string
  label: string
  placeholder: string
  options: SelectOption[]
  value: string
  error?: string
}) => {
  const id = `booking-${name}`
  const errorId = `${name}-error`
  return (
    <div class="form__field">
      <label for={id}>{label}</label>
      <select
        id={id}
        name={name}
        required
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
      >
        <option value="" selected={value === ''}>
          {placeholder}
        </option>
        {options.map((option) => (
          <option value={option.value} selected={option.value === value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p class="field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}

export const BookAppointmentPage = ({
  agent,
  therapies,
  slots,
  values = { therapyId: undefined, startsAt: '' },
  errors = {},
}: BookAppointmentPageProps) => (
  <Layout title="Book an appointment">
    <h1>Book an appointment</h1>
    <p>
      For <a href={`/agents/${agent.id}`}>{agent.name}</a>. Each session lasts one hour.
    </p>
    {therapies.length === 0 ? (
      <p class="empty-state">
        There are no therapies to book yet. <a href="/therapies/new">Add a therapy</a>.
      </p>
    ) : slots.length === 0 ? (
      <p class="empty-state">
        The clinic is fully booked for the next week. Please check back soon.
      </p>
    ) : (
      <form method="post" action={`/agents/${agent.id}/appointments`} class="form" novalidate>
        <SelectField
          name="therapyId"
          label="Therapy"
          placeholder="Choose a therapy"
          options={therapies.map((t) => ({ value: String(t.id), label: t.name }))}
          value={values.therapyId === undefined ? '' : String(values.therapyId)}
          error={errors.therapyId}
        />
        <SelectField
          name="startsAt"
          label="Time"
          placeholder="Choose a time"
          options={slots.map((slot) => ({ value: slot, label: formatSlot(slot) }))}
          value={values.startsAt}
          error={errors.startsAt}
        />
        <button class="button" type="submit">
          Book appointment
        </button>
      </form>
    )}
    <p>
      <a href={`/agents/${agent.id}`}>← Back to {agent.name}</a>
    </p>
  </Layout>
)
