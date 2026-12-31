/** Trimmed string value of a form field; anything that is not a string becomes `''`. */
export const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/** Required-and-length check for an already-trimmed value. */
export function checkText(value: string, label: string, max: number): string | undefined {
  if (!value) return `${label} is required.`
  if (value.length > max) return `${label} must be at most ${max} characters.`
  return undefined
}

const POSITIVE_ID = /^[1-9]\d*$/

/** A positive integer id from a route param or form field, or `undefined`. */
export function positiveId(v: unknown): number | undefined {
  if (typeof v !== 'string') return undefined
  const s = v.trim()
  if (!POSITIVE_ID.test(s)) return undefined
  const n = Number(s)
  return Number.isSafeInteger(n) ? n : undefined
}

/** De-duplicated positive integer ids from `undefined`, a string or a string array. */
export function idList(v: unknown): number[] {
  const values = Array.isArray(v) ? v : v === undefined ? [] : [v]
  const ids: number[] = []
  for (const item of values) {
    const id = positiveId(item)
    if (id !== undefined && !ids.includes(id)) ids.push(id)
  }
  return ids
}
