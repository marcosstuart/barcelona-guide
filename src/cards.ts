import type { CardData } from './components/Card'
import { accessOf, accessText } from './data/access'
import { attractions } from './data/attractions'
import { beyond } from './data/beyond'
import { categories } from './data/categories'
import { access } from './data/day-trips'
import { itineraries, type Itinerary } from './data/itineraries'
import cityJson from './data/practical/city.json'
import type { Place } from './data/types'
import { ticketShort, type Visit } from './cost'
import { heroOf, photoById, placeUrl } from './lib'
import { categoryOf, isFestival } from './region'

const visitTime = cityJson as unknown as Record<string, { visit: string }>
export const shortName = (name: string) => name.split(' — ')[0]

/** Cartão de um lugar, de Barcelona ou da Catalunha. `note` diz qual dos lugares da ficha interessa. */
export function placeCard(p: Place, note?: string): CardData {
  const a = attractions.find(x => x.id === p.id), b = beyond.find(x => x.id === p.id)
  return {
    to: placeUrl(p.id), title: p.name, text: p.description[0], photo: heroOf(p.id), id: p.id,
    kicker: note ?? (a ? categories.find(c => c.id === a.category)!.short : b && `${categoryOf(b).title}, ${b.region}`),
    facts: a
      ? [p.priceTag, visitTime[p.id]?.visit.split(';')[0], accessText(p.id) ?? access[1]]
      : [p.priceTag, b && (isFestival(b) ? b.glance.season : b.glance.stay), accessOf[p.id] && accessText(p.id)],
  }
}

export const dayVisits = (d: Itinerary): Visit[] => {
  const inside = d.stops.filter(s => s.visit !== 'exterior' && s.kind === 'principal')
  return inside.map(s => ({ id: s.placeId, both: s.visit === 'ambos' }))
}
export const dayCard = (d: Itinerary): CardData => ({
  to: `/tres-dias/${d.day}`, title: d.title, kicker: `Barcelona em três dias, dia ${d.day}`, text: d.theme, photo: photoById(d.photoId), id: `tres-dias/${d.day}`,
  facts: [ticketShort(dayVisits(d)), d.duration.replace(/^Cerca de /, '').split(',')[0], access[1]],
})
export const threeDaysCard = (): CardData => ({
  to: '/tres-dias', title: 'Barcelona em três dias, passo a passo', text: 'Centro histórico, Gaudí e Montjuïc, com cada parada no mapa, tempos e pausas.', photo: photoById(itineraries[0].photoId), id: 'tres-dias/1',
  facts: [ticketShort(itineraries.flatMap(dayVisits)), '3 dias', access[1]],
})
