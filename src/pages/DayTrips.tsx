import { Suspense, lazy } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { TransitSteps } from '../components/TransitSteps'
import type { TransitOption } from '../data/types'
import type { Line, Pin } from '../components/MapView'
import { Block8, Credit, Icon, Picture, ShareButton } from '../components/ui'
import { access, dayTrips, overnight, type Access, type DayTrip } from '../data/day-trips'
import transportJson from '../data/practical/transport.json'
import linesJson from '../data/trips-lines.json'
import type { DayPlan } from '../data/trip-plans'
import { seasons, trips, type SeasonId } from '../data/trips'
import { TrailLinks } from '../components/TrailList'
import { trailsInStep } from '../data/trails'
import { tasteAt } from '../food'
import { findPlace, heroOf, photoById, placeUrl, useTitle } from '../lib'
import { verifiedOf } from '../region'
import { NotFound } from './Extras'
import { Taste } from './Food'

const MapView = lazy(() => import('../components/MapView'))
const roads = linesJson as unknown as Record<string, { m: number; min: number; line: [number, number][] }>

/** validity: período em que o horário vale, como a fonte o dá. timetable: data do horário publicado. validUntil: fim da validade.
 *  unclearDate: data guardada sem se saber se é a do horário ou a da consulta; não é data de verificação. */
type Info = string | { text: string; source?: string; validity?: string; timetable?: string; validUntil?: string; unclearDate?: string }
type Transport = { mode?: Info; from?: Info; duration?: Info; changes?: Info; frequency?: Info; lastReturn?: Info; price?: Info; local?: Info; parking?: Info; visit?: Info; pending?: string[]; options?: TransitOption[] }
const transport = transportJson as unknown as Record<string, Transport>
const rows: [keyof Transport, string][] = [['mode', 'Transporte'], ['from', 'Partida'], ['duration', 'Duração'], ['changes', 'Baldeações'], ['frequency', 'Frequência'], ['lastReturn', 'Última volta'], ['price', 'Passagem'], ['local', 'No local'], ['parking', 'Estacionamento'], ['visit', 'Entradas e horários']]

export const roadTime = (min: number) => { const r = Math.round(min / 5) * 5, h = Math.floor(r / 60), m = r % 60; return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ') }
export const roadText = (key: string) => { const r = roads[key]; return r && `cerca de ${Math.round(r.m / 1000)} km e ${roadTime(r.min)} ao volante, sem trânsito nem paradas` }

/** Só as instruções de saída, linha e descida de um ou mais destinos. */
export const Transit = ({ ids }: { ids: string[] }) => <>{ids.map(id => <TransitSteps key={id} options={transport[id]?.options} />)}</>
/** Chaves de transport.json para as fichas cujo id não é o mesmo. */
export const transitIds = (id: string) => ({
  'la-molina-masella': ['la-molina'], 'vallter-port-del-comte': ['vallter', 'port-del-comte'], 'cap-de-creus-aiguamolls': ['cap-de-creus', 'aiguamolls'], mosteiros: ['poblet', 'santes-creus'], 'peratallada-pals': ['peratallada', 'pals'],
  'costa-brava': ['tossa-de-mar', 'palamos', 'begur', 'l-escala'], 'la-patum': ['berga'], 'santa-tecla': ['tarragona'], 'carnaval-sitges': ['sitges'],
} as Record<string, string[]>)[id] ?? [id]
/** Factos de transporte com fonte; o que falta aparece como "por confirmar". */
export function TransportInfo({ id }: { id: string }) {
  const t = transport[id]
  if (!t) return null
  return (
    <>
      <TransitSteps options={t.options} />
      <dl>{rows.map(([k, label]) => {
        const f = t[k] as Info | undefined
        if (!f || (k === 'from' && t.options?.length)) return null
        const o = typeof f === 'string' ? { text: f, source: undefined, validity: undefined } : f
        return <div key={k}><dt>{label}</dt><dd>{o.text[0].toUpperCase() + o.text.slice(1)}{o.validity && ` (${o.validity})`} {o.source && <a href={o.source} target="_blank" rel="noreferrer">Fonte</a>}</dd></div>
      })}</dl>
      {!!t.pending?.length && <p className="pending"><strong>Por confirmar:</strong> {t.pending.map(p => p.replace(/[.\s]+$/, '')).join('; ')}.</p>}
    </>
  )
}

const pace = { leve: 'Dia leve', normal: 'Ritmo normal', exigente: 'Dia exigente' }
/** Todo dia abre com o ponto de partida e fecha com o lugar onde termina, sempre com as mesmas palavras. */
export function Plan({ plan, from = 'De casa.', to = 'De volta a casa.' }: { plan: DayPlan; from?: string; to?: string }) {
  return (
    <>
      <p className="plan-pace">{pace[plan.pace]}</p>
      <ol className="plan">
        <li className="plan-edge"><span className="plan-at">Partida</span><p>{from}</p></li>
        {plan.steps.map(s => <li key={s.at + s.what}><span className="plan-at">{s.at}</span><p>{s.what}{s.stay && <span className="plan-stay">{s.stay}</span>}</p><TrailLinks ids={trailsInStep(s.what)} /></li>)}
        <li className="plan-edge"><span className="plan-at">Fim do dia</span><p>{to}</p></li>
      </ol>
      {plan.alt && <p className="trip-meta"><strong>Se for preciso mudar:</strong> {plan.alt}</p>}
    </>
  )
}

const coverOf = (t: DayTrip) => heroOf(t.cover) ?? photoById(t.cover)
const seasonText = (t: DayTrip) => (t.seasons.length ? t.seasons.map(s => seasons[s]).join(', ') : 'Todo o ano')
const totals = { 'meio dia': 'Meio dia', 'dia inteiro': 'Dia inteiro', 'dia longo': 'Dia longo' }

export default function DayTrips() {
  useTitle('Passeios de um dia')
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams(p => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true, preventScrollReset: true })
  const level = Number(get('acesso')), when = get('epoca') as SeasonId | '', size = get('duracao')
  const list = dayTrips.filter(t => (!level || t.access <= level) && (!when || !t.seasons.length || t.seasons.includes(when)) && (!size || t.total === size))
  return (
    <div className="wrap page">
      <h1>Passeios de um dia</h1>
      <p className="lead">Você sai de manhã e volta para dormir em casa. Cada passeio traz uma programação com horários sugeridos, transporte, almoço e o que fazer se chover.</p>
      <div className="filters">
        <label className="select"><span className="sr">Como ir</span>
          <select value={get('acesso')} onChange={e => set('acesso', e.target.value)}><option value="">Com ou sem carro</option><option value="1">Só os práticos sem carro</option><option value="2">Todos os possíveis sem carro</option></select></label>
        <label className="select"><span className="sr">Duração</span>
          <select value={size} onChange={e => set('duracao', e.target.value)}><option value="">Qualquer duração</option>{Object.entries(totals).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="select"><span className="sr">Época do ano</span>
          <select value={when} onChange={e => set('epoca', e.target.value)}><option value="">Qualquer época</option>{Object.entries(seasons).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      <p className="count" aria-live="polite">{list.length} {list.length === 1 ? 'passeio' : 'passeios'}</p>
      <ul className="rows">
        {list.map(t => (
          <li key={t.id} className="row">
            <Picture photo={coverOf(t)} sizes="(min-width: 900px) 220px, 34vw" />
            <div>
              <h2 className="row-title"><Link to={`/passeios/${t.id}`}>{t.title}</Link></h2>
              <p className="row-text">{t.summary}</p>
              <p className="row-facts"><span>{totals[t.total]}</span><span>{access[t.access]}</span><span>{seasonText(t)}</span></p>
            </div>
          </li>
        ))}
      </ul>
      {!list.length && <div className="empty"><p>Nenhum passeio corresponde a estes filtros.</p><button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>Limpar filtros</button></div>}

      <section className="trip-group overnight" aria-labelledby="h-noite">
        <h2 id="h-noite">Melhor com uma noite fora</h2>
        <p>Dá para ir e voltar no mesmo dia, mas não compensa. Estes lugares pedem um dos roteiros mais longos.</p>
        <dl>{overnight.map(o => (
          <div key={o.name}><dt><Link to={placeUrl(o.place)}>{o.name}</Link></dt>
            <dd>{o.why} {o.trips.map((id, i) => { const t = trips.find(x => x.id === id)!; return <span key={id}>{i ? ' ou ' : 'Roteiro: '}<Link to={`/roteiros/${id}`}>{t.title}</Link></span> })}.</dd></div>
        ))}</dl>
      </section>
      <section className="levels" aria-labelledby="h-niveis">
        <h2 id="h-niveis">Com ou sem carro?</h2>
        <p>Em todo o guia usamos os mesmos quatro níveis:</p>
        <ol>{([1, 2, 3, 4] as Access[]).map(n => <li key={n}>{access[n]}</li>)}</ol>
      </section>
    </div>
  )
}

export function DayTripPage() {
  const { id = '' } = useParams()
  const t = dayTrips.find(x => x.id === id)
  useTitle(t?.title)
  if (!t) return <NotFound />
  const pins: Pin[] = t.stops.map((s, i) => ({ key: s.name, name: s.name, label: String(i + 1), lat: s.lat, lng: s.lng }))
  const road = roads[`dia-${t.id}`]
  const lines: Line[] = road && t.access >= 3 ? [{ points: road.line }] : []
  const place = t.place ? findPlace(t.place) : undefined
  const checked = t.place ? verifiedOf(t.place) : undefined
  const facts = checked ? ([['Entradas', checked.price], ['Horários', checked.hours], ['Reservas', checked.booking]] as const).filter(([, f]) => f) : []
  const infos = (t.info ?? [t.place === 'la-molina-masella' ? 'la-molina' : t.id]).filter(k => transport[k])
  const i = dayTrips.indexOf(t), next = dayTrips[(i + 1) % dayTrips.length]
  return (
    <div className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Localização no guia"><Link to="/passeios">Passeios de um dia</Link></nav>
        <header className="day-head">
          <div><h1>{t.title}</h1><p className="day-theme">{t.summary}</p></div>
          <dl className="glance route-glance">
            <div><dt>Duração, com viagem</dt><dd>{totals[t.total]}</dd></div>
            <div><dt>Tempo no destino</dt><dd>{t.there}</dd></div>
            <div><dt>Como ir</dt><dd>{access[t.access]}</dd></div>
            <div><dt>Época</dt><dd>{seasonText(t)}</dd></div>
            {road && <div className="glance-wide"><dt>De carro, ida e volta</dt><dd>{roadText(`dia-${t.id}`)!.replace(/^c/, 'C')}{t.stops.some(s => s.rail) && ', até Ribes de Freser'}</dd></div>}
            <div className="glance-wide" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}><ShareButton title={t.title} /><Link className="save-btn" style={{ textDecoration: 'none' }} to={`/minha-viagem?roteiro=${t.id}`}>Adaptar em Minha viagem</Link></div>
          </dl>
        </header>
      </div>
      <div className="wrap day-grid">
        <div className="day-map">
          <Suspense fallback={null}><MapView key={t.id} label={`Mapa do passeio: ${t.title}`} pins={pins} lines={lines} fitZoom={pins.length > 1 ? 14 : 13} labelZoom={9} /></Suspense>
          <ul className="map-links">{t.stops.map((s, n) => <li key={s.name}><Block8>{n + 1}</Block8><a href={`https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`} target="_blank" rel="noreferrer">{s.name}</a></li>)}</ul>
        </div>
        <div>
          <h2>O dia, hora a hora</h2>
          <Plan plan={t.plan} />
          {road && t.access >= 3 && road.min >= 240 && <p className="pending"><strong>Muita estrada.</strong> São mais de quatro horas ao volante em um dia. Se puder, durma uma noite fora.</p>}
          <p className="fine">Horários sugeridos para dar ritmo ao dia. Não são horários de transporte nem de abertura.</p>
          {t.cover.startsWith('passeio-') && <figure className="trip-photo"><Picture photo={coverOf(t)} sizes="(min-width: 900px) 50vw, 100vw" /><Credit photo={photoById(t.cover)!} /></figure>}
          {place && <p className="actions"><Link className="btn" to={placeUrl(place.id)}>Ler sobre {place.name.split(' — ')[0]}</Link></p>}
        </div>
      </div>
      <div className="wrap trip-plan">
        <section><h2>Reservar antes</h2><p>{t.book}</p></section>
        <section><h2>Se chover</h2><p>{t.rain}</p></section>
        <section><h2>Com crianças</h2><p>{t.kids}</p></section>
        {t.care && <section><h2>Atenção</h2><p>{t.care}</p></section>}
      </div>
      <section className="wrap verified">
        <h2>Transporte e preços</h2>
        <p className="fine">Consultado em dezembro de 2026. Horários e preços mudam: confirme na véspera, principalmente a última volta.</p>
        {infos.map(k => <div key={k}>{infos.length > 1 && <h3>{names[k] ?? k}</h3>}<TransportInfo id={k} /></div>)}
        {facts.length > 0 && <><h3>Visitas</h3><dl>{facts.map(([label, f]) => <div key={label}><dt>{label}</dt><dd>{f!.text} <a href={f!.source} target="_blank" rel="noreferrer">Fonte</a></dd></div>)}</dl></>}
        {!infos.length && !facts.length && <p className="pending">Por confirmar.</p>}
      </section>
      {t.place && <Taste {...tasteAt([t.place], t.seasons)} title="O que provar" />}
      <nav className="wrap pager" aria-label="Outros passeios">
        <Link to="/passeios"><Icon name="back" /><span><small>Todos</small>Passeios de um dia</span></Link>
        <Link to={`/passeios/${next.id}`}><span><small>Próximo</small>{next.title}</span><Icon name="arrow" /></Link>
      </nav>
    </div>
  )
}
const names: Record<string, string> = { montblanc: 'Montblanc', poblet: 'Poblet', 'santes-creus': 'Santes Creus', valls: 'Valls', besalu: 'Besalú', garrotxa: 'Garrotxa', peratallada: 'Peratallada', pals: 'Pals' }
