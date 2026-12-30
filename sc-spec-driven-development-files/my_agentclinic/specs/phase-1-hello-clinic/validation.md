# Phase 1: Hello, clinic — Validation

Run:

```sh
npm run validate
```

The phase is done when it passes. It type-checks the source and tests, then runs these Vitest
checks:

| Check | Vitest test |
| ----- | ----------- |
| `GET /` returns 200 with `Content-Type: text/html` | `test/home.test.ts` › serves the welcome page |
| The page starts with `<!DOCTYPE html>` and has the title `AgentClinic` | `test/home.test.ts` › serves the welcome page |
| The page shows "Welcome to AgentClinic" and the tagline | `test/home.test.ts` › serves the welcome page |
| The server uses port 3000 by default | `test/config.test.ts` › defaults to 3000 when PORT is not set |
| `PORT` overrides the port | `test/config.test.ts` › uses PORT when it is set |
| An invalid `PORT` falls back to 3000 | `test/config.test.ts` › falls back to 3000 when PORT is not a valid port |
| Source and tests compile in strict mode | `npm run typecheck` (first step of `validate`) |

## Manual check

- [ ] `npm run dev`, then open http://localhost:3000. The heading and tagline show in the
      browser.

## Scope check

- [x] No database, layout or stylesheet code is added yet.
