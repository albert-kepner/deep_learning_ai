# Phase MVP: Ailments, therapies and appointments — Validation

Run:

```sh
npm run validate
```

The phase is done when it passes. It type-checks the source and tests, then runs these Vitest
checks. Unless a check says otherwise, the clock is fixed at **Monday 4 January 2027, 10:30**
local time.

### Layout and earlier phases

| Check | Vitest test |
| ----- | ----------- |
| All Phase 1 and Phase 2 tests still pass | `test/home.test.ts`, `test/layout.test.ts`, `test/agents.test.ts`, `test/register.test.ts`, … |
| The header nav also links to `/ailments`, `/therapies` and `/staff` | `test/layout.test.ts` › shows the site navigation |

### Database and seed data

| Check | Vitest test |
| ----- | ----------- |
| Migrations create `ailments`, `agent_ailments`, `therapies`, `therapy_ailments` and `appointments` | `test/database.test.ts` › creates the clinic tables |
| Only one booked appointment can use a slot, but a cancelled one does not block it | `test/database.test.ts` › allows one booked appointment per slot |
| Seeding an empty database adds sample ailments, therapies with their ailments, and open ailments for seed agents | `test/database.test.ts` › seeds the clinic catalog |
| Seeding again adds nothing | `test/database.test.ts` › does not seed the catalog twice |
| A database that already has agents but no ailments still gets the catalog | `test/database.test.ts` › seeds the catalog for an existing database |

### Domain rules

| Check | Vitest test |
| ----- | ----------- |
| Valid ailment input passes, trimmed | `test/ailment-validation.test.ts` › accepts valid input and trims it |
| Ailment name and description are required, at most 60 and 280 characters | `test/ailment-validation.test.ts` › requires fields and enforces length limits |
| A taken ailment name is rejected | `test/ailment-validation.test.ts` › rejects a taken name |
| Valid therapy input passes, with ailment ids parsed from a string or an array | `test/therapy-validation.test.ts` › accepts valid input |
| Therapy name and description are required with the same limits | `test/therapy-validation.test.ts` › requires fields and enforces length limits |
| A therapy must treat at least one ailment, and every ailment must exist | `test/therapy-validation.test.ts` › requires known ailments |
| A taken therapy name is rejected | `test/therapy-validation.test.ts` › rejects a taken name |
| Suggestions keep therapies matching the agent's ailments, most matches first, then by name | `test/therapy-validation.test.ts` › ranks suggested therapies |
| No ailments means no suggestions | `test/therapy-validation.test.ts` › suggests nothing without ailments |
| Slots are hourly 09:00–16:00 on weekdays only, over today plus 6 days | `test/appointment-slots.test.ts` › lists weekday clinic slots |
| Slots that have already started are left out (none before 11:00 on Monday 4 January at 10:30) | `test/appointment-slots.test.ts` › skips past slots |
| Booked slots are not available | `test/appointment-slots.test.ts` › removes booked slots |
| Slots format as `YYYY-MM-DDTHH:MM` and display as "Mon 4 Jan, 14:00" | `test/appointment-slots.test.ts` › formats slots |
| A valid booking passes | `test/booking-validation.test.ts` › accepts a valid booking |
| Therapy and time are required | `test/booking-validation.test.ts` › requires therapy and time |
| An unknown therapy, or a time that is not an available slot, is rejected | `test/booking-validation.test.ts` › rejects unknown therapies and unavailable times |

### Repositories

| Check | Vitest test |
| ----- | ----------- |
| An ailment can be created, read, updated and listed by name | `test/ailments-repository.test.ts` › creates, updates and lists ailments |
| Ailment name checks ignore case and can exclude the ailment being edited | `test/ailments-repository.test.ts` › checks names case-insensitively |
| Attaching ailments ignores ones the agent already has; detaching reports whether it removed one | `test/ailments-repository.test.ts` › attaches and detaches agent ailments |
| Open ailment counts group by ailment, most common first | `test/ailments-repository.test.ts` › counts open ailments |
| A therapy is created with its ailments; updating replaces them | `test/therapies-repository.test.ts` › creates and updates therapies with their ailments |
| Therapies are listed by name, each with its ailments | `test/therapies-repository.test.ts` › lists therapies with their ailments |
| Booking returns the appointment; booking a taken slot returns `undefined` | `test/appointments-repository.test.ts` › books appointments one per slot |
| Upcoming appointments are an agent's booked ones from a given slot, soonest first | `test/appointments-repository.test.ts` › lists upcoming appointments |
| Cancelling frees the slot | `test/appointments-repository.test.ts` › cancels an appointment |
| A day's appointments include agent and therapy names, by time, and skip cancelled ones | `test/appointments-repository.test.ts` › lists a day's appointments |

### Pages: ailments and therapies

| Check | Vitest test |
| ----- | ----------- |
| `GET /ailments` returns 200 titled `Ailments · AgentClinic`, listing seeded ailments with Edit links and an Add button | `test/ailments.test.ts` › lists ailments |
| An empty ailment catalog shows a friendly message | `test/ailments.test.ts` › shows an empty state |
| `GET /ailments/new` shows a form with labelled Name and Description posting to `/ailments` | `test/ailments.test.ts` › shows the new ailment form |
| A valid post creates the ailment and redirects (303) to `/ailments`, where it appears | `test/ailments.test.ts` › adds an ailment |
| An invalid or duplicate post returns 400 with errors and kept input, saving nothing | `test/ailments.test.ts` › re-renders the form with errors |
| `GET /ailments/:id/edit` is pre-filled; posting saves changes and redirects (303) | `test/ailments.test.ts` › edits an ailment |
| Saving an ailment with its own unchanged name works | `test/ailments.test.ts` › edits an ailment |
| Unknown or non-numeric ailment ids return 404 | `test/ailments.test.ts` › returns 404 for an unknown ailment |
| `GET /therapies` lists therapies with the ailments each treats | `test/therapies.test.ts` › lists therapies |
| An empty therapy catalog shows a friendly message | `test/therapies.test.ts` › shows an empty state |
| `GET /therapies/new` shows Name, Description and a checkbox per ailment | `test/therapies.test.ts` › shows the new therapy form |
| A valid post with several ailments creates the therapy and redirects (303) | `test/therapies.test.ts` › adds a therapy |
| An invalid post (including no ailments) returns 400 with errors, kept input and checked boxes kept | `test/therapies.test.ts` › re-renders the form with errors |
| Editing a therapy replaces its ailments | `test/therapies.test.ts` › edits a therapy |
| Unknown or non-numeric therapy ids return 404 | `test/therapies.test.ts` › returns 404 for an unknown therapy |
| HTML in ailment and therapy text is escaped | `test/therapies.test.ts` › escapes user-entered text |

### Pages: an agent's care

| Check | Vitest test |
| ----- | ----------- |
| The agent page lists its open ailments, each with a Feeling better button | `test/agent-ailments.test.ts` › shows an agent's ailments |
| The Report ailments form offers only ailments the agent doesn't have | `test/agent-ailments.test.ts` › offers unreported ailments |
| Reporting several ailments attaches them and redirects (303) to the agent | `test/agent-ailments.test.ts` › reports ailments |
| Reporting none, or an unknown ailment, returns 400 with an error | `test/agent-ailments.test.ts` › rejects an empty or unknown report |
| Feeling better removes the ailment and redirects (303); an ailment it doesn't have returns 404 | `test/agent-ailments.test.ts` › removes an ailment |
| Suggested therapies match the agent's ailments, in rank order, with Book links | `test/agent-ailments.test.ts` › suggests therapies |
| An agent with no ailments sees a friendly message instead of suggestions | `test/agent-ailments.test.ts` › suggests nothing without ailments |
| Agent sub-routes return 404 for an unknown agent | `test/agent-ailments.test.ts` › returns 404 for an unknown agent |
| `GET /agents/:id/appointments/new` shows Therapy and Time selects; `?therapyId=` pre-selects the therapy | `test/appointments.test.ts` › shows the booking form |
| The Time select lists only available slots, starting at 11:00 today | `test/appointments.test.ts` › shows the booking form |
| With no available slots, a friendly message replaces the form | `test/appointments.test.ts` › says when the clinic is fully booked |
| A valid booking redirects (303) to the agent, which lists it under Upcoming appointments | `test/appointments.test.ts` › books an appointment |
| A booked slot disappears from the form for every agent | `test/appointments.test.ts` › books an appointment |
| A missing therapy, an unknown therapy, a past time or a taken time returns 400 with errors | `test/appointments.test.ts` › rejects an invalid booking |
| Cancel frees the slot and redirects (303); the appointment leaves the list | `test/appointments.test.ts` › cancels an appointment |
| Cancelling another agent's, an already-cancelled, a past or an unknown appointment returns 404 | `test/appointments.test.ts` › refuses to cancel what it can't |

### Pages: staff

| Check | Vitest test |
| ----- | ----------- |
| `GET /staff` returns 200 titled `Staff dashboard · AgentClinic` with agent, open-ailment and today's-appointment counts | `test/staff.test.ts` › shows the summary counts |
| Open ailments are listed with agent counts, most common first | `test/staff.test.ts` › lists open ailments |
| Today's booked appointments are listed by time with agent links and therapies; other days and cancelled ones are not | `test/staff.test.ts` › lists today's appointments |
| Empty sections show friendly messages | `test/staff.test.ts` › shows empty states |
| The dashboard links to `/ailments` and `/therapies` | `test/staff.test.ts` › links to the catalogs |
| Source and tests compile in strict mode | `npm run typecheck` (first step of `validate`) |

## Manual check

- [ ] Delete `data/`, run `npm run dev`, and open http://localhost:3000. The nav shows Home,
      Agents, Register, Ailments, Therapies and Staff.
- [ ] **Ailments** and **Therapies** show styled catalog cards. Add an ailment, then edit a
      therapy to treat it; both pages update.
- [ ] Open **Claudette**: her ailments, suggested therapies and a Report ailments form show.
      Report another ailment; the suggestions update.
- [ ] Book a suggested therapy. The appointment shows under Upcoming appointments, and its time
      is gone from the booking form. Cancel it; the time comes back.
- [ ] Click **Feeling better** on an ailment; it leaves the list.
- [ ] **Staff** shows the counts, the open ailments table, and today's appointments (book one for
      later today to see it, if the clinic is open).
- [ ] Restart the server. Everything is still there, and no seed data is duplicated.
- [ ] Pages wrap sensibly in a narrow (mobile-width) window.

## Scope check

- [ ] No logins or access control; no deleting ailments, therapies or agents; no rescheduling.
- [ ] No client-side JavaScript; every form works as a plain HTML post.
- [ ] No SQL outside `src/db/`.
- [ ] Domain rules (`src/domain/`) import nothing from Hono, views or the database.
