import { findPlace } from '../places'
import { StartButton } from '../run'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dayVisits } from '../city-cards'
import { Ficha, around } from '../components/Ficha'
import type { Info } from '../components/PracticalInfo'
import { Pratico, Quadro, quadroDe } from '../components/Molde'
import { DayRoute, KmlDownload } from '../components/GoogleMaps'
import type { MapBlockProps } from '../components/MapBlock'
import type { Line } from '../components/MapView'
import { linkFirst } from '../components/Linked'
import { Notice } from '../components/Notice'
import { Timeline } from '../components/Timeline'
import { Block8, Icon } from '../components/ui'
import { ticketLong } from '../cost'
import { access } from '../data/day-trips'
import { useStory } from '../data/ficha'
import { itineraries, type Itinerary, type Stop } from '../data/itineraries'
import routes from '../data/routes.json'
import { trips } from '../data/trips'
import { tasteAt } from '../food'
import { cityDays, threeDays } from '../guide-days'
import { formatDistance, photoById, useTitle } from '../lib'
import { placeUrl } from '../places'
import { stopsOf, tripCard } from '../trip-cards'
import { NotFound } from './NotFound'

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
  const { day: asked } = useParams()
  const day = asked ?? '1'
  const d = itineraries.find(x => String(x.day) === day)
  const story = useStory(`dias:${day}`)
  const [ask, setAsk] = useState<{ key: string } | null>(null)
  useTitle(!d ? undefined : !asked ? 'Barcelona em três dias' : `Dia ${d.day}: ${d.title}`)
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
  const texts = linkFirst(d.stops.map(s => s.text), story?.links)
  const item = (s: Stop, i: number) => {
    const key = `${d.day}-${i}`, walk = walks[key], before = d.stops[i - 1]
    return {
      key, id: `stop-${key}`,
      at: <button type="button" className="tl-n" aria-label={`Mostrar ${s.name} no mapa`} onClick={() => show(key)}><Block8 colour={s.kind === 'principal' ? undefined : 'var(--sea)'}>{tags[i]}</Block8></button>,
      leg: s.leg && `${s.leg.mode === 'pe' ? `A pé${walk ? `, cerca de ${formatDistance(walk.m)}` : ''}` : 'De transporte'}${before?.kind === 'opcional' ? ` a partir de ${before.name}` : ''}${s.leg.note ? `. ${s.leg.note}` : ''}`,
      title: <Link to={placeUrl(s.placeId)}>{s.name}</Link>,
      text: texts[i],
      meta: [kinds[s.kind], `Duração: ${s.time}`, visits[s.visit]].filter(Boolean).join(' · '),
      photo: photoById(s.photoId),
      extra: s.pause && <p className="tl-pause"><Icon name="cup" /><span><strong>{s.pause.label}.</strong> {s.pause.text}</span></p>,
    }
  }
  const items = d.stops.map(item), routes = cityDays()
  const back = { key: 'ate', at: 'Fim do dia', text: 'De volta a casa.', edge: true }

  const info: Info = {
        custo: [{ text: ticketLong([...dayVisits(d), ...d.stops.filter(s => s.visit === 'exterior').map(s => ({ id: s.placeId, out: true }))], d.stops.some(s => s.fora) ? 'entrando onde o roteiro propõe' : undefined), state: 'estimado' }],
        duracao: [{ text: `${d.duration}.`, state: 'recomendacao' }, { label: 'A pé, entre as paradas', text: `cerca de ${formatDistance(walked)}.`, state: 'estimado' }],
        quando: [{ text: 'Todo o ano.', state: 'recomendacao' }],
        carro: [{ text: `${access[1]}.`, state: 'recomendacao' }],
      }
  const custo = (info.custo?.[0] as { text: string }).text
  return (
    <Ficha
      header={{
        facts: <Quadro items={quadroDe({ tempo: d.duration, tempoMais: `A pé, entre as paradas: cerca de ${formatDistance(walked)}`, custo, carro: access[1], reserva: 'Veja em cada parada. A reserva está na ficha de cada lugar' })} />,
        title: d.title, sub: d.theme, photo: photoById(d.photoId),
        crumbs: [{ to: '/passeios', label: 'Passeios' }, { to: '/roteiros', label: 'Roteiros' }, { to: '/tres-dias', label: 'Barcelona em três dias' }],
        actions: { id: `tres-dias/${d.day}`, title: `Barcelona em três dias: ${d.title}`, trip: { to: '/minha-viagem?roteiro=barcelona-em-tres-dias', kind: 'itinerario' }, first: <StartButton source={{ src: 'dias', name: 'Barcelona em três dias', back: '/tres-dias', days: itineraries.map(x => ({ title: x.title, stops: x.stops.filter(s => findPlace(s.placeId)).map(s => ({ id: s.placeId, name: findPlace(s.placeId)!.name.split(' — ')[0] })) })) }} /> },
      }}
      tabs={
        <div className="wrap">
          <nav className="day-tabs" aria-label="Escolher o dia">
            {itineraries.map(x => <Link key={x.day} to={`/tres-dias/${x.day}`} aria-current={x.day === d.day ? 'page' : undefined} onClick={() => setAsk(null)}><Block8>{x.day}</Block8><span>{x.title}</span></Link>)}
          </nav>
        </div>
      }
      summary={[d.description]} story={story}
      info={info} practical={<Pratico info={info} />}
      body={{
        title: 'Programação',
        content: (
          <>
            <DayRoute day={routes[itineraries.indexOf(d)]} of={`dia ${d.day}`} fromHome />
            <Timeline items={[{ key: 'de', at: 'Partida', text: 'De casa.', edge: true }, ...(firstExtra < 0 ? items : items.slice(0, firstExtra)), ...(firstExtra < 0 ? [back] : [])]} />
            {firstExtra >= 0 && <><h3 className="tl-extra">{d.stops.length - firstExtra > 1 ? 'Para terminar o dia, escolha uma' : 'Se ainda houver energia'}</h3><Timeline items={[...items.slice(firstExtra), back]} /></>}
            <p className="fine">Tempos de visita estimados. As distâncias a pé são calculadas sobre o mapa do OpenStreetMap; confirme transportes e horários no próprio dia.</p>
          </>
        ),
      }}
      tips={<Notice title="Não é preciso ver tudo.">{d.advice}</Notice>}
      map={{
        label: `Mapa do dia ${d.day}`, pins, lines: lines(d), ask, seeOn: '/mapa', extra: <KmlDownload name={threeDays} days={routes} label="Baixar os três dias para o Google Maps (KML)" />,
        legend: [{ kind: 'walk', text: 'A pé' }, { kind: 'ride', text: 'Transporte, traçado aproximado' }, { kind: 'opt', text: 'Opcional' }],
      }}
      taste={tasteAt(ids)}
      routes={trips.filter(t => t.kinds.includes('cidade') && stopsOf(t).some(s => ids.includes(s))).slice(0, 4).map(tripCard)}
      prev={{ to: `/tres-dias/${prev.day}`, name: `Dia ${prev.day}: ${prev.title}` }}
      next={{ to: `/tres-dias/${next.day}`, name: `Dia ${next.day}: ${next.title}` }}
      key={d.day}
    />
  )
}
