/**
 * O que o guia sabe de cada lugar, museu, passeio e roteiro, para os filtros das listas e a busca: grátis, até 15 €, com crianças, duração, coberto.
 * Só repete dados que já existem em src/data. Três respostas: true, false ou null, quando o guia não diz.
 * As chaves são as mesmas dos favoritos: "park-guell", "museu/picasso", "passeio/sitges", "roteiro/com-criancas".
 */
import { attractions } from './data/attractions.ts'
import { beyond } from './data/beyond.ts'
import { dayTrips } from './data/day-trips.ts'
import museumsJson from './data/museums.json' with { type: 'json' }
import cityJson from './data/practical/city.json' with { type: 'json' }
import { trips } from './data/trips.ts'
import { modeOf, plannerIds, routeVisits, tickets, type Visit } from './cost.ts'

export type Answer = boolean | null
export type Bucket = 'ate-1h' | 'ate-2h' | 'meio-dia' | 'dia' | 'mais-de-um-dia'
/** O teto do filtro "Até 15 €" */
export const CHEAP = 15

type MuseumFacts = { id: string; price: { adult: number; text: string }; kids: boolean; visit: string }
const museums = new Map((museumsJson.museums as unknown as MuseumFacts[]).map(m => [m.id, m]))
const visitTime = cityJson as unknown as Record<string, { visit?: string }>
const city = new Map(attractions.map(a => [a.id, a])), region = new Map(beyond.map(b => [b.id, b]))
const outings = new Map(dayTrips.map(t => [t.id, t])), routes = new Map(trips.map(t => [t.id, t]))

const split = (key: string): [kind: string, id: string] => { const at = key.indexOf('/'); return at < 0 ? ['', key] : [key.slice(0, at), key.slice(at + 1)] }
const inTrip = (id: string) => new Set(routes.get(id)!.days.flatMap(d => d.stops))
const kidsTrip = inTrip('com-criancas'), rainTrip = inTrip('dias-de-chuva')
/** Ficha que é o próprio museu: vale o que se diz do museu. */
const sameMuseum: Record<string, string> = { 'camp-nou': 'fcb' }

const placeOf = (id: string) => city.get(id) ?? region.get(id)
/** A etiqueta de preço abre por "Grátis": é assim que o cartão apresenta o lugar. */
const tagFree = (id: string) => /^grátis/i.test(placeOf(id)?.priceTag ?? '')

/** Entrar (ou estar) não custa nada. Um lugar de acesso livre em que o principal é pago (o museu de Figueres, a catedral de Girona) não é grátis,
 *  como já não é nos cartões; a não ser que a própria etiqueta de preço abra por "Grátis" (Bairro Gótico, Montjuïc). Nos passeios, o transporte fica fora da conta. */
export function isFree(key: string): Answer {
  const [kind, id] = split(key)
  if (kind === 'museu') return museums.has(id) ? museums.get(id)!.price.adult === 0 : null
  if (kind === 'passeio') {
    const v = routeVisits(id)
    if (!v) return null
    const t = tickets(v)
    return !t.max && !t.unknown
  }
  if (kind || !placeOf(id)) return null
  const ids = plannerIds(id)
  if (ids.length) return ids.every(x => modeOf(x)!.preco.gratis) && (tagFree(id) || !tickets([id]).options.some(o => o.principal))
  // Festas e a Costa Brava inteira só têm a etiqueta: "Desfiles gratuitos" vale, "Majoritariamente gratuito" não garante.
  const tag = placeOf(id)!.priceTag
  return /pag[oa]/i.test(tag) ? false : /^majorit/i.test(tag) ? null : /^grátis|gratuit[oa]s?/i.test(tag) ? true : null
}

/** Ingresso de adulto, em euros: o que custa entrar. Onde a entrada é livre mas o principal é pago, o preço do principal; nas fichas que juntam vários lugares, o mais caro deles;
 *  nos passeios, a soma do dia. null: o guia não tem o preço de tudo. */
export function maxPrice(key: string): number | null { const p = price(key); return p && !p.unknown ? p.eur : null }
function price(key: string): { eur: number; unknown: boolean } | null {
  const [kind, id] = split(key)
  if (isFree(key)) return { eur: 0, unknown: false }
  if (kind === 'museu') return museums.has(id) ? { eur: museums.get(id)!.price.adult, unknown: false } : null
  const sum = (v: (string | Visit)[]) => {
    const t = tickets(v), main = t.max ? [] : t.options.filter(o => o.principal)
    return { eur: t.max || Math.max(0, ...main.map(o => o.eur ?? 0)), unknown: t.unknown > 0 || main.some(o => o.eur === null) }
  }
  if (kind === 'passeio') { const v = routeVisits(id); return v ? sum(v) : null }
  const ids = kind ? [] : plannerIds(id)
  if (!ids.length) return null
  const each = ids.map(x => sum([x]))
  return { eur: Math.max(...each.map(e => e.eur)), unknown: each.some(e => e.unknown) }
}
/** Custa até `eur` euros. Um preço conhecido que já passa do teto basta para dizer que não, mesmo que falte outro. */
export function upTo(key: string, eur = CHEAP): Answer {
  const p = price(key)
  return !p ? null : p.eur > eur ? false : p.unknown ? null : true
}

/** O que a linha "Com crianças" de um passeio responde: só conta quando começa por um sim ou um não claro. */
const kidsText = (t: string): Answer => (/^(muito bom|bom|é para elas|curto e fácil)\b/i.test(t) ? true : /^pouco indicado/i.test(t) ? false : null)
/** Bom com crianças, segundo o guia: a marca dos museus, a linha "Com crianças" dos passeios, as paradas do roteiro "Barcelona com crianças" e os roteiros desse tema. */
export function goodWithKids(key: string): Answer {
  const [kind, id] = split(key)
  if (kind === 'museu') return museums.get(id)?.kids ?? null
  if (kind === 'passeio') return outings.has(id) ? kidsText(outings.get(id)!.kids) : null
  if (kind === 'roteiro') return routes.get(id)?.kinds.includes('familia') || null
  if (kind) return null
  if (kidsTrip.has(id)) return true
  if (sameMuseum[id]) return museums.get(sameMuseum[id])!.kids
  const outing = dayTrips.find(t => t.place === id)
  return outing ? kidsText(outing.kids) : null
}

/** "1 h 30–2 h; mais 30 min com torres" → 120: o valor maior da primeira parte, que é a visita normal. */
function minutes(text: string): number | null {
  const first = text.split(';')[0].replace(/(\d+)–(\d+) h/, '$2 h').replace(/(\d+)–(\d+) min/, '$2 min').split('–').at(-1)!
  const h = first.match(/(\d+) h(?: (\d+))?/), m = first.match(/(\d+) min/)
  return h ? +h[1] * 60 + +(h[2] ?? 0) : m ? +m[1] : null
}
function byText(text?: string): Bucket | null {
  if (!text) return null
  if (/^meio dia/i.test(text)) return 'meio-dia'
  if (/^dia inteiro/i.test(text)) return 'dia'
  const m = minutes(text)
  // "1 h, mais a subida": passa do que está escrito.
  const more = /\bmais\b/.test(text.split(';')[0]) ? 1 : 0
  return m === null ? null : m + more <= 60 ? 'ate-1h' : m + more <= 120 ? 'ate-2h' : m <= 300 ? 'meio-dia' : 'dia'
}
/** Quanto tempo leva. Em Barcelona e nos museus, só a visita; na Catalunha e nos passeios, o dia com a viagem. */
export function durationBucket(key: string): Bucket | null {
  const [kind, id] = split(key)
  if (kind === 'museu') return byText(museums.get(id)?.visit)
  if (kind === 'passeio') { const t = outings.get(id); return t ? (t.total === 'meio dia' ? 'meio-dia' : 'dia') : null }
  if (kind === 'roteiro') return routes.has(id) ? 'mais-de-um-dia' : null
  if (kind) return null
  if (city.has(id)) return byText(visitTime[id]?.visit)
  const stays = region.get(id)?.stays
  return stays?.length ? (stays.includes('meio-dia') ? 'meio-dia' : stays.includes('dia') ? 'dia' : 'mais-de-um-dia') : null
}
/** Opções de duração de Barcelona e dos museus. "Até 2 h" inclui o que leva até 1 h. */
export const visitLengths = { '1h': 'Até 1 h', '2h': 'Até 2 h', 'meio-dia': 'Mais de 2 h, até meio dia' }
export function lasts(key: string, want: string): Answer {
  const b = durationBucket(key)
  return b === null ? null : want === '1h' ? b === 'ate-1h' : want === '2h' ? b === 'ate-1h' || b === 'ate-2h' : b === want
}

/** O que a linha "Se chover" de um passeio responde, quando é clara. */
const rainText = (t: string): Answer => (/todo interior|subterrâneas|é interior|^funciona bem|mina é coberta/i.test(t) ? true : /mud(e|ar) de dia|\badie\b|^não vá/i.test(t) ? false : null)
/** Serve para dia de chuva: paradas do roteiro "Quando chove", museus (o mesmo roteiro os indica) e a linha "Se chover" dos passeios. Os lugares da categoria "ao ar livre", não. */
export function isIndoor(key: string): Answer {
  const [kind, id] = split(key)
  if (kind === 'museu') return museums.has(id) ? true : null
  if (kind === 'passeio') return outings.has(id) ? rainText(outings.get(id)!.rain) : null
  if (kind === 'roteiro') return id === 'dias-de-chuva' || null
  if (kind) return null
  if (rainTrip.has(id)) return true
  if (city.has(id)) return city.get(id)!.category === 'parques' ? false : null
  const outing = dayTrips.find(t => t.place === id)
  return outing ? rainText(outing.rain) : null
}

/** Filtros de sim ou não, com o nome usado no endereço: /lugares?gratis=1&criancas=1 */
export const filters = {
  gratis: { label: 'Grátis', test: isFree },
  ate15: { label: `Até ${CHEAP} €`, test: (key: string) => upTo(key) },
  criancas: { label: 'Com crianças', test: goodWithKids },
  coberto: { label: 'Bom com chuva', test: isIndoor },
} satisfies Record<string, { label: string; test: (key: string) => Answer }>
export type FilterId = keyof typeof filters

/** A frase do próprio guia que justifica a resposta, para os resultados da busca. */
export function reason(filter: FilterId, key: string): string {
  const [kind, id] = split(key), outing = kind === 'passeio' ? outings.get(id) : kind ? undefined : dayTrips.find(t => t.place === id)
  if (filter === 'gratis' || filter === 'ate15') {
    if (kind === 'museu') return museums.get(id)!.price.text
    if (kind === 'passeio') return isFree(key) ? 'Entrada livre. O transporte é à parte.' : `Cerca de ${String(maxPrice(key)).replace('.', ',')} € em ingressos, por adulto. O transporte é à parte.`
    const tag = placeOf(id)!.priceTag, texts = plannerIds(id).map(x => modeOf(x)!.preco.texto).filter(Boolean)
    return [`${tag}.`, plannerIds(id).length === 1 && texts[0] !== `${tag}.` && texts[0]].filter(Boolean).join(' ')
  }
  if (filter === 'criancas') {
    if (kind === 'museu' || sameMuseum[id]) return 'Sugestão do guia para ir com crianças.'
    if (kind === 'roteiro') return routes.get(id)!.summary
    return kidsTrip.has(id) ? 'Está no roteiro “Barcelona com crianças”.' : outing!.kids
  }
  if (kind === 'museu') return 'Museu: a visita é por dentro.'
  if (kind === 'roteiro') return routes.get(id)!.summary
  return rainTrip.has(id) ? 'Está no roteiro “Quando chove”.' : outing!.rain
}

const placeKeys = { barcelona: attractions.map(a => a.id), catalunha: beyond.map(b => b.id), museus: [...museums.keys()].map(id => `museu/${id}`), passeios: dayTrips.map(t => `passeio/${t.id}`) }
export const keysOf = (list: keyof typeof placeKeys) => placeKeys[list]
