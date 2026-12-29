/**
 * Inventário do «Começar o roteiro»: uma linha por página que tem de ter o botão, com a sequência de telas esperada.
 * Lê só os dados (não o código das páginas), para a auditoria comparar duas contas independentes.
 * Regra: em cada dia, sair de casa, cada parada (a ficha e, depois, um ponto de «O que ver» por tela) e voltar para casa.
 * Uso: node scripts/inventario-comecar.ts > arquivo.json
 *      node scripts/inventario-comecar.ts --conferir   (na geração do site: para se uma página sumiu, apareceu ou mudou de número de telas sem registro)
 *      node scripts/inventario-comecar.ts --gravar     (registra de propósito o número de telas de cada página em scripts/comecar-esperado.json)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { attractions } from '../src/data/attractions.ts'
import { beyond } from '../src/data/beyond.ts'
import { dayTrips, outingVisits } from '../src/data/day-trips.ts'
import { trips, zones } from '../src/data/trips.ts'
import { traditions } from '../src/data/traditions.ts'
import { beyondRoutes } from '../src/data/beyond-routes.ts'
import { itineraries } from '../src/data/itineraries.ts'
import type { Place, SightFile } from '../src/data/types.ts'

const data = join(import.meta.dirname, '../src/data')
const places = new Map<string, Place>([...attractions, ...beyond].map(p => [p.id, p]))
const short = (n: string) => n.split(' — ')[0]
const extras = (id: string) => { const f = join(data, 'sights', `${id}.json`); return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as SightFile).extras?.length ?? 0 : 0 }
type Stop = { id?: string; festa?: string; name: string; pts: number }
type Day = { stops: Stop[]; sleep?: string }
export type Tela = { k: 'casa' | 'parada' | 'ponto'; t?: string }
const ficha = (id: string): Stop => ({ id, name: short(places.get(id)!.name), pts: places.get(id)!.see.length + extras(id) })
const solta = (name: string): Stop => ({ name, pts: 0 })
const uniq = (list: Stop[]) => list.filter((s, i) => !s.id || list.findIndex(x => x.id === s.id) === i)
const telas = (days: Day[]): Tela[] => days.flatMap((d, i) => [
  { k: 'casa' as const, t: `Sair de ${days[i - 1]?.sleep ?? 'casa'}` },
  ...d.stops.flatMap(s => [{ k: 'parada' as const, t: s.name }, ...Array.from({ length: s.pts }, () => ({ k: 'ponto' as const }))]),
  { k: 'casa' as const, t: d.sleep ? `Dormir em ${d.sleep}` : 'Voltar para casa' },
])
const row = (id: string, tipo: string, url: string, nome: string, origem: string, days: Day[]) => ({ id, tipo, url, nome, origem, dias: days.length, paradas: days.reduce((n, d) => n + d.stops.length, 0), pontos: days.reduce((n, d) => n + d.stops.reduce((m, s) => m + s.pts, 0), 0), telas: telas(days) })

const zone = (z?: string) => (z ? zones[z as keyof typeof zones].name.split(',')[0] : undefined)
const tresDias: Day[] = itineraries.map(x => ({ stops: uniq(x.stops.filter(s => places.has(s.placeId)).map(s => ficha(s.placeId))) }))
export const inventario = [
  ...attractions.map(p => row(`lugar/${p.id}`, 'ficha Barcelona', `lugar/${p.id}`, short(p.name), 'src/data/attractions.ts', [{ stops: [ficha(p.id)] }])),
  ...beyond.map(p => row(`lugar/${p.id}`, 'ficha Catalunha', `catalunha/${p.id}`, short(p.name), 'src/data/beyond.ts', [{ stops: [ficha(p.id)] }])),
  ...traditions.map(t => row(`festa/${t.id}`, 'ficha festa', `festas/${t.id}`, t.name.replace(/^(.+?) \((.+)\)$/, '$1'), 'src/data/traditions.ts', [{ stops: [{ festa: t.id, name: t.name.replace(/^(.+?) \((.+)\)$/, '$1'), pts: t.ver.length }] }])),
  ...dayTrips.map(t => { const ids = (outingVisits[t.id] ?? (t.place ? [t.place] : [])).filter(s => places.has(s)); return row(`passeio/${t.id}`, 'passeio', `passeios/${t.id}`, t.title, 'src/data/day-trips.ts', [{ stops: ids.length ? ids.map(ficha) : t.stops.map(s => solta(s.name)) }]) }),
  ...trips.map(t => row(`roteiro/${t.id}`, 'roteiro', `roteiros/${t.id}`, t.title, 'src/data/trips.ts', t.days.map(d => { const st = uniq([...d.stops.filter(s => places.has(s)).map(ficha), ...(d.spots ?? []).map(s => (s.place && places.has(s.place) ? ficha(s.place) : solta(s.name)))]); return { sleep: zone(d.sleep), stops: st.length ? st : [solta(d.title)] } }))),
  ...itineraries.map(x => row('dias', 'Barcelona em três dias', `tres-dias/${x.day}`, `Barcelona em três dias: dia ${x.day}`, 'src/data/itineraries.ts', tresDias)),
  ...beyondRoutes.map(r => { const st = uniq(r.places.filter(s => places.has(s)).map(ficha)); return row(`rota/${r.n}`, 'rota da Catalunha', `catalunha/rotas/${r.n}`, r.title, 'src/data/beyond-routes.ts', [{ stops: st.length ? st : [solta(r.title)] }]) }),
]
if (import.meta.main) {
  const lock = join(import.meta.dirname, 'comecar-esperado.json'), now = Object.fromEntries(inventario.map(x => [x.url, x.telas.length]))
  if (process.argv.includes('--gravar')) { writeFileSync(lock, `${JSON.stringify(now, null, 1)}\n`); console.log(`Registradas ${inventario.length} páginas e ${inventario.reduce((n, x) => n + x.telas.length, 0)} telas.`) }
  else if (process.argv.includes('--conferir')) {
    const was = JSON.parse(readFileSync(lock, 'utf8')) as Record<string, number>
    const diff = [...Object.keys(was).filter(u => !(u in now)).map(u => `${u}: saiu do inventário`), ...Object.keys(now).filter(u => !(u in was)).map(u => `${u}: página nova, sem registro`), ...Object.keys(now).filter(u => u in was && was[u] !== now[u]).map(u => `${u}: ${now[u]} telas, registradas ${was[u]}`)]
    const vazias = inventario.filter(x => x.telas.length < 3 || !x.paradas).map(x => `${x.url}: sem nenhuma parada para percorrer`)
    if (diff.length || vazias.length) { console.error(`«Começar o roteiro» fora do registrado (${diff.length + vazias.length}):\n${[...diff, ...vazias].join('\n')}\nSe a mudança de conteúdo é de propósito, rode: node scripts/inventario-comecar.ts --gravar`); process.exit(1) }
    console.log(`«Começar o roteiro»: ${inventario.length} páginas e ${inventario.reduce((n, x) => n + x.telas.length, 0)} telas, como registrado.`)
  }
  else console.log(JSON.stringify(inventario))
}
