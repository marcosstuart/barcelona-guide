import { Link, useParams } from 'react-router-dom'
import { placeCard } from '../cards'
import { Card, Cards } from '../components/Card'
import { Ficha, around } from '../components/Ficha'
import { useDataFilters } from '../components/data-filters'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import type { MapBlockProps } from '../components/MapBlock'
import type { Line } from '../components/MapView'
import { linkFirst } from '../components/Linked'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Group, MainList, Paged } from '../components/Paged'
import { Shortcuts, type Shortcut } from '../components/Shortcuts'
import { Timeline } from '../components/Timeline'
import { TransportList, hasTransport, transitIds } from '../components/Transport'
import { Block8, Picture } from '../components/ui'
import { addToTrip } from '../cost'
import { entryCost } from '../entry-cost'
import { accessOf } from '../data/access'
import { beyond, festivalsIntro, regionCategories, type BeyondPlace } from '../data/beyond'
import { beyondRoutes } from '../data/beyond-routes'
import legsJson from '../data/beyond-routes-lines.json'
import { calendar } from '../data/calendar'
import { festaOf, festas } from '../data/festas'
import { festaCard } from '../festa-cards'
import { access, dayTrips } from '../data/day-trips'
import { useStory } from '../data/ficha'
import { lengthOf, lengths, trips } from '../data/trips'
import { tasteAt } from '../food'
import { formatDistance, heroOf, placeText, useSaved, useTitle } from '../lib'
import { findPlace } from '../places'
import { inCategory } from '../region'
import { carLevel, outingCard, routeCard, routeLevel, stopsOf, tripCard } from '../trip-cards'
import { NotFound } from './NotFound'

const legs = legsJson as unknown as Record<string, { from: number; to: number; m: number; line: [number, number][] }[]>
const away = { to: '/fora', label: 'Fora de Barcelona' }
const catalonia = { to: '/catalunha', label: 'Catalunha' }
const stays = { 'meio-dia': 'Meio dia', dia: 'Dia inteiro', 'fim-de-semana': 'Fim de semana' }
/** Filtros iguais em toda a Catalunha e em cada categoria. */
function usePlaceFilter(all: BeyondPlace[], byCategory: boolean, noun: [string, string] = ['lugar', 'lugares']) {
  const f = useFilters()
  const { fav } = useSaved()
  const cat = byCategory ? f.get('categoria') : '', stay = f.get('tempo'), favs = f.flag('favoritos')
  const data = useDataFilters(f, ['gratis', 'ate15', 'criancas', 'coberto'])
  const { list, missing } = data.apply(all, b => b.id, b =>
    f.hit(`/catalunha/${b.id}`, ...placeText(b)) && (!cat || b.categories.some(c => c === cat)) && (!stay || !!b.stays?.some(s => s === stay)) &&
    f.byCar(accessOf[b.id]) && (!favs.on || fav.includes(b.id)))
  const bar = (
    <FilterBar q={f.q} onQ={f.onQ} duration={f.pick('tempo', options(stays))} car={f.car} toggles={data.toggles} note={[(f.on('gratis') || f.on('ate15')) && 'transporte à parte', missing].filter(Boolean).join(' · ') || undefined} fav={favs} categories={byCategory ? f.pick('categoria', regionCategories.map(c => ({ value: c.id, label: c.title }))) : undefined}
      count={list.length} noun={noun} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
  )
  return { list, bar }
}

export default function Beyond() {
  useTitle('Catalunha')
  const { list, bar } = usePlaceFilter(beyond, true)
  return (
    <>
      <PageHeader cover title="Catalunha" sub="Além de Barcelona" crumbs={[away]} photo={heroOf('tossa-de-mar')}>
        <p className="lead">Vinte destinos, dez festas e tradições e nove roteiros, da Costa Brava aos Pireneus.</p>
        <Shortcuts links={[
          { to: '/catalunha/mapa', icon: 'map', label: 'Mapa', name: 'Mapa da Catalunha' },
          { to: '/catalunha/rotas', icon: 'days', label: 'Roteiros', name: 'Roteiros na Catalunha' },
          { to: '/catalunha/calendario', icon: 'dates', label: 'Calendário', name: 'Calendário de festas' },
        ]} />
      </PageHeader>
      <Paged parts={[{ id: 'lugares', title: 'Os lugares' }, { id: 'categorias', title: 'O que fazer' }]}>
      <div className="wrap">
        <MainList id="lugares" title="Lista de lugares" bar={bar}><Cards items={list.map(b => placeCard(b))} /></MainList>
        <Group id="categorias" title="O que você está a fim de fazer?">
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
        </Group>
      </div>
      </Paged>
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
  // Em Festas, a ficha que explica os elementos não é uma festa: vem à parte.
  const feasts = c.id === 'festas', all = inCategory(c.id).filter(b => !feasts || b.id !== 'tradicoes')
  // As festas, em ordem de calendário; nas outras, primeiro os destinos cuja categoria principal é esta, depois as referências.
  const { list, bar } = usePlaceFilter(feasts ? festas.flatMap(f => all.filter(b => b.id === f.id)) : [...all.filter(b => b.categories[0] === c.id), ...all.filter(b => b.categories[0] !== c.id)], false, feasts ? ['festa', 'festas'] : undefined)
  return (
    <>
      <PageHeader cover title={c.title} crumbs={feasts ? [{ to: '/ver', label: 'O que ver' }, { to: '/festas', label: 'Festas' }] : [catalonia]} photo={heroOf(c.cover)}>
        {c.id === 'festas' && festivalsIntro.map(p => <p key={p} className="read">{p}</p>)}
        <Shortcuts links={[
          { to: `/catalunha/mapa?categoria=${c.id}`, icon: 'map', label: 'Ver no mapa' },
          ...(c.id === 'festas' ? [{ to: '/catalunha/calendario', icon: 'dates', label: 'Calendário', name: 'Calendário de festas' }, { to: '/festas', icon: 'flame', label: 'Festas', name: 'Todas as festas' }] satisfies Shortcut[] : []),
        ]} />
      </PageHeader>
      <Paged parts={[{ id: 'lugares', title: feasts ? 'As festas' : 'Os lugares' }, feasts && { id: 'elementos', title: 'O que você vê nas festas' }, { id: 'categorias', title: 'Outras categorias' }]}>
      <div className="wrap">
        <MainList id="lugares" title="Lista de lugares" bar={bar}><Cards items={list.map(b => (feasts ? festaCard(festaOf(b.id)!) : placeCard(b)))} /></MainList>
        {feasts && (
          <Group id="elementos" title="O que você vê nas festas">
            <Cards items={[placeCard(findPlace('tradicoes')!)]} row />
            <p className="actions"><Link className="btn btn-quiet" to="/festas#elementos">Ver cada elemento</Link></p>
          </Group>
        )}
        <nav id="categorias" tabIndex={-1} className="grp others" aria-label="Outras categorias">
          <h2>Outras categorias</h2>
          <p>{regionCategories.filter(x => x.id !== c.id).map(x => <Link key={x.id} to={`/catalunha/categoria/${x.id}`}>{x.title}</Link>)}</p>
        </nav>
      </div>
      </Paged>
    </>
  )
}

export function Calendar() {
  useTitle('Calendário de festas')
  return (
    <>
      <PageHeader cover title="Calendário de festas" sub="O ano em festas" crumbs={[{ to: '/ver', label: 'O que ver' }, { to: '/festas', label: 'Festas' }]} photo={heroOf('sant-jordi')}>
        <p className="lead">Datas habituais, de janeiro a dezembro. Algumas mudam todos os anos: confirme a programação oficial da edição atual antes de marcar viagem.</p>
      </PageHeader>
      <Paged parts={calendar.map(m => ({ id: m.month.toLowerCase(), title: m.month }))}>
      <div className="wrap">
        <nav className="months" aria-label="Meses">{calendar.map(m => m.entries.length
          ? <a key={m.month} href={`#${m.month.toLowerCase()}`}>{m.month.slice(0, 3)}</a>
          : <span key={m.month}>{m.month.slice(0, 3)}</span>)}</nav>
        <ol className="cal">
          {calendar.map(m => (
            <li key={m.month} id={m.month.toLowerCase()} tabIndex={-1}>
              <h2>{m.month}</h2>
              {m.entries.length ? (
                <ul className="rows rows-1">{m.entries.map(e => <Card key={e.id} {...festaCard(festaOf(e.id)!)} title={e.name} kicker={`${e.when} · ${festaOf(e.id)!.where}`} row />)}</ul>
              ) : <p className="cal-none">Nenhuma das festas deste guia. Há festas locais pela Catalunha: consulte a programação de cada cidade.</p>}
            </li>
          ))}
        </ol>
        <Notice title="Em qualquer época do ano"><Link to="/festas#elementos">castells, gegants, correfocs e outros elementos</Link> aparecem em muitas destas festas. Cada um tem ficha própria.</Notice>
      </div>
      </Paged>
    </>
  )
}

/** "Um dia ou fim de semana" vale para os dois filtros. */
const routeDays = (text: string) => [/^um dia/i.test(text) && '1-dia', /dois dias|fim de semana/i.test(text) && 'fim-de-semana']
export function RegionRoutes() {
  useTitle('Roteiros na Catalunha')
  const f = useFilters()
  const { fav } = useSaved()
  const favs = f.flag('favoritos'), size = f.get('duracao')
  const list = beyondRoutes.filter(r => (!size || routeDays(r.duration).includes(size)) && f.byCar(routeLevel(r)) && (!favs.on || fav.includes(`rota/${r.n}`)) && f.hit(`/catalunha/rotas/${r.n}`, r.title, ...r.steps, ...r.places.map(p => findPlace(p)?.name)))
  // Os roteiros de vários dias que saem de Barcelona, para esta página não parecer a lista inteira.
  const long = trips.filter(t => stopsOf(t).some(s => beyond.some(b => b.id === s)) && (!size || lengthOf(t).id === size) && f.byCar(carLevel[t.car]) && (!favs.on || fav.includes(`roteiro/${t.id}`)) && f.hit(`/roteiros/${t.id}`, t.title, t.summary))
  return (
    <>
      <PageHeader cover title="Roteiros na Catalunha" sub="De um dia a uma semana" crumbs={[catalonia, { to: '/roteiros', label: 'Roteiros' }]} photo={heroOf('besalu')}>
        <p className="lead">São propostas editoriais, não horários fechados. Confirme os transportes antes de sair.</p>
        <Shortcuts links={[{ to: '/roteiros', icon: 'days', label: 'Todos os roteiros' }, { to: '/passeios', icon: 'sun', label: 'Passeios de um dia' }]} />
      </PageHeader>
      <Paged parts={[list.length > 0 && { id: 'ideias', title: 'Um ou dois dias' }, long.length > 0 && { id: 'longos', title: 'Até sete dias, hora a hora' }]}>
      <div className="wrap">
        <FilterBar q={f.q} onQ={f.onQ} duration={f.pick('duracao', [{ value: '1-dia', label: '1 dia' }, ...lengths.map(l => ({ value: l.id, label: l.title }))])} car={f.car} fav={favs} count={list.length + long.length} noun={['roteiro', 'roteiros']} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        {list.length > 0 && <Group id="ideias" title="Ideias de um ou dois dias, sem horários"><Cards items={list.map(routeCard)} /></Group>}
        {long.length > 0 && <Group id="longos" title="De um fim de semana a sete dias, hora a hora"><Cards items={long.map(tripCard)} /></Group>}
      </div>
      </Paged>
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
        custo: [{ text: entryCost(r.places), state: 'estimado' }],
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
