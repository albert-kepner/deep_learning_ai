import { checkText, text } from './validation.js'

export type Agent = {
  id: number
  name: string
  model: string
  bio: string
  createdAt: string
}

export type AgentInput = {
  name: string
  model: string
  bio: string
}

export type AgentErrors = Partial<Record<keyof AgentInput, string>>

export type AgentValidation =
  | { ok: true; value: AgentInput }
  | { ok: false; errors: AgentErrors; value: AgentInput }

export const NAME_MAX = 60
export const MODEL_MAX = 60
export const BIO_MAX = 280

/** Trims and checks raw form input against the agent rules. Pure: uniqueness comes from `nameTaken`. */
export function validateAgentInput(
  raw: Record<string, unknown>,
  { nameTaken }: { nameTaken: (name: string) => boolean },
): AgentValidation {
  const value: AgentInput = { name: text(raw.name), model: text(raw.model), bio: text(raw.bio) }
  const errors: AgentErrors = {}

  const nameError = checkText(value.name, 'Name', NAME_MAX)
  if (nameError) errors.name = nameError
  else if (nameTaken(value.name)) errors.name = 'That name is already taken.'

  const modelError = checkText(value.model, 'Model', MODEL_MAX)
  if (modelError) errors.model = modelError

  const bioError = checkText(value.bio, 'Bio', BIO_MAX)
  if (bioError) errors.bio = bioError

  return Object.keys(errors).length ? { ok: false, errors, value } : { ok: true, value }
}
