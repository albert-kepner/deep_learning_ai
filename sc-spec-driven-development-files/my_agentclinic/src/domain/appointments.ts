import { positiveId, text } from './validation.js'

/** First slot of the day starts at 09:00. */
export const OPEN_HOUR = 9
/** Last slot of the day starts at 16:00. */
export const LAST_START_HOUR = 16
/** Slots are offered for today plus the next 6 days. */
export const BOOKING_DAYS = 7

export type AppointmentStatus = 'booked' | 'cancelled'

export type Appointment = {
  id: number
  agentId: number
  therapyId: number
  therapyName: string
  agentName: string
  /** Local time, `YYYY-MM-DDTHH:MM`. */
  startsAt: string
  status: AppointmentStatus
}

export type BookingInput = {
  therapyId: number
  startsAt: string
}

export type BookingErrors = Partial<Record<keyof BookingInput, string>>

/** The submitted values, kept for re-rendering the form; `therapyId` may be missing. */
export type BookingValues = { therapyId: number | undefined; startsAt: string }

export type BookingValidation =
  | { ok: true; value: BookingInput }
  | { ok: false; errors: BookingErrors; value: BookingValues }

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar day, `YYYY-MM-DD`. */
export const today = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** Local date and time to the minute, `YYYY-MM-DDTHH:MM`. */
export const toSlot = (date: Date): string => `${today(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`

/** Every weekday hourly slot, today plus 6 days, that starts after `now`. */
export function clinicSlots(now: Date): string[] {
  const slots: string[] = []
  for (let offset = 0; offset < BOOKING_DAYS; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    const weekday = day.getDay()
    if (weekday === 0 || weekday === 6) continue
    for (let hour = OPEN_HOUR; hour <= LAST_START_HOUR; hour++) {
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour)
      if (start.getTime() > now.getTime()) slots.push(toSlot(start))
    }
  }
  return slots
}

/** Clinic slots that are not already booked. */
export function availableSlots(now: Date, bookedSlots: Iterable<string>): string[] {
  const booked = new Set(bookedSlots)
  return clinicSlots(now).filter((slot) => !booked.has(slot))
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SLOT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/

/** A slot for people, e.g. "Mon 4 Jan, 14:00". Locale-independent. */
export function formatSlot(slot: string): string {
  const match = SLOT_PATTERN.exec(slot)
  if (!match) return slot
  const [, y, m, d, hh, mm] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  return `${DAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}, ${hh}:${mm}`
}

/** Checks a booking form. Pure: the therapy lookup and the currently available slots are passed in. */
export function validateBooking(
  raw: Record<string, unknown>,
  { therapyExists, availableSlots }: { therapyExists: (id: number) => boolean; availableSlots: string[] },
): BookingValidation {
  const rawTherapy = text(raw.therapyId)
  const therapyId = positiveId(rawTherapy)
  const startsAt = text(raw.startsAt)
  const errors: BookingErrors = {}

  if (!rawTherapy) errors.therapyId = 'Therapy is required.'
  else if (therapyId === undefined || !therapyExists(therapyId)) errors.therapyId = 'Choose a therapy from the list.'

  if (!startsAt) errors.startsAt = 'Time is required.'
  else if (!availableSlots.includes(startsAt)) errors.startsAt = 'That time is not available. Choose another.'

  if (Object.keys(errors).length || therapyId === undefined) {
    return { ok: false, errors, value: { therapyId, startsAt } }
  }
  return { ok: true, value: { therapyId, startsAt } }
}
