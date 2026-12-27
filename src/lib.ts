import { useEffect } from 'react'
import photosJson from './data/photos.json'
import photosBeyond from './data/photos-beyond.json'
import photosFood from './data/photos-food.json'
import photosTrad from './data/photos-traditions.json'
import photosDay from './data/photos-daytrips.json'
import type { Photo, Place } from './data/types'

/** Não separa, na quebra de linha, um número da sua unidade ("1 h 30", "16 €", "1–2 h") nem deixa o ponto que separa dois dados no começo da linha. */
export const glue = (text: string) => text.replace(/(\d) (?=(?:€|h|min|km|m|dias?|paradas?)(?![\p{L}\d]))/gu, '$1\u00a0').replace(/(\d\u00a0h) (?=\d\d(?!\d))/g, '$1\u00a0').replace(/(\d)–(?=\d)/g, '$1–\u2060').replace(/ · /g, '\u00a0· ')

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

/* Favoritos e "Já vi": ver saved.ts. */
export { setSeen, toggleSaved, useSaved } from './saved'

export const formatDistance = (m: number) =>
  m < 1000 ? `${Math.max(50, Math.round(m / 50) * 50)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`

/** Percursos a pé: metros arredondados a 10. O total soma os trechos já arredondados, para bater com a lista. */
export { formatWalk, walkTotal } from './walk-distance'

export const words = (q: string) => normalise(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
/** Um texto já normalizado tem todas as palavras da busca; o plural também acha o singular. */
export const hasAll = (text: string, q: string) => words(q).every(w => text.includes(w) || (w.length > 4 && w.endsWith('s') && text.includes(w.slice(0, -1))))
/** A busca de todas as listas: sem ligar a acentos nem a maiúsculas. */
export const found = (q: string, ...texts: (string | undefined)[]) => hasAll(normalise(texts.join(' ')), q)
