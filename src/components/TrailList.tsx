import { Link } from 'react-router-dom'
import { Credit, Icon } from './ui'
import { trails, trailsOf } from '../data/trails'
import { asset, photoById, placeUrl } from '../lib'
import './trails.css'

const tipos = { linear: 'Linear (só ida)', circular: 'Circular', 'ida-e-volta': 'Ida e volta' }
const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const missing = <span className="trail-missing">não informado</span>

/** Seção "Trilhas" da ficha. Não aparece se a ficha não tiver trilhas. */
export function TrailList({ place }: { place: string }) {
  const list = trailsOf(place)
  if (!list.length) return null
  return (
    <section className="wrap trails" aria-labelledby="h-trilhas">
      <h2 id="h-trilhas">Trilhas</h2>
      <p className="fine">Dados consultados nas fontes em dezembro de 2026. O que a fonte não informa aparece como não informado. Confirme o estado dos caminhos e a previsão do tempo antes de sair.</p>
      <ul className="trail-list">
        {list.map(t => {
          const photo = t.photo ? photoById(t.photo) : undefined
          const facts = [
            ['Distância', t.distanciaKm === null ? null : `${nf.format(t.distanciaKm)} km`],
            ['Duração', t.duracao],
            ['Desnível (subida)', t.desnivelM === null ? null : `${nf.format(t.desnivelM)} m`],
            ['Dificuldade', t.dificuldade],
            ['Tipo', tipos[t.tipo]],
          ] as const
          return (
            <li key={t.id} id={`trilha-${t.id}`} className="trail">
              {photo && (
                <figure>
                  <img src={asset(`${photo.file}.jpg`)} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
                  <figcaption>{photo.caption}. <Credit photo={photo} /></figcaption>
                </figure>
              )}
              <div className="trail-text">
                <h3>{t.nome}</h3>
                <dl className="trail-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? missing}</dd></div>)}</dl>
                <p className="trail-path"><strong>De:</strong> {t.de}<br /><strong>Até:</strong> {t.ate}</p>
                <p className="trail-summary">{t.resumo}</p>
                <p><strong>Sinalização:</strong> {t.sinalizacao ?? missing}</p>
                <p><strong>Quando ir e cuidados:</strong> {t.quando ?? missing}</p>
                <p><strong>Como chegar ao início:</strong> {t.comoChegar ?? missing}</p>
                <p className="actions"><a className="btn btn-quiet" href={t.infoUrl} target="_blank" rel="noreferrer">Onde se informar<Icon name="out" /></a></p>
                <p className="trail-sources">{t.sources.length > 1 ? 'Fontes' : 'Fonte'}: {t.sources.map((s, n) => <span key={s.url}>{n > 0 && '; '}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Ligações curtas para as trilhas citadas num roteiro ou passeio. */
export function TrailLinks({ ids }: { ids: string[] }) {
  const list = ids.flatMap(id => trails.filter(t => t.id === id))
  if (!list.length) return null
  return (
    <p className="trail-links">
      <strong>Detalhes da trilha:</strong> {list.map((t, n) => <span key={t.id}>{n > 0 && '; '}<Link to={`${placeUrl(t.place)}#trilha-${t.id}`}>{t.nome}</Link></span>)}
    </p>
  )
}
