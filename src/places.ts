import { attractions } from './data/attractions'
import { beyond } from './data/beyond'
import type { Place } from './data/types'

const inCity = new Map<string, Place>(attractions.map(a => [a.id, a]))
export const findPlace = (id: string): Place | undefined => inCity.get(id) ?? beyond.find(b => b.id === id)
export const placeUrl = (id: string) => (inCity.has(id) ? `/lugar/${id}` : `/catalunha/${id}`)
