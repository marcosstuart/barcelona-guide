import { ratingFact } from './ratings'
import type { CardData } from './components/Card'
import { access } from './data/day-trips'
import { itineraries, type Itinerary } from './data/itineraries'
import cityJson from './data/practical/city.json'
import { categories } from './data/categories'
import type { Attraction } from './data/types'
import { ticketShort, type Visit } from './cost'
import { heroOf, photoById } from './lib'

const visitTime = cityJson as unknown as Record<string, { visit: string }>

/** Cartões de Barcelona. À parte de cards.ts para a página inicial não carregar as fichas da Catalunha. */
export const cityCard = (a: Attraction, note?: string): CardData => ({
  to: `/lugar/${a.id}`, title: a.name, text: a.description[0], photo: heroOf(a.id), id: a.id,
  kicker: note ?? categories.find(c => c.id === a.category)!.short,
  facts: [ratingFact(a.id), a.priceTag, visitTime[a.id]?.visit.split(';')[0], access[1]],
})

export const dayVisits = (d: Itinerary): Visit[] => {
  const inside = d.stops.filter(s => s.visit !== 'exterior' && s.kind === 'principal')
  return inside.map(s => ({ id: s.placeId, both: s.visit === 'ambos', ...(s.fora ? { out: true } : {}) }))
}
export const dayCard = (d: Itinerary): CardData => ({
  to: `/tres-dias/${d.day}`, title: d.title, kicker: `Barcelona em três dias, dia ${d.day}`, text: d.theme, photo: photoById(d.photoId), id: `tres-dias/${d.day}`,
  facts: [ticketShort(dayVisits(d)), d.duration.replace(/^Cerca de /, '').split(',')[0], access[1]],
})
export const threeDaysCard = (): CardData => ({
  to: '/tres-dias', title: 'Barcelona em três dias, passo a passo', text: 'Centro histórico, Gaudí e Montjuïc, com cada parada no mapa, tempos e pausas.', photo: photoById(itineraries[0].photoId), id: 'tres-dias/1',
  facts: [ticketShort(itineraries.flatMap(dayVisits)), '3 dias', access[1]],
})
