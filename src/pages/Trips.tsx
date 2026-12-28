import { tripSource } from '../planner/run-source'
import { tripUrl, useTrips } from '../planner/store'
import { StartButton } from '../run'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { shortName } from '../cards'
import { threeDaysCard } from '../city-cards'
import { Cards } from '../components/Card'
import { Ficha, around } from '../components/Ficha'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import { DayRoute, KmlDownload } from '../components/GoogleMaps'
import { googleMaps, type MapBlockProps } from '../components/MapBlock'
import type { Line } from '../components/MapView'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Group, Paged } from '../components/Paged'
import { checkedNote } from '../components/PracticalInfo'
import { OpenAll } from '../components/SeeList'
import { Plan } from '../components/Plan'
import { CarInfo, Point, Transit, transitIds } from '../components/Transport'
import { Block8, Icon, Picture } from '../components/ui'
import { entryCost } from '../entry-cost'
import { dayStops, routeVisits } from '../cost'
import { beyondRoutes } from '../data/beyond-routes'
import { access, dayTrips } from '../data/day-trips'
import { useStory } from '../data/ficha'
import { itineraries } from '../data/itineraries'
import { tripPlans, type DayPlan } from '../data/trip-plans'
import { kinds, lengthOf, lengths, nightsOf, seasons, trips, zones, type KindId, type SeasonId } from '../data/trips'
import { tasteAt } from '../food'
import { tripDays } from '../guide-days'
import { heroOf, useSaved, useTitle } from '../lib'
import { findPlace, placeUrl } from '../places'
import { verifiedOf } from '../region'
import { carLevel, routeCard, routeLevel, stopsOf, tripCard, tripPhoto, tripVisits } from '../trip-cards'
import { roadText, roads } from '../roads'
import { NotFound } from './NotFound'

/** Os roteiros feitos por você, no mesmo nível dos prontos e com o mesmo botão. Só existem no aparelho: entram depois de a página abrir. */
function Mine() {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return (
    <Group id="feitos-por-voce" title="Feitos por você">
      {ready ? <MineList /> : <p>Os roteiros que você montar neste aparelho aparecem aqui.</p>}
      <p className="actions"><Link className="btn btn-quiet" to="/minha-viagem#nova-viagem"><Icon name="plus" />Montar um roteiro</Link></p>
    </Group>
  )
}
function MineList() {
  const mine = useTrips()
  return mine.length > 0
    ? <ul className="own-trips">{mine.map(t => <li key={t.id}><Link to={tripUrl(t.id)}><strong>{t.name}</strong><span>{t.days.length} {t.days.length === 1 ? 'dia' : 'dias'}</span></Link><StartButton source={tripSource(t)} /></li>)}</ul>
    : <p>Você ainda não montou nenhum roteiro neste aparelho.</p>
}

export default function Trips() {
  useTitle('Roteiros prontos')
  const f = useFilters()
  const { fav } = useSaved()
  const size = f.get('dias'), when = f.get('epoca') as SeasonId | '', kind = f.get('tema') as KindId | ''
  const favs = f.flag('favoritos')
  const list = trips.filter(t =>
    (!size || lengthOf(t).id === size) && (!when || !t.seasons.length || t.seasons.includes(when)) &&
    (!kind || t.kinds.includes(kind)) && f.byCar(carLevel[t.car]) && (!favs.on || fav.includes(`roteiro/${t.id}`)) &&
    f.hit(`/roteiros/${t.id}`, t.title, t.summary, ...t.days.map(d => d.title), ...stopsOf(t).map(s => findPlace(s)?.name)))
  const three = threeDaysCard()
  const classic = (!kind || kind === 'cidade' || kind === 'cultura') && (!size || size === '3-dias') && (!favs.on || [1, 2, 3].some(n => fav.includes(`tres-dias/${n}`))) && f.byCar(1) && itineraries.some(d => f.hit(`/tres-dias/${d.day}`, three.title, three.text))
  // As ideias da Catalunha não têm época nem número de dias fixo: saem da lista quando se filtra por um deles.
  const ideas = size || when || (kind && kind !== 'regional') ? [] : beyondRoutes.filter(r => f.byCar(routeLevel(r)) && (!favs.on || fav.includes(`rota/${r.n}`)) && f.hit(`/catalunha/rotas/${r.n}`, r.title, ...r.steps, ...r.places.map(p => findPlace(p)?.name)))
  const groups = lengths.map(l => ({ ...l, items: [...(l.id === '3-dias' && classic ? [three] : []), ...list.filter(t => lengthOf(t).id === l.id).map(tripCard)] })).filter(g => g.items.length > 0)
  return (
    <>
      <PageHeader cover title="Roteiros" sub="Prontos e feitos por você" photo={heroOf('cadaques')}>
        <p className="lead">Um roteiro vem pronto: é só seguir. Se quiser mudar dias ou lugares, abra o roteiro e toque em “Adaptar em Minha viagem”, ou <Link to="/minha-viagem#nova-viagem">monte a sua viagem do zero</Link>.</p>
        <p>De um fim de semana a uma semana inteira. A base é aqui em casa, em Barcelona; quando compensa dormir fora, dizemos em que zona.</p>
      </PageHeader>
      <Paged parts={[{ id: 'feitos-por-voce', title: 'Feitos por você' }, ...groups.map(g => ({ id: g.id, title: g.title })), ideas.length > 0 && { id: 'ideias', title: 'Sem horários' }]}>
      <div className="wrap">
        <FilterBar q={f.q} onQ={f.onQ} duration={f.pick('dias', lengths.map(l => ({ value: l.id, label: l.title })))} season={f.pick('epoca', options(seasons))} theme={f.pick('tema', options(kinds))} car={f.car} fav={favs}
          count={list.length + (classic ? 1 : 0) + ideas.length} noun={['roteiro', 'roteiros']} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        <Mine />
        {groups.map(g => <Group key={g.id} id={g.id} title={g.title}><Cards items={g.items} /></Group>)}
        {ideas.length > 0 && (
          <Group id="ideias" title="Pela Catalunha, sem horários">
            <p>A ordem das paradas e o mapa, para você fazer no seu ritmo.</p>
            <Cards items={ideas.map(routeCard)} />
          </Group>
        )}
        <div className="one-day"><Notice title="Só tem um dia?">Veja os <Link to="/passeios">passeios</Link>, com programação hora a hora.</Notice></div>
      </div>
      </Paged>
    </>
  )
}

export function TripPage() {
  const { id = '' } = useParams()
  const t = trips.find(x => x.id === id)
  const story = useStory(`roteiro:${id}`)
  const days = useRef<HTMLOListElement>(null)
  useTitle(t?.title)
  if (!t) return <NotFound />
  const nights = nightsOf(t), routes = tripDays(t)
  const pins: MapBlockProps['pins'] = []
  t.days.forEach((d, i) => {
    const all = [...d.stops.map(s => findPlace(s)!), ...(d.spots ?? []).map(s => ({ ...s, id: s.name }))]
    all.forEach(p => { if (!pins.some(x => x.key === p.id)) pins.push({ key: p.id, name: shortName(p.name), label: String(i + 1), note: `Dia ${i + 1}`, lat: p.lat, lng: p.lng }) })
  })
  const lines: Line[] = t.days.flatMap((_, i) => { const r = roads[`${t.id}-${i + 1}`]; return r ? [{ points: r.line }] : [] })
  const away = [...new Set(stopsOf(t))].filter(s => verifiedOf(s)?.transport)
  const inTown = pins.every(p => p.lat > 41.33 && p.lat < 41.46 && p.lng > 2.08 && p.lng < 2.24)
  const more = trips.filter(x => x.id !== t.id && x.kinds.some(k => t.kinds.includes(k))).sort((a, b) => Math.abs(a.days.length - t.days.length) - Math.abs(b.days.length - t.days.length)).slice(0, 4)
  const { prev, next } = around(trips, trips.indexOf(t))
  return (
    <Ficha key={t.id}
      header={{
        title: t.title, sub: `Roteiro de ${t.days.length} dias`, photo: tripPhoto(t),
        crumbs: [{ to: '/passeios', label: 'Passeios' }, { to: '/roteiros', label: 'Roteiros' }, { to: `/roteiros?dias=${lengthOf(t).id}`, label: lengthOf(t).title }],
        actions: { id: `roteiro/${t.id}`, title: t.title, trip: { to: `/minha-viagem?roteiro=${t.id}`, kind: 'itinerario' }, first: <StartButton source={{ src: `roteiro/${t.id}`, name: t.title, back: `/roteiros/${t.id}`, days: t.days.map(d => ({ title: d.title, sleep: d.sleep ? zones[d.sleep].name.split(',')[0] : undefined, stops: [...d.stops, ...(d.spots ?? []).flatMap(s => (s.place ? [s.place] : []))].filter(s => findPlace(s)).map(s => ({ id: s, name: shortName(findPlace(s)!.name) })) })) }} /> },
      }}
      summary={[t.summary]} story={story}
      days={t.days.map((d, i) => { const e = tripPlans[t.id][i], plan = typeof e === 'string' ? dayTrips.find(x => x.id === e)!.plan : e; return { title: d.title, texts: [d.title, d.text, ...plan.steps.map(s => s.what)] } })}
      info={{
        custo: [{ text: entryCost(tripVisits(t)), state: 'estimado' }, { text: 'Só ingressos: não inclui transporte, comida nem hospedagem.' }],
        duracao: [{ text: `${t.days.length} dias.`, state: 'recomendacao' }, { label: 'Onde dormir', text: nights.length ? `${nights.map(n => `${zones[n.zone].name} (${n.nights} ${n.nights === 1 ? 'noite' : 'noites'})`).join('; ')}.` : 'em casa, em Barcelona, todas as noites.' }],
        quando: [{ text: t.when, state: 'recomendacao' }],
        carro: [{ text: `${access[carLevel[t.car]]}.`, state: 'recomendacao' }],
        reserva: t.book.map(b => ({ text: b })),
      }}
      body={{
        title: 'Programação',
        content: (
          <>
            <OpenAll list={days} />
            <ol className="days" ref={days}>
              {t.days.map((d, i) => {
                const road = roads[`${t.id}-${i + 1}`]
                const entry = tripPlans[t.id][i]
                const trip = typeof entry === 'string' ? dayTrips.find(x => x.id === entry)! : undefined
                const plan = trip?.plan ?? (entry as DayPlan)
                return (
                  <li key={d.title} id={`dia-${i + 1}`}>
                    <details open={i === 0}>
                    <summary>
                      <h3><Block8>{i + 1}</Block8>{d.title}</h3>
                      <p>{d.text}</p>
                      <span className="sight-more"><span className="when-closed">Ver o dia, hora a hora</span><span className="when-open">Fechar</span></span>
                    </summary>
                    {d.stops.length > 0 && <p className="day-cost"><strong>Custo do dia:</strong> {entryCost((trip && routeVisits(trip.id)) ?? dayStops(t.id, d.stops, i + 1))}</p>}
                    <DayRoute day={routes[i]} of={`dia ${i + 1}`} fromHome />
                    <Plan plan={plan} links={story?.links} from={i > 0 && t.days[i - 1].sleep ? `De ${zones[t.days[i - 1].sleep!].name.split(',')[0]}, onde você dormiu.` : 'De casa.'} to={d.sleep ? `Você dorme em ${zones[d.sleep].name.split(',')[0]}.` : 'De volta a casa.'} />
                    {trip && <Notice title="Se chover">{trip.rain} <Link to={`/passeios/${trip.id}`}>Transporte, preços e mapa deste passeio</Link></Notice>}
                    {(d.stops.length > 0 || d.spots) && (
                      <ul className="day-stops">
                        {d.stops.map(s => <li key={s}><Link to={placeUrl(s)}><Picture photo={heroOf(s)} sizes="160px" /><span>{shortName(findPlace(s)!.name)}</span></Link></li>)}
                        {d.spots?.map(s => <li key={s.name} className="day-spot"><a href={googleMaps(s)} target="_blank" rel="noreferrer"><Icon name="map" /><span>{s.name}</span></a></li>)}
                      </ul>
                    )}
                    <p><strong>Entre as paradas:</strong> {d.move}{road && ` Neste dia são ${roadText(`${t.id}-${i + 1}`)}.`}</p>
                    {road && road.min >= 150 && <Notice kind="atencao" title="Muita estrada.">Saia cedo, reveze o volante e corte uma parada se o dia atrasar.</Notice>}
                    </details>
                  </li>
                )
              })}
            </ol>
            <p className="fine">Os horários são sugestões de ritmo, não horários de abertura. Distâncias e tempos de estrada são estimativas do OpenStreetMap, sem trânsito, desde o ponto de partida do dia (o centro de Barcelona ou a base da noite anterior).</p>
          </>
        ),
      }}
      arrive={away.length > 0 && (
        <>
          {carLevel[t.car] >= 3 && <>
            <p>Este roteiro foi pensado para ir de carro{t.car === 'recomendado' && ' (recomendado, mas não obrigatório)'}.</p>
            <CarInfo ids={[...new Set(away.flatMap(transitIds))]} road={<ul className="car-days">{t.days.map((_, i) => { const r = roadText(`${t.id}-${i + 1}`); return r && <li key={i}>Dia {i + 1}: {r}.</li> })}</ul>} />
          </>}
          <p className="how">De transporte público, a partir de Barcelona</p>
          {away.map(s => {
            const f = verifiedOf(s)!.transport!, name = shortName(findPlace(s)!.name)
            const body = <><p>{f.text} <a className="src" href={f.source} target="_blank" rel="noreferrer">Fonte</a></p><Transit ids={transitIds(s)} /><p><Link to={placeUrl(s)}>Ficha de {name}</Link></p></>
            return away.length > 1 ? <Point key={s} title={name}>{body}</Point> : <div key={s}>{body}</div>
          })}
          <p className="fine">{checkedNote}</p>
        </>
      )}
      tips={(t.care || nights.length > 0) && (
        <>
          {t.care && <Notice kind="atencao">{t.care}</Notice>}
          {nights.map(n => <Notice key={n.zone} title={`Onde ficar, ${zones[n.zone].name}`}>{zones[n.zone].why}</Notice>)}
        </>
      )}
      map={{
        label: `Mapa do roteiro: ${t.title}`, pins, lines,
        legend: lines.length ? [{ kind: 'walk', text: 'De carro' }] : undefined, note: 'O número indica o dia.', extra: <KmlDownload name={t.title} days={routes} />,
        fitZoom: inTown ? 15 : 11, focusZoom: inTown ? 15 : 11, labelZoom: inTown ? 14 : 9, seeOn: inTown ? '/mapa' : '/catalunha/mapa',
      }}
      taste={tasteAt(stopsOf(t), t.seasons)}
      routes={more.map(tripCard)}
      prev={{ to: `/roteiros/${prev.id}`, name: prev.title }}
      next={{ to: `/roteiros/${next.id}`, name: next.title }}
    />
  )
}
