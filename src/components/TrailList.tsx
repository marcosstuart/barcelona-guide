import { Link } from 'react-router-dom'
import type { Photo, Trail } from '../data/types'
import { placeUrl } from '../places'
import { Fontes } from './Molde'
import { Figure, Fold, FoldList } from './SeeList'
import { CarHint } from './Transport'
import { Icon } from './ui'

const tipos = { linear: 'Linear (só ida)', circular: 'Circular', 'ida-e-volta': 'Ida e volta' }
const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
const missing = <span className="trail-missing">não informado</span>
const km = (t: Trail) => (t.distanciaKm === null ? null : `${nf.format(t.distanciaKm)} km`)

/** Uma trilha, com a mesma mecânica das atrações: fechada, o nome e uma linha de resumo; aberta, tudo. */
function TrailItem({ t, photo, id, link }: { t: Trail; photo?: Photo; id?: string; link?: boolean }) {
  const facts = [
    ['Distância', km(t)],
    ['Duração', t.duracao],
    ['Desnível (subida)', t.desnivelM === null ? null : `${nf.format(t.desnivelM)} m`],
    ['Dificuldade', t.dificuldade],
    ['Tipo', tipos[t.tipo]],
  ] as const
  const short = [km(t), t.duracao, t.dificuldade && `dificuldade ${t.dificuldade}`].filter(Boolean).join(' · ')
  return (
    <Fold id={id} photo={photo} more={photo ? 'Ver foto e detalhes' : 'Ver detalhes'} line={<><strong>{t.nome}</strong>{short || tipos[t.tipo]}</>}>
      {photo && <Figure photo={photo} sizes="(min-width: 900px) 56rem, 100vw" />}
      <dl className="trail-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v ?? missing}</dd></div>)}</dl>
      <p><strong>De:</strong> {t.de}<br /><strong>Até:</strong> {t.ate}</p>
      <p>{t.resumo}</p>
      <p><strong>Sinalização:</strong> {t.sinalizacao ?? missing}</p>
      <p><strong>Quando ir e cuidados:</strong> {t.quando ?? missing}</p>
      <CarHint place={t.place} />
      <p><strong>Como chegar ao início:</strong> {t.comoChegar ?? missing}</p>
      <p className="actions">
        <a className="btn btn-quiet" href={t.infoUrl} target="_blank" rel="noreferrer">Onde se informar<Icon name="out" /></a>
        {link && <Link className="btn btn-quiet" to={`${placeUrl(t.place)}#trilha-${t.id}`}>Ver na página do lugar</Link>}
      </p>
      <Fontes list={t.sources} />
    </Fold>
  )
}

type Props = { trails: Trail[]; photos: Photo[] }
/** Duração em minutos, para ordenar; sem duração, vai para o fim. */
const mins = (t: Trail) => { const m = t.duracao?.match(/(?:(\d+)\s*h)?\s*(\d+)?/); const v = m ? +(m[1] ?? 0) * 60 + +(m[2] ?? 0) : 0; return v || 9999 }
const photoOf = (photos: Photo[], t: Trail) => photos.find(p => p.id === t.photo)

/** Conteúdo da seção "Trilhas" das fichas. */
export const TrailList = ({ trails, photos }: Props) => (
  <>
    <p className="md-sub">Da mais curta à mais longa. O que a fonte não informa aparece como não informado. Confirme o estado dos caminhos e a previsão do tempo antes de sair.</p>
    <FoldList count={trails.length}>{[...trails].sort((a, b) => mins(a) - mins(b)).map(t => <TrailItem key={t.id} t={t} photo={photoOf(photos, t)} id={`trilha-${t.id}`} />)}</FoldList>
    <p className="fine">Dados consultados nas fontes em dezembro de 2026.</p>
  </>
)

/** Trilhas citadas num passo da programação de um passeio ou roteiro. */
export const StepTrails = ({ trails, photos }: Props) => trails.length > 0 && (
  <div className="step-trails">
    <p>{trails.length > 1 ? 'Trilhas desta parada' : 'Trilha desta parada'}</p>
    <ul className="see-list">{trails.map(t => <TrailItem key={t.id} t={t} photo={photoOf(photos, t)} link />)}</ul>
  </div>
)
