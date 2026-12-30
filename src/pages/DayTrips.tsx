import { useState } from 'react'
import type { CardData } from '../components/Card'
import { Link, useParams } from 'react-router-dom'
import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { Ficha, around } from '../components/Ficha'
import { StartButton } from '../run'
import { outingSource } from '../run-sources'
import { useDataFilters } from '../components/data-filters'
import { dayCard } from '../city-cards'
import { PlanPicker, usePlan } from '../components/PlanPicker'
import { itineraries } from '../data/itineraries'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import { DayRoute, KmlDownload } from '../components/GoogleMaps'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { plansCount } from '../tab-counts'
import { Plan } from '../components/Plan'
import { checkedNote, type InfoFact } from '../components/PracticalInfo'
import { CarInfo, WaysList, fareFacts, hasTransport } from '../components/Transport'
import { DicasDe, Pratico, Quadro, quadroDe } from '../components/Molde'
import { entryCost } from '../entry-cost'
import { routeVisits } from '../cost'
import { access, dayTrips, overnight, type Access } from '../data/day-trips'
import { beyond, regionCategories } from '../data/beyond'
import { useStory } from '../data/ficha'
import { seasons, trips, type SeasonId } from '../data/trips'
import { tasteAt } from '../food'
import { outingDays } from '../guide-days'
import { heroOf, photoById, useSaved, useTitle } from '../lib'
import { findPlace, placeUrl } from '../places'
import { verifiedOf } from '../region'
import { outingCard, outingPhoto, outingPlaces, seasonText, stopsOf, totals, tripCard } from '../trip-cards'
import { roadText, roads } from '../roads'
import { NotFound } from './NotFound'

/** A classificação de um passeio é a da ficha do lugar a que ele leva, a mesma da Catalunha. */
const kindsOf = (t: (typeof dayTrips)[number]): string[] => beyond.find(b => b.id === t.place)?.categories ?? []

export default function DayTrips() {
  useTitle('Passeios')
  const f = useFilters()
  const [levels, setLevels] = useState(false)
  const { fav } = useSaved()
  const when = f.get('epoca') as SeasonId | '', size = f.get('duracao'), favs = f.flag('favoritos'), kind = f.get('tipo')
  const data = useDataFilters(f, ['gratis', 'ate15', 'criancas', 'coberto'])
  const { list, missing } = data.apply(dayTrips, t => `passeio/${t.id}`, t => f.byCar(t.access) && (!when || !t.seasons.length || t.seasons.includes(when)) && (!size || t.total === size) && (!kind || kindsOf(t).includes(kind))
    && (!favs.on || fav.includes(`passeio/${t.id}`)) && f.hit(`/passeios/${t.id}`, t.title, t.summary, ...t.stops.map(s => s.name)))
  // Os destinos que pedem noite fora entram na mesma lista, com a etiqueta; somem quando um filtro de passeio de um dia está ligado.
  const plain = !when && !size && !favs.on && !f.car.value && !data.toggles.some(t => t.on)
  const nights: CardData[] = !plain ? [] : overnight.filter(o => (!kind || (beyond.find(b => b.id === o.place)?.categories ?? [] as string[]).includes(kind)) && f.hit(placeUrl(o.place), o.name, o.why)).map(o => ({
    ...placeCard(findPlace(o.place)!), title: o.name, kicker: 'Melhor com uma noite fora', text: o.why, facts: ['2 dias ou mais'],
    more: { label: o.trips.length === 1 ? 'Roteiro' : 'Roteiros', text: o.trips.map(id => trips.find(x => x.id === id)!.title).join(' · ') },
  }))
  // Os três dias prontos dentro de Barcelona abrem a lista: são passeios de um dia, sem sair da cidade.
  const { where } = usePlan(), inCity = where === 'barcelona'
  const city: CardData[] = !inCity ? [] : itineraries.filter(d => f.hit(`/tres-dias/${d.day}`, d.title, d.theme, 'um dia em Barcelona', ...d.stops.map(s => s.name)) && (!favs.on || fav.includes(`tres-dias/${d.day}`))).map(d => ({ ...dayCard(d), kicker: 'Um dia em Barcelona', title: `Um dia em Barcelona: ${d.title}` }))
  return (
    <>
      <PageHeader cover title="Passeios" sub="Roteiros prontos, em Barcelona e pela Catalunha" photo={heroOf('sitges')} counts={plansCount} />
      <div className="wrap lp lp-side">
        <PlanPicker />
        {inCity ? <FilterBar q={f.q} onQ={f.onQ} place="Roteiros de um dia" fav={favs} count={city.length} noun={['roteiro', 'roteiros']} clear={() => f.clear('onde')} empty={favs.on ? noFavourites : undefined} /> : <FilterBar q={f.q} onQ={f.onQ} place="Passeios"
          cats={{ label: 'O que você está a fim de fazer?', total: dayTrips.length, value: kind, onChange: v => f.set('tipo', v), items: regionCategories.map(c => ({ value: c.id, label: c.title, count: dayTrips.filter(t => kindsOf(t).includes(c.id)).length })).filter(c => c.count > 0) }}
          duration={f.pick('duracao', options(totals))} season={f.pick('epoca', options(seasons))} car={f.car} toggles={data.toggles} fav={favs} note={[(f.on('gratis') || f.on('ate15')) && 'transporte à parte', missing].filter(Boolean).join(' · ') || undefined} count={list.length + nights.length} noun={['passeio', 'passeios']}
          extra={<button type="button" className="chip" aria-expanded={levels} onClick={() => setLevels(!levels)}>Sem carro?</button>} clear={() => f.clear('onde')} empty={favs.on ? noFavourites : undefined} />}
        {levels && <div className="fb-panel lp-extra" id="niveis"><p className="label">Sem carro?</p><p>Em todo o guia usamos os mesmos quatro níveis:</p><ol className="levels">{([1, 2, 3, 4] as Access[]).map(n => <li key={n}>{access[n]}</li>)}</ol></div>}
        <Cards items={inCity ? city : [...list.map(outingCard), ...nights]} />
      </div>
    </>
  )
}

export function DayTripPage() {
  const { id = '' } = useParams()
  const t = dayTrips.find(x => x.id === id)
  const story = useStory(`passeio:${id}`)
  useTitle(t && `${t.title}, passeio de um dia`)
  if (!t) return <NotFound />
  const road = roads[`dia-${t.id}`]
  const place = t.place ? findPlace(t.place) : undefined
  const v = t.place ? verifiedOf(t.place) : undefined
  const infos = (t.info ?? [t.place === 'la-molina-masella' ? 'la-molina' : t.id]).filter(hasTransport)
  const { prev, next } = around(dayTrips, dayTrips.indexOf(t))
  const sure = (f: { text: string; source: string } | null | undefined, label?: string): InfoFact | null => (f ? { label, text: f.text, source: f.source, state: 'confirmado' } : null)
  const card = outingCard(t), route = outingDays(t)
  const inside = outingPlaces(t)
  const byCar = road && <CarInfo ids={infos} road={<>Ida e volta: {roadText(`dia-${t.id}`)}{t.stops.some(s => s.rail) && ', até Ribes de Freser'}.</>} />
  const info = {
    custo: [{ text: entryCost(routeVisits(t.id) ?? inside), state: 'estimado' as const }, sure(v?.price, 'Ingresso'), ...fareFacts(infos, true)],
    duracao: [{ text: `${totals[t.total]}, com a viagem.`, state: 'recomendacao' as const }, { label: 'No destino', text: `${t.there}.`, state: 'recomendacao' as const }],
    quando: [{ text: `${seasonText(t.seasons)}.`, state: 'recomendacao' as const }, sure(v?.hours, 'Horários')],
    carro: [{ text: `${access[t.access]}.`, state: 'recomendacao' as const }],
    reserva: [{ text: t.book, state: 'recomendacao' as const }, sure(v?.booking)],
    site: place && [...(place.website ? [{ url: place.website }] : []), ...('links' in place ? place.links as { url: string; label: string }[] : [])],
  }
  return (
    <Ficha key={t.id}
      header={{
        title: t.title, sub: 'Passeio de um dia, com saída e volta para casa', photo: outingPhoto(t),
        facts: <Quadro items={quadroDe({ tempo: totals[t.total], tempoMais: `No destino: ${t.there}`, custo: entryCost(routeVisits(t.id) ?? inside), carro: access[t.access], reserva: t.book })} />,
        crumbs: [{ to: '/passeios?onde=catalunha', label: 'Passeios' }],
        actions: { id: card.id, title: t.title, trip: { to: `/minha-viagem?roteiro=${t.id}`, kind: 'itinerario' }, first: <StartButton source={outingSource(t)} /> },
      }}
      summary={[t.summary]} story={story} kind="passeio"
      info={info} practical={<Pratico info={info} />}
      body={{
        title: 'Programação',
        content: (
          <>
            <DayRoute day={route[0]} of={t.title} fromHome />
            <Plan plan={t.plan} links={story?.links} />
            <p className="fine">Horários sugeridos para dar ritmo ao dia. Não são horários de transporte nem de abertura.</p>
          </>
        ),
      }}
      gallery={t.cover.startsWith('passeio-') && photoById(t.cover) !== outingPhoto(t) ? [photoById(t.cover)!] : undefined}
      arrive={(infos.length > 0 || road) && (
        <>
          {t.access >= 3 && byCar}
          <WaysList ids={infos}>{t.access >= 3 && byCar && <p className="how">De transporte público</p>}</WaysList>
          {t.access < 3 && byCar}
          <p className="fine">{checkedNote} Veja com atenção o horário da última volta.</p>
        </>
      )}
      tips={
        <DicasDe rows={[
          ['Atenção', t.care],
          road && t.access >= 3 && road.min >= 240 && ['Muita estrada', 'São mais de quatro horas ao volante em um dia. Se puder, durma uma noite fora.'],
          ['Se chover', t.rain],
          ['Com crianças', t.kids],
        ]} />
      }
      map={{
        label: `Mapa do passeio: ${t.title}`, extra: <KmlDownload name={t.title} days={route} />,
        pins: (t.pinOrder?.map(i => t.stops[i]) ?? t.stops).map((s, i) => ({ key: s.name, name: s.name, label: String(i + 1), lat: s.lat, lng: s.lng })),
        lines: road && t.access >= 3 ? [{ points: road.line }] : [],
        legend: road && t.access >= 3 ? [{ kind: 'walk', text: 'De carro' }] : undefined,
        fitZoom: t.stops.length > 1 ? 14 : 13, labelZoom: 9,
        seeOn: t.place ? `/catalunha/mapa?lugar=${t.place}` : undefined,
      }}
      taste={t.place ? tasteAt([t.place], t.seasons) : undefined}
      places={place && [placeCard(place)]}
      routes={t.place ? trips.filter(x => stopsOf(x).includes(t.place!)).slice(0, 4).map(tripCard) : undefined}
      prev={{ to: `/passeios/${prev.id}`, name: prev.title }}
      next={{ to: `/passeios/${next.id}`, name: next.title }}
    />
  )
}
