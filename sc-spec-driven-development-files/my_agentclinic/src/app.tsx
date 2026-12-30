import { fileURLToPath } from 'node:url'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { HomePage } from './views/HomePage.js'

/** `public/` at the project root; works from both `src/` (dev, tests) and `dist/` (build). */
const publicDir = fileURLToPath(new URL('../public', import.meta.url))

export const app = new Hono()

app.use('/styles.css', serveStatic({ root: publicDir }))

app.get('/', (c) => c.html('<!DOCTYPE html>' + <HomePage />))
