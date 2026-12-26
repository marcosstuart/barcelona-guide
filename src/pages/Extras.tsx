import { Link } from 'react-router-dom'
import { Blocks } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { areas, organiseIntro, tips } from '../data/practical-tips'
import { findPlace, photos, useTitle } from '../lib'

export function Tips() {
  useTitle('Dicas práticas')
  const last = tips[tips.length - 1]
  return (
    <div className="wrap page">
      <h1>Dicas práticas</h1>
      <p className="actions"><Link className="btn" to="/chegar">Do aeroporto a casa</Link></p>
      <div className="tips">
        {tips.slice(0, -1).map(t => <section key={t.title}><h2>{t.title}</h2><Blocks blocks={t.blocks} /></section>)}
      </div>
      <section className="organise">
        <h2>Como organizar as visitas</h2>
        {organiseIntro.map(p => <p key={p} className="lead">{p}</p>)}
        <div className="areas">
          {areas.map(a => <section key={a.title}><h3>{a.title}</h3><Blocks blocks={a.blocks} /></section>)}
        </div>
        <p className="actions"><Link className="btn" to="/tres-dias">Ver os três itinerários</Link><Link className="btn btn-quiet" to="/mapa">Abrir o mapa</Link></p>
      </section>
      <section className="last-word"><h2>{last.title}</h2><Blocks blocks={last.blocks} /></section>
    </div>
  )
}

export function Credits() {
  useTitle('Créditos')
  const order = ['home', ...attractions.map(a => a.id), ...beyond.map(b => b.id), 'comida', 'tradicao', 'passeio', 'trails']
  return (
    <div className="wrap page credits">
      <h1>Créditos</h1>
      <p>Fotografias do Wikimedia Commons, usadas ao abrigo das licenças indicadas. Foram redimensionadas e comprimidas, e o enquadramento pode variar conforme a tela.</p>
      <p>Mapas: dados © <a href="https://www.openstreetmap.org/copyright">contribuidores do OpenStreetMap</a> (ODbL), apresentados com <a href="https://leafletjs.com">Leaflet</a>. Percursos a pé calculados com o <a href="https://routing.openstreetmap.de/about.html">OSRM da FOSSGIS</a>.</p>
      {order.map(id => {
        const list = photos.filter(p => p.place === id)
        return list.length > 0 && (
          <section key={id}>
            <h2>{id === 'home' ? 'Capa' : id === 'comida' ? 'Comida' : id === 'tradicao' ? 'Tradições' : id === 'passeio' ? 'Passeios de um dia' : id === 'trails' ? 'Trilhas' : findPlace(id)?.name}</h2>
            <ul>{list.map(p => (
              <li key={p.id}><a href={p.source} target="_blank" rel="noreferrer">{p.title}</a>, de {p.author}. {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a> : p.license}</li>
            ))}</ul>
          </section>
        )
      })}
    </div>
  )
}

export function NotFound() {
  useTitle('Página não encontrada')
  return (
    <div className="wrap page empty">
      <h1>Esta rua não está no guia</h1>
      <p>A página que você procura não existe ou mudou de lugar.</p>
      <p className="actions"><Link className="btn" to="/lugares">Ver os 22 lugares</Link><Link className="btn btn-quiet" to="/mapa">Abrir o mapa</Link></p>
    </div>
  )
}
