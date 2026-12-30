/** O motor da busca, sem os dados do guia (que ficam em search-index.ts): achar palavras, dar a cada resultado a sua ordem e escolher o trecho. */
import { normalise } from './lib'

export type Entry = {
  group: string
  title: string
  sub?: string
  to: string
  /** A chave dos favoritos, quando o guia tem dados para filtrar: ver filters.ts */
  key?: string
  /** Tipo, tema, categoria, etiqueta de preço */
  tags?: string[]
  /** O que o lugar é, em poucas frases */
  summary?: string[]
  lines: string[]
  /** Parte de uma página (um item de "O que ver", uma trilha), e não uma página ou entrada própria */
  part?: boolean
}
type Text = { raw: string; n: string }
const text = (s: string): Text => { const raw = s.normalize('NFC'); return { raw, n: normalise(raw) } }
export type Ready<T extends Entry> = { doc: T; title: Text; tags: Text; summary: Text; body: Text }
export const prepare = <T extends Entry>(docs: T[]): Ready<T>[] => docs.map(doc => ({ doc, title: text(doc.title), tags: text([doc.sub, ...(doc.tags ?? [])].filter(Boolean).join('\n')), summary: text((doc.summary ?? []).join('\n')), body: text(doc.lines.join('\n')) }))

const letter = /[\p{L}\p{N}]/u
const tokens = (q: string) => q.normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean)
/** Palavras que não ajudam a achar nada, salvo quando não há outras. */
const small = new Set('a as o os e um uma de da do das dos em no na nos nas com para por que ao aos'.split(' '))

/** `accent`: só valem as formas com acento ("Dalí", nunca "dali"). */
export type Word = { w: string; accent: boolean }
type Found = { from: number; to: number; whole: boolean }

/** Onde a palavra aparece: inteira (ou no plural) ou, a partir de quatro letras, como começo de outra. Nunca no meio de uma palavra. */
function* at(t: Text, { w, accent }: Word): Generator<Found> {
  for (const x of w.length > 4 && w.endsWith('s') ? [w, w.slice(0, -1)] : [w])
    for (let i = t.n.indexOf(x); i >= 0; i = t.n.indexOf(x, i + 1)) {
      if (letter.test(t.n[i - 1] ?? '')) continue
      let to = i + x.length
      while (letter.test(t.n[to] ?? '')) to++
      const rest = t.n.slice(i + x.length, to), whole = !rest || (x.length > 2 && rest === 's')
      if (!whole && x.length < 4) continue
      if (accent && t.raw.length === t.n.length && normalise(t.raw.slice(i, i + x.length)) === t.raw.slice(i, i + x.length).toLowerCase()) continue
      yield { from: i, to: whole ? to : i + x.length, whole }
    }
}
const has = (t: Text, w: Word) => { let some: Found | undefined; for (const f of at(t, w)) { if (f.whole) return f; some ??= f } return some }
const count = (t: Text, w: Word) => { let n = 0; for (const f of at(t, w)) if (f.whole) n++; return n }

/** As palavras da busca. A mesma palavra pode ser um nome próprio com acento e outra coisa sem ele ("Dalí" e "dali", "Marès" e "mares"):
 *  nesse caso vale o nome, como quer que a pessoa escreva. Quem escreve com acento também não recebe a forma sem ele, se o guia tiver a certa. */
export function wordsOf(q: string, all: Ready<Entry>[]): Word[] {
  const list = tokens(q), kept = list.filter(t => !small.has(normalise(t)) && (t.length > 2 || /\d/.test(t)))
  return (kept.length ? kept : list).map(raw => {
    const w = normalise(raw), typed = raw.toLowerCase() !== w
    let name = false, plain = false
    const lower = new Set<string>(), seen = new Set<string>()
    for (const d of all) for (const t of [d.title, d.tags, d.summary, d.body]) for (const f of at(t, { w, accent: false })) {
      if (f.to - f.from !== w.length || !f.whole) continue
      const s = t.raw.slice(f.from, f.to), low = s.toLowerCase()
      if (low === w) { if (s === low) plain = true } else { seen.add(low); if (s === low) lower.add(low) }
    }
    name = [...seen].some(s => !lower.has(s))
    return { w, accent: typed ? seen.size > 0 : name && plain }
  })
}

/** Todas as palavras aparecem no texto, para as listas de cada seção. */
export const inText = (t: Text, list: Word[]) => list.every(w => has(t, w))
export const asText = text

export type Hit<T extends Entry = Entry> = T & { score: number; /** só citado no corpo do texto */ cited: boolean; excerpt: { text: string; mark: boolean }[] }

/** O trecho em que a busca aparece, com as palavras marcadas; sem trecho, o começo do texto. */
function excerpt(lines: string[], list: Word[]) {
  const found = lines.map(l => ({ l: l.normalize('NFC'), hits: list.map(w => has(text(l), w)).filter(x => !!x) }))
  const best = found.reduce((a, b) => (b.hits.length > a.hits.length ? b : a), found[0] ?? { l: '', hits: [] })
  const first = Math.min(...best.hits.map(h => h.from), best.l.length)
  const from = best.hits.length && first > 60 ? best.l.lastIndexOf(' ', first - 45) + 1 : 0
  const end = best.l.length - from <= 170 ? best.l.length : best.l.lastIndexOf(' ', from + 160)
  const out = [{ text: from ? '… ' : '', mark: false }]
  let i = from
  for (const h of best.hits.sort((a, b) => a.from - b.from)) {
    if (h.from < i || h.to > end) continue
    out.push({ text: best.l.slice(i, h.from), mark: false }, { text: best.l.slice(h.from, h.to), mark: true })
    i = h.to
  }
  out.push({ text: best.l.slice(i, end) + (end < best.l.length ? '…' : ''), mark: false })
  return out.filter(p => p.text)
}

const NAME = 0, NAME_START = 1, TAG = 2, SUMMARY = 3, BODY = 4
/** Primeiro as páginas (nome, tipo e etiquetas, resumo), depois os itens de dentro delas com a busca no nome; por fim, o que só a cita no texto. */
export function rank<T extends Entry>(q: string, all: Ready<T>[]): Hit<T>[] {
  const list = wordsOf(q, all)
  if (!list.length) return []
  // Uma busca de uma ou duas letras só vale para nomes: nos textos, "la" e "el" estão por toda parte.
  const short = list.every(w => w.w.length < 3)
  const level = (d: Ready<T>, w: Word) => {
    const name = has(d.title, w)
    if (name?.whole) return NAME
    if (short) return undefined
    if (name) return NAME_START
    if (has(d.tags, w)) return TAG
    if (has(d.summary, w)?.whole) return SUMMARY
    return has(d.body, w)?.whole ? BODY : undefined
  }
  const hits = all.flatMap(d => {
    const levels = list.map(w => level(d, w))
    if (levels.includes(undefined)) return []
    const worst = Math.max(...(levels as number[]))
    const full = worst === NAME && tokens(d.doc.title).filter(t => !small.has(normalise(t))).length === list.length
    const cited = worst === BODY || (!!d.doc.part && worst > TAG)
    // Um item entra depois das páginas, a não ser que a busca diga o nome dele, inteiro ou quase.
    const score = cited ? 10 + (d.doc.part ? 1 : 0) : full ? (d.doc.part ? .5 : -1) : d.doc.part ? (worst === NAME && list.length > 1 ? 1.5 : 3.5 + worst) : worst
    const times = list.reduce((n, w) => n + count(d.title, w) + count(d.tags, w) + count(d.summary, w) + count(d.body, w), 0)
    return [{ hit: { ...d.doc, score, cited, excerpt: excerpt(worst < SUMMARY && d.doc.summary?.length ? d.doc.summary : d.doc.lines, list) }, times }]
  })
  // No mesmo nível vale a ordem do guia (lugares primeiro); entre os que só citam, quem fala mais.
  // Empate: o lugar permanente vem antes da atividade passageira da Agenda («picasso» abre no Museu Picasso, não na exposição do mês).
  const passing = (h: Hit<T>) => ((h as { group?: string }).group === 'Agenda' ? 1 : 0)
  return hits.sort((a, b) => a.hit.score - b.hit.score || (a.hit.score >= 10 ? b.times - a.times : 0) || passing(a.hit) - passing(b.hit)).map(h => h.hit)
}
