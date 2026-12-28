import { Link } from 'react-router-dom'
import type { Photo } from '../data/types'
import { glue, useSaved } from '../lib'
import { RatingNote } from './Stars'
import { Heart, Picture, seenWord } from './ui'

export type CardData = {
  to: string
  title: string
  /** Linha curta acima do resumo: categoria, zona ou tradução do nome */
  kicker?: string
  text: string
  photo?: Photo
  /** "Custo · Duração · Carro", nesta ordem (nas festas, a data no lugar da duração) */
  facts: (string | false | undefined | null)[]
  /** Linha com rótulo, por inteiro: nas festas, o que se vê nela; nos elementos, em que festas */
  more?: { label: string; text: string } | false
  /** Chave de favorito */
  id: string
  /** Sem coração: os museus só se marcam como vistos */
  still?: true
}

/** Cartão único do guia. Em listas (`Cards`), vira linha no celular; `row` mantém a linha em todas as larguras. */
export function Card({ to, title, kicker, text, photo, facts, more, id, still, row, big }: CardData & { row?: boolean; big?: boolean }) {
  const saved = useSaved(), seen = saved.seen.includes(id), fav = saved.fav.includes(id)
  // Como no mock: nome e uma linha curta. Nos roteiros e passeios, a duração e o carro; nos demais, a categoria.
  const plan = /^\/(roteiros|passeios|tres-dias)/.test(to)
  const line = (plan ? facts.slice(1).filter(Boolean).join(' · ') : kicker) || kicker || facts.filter(Boolean).join(' · ')
  const marks = [seen && `✓ ${seenWord(id)}`, fav && '♥ Favorito'].filter(Boolean).join(' · ')
  return (
    <li className={`card${row ? ' card-row' : ''}`}>
      <div className="card-photo">
        <Picture photo={photo} sizes={row ? '180px' : `(min-width: 1100px) 33vw, (min-width: 600px) 50vw, ${big ? '100vw' : '180px'}`} />
        {!still && <Heart id={id} name={title} />}
      </div>
      <div className="card-text">
        <h3><Link to={to}>{title}</Link></h3>
        {line && <p className="card-line">{glue(String(line))}</p>}
        {marks && <p className="card-marks">{marks}</p>}
        {kicker && <p className="card-kicker">{glue(kicker)}</p>}
        <p className="card-sum">{text}</p>
        {more && <p className="card-more"><strong>{more.label}:</strong> {more.text}</p>}
        {[...facts, seen && seenWord(id)].some(Boolean) && <p className="card-facts">{[...facts, seen && seenWord(id)].filter(Boolean).map(f => glue(String(f))).join('\u00a0· ')}</p>}
      </div>
    </li>
  )
}

export const Cards = ({ items, row, big }: { items: CardData[]; row?: boolean; /** cartão grande também no celular */ big?: boolean }) => (
  <>
    <ul className={row ? 'rows' : `cards${big ? ' cards-big' : ''}`}>{items.map(c => <Card key={c.to} {...c} row={row} big={big} />)}</ul>
    {items.some(c => c.facts.some(f => f && f.startsWith('Nota do guia'))) && <p><RatingNote /></p>}
  </>
)
