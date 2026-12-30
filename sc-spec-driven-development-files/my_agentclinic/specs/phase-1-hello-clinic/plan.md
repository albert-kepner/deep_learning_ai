# Phase 1: Hello, clinic — Plan

1. **Dependencies.** Add `hono` and `@hono/node-server`; add dev dependencies `tsx`, `vitest`
   and `@types/node`.
2. **TypeScript config.** Turn on strict mode and set `jsx: "react-jsx"` and
   `jsxImportSource: "hono/jsx"`.
3. **App module** (`src/app.tsx`). Create and export the Hono `app`, with `GET /` rendering a
   `HomePage` component. Keep it free of `listen` calls so tests can import it.
4. **View** (`src/views/HomePage.tsx`). The welcome heading and tagline, inside a minimal HTML
   document.
5. **Server entry** (`src/index.ts`). Import `app` and call `serve({ fetch: app.fetch, port })`,
   where `port` is `Number(process.env.PORT) || 3000`. Log the URL at startup.
6. **Scripts.** `dev`: `tsx watch src/index.ts`; `build`: `tsc`; `start`:
   `node dist/index.js`; `test`: `vitest run`.
7. **Test** (`test/home.test.ts`). Call `app.request('/')` and check the status, content type,
   heading and tagline.
