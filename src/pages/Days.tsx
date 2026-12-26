import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dayVisits, placeCard } from '../cards'
import { Ficha, around } from '../components/Ficha'
import type { MapBlockProps } from '../components/MapBlock'
import type { Line } from '../components/MapView'
import { Notice } from '../components/Notice'
import { Timeline } from '../components/Timeline'
import { Block8, Icon } from '../components/ui'
import { addToTrip, ticketLong } from '../cost'
import { access } from '../data/day-trips'
import { itineraries, type Itinerary, type Stop } from '../data/itineraries'
import routes from '../data/routes.json'
import { trips } from '../data/trips'
import { tasteAt } from '../food'
import { findPlace, formatDistance, photoById, placeUrl, useTitle } from '../lib'
import { stopsOf, tripCard } from '../trip-cards'
import { NotFound } from './Extras'
import { Taste } from './Food'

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
    // As alternativas finais partem todas da última parada principal.
    const from = s.kind === 'principal' ? d.stops[k] : lastMain
    return { points: [[from.lat, from.lng], [s.lat, s.lng]], dashed: true }
  })
}

export default function Days() {
  const { day = '1' } = useParams()
  const d = itineraries.find(x => String(x.day) === day)
  const [ask, setAsk] = useState<{ key: string } | null>(null)
  useTitle(d ? `Dia ${d.day}: ${d.title}` : undefined)
  if (!d) return <NotFound />

  const tags = labels(d.stops)
  const pins: MapBlockProps['pins'] = d.stops.map((s, i) => ({ key: `${d.day}-${i}`, name: s.name, note: kinds[s.kind] || undefined, label: tags[i], lat: s.lat, lng: s.lng, tone: s.kind === 'principal' ? 'main' : 'option' }))
  const walked = d.stops.reduce((sum, s, i) => sum + (s.kind === 'principal' || d.stops[i + 1]?.kind === 'principal' ? walks[`${d.day}-${i}`]?.m ?? 0 : 0), 0)
  const show = (key: string) => {
    setAsk({ key })
    document.getElementById('mapa')?.scrollIntoView()
  }
  const { prev, next } = around(itineraries, itineraries.indexOf(d))
  const ids = [...new Set(d.stops.map(s => s.placeId))]
  const firstExtra = d.stops.findIndex((s, i) => s.kind !== 'principal' && d.stops.slice(i).every(x => x.kind !== 'principal'))
  const item = (s: Stop, i: number) => {
    const key = `${d.day}-${i}`, walk = walks[key], before = d.stops[i - 1]
    return {
      key, id: `stop-${key}`,
      at: <button type="button" className="tl-n" aria-label={`Mostrar ${s.name} no mapa`} onClick={() => show(key)}><Block8 colour={s.kind === 'principal' ? undefined : 'var(--sea)'}>{tags[i]}</Block8></button>,
      leg: s.leg && `${s.leg.mode === 'pe' ? `A pé${walk ? `, cerca de ${formatDistance(walk.m)}` : ''}` : 'De transporte'}${before?.kind === 'opcional' ? ` a partir de ${before.name}` : ''}${s.leg.note ? `. ${s.leg.note}` : ''}`,
      title: <Link to={placeUrl(s.placeId)}>{s.name}</Link>,
      text: s.text,
      meta: [kinds[s.kind], `Duração: ${s.time}`, visits[s.visit]].filter(Boolean).join(' · '),
      photo: photoById(s.photoId),
      extra: s.pause && <p className="tl-pause"><Icon name="cup" /><span><strong>{s.pause.label}.</strong> {s.pause.text}</span></p>,
    }
  }
  const items = d.stops.map(item)

  return (
    <Ficha
      header={{
        title: d.title, sub: d.theme, photo: photoById(d.photoId),
        crumbs: [{ to: '/roteiros', label: 'Roteiros' }, { to: '/tres-dias', label: 'Barcelona em três dias' }],
        actions: { id: `tres-dias/${d.day}`, title: `Barcelona em três dias: ${d.title}`, trip: { to: addToTrip(itineraries.flatMap(x => x.stops.filter(s => s.kind === 'principal').map(s => s.placeId)), 3)!, kind: 'itinerario' } },
      }}
      tabs={
        <div className="wrap">
          <nav className="day-tabs" aria-label="Escolher o dia">
            {itineraries.map(x => <Link key={x.day} to={`/tres-dias/${x.day}`} aria-current={x.day === d.day ? 'page' : undefined} onClick={() => setAsk(null)}><Block8>{x.day}</Block8><span>{x.title}</span></Link>)}
          </nav>
        </div>
      }
      summary={[d.description]}
      info={{
        custo: [{ text: ticketLong([...dayVisits(d), ...d.stops.filter(s => s.visit === 'exterior').map(s => ({ id: s.placeId, out: true }))]), state: 'estimado' }],
        duracao: [{ text: `${d.duration}.`, state: 'recomendacao' }, { label: 'A pé, entre as paradas', text: `cerca de ${formatDistance(walked)}.`, state: 'estimado' }],
        quando: [{ text: 'Todo o ano.', state: 'recomendacao' }],
        carro: [{ text: `${access[1]}.`, state: 'recomendacao' }],
      }}
      body={{
        title: 'Programação',
        content: (
          <>
            <Timeline items={firstExtra < 0 ? items : items.slice(0, firstExtra)} />
            {firstExtra >= 0 && <><h3 className="tl-extra">{d.stops.length - firstExtra > 1 ? 'Para terminar o dia, escolha uma' : 'Se ainda houver energia'}</h3><Timeline items={items.slice(firstExtra)} /></>}
            <p className="fine">Tempos de visita estimados. As distâncias a pé são calculadas sobre o mapa do OpenStreetMap; confirme transportes e horários no próprio dia.</p>
          </>
        ),
      }}
      tips={<Notice title="Não é preciso ver tudo.">{d.advice}</Notice>}
      map={{
        label: `Mapa do dia ${d.day}`, pins, lines: lines(d), ask, seeOn: '/mapa',
        legend: [{ kind: 'walk', text: 'A pé' }, { kind: 'ride', text: 'Transporte, traçado aproximado' }, { kind: 'opt', text: 'Opcional' }],
      }}
      taste={<Taste {...tasteAt(ids)} />}
      places={ids.map(findPlace).filter(p => !!p).map(p => placeCard(p))}
      routes={trips.filter(t => t.kinds.includes('cidade') && stopsOf(t).some(s => ids.includes(s))).slice(0, 4).map(tripCard)}
      prev={{ to: `/tres-dias/${prev.day}`, name: `Dia ${prev.day}: ${prev.title}` }}
      next={{ to: `/tres-dias/${next.day}`, name: `Dia ${next.day}: ${next.title}` }}
      key={d.day}
    />
  )
}
