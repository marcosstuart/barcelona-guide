import { useEffect, useSyncExternalStore } from 'react'
import photosJson from './data/photos.json'
import photosBeyond from './data/photos-beyond.json'
import photosFood from './data/photos-food.json'
import photosTrad from './data/photos-traditions.json'
import photosDay from './data/photos-daytrips.json'
import type { Photo, Place } from './data/types'

/** Fotos das páginas. As de "O que ver" (photos-sights.json) vêm com a ficha: ver data/ficha.ts. */
export const photos = [...photosJson, ...photosBeyond, ...photosFood, ...photosDay, ...photosTrad] as Photo[]
export const asset = (p: string) => import.meta.env.BASE_URL + p
export const photoById = (id: string) => photos.find(p => p.id === id)
export const heroOf = (place: string) => photos.find(p => p.place === place && p.role === 'hero')
export const galleryOf = (place: string) => photos.filter(p => p.place === place && p.role === 'gallery')

/** Textos de um lugar em que a busca das listas procura. */
export const placeText = (p: Place & { region?: string }) => [p.name, p.region, ...p.description]
export const normalise = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Nome do site. O mesmo em scripts/prerender.ts, index.html e no manifesto. */
const BRAND = 'Guia de Barcelona e Catalunha'
export function useTitle(title?: string) {
  useEffect(() => {
    // Sem título: a página não existe, e quem o põe é o aviso.
    if (title === undefined) return
    document.title = title ? `${title} — ${BRAND}` : BRAND
  }, [title])
}

/* Favoritos e visitados: guardados só neste dispositivo. */
type Saved = { fav: string[]; seen: string[] }
const KEY = 'barcelona-guide'
const read = (): Saved => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { fav: Array.isArray(v.fav) ? v.fav : [], seen: Array.isArray(v.seen) ? v.seen : [] }
  } catch {
    return { fav: [], seen: [] }
  }
}
const none: Saved = { fav: [], seen: [] }
let saved = read()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
if (typeof window !== 'undefined') window.addEventListener('storage', () => { saved = read(); emit() })

export function toggleSaved(kind: keyof Saved, id: string) {
  const list = saved[kind]
  saved = { ...saved, [kind]: list.includes(id) ? list.filter(x => x !== id) : [...list, id] }
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* modo privado: fica só em memória */ }
  emit()
}
/** Marca ou desmarca de uma vez várias chaves de "visitado" (a mesma lista do botão "Visitado" das fichas). */
export function setSeen(ids: string[], on: boolean) {
  const rest = saved.seen.filter(x => !ids.includes(x))
  saved = { ...saved, seen: on ? [...rest, ...ids] : rest }
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* modo privado: fica só em memória */ }
  emit()
}
export const useSaved = () =>
  useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb) }, () => saved, () => none)

export const formatDistance = (m: number) =>
  m < 1000 ? `${Math.max(50, Math.round(m / 50) * 50)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`

/** Percursos a pé: metros arredondados a 10. O total soma os trechos já arredondados, para bater com a lista. */
export { formatWalk, walkTotal } from './walk-distance'

export const words = (q: string) => normalise(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
/** Um texto já normalizado tem todas as palavras da busca; o plural também acha o singular. */
export const hasAll = (text: string, q: string) => words(q).every(w => text.includes(w) || (w.length > 4 && w.endsWith('s') && text.includes(w.slice(0, -1))))
/** A busca de todas as listas: sem ligar a acentos nem a maiúsculas. */
export const found = (q: string, ...texts: (string | undefined)[]) => hasAll(normalise(texts.join(' ')), q)
