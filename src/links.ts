import type { Story } from './data/types'

export type Links = NonNullable<Story['links']>
const letter = /[\p{L}\p{N}]/u
/** Palavras que também são nomes comuns: sozinhas, podem falar de outra igreja ou de outra praia. */
const common = new Set(['Anfiteatro', 'Aqueduto', 'Basílica', 'Castelo', 'Catedral', 'Carnaval', 'Corpus', 'Correfoc', 'Delta', 'Fogueiras', 'Gegants', 'Mercè', 'Muralhas', 'Palau', 'Pontes', 'Praia', 'Rambla', 'Tió'])
/** Só nomes próprios viram link no meio do texto; "igreja" ou "praia" ficam na lista de lugares. */
const proper = (label: string) => /^\p{Lu}/u.test(label) && !common.has(label)

/** Onde o nome aparece inteiro num texto, ou -1. */
export function whole(text: string, label: string, from = 0) {
  for (let i = text.indexOf(label, from); i >= 0; i = text.indexOf(label, i + 1))
    if (!letter.test(text[i - 1] ?? '') && !letter.test(text[i + label.length] ?? '')) return i
  return -1
}

/** A primeira menção de cada destino num conjunto de textos. Os nomes mais longos escolhem primeiro e guardam o seu trecho, mesmo quando não viram link. */
export function mentions(texts: string[], links: Links = []) {
  const found: { text: number; from: number; to: number; url?: string }[] = []
  for (const l of [...links].sort((a, b) => b.label.length - a.label.length))
    for (const [n, t] of texts.entries())
      for (let i = whole(t, l.label); i >= 0; i = whole(t, l.label, i + 1)) {
        const end = i + l.label.length
        if (!found.some(f => f.text === n && i < f.to && end > f.from)) found.push({ text: n, from: i, to: end, url: proper(l.label) ? l.to : undefined })
      }
  const seen = new Set<string>()
  return found.sort((a, b) => a.text - b.text || a.from - b.from).filter(f => f.url && !seen.has(f.url) && seen.add(f.url)) as { text: number; from: number; to: number; url: string }[]
}

/** Um só item por destino: "Teatro-Museu" e "Teatro-Museu Dalí" são o mesmo lugar. */
export function uniqueLinks(links: Links) {
  const by = new Map<string, Links>()
  for (const l of links) { const k = l.to ?? l.label.toLowerCase(); by.set(k, [...(by.get(k) ?? []), l]) }
  return [...by.values()].map(same => {
    const best = same.find(l => proper(l.label)) ?? same.find(l => /^\p{Lu}/u.test(l.label)) ?? same[0]
    return { ...best, label: best.label[0].toUpperCase() + best.label.slice(1), href: best.href ?? same.find(l => l.href)?.href, names: same.map(l => l.label) }
  })
}

/** Lugares de cada dia, pelo primeiro dia em que são citados; o último grupo junta os que o programa não cita. */
export function linksByDay(links: Links, days: { title: string; texts: string[] }[]) {
  const groups = [...days.map((d, i) => ({ title: `Dia ${i + 1}: ${d.title}`, links: [] as Links })), { title: 'Também neste roteiro', links: [] as Links }]
  for (const l of uniqueLinks(links)) {
    const n = days.findIndex(d => d.texts.some(t => l.names.some(x => whole(t, x) >= 0)))
    groups[n < 0 ? days.length : n].links.push(l)
  }
  return groups.filter(g => g.links.length)
}
