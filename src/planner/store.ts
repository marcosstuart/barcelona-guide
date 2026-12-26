/** Minha viagem: viagens guardadas só neste dispositivo, e o código de partilha por link. */
import { useSyncExternalStore } from 'react'
import { places, bases } from './engine.ts'
import type { Trip } from './types'

const KEY = 'barcelona-guide-viagens'
const read = (): Trip[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.map(clean).filter((t): t is Trip => !!t) : []
  } catch { return [] }
}
let trips: Trip[] | null = null
const all = () => (trips ??= read())
const listeners = new Set<() => void>()
const commit = (next: Trip[]) => {
  trips = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* modo privado: fica só em memória */ }
  listeners.forEach(l => l())
}
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === KEY) { trips = read(); listeners.forEach(l => l()) } })
const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb) }

export const newId = () => Math.random().toString(36).slice(2, 10)
/** Viagens guardadas, da mais recente para a mais antiga. */
export const useTrips = () => useSyncExternalStore(subscribe, all)
export const useTrip = (id: string | null | undefined) => useTrips().find(t => t.id === id)
export const getTrip = (id: string) => all().find(t => t.id === id)
/** Guarda (cria ou substitui) e atualiza a data de edição. */
export const saveTrip = (t: Trip) => {
  const next = { ...t, edited: Date.now() }
  commit([next, ...all().filter(x => x.id !== t.id)])
  return next
}
export const deleteTrip = (id: string) => commit(all().filter(t => t.id !== id))
export const duplicateTrip = (id: string) => {
  const t = getTrip(id)
  return t && saveTrip({ ...structuredClone(t), id: newId(), name: `${t.name} (cópia)`, done: {} })
}
/** Caminho interno do editor de uma viagem guardada. */
export const tripUrl = (id: string) => `/minha-viagem/viagem?id=${id}`

const HHMM = /^\d\d:\d\d$/
/** Valida uma viagem vinda de fora (link ou armazenamento antigo). Devolve null se não servir; ignora o que não conhece. */
export function clean(v: any): Trip | null {
  if (!v || v.v !== 1 || !Array.isArray(v.days) || !v.days.length || v.days.length > 21 || !/^\d{4}-\d\d-\d\d$/.test(v.date)) return null
  const okPlace = (p: unknown) => typeof p === 'string' && (!places.length || places.some(x => x.id === p))
  const okBase = (b: unknown): b is string => typeof b === 'string' && (!bases.length || bases.some(x => x.id === b))
  const seen = new Set<string>()
  const days = v.days.map((d: any) => ({
    sleep: okBase(d?.sleep) ? d.sleep : 'barcelona',
    ...(d?.lock ? { lock: true } : {}),
    ...(d?.ms ? { ms: true } : {}),
    ...(Array.isArray(d?.choice) ? { choice: d.choice.filter(okPlace) } : {}),
    stops: (Array.isArray(d?.stops) ? d.stops : []).filter((s: any) => s && okPlace(s.p)).slice(0, 20).map((s: any) => {
      let k = typeof s.k === 'string' && s.k && !seen.has(s.k) ? s.k : newId()
      seen.add(k)
      return {
        k, p: s.p,
        ...(Number.isFinite(s.min) && s.min >= 5 && s.min <= 1440 ? { min: Math.round(s.min) } : {}),
        ...(typeof s.at === 'string' && HHMM.test(s.at) ? { at: s.at } : {}),
        ...(s.lock ? { lock: true } : {}),
        ...(Number.isFinite(s.rmin) && s.rmin > 0 ? { rmin: Math.round(s.rmin) } : {}),
        ...(s.fora === true ? { fora: true } : {}),
      }
    }),
  }))
  const done: Trip['done'] = {}
  if (v.done && typeof v.done === 'object') for (const [k, s] of Object.entries(v.done)) if (seen.has(k) && (s === 'feito' || s === 'pulado')) done[k] = s
  return {
    v: 1,
    id: typeof v.id === 'string' && /^[a-z0-9]{4,16}$/.test(v.id) ? v.id : newId(),
    name: typeof v.name === 'string' && v.name.trim() ? v.name.trim().slice(0, 80) : 'Minha viagem',
    date: v.date,
    from: okBase(v.from) ? v.from : 'barcelona',
    to: okBase(v.to) ? v.to : 'barcelona',
    mode: v.mode === 'tp' ? 'tp' : 'carro',
    pace: v.pace === 'rapido' || v.pace === 'tranquilo' ? v.pace : 'equilibrado',
    start: typeof v.start === 'string' && HHMM.test(v.start) ? v.start : '09:00',
    lunch: v.lunch !== false,
    ...(v.walk ? { walk: true } : {}),
    days,
    out: (Array.isArray(v.out) ? v.out : []).filter((o: any) => o && okPlace(o.p)).slice(0, 60).map((o: any) => ({ p: o.p, why: String(o.why ?? '').slice(0, 200), ...(Number.isFinite(o.min) && o.min >= 5 && o.min <= 1440 ? { min: Math.round(o.min) } : {}), ...(typeof o.at === 'string' && HHMM.test(o.at) ? { at: o.at } : {}), ...(o.fora === true ? { fora: true } : {}) })),
    done,
    ...(typeof v.src === 'string' ? { src: v.src.slice(0, 60) } : {}),
    edited: Number.isFinite(v.edited) ? v.edited : Date.now(),
  }
}

const b64 = (bytes: Uint8Array) => { let s = ''; bytes.forEach(b => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
/** Código da viagem para pôr num link. Não leva o acompanhamento (feito/pulado) nem o identificador local. */
export const encodeTrip = (t: Trip) => {
  const { id: _id, done: _done, edited: _edited, ...rest } = t
  return b64(new TextEncoder().encode(JSON.stringify(rest)))
}
/** Lê um código de partilha. Devolve uma viagem com identificador novo, ainda não guardada, ou null se o código não servir. */
export const decodeTrip = (code: string): Trip | null => {
  try { return clean({ ...JSON.parse(new TextDecoder().decode(unb64(code))), id: newId(), done: {} }) } catch { return null }
}
/** Endereço completo para compartilhar. */
export const shareUrl = (t: Trip) => `${location.origin}${import.meta.env.BASE_URL}minha-viagem/viagem#d=${encodeTrip(t)}`
