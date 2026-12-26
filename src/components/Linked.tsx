import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { mentions, type Links } from '../links'

/** Transforma em link a primeira menção de cada lugar num conjunto de textos. */
export function linkFirst(texts: string[], links?: Links): ReactNode[] {
  const all = mentions(texts, links)
  return texts.map((t, n) => {
    let at = 0
    const out: ReactNode[] = []
    for (const f of all.filter(x => x.text === n)) {
      out.push(t.slice(at, f.from), <Link key={f.from} to={f.url}>{t.slice(f.from, f.to)}</Link>)
      at = f.to
    }
    return out.length ? <>{out}{t.slice(at)}</> : t
  })
}

const List = ({ links }: { links: Links }) => (
  <ul className="place-links">
    {links.map(l => (
      <li key={l.to ?? l.label}>
        <div>{l.to ? <Link to={l.to}>{l.label}</Link> : <strong>{l.label}</strong>}{l.note && <p>{l.note}</p>}</div>
        {l.href && <a href={l.href} target="_blank" rel="noreferrer" aria-label={`Site oficial: ${l.label}`}>Site oficial</a>}
      </li>
    ))}
  </ul>
)

/** "Lugares deste passeio": a página de cada um no guia e o site oficial. Com vários dias, um grupo recolhido por dia. */
export const PlaceLinks = ({ groups }: { groups: { title: string; links: Links }[] }) => groups.length === 1 ? <List links={groups[0].links} /> : (
  <ul className="link-days">
    {groups.map((g, i) => (
      <li key={g.title}>
        <details open={i === 0}>
          <summary><strong>{g.title}</strong><span>{g.links.length} {g.links.length === 1 ? 'lugar' : 'lugares'}</span></summary>
          <List links={g.links} />
        </details>
      </li>
    ))}
  </ul>
)
