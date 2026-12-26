import type { ReactNode } from 'react'
import { Rail, type Part } from './Rail'

/** Miolo de todas as páginas com seções, abaixo do cabeçalho: a barra das seções à esquerda e o conteúdo.
 *  `parts` segue a ordem da página; o que é falso (seção vazia ou filtrada) não entra. */
export function Paged({ parts, children, quiet }: { parts: (Part | false | 0 | '' | null | undefined)[]; children: ReactNode; /** sem o rótulo de apresentação da barra (resultados da busca) */ quiet?: boolean }) {
  return (
    <div className="paged">
      <div className="paged-side"><Rail parts={parts.filter((p): p is Part => !!p)} quiet={quiet} /></div>
      <div className="paged-in">{children}</div>
    </div>
  )
}

/** Seção das páginas de lista: filete, título e conteúdo na largura toda. */
export const Group = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} tabIndex={-1} className="grp" aria-labelledby={`h-${id}`}><h2 id={`h-${id}`}>{title}</h2>{children}</section>
)

/** A lista principal, com os filtros: abre a página, sem filete, e o título fica só para leitor de tela. */
export const MainList = ({ id, title, bar, children }: { id: string; title: string; bar: ReactNode; children: ReactNode }) => (
  <section id={id} tabIndex={-1} className="grp-main" aria-labelledby={`h-${id}`}>{bar}<h2 id={`h-${id}`} className="sr">{title}</h2>{children}</section>
)
