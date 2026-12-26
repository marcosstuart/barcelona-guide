/** Busca do guia inteiro. Carregado só quando alguém busca: ver useIndex em FilterBar.tsx e pages/Search.tsx. */
import trilhas from 'virtual:trilhas'
import { attractions } from './data/attractions'
import { beyond } from './data/beyond'
import { beyondRoutes } from './data/beyond-routes'
import { dayTrips } from './data/day-trips'
import { dishes, drinks, experiences, firstTastes, foodCalendar, foodRegions, products, sweets, type FoodItem } from './data/food'
import { itineraries } from './data/itineraries'
import { museumTypes, museums } from './data/museums'
import cityJson from './data/practical/city.json'
import { areas, tips } from './data/practical-tips'
import storiesJson from './data/stories.json'
import { traditions } from './data/traditions'
import { tripPlans } from './data/trip-plans'
import { seasons, trips } from './data/trips'
import type { SightFile } from './data/types'
import { itemId } from './components/Taste'
import { normalise, words } from './lib'
import { findPlace, placeUrl } from './places'
import { isFestival, verifiedOf } from './region'
import { seeId } from './slug'

export const groups = ['Lugares em Barcelona', 'Catalunha', 'Festas', 'O que ver ou fazer', 'Trilhas', 'Passeios', 'Roteiros', 'Museus', 'Comida', 'Tradições', 'Dicas'] as const
export type Doc = { group: (typeof groups)[number]; title: string; sub?: string; to: string; lines: string[] }
type Ready = Doc & { name: string; body: string }

const skip = new Set(['id', 'photo', 'photoId', 'cover', 'url', 'href', 'to', 'source', 'sources', 'fontes', 'website', 'infoUrl', 'place', 'placeId', 'kind', 'visit', 'categories', 'themes', 'nearby', 'info', 'festasDoGuia', 'lugaresDoGuia', 'state'])
/** Todos os textos de um dado, sem endereços nem identificadores. */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '')]
  if (Array.isArray(v)) return v.flatMap(strings)
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => (skip.has(k) ? [] : strings(x)))
  return []
}

const files = Object.values(import.meta.glob<{ default: SightFile }>('./data/sights/*.json', { eager: true })).map(f => f.default)
const stories = storiesJson as Record<string, unknown>
const city = cityJson as Record<string, unknown>
const story = (key: string) => { const { links: _, ...text } = (stories[key] ?? {}) as { links?: unknown }; return strings(text) }
const placeNames = (ids: string[]) => ids.map(id => findPlace(id)?.name ?? '')
const items = (list: FoodItem[], sub: string, page: string): Doc[] => list.map(i => ({ group: 'Comida', title: i.name, sub, to: `${page}#${itemId(i.name)}`, lines: strings(i.text) }))

const docs: Doc[] = [
  ...attractions.map((a): Doc => ({ group: 'Lugares em Barcelona', title: a.name, to: placeUrl(a.id), lines: strings([a, city[a.id]]) })),
  ...beyond.map((b): Doc => ({ group: isFestival(b) ? 'Festas' : 'Catalunha', title: b.name, sub: b.region, to: placeUrl(b.id), lines: strings([b, verifiedOf(b.id)]) })),
  ...files.flatMap(f => f.items.map((s): Doc => ({ group: 'O que ver ou fazer', title: s.name, sub: findPlace(f.place)?.name, to: `${placeUrl(f.place)}#${seeId(s.name)}`, lines: strings([findPlace(f.place)?.see[s.see] ?? '', s.text, s.look, s.highlights]) }))),
  ...files.flatMap(f => (f.extras ?? []).map((s): Doc => ({ group: 'O que ver ou fazer', title: s.name, sub: findPlace(f.place)?.name, to: `${placeUrl(f.place)}#${seeId(s.name)}`, lines: strings([s.line, s.text, s.look]) }))),
  ...trilhas.trails.map((t): Doc => ({ group: 'Trilhas', title: t.nome, sub: `Trilha, ${findPlace(t.place)?.name}`, to: `${placeUrl(t.place)}#trilha-${t.id}`, lines: strings(t) })),
  ...dayTrips.map((t): Doc => ({ group: 'Passeios', title: t.title, sub: 'Passeio de um dia', to: `/passeios/${t.id}`, lines: [...strings(t), ...story(`passeio:${t.id}`)] })),
  ...itineraries.map((d): Doc => ({ group: 'Roteiros', title: d.title, sub: `Barcelona em três dias, dia ${d.day}`, to: `/tres-dias/${d.day}`, lines: [...strings(d), ...story(`dias:${d.day}`)] })),
  ...trips.map((t): Doc => ({ group: 'Roteiros', title: t.title, sub: `Roteiro de ${t.days.length} dias`, to: `/roteiros/${t.id}`, lines: [...strings([t.summary, t.when, t.book, t.care, t.days.map(d => [d.title, d.text, d.move, placeNames(d.stops), (d.spots ?? []).map(s => s.name)])]), ...strings(tripPlans[t.id]), ...story(`roteiro:${t.id}`), t.seasons.map(s => seasons[s]).join(', ')] })),
  ...beyondRoutes.map((r): Doc => ({ group: 'Roteiros', title: r.title, sub: 'Roteiro na Catalunha, sem horários', to: `/catalunha/rotas/${r.n}`, lines: [...strings([r.steps, r.stops.map(s => s.name), r.profile, r.booking, r.transport, placeNames(r.places)]), ...story(`rota:${r.n}`)] })),
  ...museums.map((m): Doc => ({ group: 'Museus', title: m.name, sub: `Museu · ${museumTypes[m.type]}, ${m.area}`, to: `/museus#${m.id}`, lines: strings([m.text, m.look, m.address, m.free.text]) })),
  ...dishes.map((d): Doc => ({ group: 'Comida', title: d.name, sub: 'Prato', to: `/comida/pratos#${d.id}`, lines: strings([d.facts, d.notes]) })),
  ...items(sweets.items, 'Doce', '/comida/pratos'),
  ...items(products.items, 'Produto', '/comida/despensa'),
  ...drinks.map((d): Doc => ({ group: 'Comida', title: d.name, sub: 'Bebida', to: `/comida/despensa#${d.id}`, lines: strings([d.facts, d.notes]) })),
  ...foodRegions.map((d): Doc => ({ group: 'Comida', title: d.name, sub: 'Cozinha da região', to: `/comida/regioes#${d.id}`, lines: strings([d.facts, d.notes]) })),
  ...items(experiences, 'Experiência', '/comida'),
  { group: 'Comida', title: 'Os sabores que não devem faltar em uma primeira visita', to: '/comida#h-primeira', lines: strings(firstTastes) },
  { group: 'Comida', title: 'Calendário gastronômico', to: '/comida#h-calendario', lines: foodCalendar.months.map(m => `${m.month}: ${m.text}`) },
  ...traditions.map((t): Doc => ({ group: 'Tradições', title: t.name, to: `/tradicoes/${t.id}`, lines: strings(t) })),
  ...[...tips, { title: 'Como organizar as visitas', blocks: areas }].map((t): Doc => ({ group: 'Dicas', title: t.title, sub: 'Dicas práticas', to: '/dicas', lines: strings(t.blocks) })),
  { group: 'Dicas', title: 'Do aeroporto a casa', to: '/chegar', lines: ['Aerobús, ônibus, táxi ou Uber do aeroporto de Barcelona até o centro.'] },
]
const ready: Ready[] = docs.map(d => ({ ...d, name: normalise(`${d.title} ${d.sub ?? ''}`), body: normalise(d.lines.join('\n')) }))

/** Tudo o que há numa página, somados os itens e as trilhas dela: para as buscas de cada seção. */
const pages = new Map<string, string>()
for (const d of ready) { const to = d.to.split('#')[0]; pages.set(to, `${pages.get(to) ?? ''}\n${d.name}\n${d.body}`) }
export const inPage = (to: string, q: string) => { const text = pages.get(to) ?? ''; return words(q).every(w => at(text, w)) }

const letter = /[\p{L}\p{N}]/u
/** Onde uma palavra da busca começa no texto. As de até três letras têm de aparecer inteiras: "mar" não é "marca". */
function at(text: string, w: string) {
  for (const x of w.length > 4 && w.endsWith('s') ? [w, w.slice(0, -1)] : [w])
    for (let i = text.indexOf(x); i >= 0; i = text.indexOf(x, i + 1))
      if (!letter.test(text[i - 1] ?? '') && (x.length > 3 || !letter.test(text[i + x.length] ?? ''))) return { from: i, to: i + x.length }
}

export type Hit = Doc & { rank: number; excerpt: { text: string; mark: boolean }[] }

/** O trecho em que a busca aparece, com as palavras marcadas; sem trecho, o começo do texto. */
function excerpt(d: Doc, list: string[]): Hit['excerpt'] {
  const found = d.lines.map(l => { const n = normalise(l), hits = list.map(w => at(n, w)).filter(x => !!x); return { l, hits } })
  const best = found.reduce((a, b) => (b.hits.length > a.hits.length ? b : a), found[0] ?? { l: '', hits: [] })
  const first = Math.min(...best.hits.map(h => h.from), best.l.length)
  const from = best.hits.length && first > 60 ? best.l.lastIndexOf(' ', first - 45) + 1 : 0
  const end = best.l.length - from <= 170 ? best.l.length : best.l.lastIndexOf(' ', from + 160)
  const out: Hit['excerpt'] = [{ text: from ? '… ' : '', mark: false }]
  let i = from
  for (const h of best.hits.sort((a, b) => a.from - b.from)) {
    if (h.from < i || h.to > end) continue
    out.push({ text: best.l.slice(i, h.from), mark: false }, { text: best.l.slice(h.from, h.to), mark: true })
    i = h.to
  }
  out.push({ text: best.l.slice(i, end) + (end < best.l.length ? '…' : ''), mark: false })
  return out.filter(p => p.text)
}

/** Primeiro o que tem a busca no nome, em palavra inteira; por fim o que só fala dela no texto. */
export function search(q: string): Hit[] {
  const all = words(q)
  // "praia de sitges": o "de" só conta quando a busca não tem mais nada.
  const list = all.some(w => w.length > 2) ? all.filter(w => w.length > 2) : all
  if (!list.length) return []
  return ready.flatMap(d => {
    const inName = list.filter(w => at(d.name, w)).length, exact = list.every(w => { const x = at(d.name, w); return x && !letter.test(d.name[x.to] ?? '') })
    if (inName < list.length && !list.every(w => at(d.name, w) ?? at(d.body, w))) return []
    const rank = exact ? (d.name.startsWith(list[0]) ? 0 : 1) : inName === list.length ? 2 : 3
    const { name: _, body: __, ...doc } = d
    return [{ ...doc, rank, excerpt: excerpt(d, list) }]
  }).sort((a, b) => a.rank - b.rank)
}
