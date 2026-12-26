import type { ReactNode } from 'react'
import type { Photo } from '../data/types'
import { Picture } from './ui'

export type TimelineItem = {
  key: string
  id?: string
  /** Hora, "Partida" ou número da parada */
  at: ReactNode
  title?: ReactNode
  text?: ReactNode
  /** Duração, custo, opcional… */
  meta?: ReactNode
  photo?: Photo
  /** Trecho desde a parada anterior */
  leg?: ReactNode
  extra?: ReactNode
  /** Partida e fim do dia */
  edge?: boolean
}

/** Linha do tempo única da "Programação": passeios, roteiros e três dias. */
export const Timeline = ({ items }: { items: TimelineItem[] }) => (
  <ol className="tl">
    {items.map(i => (
      <li key={i.key} id={i.id} className={i.edge ? 'tl-edge' : undefined}>
        {i.leg && <p className="tl-leg">{i.leg}</p>}
        <div className={i.photo ? 'tl-in tl-photo' : 'tl-in'}>
          <span className="tl-at">{i.at}</span>
          <div className="tl-text">
            {i.title && <h3>{i.title}</h3>}
            {i.text && <p>{i.text}</p>}
            {i.meta && <p className="tl-meta">{i.meta}</p>}
            {i.extra}
          </div>
          {i.photo && <Picture photo={i.photo} sizes="(min-width: 600px) 160px, 28vw" />}
        </div>
      </li>
    ))}
  </ol>
)
