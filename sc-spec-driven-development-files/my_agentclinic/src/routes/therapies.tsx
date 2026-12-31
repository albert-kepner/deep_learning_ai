import { Hono } from 'hono'
import type { Database } from 'better-sqlite3'
import { getAilment, listAilments } from '../db/ailmentsRepository.js'
import { createTherapy, getTherapy, isTherapyNameTaken, listTherapies, updateTherapy } from '../db/therapiesRepository.js'
import { validateTherapyInput } from '../domain/therapies.js'
import { positiveId } from '../domain/validation.js'
import { render } from '../render.js'
import { NotFoundPage } from '../views/NotFoundPage.js'
import { TherapiesPage } from '../views/TherapiesPage.js'
import { TherapyFormPage } from '../views/TherapyFormPage.js'

const notFound = <NotFoundPage what="Therapy" backHref="/therapies" backLabel="Back to all therapies" />

export function therapyRoutes(db: Database) {
  const routes = new Hono()

  const findTherapy = (param: string) => {
    const id = positiveId(param)
    return id === undefined ? undefined : getTherapy(db, id)
  }
  const ailmentExists = (id: number) => getAilment(db, id) !== undefined

  routes.get('/', (c) => render(c, <TherapiesPage therapies={listTherapies(db)} />))

  routes.get('/new', (c) => render(c, <TherapyFormPage mode="new" ailments={listAilments(db)} />))

  routes.post('/', async (c) => {
    const body = await c.req.parseBody({ all: true })
    const result = validateTherapyInput(body, { nameTaken: (name) => isTherapyNameTaken(db, name), ailmentExists })
    if (!result.ok) {
      return render(
        c,
        <TherapyFormPage mode="new" ailments={listAilments(db)} values={result.value} errors={result.errors} />,
        400,
      )
    }
    createTherapy(db, result.value)
    return c.redirect('/therapies', 303)
  })

  routes.get('/:id/edit', (c) => {
    const therapy = findTherapy(c.req.param('id'))
    if (!therapy) return render(c, notFound, 404)
    const values = { name: therapy.name, description: therapy.description, ailmentIds: therapy.ailments.map((a) => a.id) }
    return render(c, <TherapyFormPage mode="edit" id={therapy.id} ailments={listAilments(db)} values={values} />)
  })

  routes.post('/:id', async (c) => {
    const therapy = findTherapy(c.req.param('id'))
    if (!therapy) return render(c, notFound, 404)
    const body = await c.req.parseBody({ all: true })
    const result = validateTherapyInput(body, {
      nameTaken: (name) => isTherapyNameTaken(db, name, therapy.id),
      ailmentExists,
    })
    if (!result.ok) {
      return render(
        c,
        <TherapyFormPage
          mode="edit"
          id={therapy.id}
          ailments={listAilments(db)}
          values={result.value}
          errors={result.errors}
        />,
        400,
      )
    }
    updateTherapy(db, therapy.id, result.value)
    return c.redirect('/therapies', 303)
  })

  return routes
}
