/** Como cada página do guia vira um roteiro para seguir: as paradas de cada dia, na ordem. O motor é um só (src/run.tsx e src/pages/Run.tsx). */
import { outingVisits, dayTrips, type DayTrip } from './data/day-trips'
import { zones, type Trip } from './data/trips'
import { tripPlans, type DayPlan } from './data/trip-plans'
import { itineraries } from './data/itineraries'
import type { BeyondRoute } from './data/beyond-routes'
import { findPlace } from './places'
import type { RunSource, RunStop } from './run'

const ficha = (id: string): RunStop => ({ id, name: findPlace(id)!.name.split(' — ')[0] })
/** A mesma ficha não entra duas vezes no mesmo dia. */
const uniq = (list: RunStop[]) => list.filter((s, i) => !s.id || list.findIndex(x => x.id === s.id) === i)
/** Marca as paradas que o roteiro dá como alternativas entre si: o percurso passa por todas, dizendo que se escolhe uma. */
const alts = (list: RunStop[], ids: string[] = []) => { const names = list.filter(s => s.id && ids.includes(s.id)).map(s => s.name); return names.length > 1 ? list.map(s => (s.id && ids.includes(s.id) ? { ...s, tag: 'alternativa' as const, note: `Alternativa: o roteiro pede para escolher uma entre ${names.join(' e ')}. Não é para fazer todas.` } : s)) : list }
const planOf = (p?: DayPlan) => p?.steps.map(s => `${s.at} · ${s.what}${s.stay ? ` (${s.stay})` : ''}`)

/** Passeio de um dia: as fichas visitadas; sem ficha, os pontos do passeio. */
export function outingSource(t: DayTrip): RunSource {
  const ids = (outingVisits[t.id] ?? (t.place ? [t.place] : [])).filter(s => findPlace(s)), back = `/passeios/${t.id}`
  return { src: `passeio/${t.id}`, name: t.title, back, days: [{ title: t.title, plan: planOf(t.plan), stops: ids.length ? ids.map(ficha) : t.stops.map(s => ({ name: s.name, url: back, text: t.summary, at: [s.lat, s.lng] })) }] }
}

/** Roteiro de vários dias: em cada dia, as fichas e os lugares sem ficha; um dia sem paradas fica com o próprio dia como parada, para nenhum ser pulado. */
export function tripSourceOf(t: Trip): RunSource {
  const back = `/roteiros/${t.id}`
  return {
    src: `roteiro/${t.id}`, name: t.title, back,
    days: t.days.map((d, i) => {
      const entry = tripPlans[t.id]?.[i], url = `${back}#dia-${i + 1}`
      const stops = alts(uniq([...d.stops.filter(s => findPlace(s)).map(ficha), ...(d.spots ?? []).map((s): RunStop => (s.place && findPlace(s.place) ? ficha(s.place) : { name: s.name, url, text: d.text, at: [s.lat, s.lng] }))]), d.pick)
      return { title: d.title, sleep: d.sleep ? zones[d.sleep].name.split(',')[0] : undefined, plan: planOf(typeof entry === 'string' ? dayTrips.find(x => x.id === entry)?.plan : entry), stops: stops.length ? stops : [{ name: d.title, url, text: d.text }] }
    }),
  }
}

/** Barcelona em três dias: o mesmo roteiro, aberto de qualquer um dos três dias. */
export const daysSource = (): RunSource => ({ src: 'dias', name: 'Barcelona em três dias', back: '/tres-dias', days: itineraries.map(x => {
    // Uma ficha é opcional ou alternativa só quando todos os passos do dia nessa ficha o são.
    const kindOf = (id: string) => { const k = x.stops.filter(s => s.placeId === id).map(s => s.kind); return k.includes('principal') ? undefined : k.includes('alternativa') ? 'alternativa' as const : 'opcional' as const }
    const stops = uniq(x.stops.filter(s => findPlace(s.placeId)).map(s => ficha(s.placeId))).map(s => ({ ...s, tag: kindOf(s.id!) }))
    return { title: x.title, stops: alts(stops, stops.filter(s => s.tag === 'alternativa').map(s => s.id!)).map(s => (s.tag === 'opcional' ? { ...s, note: 'Opcional: o roteiro deixa esta parada para quem tiver tempo e vontade.' } : s)) }
  }) })

/** Rota da Catalunha, sem horários: as fichas da rota, na ordem. */
export function routeSource(r: BeyondRoute): RunSource {
  const back = `/catalunha/rotas/${r.n}`, stops = uniq(r.places.filter(s => findPlace(s)).map(ficha))
  return { src: `rota/${r.n}`, name: r.title, back, days: [{ title: r.title, stops: stops.length ? stops : [{ name: r.title, url: back }] }] }
}
