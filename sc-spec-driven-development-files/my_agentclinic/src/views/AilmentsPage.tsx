import type { Ailment } from '../domain/ailments.js'
import { Layout } from './layout/Layout.js'

export const AilmentsPage = ({ ailments }: { ailments: Ailment[] }) => (
  <Layout title="Ailments">
    <h1>Ailments</h1>
    <p>
      <a class="button" href="/ailments/new">
        Add an ailment
      </a>
    </p>
    {ailments.length === 0 ? (
      <p class="empty-state">
        No ailments on file. Every agent is in perfect health, apparently.{' '}
        <a href="/ailments/new">Add the first ailment</a>.
      </p>
    ) : (
      <ul class="catalog-list">
        {ailments.map((ailment) => (
          <li class="catalog-card">
            <h2 class="catalog-card__name">{ailment.name}</h2>
            <p class="catalog-card__description">{ailment.description}</p>
            <a class="catalog-card__edit" href={`/ailments/${ailment.id}/edit`}>
              Edit
            </a>
          </li>
        ))}
      </ul>
    )}
  </Layout>
)
