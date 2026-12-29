import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Stars } from '../components/Stars'
import { ratings } from '../ratings'
import { placeCard, shortName } from '../cards'
import { dayCard } from '../city-cards'
import { Ficha, around } from '../components/Ficha'
import { googleMaps } from '../components/MapBlock'
import { Notice } from '../components/Notice'
import type { Info } from '../components/PracticalInfo'
import { Dicas, Mais, Ponto, Pontos, Pratico, Quadro } from '../components/Molde'
import { StartButton, placeSource } from '../run'
import { TrailList } from '../components/TrailList'
import { Ways, WaysList, fareFacts, hasTransport, transitIds } from '../components/Transport'
import { Blocks } from '../components/ui'
import { WalkMap, walkTitle } from '../components/WalkMap'
import { addToTrip, modeOf, plannerIds } from '../cost'
import { driveTime } from '../roads'
import { separatePoints } from '../data/access'
import { attractions } from '../data/attractions'
import { beyond, type BeyondPlace } from '../data/beyond'
import { beyondRoutes } from '../data/beyond-routes'
import { categories } from '../data/categories'
import { access, dayTripOf } from '../data/day-trips'
import { itineraries } from '../data/itineraries'
import { useFichaData } from '../data/ficha'
import cityJson from '../data/practical/city.json'
import { trips } from '../data/trips'
import type { Attraction, Place, TransitOption } from '../data/types'
import { galleryOf, heroOf, useTitle } from '../lib'
import { findPlace, placeUrl } from '../places'
import { carLabel, categoryOf, isFestival, verifiedOf, type Fact } from '../region'
import { outingCard, routeCard, stopsOf, tripCard } from '../trip-cards'
import { linkedOf, neighbours } from '../festa-cards'
import { festaOf } from '../data/festas'
import { NotFound } from './NotFound'
import { tasteAt } from '../food'

type City = { price: Fact; hours: Fact; metro: Fact; booking: Fact; stops?: TransitOption[]; visit: string; notes: { text: string; source: string | null }[]; pending: string[]; website?: string | null }
const city = cityJson as unknown as Record<string, City>

const checked = (f: Fact | undefined, label?: string) => f && { label, text: f.text, source: f.source, state: f.state ?? ('confirmado' as const) }

function cityInfo(place: Attraction): Info {
  const c = city[place.id], mode = modeOf(place.id)
  return {
    custo: [
      checked(c?.price) ?? { text: `${place.priceTag}.`, state: 'estimado' },
      mode?.modo === 'ambos' && { label: 'Só por fora', text: `grátis. ${mode.foraNota ?? ''}`, state: 'recomendacao' },
    ],
    duracao: [c && { text: `${c.visit}.`, state: 'recomendacao' }, mode?.modo === 'ambos' && !!mode.foraMin && { label: 'Só por fora', text: `cerca de ${mode.foraMin} min.`, state: 'recomendacao' }],
    quando: [checked(c?.hours, 'Horários')],
    carro: [{ text: `${access[1]}.`, state: 'recomendacao' }],
    reserva: [checked(c?.booking)],
    site: place.website ? [{ url: place.website }] : c?.website ? [{ url: c.website }] : undefined,
    more: { custo: <Blocks blocks={place.cost} />, reserva: <Blocks blocks={place.booking} /> },
    pending: c?.pending,
  }
}

function awayInfo(place: BeyondPlace): Info {
  const v = verifiedOf(place.id), g = place.glance, car = carLabel(place)
  return {
    festival: isFestival(place),
    custo: [checked(v?.price) ?? { text: `${place.priceTag}.`, state: 'estimado' }, ...(isFestival(place) ? [] : fareFacts(transitIds(place.id), !v?.price))],
    duracao: [g.stay && { text: `${g.stay}.`, state: 'recomendacao' }, place.overnight && { text: 'Pernoite recomendado.', state: 'recomendacao' }],
    quando: [checked(v?.season), g.season && { label: v?.season ? 'Em resumo' : undefined, text: `${g.season}.`, state: 'recomendacao' }, checked(v?.hours, 'Horários')],
    carro: [car && { text: `${car}.`, state: 'recomendacao' }, g.transport && g.transport !== 'Transporte público' && !car?.includes(g.transport) && { label: 'Transporte recomendado', text: `${g.transport}.`, state: 'recomendacao' }],
    reserva: [checked(v?.booking)],
    site: [...(place.website ? [{ url: place.website }] : []), ...place.links],
    more: { custo: <Blocks blocks={place.cost} />, reserva: <Blocks blocks={place.booking} /> },
    pending: v?.pending,
  }
}

export default function PlacePage() {
  const { id = '' } = useParams()
  return <PlaceFicha id={id} />
}

/** Um ponto de «O que ver» da ficha, numa tela só: para o roteiro em andamento. */
export function PlacePonto({ id, i }: { id: string; i: number }) {
  const place = findPlace(id), away = beyond.find(b => b.id === id)
  const { sights, extras = [], photos, molde } = useFichaData(id)
  if (!place) return null
  return <Ponto i={i} items={place.see} sights={sights} extras={extras} photos={photos} molde={molde} seeGroups={away?.seeGroups} about={away && isFestival(away) ? 'Sobre' : 'A história'} />
}

/** A ficha de um lugar. `embed`: dentro de um roteiro em andamento, sem trilha nem "anterior e próximo", e com o botão de seguir. */
export function PlaceFicha({ id, embed }: { id: string; embed?: { kicker: string; first: ReactNode } }) {
  const place = findPlace(id)
  const { sights, extras = [], trails, photos, walk, molde } = useFichaData(id)
  useTitle(embed ? undefined : place?.name)
  if (!place) return <NotFound />

  const inCity = attractions.find(a => a.id === id)
  const away = beyond.find(b => b.id === id)
  const list: Place[] = inCity ? attractions : beyond
  const feast = festaOf(id), isFeast = !!away && isFestival(away), linked = linkedOf(id)
  const near = around(list, list.findIndex(a => a.id === id))
  const { prev, next } = feast ? neighbours(id) : { prev: { to: placeUrl(near.prev.id), name: near.prev.name }, next: { to: placeUrl(near.next.id), name: near.next.name } }
  const group = away && categoryOf(away)
  const cat = inCity && categories.find(c => c.id === inCity.category)
  const points = separatePoints[id]
  const c = city[id], v = verifiedOf(id)
  const trip = addToTrip([id])
  const steps = c?.stops ? <Ways options={c.stops} abas={molde?.abas} /> : c?.metro && <p>{c.metro.text} <a className="src" href={c.metro.source} target="_blank" rel="noreferrer">Fonte</a></p>
  const ids = transitIds(id).filter(hasTransport)
  const general = v?.transport ? <p>{v.transport.text} <a className="src" href={v.transport.source} target="_blank" rel="noreferrer">Fonte</a></p> : away?.glance.transport && <p>{away.glance.transport}.</p>

  return (
    <Ficha key={id}
      happens={embed ? undefined : id}
      header={{
        title: feast?.name ?? place.name,
        photo: heroOf(id),
        tag: molde ? undefined : place.priceTag,
        rating: ratings[id] && <Stars id={id} explain />,
        sub: cat ? cat.title : isFeast ? feast ? `Festa · ${feast.where} · ${feast.when[0].toLowerCase()}${feast.when.slice(1)}` : 'O que você vê nas festas' : away && [group?.title, away.region, away.km && `cerca de ${away.km} km de Barcelona por estrada${driveTime(plannerIds(id)[0] ?? id) ? ` (cerca de ${driveTime(plannerIds(id)[0] ?? id)} de carro, só a ida)` : ''}`].filter(Boolean).join(' · '),
        kicker: embed?.kicker,
        crumbs: embed ? undefined : cat ? [{ to: '/lugares', label: 'Barcelona' }] : isFeast ? [{ to: '/museus', label: 'Cultura' }, { to: '/festas', label: 'Festas' }] : [{ to: '/catalunha', label: 'Catalunha' }],
        facts: molde && <Quadro items={molde.quadro} />,
        actions: { id, title: place.name, maps: points || (away && isFestival(away)) ? undefined : googleMaps(place), trip: !embed && trip ? { to: trip, kind: 'lugar' } : undefined, first: embed?.first ?? <StartButton source={placeSource(id)} /> },
      }}
      summary={place.description}
      info={inCity ? cityInfo(inCity) : awayInfo(away!)}
      practical={<Pratico info={inCity ? cityInfo(inCity) : awayInfo(away!)} molde={molde} />}
      linked={linked}
      body={{
        title: 'O que ver ou fazer', count: place.see.length + extras.length,
        content: <Pontos items={place.see} sights={sights} extras={extras} photos={photos} molde={molde} seeGroups={away?.seeGroups} about={isFeast ? 'Sobre' : 'A história'} />,
      }}
      trails={trails.length > 0 && { count: trails.length, content: <TrailList trails={trails} photos={photos} /> }}
      gallery={galleryOf(id)}
      arrive={inCity ? steps : (v?.transport || away!.glance.transport || ids.length || points) && (
        <>
          {points ? (
            <>
              {general}
              <p>Esta página reúne lugares que ficam longe uns dos outros. Escolha antes de sair.</p>
              {points.map((p, n) => (
                <div key={p.name} className="point">
                  <h3>{n + 1}. {p.name}</h3>
                  <p>{p.how} <a href={googleMaps(p)} target="_blank" rel="noreferrer">Abrir no Google Maps</a></p>
                  {p.transport && <Ways id={p.transport} />}
                </div>
              ))}
            </>
          ) : ids.length ? <WaysList ids={ids} abas={molde?.abas}>{general}</WaysList> : general}
        </>
      )}
      tips={(!!molde?.dicas?.length || !!molde?.datas?.length || !!c?.notes.length || away?.glance.effort || (away && isFestival(away))) && (
        <Dicas molde={molde}>
          {away?.glance.effort && <Notice kind="atencao" title="Esforço e segurança">{away.glance.effort}</Notice>}
          {away && isFestival(away) && <Notice kind="confirmar" title="Datas">Período habitual. Confirme as datas e a programação oficial de cada edição.</Notice>}
          {c?.notes.map(n => <Notice key={n.text}>{n.text} {n.source && <a className="src" href={n.source} target="_blank" rel="noreferrer">Fonte</a>}</Notice>)}
        </Dicas>
      )}
      walk={walk && { title: walkTitle(walk), content: <WalkMap count={place.see.length} walk={walk} place={shortName(place.name)} url={placeUrl(id)} sights={sights} extras={extras} seeOn={`${inCity ? '/mapa' : '/catalunha/mapa'}?lugar=${id}`} /> }}
      map={{
        label: `Mapa: ${place.name}`,
        fitZoom: inCity ? 15 : 11,
        note: place.areaNote && `${place.areaNote}.`,
        pins: points ? points.map((p, n) => ({ key: p.name, name: p.name, label: String(n + 1), lat: p.lat, lng: p.lng })) : [{ key: id, name: shortName(place.name), label: '•', lat: place.lat, lng: place.lng }],
        seeOn: `${inCity ? '/mapa' : '/catalunha/mapa'}?lugar=${id}`,
      }}
      history={<Mais text={place.history} prose />}
      taste={tasteAt([id])}
      places={place.nearby.filter(n => !linked.some(l => l.cards.some(c => c.id === n))).map(findPlace).filter(p => !!p).map(p => placeCard(p, place.nearbyNote?.[p.id]))}
      routes={[
        ...itineraries.filter(d => d.stops.some(s => s.placeId === id)).map(dayCard),
        ...dayTripOf(id).map(outingCard),
        ...trips.filter(t => stopsOf(t).includes(id)).slice(0, 3).map(tripCard),
        ...beyondRoutes.filter(r => r.places.includes(id)).map(routeCard),
      ]}
      prev={embed ? undefined : prev}
      next={embed ? undefined : next}
    />
  )
}
