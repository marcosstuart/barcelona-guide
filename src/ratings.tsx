import ratingsJson from './data/ratings.json'

/** Nota pública de visitantes, lida à mão numa fonte aberta: sempre com fonte e data. Não é nota do guia. */
export type Rating = { stars: number; count: number; source: string; url: string; date: string; /** quando a nota é de uma parte da ficha, o nome dela */ of?: string }
export const ratings = ratingsJson as Record<string, Rating>

const months = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.']
const comma = (n: number) => n.toFixed(1).replace('.', ',')
/** 343451 → "343 mil"; 1250000 → "1,2 milhão"; 870 → "870" */
export const countText = (n: number) => n >= 1_000_000 ? `${comma(Math.floor(n / 100_000) / 10)} ${n >= 2_000_000 ? 'milhões' : 'milhão'}` : n >= 1000 ? `${Math.floor(n / 1000)} mil` : String(n)
export const ratingDate = (iso: string) => `${months[Number(iso.slice(5, 7)) - 1]} de ${iso.slice(0, 4)}`

/** Para a linha de fatos dos cartões: "★ 4,8" */
export const ratingFact = (id: string) => ratings[id] ? `★ ${comma(ratings[id].stars)}` : undefined

/** Estrelas, nota, número de avaliações, fonte e data. Sem nota registrada, não aparece nada. */
export function Stars({ id }: { id: string }) {
  const r = ratings[id]
  if (!r) return null
  const label = `${comma(r.stars)} de 5 estrelas, ${countText(r.count)} avaliações de visitantes${r.of ? ` de ${r.of}` : ''} no ${r.source}, lido em ${ratingDate(r.date)}`
  return (
    <span className="rating">
      <span className="rating-stars" role="img" aria-label={label}><span style={{ width: `${(r.stars / 5) * 100}%` }} /></span>
      <strong aria-hidden="true">{comma(r.stars)}</strong>
      <span className="fine" aria-hidden="true"> · {countText(r.count)} avaliações de visitantes{r.of && ` de ${r.of}`} no <a href={r.url} target="_blank" rel="noreferrer">{r.source}</a> · {ratingDate(r.date)}</span>
    </span>
  )
}
