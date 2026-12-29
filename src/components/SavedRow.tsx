import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Photo } from '../data/types'
import { asset } from '../lib'
import './saved-row.css'

/** Linha das páginas "Já vi" e "Favoritos". `off`: já visto ou tirado; fica no mesmo lugar, riscado e mais apagado. */
export function SavedRow({ name, to, note, photo, thumb, off, before, action, children }: { name: string; to: string; note: string; photo?: Photo; /** imagem sem os tamanhos de `photo` */ thumb?: string; off: boolean; before?: ReactNode; /** botão à direita */ action?: ReactNode; /** ações por baixo do nome */ children?: ReactNode }) {
  return (
    <li className={off ? 'saved-row saved-off' : 'saved-row'}>
      {before}
      {photo || thumb ? <img className="saved-thumb" src={asset(photo ? `${photo.file}-400.jpg` : thumb!)} width={56} height={56} alt="" loading="lazy" decoding="async" /> : <span className="saved-thumb" aria-hidden="true" />}
      <div className="saved-text"><Link to={to}>{name}</Link><span className="fine">{note}</span>{children}</div>
      {action}
    </li>
  )
}
