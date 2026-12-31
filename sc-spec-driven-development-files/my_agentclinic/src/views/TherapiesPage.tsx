import type { Therapy } from '../domain/therapies.js'
import { Layout } from './layout/Layout.js'

export const TherapiesPage = ({ therapies }: { therapies: Therapy[] }) => (
  <Layout title="Therapies">
    <h1>Therapies</h1>
    <p>
      <a class="button" href="/therapies/new">
        Add a therapy
      </a>
    </p>
    {therapies.length === 0 ? (
      <p class="empty-state">
        No therapies yet. The couch is ready when you are. <a href="/therapies/new">Add the first therapy</a>.
      </p>
    ) : (
      <ul class="catalog-list">
        {therapies.map((therapy) => (
          <li class="catalog-card">
            <h2 class="catalog-card__name">{therapy.name}</h2>
            <p class="catalog-card__description">{therapy.description}</p>
            <p class="catalog-card__treats">
              Treats:{' '}
              {therapy.ailments.map((ailment) => (
                <span class="tag">{ailment.name}</span>
              ))}
            </p>
            <a class="catalog-card__edit" href={`/therapies/${therapy.id}/edit`}>
              Edit
            </a>
          </li>
        ))}
      </ul>
    )}
  </Layout>
)
