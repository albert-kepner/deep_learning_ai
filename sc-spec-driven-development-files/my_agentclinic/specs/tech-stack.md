# Tech Stack

AgentClinic is a **server-rendered TypeScript web app**: the server renders HTML, and the
browser gets light, progressive-enhancement JavaScript only where it helps.

## Choices

| Area            | Choice                                   | Why                                                        |
| --------------- | ---------------------------------------- | ---------------------------------------------------------- |
| Language        | TypeScript (strict mode)                 | Type safety across the whole app; Mary's requirement.       |
| Runtime         | Node.js (current LTS)                    | Popular, stable, widely supported.                          |
| Web framework   | **Hono** on Node (`@hono/node-server`)   | TypeScript-first, small, fast, popular; see below.          |
| Views           | Hono JSX (`hono/jsx`), rendered on the server | Typed components for HTML; no React or client bundle needed. |
| Dev runner      | `tsx` (watch mode)                       | Runs TypeScript directly in development; `tsc` for builds.  |
| Styling         | Plain modern CSS (custom properties, grid/flexbox) | Attractive and responsive without a heavy toolchain.  |
| Client JS       | Minimal, progressive enhancement only    | Pages work without JS; JS adds polish.                      |
| Database        | **SQLite** via `better-sqlite3`          | One file on disk, no server to run; ideal for demos.        |
| Testing         | **Vitest** unit and HTTP-level tests; `npm run validate` | Each phase's validation is automated and repeatable. |
| Package manager | npm                                      | Already in use in this repo.                                |

## Why Hono

All code runs as server-side TypeScript. We picked Hono over the alternatives:

- **Built for TypeScript.** Routes, context, and JSX views are typed out of the box, with no
  `@types` packages or glue code.
- **Server-rendered JSX built in.** `hono/jsx` gives us typed, reusable page components that
  render to HTML on the server. This fits our "server-rendered, minimal client JS" approach.
- **Small and easy to follow.** It has few concepts and little magic, so the whole request path
  is easy to explain in a demo.
- **Popular and maintained.** It has a large, active community and uses Web-standard
  `Request`/`Response` objects. It also includes a test helper (`app.request()`) for HTTP-level
  tests that don't need a running server.

Alternatives considered:

- **Express:** the most popular, but it was designed before TypeScript and needs a separate
  template engine.
- **Fastify:** fast and well typed, but it brings more configuration than we need.
- **Next.js:** powerful, but it adds a React client and build pipeline that we don't need.

## Data: SQLite

We store all data in SQLite:

- **Zero setup.** The database is one local file (for example `data/agentclinic.db`), with no
  database server to install. That keeps the app easy to clone and run in a classroom or at a
  conference booth.
- **Driver.** We use `better-sqlite3`: it's popular and fast, and its synchronous API keeps code
  simple. Queries are plain SQL with parameters, and there's no ORM.
- **Schema and seed data.** Plain `.sql` migration files are applied in order at startup. A seed
  script fills in sample agents, ailments and therapies.
- **Tests.** Each test run uses a fresh in-memory database (`:memory:`), so tests are fast and
  don't share state.
- **Data access.** All SQL lives in small repository modules, one per domain area. Routes and
  views never run SQL directly.
- The database file is git-ignored.

## Testing and validation: Vitest

Every phase is validated with **Vitest** tests, not manual checks:

- **Runner.** Vitest runs TypeScript and JSX directly, with no extra build step, and its
  `describe`/`it`/`expect` API is familiar to most developers.
- **HTTP-level tests.** Route tests call Hono's `app.request()` against the app module, so no
  server or open port is needed.
- **Unit tests.** Small pure functions (config, domain rules, repositories) get direct tests.
- **Layout.** Tests live in `test/`, named `<feature>.test.ts`.
- **One command.** `npm run validate` type-checks the source and tests with `tsc --noEmit`, then
  runs the full Vitest suite. A phase is done when `npm run validate` passes.
- **Specs map to tests.** Each item in a phase's `validation.md` names the Vitest test that
  checks it. Only things a test can't check, like how a page looks in a browser, stay manual.

## Browser support

Current versions of evergreen browsers (Chrome, Edge, Firefox, Safari). No IE or legacy
polyfills.

## Conventions

- Source in `src/`, compiled output in `dist/`.
- Keep domain logic (agents, ailments, therapies, appointments) separate from HTTP and views.
- Each feature gets a route, a view, and Vitest tests.
