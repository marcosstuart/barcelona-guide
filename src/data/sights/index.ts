import type { Sight, SightFile } from '../types'

/** Um arquivo por ficha (<id>.json): basta criá-lo, sem registar em lado nenhum. */
const files = import.meta.glob<SightFile>('./*.json', { eager: true, import: 'default' })
const byPlace = new Map(Object.values(files).map(f => [f.place, f.items]))

export const sightsOf = (place: string): Sight[] => byPlace.get(place) ?? []
