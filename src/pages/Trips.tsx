import { tripSource } from '../planner/run-source'
import { tripUrl, useTrips } from '../planner/store'
import { StartButton } from '../run'
import { tripSourceOf } from '../run-sources'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { shortName } from '../cards'
import { threeDaysCard } from '../city-cards'
import { Cards } from '../components/Card'
import { Ficha, around } from '../components/Ficha'
import type { Info } from '../components/PracticalInfo'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import { DayRoute, KmlDownload } from '../components/GoogleMaps'
import { googleMaps, type MapBlockProps } from '../components/MapBlock'
import type { Line } from '../components/MapView'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { plansCount } from '../tab-counts'
import { checkedNote } from '../components/PracticalInfo'
import { OpenAll } from '../components/SeeList'
import { Plan } from '../components/Plan'
import { PlanPicker, usePlan } from '../components/PlanPicker'
import { CarInfo, Point, Transit, transitIds } from '../components/Transport'
import { Block8, Icon, Picture } from '../components/ui'
import { entryCost } from '../entry-cost'
import { Abre, DicasDe, Pratico, Quadro, quadroDe } from '../components/Molde'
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
import { carLevel, outingPhoto, routeCard, routeLevel, stopsOf, tripCard, tripPhoto, tripVisits } from '../trip-cards'
import { roadText, roads } from '../roads'
import { NotFound } from './NotFound'

/** Os roteiros feitos por você, no mesmo nível dos prontos e com o mesmo botão. Só existem no aparelho: entram depois de a página abrir. */
function Mine() {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return (
    <div className="yours" id="feitos-por-voce">
      <p className="label">Feitos por você</p>
      {ready && <MineList />}
      <Link className="yours-new" to="/minha-viagem?montar=1">+ Montar um roteiro meu</Link>
    </div>
  )
}
function MineList() {
  const mine = useTrips()
  return mine.length > 0
    ? <ul className="own-trips">{mine.map(t => <li key={t.id} className="card-mine"><Link to={tripUrl(t.id)}><strong>{t.name}</strong><span>{t.days.length} {t.days.length === 1 ? 'dia' : 'dias'} · {t.days.reduce((n, d) => n + d.stops.length, 0)} paradas</span></Link><StartButton source={tripSource(t)} /></li>)}</ul>
    : null
}

export default function Trips() {
  useTitle('Roteiros prontos')
  const f = useFilters()
  const { fav } = useSaved()
  const size = f.get('dias'), when = f.get('epoca') as SeasonId | '', kind = f.get('tema') as KindId | ''
  const favs = f.flag('favoritos')
  // Onde: em Barcelona, os roteiros de tema «Barcelona»; na Catalunha, os outros e os que saem da cidade. Longos: 5 e 7 dias na cidade, de 3 em diante fora.
  const { where } = usePlan(), long = where === 'catalunha' ? 3 : 5
  const inSize = (days: number) => !size || (size === 'longos' ? days >= long : lengths.find(l => l.days === days)?.id === size)
  const inPlace = (t: (typeof trips)[number]) => !where || (where === 'barcelona' ? t.kinds.includes('cidade') : t.kinds.includes('regional') || !t.kinds.includes('cidade'))
  const list = trips.filter(t =>
    inSize(t.days.length) && inPlace(t) && (!when || !t.seasons.length || t.seasons.includes(when)) &&
    (!kind || t.kinds.includes(kind)) && f.byCar(carLevel[t.car]) && (!favs.on || fav.includes(`roteiro/${t.id}`)) &&
    f.hit(`/roteiros/${t.id}`, t.title, t.summary, ...t.days.map(d => d.title), ...stopsOf(t).map(s => findPlace(s)?.name)))
  const three = threeDaysCard()
  const classic = (!kind || kind === 'cidade' || kind === 'cultura') && inSize(3) && where !== 'catalunha' && (!favs.on || [1, 2, 3].some(n => fav.includes(`tres-dias/${n}`))) && f.byCar(1) && itineraries.some(d => f.hit(`/tres-dias/${d.day}`, three.title, three.text))
  // As ideias da Catalunha não têm época nem número de dias fixo: saem da lista quando se filtra por um deles.
  const ideas = where === 'barcelona' || (size && size !== 'longos') || when || (kind && kind !== 'regional') ? [] : beyondRoutes.filter(r => f.byCar(routeLevel(r)) && (!favs.on || fav.includes(`rota/${r.n}`)) && f.hit(`/catalunha/rotas/${r.n}`, r.title, ...r.steps, ...r.places.map(p => findPlace(p)?.name)))
  const groups = lengths.map(l => ({ ...l, items: [...(l.id === '3-dias' && classic ? [three] : []), ...list.filter(t => lengthOf(t).id === l.id).map(tripCard)] })).filter(g => g.items.length > 0)
  return (
    <>
      <PageHeader cover title="Passeios" sub="Roteiros prontos, em Barcelona e pela Catalunha" photo={heroOf('girona')} counts={plansCount} />
      <div className="wrap lp lp-side">
        <PlanPicker />
        <FilterBar q={f.q} onQ={f.onQ} place="Roteiros" season={f.pick('epoca', options(seasons))} car={f.car} fav={favs}
          cats={{ label: 'Que viagem você quer fazer?', total: trips.length, value: kind, onChange: v => f.set('tema', v), items: Object.entries(kinds).map(([value, label]) => ({ value, label, count: trips.filter(t => t.kinds.includes(value as KindId)).length })) }}
          before={<><Mine /><p className="label">Prontos</p></>}
          count={list.length + (classic ? 1 : 0) + ideas.length} noun={['roteiro', 'roteiros']} clear={() => f.clear('onde', 'dias')} empty={favs.on ? noFavourites : undefined} />
        <Cards items={groups.flatMap(g => g.items)} />
        {ideas.length > 0 && (
          <>
            <p className="label">Pela Catalunha, sem horários</p>
            <Cards items={ideas.map(routeCard)} />
          </>
        )}
        <div className="one-day"><Notice title="Só tem um dia?">Veja os <Link to={`/passeios?onde=${where || 'barcelona'}`}>roteiros de um dia</Link>, com programação hora a hora.</Notice></div>
      </div>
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
  const info: Info = {
        custo: [{ text: entryCost(tripVisits(t)), state: 'estimado' }, { text: 'Só ingressos: não inclui transporte, comida nem hospedagem.' }],
        duracao: [{ text: `${t.days.length} dias.`, state: 'recomendacao' }, { label: 'Onde dormir', text: nights.length ? `${nights.map(n => `${zones[n.zone].name} (${n.nights} ${n.nights === 1 ? 'noite' : 'noites'})`).join('; ')}.` : 'em casa, em Barcelona, todas as noites.' }],
        quando: [{ text: t.when, state: 'recomendacao' }],
        carro: [{ text: `${access[carLevel[t.car]]}.`, state: 'recomendacao' }],
        reserva: t.book.map(b => ({ text: b })),
      }
  return (
    <Ficha key={t.id}
      header={{
        facts: <Quadro items={quadroDe({ tempo: `${t.days.length} dias`, tempoMais: nights.length ? `Dormindo fora ${nights.reduce((a, n) => a + n.nights, 0)} ${nights.reduce((a, n) => a + n.nights, 0) === 1 ? 'noite' : 'noites'}` : 'Dormindo em casa', custo: entryCost(tripVisits(t)), carro: access[carLevel[t.car]], reserva: t.book.join('; ') || 'Nada a reservar' })} />,
        title: t.title, sub: `Roteiro de ${t.days.length} dias`, photo: tripPhoto(t),
        crumbs: [{ to: '/passeios', label: 'Passeios' }, { to: '/roteiros', label: 'Roteiros' }],
        actions: { id: `roteiro/${t.id}`, title: t.title, trip: { to: `/minha-viagem?roteiro=${t.id}`, kind: 'itinerario' }, first: <StartButton source={tripSourceOf(t)} /> },
      }}
      summary={[t.summary]} story={story}
      days={t.days.map((d, i) => { const e = tripPlans[t.id][i], plan = typeof e === 'string' ? dayTrips.find(x => x.id === e)!.plan : e; return { title: d.title, texts: [d.title, d.text, ...plan.steps.map(s => s.what)] } })}
      info={info} practical={<Pratico info={info} />}
      body={{
        title: 'Programação',
        content: (
          <>
            <p className="md-sub">Os dias primeiro. Toque num dia para abrir a programação, hora a hora.</p>
            <Abre next="Próximo dia" items={t.days.map((d, i) => {
                const road = roads[`${t.id}-${i + 1}`]
                const entry = tripPlans[t.id][i]
                const trip = typeof entry === 'string' ? dayTrips.find(x => x.id === entry)! : undefined
                const plan = trip?.plan ?? (entry as DayPlan)
                const ph = (trip && outingPhoto(trip)) ?? (d.stops[0] ? heroOf(d.stops[0]) : tripPhoto(t))
                return {
                  id: `dia-${i + 1}`, title: `Dia ${i + 1}. ${d.title}`, line: d.text, photo: ph ?? undefined,
                  meta: d.stops.length ? `${d.stops.length} ${d.stops.length === 1 ? 'parada' : 'paradas'}${d.sleep ? ` · dorme em ${zones[d.sleep].name.split(',')[0]}` : ''}` : d.sleep ? `Dorme em ${zones[d.sleep].name.split(',')[0]}` : undefined,
                  body: (
                    <>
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
                    </>
                  ),
                }
              })} />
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
            return away.length > 1 ? <Point key={s} title={name} more="Ver ida e volta">{body}</Point> : <div key={s}>{body}</div>
          })}
          <p className="fine">{checkedNote}</p>
        </>
      )}
      tips={(t.care || nights.length > 0) && (
        <DicasDe rows={[['Atenção', t.care], ...nights.map(n => [`Onde ficar: ${zones[n.zone].name}`, zones[n.zone].why] as [string, string])]} />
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
