import { Link } from 'react-router-dom'
import type { Hit } from '../search-index'
import './hits.css'

/** Resultados de busca: nome, o que é e onde está, e o trecho que fala do que se buscou. */
export const Hits = ({ list }: { list: Hit[] }) => (
  <ul className="hits">{list.map((h, n) => (
    <li key={h.to + n}><Link to={h.to} data-hit>
      <strong>{h.title}</strong>
      {h.sub && <span className="hit-sub">{h.sub}</span>}
      <span className="hit-text">{h.excerpt.map((p, i) => (p.mark ? <mark key={i}>{p.text}</mark> : p.text))}</span>
    </Link></li>
  ))}</ul>
)
