import { PageHeader } from '../components/PageHeader'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { museumPhotos } from '../data/museums'
import sights from '../data/photos-sights.json'
import type { Photo } from '../data/types'
import { photos, useTitle } from '../lib'
import { findPlace } from '../places'

const all = [...photos, ...sights as Photo[], ...museumPhotos.map(p => ({ ...p, place: 'museus' }))]

export default function Credits() {
  useTitle('Créditos')
  const order = ['home', ...attractions.map(a => a.id), ...beyond.map(b => b.id), 'comida', 'tradicao', 'passeio', 'trails', 'museus']
  return (
    <>
      <PageHeader title="Créditos" crumbs={[{ to: '/', label: 'Início' }]} />
      <div className="wrap credits">
      <p>Fotografias do Wikimedia Commons, usadas sob as licenças indicadas. Foram redimensionadas e comprimidas, e o enquadramento pode variar conforme a tela.</p>
      <p>Mapas: dados © <a href="https://www.openstreetmap.org/copyright">contribuidores do OpenStreetMap</a> (ODbL), apresentados com <a href="https://leafletjs.com">Leaflet</a>. Percursos a pé calculados com o <a href="https://routing.openstreetmap.de/about.html">OSRM da FOSSGIS</a>.</p>
      <p>Toque em um nome para ver o autor e a licença de cada foto.</p>
      {order.map(id => {
        const list = all.filter(p => p.place === id)
        return list.length > 0 && (
          <details key={id}>
            <summary><h2>{id === 'home' ? 'Capa' : id === 'comida' ? 'Comida' : id === 'tradicao' ? 'Tradições' : id === 'passeio' ? 'Passeios' : id === 'trails' ? 'Trilhas' : id === 'museus' ? 'Museus' : findPlace(id)?.name}</h2><span>{list.length} {list.length === 1 ? 'foto' : 'fotos'}</span></summary>
            <ul>{list.map(p => (
              <li key={p.id}><a href={p.source} target="_blank" rel="noreferrer">{p.title}</a>, de {p.author}. {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a> : p.license}</li>
            ))}</ul>
          </details>
        )
      })}
      </div>
    </>
  )
}
