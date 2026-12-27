import { Link } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

export type Shortcut = { to: string; icon: IconName; /** curto, para o celular */ label: string; /** nome completo, nas telas largas e para leitor de tela: contém o curto */ name?: string }

/** Introdução longa: o primeiro parágrafo fica à vista e o resto abre no toque, para a lista não começar duas telas abaixo. O texto não muda. */
export const Intro = ({ text }: { text: string[] }) => (
  <>
    <p className="lead">{text[0]}</p>
    {text.length > 1 && <details className="intro-more"><summary>Continuar lendo</summary>{text.slice(1).map(p => <p key={p} className="read">{p}</p>)}</details>}
  </>
)

/** Uma entrada grande: ícone, nome e uma linha que diz o que há lá. Em listas `.goes`. */
export const Go = ({ to, icon, title, text }: { to: string; icon: IconName; title: string; text: string }) => (
  <li><Link to={to}><Icon name={icon} /><span><strong>{title}</strong><small>{text}</small></span></Link></li>
)

/** Atalhos do cabeçalho: uma linha compacta de ícone e nome. */
export const Shortcuts = ({ links }: { links: Shortcut[] }) => (
  <ul className="shortcuts">{links.map(l => <li key={l.to}><Link to={l.to} aria-label={l.name}><Icon name={l.icon} />{l.name && <span className="sc-long">{l.name}</span>}<span className={l.name && 'sc-short'}>{l.label}</span></Link></li>)}</ul>
)
