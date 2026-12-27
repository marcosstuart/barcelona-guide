import { ratingFact } from './ratings'
import type { CardData } from './components/Card'
import { cityCard } from './city-cards'
import { accessOf, accessText } from './data/access'
import { attractions } from './data/attractions'
import { beyond } from './data/beyond'
import type { Place } from './data/types'
import { heroOf } from './lib'
import { placeUrl } from './places'
import { plannerIds } from './cost'
import { driveTime } from './roads'
import { categoryOf, isFestival } from './region'

export const shortName = (name: string) => name.split(' — ')[0]

/** Cartão de um lugar, de Barcelona ou da Catalunha. `note` diz qual dos lugares da ficha interessa. */
export function placeCard(p: Place, note?: string): CardData {
  const a = attractions.find(x => x.id === p.id), b = beyond.find(x => x.id === p.id)
  if (a) return cityCard(a, note)
  return {
    to: placeUrl(p.id), title: p.name, text: p.description[0], photo: heroOf(p.id), id: p.id,
    kicker: note ?? (b && `${categoryOf(b).title}, ${b.region}`),
    facts: [ratingFact(p.id), p.priceTag, b && (isFestival(b) ? b.glance.season : b.glance.stay), accessOf[p.id] && accessText(p.id), accessOf[p.id] >= 3 && driveTime(plannerIds(p.id)[0] ?? p.id) && `cerca de ${driveTime(plannerIds(p.id)[0] ?? p.id)} de carro, só a ida`],
  }
}
