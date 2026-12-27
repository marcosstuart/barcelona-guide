import { comma, ratings } from '../ratings'

/** O que é a nota, numa linha: vai junto de onde há estrelas. */
export const RatingNote = () => <span className="rating-note fine">Nota do guia: opinião editorial, por critérios fixos sobre o que o guia diz do lugar. Não é avaliação de visitantes.</span>

/** Estrelas, nota e a palavra "nota do guia". Sem nota registrada, não aparece nada. */
export function Stars({ id, explain }: { id: string; explain?: boolean }) {
  const r = ratings[id]
  if (!r) return null
  return (
    <span className="rating">
      <span className="rating-stars" role="img" aria-label={`Nota do guia: ${comma(r.stars)} de 5 estrelas`}><span style={{ width: `${(r.stars / 5) * 100}%` }} /></span>
      <strong aria-hidden="true">{comma(r.stars)}</strong>
      <span className="fine" aria-hidden="true"> · nota do guia</span>
      {explain && <RatingNote />}
    </span>
  )
}
