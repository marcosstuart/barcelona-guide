/** Roteiros, passeios e "Três dias" do guia como dias de mapa, para os links e o arquivo do Google Maps (gmaps.ts). */
import { dayTrips, type DayTrip } from './data/day-trips.ts'
import { itineraries } from './data/itineraries.ts'
import stopsJson from './data/route-stops.json' with { type: 'json' }
import { tripPlans, type DayPlan } from './data/trip-plans.ts'
import { zones, type Trip } from './data/trips.ts'
import { centre, type MapDay, type MapPoint, type MapStop } from './gmaps.ts'

/** Gerado por scripts/build-route-stops.ts a partir da programação. */
const data = stopsJson as unknown as { lugares: Record<string, [string, number, number, string]>; roteiros: Record<string, string[][]>; passeios: Record<string, (number | null)[]> }

/** Hora e duração do passo; quando várias paradas dividem o passo, a duração é do conjunto. */
const timing = (plan: DayPlan | undefined, n: number | null | undefined, shared: boolean) => {
  const s = n === null || n === undefined ? undefined : plan?.steps[n]
  return s ? { time: /^\d/.test(s.at) ? s.at : undefined, stay: s.stay && (shared ? `${s.stay}, com as outras paradas deste horário` : s.stay) } : {}
}
const nuria = 'vall-de-nuria'
const ribes: MapPoint = { name: 'Ribes de Freser', lat: zones.ribes.lat, lng: zones.ribes.lng }

export function tripDays(t: Trip): MapDay[] {
  return t.days.map((d, i) => {
    const entry = tripPlans[t.id][i], plan = typeof entry === 'string' ? dayTrips.find(x => x.id === entry)!.plan : entry
    const list = data.roteiros[t.id][i].map(x => { const [p, step] = x.split('@'); return { p, n: parseInt(step), alt: step.endsWith('?') } })
    const slept = i ? t.days[i - 1].sleep : undefined, zone = (id: typeof slept): MapPoint => (id ? zones[id] : centre)
    // Num roteiro de carro, o dia que se faz de trem diz isso em "move".
    const by = d.drive || (t.car !== 'não' && !/\btrem\b/i.test(d.move)) ? 'driving' : 'transit'
    return {
      title: d.title, by, from: zone(slept), to: zone(d.sleep),
      stops: list.map(({ p, n, alt }): MapStop => {
        const [name, lat, lng, url] = data.lugares[p]
        return { name, lat, lng, url, ...timing(plan, Number.isNaN(n) ? null : n, list.filter(x => x.n === n).length > 1 && !alt), ...(alt ? { extra: 'alternativa' } : {}), ...(p === nuria && by === 'driving' ? { station: ribes } : {}) }
      }),
    }
  })
}

export function outingDays(t: DayTrip): MapDay[] {
  const steps = data.passeios[t.id], own = Object.values(data.lugares)
  return [{
    title: t.title, by: t.access >= 3 ? 'driving' : 'transit', from: centre, to: centre,
    stops: t.stops.map((s, i) => ({
      name: s.name, lat: s.lat, lng: s.lng, ...timing(t.plan, steps[i], steps.filter(n => n === steps[i]).length > 1),
      // A página do próprio lugar, se o guia a tem; senão, a do passeio.
      url: own.find(l => Math.abs(l[1] - s.lat) < 0.0005 && Math.abs(l[2] - s.lng) < 0.0005)?.[3] ?? `/passeios/${t.id}`,
    })),
  }]
}

export const threeDays = 'Barcelona em três dias'
export const cityDays = (): MapDay[] => itineraries.map(d => {
  let alt = 0
  return {
    title: d.title, by: 'transit',
    stops: d.stops.map(s => ({ name: s.name, lat: s.lat, lng: s.lng, stay: s.time, url: `/lugar/${s.placeId}`, ...(s.kind === 'principal' ? {} : { extra: s.kind === 'opcional' ? 'opcional' : `alternativa ${'AB'[alt++]}` }) })),
  }
})
