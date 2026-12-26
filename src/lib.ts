import { useEffect, useSyncExternalStore } from 'react'
import { attractions } from './data/attractions'
import { beyond } from './data/beyond'
import photosJson from './data/photos.json'
import photosBeyond from './data/photos-beyond.json'
import photosFood from './data/photos-food.json'
import photosTrad from './data/photos-traditions.json'
import photosDay from './data/photos-daytrips.json'
import photosSights from './data/photos-sights.json'
import type { Photo, Place } from './data/types'

export const photos = [...photosJson, ...photosBeyond, ...photosFood, ...photosDay, ...photosTrad, ...photosSights] as Photo[]
export const asset = (p: string) => import.meta.env.BASE_URL + p
export const photoById = (id: string) => photos.find(p => p.id === id)
export const heroOf = (place: string) => photos.find(p => p.place === place && p.role === 'hero')
export const galleryOf = (place: string) => photos.filter(p => p.place === place && p.role === 'gallery')

const inCity = new Map<string, Place>(attractions.map(a => [a.id, a]))
export const findPlace = (id: string): Place | undefined => inCity.get(id) ?? beyond.find(b => b.id === id)
export const placeUrl = (id: string) => (inCity.has(id) ? `/lugar/${id}` : `/catalunha/${id}`)

/** Nome ou texto da descrição contém a pesquisa, sem ligar a acentos. */
export const matches = (p: Place & { region?: string }, q: string) => normalise([p.name, p.region, ...p.description].join(' ')).includes(normalise(q.trim()))
export const normalise = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — Barcelona, The City Guide` : 'Barcelona — The City Guide'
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
let saved = read()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
window.addEventListener('storage', () => { saved = read(); emit() })

export function toggleSaved(kind: keyof Saved, id: string) {
  const list = saved[kind]
  saved = { ...saved, [kind]: list.includes(id) ? list.filter(x => x !== id) : [...list, id] }
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* modo privado: fica só em memória */ }
  emit()
}
export const useSaved = () =>
  useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb) }, () => saved)

export const formatDistance = (m: number) =>
  m < 1000 ? `${Math.max(50, Math.round(m / 50) * 50)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`

/** A busca de todas as listas: sem ligar a acentos nem a maiúsculas. */
export const found = (q: string, ...texts: (string | undefined)[]) => !q.trim() || normalise(texts.join(' ')).includes(normalise(q.trim()))
