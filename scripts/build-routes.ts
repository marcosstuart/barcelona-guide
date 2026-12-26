/** Calcula os troços a pé (distância e traçado) com o servidor OSRM da FOSSGIS. Uso: npm run routes */
import { writeFileSync } from 'node:fs'
import { itineraries } from '../src/data/itineraries.ts'

const out: Record<string, { m: number; line: [number, number][] }> = {}
for (const it of itineraries)
  for (let i = 1; i < it.stops.length; i++) {
    const a = it.stops[i - 1], b = it.stops[i]
    if (b.leg?.mode !== 'pe') continue
    const url = `https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a.lng},${a.lat};${b.lng},${b.lat}?overview=simplified&geometries=geojson`
    const r = await fetch(url, { headers: { 'User-Agent': 'city-guide-routes/1.0' } })
    if (!r.ok) throw new Error(`${r.status} ${url}`)
    const route = (await r.json()).routes[0]
    out[`${it.day}-${i}`] = { m: Math.round(route.distance), line: route.geometry.coordinates.map(([x, y]: number[]) => [+y.toFixed(5), +x.toFixed(5)]) }
    // Portas vizinhas: se o roteador der uma volta de mais do triplo, vale a reta.
    const direct = Math.round(Math.hypot((b.lat - a.lat) * 111320, (b.lng - a.lng) * 111320 * Math.cos(a.lat * Math.PI / 180)))
    if (direct < 100 && route.distance > direct * 3) out[`${it.day}-${i}`] = { m: direct, line: [[a.lat, a.lng], [b.lat, b.lng]] }
    console.log(it.day, a.name, '→', b.name, Math.round(route.distance), 'm')
    await new Promise(r => setTimeout(r, 1000))
  }
writeFileSync('src/data/routes.json', JSON.stringify(out) + '\n')
