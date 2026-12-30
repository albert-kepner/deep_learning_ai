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

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/** Trims and checks raw form input against the agent rules. Pure: uniqueness comes from `nameTaken`. */
export function validateAgentInput(
  raw: Record<string, unknown>,
  { nameTaken }: { nameTaken: (name: string) => boolean },
): AgentValidation {
  const value: AgentInput = { name: text(raw.name), model: text(raw.model), bio: text(raw.bio) }
  const errors: AgentErrors = {}

  if (!value.name) errors.name = 'Name is required.'
  else if (value.name.length > NAME_MAX) errors.name = `Name must be at most ${NAME_MAX} characters.`
  else if (nameTaken(value.name)) errors.name = 'That name is already taken.'

  if (!value.model) errors.model = 'Model is required.'
  else if (value.model.length > MODEL_MAX) errors.model = `Model must be at most ${MODEL_MAX} characters.`

  if (!value.bio) errors.bio = 'Bio is required.'
  else if (value.bio.length > BIO_MAX) errors.bio = `Bio must be at most ${BIO_MAX} characters.`

  return Object.keys(errors).length ? { ok: false, errors, value } : { ok: true, value }
}
