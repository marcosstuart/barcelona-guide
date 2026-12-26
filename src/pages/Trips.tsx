import { Suspense, lazy, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { Line, Pin } from '../components/MapView'
import { Block8, Icon, Picture, ShareButton } from '../components/ui'
import { itineraries } from '../data/itineraries'
import { dayTrips } from '../data/day-trips'
import { tripPlans, type DayPlan } from '../data/trip-plans'
import linesJson from '../data/trips-lines.json'
import { kinds, lengthOf, lengths, nightsOf, seasons, trips, zones, type KindId, type SeasonId, type Trip } from '../data/trips'
import { tasteAt } from '../food'
import { findPlace, heroOf, photoById, placeUrl, useTitle } from '../lib'
import { verifiedOf } from '../region'
import { Plan, Transit, roadText, transitIds } from './DayTrips'
import { NotFound } from './Extras'
import { Taste } from './Food'

const MapView = lazy(() => import('../components/MapView'))
const roads = linesJson as unknown as Record<string, { m: number; min: number; line: [number, number][] }>
const coverOf = (t: Trip) => heroOf(t.cover) ?? photoById(t.cover)
const stopsOf = (t: Trip) => t.days.flatMap(d => [...d.stops, ...(d.spots ?? []).flatMap(s => (s.place ? [s.place] : []))])
export const tripsWith = (id: string) => trips.filter(t => stopsOf(t).includes(id))
const seasonText = (t: Trip) => (t.seasons.length ? t.seasons.map(s => seasons[s]).join(', ') : 'Todo o ano')
const nightText = (t: Trip) => { const n = nightsOf(t).reduce((s, x) => s + x.nights, 0); return n ? `${n} ${n === 1 ? 'noite fora' : 'noites fora'}` : 'Dormindo sempre em casa' }
const carText = { não: 'Sem carro', recomendado: 'Carro recomendado', sim: 'Carro quase indispensável' }

function TripRow({ t }: { t: Trip }) {
  return (
    <li className="row">
      <Picture photo={coverOf(t)} sizes="(min-width: 900px) 220px, 34vw" />
      <div>
        <h3><Link to={`/roteiros/${t.id}`}>{t.title}</Link></h3>
        <p className="row-text">{t.summary}</p>
        <p className="row-facts"><span>{seasonText(t)}</span><span>{carText[t.car]}</span><span>{nightText(t)}</span></p>
      </div>
    </li>
  )
}

export default function Trips() {
  useTitle('Roteiros')
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams(p => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true, preventScrollReset: true })
  const [size, when, kind] = [get('dias'), get('epoca') as SeasonId | '', get('tema') as KindId | '']
  const noCar = params.has('semcarro')
  const list = trips.filter(t =>
    (!size || lengthOf(t).id === size) && (!when || !t.seasons.length || t.seasons.includes(when)) &&
    (!kind || t.kinds.includes(kind)) && (!noCar || t.car === 'não'))
  const classic = (!kind || kind === 'cidade' || kind === 'cultura') && (!size || size === '3-dias')
  const total = list.length + (classic ? 1 : 0)
  return (
    <div className="wrap page">
      <h1>Roteiros</h1>
      <p className="lead">De um fim de semana a uma semana inteira. A base é aqui em casa, em Barcelona; quando compensa dormir fora, dizemos em que zona.</p>
      <div className="filters">
        <label className="select"><span className="sr">Duração</span>
          <select value={size} onChange={e => set('dias', e.target.value)}><option value="">Qualquer duração</option>{lengths.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
        <label className="select"><span className="sr">Época do ano</span>
          <select value={when} onChange={e => set('epoca', e.target.value)}><option value="">Qualquer época</option>{Object.entries(seasons).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="select"><span className="sr">Tema</span>
          <select value={kind} onChange={e => set('tema', e.target.value)}><option value="">Todos os temas</option>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button type="button" className="chip" aria-pressed={noCar} onClick={() => set('semcarro', noCar ? '' : '1')}>Sem carro</button>
      </div>
      <p className="count" aria-live="polite">{total} {total === 1 ? 'roteiro' : 'roteiros'}</p>
      {lengths.map(l => {
        const group = list.filter(t => lengthOf(t).id === l.id)
        const showClassic = l.id === '3-dias' && classic
        return (group.length > 0 || showClassic) && (
          <section key={l.id} className="trip-group">
            <h2>{l.title}</h2>
            <ul className="rows">
              {showClassic && (
                <li className="row">
                  <Picture photo={photoById(itineraries[0].photoId)} sizes="(min-width: 900px) 220px, 34vw" />
                  <div>
                    <h3><Link to="/tres-dias">Barcelona em três dias, passo a passo</Link></h3>
                    <p className="row-text">Centro histórico, Gaudí e Montjuïc, com cada parada no mapa, tempos e pausas.</p>
                    <p className="row-facts"><span>Todo o ano</span><span>Sem carro</span><span>Dormindo sempre em casa</span></p>
                  </div>
                </li>
              )}
              {group.map(t => <TripRow key={t.id} t={t} />)}
            </ul>
          </section>
        )
      })}
      {!total && <div className="empty"><p>Nenhum roteiro corresponde a estes filtros.</p><button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>Limpar filtros</button></div>}
      <p className="advice">Só tem um dia? Veja os <Link to="/passeios">passeios de um dia</Link>, com programação hora a hora.</p>
    </div>
  )
}

export function TripPage() {
  const { id = '' } = useParams()
  const t = trips.find(x => x.id === id)
  const [picked, setPicked] = useState<string | null>(null)
  useTitle(t?.title)
  if (!t) return <NotFound />
  const nights = nightsOf(t)
  const pins: Pin[] = []
  t.days.forEach((d, i) => {
    const all = [...d.stops.map(s => findPlace(s)!), ...(d.spots ?? []).map(s => ({ ...s, id: s.name }))]
    all.forEach(p => { if (!pins.some(x => x.key === p.id)) pins.push({ key: p.id, name: p.name.split(' — ')[0], label: String(i + 1), lat: p.lat, lng: p.lng }) })
  })
  const lines: Line[] = t.days.flatMap((_, i) => { const r = roads[`${t.id}-${i + 1}`]; return r ? [{ points: r.line }] : [] })
  const away = [...new Set(stopsOf(t))].filter(s => verifiedOf(s)?.transport)
  const inTown = pins.every(p => p.lat > 41.33 && p.lat < 41.46 && p.lng > 2.08 && p.lng < 2.24)
  const more = trips.filter(x => x.id !== t.id && x.kinds.some(k => t.kinds.includes(k))).sort((a, b) => Math.abs(a.days.length - t.days.length) - Math.abs(b.days.length - t.days.length)).slice(0, 4)
  return (
    <div className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Localização no guia"><Link to="/roteiros">Roteiros</Link><span aria-hidden="true">/</span><Link to={`/roteiros?dias=${lengthOf(t).id}`}>{lengthOf(t).title}</Link></nav>
        <header className="day-head">
          <div><h1>{t.title}</h1><p className="day-theme">{t.summary}</p></div>
          <dl className="glance route-glance">
            <div><dt>Duração</dt><dd>{t.days.length} dias</dd></div>
            <div><dt>Transporte</dt><dd>{carText[t.car]}</dd></div>
            <div className="glance-wide"><dt>Quando ir</dt><dd>{t.when}</dd></div>
            <div className="glance-wide"><dt>Onde dormir</dt><dd>{nights.length ? nights.map(n => `${zones[n.zone].name} (${n.nights} ${n.nights === 1 ? 'noite' : 'noites'})`).join('; ') : 'Em casa, em Barcelona, todas as noites'}</dd></div>
            <div className="glance-wide" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}><ShareButton title={t.title} /><Link className="save-btn" style={{ textDecoration: 'none' }} to={`/minha-viagem?roteiro=${t.id}`}>Adaptar em Minha viagem</Link></div>
          </dl>
        </header>
      </div>
      <div className="wrap day-grid">
        <div className="day-map">
          <Suspense fallback={null}><MapView key={t.id} label={`Mapa do roteiro: ${t.title}`} pins={pins} lines={lines} selected={picked} onSelect={setPicked} fitZoom={inTown ? 15 : 11} focusZoom={inTown ? 15 : 11} labelZoom={inTown ? 14 : 9} /></Suspense>
          <p className="legend">O número indica o dia.{lines.length > 0 && <> <span className="lg-walk">De carro</span></>}</p>
        </div>
        <ol className="trip-days">
          {t.days.map((d, i) => {
            const road = roads[`${t.id}-${i + 1}`]
            const last = i === t.days.length - 1
            const entry = tripPlans[t.id][i]
            const trip = typeof entry === 'string' ? dayTrips.find(x => x.id === entry)! : undefined
            const plan = trip?.plan ?? (entry as DayPlan)
            return (
              <li key={d.title}>
                <h2><Block8>{i + 1}</Block8>{d.title}</h2>
                <p>{d.text}</p>
                <Plan plan={plan} from={i > 0 && t.days[i - 1].sleep ? `De ${zones[t.days[i - 1].sleep!].name.split(',')[0]}, onde você dormiu.` : 'De casa.'} to={d.sleep ? `Você dorme em ${zones[d.sleep].name.split(',')[0]}.` : 'De volta a casa.'} />
                {trip && <p className="trip-meta"><strong>Se chover:</strong> {trip.rain} <Link to={`/passeios/${trip.id}`}>Transporte, preços e mapa deste passeio</Link></p>}
                {(d.stops.length > 0 || d.spots) && (
                  <ul className="trip-stops">
                    {d.stops.map(s => <li key={s}><Link to={placeUrl(s)}><Picture photo={heroOf(s)} sizes="160px" /><span>{findPlace(s)!.name.split(' — ')[0]}</span></Link></li>)}
                    {d.spots?.map(s => <li key={s.name} className="trip-spot"><a href={`https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`} target="_blank" rel="noreferrer"><Icon name="map" /><span>{s.name}</span></a></li>)}
                  </ul>
                )}
                <p className="trip-meta"><strong>Como circular:</strong> {d.move}{road && ` Neste dia são ${roadText(`${t.id}-${i + 1}`)}.`}</p>
                {road && road.min >= 150 && <p className="pending"><strong>Muita estrada.</strong> Saia cedo, reveze o volante e corte uma parada se o dia atrasar.</p>}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="wrap trip-plan">
        {nights.length > 0 && <section><h2>Onde ficar</h2>{nights.map(n => <div key={n.zone}><h3>{zones[n.zone].name}</h3><p>{zones[n.zone].why}</p></div>)}</section>}
        <section><h2>Reservar antes</h2><ul>{t.book.map(b => <li key={b}>{b}</li>)}</ul></section>
        {t.care && <section><h2>Atenção</h2><p>{t.care}</p></section>}
      </div>

      {away.length > 0 && (
        <section className="wrap verified">
          <h2>Como chegar</h2>
          <p className="fine">Transporte público a partir de Barcelona, consultado em fontes oficiais em dezembro de 2026. Confirme os horários antes de ir.</p>
          <dl>{away.map(s => { const f = verifiedOf(s)!.transport!; return <div key={s}><dt><Link to={placeUrl(s)}>{findPlace(s)!.name.split(' — ')[0]}</Link></dt><dd>{f.text} <a href={f.source} target="_blank" rel="noreferrer">Fonte</a><Transit ids={transitIds(s)} /></dd></div> })}</dl>
        </section>
      )}

      <Taste {...tasteAt(stopsOf(t), t.seasons)} title="O que provar" />

      <section className="wrap trip-group"><h2>Outros roteiros</h2><ul className="rows">{more.map(x => <TripRow key={x.id} t={x} />)}</ul></section>
      <div className="wrap"><p className="fine">Os horários são sugestões de ritmo, não horários de abertura. Distâncias e tempos de estrada são estimativas do OpenStreetMap, a partir do centro de Barcelona, sem trânsito.</p></div>
    </div>
  )
}
