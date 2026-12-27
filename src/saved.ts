/** Favoritos e "Já vi": guardados só neste aparelho, na mesma chave e no mesmo formato desde a primeira versão. */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

export type Saved = { fav: string[]; seen: string[] }
export type SavedKind = keyof Saved
export const KEY = 'barcelona-guide'

/** Um passeio a um destino é o mesmo lugar: marcar um como visto marca o outro.
 *  "Santes Creus e Valls" fica de fora: é só parte da ficha dos mosteiros. Conferido com day-trips.ts em saved.test.ts. */
export const samePlace: Record<string, string> = {
  'passeio/sitges': 'sitges', 'passeio/montserrat': 'montserrat', 'passeio/girona': 'girona', 'passeio/figueres': 'figueres', 'passeio/tarragona': 'tarragona',
  'passeio/portaventura': 'portaventura', 'passeio/tossa-de-mar': 'tossa-de-mar', 'passeio/montblanc': 'montblanc', 'passeio/besalu-garrotxa': 'garrotxa',
  'passeio/emporda': 'peratallada-pals', 'passeio/rupit': 'rupit', 'passeio/vall-de-nuria': 'vall-de-nuria', 'passeio/la-molina': 'la-molina-masella',
}
const twin = new Map(Object.entries(samePlace).flatMap(([a, b]) => [[a, b], [b, a]]))
const withTwins = (ids: string[]) => [...new Set(ids.flatMap(id => { const t = twin.get(id); return t ? [id, t] : [id] }))]

const ids = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [])
const object = (text: string | null): Record<string, unknown> => {
  try { const v = JSON.parse(text ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {} } catch { return {} }
}
/** Lê o que está guardado, de qualquer versão. As marcações antigas, feitas só de um lado (passeio ou destino), passam a valer dos dois. */
export const parseSaved = (text: string | null): Saved => { const v = object(text); return { fav: ids(v.fav), seen: withTwins(ids(v.seen)) } }
/** Texto a guardar por cima de `old`: o que esta versão não conhece fica como estava. */
export const formatSaved = (s: Saved, old: string | null = null) => JSON.stringify({ ...object(old), ...s })

const put = (list: string[], some: string[], on: boolean) => { const rest = list.filter(x => !some.includes(x)); return on ? [...rest, ...some] : rest }
export const withSeen = (s: Saved, some: string[], on: boolean): Saved => ({ ...s, seen: put(s.seen, withTwins(some), on) })
export const withFav = (s: Saved, id: string, on: boolean): Saved => ({ ...s, fav: on && s.fav.includes(id) ? s.fav : put(s.fav, [id], on) })

const none: Saved = { fav: [], seen: [] }
const load = (): Saved => { try { return parseSaved(localStorage.getItem(KEY)) } catch { return none } }
let saved = load()
/** A última gravação falhou (modo privado, memória cheia): o que vale é o que está na página. */
let onlyHere = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())

function change(next: (s: Saved) => Saved) {
  let text: string | null = null
  // Parte do que está guardado agora: outra aba pode ter mexido.
  if (!onlyHere) try { text = localStorage.getItem(KEY); saved = parseSaved(text) } catch { /* sem acesso: fica o que está na página */ }
  saved = next(saved)
  try { localStorage.setItem(KEY, formatSaved(saved, text)); onlyHere = false } catch { onlyHere = true }
  emit()
}
if (typeof window !== 'undefined') {
  const refresh = () => { saved = load(); onlyHere = false; emit() }
  // Outra aba mexeu (sem chave: apagou tudo).
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) refresh() })
  // Página que volta da memória do navegador: não recebeu os avisos enquanto estava parada.
  window.addEventListener('pageshow', e => { if (e.persisted && !onlyHere) refresh() })
}

export const getSaved = () => saved
/** Marca ou desmarca "Já vi", nas fichas e nas listas. */
export const setSeen = (some: string[], on: boolean) => change(s => withSeen(s, some, on))
export const setFav = (id: string, on: boolean) => change(s => withFav(s, id, on))
export const toggleSaved = (kind: SavedKind, id: string) => { const on = !saved[kind].includes(id); if (kind === 'fav') setFav(id, on); else setSeen([id], on) }

const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }
export const useSaved = () => useSyncExternalStore(subscribe, getSaved, () => none)

/** O que estava guardado quando a página abriu (ou no último `renew`): uma lista filtrada por isto não faz sumir o que se acabou de marcar.
 *  A primeira leitura é depois de montar, porque o HTML publicado não sabe o que há no aparelho. */
export function useSavedAtStart(): [Saved, renew: () => void] {
  const now = useSaved()
  const [start, setStart] = useState<Saved>()
  const renew = useCallback(() => setStart(getSaved()), [])
  useEffect(renew, [renew])
  return [start ?? now, renew]
}
