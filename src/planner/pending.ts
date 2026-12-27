/** A escolha pendente fica nesta aba até entrar numa viagem ou a pessoa a dispensar: sair da página não a perde. */
import { useSyncExternalStore } from 'react'
import { noPending, parsePending, type Pending } from './use'

const KEY = 'barcelona-guide-escolha'
let now: Pending = noPending
try { now = parsePending(sessionStorage.getItem(KEY)) } catch { /* sem armazenamento: vale só nesta página */ }
const listeners = new Set<() => void>()
export const getPending = () => now
export function setPending(next: Pending) {
  if (next === now) return
  now = next.ids.length ? next : noPending
  try { if (now.ids.length) sessionStorage.setItem(KEY, JSON.stringify(now)); else sessionStorage.removeItem(KEY) } catch { /* idem */ }
  listeners.forEach(l => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const usePending = () => useSyncExternalStore(subscribe, getPending, () => noPending)
