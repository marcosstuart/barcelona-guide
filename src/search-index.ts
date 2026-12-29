/** Busca do guia inteiro. Carregado só quando alguém busca: ver useIndex em FilterBar.tsx e pages/Search.tsx. */
import trilhas from 'virtual:trilhas'
import { liveItems, openDay, overnight, overnightText, typeTitle, whenLine } from './agenda-view'
import { momentOf } from './moment'
import { attractions } from './data/attractions'
import { beyond, regionCategories } from './data/beyond'
import { beyondRoutes } from './data/beyond-routes'
import { dayTrips } from './data/day-trips'
import { dishes, drinks, experiences, firstTastes, foodCalendar, foodRegions, products, sweets, type FoodItem } from './data/food'
import { itineraries } from './data/itineraries'
import { museumTypes, museums } from './data/museums'
import cityJson from './data/practical/city.json'
import { areas, tips } from './data/practical-tips'
import storiesJson from './data/stories.json'
import { isElement } from './data/festas'
import { traditions } from './data/traditions'
import { tripPlans } from './data/trip-plans'
import { kinds, seasons, trips } from './data/trips'
import type { SightFile } from './data/types'
import { itemId } from './components/Taste'
import { home } from './data/home'
import { categories, themes } from './data/categories'
import { filters, keysOf, reason, type FilterId } from './filters'
import { formatDistance, normalise } from './lib'
import { findPlace, placeUrl } from './places'
import { isFestival, verifiedOf } from './region'
import { asText, inText, prepare, rank, wordsOf, type Entry, type Hit as Found } from './search'
import { seeId } from './slug'

export type Doc = Entry & { group: 'Lugares em Barcelona' | 'Catalunha' | 'Festas' | 'O que ver ou fazer' | 'Trilhas' | 'Passeios' | 'Roteiros' | 'Museus' | 'Comida' | 'Tradições' | 'Dicas' | 'Agenda' }
export type Hit = Found<Doc>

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

const now = momentOf(new Date())

const docs: Doc[] = [
  ...attractions.map((a): Doc => ({ group: 'Lugares em Barcelona', title: a.name, sub: 'Lugar em Barcelona', key: a.id, to: placeUrl(a.id), tags: [a.priceTag, categories.find(c => c.id === a.category)!.title, ...a.themes.map(t => themes.find(x => x.id === t)!.title)], summary: [...a.description, ...a.see], lines: strings([a, city[a.id]]) })),
  ...beyond.map((b): Doc => ({ group: isFestival(b) ? 'Festas' : 'Catalunha', title: b.name, sub: isFestival(b) ? `Festa, ${b.region}` : `Catalunha, ${b.region}`, key: b.id, to: placeUrl(b.id), tags: [b.priceTag, ...b.categories.map(c => regionCategories.find(x => x.id === c)!.title)], summary: [...b.description, ...b.see], lines: strings([b, verifiedOf(b.id)]) })),
  ...files.flatMap(f => f.items.map((s): Doc => ({ group: 'O que ver ou fazer', part: true, title: s.name, sub: `Em ${findPlace(f.place)?.name}`, to: `${placeUrl(f.place)}#${seeId(s.name)}`, lines: strings([findPlace(f.place)?.see[s.see] ?? '', s.text, s.look, s.highlights]) }))),
  ...files.flatMap(f => (f.extras ?? []).map((s): Doc => ({ group: 'O que ver ou fazer', part: true, title: s.name, sub: `Em ${findPlace(f.place)?.name}`, to: `${placeUrl(f.place)}#${seeId(s.name)}`, lines: strings([s.line, s.text, s.look]) }))),
  ...trilhas.trails.map((t): Doc => ({ group: 'Trilhas', part: true, title: t.nome, sub: `Trilha, ${findPlace(t.place)?.name}`, to: `${placeUrl(t.place)}#trilha-${t.id}`, lines: strings(t) })),
  ...dayTrips.map((t): Doc => ({ group: 'Passeios', title: t.title, sub: 'Passeio de um dia', key: `passeio/${t.id}`, to: `/passeios/${t.id}`, summary: [t.summary, ...t.stops.map(s => s.name)], lines: [...strings(t), ...story(`passeio:${t.id}`)] })),
  ...itineraries.map((d): Doc => ({ group: 'Roteiros', title: d.title, sub: `Barcelona em três dias, dia ${d.day}`, to: `/tres-dias/${d.day}`, summary: [d.theme, ...d.stops.map(s => s.name)], lines: [...strings(d), ...story(`dias:${d.day}`)] })),
  ...trips.map((t): Doc => ({ group: 'Roteiros', title: t.title, sub: `Roteiro de ${t.days.length} dias`, key: `roteiro/${t.id}`, to: `/roteiros/${t.id}`, tags: t.kinds.filter(k => k !== 'regional').map(k => kinds[k]), summary: [t.summary, ...t.days.map(d => d.title)], lines: [...strings([t.summary, t.when, t.book, t.care, t.days.map(d => [d.title, d.text, d.move, placeNames(d.stops), (d.spots ?? []).map(s => s.name)])]), ...strings(tripPlans[t.id]), ...story(`roteiro:${t.id}`), t.seasons.map(s => seasons[s]).join(', ')] })),
  ...beyondRoutes.map((r): Doc => ({ group: 'Roteiros', title: r.title, sub: 'Roteiro na Catalunha, sem horários', to: `/catalunha/rotas/${r.n}`, summary: r.stops.map(s => s.name), lines: [...strings([r.steps, r.stops.map(s => s.name), r.profile, r.booking, r.transport, placeNames(r.places)]), ...story(`rota:${r.n}`)] })),
  // Só o que ainda não terminou, no dia em que o site é aberto; o título leva à ficha no próximo dia em que acontece.
  ...liveItems(now).flatMap((e): Doc[] => { const d = openDay(e, now), last = overnight(e, now); return d ? [{ group: 'Agenda', title: e.title, sub: `Agenda · ${last ? overnightText(e, last) : whenLine(e, d)} · ${e.spot}`, to: `/agenda/${e.id}`, tags: [typeTitle(e.type), e.free ? 'Grátis' : ''].filter(Boolean), summary: [e.short, e.text], lines: [e.place, e.words ?? '', e.zone ?? ''] }] : [] }),
  ...museums.map((m): Doc => ({ group: 'Museus', title: m.name, sub: `Museu · ${museumTypes[m.type]}, ${m.area}`, key: `museu/${m.id}`, to: `/museus#${m.id}`, summary: [...m.text, ...m.look], lines: strings([m.text, m.look, m.address, m.free.text]) })),
  ...dishes.map((d): Doc => ({ group: 'Comida', title: d.name, sub: 'Prato', to: `/comida/pratos#${d.id}`, lines: strings([d.facts, d.notes]) })),
  ...items(sweets.items, 'Doce', '/comida/pratos'),
  ...items(products.items, 'Produto', '/comida/despensa'),
  ...drinks.map((d): Doc => ({ group: 'Comida', title: d.name, sub: 'Bebida', to: `/comida/despensa#${d.id}`, lines: strings([d.facts, d.notes]) })),
  ...foodRegions.map((d): Doc => ({ group: 'Comida', title: d.name, sub: 'Cozinha da região', to: `/comida/regioes#${d.id}`, lines: strings([d.facts, d.notes]) })),
  ...items(experiences, 'Experiência', '/comida'),
  { group: 'Comida', title: 'Os sabores que não devem faltar em uma primeira visita', to: '/comida#h-primeira', lines: strings(firstTastes) },
  { group: 'Comida', title: 'Calendário gastronômico', to: '/comida#h-calendario', lines: foodCalendar.months.map(m => `${m.month}: ${m.text}`) },
  ...traditions.map((t): Doc => ({ group: 'Tradições', title: t.name, sub: isElement(t.id) ? 'O que se vê nas festas' : 'Festa', to: `/festas/${t.id}`, lines: strings(t) })),
  ...[...tips, { title: 'Como organizar as visitas', blocks: areas }].map((t): Doc => ({ group: 'Dicas', title: t.title, sub: 'Dicas práticas', to: '/dicas', lines: strings(t.blocks) })),
  { group: 'Dicas', title: 'Do aeroporto a casa', to: '/chegar', lines: ['Aerobús, ônibus, táxi ou Uber do aeroporto de Barcelona até o centro.'] },
]
const ready = prepare(docs)

/** Tudo o que há numa página, somados os itens e as trilhas dela: para as buscas de cada seção. */
const pages = new Map<string, string>()
for (const d of docs) { const to = d.to.split('#')[0]; pages.set(to, `${pages.get(to) ?? ''}\n${d.title}\n${d.sub ?? ''}\n${(d.tags ?? []).join('\n')}\n${d.lines.join('\n')}`) }
const pageText = new Map([...pages].map(([to, t]) => [to, asText(t)]))
export const has = (to: string) => pageText.has(to)
let last: { q: string; list: ReturnType<typeof wordsOf> } | undefined
export const inPage = (to: string, q: string) => {
  if (last?.q !== q) last = { q, list: wordsOf(q, ready) }
  const t = pageText.get(to)
  return !!t && inText(t, last.list)
}

/** Busca pelas palavras. */
export const search = (q: string): Hit[] => rank(q, ready)

/* ───── Busca por intenção: "grátis", "com crianças", "chuva"… respondem com os dados do guia, não com as palavras do texto. ───── */

type Shortcut = { to: string; label: string }
export type Result = {
  /** O que se entendeu: "lugares grátis e com crianças" */
  meaning?: string
  shortcuts: Shortcut[]
  main: Hit[]
  /** Só citam a busca no texto */
  cited: Hit[]
}
type Keys = Parameters<typeof keysOf>[0]
/** Atalho para a lista já filtrada, com quantos há; sem nenhum, não aparece. */
const toList = (list: Keys, label: string, ids: FilterId[]): Shortcut[] => {
  const n = keysOf(list).filter(k => ids.every(id => filters[id].test(k))).length
  return n ? [{ to: `/${{ barcelona: 'lugares', catalunha: 'catalunha', museus: 'museus', passeios: 'passeios' }[list]}?${ids.map(id => `${id}=1`).join('&')}`, label: `${label} (${n})` }] : []
}
const route = (id: string): Shortcut => ({ to: `/roteiros/${id}`, label: `Roteiro: ${trips.find(t => t.id === id)!.title}` })
const views = attractions.filter(a => a.themes.includes('mirantes')), coast = beyond.filter(b => b.categories.includes('costa'))

const asks: { id: FilterId; words: RegExp; means: string; extra?: Shortcut[] }[] = [
  { id: 'gratis', words: /\b(gratis|gratuit[oa]s?|de graca|sem pagar)\b/g, means: 'grátis', extra: [{ to: '/museus?domingo=1', label: `Museus no 1.º domingo do mês (${museums.filter(m => m.free.firstSunday).length})` }, route('sem-gastar-muito')] },
  { id: 'ate15', words: /\b(barat[oa]s?|economic[oa]s?|sem gastar( muito)?|pouco dinheiro|ate 15( euros?)?)\b/g, means: 'até 15 € de ingresso', extra: [route('sem-gastar-muito')] },
  { id: 'criancas', words: /\b(criancas?|filh[oa]s?|bebes?|infantil|(em|com|para)( a)? familias?)\b|^familias?$/g, means: 'bons com crianças', extra: [route('com-criancas'), { to: '/roteiros?tema=familia', label: `Roteiros com crianças (${trips.filter(t => t.kinds.includes('familia')).length})` }] },
  { id: 'coberto', words: /\b(chuvas?|chuvos[oa]s?|chove(r|ndo)?|cobert[oa]s?)\b/g, means: 'bons com chuva', extra: [route('dias-de-chuva'), { to: '/museus', label: `Museus (${museums.length})` }] },
]
const filler = new Set('a o os as um uma de da do dos das em no na nos nas com para por que se quando e entrada ir ver fazer onde lugar lugares coisa coisas dia dias programa programas opcao opcoes atracao atracoes bom boa bons boas ser tem casa mim aqui daqui barcelona'.split(' '))
const plain = (hits: Hit[]) => ({ main: hits.filter(h => !h.cited), cited: hits.filter(h => h.cited) })

/** Metros em linha reta desde casa. */
const fromHome = (p: { lat: number; lng: number }) => Math.hypot((p.lat - home.lat) * 111_320, (p.lng - home.lng) * 111_320 * Math.cos(home.lat * Math.PI / 180))
const near = () => [...attractions.map(a => ({ key: a.id, m: fromHome(a) })), ...museums.map(m => ({ key: `museu/${m.id}`, m: fromHome(m) }))].filter(x => x.m <= 2000).sort((a, b) => a.m - b.m)
const byKey = new Map(docs.flatMap(d => (d.key ? [[d.key, d] as const] : [])))
const asHit = (key: string, why: string): Hit => ({ ...byKey.get(key)!, score: 0, cited: false, excerpt: [{ text: why, mark: false }] })

/** A busca da página Buscar: entende a intenção quando há uma, e junta o atalho para a lista já filtrada. */
export function find(q: string): Result {
  let rest = normalise(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')
  const alone = (words: RegExp) => words.test(rest) && !rest.replace(words, '').split(' ').some(w => w && !filler.has(w))

  if (alone(/\b(perto|proxim[oa]s?)\b/)) return { meaning: 'Perto de casa, até 2 km em linha reta', shortcuts: [{ to: '/lugares-perto', label: 'Ver tudo por distância' }], main: near().map(x => asHit(x.key, `A cerca de ${formatDistance(x.m)} de casa, em linha reta.`)), cited: [] }
  if (alone(/\b(museus?)\b/)) return { shortcuts: [{ to: '/museus', label: `Museus de Barcelona (${museums.length})` }, ...toList('museus', 'Museus com crianças', ['criancas']), { to: '/museus?domingo=1', label: 'Grátis no 1.º domingo do mês' }], ...plain(search(q)) }
  if (alone(/\b(praias?)\b/)) return { shortcuts: [{ to: '/lugar/barceloneta', label: 'Praia em Barcelona: Barceloneta' }, { to: '/catalunha/categoria/costa', label: `Costa Brava e praias (${coast.length})` }], ...plain(search(q)) }
  if (alone(/\b(vistas?|mirantes?|miradou?ros?)\b/)) return { meaning: 'Mirantes de Barcelona', shortcuts: [{ to: '/lugares?tema=mirantes', label: `Lugares com vista (${views.length})` }], main: views.map(a => asHit(a.id, a.see.find(s => /vista|mirante/i.test(s)) ?? a.description[0])), cited: [] }

  // "perto de Girona": o "perto" não ajuda a achar.
  const where = q.replace(/(^|\s)(perto|próxim[oa]s?|proxim[oa]s?)(?=\s)/giu, ' ')
  if (where !== q) return find(where)
  const asked = asks.filter(a => { const now = rest.replace(a.words, ' '), hit = now !== rest; rest = now; return hit })
  if (!asked.length) return { shortcuts: [], ...plain(search(q)) }
  const ids = asked.map(a => a.id), more = rest.split(' ').filter(w => w && !filler.has(w))
  const passes = (h: Doc) => !!h.key && ids.every(id => filters[id].test(h.key!))
  const why = (d: Doc): Hit => asHit(d.key!, ids.map(id => reason(id, d.key!)).join(' '))
  const order = ['Lugares em Barcelona', 'Museus', 'Catalunha', 'Passeios', 'Roteiros', 'Festas']
  const museum = more.length === 1 && /^museus?$/.test(more[0])
  const main = more.length && !museum ? search(more.join(' ')).filter(h => passes(h) && !h.cited).map(why) : docs.filter(d => passes(d) && (!museum || d.group === 'Museus')).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)).map(why)
  // "sagrada familia", "chocolate barato": se os dados não têm nada, valem as palavras.
  if (!main.length) return { shortcuts: [], ...plain(search(q)) }
  // Quem escreve só "família" também pode querer a Sagrada Família.
  if (/^familias?$/.test(normalise(q).trim())) main.unshift(...search(q).filter(h => h.group !== 'Agenda' && h.score <= 0 && !main.some(m => m.to === h.to)))
  const what = `${asked.map(a => a.means).join(' e ')}${more.length ? `, só para “${more.join(' ')}”` : ''}`
  return {
    meaning: `Segundo os dados do guia, ${what}`, main, cited: [],
    shortcuts: museum ? [...toList('museus', 'Museus', ids), ...(ids.includes('gratis') ? asks[0].extra!.slice(0, 1) : [])] : [...toList('barcelona', 'Barcelona', ids), ...(ids.length === 1 && ids[0] === 'coberto' ? [] : toList('museus', 'Museus', ids)), ...toList('catalunha', 'Catalunha', ids), ...toList('passeios', 'Passeios', ids), ...(asked.length === 1 ? asked[0].extra ?? [] : [])],
  }
}
