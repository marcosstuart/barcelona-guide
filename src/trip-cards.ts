import type { CardData } from './components/Card'
import { access, type Access, type DayTrip } from './data/day-trips'
import type { BeyondRoute } from './data/beyond-routes'
import { nightsOf, seasons, type SeasonId, type Trip } from './data/trips'
import { routeVisits, ticketShort } from './cost'
import { heroOf, photoById } from './lib'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export const seasonText = (list: SeasonId[]) => (list.length ? list.map(s => seasons[s]).join(', ') : 'Todo o ano')
export const totals = { 'meio dia': 'Meio dia', 'dia inteiro': 'Dia inteiro', 'dia longo': 'Dia longo' }

/* Passeios de um dia */
const visited: Record<string, string[]> = {
  montblanc: ['montblanc', 'poblet'], 'santes-creus': ['santes-creus', 'valls'], 'besalu-garrotxa': ['besalu', 'garrotxa', 'santa-pau'], 'la-molina': ['la-molina-masella'],
  'colonia-guell': ['cripta-gaudi-colonia-guell'], penedes: ['sant-sadurni-d-anoia'], vic: ['placa-major-de-vic'], cardona: ['cardona', 'parque-cultural-da-montanha-de-sal'],
}
export const outingPlaces = (t: DayTrip) => visited[t.id] ?? (t.place ? [t.place] : [])
export const outingPhoto = (t: DayTrip) => heroOf(t.cover) ?? photoById(t.cover)
export const outingCard = (t: DayTrip): CardData => ({
  to: `/passeios/${t.id}`, title: t.title, kicker: `Passeio de um dia, ${seasonText(t.seasons).toLowerCase()}`, text: t.summary, photo: outingPhoto(t), id: `passeio/${t.id}`,
  facts: [ticketShort(routeVisits(t.id) ?? outingPlaces(t)), totals[t.total], access[t.access]],
})

/* Roteiros: o carro usa os mesmos quatro níveis do resto do guia. */
export const carLevel: Record<Trip['car'], Access> = { não: 1, recomendado: 3, sim: 4 }
export const stopsOf = (t: Trip) => t.days.flatMap(d => [...d.stops, ...(d.spots ?? []).flatMap(s => (s.place ? [s.place] : []))])
/** Visitas que entram na conta de ingressos: as mesmas da cópia no planejador. */
export const tripVisits = (t: Trip) => routeVisits(t.id) ?? stopsOf(t)
export const tripPhoto = (t: Trip) => heroOf(t.cover) ?? photoById(t.cover)
export const nightText = (t: Trip) => { const n = nightsOf(t).reduce((s, x) => s + x.nights, 0); return n ? `${n} ${n === 1 ? 'noite' : 'noites'} fora` : 'dormindo sempre em casa' }
export const tripCard = (t: Trip): CardData => ({
  to: `/roteiros/${t.id}`, title: t.title, kicker: `${cap(seasonText(t.seasons).toLowerCase())}, ${nightText(t)}`, text: t.summary, photo: tripPhoto(t), id: `roteiro/${t.id}`,
  facts: [ticketShort(tripVisits(t)), `${t.days.length} dias`, access[carLevel[t.car]]],
})

/* Ideias de roteiro na Catalunha, sem horários */
export const routeLevel = (r: BeyondRoute): Access => (/^Carro fortemente/.test(r.transport) ? 4 : r.mode === 'carro' ? 3 : r.mode === 'escolha' ? 2 : 1)
export const routeCard = (r: BeyondRoute): CardData => ({
  to: `/catalunha/rotas/${r.n}`, title: r.title, kicker: 'Roteiro na Catalunha, sem horários', text: r.steps.slice(0, 3).join(' '), photo: heroOf(r.places[0]), id: `rota/${r.n}`,
  facts: [ticketShort(r.places), r.duration.split(';')[0], access[routeLevel(r)]],
})
