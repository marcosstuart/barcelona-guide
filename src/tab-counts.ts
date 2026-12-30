import { dayTrips } from './data/day-trips'
import { itineraries } from './data/itineraries'
import { museums } from './data/museums'
import { festas } from './data/festas'
import { dishes, foodRegions } from './data/food'
import { trips } from './data/trips'

/** A quantidade que cada aba mostra, como no mock: "Museus 24 · Festas 13", "De um dia 18 · Roteiros 29". */
export const plansCount = { '/passeios': dayTrips.length + itineraries.length, '/roteiros': trips.length }
export const cultureCount = { '/museus': museums.length, '/festas': festas.length, '/comida': dishes.length + foodRegions.length }
