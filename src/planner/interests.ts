/**
 * Minha viagem: interesses de quem viaja, para escolher lugares. Nada aqui é classificação nova:
 * os temas são os das fichas de Barcelona (src/data/attractions.ts) e os tipos são os da página Museus (src/data/museums.json).
 * Lugar que o guia não classificou não combina com nenhum interesse, e continua na lista.
 */
import raw from '../data/museums.json' with { type: 'json' }
import { attractions } from '../data/attractions.ts'
import { themes } from '../data/categories.ts'
import { museumAlias, museumPlaceId } from '../data/museum-place.ts'

/** Tipos de museu que são o mesmo que um tema do guia. */
const SAME: Record<string, string> = { historia: 'historia', cultura: 'cultura', esporte: 'desporto', sabores: 'gastronomia' }
/** Tipos de museu sem tema correspondente, com o nome que têm na página Museus. */
const OWN: Record<string, string> = { arte: 'Arte', ciencia: 'Ciência', design: 'Design', musica: 'Música', mar: 'Mar' }

const byPlace = new Map<string, Set<string>>()
const put = (id: string, interest: string) => { if (!byPlace.has(id)) byPlace.set(id, new Set()); byPlace.get(id)!.add(interest) }
for (const a of attractions) for (const t of a.themes) put(a.id, t)
for (const m of (raw as any).museums as { id: string; type: string }[]) { const i = SAME[m.type] ?? (OWN[m.type] ? m.type : undefined); if (i) put(museumAlias[m.id] ?? museumPlaceId(m.id), i) }

/** O que se oferece para marcar: os temas do guia e os tipos de museu, só os que algum lugar tem. */
export const interests: { id: string; title: string }[] = [...themes, ...Object.entries(OWN).map(([id, title]) => ({ id, title }))].filter(i => [...byPlace.values()].some(s => s.has(i.id)))
export const isInterest = (id: unknown): id is string => typeof id === 'string' && interests.some(i => i.id === id)
/** Interesses de um lugar; vazio se o guia não o classificou. */
export const interestsOf = (place: string): string[] => [...(byPlace.get(place) ?? [])]
/** O lugar combina com algum dos interesses marcados? */
export const matches = (place: string, chosen: string[]) => chosen.some(i => byPlace.get(place)?.has(i))
/** Os que combinam primeiro, sem mudar a ordem dentro de cada grupo. */
export const byInterest = <T extends { id: string }>(list: T[], chosen: string[]): T[] => (chosen.length ? [...list.filter(p => matches(p.id, chosen)), ...list.filter(p => !matches(p.id, chosen))] : list)
