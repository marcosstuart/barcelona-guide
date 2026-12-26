import type { ReactNode } from 'react'

/** Seção de ficha: título à esquerda e uma só coluna de leitura à direita (no celular, um sobre o outro). */
export const Section = ({ id, title, band, children }: { id: string; title: string; /** fundo de areia, de lado a lado */ band?: boolean; children: ReactNode }) => (
  <section id={id} tabIndex={-1} className={`sec${band ? ' sec-band' : ''}`} aria-labelledby={`h-${id}`}>
    <div className="wrap sec-in">
      <h2 id={`h-${id}`}>{title}</h2>
      <div className="sec-body">{children}</div>
    </div>
  </section>
)
