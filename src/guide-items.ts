/** O que se marca no guia ("Já vi") e o que se guarda (favoritos), com o progresso por seção e por roteiro. Usado em /ja-vi e /favoritos. */
import { cityCard, dayCard } from './city-cards'
import { agendaPhotos, itemById, openDay, overnight, overnightText, startsIn, whenLine } from './agenda-view'
import { addToTrip } from './cost'
import { attractions } from './data/attractions'
import { beyond } from './data/beyond'
import { beyondRoutes } from './data/beyond-routes'
import { categories } from './data/categories'
import { dayTrips } from './data/day-trips'
import { dishes } from './data/food'
import { itineraries } from './data/itineraries'
import { museumPhoto, museums } from './data/museums'
import { elements, festaKey, festaUrl, festas, shortTraditions } from './data/festas'
import { trips } from './data/trips'
import type { Photo } from './data/types'
import { foodPhoto } from './food'
import { momentOf } from './moment'
import { heroOf, photoById } from './lib'
import { samePlace } from './saved'
import { outingCard, routeCard, stopsOf, totals, tripCard } from './trip-cards'

export type Item = { /** chave de favorito e de "Já vi", a mesma da ficha */ id: string; name: string; to: string; note: string; photo?: Photo }
export type SeenGroup = { id: string; title: string; verb: 'Já vi' | 'Já provei'; items: Item[] }

const short = (name: string) => name.split(' — ')[0]
// O mesmo que isFestival, de region.ts, sem os dados que só as fichas usam.
const festival = (b: (typeof beyond)[number]) => b.categories.includes('festas')

const city: Item[] = attractions.map(a => ({ id: a.id, name: a.name, to: cityCard(a).to, note: categories.find(c => c.id === a.category)!.short, photo: heroOf(a.id) }))
const museumList: Item[] = museums.map(m => ({ id: `museu/${m.id}`, name: short(m.name), to: `/museus#${m.id}`, note: m.closed ? `${m.area} · ${m.closed}` : m.area, photo: museumPhoto(m.id) }))
const outing = (t: (typeof dayTrips)[number]): Item => { const c = outingCard(t); return { id: c.id, name: c.title, to: c.to, note: `Passeio de um dia · ${totals[t.total]}`, photo: c.photo } }
const placeItem = (b: (typeof beyond)[number]): Item => ({ id: b.id, name: short(b.name), to: `/catalunha/${b.id}`, note: festival(b) ? b.glance.season ?? b.region : b.region, photo: heroOf(b.id) })
const away: Item[] = beyond.filter(b => !festival(b)).map(placeItem)
/** Como em /festas: de um lado as festas, do outro o que se vê nelas. A ficha "tradicoes" só reúne os elementos, que já vêm um a um. */
const feasts: Item[] = festas.map(f => ({ id: festaKey(f), name: f.name, to: festaUrl(f), note: f.when, photo: f.kind === 'lugar' ? heroOf(f.id) : photoById(`tradicao-${f.id}`) }))
const sights: Item[] = elements.map(id => ({ id: `tradicao/${id}`, name: shortTraditions.find(t => t.id === id)!.name, to: `/festas/${id}`, note: 'O que se vê nas festas', photo: photoById(`tradicao-${id}`) }))
const food: Item[] = dishes.map(d => ({ id: `prato/${d.id}`, name: short(d.name), to: `/comida/pratos#${d.id}`, note: d.group === 'barcelona' ? 'O ano todo' : 'De época', photo: photoById(`comida-${foodPhoto[d.id]}`) }))

/** Seções de "Já vi". Um passeio e o destino a que ele vai são um lugar só: aparece o destino, uma vez. */
export const seenGroups: SeenGroup[] = [
  { id: 'barcelona', title: 'Barcelona', verb: 'Já vi', items: city },
  { id: 'museus', title: 'Museus', verb: 'Já vi', items: museumList },
  { id: 'fora', title: 'Fora de Barcelona', verb: 'Já vi', items: [...away, ...dayTrips.filter(t => !samePlace[`passeio/${t.id}`]).map(outing)] },
  { id: 'festas', title: 'Festas', verb: 'Já vi', items: feasts },
  { id: 'elementos', title: 'O que se vê nas festas', verb: 'Já vi', items: sights },
  { id: 'pratos', title: 'Pratos para provar', verb: 'Já provei', items: food },
]

export type GuideRoute = { id: string; title: string; to: string; note: string; /** fichas por onde passa, cada uma uma vez */ places: string[]; /** chaves do botão "Já vi" das páginas do roteiro */ marks: string[] }
/** Sem "tradicoes", que só reúne as tradições: não é um lugar para marcar nas listas. */
const once = (list: string[]) => [...new Set(list)].filter(id => id !== 'tradicoes')
/** Os roteiros prontos, primeiro os três dias. Neles contam as paradas principais; opcionais e alternativas, não. */
export const guideRoutes: GuideRoute[] = [
  { id: 'tres-dias', title: 'Barcelona em três dias', to: '/tres-dias', note: '3 dias', places: once(itineraries.flatMap(d => d.stops.filter(s => s.kind === 'principal').map(s => s.placeId))), marks: itineraries.map(d => `tres-dias/${d.day}`) },
  ...trips.map(t => ({ id: `roteiro/${t.id}`, title: t.title, to: `/roteiros/${t.id}`, note: `${t.days.length} dias`, places: once(stopsOf(t)), marks: [`roteiro/${t.id}`] })),
  ...beyondRoutes.map(r => ({ id: `rota/${r.n}`, title: r.title, to: `/catalunha/rotas/${r.n}`, note: r.duration.split(';')[0], places: once(r.places), marks: [`rota/${r.n}`] })),
]

export type Progress = { done: number; total: number }
/** Quantas destas chaves estão marcadas. */
export const progressOf = (list: string[], seen: string[]): Progress => ({ done: list.filter(id => seen.includes(id)).length, total: list.length })

/** Sugestões: os lugares do roteiro de três dias (na numeração do guia, que começa pelos ícones), o resto de Barcelona, os destinos e os museus.
 *  Festas e pratos ficam de fora: dependem da data e da mesa. */
const first = new Set(guideRoutes[0].places)
const ranked = [...city.filter(i => first.has(i.id)), ...city.filter(i => !first.has(i.id)), ...seenGroups[2].items, ...museumList]
export const nextToSee = (seen: string[], n = 6) => ranked.filter(i => !seen.includes(i.id)).slice(0, n)

/** `trip`: endereço do planejador com este item, e se é um lugar (entra numa viagem) ou um roteiro (vira viagem). */
export type FavItem = Item & { /** imagem sem os tamanhos das fotos do guia */ thumb?: string; trip?: { to: string; kind: 'lugar' | 'itinerario' } }
export type FavGroup = { id: string; title: string; items: FavItem[] }
const withPlace = (i: Item): FavItem => { const to = addToTrip([i.id]); return { ...i, ...(to && { trip: { to, kind: 'lugar' as const } }) } }
const copy = (route: string) => ({ to: `/minha-viagem?roteiro=${route}`, kind: 'itinerario' as const })
const favGroups: FavGroup[] = [
  { id: 'barcelona', title: 'Barcelona', items: [...city.map(withPlace), ...museumList] },
  { id: 'fora', title: 'Fora de Barcelona', items: [...away.map(withPlace), ...dayTrips.map(t => ({ ...outing(t), trip: copy(t.id) }))] },
  { id: 'roteiros', title: 'Roteiros', items: [
    ...itineraries.map(d => { const c = dayCard(d); return { id: c.id, name: c.title, to: c.to, note: c.kicker!, photo: c.photo, trip: copy('barcelona-em-tres-dias') } }),
    ...trips.map(t => { const c = tripCard(t); return { id: c.id, name: c.title, to: c.to, note: `Roteiro · ${t.days.length} dias`, photo: c.photo, trip: copy(t.id) } }),
    ...beyondRoutes.map(r => { const c = routeCard(r), to = addToTrip(r.places, Math.max(...r.stops.map(s => s.day ?? 1))); return { id: c.id, name: c.title, to: c.to, note: c.kicker!, photo: c.photo, ...(to && { trip: { to, kind: 'itinerario' as const } }) } }),
  ] },
  { id: 'festas', title: 'Festas', items: feasts.map(i => (i.id.startsWith('tradicao/') ? i : withPlace(i))) },
  { id: 'elementos', title: 'O que se vê nas festas', items: [...beyond.filter(b => b.id === 'tradicoes').map(placeItem), ...sights] },
  { id: 'pratos', title: 'Pratos para provar', items: food },
]
/** As atividades da Agenda favoritas: quando é a próxima, ou que já terminou. A que saiu da lista continua aparecendo, para poder ser tirada. */
const agendaFavs = (fav: string[]): FavItem[] => {
  const now = momentOf(new Date())
  return [...new Set(fav)].filter(id => id.startsWith('agenda/')).map(id => {
    const e = itemById(id.slice(7)), day = e && openDay(e, now), last = e && overnight(e, now), p = agendaPhotos[id.slice(7)]
    const note = day ? [startsIn(e, now.date), last ? overnightText(e, last) : whenLine(e, day, ' · '), e.spot].filter(Boolean).join(' · ') : e ? `Já terminou · ${e.spot}` : 'Já terminou e saiu da Agenda'
    return { id, name: e?.title ?? 'Atividade da Agenda', to: `/${id}`, note, thumb: p && p.tipo !== 'sem-foto' ? p.arquivo : undefined }
  })
}
/** Os favoritos por tipo, sem os grupos vazios. Uma chave que o guia já não tem fica guardada, mas não aparece. */
export const favouritesOf = (fav: string[]): FavGroup[] => [...favGroups.map(g => ({ ...g, items: g.items.filter(i => fav.includes(i.id)) })), { id: 'agenda', title: 'Agenda', items: agendaFavs(fav) }].filter(g => g.items.length > 0)
