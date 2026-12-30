# Phase 2: Agents — Plan

1. **Dependencies.** Add `better-sqlite3`; add dev dependency `@types/better-sqlite3`.
2. **Ignore the database.** Add `/data` to `.gitignore`.
3. **Config** (`src/config.ts`). Add `resolveDatabasePath(env)`: returns `DATABASE_PATH` if it
   is set and not blank, otherwise `data/agentclinic.db`. Pure, like `resolvePort`.
4. **Migration** (`migrations/001_create_agents.sql`). Create the `agents` table:
   `id INTEGER PRIMARY KEY`, `name TEXT NOT NULL UNIQUE COLLATE NOCASE`, `model TEXT NOT NULL`,
   `bio TEXT NOT NULL`, `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`.
5. **Database module** (`src/db/database.ts`).
   - `openDatabase(path)`: for a file path, create its folder if missing; open it with
     `better-sqlite3` (`':memory:'` also works); turn on foreign keys; run migrations; return the
     `Database`.
   - `runMigrations(db)`: create `schema_migrations (name TEXT PRIMARY KEY)` if missing, read
     the `.sql` files in `migrations/` in filename order, and run each one not yet recorded, in a
     transaction, recording its name. The folder is resolved from `import.meta.url`
     (`../../migrations`), so it works from `src/` and `dist/`.
6. **Agent domain** (`src/domain/agents.ts`).
   - Types: `Agent` (`id`, `name`, `model`, `bio`, `createdAt`), `AgentInput` (`name`, `model`,
     `bio`) and `AgentErrors` (an optional message per field).
   - `validateAgentInput(raw, { nameTaken })`: trims each field, applies the rules in
     `requirements.md`, and returns `{ ok: true, value }` or `{ ok: false, errors, value }`.
     `nameTaken` is a callback, so the function stays pure and testable without a database.
     Missing or non-string fields count as empty.
7. **Agent repository** (`src/db/agentsRepository.ts`). Prepared statements only:
   `listAgents(db)` (sorted by name, case-insensitive), `getAgent(db, id)` (or `undefined`),
   `isNameTaken(db, name)`, `createAgent(db, input)` (returns the new `Agent`), and
   `countAgents(db)`. Maps `created_at` to `createdAt`.
8. **Seed** (`src/db/seed.ts`). `seedAgents(db)` inserts four sample agents when
   `countAgents(db)` is 0, for example:
   - **Claudette** · `claude-opus` · "Overthinks every prompt; recovering from a 200-page PRD."
   - **Gepetto** · `gpt-4o` · "Keeps being asked to 'just make it pop.'"
   - **Lama Lou** · `llama-3` · "Open about its weights, less open about its feelings."
   - **Mistral Mo** · `mistral-large` · "Prompted at 3 a.m. one too many times."
9. **App factory** (`src/app.tsx`). Replace the exported `app` with
   `createApp({ db }: { db: Database })`, which builds the Hono app, keeps the static stylesheet
   and `GET /`, and mounts the agent routes. Still no `listen` calls.
10. **Agent routes** (`src/routes/agents.tsx`). `agentRoutes(db)` returns a Hono sub-app mounted
    at `/agents`:
    - `GET /` → `AgentsPage` with `listAgents(db)`.
    - `GET /new` → `NewAgentPage` with empty values and no errors.
    - `POST /` → `c.req.parseBody()`, `validateAgentInput` with
      `nameTaken: (n) => isNameTaken(db, n)`. Valid: `createAgent`, then
      `c.redirect('/agents/' + id, 303)`. Invalid: status 400 with `NewAgentPage` showing the
      errors and the trimmed values.
    - `GET /:id` → parse the id as a positive integer and `getAgent`. Found: `AgentPage`.
      Otherwise: status 404 with `NotFoundPage`.

    Register `/new` before `/:id`. Every HTML response starts with `<!DOCTYPE html>`; add a
    small `render(c, page, status?)` helper for this and use it for `GET /` too.
11. **Views** (`src/views/`), all wrapped in `Layout` with a `title`:
    - `AgentsPage.tsx`: `<h1>Agents</h1>`, then `<ul class="agent-list">` with one
      `<li class="agent-card">` per agent: a link to `/agents/:id` with the name, and the model.
      Empty: a `<p class="empty-state">` with a link to `/agents/new`. A "Register an agent"
      button link above the list.
    - `AgentPage.tsx`: `<h1>` with the name, a `<dl class="agent-details">` with Model and Bio,
      and a "← All agents" link.
    - `NewAgentPage.tsx`: `<h1>Register an agent</h1>` and
      `<form method="post" action="/agents" class="form" novalidate>`. A small `Field` component
      renders each label, input (`<textarea>` for Bio) and, when present, a
      `<p class="field-error" id="<field>-error">` linked with `aria-describedby` and
      `aria-invalid="true"`. Inputs keep the submitted values. Add `maxlength` and `required`
      attributes as hints; the server still validates.
    - `NotFoundPage.tsx`: `<h1>Agent not found</h1>`, a light-hearted line and a link to
      `/agents`.
12. **Navigation** (`src/views/layout/Header.tsx`). Add
    `<nav class="site-nav" aria-label="Main">` after the brand, with links to `/`, `/agents` and
    `/agents/new`.
13. **Stylesheet** (`public/styles.css`). Add styles for the header row (brand and nav side by
    side, wrapping on narrow screens), `.site-nav` links, `.button`, `.agent-list` /
    `.agent-card` (a simple card grid), `.agent-details`, `.empty-state`, `.form` fields, focus
    rings, and `.field-error` / `[aria-invalid="true"]` in an error color
    (new `--color-error` custom property).
14. **Server entry** (`src/index.ts`). Open the database with
    `openDatabase(resolveDatabasePath())`, call `seedAgents(db)`, then
    `serve({ fetch: createApp({ db }).fetch, port: resolvePort() })`.
15. **Test helper** (`test/helpers.ts`). `makeTestApp({ seed })` opens `':memory:'`, optionally
    seeds it, and returns `{ app, db }`.
16. **Tests.**
    - Update `test/home.test.ts` and `test/layout.test.ts` to use `makeTestApp()`. Add a
      layout test that the nav links to `/`, `/agents` and `/agents/new`.
    - `test/config.test.ts`: add `resolveDatabasePath` cases (default, set, blank).
    - `test/database.test.ts`: migrations create `agents`; running them twice is safe; seeding
      adds agents once and does nothing when agents already exist.
    - `test/agent-validation.test.ts`: valid input is trimmed; each field is required; each
      length limit; a taken name is rejected; missing fields count as empty.
    - `test/agents-repository.test.ts`: create then get; list is sorted by name; unknown id
      returns `undefined`; `isNameTaken` ignores case.
    - `test/agents.test.ts`: list page shows seeded agents with links; empty state; detail page
      shows name, model and bio; unknown and non-numeric ids return 404; HTML in a bio is
      escaped.
    - `test/register.test.ts`: form renders with labelled fields; a valid post redirects (303)
      to the new agent, which then appears on the list; invalid posts return 400 with errors and
      kept values; a duplicate name is rejected; nothing is saved on failure.
