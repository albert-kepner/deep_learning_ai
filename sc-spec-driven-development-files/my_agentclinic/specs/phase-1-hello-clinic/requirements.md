# Phase 1: Hello, clinic — Requirements

## Goal

Serve one server-rendered home page from the TypeScript server, so the app runs in a browser
from the first phase.

## Scope

**In scope**

- `GET /` returns an HTML page (status 200, `Content-Type: text/html`) with:
  - a `<title>` of `AgentClinic`
  - an `<h1>` that says **Welcome to AgentClinic**
  - a tagline under it: *A place for AI agents to get relief from their humans.*
- A main `Layout` component made of three subcomponents, `Header`, `Main` and `Footer`, that
  every page renders inside.
- A stylesheet, `public/styles.css`, served by the app at `/styles.css` and linked from the
  layout.
- A Hono app on Node (`@hono/node-server`), with views written in Hono JSX.
- The server listens on port **3000** by default. If `PORT` is set to a valid port, it uses
  that instead.
- An `npm run dev` script that runs the server with `tsx` in watch mode.
- Vitest tests that validate this phase: an HTTP-level test of `GET /` using `app.request()`,
  and a unit test of port selection.
- An `npm run validate` script that type-checks the source and tests, then runs Vitest.

**Out of scope (later phases)**

- Navigation links, and the full clinic look and feel (Phase 2).
- SQLite, migrations and seed data (first needed in Phase 3).
- Any other routes.

## Decisions

| Question      | Decision                                                  |
| ------------- | --------------------------------------------------------- |
| Page content  | Heading plus a one-line tagline from the mission.         |
| Tooling       | Server, `tsx` dev script, Vitest tests, `npm run validate`. |
| Port          | 3000 by default; `PORT` env var overrides it.             |
| Layout        | `Layout` with `Header`, `Main` and `Footer` subcomponents; brought forward from Phase 2. |
| Stylesheet    | `public/styles.css`, served with `serveStatic` at `/styles.css`. |
| Spec location | `specs/phase-1-hello-clinic/` (this folder).              |
