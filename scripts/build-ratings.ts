/**
 * Nota do guia, de 3 a 5 estrelas em meios pontos, calculada só com o que o próprio guia diz de cada lugar.
 * Critério fixo, sem fonte externa: `node scripts/build-ratings.ts` regrava src/data/ratings.json.
 * A geração do site falha se o arquivo estiver desatualizado (scripts/check-content.ts).
 *
 * Todo lugar do guia é recomendado, por isso a nota parte de 3,5 e não desce de 3.
 *   + elogios fortes no texto de abertura: um ou dois, +0,5; três ou mais, +1
 *   + Barcelona: está entre os grandes ícones, +0,5; é parada principal de um roteiro pronto, +0,5;
 *     não está em roteiro nenhum, −0,5
 *   + Catalunha: tem bate-volta pronto, +0,5; é reconhecido como Patrimônio Mundial, +0,5
 *   − lugares: o guia restringe o público ("para quem gosta de…", "para os fãs", "alternativa", "depende de…"), −0,5
 *   + museus: o guia diz que vale para quase todo mundo ou que é a escolha mais segura, +1;
 *     faz uma ressalva (preço, depende da exposição em cartaz, visita curta), −0,5
 * As festas não recebem nota: são datas, não lugares.
 * Lugar em que nenhum critério acima é acionado fica sem nota: 3,5 é só o ponto de partida, não uma avaliação.
 * Lugar com menos de 100 caracteres de texto próprio também fica sem nota: não há base para avaliar, e nada é inventado.
 * A nota é opinião do guia. Não usa nem imita avaliações de visitantes, e não vem do Google Maps, do Tripadvisor, do Michelin nem de redes sociais.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { attractions } from '../src/data/attractions.ts'
import { beyond } from '../src/data/beyond.ts'
import { dayTrips } from '../src/data/day-trips.ts'
import { itineraries } from '../src/data/itineraries.ts'

const root = join(import.meta.dirname, '..')
const praise = /\b(?:o|a|os|as|um|uma|uns|umas|d[oa]s?)\s+(?:\S+\s+){0,3}?mais\s+(?:emblemátic|extraordinári|impressionante|bonit|famos|importante|interessante|original|originais|elegante|singular|bem preservad|característic)|\bmelhor(?:es)?\b|\bexcelente\b|Patrimônio Mundial|coração histórico/gi
const narrow = /para quem gosta|para os fãs|para quem se interessa|para quem toca|para quem prefere|para crianças que|vale quando|uma alternativa|o preço pesa|depende muito|sobretudo se/i
const caveat = /o preço pesa|vale quando|sobretudo se|ingresso mais caro|fase dos faraós|tempo curto/i
const wide = /quase todo mundo|escolha mais segura/i
const clamp = (n: number) => Math.min(5, Math.max(3, n))
const praised = (text: string) => { const n = text.match(praise)?.length ?? 0; return n >= 3 ? 1 : n ? 0.5 : 0 }

/** Texto mínimo para sustentar uma nota */
export const MIN_TEXT = 100
/** Quem fica sem nota, e por quê */
export function unrated(): { id: string; why: string }[] {
  const { museums } = JSON.parse(readFileSync(join(root, 'src/data/museums.json'), 'utf8')) as { museums: { id: string; text: string[]; tip: string }[] }
  return [
    ...beyond.filter((b) => b.categories.includes('festas')).map((b) => ({ id: b.id, why: 'é uma festa: data, não lugar' })),
    ...[...attractions, ...beyond.filter((b) => !b.categories.includes('festas'))].filter((p) => p.description.join(' ').length < MIN_TEXT).map((p) => ({ id: p.id, why: 'texto curto demais para sustentar uma nota' })),
    ...museums.filter((m) => `${m.text.join(' ')} ${m.tip}`.length < MIN_TEXT).map((m) => ({ id: `museu/${m.id}`, why: 'texto curto demais para sustentar uma nota' })),
  ]
}
/** Todos os sem nota: os de cima e aqueles em que nenhum critério foi acionado. */
export function withoutRating(): { id: string; why: string }[] {
  const first = unrated(), seen = new Set(first.map((u) => u.id))
  return [...first, ...Object.entries(rate()).filter(([id, r]) => !seen.has(id) && !r.terms.some(Boolean)).map(([id]) => ({ id, why: 'nenhum critério foi acionado' }))]
}
export function guideRatings(): Record<string, { stars: number }> {
  const all = Object.fromEntries(Object.entries(rate()).filter(([, r]) => r.terms.some(Boolean)).map(([id, r]) => [id, { stars: clamp(3.5 + r.terms.reduce((a, b) => a + b, 0)) }])), skip = new Set(unrated().map((u) => u.id))
  return Object.fromEntries(Object.entries(all).filter(([id]) => !skip.has(id)))
}
/** Para cada lugar, o quanto cada critério soma ou tira (zero: não acionado). */
function rate(): Record<string, { terms: number[] }> {
  const out: Record<string, { terms: number[] }> = {}
  const stops = itineraries.flatMap((i) => i.stops)
  for (const a of attractions) {
    const text = a.description.join(' ')
    const mine = stops.filter((s) => s.placeId === a.id)
    out[a.id] = { terms: [praised(text), a.category === 'icones' ? 0.5 : 0, mine.some((s) => s.kind === 'principal') ? 0.5 : mine.length ? 0 : -0.5, narrow.test(text) ? -0.5 : 0] }
  }
  for (const b of beyond) {
    if (b.categories.includes('festas')) continue
    const text = b.description.join(' ')
    out[b.id] = { terms: [praised(text), dayTrips.some((t) => t.place === b.id) ? 0.5 : 0, /Patrimônio Mundial/.test(JSON.stringify(b)) ? 0.5 : 0, narrow.test(text) ? -0.5 : 0] }
  }
  const { museums } = JSON.parse(readFileSync(join(root, 'src/data/museums.json'), 'utf8')) as { museums: { id: string; text: string[]; tip: string }[] }
  for (const m of museums) out[`museu/${m.id}`] = { terms: [praised(`${m.text.join(' ')} ${m.tip}`), wide.test(m.tip) ? 1 : 0, caveat.test(m.tip) ? -0.5 : 0] }
  return out
}

if (process.argv[1] === import.meta.filename) {
  writeFileSync(join(root, 'src/data/ratings.json'), JSON.stringify(guideRatings()))
  for (const [id, r] of Object.entries(guideRatings())) console.log(r.stars.toFixed(1), id)
}
