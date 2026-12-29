/** Atividades da Agenda postas em "Minha viagem". Guardadas só neste aparelho, à parte das viagens: o planejador não as conhece nem conta com elas no horário. */
import { useSyncExternalStore } from 'react'

/** O dia escolhido e um retrato da atividade: a lista da Agenda muda, e o que se guardou continua legível depois de ela sair de lá. */
export type Kept = { id: string; date: string; title: string; /** horário do dia; sem valor: a organização não publicou */ time?: string; place: string; url: string }
export const KEY = 'barcelona-guide-agenda'

const text = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length < 400
export function parseKept(raw: string | null): Kept[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]'), seen = new Set<string>()
    if (!Array.isArray(v)) return []
    return v.flatMap(x => (x && text(x.id) && text(x.date) && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && text(x.title) && text(x.place) && text(x.url) && x.url.startsWith('/agenda/') && !seen.has(x.id)
      ? (seen.add(x.id), [{ id: x.id, date: x.date, title: x.title, ...(text(x.time) && { time: x.time }), place: x.place, url: x.url }]) : []))
  } catch { return [] }
}
/** Uma atividade fica num dia só: escolher outro dia troca. */
export const withKept = (list: Kept[], k: Kept) => [...list.filter(x => x.id !== k.id), k].sort((a, b) => a.date.localeCompare(b.date) || startOf(a) - startOf(b))
const startOf = (k: Kept) => { const m = k.time?.match(/(\d{1,2})h(\d{2})?/); return m ? +m[1] * 60 + +(m[2] ?? 0) : 9999 }

const none: Kept[] = []
const load = () => { try { return parseKept(localStorage.getItem(KEY)) } catch { return none } }
let kept = load()
/** A última gravação falhou (modo privado, memória cheia): vale o que está na página. */
let onlyHere = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
function change(next: (list: Kept[]) => Kept[]) {
  // Parte do que está guardado agora: outra aba pode ter mexido.
  if (!onlyHere) kept = load()
  kept = next(kept)
  try { localStorage.setItem(KEY, JSON.stringify(kept)); onlyHere = false } catch { onlyHere = true }
  emit()
}
if (typeof window !== 'undefined') {
  const refresh = () => { kept = load(); onlyHere = false; emit() }
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) refresh() })
  window.addEventListener('pageshow', e => { if (e.persisted && !onlyHere) refresh() })
}
export const keep = (k: Kept) => change(list => withKept(list, k))
export const unkeep = (id: string) => change(list => list.filter(x => x.id !== id))
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }
export const useKept = () => useSyncExternalStore(subscribe, () => kept, () => none)
