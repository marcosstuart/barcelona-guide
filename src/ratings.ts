import ratingsJson from './data/ratings.json'

/** Nota do guia, de 3 a 5 estrelas: opinião do guia, calculada por critério fixo (scripts/build-ratings.ts). Não é nota de visitantes. */
export type Rating = { stars: number }
export const ratings = ratingsJson as Record<string, Rating>
export const comma = (n: number) => n.toFixed(1).replace('.', ',')

/** Para a linha de fatos dos cartões: "★ 4,5" */
export const ratingFact = (id: string) => ratings[id] ? `★ ${comma(ratings[id].stars)}` : undefined
