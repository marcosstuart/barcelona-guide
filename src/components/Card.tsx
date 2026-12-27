import { Link } from 'react-router-dom'
import type { Photo } from '../data/types'
import { useSaved } from '../lib'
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
  /** Chave de favorito */
  id: string
  /** Sem coração: os museus só se marcam como vistos */
  still?: true
}

/** Cartão único do guia. Em listas (`Cards`), vira linha no celular; `row` mantém a linha em todas as larguras. */
export function Card({ to, title, kicker, text, photo, facts, id, still, row, big }: CardData & { row?: boolean; big?: boolean }) {
  const seen = useSaved().seen.includes(id)
  return (
    <li className={`card${row ? ' card-row' : ''}`}>
      <div className="card-photo">
        <Picture photo={photo} sizes={row ? '180px' : `(min-width: 1100px) 33vw, (min-width: 600px) 50vw, ${big ? '100vw' : '180px'}`} />
        {!still && <Heart id={id} name={title} />}
      </div>
      <div className="card-text">
        <h3><Link to={to}>{title}</Link></h3>
        {kicker && <p className="card-kicker">{kicker}</p>}
        <p className="card-sum">{text}</p>
        <p className="card-facts">{[...facts, seen && seenWord(id)].filter(Boolean).join('\u00a0· ').replace(/ €/g, '\u00a0€')}</p>
      </div>
    </li>
  )
}

export const Cards = ({ items, row, big }: { items: CardData[]; row?: boolean; /** cartão grande também no celular */ big?: boolean }) => (
  <ul className={row ? 'rows' : `cards${big ? ' cards-big' : ''}`}>{items.map(c => <Card key={c.to} {...c} row={row} big={big} />)}</ul>
)
