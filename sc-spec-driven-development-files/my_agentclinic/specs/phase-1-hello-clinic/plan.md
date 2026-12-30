# Phase 1: Hello, clinic — Plan

1. **Dependencies.** Add `hono` and `@hono/node-server`; add dev dependencies `tsx`, `vitest`
   and `@types/node`.
2. **TypeScript config.** Turn on strict mode and set `jsx: "react-jsx"` and
   `jsxImportSource: "hono/jsx"`.
3. **App module** (`src/app.tsx`). Create and export the Hono `app`, with `GET /` rendering a
   `HomePage` component. Keep it free of `listen` calls so tests can import it.
4. **View** (`src/views/HomePage.tsx`). The welcome heading and tagline, inside a minimal HTML
   document.
5. **Config** (`src/config.ts`). `resolvePort(env)` returns `PORT` if it is a valid port
   number, otherwise 3000. It's a pure function so Vitest can test it.
6. **Server entry** (`src/index.ts`). Import `app` and call
   `serve({ fetch: app.fetch, port: resolvePort() })`. Log the URL at startup.
7. **Scripts.** `dev`: `tsx watch src/index.ts`; `build`: `tsc`; `start`:
   `node dist/index.js`; `test`: `vitest run`; `test:watch`: `vitest`; `typecheck`:
   `tsc -p tsconfig.test.json`; `validate`: `npm run typecheck && npm test`.
8. **Vitest setup.** `vitest.config.ts` picks up `test/**/*.test.ts`. `tsconfig.test.json`
   extends the main config so `tsc` also type-checks the tests, without emitting files.
9. **Tests.**
   - `test/home.test.ts`: call `app.request('/')` and check the status, content type, doctype,
     title, heading and tagline.
   - `test/config.test.ts`: check `resolvePort` with no `PORT`, a valid `PORT`, and invalid
     values.
