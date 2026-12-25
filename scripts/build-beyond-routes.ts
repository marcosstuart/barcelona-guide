/** Traçado e distância das rotas da Catalunha (servidor OSRM da FOSSGIS). Uso: npm run routes:beyond */
import { writeFileSync } from 'node:fs'
import { beyondRoutes } from '../src/data/beyond-routes.ts'

export type Leg = { from: number; to: number; m: number; line: [number, number][] }
const out: Record<number, Leg[]> = {}
for (const r of beyondRoutes) {
  if (r.mode !== 'pe' && r.mode !== 'carro') continue
  // Só se unem as paragens principais; opções e alternativas ficam como pontos soltos.
  const main = r.stops.map((s, i) => ({ s, i })).filter(({ s }) => !s.note)
  const [profile, path] = r.mode === 'pe' ? ['routed-foot', 'foot'] : ['routed-car', 'driving']
  out[r.n] = []
  for (let k = 1; k < main.length; k++) {
    const a = main[k - 1], b = main[k]
    const res = await fetch(`https://routing.openstreetmap.de/${profile}/route/v1/${path}/${a.s.lng},${a.s.lat};${b.s.lng},${b.s.lat}?overview=simplified&geometries=geojson`, { headers: { 'User-Agent': 'city-guide-routes/1.0' }, signal: AbortSignal.timeout(10000) })
    if (!res.ok) throw new Error(`${res.status} rota ${r.n}`)
    const route = (await res.json()).routes[0]
    out[r.n].push({ from: a.i, to: b.i, m: Math.round(route.distance), line: route.geometry.coordinates.map(([x, y]: number[]) => [+y.toFixed(5), +x.toFixed(5)]) })
    console.log(r.n, a.s.name, '→', b.s.name, Math.round(route.distance), 'm')
    await new Promise((f) => setTimeout(f, 600))
  }
}
writeFileSync('src/data/beyond-routes-lines.json', JSON.stringify(out) + '\n')
