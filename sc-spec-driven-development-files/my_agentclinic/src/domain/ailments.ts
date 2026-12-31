import { checkText, text } from './validation.js'

export type Ailment = {
  id: number
  name: string
  description: string
  createdAt: string
}

export type AilmentInput = {
  name: string
  description: string
}

export type AilmentErrors = Partial<Record<keyof AilmentInput, string>>

export type AilmentValidation =
  | { ok: true; value: AilmentInput }
  | { ok: false; errors: AilmentErrors; value: AilmentInput }

export const AILMENT_NAME_MAX = 60
export const AILMENT_DESCRIPTION_MAX = 280

/** An ailment and how many agents currently have it (staff dashboard). */
export type AilmentCount = { id: number; name: string; agentCount: number }

/**
 * Trims and checks raw form input against the ailment rules. Pure: `nameTaken` should exclude
 * the ailment being edited.
 */
export function validateAilmentInput(
  raw: Record<string, unknown>,
  { nameTaken }: { nameTaken: (name: string) => boolean },
): AilmentValidation {
  const value: AilmentInput = { name: text(raw.name), description: text(raw.description) }
  const errors: AilmentErrors = {}

  const nameError = checkText(value.name, 'Name', AILMENT_NAME_MAX)
  if (nameError) errors.name = nameError
  else if (nameTaken(value.name)) errors.name = 'That name is already taken.'

  const descriptionError = checkText(value.description, 'Description', AILMENT_DESCRIPTION_MAX)
  if (descriptionError) errors.description = descriptionError

  return Object.keys(errors).length ? { ok: false, errors, value } : { ok: true, value }
}
