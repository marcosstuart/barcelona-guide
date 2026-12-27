import ratingsJson from './data/ratings.json' with { type: 'json' }

/** Nota do guia, de 3 a 5 estrelas: opinião do guia, calculada por critério fixo (scripts/build-ratings.ts). Não é nota de visitantes. */
export type Rating = { stars: number }
export const ratings = ratingsJson as Record<string, Rating>
export const comma = (n: number) => n.toFixed(1).replace('.', ',')

/** Para a linha de fatos dos cartões: "Nota do guia ★ 4,5". Sempre com o nome, para não parecer nota de visitantes. */
export const ratingFact = (id: string) => ratings[id] ? `Nota do guia ★ ${comma(ratings[id].stars)}` : undefined
