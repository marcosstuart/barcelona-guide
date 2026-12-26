import { Link } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

export type Shortcut = { to: string; icon: IconName; /** curto, para o celular */ label: string; /** nome completo, nas telas largas e para leitor de tela: contém o curto */ name?: string }

/** Atalhos do cabeçalho: uma linha compacta de ícone e nome. */
export const Shortcuts = ({ links }: { links: Shortcut[] }) => (
  <ul className="shortcuts">{links.map(l => <li key={l.to}><Link to={l.to} aria-label={l.name}><Icon name={l.icon} />{l.name && <span className="sc-long">{l.name}</span>}<span className={l.name && 'sc-short'}>{l.label}</span></Link></li>)}</ul>
)
