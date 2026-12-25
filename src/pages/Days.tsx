import { Suspense, lazy, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Pin, Line } from '../components/MapView'
import { Block8, Icon, Picture } from '../components/ui'
import { itineraries, type Itinerary, type Stop } from '../data/itineraries'
import routes from '../data/routes.json'
import { formatDistance, photoById, placeUrl, useTitle } from '../lib'
import { NotFound } from './Extras'

const MapView = lazy(() => import('../components/MapView'))
const walks = routes as unknown as Record<string, { m: number; line: [number, number][] }>

const kinds = { principal: '', opcional: 'Opcional', alternativa: 'Alternativa' }
const visits = { exterior: 'Por fora, sem ingresso', interior: 'Visita paga', ambos: 'Por fora ou com ingresso' }

function labels(stops: Stop[]) {
  let n = 0, alt = 0
  return stops.map(s => (s.kind === 'principal' ? String(++n) : s.kind === 'alternativa' ? 'AB'[alt++] : '+'))
}

function lines(d: Itinerary): Line[] {
  const lastMain = d.stops.findLast(s => s.kind === 'principal')!
  return d.stops.slice(1).map((s, k) => {
    const walk = walks[`${d.day}-${k + 1}`]
    if (walk) return { points: walk.line }
    // As alternativas finais partem todas da última paragem principal.
    const from = s.kind === 'principal' ? d.stops[k] : lastMain
    return { points: [[from.lat, from.lng], [s.lat, s.lng]], dashed: true }
  })
}

export default function Days() {
  const { day = '1' } = useParams()
  const d = itineraries.find(x => String(x.day) === day)
  const [picked, setPicked] = useState<string | null>(null)
  useTitle(d ? `Dia ${d.day}: ${d.title}` : undefined)
  if (!d) return <NotFound />

  const tags = labels(d.stops)
  const pins: Pin[] = d.stops.map((s, i) => ({ key: `${d.day}-${i}`, name: s.name, label: tags[i], lat: s.lat, lng: s.lng, tone: s.kind === 'principal' ? 'main' : 'option' }))
  const walked = d.stops.reduce((sum, s, i) => sum + (s.kind === 'principal' || d.stops[i + 1]?.kind === 'principal' ? walks[`${d.day}-${i}`]?.m ?? 0 : 0), 0)

  const pick = (key: string) => {
    setPicked(key)
    document.getElementById(`stop-${key}`)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <div className="page">
      <div className="wrap">
        <p className="days-title">Barcelona em três dias</p>
        <nav className="day-tabs" aria-label="Escolher o dia">
          {itineraries.map(x => (
            <Link key={x.day} to={`/tres-dias/${x.day}`} aria-current={x.day === d.day ? 'page' : undefined} onClick={() => setPicked(null)}>
              <Block8>{x.day}</Block8><span>{x.title}</span>
            </Link>
          ))}
        </nav>
        <header className="day-head">
          <div>
            <h1>{d.title}</h1>
            <p className="day-theme">{d.theme}</p>
          </div>
          <div>
            <p className="lead">{d.description}</p>
            <dl>
              <div><dt>Duração estimada</dt><dd>{d.duration}</dd></div>
              <div><dt>A pé, entre paradas</dt><dd>Cerca de {formatDistance(walked)}</dd></div>
            </dl>
          </div>
        </header>
        <p className="advice"><strong>Não é preciso ver tudo.</strong> {d.advice}</p>
      </div>

      <div className="wrap day-grid">
        <div className="day-map">
          <Suspense fallback={null}>
            <MapView key={d.day} label={`Mapa do dia ${d.day}`} pins={pins} lines={lines(d)} selected={picked} onSelect={pick} />
          </Suspense>
          <p className="legend"><span className="lg-walk">A pé</span><span className="lg-ride">Transporte, traçado aproximado</span><span className="lg-opt">Opcional</span></p>
        </div>

        <ol className="timeline">
          {d.stops.map((s, i) => {
            const key = `${d.day}-${i}`, walk = walks[key], prev = d.stops[i - 1]
            const firstExtra = s.kind !== 'principal' && d.stops.slice(i).every(x => x.kind !== 'principal')
              && (i === 0 || d.stops[i - 1].kind === 'principal')
            return (
              <li key={key} id={`stop-${key}`} className={`stop stop-${s.kind} ${picked === key ? 'stop-on' : ''}`}>
                {firstExtra && <h2 className="extra">{d.stops.length - i > 1 ? 'Para terminar o dia, escolha uma' : 'Se ainda houver energia'}</h2>}
                {s.leg && (
                  <p className="leg">
                    {s.leg.mode === 'pe' ? `A pé${walk ? `, cerca de ${formatDistance(walk.m)}` : ''}` : 'De transporte'}
                    {prev?.kind === 'opcional' && ` a partir de ${prev.name}`}
                    {s.leg.note && `. ${s.leg.note}`}
                  </p>
                )}
                <div className="stop-in">
                  <button type="button" className="stop-n" aria-label={`Mostrar ${s.name} no mapa`} onClick={() => setPicked(key)}><Block8>{tags[i]}</Block8></button>
                  <div className="stop-text">
                    {kinds[s.kind] && <span className="tag">{kinds[s.kind]}</span>}
                    <h3><Link to={placeUrl(s.placeId)}>{s.name}</Link></h3>
                    <p>{s.text}</p>
                    <p className="stop-meta"><span>{visits[s.visit]}</span><span>Estimativa: {s.time}</span></p>
                  </div>
                  <Picture photo={photoById(s.photoId)} sizes="(min-width: 600px) 200px, 34vw" />
                </div>
                {s.pause && <p className="pause"><Icon name="cup" /><span><strong>{s.pause.label}.</strong> {s.pause.text}</span></p>}
              </li>
            )
          })}
        </ol>
      </div>
      <div className="wrap"><p className="fine">Tempos de visita estimados. As distâncias a pé são calculadas sobre o mapa do OpenStreetMap; confirme transportes e horários no próprio dia.</p></div>
    </div>
  )
}
