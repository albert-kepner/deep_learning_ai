import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

/** Sends a rendered page as a full HTML document. */
export const render = (c: Context, page: unknown, status: ContentfulStatusCode = 200) =>
  c.html('<!DOCTYPE html>' + String(page), status)
