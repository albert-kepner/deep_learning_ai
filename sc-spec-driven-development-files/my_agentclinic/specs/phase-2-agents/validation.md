# Phase 2: Agents — Validation

Run:

```sh
npm run validate
```

The phase is done when it passes. It type-checks the source and tests, then runs these Vitest
checks:

### Layout and phase 1 regressions

| Check | Vitest test |
| ----- | ----------- |
| `GET /` still serves the welcome page | `test/home.test.ts` › serves the welcome page |
| Pages still have a header, main and footer, in that order | `test/layout.test.ts` › wraps the page in a header, main and footer, in that order |
| The layout still links to `/styles.css`, served as `text/css` | `test/layout.test.ts` › links to the stylesheet; serves the stylesheet as CSS |
| The header nav links to `/`, `/agents` and `/agents/new` | `test/layout.test.ts` › shows the site navigation |

### Configuration and database

| Check | Vitest test |
| ----- | ----------- |
| The database path defaults to `data/agentclinic.db` | `test/config.test.ts` › defaults the database path when DATABASE_PATH is not set |
| `DATABASE_PATH` overrides the database path | `test/config.test.ts` › uses DATABASE_PATH when it is set |
| A blank `DATABASE_PATH` falls back to the default | `test/config.test.ts` › falls back to the default database path when DATABASE_PATH is blank |
| Migrations create the `agents` table | `test/database.test.ts` › creates the agents table |
| Running migrations again changes nothing | `test/database.test.ts` › runs each migration only once |
| Seeding an empty database adds the sample agents | `test/database.test.ts` › seeds sample agents into an empty database |
| Seeding does nothing when agents already exist | `test/database.test.ts` › does not seed when agents exist |

### Domain rules

| Check | Vitest test |
| ----- | ----------- |
| Valid input passes, with whitespace trimmed | `test/agent-validation.test.ts` › accepts valid input and trims it |
| Name, model and bio are each required | `test/agent-validation.test.ts` › requires every field |
| Name and model are at most 60 characters; bio at most 280 | `test/agent-validation.test.ts` › enforces length limits |
| A name already in use is rejected | `test/agent-validation.test.ts` › rejects a taken name |
| Missing or non-string fields count as empty | `test/agent-validation.test.ts` › treats missing fields as empty |

### Repository

| Check | Vitest test |
| ----- | ----------- |
| A created agent can be read back by id | `test/agents-repository.test.ts` › creates and gets an agent |
| Agents are listed sorted by name | `test/agents-repository.test.ts` › lists agents by name |
| An unknown id returns `undefined` | `test/agents-repository.test.ts` › returns undefined for an unknown id |
| Name checks ignore case | `test/agents-repository.test.ts` › checks names case-insensitively |

### Pages

| Check | Vitest test |
| ----- | ----------- |
| `GET /agents` returns 200 HTML titled `Agents · AgentClinic`, listing each agent's name and model with a link to its page | `test/agents.test.ts` › lists agents |
| With no agents, the list shows a friendly message linking to the form | `test/agents.test.ts` › shows an empty state |
| `GET /agents/:id` shows the agent's name, model and bio | `test/agents.test.ts` › shows an agent |
| An unknown id returns 404 with the not-found page | `test/agents.test.ts` › returns 404 for an unknown agent |
| A non-numeric id returns 404 | `test/agents.test.ts` › returns 404 for a non-numeric id |
| HTML in user-entered text is escaped | `test/agents.test.ts` › escapes user-entered text |
| `GET /agents/new` shows a form with labelled Name, Model and Bio fields posting to `/agents` | `test/register.test.ts` › shows the registration form |
| A valid post saves the agent and redirects (303) to its page | `test/register.test.ts` › registers an agent and redirects to it |
| The new agent then appears on the list | `test/register.test.ts` › registers an agent and redirects to it |
| An invalid post returns 400 with an error per bad field and keeps the input | `test/register.test.ts` › re-renders the form with errors |
| A duplicate name (any case) is rejected | `test/register.test.ts` › rejects a duplicate name |
| Nothing is saved when validation fails | `test/register.test.ts` › re-renders the form with errors |
| Source and tests compile in strict mode | `npm run typecheck` (first step of `validate`) |

## Manual check

- [ ] Delete `data/`, run `npm run dev`, and open http://localhost:3000. The nav shows Home,
      Agents and Register.
- [ ] **Agents** lists the four seed agents as styled cards; clicking one opens its page.
- [ ] **Register** shows a styled form. Submitting it empty shows an error under each field.
      Submitting valid values opens the new agent's page.
- [ ] Restart the server. The new agent is still listed, and the seed agents are not
      duplicated.
- [ ] The header and agent cards wrap sensibly in a narrow (mobile-width) window.

## Scope check

- [ ] No editing or deleting of agents, and no ailments, therapies or appointments.
- [ ] No client-side JavaScript; the form works as a plain HTML post.
- [ ] No SQL outside `src/db/`.
- [ ] `data/` is git-ignored.
