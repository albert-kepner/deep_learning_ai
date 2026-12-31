type FieldProps = {
  /** Prefix for the input id, e.g. `agent` gives `agent-name`. */
  idPrefix: string
  name: string
  label: string
  value: string
  error?: string
  maxLength: number
  multiline?: boolean
}

/** A labelled text input or textarea, with its error linked via `aria-describedby`. */
export const Field = ({ idPrefix, name, label, value, error, maxLength, multiline }: FieldProps) => {
  const id = `${idPrefix}-${name}`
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

type CheckboxOption = { id: number; name: string }

type CheckboxGroupProps = {
  idPrefix: string
  name: string
  legend: string
  options: CheckboxOption[]
  checked: number[]
  error?: string
}

/** A fieldset of checkboxes sharing one `name`, with an optional linked error. */
export const CheckboxGroup = ({ idPrefix, name, legend, options, checked, error }: CheckboxGroupProps) => {
  const errorId = `${name}-error`
  return (
    <fieldset
      class="form__fieldset"
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? errorId : undefined}
    >
      <legend>{legend}</legend>
      {options.map((option) => {
        const id = `${idPrefix}-${option.id}`
        return (
          <div class="checkbox-row">
            <input type="checkbox" id={id} name={name} value={String(option.id)} checked={checked.includes(option.id)} />
            <label for={id}>{option.name}</label>
          </div>
        )
      })}
      {error && (
        <p class="field-error" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  )
}
