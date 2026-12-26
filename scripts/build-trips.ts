/** Distâncias por estrada dos dias de carro (servidor OSRM da FOSSGIS). Uso: npm run routes:trips */
import { writeFileSync } from 'node:fs'
import { attractions } from '../src/data/attractions.ts'
import { beyond } from '../src/data/beyond.ts'
import { dayTrips } from '../src/data/day-trips.ts'
import { trips, zones } from '../src/data/trips.ts'

const places = new Map([...attractions, ...beyond].map((p) => [p.id, p]))
// Partida genérica: a Plaça de Catalunya, nunca uma morada particular.
const centre = { lat: 41.387, lng: 2.17 }
const jobs = trips.flatMap((t) => t.days.map((d, i) => {
  const from = i && t.days[i - 1].sleep ? zones[t.days[i - 1].sleep!] : centre
  return { key: `${t.id}-${i + 1}`, drive: d.drive, points: [from, ...d.stops.map((s) => places.get(s)!), ...(d.spots ?? []), d.sleep ? zones[d.sleep] : centre] }
})).filter((j) => j.drive)
for (const t of dayTrips) jobs.push({ key: `dia-${t.id}`, drive: true, points: [centre, ...(t.pinOrder?.map((i) => t.stops[i]) ?? t.stops).filter((s) => !s.rail), centre] })
const out: Record<string, { m: number; min: number; line: [number, number][] }> = {}
for (const { key, points } of jobs) {
  const res = await fetch(`https://routing.openstreetmap.de/routed-car/route/v1/driving/${points.map((p) => `${p.lng},${p.lat}`).join(';')}?overview=simplified&geometries=geojson`, { headers: { 'User-Agent': 'city-guide-routes/1.0' }, signal: AbortSignal.timeout(10000) })
  if (!res.ok) throw new Error(`${res.status} ${key}`)
  const r = (await res.json()).routes[0]
  out[key] = { m: Math.round(r.distance), min: Math.round(r.duration / 60), line: r.geometry.coordinates.map(([x, y]: number[]) => [+y.toFixed(4), +x.toFixed(4)]) }
  console.log(key, Math.round(r.distance / 1000), 'km', Math.round(r.duration / 60), 'min')
  await new Promise((f) => setTimeout(f, 350))
}
writeFileSync('src/data/trips-lines.json', JSON.stringify(out) + '\n')
