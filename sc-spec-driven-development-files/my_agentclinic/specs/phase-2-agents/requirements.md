# Phase 2: Agents — Requirements

## Goal

Give the clinic its first patients. Agents can browse the list of registered agents, open one
agent's page, and register a new agent through a validated form. Agents are stored in SQLite,
and every page shares a layout with site navigation.

## Scope

**In scope**

- **Layout and styles**
  - The `Header` gains a site nav with links to **Home** (`/`), **Agents** (`/agents`) and
    **Register** (`/agents/new`).
  - `public/styles.css` grows to cover the nav, the agent list, the agent detail page, forms,
    buttons and validation errors, using the existing custom properties.
- **SQLite storage**
  - `better-sqlite3`, with plain `.sql` migration files in `migrations/`, applied in order at
    startup. Applied migrations are recorded so each runs only once.
  - An `agents` table: `id` (integer primary key), `name` (unique, case-insensitive), `model`,
    `bio`, `created_at`.
  - A seed step that adds a few sample agents when the `agents` table is empty.
  - The database file defaults to `data/agentclinic.db`. `DATABASE_PATH` overrides it. The
    `data/` folder is git-ignored and created if missing.
  - All agent SQL lives in one repository module. Routes and views never run SQL directly.
- **List agents:** `GET /agents` returns a page titled **Agents** that lists every agent
  (name and model), sorted by name. Each name links to the agent's page. An empty list shows a
  friendly message and a link to the form.
- **Agent detail:** `GET /agents/:id` shows one agent's name (as the `<h1>`), model and bio, with
  a link back to the list. An unknown or non-numeric id returns **404** with a friendly
  "not found" page inside the layout.
- **Register an agent**
  - `GET /agents/new` shows a form with **Name**, **Model** and **Bio** fields, each with a
    `<label>`.
  - `POST /agents` validates the input. On success it saves the agent and redirects (**303**)
    to `/agents/:id`. On failure it returns **400** and re-renders the form with an error
    message next to each bad field and the user's input kept in the fields.
  - Validation rules (after trimming whitespace):

    | Field | Rule |
    | ----- | ---- |
    | Name  | Required; at most 60 characters; not already used by another agent (case-insensitive). |
    | Model | Required; at most 60 characters. |
    | Bio   | Required; at most 280 characters. |

  - Validation is a pure domain function, separate from HTTP and the database. The uniqueness
    check uses the repository.
- User-entered text is always HTML-escaped when shown.
- Vitest tests for the domain rules, the repository and every route, each using a fresh
  in-memory database.

**Out of scope (later phases)**

- Editing or deleting agents.
- Ailments, therapies, appointments and the staff dashboard (Phase MVP).
- Pagination, search and client-side JavaScript.
- Highlighting the current page in the nav, and the full responsive and accessibility pass
  (Phase 3: Polish).

## Decisions

| Question         | Decision |
| ---------------- | -------- |
| Phase shape      | Old roadmap phases 2–5 combined into one phase. |
| Agent URLs       | Numeric ids: `/agents/1`. |
| App construction | `src/app.tsx` exports `createApp({ db })` instead of a ready-made `app`, so tests can pass an in-memory database. Phase 1 tests are updated to use it. |
| Migrations       | Plain `.sql` files in `migrations/` at the project root, tracked in a `schema_migrations` table. |
| Seed data        | Applied at startup only when there are no agents; tests call it directly. |
| Form handling    | Plain HTML form posted to the server; Post/Redirect/Get on success. |
| Bio length       | Required, 280 characters at most ("short bio"). |
| Spec location    | `specs/phase-2-agents/` (this folder). |
