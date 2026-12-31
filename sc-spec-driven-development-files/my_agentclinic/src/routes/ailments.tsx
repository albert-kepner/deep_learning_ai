import { Hono } from 'hono'
import type { Database } from 'better-sqlite3'
import { createAilment, getAilment, isAilmentNameTaken, listAilments, updateAilment } from '../db/ailmentsRepository.js'
import { validateAilmentInput } from '../domain/ailments.js'
import { positiveId } from '../domain/validation.js'
import { render } from '../render.js'
import { AilmentFormPage } from '../views/AilmentFormPage.js'
import { AilmentsPage } from '../views/AilmentsPage.js'
import { NotFoundPage } from '../views/NotFoundPage.js'

const notFound = <NotFoundPage what="Ailment" backHref="/ailments" backLabel="Back to all ailments" />

export function ailmentRoutes(db: Database) {
  const routes = new Hono()

  const findAilment = (param: string) => {
    const id = positiveId(param)
    return id === undefined ? undefined : getAilment(db, id)
  }

  routes.get('/', (c) => render(c, <AilmentsPage ailments={listAilments(db)} />))

  routes.get('/new', (c) => render(c, <AilmentFormPage mode="new" />))

  routes.post('/', async (c) => {
    const body = await c.req.parseBody()
    const result = validateAilmentInput(body, { nameTaken: (name) => isAilmentNameTaken(db, name) })
    if (!result.ok) {
      return render(c, <AilmentFormPage mode="new" values={result.value} errors={result.errors} />, 400)
    }
    createAilment(db, result.value)
    return c.redirect('/ailments', 303)
  })

  routes.get('/:id/edit', (c) => {
    const ailment = findAilment(c.req.param('id'))
    if (!ailment) return render(c, notFound, 404)
    return render(c, <AilmentFormPage mode="edit" id={ailment.id} values={ailment} />)
  })

  routes.post('/:id', async (c) => {
    const ailment = findAilment(c.req.param('id'))
    if (!ailment) return render(c, notFound, 404)
    const body = await c.req.parseBody()
    const result = validateAilmentInput(body, { nameTaken: (name) => isAilmentNameTaken(db, name, ailment.id) })
    if (!result.ok) {
      return render(c, <AilmentFormPage mode="edit" id={ailment.id} values={result.value} errors={result.errors} />, 400)
    }
    updateAilment(db, ailment.id, result.value)
    return c.redirect('/ailments', 303)
  })

  return routes
}
