/** Distâncias aproximadas e o que se sabe de cada lugar de Barcelona, para "O que fazer hoje", "Perto" e o mapa. */
import type { CardData } from './components/Card'
import { cityCard } from './city-cards'
import { modeOf } from './cost'
import { attractions } from './data/attractions'
import { categories } from './data/categories'
import { museumPhoto, museumTypes, museums } from './data/museums'
import cityJson from './data/practical/city.json'
import { trips } from './data/trips'

export type Point = { lat: number; lng: number }

/** Metros em linha reta, com a mesma conta de scripts/build-walks.ts. */
export const straight = (a: Point, b: Point) => Math.hypot((b.lat - a.lat) * 111320, (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180))
/** Mais longe que isto do lugar mais próximo, a pessoa não está em Barcelona. */
export const FAR = 30_000
/** "cerca de 12 min a pé" até 3 km (75 m por minuto, como nos percursos do guia); mais longe, "cerca de 5,4 km". */
export const howFar = (m: number) => (m <= 3000 ? `cerca de ${Math.max(1, Math.round(m / 75))} min a pé` : `cerca de ${(m / 1000).toFixed(1).replace('.', ',')} km`)

/** Tempo de visita em minutos, o maior do intervalo; o que vem depois do ponto e vírgula é um extra. */
export function visitMinutes(text: string): number | undefined {
  const main = text.split(/[;,]/)[0]
  if (/meio dia/i.test(main)) return 240
  const end = main.split('–').at(-1)!
  const h = end.match(/(\d+) h(?: (\d+))?/)
  if (h) return +h[1] * 60 + +(h[2] ?? 0)
  const m = end.match(/(\d+) min/)
  return m ? +m[1] : undefined
}

export type NearPlace = Point & {
  card: CardData
  /** Preço do adulto, em euros. Sem valor: o guia não tem */
  adult?: number
  free: boolean
  /** Minutos de visita, no máximo. Sem valor: o guia não tem */
  minutes?: number
  /** Só `true` onde o guia já o diz; nos outros lugares não se sabe */
  kids: boolean
  covered: boolean
}

const visit = cityJson as unknown as Record<string, { visit: string } | undefined>
const stopsOf = (id: string) => new Set(trips.find(t => t.id === id)?.days.flatMap(d => d.stops))
/** O guia já diz quais lugares servem com crianças e com chuva: são as paradas destes dois roteiros. */
const kids = stopsOf('com-criancas'), rain = stopsOf('dias-de-chuva')
/** Museus que são o mesmo lugar de uma ficha. */
const same = new Set(['mnac', 'fcb'])

export const nearPlaces: NearPlace[] = [
  ...attractions.map((a): NearPlace => {
    const price = modeOf(a.id)?.preco
    return {
      lat: a.lat, lng: a.lng, card: cityCard(a, categories.find(c => c.id === a.category)!.short),
      adult: price?.adulto ?? undefined, free: !!price?.gratis, minutes: visitMinutes(visit[a.id]?.visit ?? ''), kids: kids.has(a.id), covered: rain.has(a.id),
    }
  }),
  // Fechado para obras não é programa para hoje.
  ...museums.filter(m => !same.has(m.id) && !m.closed).map((m): NearPlace => ({
    lat: m.lat, lng: m.lng, adult: m.price.adult, free: m.price.adult === 0, minutes: visitMinutes(m.visit), kids: m.kids, covered: true,
    card: {
      to: `/museus#${m.id}`, title: m.name.split(' — ')[0], kicker: `Museu, ${museumTypes[m.type].toLowerCase()}`, text: m.text[0], photo: museumPhoto(m.id), id: `museu/${m.id}`, still: true,
      facts: [m.price.adult ? `${String(m.price.adult).replace('.', ',')} €` : 'Grátis', m.visit.split(';')[0]],
    },
  })),
]
