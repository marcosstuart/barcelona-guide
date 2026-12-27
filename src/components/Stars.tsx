import { comma, ratings } from '../ratings'

/** Estrelas, nota e a palavra "nota do guia". Sem nota registrada, não aparece nada. */
export function Stars({ id }: { id: string }) {
  const r = ratings[id]
  if (!r) return null
  return (
    <span className="rating">
      <span className="rating-stars" role="img" aria-label={`Nota do guia: ${comma(r.stars)} de 5 estrelas`}><span style={{ width: `${(r.stars / 5) * 100}%` }} /></span>
      <strong aria-hidden="true">{comma(r.stars)}</strong>
      <span className="fine" aria-hidden="true"> · nota do guia</span>
    </span>
  )
}
