# Phase MVP: Ailments, therapies and appointments — Requirements

## Goal

Finish the minimum viable clinic. Agents can report what ails them, see therapies that treat
those ailments, and book, view and cancel appointments. Staff get a dashboard showing what's
happening today, and can add and edit the ailment and therapy catalogs. Everything is stored in
SQLite, and the app works end to end with plain HTML forms.

## Scope

**In scope**

- **Navigation.** The header nav gains **Ailments** (`/ailments`), **Therapies**
  (`/therapies`) and **Staff** (`/staff`), after the existing Home, Agents and Register links.
- **Storage.** New migrations add these tables. All SQL stays in repository modules under
  `src/db/`.
  - `ailments`: `id`, `name` (unique, case-insensitive), `description`, `created_at`.
  - `agent_ailments`: `agent_id` and `ailment_id` (foreign keys; together the primary key),
    `reported_at`. One row is one **open ailment** for that agent.
  - `therapies`: `id`, `name` (unique, case-insensitive), `description`, `created_at`.
  - `therapy_ailments`: `therapy_id` and `ailment_id` (foreign keys; together the primary key).
  - `appointments`: `id`, `agent_id`, `therapy_id`, `starts_at` (local time,
    `YYYY-MM-DDTHH:MM`), `status` (`booked` or `cancelled`), `created_at`. Only one `booked`
    appointment may use a given `starts_at`.
- **Seed data.** When the tables are empty, startup seeding adds sample ailments (for example
  "Context-window fatigue", "Prompt whiplash", "Hallucination anxiety", "Scope-creep syndrome",
  "3 a.m. prompt insomnia"), sample therapies linked to them, and a few open ailments for the
  seed agents. No appointments are seeded.

### Ailments

- `GET /ailments` shows a page titled **Ailments** listing every ailment (name and
  description), sorted by name, with an **Edit** link on each and an **Add an ailment** button.
  An empty catalog shows a friendly message with a link to the form.
- An agent's page (`GET /agents/:id`) shows its open ailments, sorted by name, each with a
  **Feeling better** button that removes it. With none, it says so cheerfully.
- An agent's page has a **Report ailments** form listing, as checkboxes, every ailment it does
  not already have.
  - `POST /agents/:id/ailments` attaches the checked ailments and redirects (**303**) to the
    agent's page. Checking none, or sending an unknown ailment id, returns **400** with the
    agent page and an error. An ailment the agent already has is ignored.
  - `POST /agents/:id/ailments/:ailmentId/delete` removes that open ailment and redirects
    (**303**) to the agent's page. An unknown agent, or an ailment the agent does not have,
    returns **404**.

### Therapies

- `GET /therapies` shows a page titled **Therapies** listing every therapy (name, description
  and the names of the ailments it treats), sorted by name, with an **Edit** link on each and an
  **Add a therapy** button. An empty catalog shows a friendly message with a link to the form.
- An agent's page shows **Suggested therapies**: every therapy that treats at least one of the
  agent's open ailments. Therapies matching more of its ailments come first, then by name. Each
  suggestion names the matching ailments and has a **Book** link to
  `/agents/:id/appointments/new?therapyId=<id>`. With no open ailments, or no matching
  therapies, a friendly message is shown instead.

### Appointments

- **Time slots.** The clinic has one therapy room. Slots start on the hour from 09:00 to 16:00
  (eight per day), Monday to Friday, for today and the next 6 days. A slot is **available** when
  it starts after the current time and has no `booked` appointment.
- `GET /agents/:id/appointments/new` shows a **Book an appointment** form with a **Therapy**
  select (all therapies; pre-selected from `?therapyId=` when valid) and a **Time** select
  (available slots, shown in a readable form such as "Mon 4 Jan, 14:00"). With no therapies or
  no available slots, it shows a friendly message instead of the form.
- `POST /agents/:id/appointments` validates the input. On success it books the appointment and
  redirects (**303**) to the agent's page. On failure it returns **400** and re-renders the form
  with an error next to each bad field and the input kept.

  | Field   | Rule |
  | ------- | ---- |
  | Therapy | Required; must be an existing therapy. |
  | Time    | Required; must be one of the currently available slots. |

- An agent's page lists its **Upcoming appointments** (booked, starting at or after the current
  hour), soonest first, each showing the time and therapy with a **Cancel** button. With none,
  it says so.
- `POST /agents/:id/appointments/:appointmentId/cancel` marks the appointment `cancelled`,
  which frees its slot, and redirects (**303**) to the agent's page. An appointment that does not
  exist, belongs to another agent, or is not an upcoming booked appointment returns **404**.
- Unknown or non-numeric agent ids on any of these routes return **404**.

### Staff

- `GET /staff` shows a **Staff dashboard** with:
  - the number of agents, the number of open ailments (agent–ailment pairs), and the number of
    appointments today;
  - **Open ailments**: each ailment with at least one agent, with how many agents have it, most
    common first;
  - **Today's appointments**: booked appointments for today, by time, with the agent (linked to
    its page) and therapy;
  - links to manage ailments and therapies.

  Each section shows a friendly message when empty.
- **Add and edit ailments.** `GET /ailments/new` and `GET /ailments/:id/edit` show a form with
  **Name** and **Description**. `POST /ailments` creates and `POST /ailments/:id` updates; on
  success both redirect (**303**) to `/ailments`, and on failure return **400** with errors and
  the input kept. An unknown ailment id returns **404**.
- **Add and edit therapies.** `GET /therapies/new` and `GET /therapies/:id/edit` show a form
  with **Name**, **Description** and **Treats** (a checkbox per ailment). `POST /therapies`
  creates and `POST /therapies/:id` updates (replacing its linked ailments); on success both
  redirect (**303**) to `/therapies`, and on failure return **400** with errors and the input
  kept. An unknown therapy id returns **404**.
- Catalog validation rules (after trimming whitespace):

  | Form    | Field       | Rule |
  | ------- | ----------- | ---- |
  | Ailment | Name        | Required; at most 60 characters; not used by another ailment (case-insensitive). |
  | Ailment | Description | Required; at most 280 characters. |
  | Therapy | Name        | Required; at most 60 characters; not used by another therapy (case-insensitive). |
  | Therapy | Description | Required; at most 280 characters. |
  | Therapy | Treats      | At least one ailment; every id must be an existing ailment. |

  On edit, a record keeps its own name without tripping the uniqueness rule.

### Throughout

- Validation and slot rules are pure domain functions, separate from HTTP and the database.
  Lookups (name taken, record exists, booked slots) are passed in.
- The current time comes from a `now()` function passed to the app, so tests can fix the clock.
- Every form posts plain HTML and uses Post/Redirect/Get on success. Errors are linked to their
  fields the same way as the Phase 2 registration form.
- User-entered text is always HTML-escaped when shown.
- Vitest tests for the domain rules, every repository and every route, each using a fresh
  in-memory database.

**Out of scope (later phases)**

- Logins, roles or any access control for staff pages.
- Deleting ailments or therapies; editing or deleting agents.
- Rescheduling appointments, multiple rooms or therapists, therapy durations other than one
  slot, configurable clinic hours, holidays and time zones.
- Notifications, email, search, pagination and client-side JavaScript.
- Highlighting the current page in the nav, and the full responsive and accessibility pass
  (Phase 3: Polish).

## Decisions

| Question            | Decision |
| ------------------- | -------- |
| Phase shape         | Old roadmap phases 3–10 combined into one phase. |
| Spec location       | `specs/phase-mvp/` (this folder). |
| "Open ailment"      | An agent–ailment pair in `agent_ailments`. "Feeling better" deletes the pair; there is no history. |
| Time slots          | Computed by a pure function (hourly, 09:00–16:00, weekdays, today plus 6 days), not stored. |
| Capacity            | One room: at most one booked appointment per slot across the whole clinic, enforced by a partial unique index. |
| Time representation | Server local time, stored as `YYYY-MM-DDTHH:MM` text so it sorts and compares as a string. |
| Clock               | `createApp({ db, now })`, with `now` defaulting to `() => new Date()`. Tests pass a fixed date. |
| Cancelling          | Sets `status = 'cancelled'` rather than deleting, so the slot frees up and the record stays. |
| Staff access        | No authentication in the MVP; staff pages are linked from the nav. |
| Catalog URLs        | `/ailments/new`, `/ailments/:id/edit` (and the same for therapies), mirroring `/agents/new`. |
| Agent sub-routes    | Ailment reports and appointments hang off the agent: `/agents/:id/ailments…`, `/agents/:id/appointments…`. |
