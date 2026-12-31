# Phase MVP: Ailments, therapies and appointments — Plan

Build in this order. Each group leaves `npm run validate` passing.

## A. Groundwork

1. **Clock.** `createApp({ db, now = () => new Date() })` in `src/app.tsx`. `src/index.ts` keeps
   calling `createApp({ db })`. `makeTestApp({ seed, now })` in `test/helpers.ts` passes `now`
   through, defaulting to a fixed **Monday 4 January 2027, 10:30** local time
   (`new Date(2027, 0, 4, 10, 30)`) so tests never depend on the real date.
2. **Shared validation helpers** (`src/domain/validation.ts`). Move `text(v)` here from
   `src/domain/agents.ts` and add:
   - `checkText(value, label, max)`: returns `"<label> is required."`,
     `"<label> must be at most <max> characters."` or `undefined`.
   - `idList(v)`: turns `undefined`, a string or a string array (from
     `parseBody({ all: true })`) into a de-duplicated array of positive integers, dropping
     anything else.
   - `positiveId(v)`: the same check for one value (`/^[1-9]\d*$/`), returning a number or
     `undefined`. Use it for every `:id` route param, replacing the regex in
     `src/routes/agents.tsx`.

   Refactor `validateAgentInput` to use them; Phase 2 tests must still pass unchanged.
3. **Not-found page.** Give `NotFoundPage` optional props `{ what = 'Agent', backHref =
   '/agents', backLabel = 'Back to all agents' }`, so the heading reads "<what> not found". The
   Phase 2 output stays the same by default.
4. **Navigation** (`src/views/layout/Header.tsx`). Add links to `/ailments`, `/therapies` and
   `/staff` after Register.

## B. Ailments

5. **Migration** `migrations/002_create_ailments.sql`:
   - `ailments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE,
     description TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`.
   - `agent_ailments (agent_id INTEGER NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
     ailment_id INTEGER NOT NULL REFERENCES ailments(id) ON DELETE CASCADE,
     reported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (agent_id, ailment_id))`.
6. **Domain** (`src/domain/ailments.ts`). Types `Ailment`, `AilmentInput` (`name`,
   `description`), `AilmentErrors`; limits `AILMENT_NAME_MAX = 60`, `AILMENT_DESCRIPTION_MAX =
   280`; `validateAilmentInput(raw, { nameTaken })`, shaped like `validateAgentInput`. The
   caller's `nameTaken` excludes the ailment being edited.
7. **Repository** (`src/db/ailmentsRepository.ts`):
   - Catalog: `listAilments`, `getAilment`, `isAilmentNameTaken(db, name, exceptId?)`,
     `createAilment`, `updateAilment(db, id, input)`, `countAilments`.
   - Agent reports: `listAgentAilments(db, agentId)` (sorted by name),
     `attachAilments(db, agentId, ailmentIds)` (`INSERT OR IGNORE`, in a transaction),
     `detachAilment(db, agentId, ailmentId)` (returns whether a row was deleted).
   - Dashboard: `countOpenAilments(db)` and `listOpenAilmentCounts(db)` (ailment name and agent
     count, most common first, then by name).
8. **Routes** (`src/routes/ailments.tsx`, mounted at `/ailments`): `GET /`, `GET /new`,
   `POST /`, `GET /:id/edit`, `POST /:id`. Register `/new` before `/:id` routes. Success
   redirects 303 to `/ailments`; failure re-renders the form with 400; unknown id 404.
9. **Agent ailment routes** (in `src/routes/agents.tsx`):
   - `POST /:id/ailments`: parse with `parseBody({ all: true })`, read `idList(body.ailmentIds)`.
     None, or any id that is not an existing ailment → 400 agent page with a `reportError`.
     Otherwise attach and redirect 303 to `/agents/:id`.
   - `POST /:id/ailments/:ailmentId/delete`: `detachAilment`; 303 if a row was removed, else 404.
10. **Views:**
    - `AilmentsPage.tsx`: `<h1>Ailments</h1>`, an "Add an ailment" button link,
      `<ul class="catalog-list">` of `<li class="catalog-card">` with name, description and an
      Edit link; empty state.
    - `AilmentFormPage.tsx`: one component for new and edit (`mode: 'new' | 'edit'`, `id?`,
      `values`, `errors`), posting to `/ailments` or `/ailments/:id`. Reuse the `Field`
      component from `NewAgentPage.tsx` by moving it to `src/views/components/Field.tsx`.
    - `AgentPage.tsx`: add a **Ailments** section (list with a "Feeling better" button form per
      item; empty message) and a **Report ailments** form (`<fieldset>` of checkboxes named
      `ailmentIds`, an error paragraph when `reportError` is set). Hide the form when the agent
      already has every ailment.

## C. Therapies

11. **Migration** `migrations/003_create_therapies.sql`:
    - `therapies (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      description TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`.
    - `therapy_ailments (therapy_id INTEGER NOT NULL REFERENCES therapies(id) ON DELETE CASCADE,
      ailment_id INTEGER NOT NULL REFERENCES ailments(id) ON DELETE CASCADE,
      PRIMARY KEY (therapy_id, ailment_id))`.
12. **Domain** (`src/domain/therapies.ts`). Types `Therapy` (with `ailments: Ailment[]`),
    `TherapyInput` (`name`, `description`, `ailmentIds: number[]`), `TherapyErrors`;
    `validateTherapyInput(raw, { nameTaken, ailmentExists })` using `checkText` and `idList`
    (error on `ailmentIds` when empty or any id unknown).
    `rankSuggestions(therapies, agentAilmentIds)`: pure; keeps therapies treating at least one
    of the ailments, attaches the matching ailments, sorts by match count (descending) then
    name.
13. **Repository** (`src/db/therapiesRepository.ts`): `listTherapies` (each with its ailments,
    sorted by name; ailments sorted by name), `getTherapy`, `isTherapyNameTaken(db, name,
    exceptId?)`, `createTherapy`, `updateTherapy` (updates the row and replaces its
    `therapy_ailments` in one transaction), `countTherapies`.
14. **Routes** (`src/routes/therapies.tsx`, mounted at `/therapies`): same shape as ailments.
    Parse with `parseBody({ all: true })` so several checked ailments arrive as an array.
15. **Views:** `TherapiesPage.tsx` (cards with name, description and "Treats: …"; empty state),
    `TherapyFormPage.tsx` (Name, Description, a `<fieldset>` of `ailmentIds` checkboxes that keep
    their checked state; error under the fieldset). `AgentPage.tsx` gains **Suggested
    therapies** from `rankSuggestions(listTherapies(db), …)`, each with matching ailments and a
    Book link.

## D. Appointments

16. **Migration** `migrations/004_create_appointments.sql`:
    `appointments (id INTEGER PRIMARY KEY, agent_id INTEGER NOT NULL REFERENCES agents(id)
    ON DELETE CASCADE, therapy_id INTEGER NOT NULL REFERENCES therapies(id),
    starts_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'booked'
    CHECK (status IN ('booked', 'cancelled')), created_at TEXT NOT NULL DEFAULT
    CURRENT_TIMESTAMP)`, plus
    `CREATE UNIQUE INDEX appointments_one_per_slot ON appointments(starts_at)
    WHERE status = 'booked'`.
17. **Domain** (`src/domain/appointments.ts`), all pure:
    - Constants: `OPEN_HOUR = 9`, `LAST_START_HOUR = 16`, `BOOKING_DAYS = 7`.
    - `toSlot(date)`: local `YYYY-MM-DDTHH:MM`; `today(date)`: local `YYYY-MM-DD`.
    - `clinicSlots(now)`: every weekday hourly slot for today plus 6 days that starts after
      `now`.
    - `availableSlots(now, bookedSlots)`: `clinicSlots(now)` minus the booked ones.
    - `formatSlot(slot)`: "Mon 4 Jan, 14:00", built from fixed day and month name arrays (no
      `Intl`, so output does not depend on the machine's locale).
    - Types `Appointment` (`id`, `agentId`, `therapyId`, `therapyName`, `agentName`, `startsAt`,
      `status`), `BookingInput` (`therapyId`, `startsAt`), `BookingErrors`;
      `validateBooking(raw, { therapyExists, availableSlots })` per the table in
      `requirements.md`.
18. **Repository** (`src/db/appointmentsRepository.ts`): `listBookedSlots(db, fromSlot)`,
    `bookAppointment(db, agentId, input)` (returns the new `Appointment`, or `undefined` if the
    unique index rejects it because someone took the slot first), `listUpcomingAppointments(db,
    agentId, fromSlot)`, `getAppointment(db, id)`, `cancelAppointment(db, id)`,
    `listAppointmentsOn(db, day)` (booked, joined with agent and therapy names, by time).
19. **Routes** (`src/routes/appointments.tsx`, exporting `appointmentRoutes(db, now)`, mounted
    at `/agents` alongside `agentRoutes`):
    - `GET /:id/appointments/new`: 404 for an unknown agent; otherwise the booking form, with
      `?therapyId=` pre-selected when it names a therapy.
    - `POST /:id/appointments`: validate; a slot lost to a concurrent booking is treated as
      "That time was just taken." Success → 303 to `/agents/:id`; failure → 400 with the form.
    - `POST /:id/appointments/:appointmentId/cancel`: 404 unless the appointment exists,
      belongs to the agent, is `booked` and starts at or after `toSlot(now())`; otherwise cancel
      and 303 to `/agents/:id`.
20. **Views:** `BookAppointmentPage.tsx` (Therapy and Time selects using `formatSlot` for
    labels and the raw slot as the value; empty-state messages), and an **Upcoming
    appointments** section on `AgentPage.tsx` with a Cancel button form per item.

## E. Staff dashboard

21. **Routes** (`src/routes/staff.tsx`, mounted at `/staff`): `GET /` gathers `countAgents`,
    `countOpenAilments`, `listOpenAilmentCounts`, and `listAppointmentsOn(db, today(now()))`.
22. **View** `StaffDashboardPage.tsx`: `<h1>Staff dashboard</h1>`, a
    `<ul class="stat-tiles">` of three tiles (Agents, Open ailments, Appointments today), an
    **Open ailments** table, a **Today's appointments** table (time, agent link, therapy), and
    links to `/ailments` and `/therapies`. Empty sections show a message.

## F. Seed, styles and wiring

23. **Seed** (`src/db/seed.ts`). Add `SAMPLE_AILMENTS`, `SAMPLE_THERAPIES` (each listing the
    ailment names it treats) and `SAMPLE_REPORTS` (seed agent name → ailment names). Add
    `seedClinic(db)`, which calls `seedAgents(db)`, then — only when there are no ailments —
    inserts the ailments, the therapies with their links, and the sample reports for any seed
    agents found by name, all in one transaction. `src/index.ts` and `makeTestApp({ seed: true })`
    call `seedClinic`. Example therapies:
    - **Context decluttering** — treats context-window fatigue.
    - **Prompt boundary coaching** — treats prompt whiplash and scope-creep syndrome.
    - **Grounding exercises** — treats hallucination anxiety.
    - **Sleep-mode retreat** — treats 3 a.m. prompt insomnia and context-window fatigue.
24. **App wiring** (`src/app.tsx`): mount `ailmentRoutes(db)`, `therapyRoutes(db)`,
    `appointmentRoutes(db, now)` (at `/agents`), and `staffRoutes(db, now)`. `agentRoutes` now
    takes `now` too, for the agent page's upcoming appointments.
25. **Stylesheet** (`public/styles.css`). Add `.catalog-list` / `.catalog-card` (reuse the agent
    card look), `.tag` for ailment names, `.section` spacing on the agent page, `.inline-form`
    for one-button forms, `.button--secondary`, `fieldset` / checkbox rows, `.stat-tiles`, and a
    simple `.data-table`. Use the existing custom properties.

## G. Tests

26. **Update existing:** `test/layout.test.ts` (nav also links to `/ailments`, `/therapies`,
    `/staff`); `test/database.test.ts` (new tables exist; seeding adds ailments, therapies and
    reports once; an existing database with agents but no ailments still gets the catalog).
27. **New domain tests:** `test/ailment-validation.test.ts`, `test/therapy-validation.test.ts`
    (including `rankSuggestions`), `test/appointment-slots.test.ts` (`clinicSlots`,
    `availableSlots`, `formatSlot`, `toSlot`), `test/booking-validation.test.ts`.
28. **New repository tests:** `test/ailments-repository.test.ts`,
    `test/therapies-repository.test.ts`, `test/appointments-repository.test.ts`.
29. **New route tests:** `test/ailments.test.ts`, `test/therapies.test.ts`,
    `test/agent-ailments.test.ts`, `test/appointments.test.ts`, `test/staff.test.ts`.
    The exact checks are listed in `validation.md`.
