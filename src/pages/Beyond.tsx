import { Suspense, lazy } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { Line, Pin } from '../components/MapView'
import { Block8, Credit, Icon, Picture, PlaceCard, Rich } from '../components/ui'
import { beyond, festivalsIntro, regionCategories, type BeyondPlace } from '../data/beyond'
import { accessOf } from '../data/access'
import { beyondRoutes } from '../data/beyond-routes'
import legsJson from '../data/beyond-routes-lines.json'
import { calendar } from '../data/calendar'
import { findPlace, formatDistance, heroOf, matches, useTitle } from '../lib'
import { carLabel, categoryOf, inCategory, isFestival, verifiedOf } from '../region'
import { Transit, transitIds } from './DayTrips'
import { NotFound } from './Extras'

const MapView = lazy(() => import('../components/MapView'))
const legs = legsJson as unknown as Record<string, { from: number; to: number; m: number; line: [number, number][] }[]>

const Crumbs = () => (
  <nav className="crumbs" aria-label="Localização no guia"><Link to="/catalunha">Além de Barcelona</Link></nav>
)

function Row({ p }: { p: BeyondPlace }) {
  const facts = isFestival(p)
    ? [p.glance.season]
    : [p.km && `${p.km} km de Barcelona`, p.glance.stay, carLabel(p), p.overnight && 'Pernoite recomendado']
  return (
    <li className="row">
      <Picture photo={heroOf(p.id)} sizes="(min-width: 900px) 220px, 34vw" />
      <div>
        <h3><Link to={`/catalunha/${p.id}`}>{p.name}</Link></h3>
        <p className="row-cat"><span className="dot" style={{ background: categoryOf(p).colour }} />{categoryOf(p).title}, {p.region}</p>
        <p className="row-text">{p.description[0]}</p>
        <p className="row-facts">{facts.filter(Boolean).map(f => <span key={String(f)}>{f}</span>)}</p>
      </div>
    </li>
  )
}

export default function Beyond() {
  useTitle('Além de Barcelona')
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams(p => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true, preventScrollReset: true })
  const [q, cat, stay] = [get('q'), get('categoria'), get('tempo')]
  const noCar = params.has('semcarro')
  const cover = heroOf('cadaques')
  const list = beyond.filter(b =>
    (!q || matches(b, q)) &&
    (!cat || b.categories.some(c => c === cat)) &&
    (!stay || b.stays?.some(s => s === stay)) &&
    (!noCar || accessOf[b.id] <= 2))

  return (
    <>
      <header className="away-head">
        <Picture photo={cover} sizes="100vw" eager />
        <div className="wrap away-title">
          <h1>Além de Barcelona</h1>
          <div>
            <p className="lead">A Catalunha para lá da cidade: vinte destinos, dez festas e tradições e nove rotas, da Costa Brava aos Pireneus.</p>
            <p className="actions">
              <Link className="btn" to="/catalunha/mapa"><Icon name="map" />Mapa da Catalunha</Link>
              <Link className="btn btn-quiet" to="/passeios">Passeios de um dia</Link>
              <Link className="btn btn-quiet" to="/catalunha/rotas">Nove rotas</Link>
              <Link className="btn btn-quiet" to="/catalunha/calendario"><Icon name="days" />Calendário de festas</Link>
            </p>
          </div>
          {cover && <Credit photo={cover} />}
        </div>
      </header>

      <section className="wrap" aria-labelledby="h-cat">
        <h2 id="h-cat">O que você está a fim de fazer?</h2>
        <ul className="tiles">
          {regionCategories.map(c => (
            <li key={c.id}>
              <Link to={`/catalunha/categoria/${c.id}`}>
                <Picture photo={heroOf(c.cover)} sizes="(min-width: 900px) 25vw, 50vw" />
                <span>{c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap finder" aria-labelledby="h-find">
        <h2 id="h-find">Encontrar um lugar</h2>
        <div className="filters">
          <label className="search"><Icon name="search" /><span className="sr">Procurar por nome ou zona</span>
            <input type="search" placeholder="Nome ou zona" value={q} onChange={e => set('q', e.target.value)} />
          </label>
          <label className="select"><span className="sr">Categoria</span>
            <select value={cat} onChange={e => set('categoria', e.target.value)}>
              <option value="">Todas as categorias</option>
              {regionCategories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label className="select"><span className="sr">Tempo disponível</span>
            <select value={stay} onChange={e => set('tempo', e.target.value)}>
              <option value="">Qualquer duração</option>
              <option value="meio-dia">Meio dia</option>
              <option value="dia">Dia inteiro</option>
              <option value="fim-de-semana">Fim de semana</option>
            </select>
          </label>
          <button type="button" className="chip" aria-pressed={noCar} onClick={() => set('semcarro', noCar ? '' : '1')}>Sem carro</button>
        </div>
        <p className="count" aria-live="polite">{list.length} {list.length === 1 ? 'resultado' : 'resultados'}</p>
        <ul className="rows">{list.map(p => <Row key={p.id} p={p} />)}</ul>
        {!list.length && (
          <div className="empty"><p>Nada corresponde a estes filtros.</p><button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>Limpar filtros</button></div>
        )}
      </section>
    </>
  )
}

export function BeyondCategory() {
  const { cat = '' } = useParams()
  const c = regionCategories.find(x => x.id === cat)
  useTitle(c?.title)
  if (!c) return <NotFound />
  const list = inCategory(c.id)
  // Primeiro os destinos cuja categoria principal é esta, depois as referências.
  const sorted = [...list.filter(b => b.categories[0] === c.id), ...list.filter(b => b.categories[0] !== c.id)]
  return (
    <div className="wrap page">
      <Crumbs />
      <h1>{c.title}</h1>
      {c.id === 'festas' && <div className="cat-intro">{festivalsIntro.map(p => <p key={p}>{p}</p>)}</div>}
      <p className="actions">
        <Link className="btn" to={`/catalunha/mapa?categoria=${c.id}`}><Icon name="map" />Ver no mapa</Link>
        {c.id === 'festas' && <Link className="btn btn-quiet" to="/catalunha/calendario"><Icon name="days" />Calendário anual</Link>}
        {c.id === 'festas' && <Link className="btn btn-quiet" to="/tradicoes">Entender as tradições</Link>}
      </p>
      <div className="cat"><div className="cards">{sorted.map(b => <PlaceCard key={b.id} place={b} kicker={isFestival(b) ? b.glance.season : b.glance.stay} />)}</div></div>
      <nav className="others" aria-label="Outras categorias">
        <h2>Outras categorias</h2>
        <p>{regionCategories.filter(x => x.id !== c.id).map(x => <Link key={x.id} to={`/catalunha/categoria/${x.id}`}>{x.title}</Link>)}</p>
      </nav>
    </div>
  )
}

export function Calendar() {
  useTitle('Calendário de festas')
  return (
    <div className="wrap page">
      <Crumbs />
      <h1>O ano em festas</h1>
      <p className="lead cal-lead">Datas habituais, de janeiro a dezembro. Algumas mudam todos os anos: confirme a programação oficial da edição atual antes de marcar viagem.</p>
      <nav className="months" aria-label="Meses">{calendar.map(m => m.entries.length
        ? <a key={m.month} href={`#${m.month.toLowerCase()}`}>{m.month.slice(0, 3)}</a>
        : <span key={m.month}>{m.month.slice(0, 3)}</span>)}</nav>
      <ol className="cal">
        {calendar.map(m => (
          <li key={m.month} id={m.month.toLowerCase()}>
            <h2>{m.month}</h2>
            {m.entries.length ? (
              <ul>{m.entries.map(e => (
                <li key={e.id} className="cal-entry">
                  <Picture photo={heroOf(e.id)} sizes="(min-width: 900px) 220px, 34vw" />
                  <div>
                    <h3><Link to={`/catalunha/${e.id}`}>{e.name}</Link></h3>
                    <p>{e.when}</p>
                    <a href={(findPlace(e.id) as BeyondPlace).links[0].url} target="_blank" rel="noreferrer">Confirmar no site oficial</a>
                  </div>
                </li>
              ))}</ul>
            ) : <p className="cal-none">Nenhuma das festas deste guia. Há festas locais pela Catalunha: consulte a programação de cada cidade.</p>}
          </li>
        ))}
      </ol>
      <p className="advice"><strong>Em qualquer época do ano:</strong> <Link to="/catalunha/tradicoes">castells, gegants, capgrossos e correfocs</Link> aparecem em muitas destas festas. Cada uma tem ficha própria em <Link to="/tradicoes">Tradições e cultura popular</Link>.</p>
    </div>
  )
}

export function RegionRoutes() {
  useTitle('Rotas na Catalunha')
  return (
    <div className="wrap page">
      <Crumbs />
      <h1>Nove rotas</h1>
      <p className="lead cal-lead">São propostas editoriais, não horários fechados. Confirme os transportes antes de sair.</p>
      <ol className="away-routes">
        {beyondRoutes.map(r => (
          <li key={r.n}>
            <Picture photo={heroOf(r.places[0])} sizes="(min-width: 900px) 33vw, 100vw" />
            <div>
              <h2><Block8>{r.n}</Block8><Link to={`/catalunha/rotas/${r.n}`}>{r.title}</Link></h2>
              <dl className="glance">
                <div><dt>Duração</dt><dd>{r.duration}</dd></div>
                <div><dt>Transporte</dt><dd>{r.transport}</dd></div>
              </dl>
              <Link className="more" to={`/catalunha/rotas/${r.n}`}>Ver a rota no mapa<Icon name="arrow" /></Link>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function RegionRoute() {
  const { n = '' } = useParams()
  const r = beyondRoutes.find(x => String(x.n) === n)
  useTitle(r?.title)
  if (!r) return <NotFound />
  let count = 0
  const pins: Pin[] = r.stops.map((s, i) => ({ key: String(i), name: s.name, label: s.note ? '+' : r.mode === 'escolha' ? '•' : String(++count), lat: s.lat, lng: s.lng, tone: s.note ? 'option' : 'main' }))
  const route = legs[r.n] ?? []
  const lines: Line[] = route.map(l => ({ points: l.line }))
  const total = route.reduce((s, l) => s + l.m, 0)
  const next = beyondRoutes[r.n % beyondRoutes.length]
  return (
    <div className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Localização no guia"><Link to="/catalunha">Além de Barcelona</Link><span aria-hidden="true">/</span><Link to="/catalunha/rotas">Rotas</Link></nav>
        <header className="day-head">
          <h1>{r.title}</h1>
          <dl className="glance route-glance">
            <div><dt>Duração indicativa</dt><dd>{r.duration}</dd></div>
            <div><dt>Transporte recomendado</dt><dd>{r.transport}</dd></div>
            <div><dt>Pernoite</dt><dd>{r.overnight}</dd></div>
            {total > 0 && <div><dt>{r.mode === 'pe' ? 'A pé, entre paradas' : 'De carro, entre paradas'}</dt><dd>Cerca de {formatDistance(total)}</dd></div>}
            <div className="glance-wide"><dt>Reservas</dt><dd>{r.booking}</dd></div>
          </dl>
        </header>
      </div>
      <div className="wrap day-grid">
        <div className="day-map">
          <Suspense fallback={null}><MapView key={r.n} label={`Mapa da rota: ${r.title}`} pins={pins} lines={lines} fitZoom={r.stops.length > 1 ? 15 : 12} labelZoom={r.mode === 'pe' ? 15 : 9} /></Suspense>
          <p className="legend">
            {total > 0 && <span className="lg-walk">{r.mode === 'pe' ? 'Percurso a pé' : 'Percurso de carro'}</span>}
            {r.stops.some(s => s.note) && <span className="lg-opt">Opcional ou alternativa</span>}
          </p>
        </div>
        <div>
          <h2>{r.mode === 'escolha' ? 'Como escolher' : 'Ordem recomendada'}</h2>
          <ol className="steps">{r.steps.map(s => <li key={s}>{s}</li>)}</ol>
          {r.profile && <p>{r.profile}</p>}
          <h2 className="route-sub">No mapa</h2>
          <ol className="route-stops">{r.stops.map((s, i) => (
            <li key={s.name} className={s.note ? 'is-option' : undefined}><Block8>{pins[i].label}</Block8><span>{s.name}{(s.day || s.note) && <small>{[s.day && `Dia ${s.day}`, s.note].filter(Boolean).join(', ')}</small>}</span></li>
          ))}</ol>
          <p className="fine">Proposta editorial, sem horários. Para uma programação com horários, veja os <Link to="/passeios">passeios de um dia</Link>. {total > 0 && 'As distâncias vêm do OpenStreetMap e não incluem a viagem a partir de Barcelona. '}Confirme transportes, estradas e horários de abertura na véspera.</p>
        </div>
      </div>
      <section className="wrap route-places">
        <h2>Destinos desta rota</h2>
        <div className="cards">{r.places.map(id => { const p = findPlace(id) as BeyondPlace; return <PlaceCard key={id} place={p} kicker={p.glance.stay} /> })}</div>
      </section>
      <nav className="wrap pager" aria-label="Outras rotas">
        <Link to="/catalunha/rotas"><Icon name="back" /><span><small>Todas</small>Nove rotas</span></Link>
        <Link to={`/catalunha/rotas/${next.n}`}><span><small>Próximo</small>{next.title}</span><Icon name="arrow" /></Link>
      </nav>
    </div>
  )
}

/** Informação confirmada em fontes oficiais e o que ficou por confirmar. */
export function VerifiedInfo({ id }: { id: string }) {
  const v = verifiedOf(id)
  if (!v) return null
  const rows = ([['Como ir a partir de Barcelona', v.transport], ['Época', v.season], ['Horários', v.hours], ['Preços', v.price], ['Reserva', v.booking]] as const).filter(([, f]) => f)
  if (!rows.length && !v.pending.length) return null
  return (
    <section className="wrap verified">
      <h2>Para planejar</h2>
      {rows.length > 0 && <p className="fine">Consultado em fontes oficiais em dezembro de 2026. Pode mudar: confirme antes de ir.</p>}
      <dl>{rows.map(([label, f]) => (
        <div key={label}><dt>{label}</dt><dd>{f!.text} <a href={f!.source} target="_blank" rel="noreferrer">Fonte</a>{f === v.transport && <Transit ids={transitIds(id)} />}</dd></div>
      ))}</dl>
      {v.pending.length > 0 && <p className="pending"><strong>Por confirmar:</strong> <Rich text={v.pending.join('; ').replace(/\((https?:[^)]+)\)/g, '([ver fonte]($1))')} />.</p>}
    </section>
  )
}
