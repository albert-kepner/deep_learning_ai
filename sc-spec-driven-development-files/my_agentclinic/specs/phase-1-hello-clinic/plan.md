# Phase 1: Hello, clinic — Plan

1. **Dependencies.** Add `hono` and `@hono/node-server`; add dev dependencies `tsx`, `vitest`
   and `@types/node`.
2. **TypeScript config.** Turn on strict mode and set `jsx: "react-jsx"` and
   `jsxImportSource: "hono/jsx"`.
3. **App module** (`src/app.tsx`). Create and export the Hono `app`, with `GET /` rendering a
   `HomePage` component. Keep it free of `listen` calls so tests can import it.
4. **Main layout** (`src/views/layout/`). A `Layout` component renders the HTML document
   (`<head>` with charset, viewport, title and the stylesheet link) and a body made of three
   subcomponents:
   - `Header.tsx`: `<header class="site-header">` with the AgentClinic brand linking to `/`.
   - `Main.tsx`: `<main class="site-main">` that renders the page's children.
   - `Footer.tsx`: `<footer class="site-footer">` with a copyright line.

   `Layout` takes an optional `title` (shown as `<title> · AgentClinic`, or just `AgentClinic`)
   and `children`.
5. **Stylesheet** (`public/styles.css`). Base styles using CSS custom properties: colors, font,
   spacing, and a flexbox page so the footer stays at the bottom. It styles the header, main,
   footer and tagline.
6. **Serve the stylesheet.** In `src/app.tsx`, import `serveStatic` from
   `@hono/node-server/serve-static` and serve `GET /styles.css` from `public/`. The `public/`
   path is resolved from `import.meta.url`, so it works from `src/` (dev, tests) and `dist/`
   (build). `Layout` links to it with `<link rel="stylesheet" href="/styles.css">`.
7. **View** (`src/views/HomePage.tsx`). The welcome heading and tagline, wrapped in `Layout`.
8. **Config** (`src/config.ts`). `resolvePort(env)` returns `PORT` if it is a valid port
   number, otherwise 3000. It's a pure function so Vitest can test it.
9. **Server entry** (`src/index.ts`). Import `app` and call
   `serve({ fetch: app.fetch, port: resolvePort() })`. Log the URL at startup.
10. **Scripts.** `dev`: `tsx watch src/index.ts`; `build`: `tsc`; `start`:
    `node dist/index.js`; `test`: `vitest run`; `test:watch`: `vitest`; `typecheck`:
    `tsc -p tsconfig.test.json`; `validate`: `npm run typecheck && npm test`.
11. **Vitest setup.** `vitest.config.ts` picks up `test/**/*.test.ts`. `tsconfig.test.json`
    extends the main config so `tsc` also type-checks the tests, without emitting files.
12. **Tests.**
    - `test/home.test.ts`: call `app.request('/')` and check the status, content type, doctype,
      title, heading and tagline.
    - `test/layout.test.ts`: check that the page has a header, main and footer in that order,
      with the page content inside `main`; that it links to `/styles.css`; and that
      `GET /styles.css` returns CSS.
    - `test/config.test.ts`: check `resolvePort` with no `PORT`, a valid `PORT`, and invalid
      values.
