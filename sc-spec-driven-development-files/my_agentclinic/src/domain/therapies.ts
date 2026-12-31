import type { Ailment } from './ailments.js'
import { checkText, idList, text } from './validation.js'

export type Therapy = {
  id: number
  name: string
  description: string
  createdAt: string
  /** Ailments this therapy treats, sorted by name. */
  ailments: Ailment[]
}

export type TherapyInput = {
  name: string
  description: string
  ailmentIds: number[]
}

export type TherapyErrors = Partial<Record<keyof TherapyInput, string>>

export type TherapyValidation =
  | { ok: true; value: TherapyInput }
  | { ok: false; errors: TherapyErrors; value: TherapyInput }

export const THERAPY_NAME_MAX = 60
export const THERAPY_DESCRIPTION_MAX = 280

/** A therapy suggested for an agent, with the agent's ailments it treats. */
export type TherapySuggestion = { therapy: Therapy; matches: Ailment[] }

/** Trims and checks raw form input against the therapy rules. Lookups are passed in. */
export function validateTherapyInput(
  raw: Record<string, unknown>,
  {
    nameTaken,
    ailmentExists,
  }: { nameTaken: (name: string) => boolean; ailmentExists: (id: number) => boolean },
): TherapyValidation {
  const value: TherapyInput = {
    name: text(raw.name),
    description: text(raw.description),
    ailmentIds: idList(raw.ailmentIds),
  }
  const errors: TherapyErrors = {}

  const nameError = checkText(value.name, 'Name', THERAPY_NAME_MAX)
  if (nameError) errors.name = nameError
  else if (nameTaken(value.name)) errors.name = 'That name is already taken.'

  const descriptionError = checkText(value.description, 'Description', THERAPY_DESCRIPTION_MAX)
  if (descriptionError) errors.description = descriptionError

  if (value.ailmentIds.length === 0) errors.ailmentIds = 'Choose at least one ailment.'
  else if (!value.ailmentIds.every(ailmentExists)) errors.ailmentIds = 'Choose only ailments from the list.'

  return Object.keys(errors).length ? { ok: false, errors, value } : { ok: true, value }
}

const byName = (a: string, b: string) => {
  const x = a.toLowerCase()
  const y = b.toLowerCase()
  return x < y ? -1 : x > y ? 1 : 0
}

/**
 * Therapies treating at least one of the agent's ailments, with the matching ailments attached,
 * most matches first, then by name.
 */
export function rankSuggestions(therapies: Therapy[], agentAilmentIds: number[]): TherapySuggestion[] {
  const wanted = new Set(agentAilmentIds)
  return therapies
    .map((therapy) => ({ therapy, matches: therapy.ailments.filter((a) => wanted.has(a.id)) }))
    .filter((s) => s.matches.length > 0)
    .sort((a, b) => b.matches.length - a.matches.length || byName(a.therapy.name, b.therapy.name))
}
