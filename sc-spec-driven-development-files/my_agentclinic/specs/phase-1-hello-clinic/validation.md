# Phase 1: Hello, clinic — Validation

The phase is done when all of these are true:

- [x] `npm test` passes. The test checks that `GET /` returns 200 and HTML containing
      "Welcome to AgentClinic" and the tagline.
- [x] `npm run build` compiles with no TypeScript errors in strict mode.
- [x] `npm run dev` starts the server. http://localhost:3000 shows the heading and tagline.
- [x] `PORT=4000 npm run dev` serves the page on port 4000 instead.
- [x] No database, layout or stylesheet code is added yet.
