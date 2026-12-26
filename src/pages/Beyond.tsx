import { Link, useParams } from 'react-router-dom'
import { placeCard } from '../cards'
import { Card, Cards } from '../components/Card'
import { Ficha, around } from '../components/Ficha'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import type { MapBlockProps } from '../components/MapBlock'
import type { Line } from '../components/MapView'
import { linkFirst } from '../components/Linked'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Timeline } from '../components/Timeline'
import { TransportList, hasTransport, transitIds } from '../components/Transport'
import { Block8, Icon, Picture } from '../components/ui'
import { addToTrip, ticketLong } from '../cost'
import { accessOf } from '../data/access'
import { beyond, festivalsIntro, regionCategories, type BeyondPlace } from '../data/beyond'
import { beyondRoutes } from '../data/beyond-routes'
import legsJson from '../data/beyond-routes-lines.json'
import { calendar } from '../data/calendar'
import { access, dayTrips } from '../data/day-trips'
import { useStory } from '../data/ficha'
import { trips } from '../data/trips'
import { tasteAt } from '../food'
import { formatDistance, found, heroOf, matches, useSaved, useTitle } from '../lib'
import { findPlace } from '../places'
import { inCategory } from '../region'
import { outingCard, routeCard, routeLevel, stopsOf, tripCard } from '../trip-cards'
import { NotFound } from './NotFound'

const legs = legsJson as unknown as Record<string, { from: number; to: number; m: number; line: [number, number][] }[]>
const catalonia = { to: '/catalunha', label: 'Catalunha' }
const stays = { 'meio-dia': 'Meio dia', dia: 'Dia inteiro', 'fim-de-semana': 'Fim de semana' }
/** Filtros iguais em toda a Catalunha e em cada categoria. */
function usePlaceFilter(all: BeyondPlace[], byCategory: boolean) {
  const f = useFilters()
  const { fav } = useSaved()
  const cat = byCategory ? f.get('categoria') : '', stay = f.get('tempo'), noCar = f.flag('semcarro'), favs = f.flag('favoritos')
  const list = all.filter(b =>
    (!f.q || matches(b, f.q)) && (!cat || b.categories.some(c => c === cat)) && (!stay || b.stays?.some(s => s === stay)) &&
    (!noCar.on || accessOf[b.id] <= 2) && (!favs.on || fav.includes(b.id)))
  const bar = (
    <FilterBar q={f.q} onQ={f.onQ} duration={f.pick('tempo', options(stays))} noCar={noCar} fav={favs} categories={byCategory ? f.pick('categoria', regionCategories.map(c => ({ value: c.id, label: c.title }))) : undefined}
      count={list.length} noun={['lugar', 'lugares']} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
  )
  return { list, bar }
}

export default function Beyond() {
  useTitle('Catalunha')
  const { list, bar } = usePlaceFilter(beyond, true)
  return (
    <>
      <PageHeader cover title="Catalunha" sub="Além de Barcelona" photo={heroOf('tossa-de-mar')}>
        <p className="lead">Vinte destinos, dez festas e tradições e nove roteiros, da Costa Brava aos Pireneus.</p>
        <p className="actions">
          <Link className="btn btn-quiet" to="/catalunha/mapa"><Icon name="map" />Mapa da Catalunha</Link>
          <Link className="btn btn-quiet" to="/catalunha/rotas">Roteiros na Catalunha</Link>
          <Link className="btn btn-quiet" to="/catalunha/calendario"><Icon name="days" />Calendário de festas</Link>
        </p>
      </PageHeader>
      <div className="wrap">
        {bar}
        <h2 className="sr">Lista de lugares</h2>
        <Cards items={list.map(b => placeCard(b))} />
        <section className="grp" aria-labelledby="h-cat">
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
      </div>
    </>
  )
}

export function BeyondCategory() {
  const { cat = '' } = useParams()
  const c = regionCategories.find(x => x.id === cat)
  useTitle(c?.title)
  return c ? <Category key={cat} c={c} /> : <NotFound />
}
function Category({ c }: { c: (typeof regionCategories)[number] }) {
  const all = inCategory(c.id)
  // Primeiro os destinos cuja categoria principal é esta, depois as referências.
  const { list, bar } = usePlaceFilter([...all.filter(b => b.categories[0] === c.id), ...all.filter(b => b.categories[0] !== c.id)], false)
  return (
    <>
      <PageHeader cover title={c.title} crumbs={[catalonia]} photo={heroOf(c.cover)}>
        {c.id === 'festas' && festivalsIntro.map(p => <p key={p} className="read">{p}</p>)}
        <p className="actions">
          <Link className="btn btn-quiet" to={`/catalunha/mapa?categoria=${c.id}`}><Icon name="map" />Ver no mapa</Link>
          {c.id === 'festas' && <Link className="btn btn-quiet" to="/catalunha/calendario"><Icon name="days" />Calendário de festas</Link>}
          {c.id === 'festas' && <Link className="btn btn-quiet" to="/tradicoes">Tradições</Link>}
        </p>
      </PageHeader>
      <div className="wrap">
        {bar}
        <h2 className="sr">Lista de lugares</h2>
        <Cards items={list.map(b => placeCard(b))} />
        <nav className="grp others" aria-label="Outras categorias">
          <h2>Outras categorias</h2>
          <p>{regionCategories.filter(x => x.id !== c.id).map(x => <Link key={x.id} to={`/catalunha/categoria/${x.id}`}>{x.title}</Link>)}</p>
        </nav>
      </div>
    </>
  )
}

export function Calendar() {
  useTitle('Calendário de festas')
  return (
    <>
      <PageHeader cover title="Calendário de festas" sub="O ano em festas" crumbs={[catalonia]} photo={heroOf('sant-jordi')}>
        <p className="lead">Datas habituais, de janeiro a dezembro. Algumas mudam todos os anos: confirme a programação oficial da edição atual antes de marcar viagem.</p>
      </PageHeader>
      <div className="wrap">
        <nav className="months" aria-label="Meses">{calendar.map(m => m.entries.length
          ? <a key={m.month} href={`#${m.month.toLowerCase()}`}>{m.month.slice(0, 3)}</a>
          : <span key={m.month}>{m.month.slice(0, 3)}</span>)}</nav>
        <ol className="cal">
          {calendar.map(m => (
            <li key={m.month} id={m.month.toLowerCase()}>
              <h2>{m.month}</h2>
              {m.entries.length ? (
                <ul className="rows rows-1">{m.entries.map(e => {
                  const p = findPlace(e.id) as BeyondPlace
                  return <Card key={e.id} {...placeCard(p)} title={e.name} kicker={e.when} facts={[p.priceTag, accessOf[p.id] && access[accessOf[p.id]]]} row />
                })}</ul>
              ) : <p className="cal-none">Nenhuma das festas deste guia. Há festas locais pela Catalunha: consulte a programação de cada cidade.</p>}
            </li>
          ))}
        </ol>
        <Notice title="Em qualquer época do ano"><Link to="/catalunha/tradicoes">castells, gegants, capgrossos e correfocs</Link> aparecem em muitas destas festas. Cada uma tem ficha própria em <Link to="/tradicoes">Tradições</Link>.</Notice>
      </div>
    </>
  )
}

export function RegionRoutes() {
  useTitle('Roteiros na Catalunha')
  const f = useFilters()
  const { fav } = useSaved()
  const noCar = f.flag('semcarro'), favs = f.flag('favoritos')
  const list = beyondRoutes.filter(r => (!noCar.on || routeLevel(r) <= 2) && (!favs.on || fav.includes(`rota/${r.n}`)) && found(f.q, r.title, ...r.steps, ...r.places.map(p => findPlace(p)?.name)))
  return (
    <>
      <PageHeader cover title="Roteiros na Catalunha" sub="Nove ideias, sem horários" crumbs={[catalonia, { to: '/roteiros', label: 'Roteiros' }]} photo={heroOf('besalu')}>
        <p className="lead">São propostas editoriais, não horários fechados. Confirme os transportes antes de sair.</p>
      </PageHeader>
      <div className="wrap">
        <FilterBar q={f.q} onQ={f.onQ} noCar={noCar} fav={favs} count={list.length} noun={['roteiro', 'roteiros']} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        <h2 className="sr">Lista de roteiros</h2>
        <Cards items={list.map(routeCard)} />
      </div>
    </>
  )
}

export function RegionRoute() {
  const { n = '' } = useParams()
  const r = beyondRoutes.find(x => String(x.n) === n)
  const story = useStory(`rota:${n}`)
  useTitle(r && `${r.title}, roteiro na Catalunha`)
  if (!r) return <NotFound />
  let count = 0
  const texts = linkFirst(r.steps, story?.links)
  const pins: MapBlockProps['pins'] = r.stops.map((s, i) => ({ key: String(i), name: s.name, note: [s.day && `Dia ${s.day}`, s.note].filter(Boolean).join(', ') || undefined, label: s.note ? '+' : r.mode === 'escolha' ? '•' : String(++count), lat: s.lat, lng: s.lng, tone: s.note ? 'option' : 'main' }))
  const route = legs[r.n] ?? []
  const lines: Line[] = route.map(l => ({ points: l.line }))
  const total = route.reduce((s, l) => s + l.m, 0)
  const { prev, next } = around(beyondRoutes, beyondRoutes.indexOf(r))
  const places = r.places.map(id => findPlace(id) as BeyondPlace)
  const ids = places.flatMap(p => transitIds(p.id)).filter(hasTransport)
  const trip = addToTrip(r.places, Math.max(...r.stops.map(s => s.day ?? 1)))
  const legend: MapBlockProps['legend'] = [
    ...(total > 0 ? [{ kind: 'walk' as const, text: r.mode === 'pe' ? 'A pé' : 'De carro' }] : []),
    ...(r.stops.some(s => s.note) ? [{ kind: 'opt' as const, text: 'Opcional ou alternativa' }] : []),
  ]
  return (
    <Ficha key={r.n}
      header={{
        title: r.title, sub: 'Roteiro na Catalunha, sem horários', photo: heroOf(r.places[0]),
        crumbs: [catalonia, { to: '/catalunha/rotas', label: 'Roteiros na Catalunha' }],
        actions: { id: `rota/${r.n}`, title: r.title, trip: trip ? { to: trip, kind: 'itinerario' } : undefined },
      }}
      story={story}
      summary={[r.profile ?? `${r.mode === 'escolha' ? 'À escolha' : 'Na ordem'}: ${places.map(p => p.name.split(' — ')[0]).join(', ')}.`]}
      info={{
        custo: [{ text: ticketLong(r.places), state: 'estimado' }],
        duracao: [{ text: `${r.duration}.`, state: 'recomendacao' }, { label: 'Pernoite', text: `${r.overnight}.`, state: 'recomendacao' }, total > 0 && { label: r.mode === 'pe' ? 'A pé, entre as paradas' : 'De carro, entre as paradas', text: `cerca de ${formatDistance(total)}.`, state: 'estimado' }],
        carro: [{ text: `${access[routeLevel(r)]}.`, state: 'recomendacao' }, { label: 'Transporte recomendado', text: `${r.transport}.`, state: 'recomendacao' }],
        reserva: [{ text: r.booking, state: 'recomendacao' }],
      }}
      body={{
        title: 'Programação',
        content: (
          <>
            <Timeline items={r.steps.map((s, i) => ({ key: s, at: <Block8>{r.mode === 'escolha' ? '•' : i + 1}</Block8>, text: texts[i] }))} />
            <p className="fine">Proposta editorial, sem horários. Para uma programação com horários, veja os <Link to="/passeios">passeios</Link>. {total > 0 && 'As distâncias vêm do OpenStreetMap e não incluem a viagem a partir de Barcelona. '}Confirme transportes, estradas e horários de abertura na véspera.</p>
          </>
        ),
      }}
      arrive={ids.length > 0 && <TransportList ids={ids} />}
      map={{ label: `Mapa do roteiro: ${r.title}`, pins, lines, legend, fitZoom: r.stops.length > 1 ? 15 : 12, labelZoom: r.mode === 'pe' ? 15 : 9, seeOn: `/catalunha/mapa?lugar=${r.places[0]}` }}
      taste={tasteAt(r.places)}
      places={places.map(p => placeCard(p))}
      routes={[...dayTrips.filter(t => t.place && r.places.includes(t.place)).slice(0, 2).map(outingCard), ...trips.filter(t => stopsOf(t).some(s => r.places.includes(s))).slice(0, 2).map(tripCard)]}
      prev={{ to: `/catalunha/rotas/${prev.n}`, name: prev.title }}
      next={{ to: `/catalunha/rotas/${next.n}`, name: next.title }}
    />
  )
}
