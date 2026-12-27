/** Minha viagem: a versão anterior e a de agora, dia a dia, só para ler. Usa a viagem que o "Desfazer" guarda. */
import { placeOf } from './engine.ts'
import type { Trip } from './types'

/** igual: mesmo dia e mesma posição relativa. posicao: mudou de lugar no dia. dia: veio de (ou foi para) outro dia. saiu: já não está na viagem. entrou: não estava. */
export type Mark = 'igual' | 'posicao' | 'dia' | 'saiu' | 'entrou'
export type CompareItem = { k: string; nome: string; mark: Mark; /** O outro dia (índice): para onde foi, na coluna de antes; de onde veio, na de agora */ other?: number }
export type CompareDay = { i: number; before: CompareItem[]; after: CompareItem[]; changed: boolean }

/** As chaves que ficam na mesma ordem relativa nas duas listas (a maior sequência comum). */
const steady = (a: string[], b: string[]): Set<string> => {
  const n = a.length, m = b.length, t = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const out = new Set<string>()
  for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { out.add(a[i]); i++; j++ } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++ }
  return out
}
const name = (p: string) => { try { return placeOf(p)?.nome ?? p } catch { return p } }

export const compareTrips = (a: Trip, b: Trip): CompareDay[] => {
  const dayIn = (t: Trip) => new Map(t.days.flatMap((d, i) => d.stops.map(s => [s.k, i] as const))), da = dayIn(a), db = dayIn(b)
  return Array.from({ length: Math.max(a.days.length, b.days.length) }, (_, i) => {
    const x = a.days[i]?.stops ?? [], y = b.days[i]?.stops ?? []
    const keep = steady(x.filter(s => db.get(s.k) === i).map(s => s.k), y.filter(s => da.get(s.k) === i).map(s => s.k))
    const before = x.map((s): CompareItem => { const to = db.get(s.k); return { k: s.k, nome: name(s.p), ...(to === undefined ? { mark: 'saiu' } : to !== i ? { mark: 'dia', other: to } : { mark: keep.has(s.k) ? 'igual' : 'posicao' }) } })
    const after = y.map((s): CompareItem => { const from = da.get(s.k); return { k: s.k, nome: name(s.p), ...(from === undefined ? { mark: 'entrou' } : from !== i ? { mark: 'dia', other: from } : { mark: keep.has(s.k) ? 'igual' : 'posicao' }) } })
    return { i, before, after, changed: [...before, ...after].some(s => s.mark !== 'igual') }
  })
}
/** Há alguma diferença de dia, de posição ou de paradas entre as duas? */
export const differs = (a: Trip, b: Trip) => compareTrips(a, b).some(d => d.changed)
/** A marca em palavras, para a coluna de antes e para a de agora. */
export const markText = (s: CompareItem, side: 'antes' | 'agora') =>
  s.mark === 'dia' ? (side === 'antes' ? `foi para o dia ${s.other! + 1}` : `veio do dia ${s.other! + 1}`) : s.mark === 'posicao' ? 'mudou de posição' : s.mark === 'saiu' ? 'saiu da viagem' : s.mark === 'entrou' ? 'entrou na viagem' : ''
