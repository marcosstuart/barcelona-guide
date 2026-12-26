import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useFilters, useIndex } from '../components/FilterBar'
import { Hits } from '../components/Hits'
import { Paged } from '../components/Paged'
import { Icon } from '../components/ui'
import { useTitle } from '../lib'
import { slug } from '../slug'

const ideas = ['Gaudí', 'paella', 'praia', 'trilha', 'castells', 'Dalí', 'cava', 'neve']
const FEW = 5

/** Busca no guia inteiro. O que se busca fica no endereço: ao voltar de um resultado, a lista está lá. */
export default function Search() {
  useTitle('Buscar')
  const { q, onQ } = useFilters()
  const { index, failed } = useIndex(true)
  const field = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState<string[]>([])
  useEffect(() => { if (!q) field.current?.focus({ preventScroll: true }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const hits = index?.search(q) ?? []
  // Os tipos com a busca no nome vêm antes dos que só a citam.
  const groups = (index?.groups ?? []).map(g => ({ g, list: hits.filter(h => h.group === g) })).filter(x => x.list.length).sort((a, b) => a.list[0].rank - b.list[0].rank)
  const keys = (e: KeyboardEvent) => {
    const down = e.key === 'ArrowDown' || (e.key === 'Enter' && e.target === field.current)
    if (!down && e.key !== 'ArrowUp') return
    const list = [field.current!, ...box.current!.querySelectorAll<HTMLElement>('[data-hit]')], now = list.indexOf(document.activeElement as HTMLInputElement)
    const to = list[now + (down ? 1 : -1)]
    if (now < 0 || !to) return
    e.preventDefault()
    to.focus()
  }
  return (
    <div className="finder" ref={box} onKeyDown={keys}>
      <div className="wrap">
      <h1>Buscar</h1>
      <form role="search" onSubmit={e => e.preventDefault()}>
        <label className="search"><Icon name="search" /><span className="sr">Buscar no guia inteiro</span>
          <input ref={field} type="search" enterKeyHint="search" autoComplete="off" placeholder="Lugar, prato, festa, trilha…" value={q} onChange={e => { setMore([]); onQ(e.target.value) }} />
        </label>
      </form>
      <p className="count" role="status">{failed ? 'A busca não carregou. Verifique a conexão e recarregue a página.' : !q.trim() ? 'Procura em lugares, passeios, roteiros, trilhas, museus, festas, comida e tradições.' : !index ? 'Carregando…' : hits.length ? `${hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}` : `Nada no guia fala de “${q.trim()}”. Tente uma palavra só, ou outra grafia.`}</p>
      {(!q.trim() || (index && !hits.length)) && <p className="finder-ideas">{ideas.map(i => <button type="button" className="chip" key={i} onClick={() => onQ(i)}>{i}</button>)}</p>}
      </div>
      {groups.length > 0 && <Paged quiet parts={groups.map(({ g }) => ({ id: `r-${slug(g)}`, title: g }))}>
      <div className="wrap">
      {groups.map(({ g, list }) => (
        <section key={g} id={`r-${slug(g)}`} tabIndex={-1} aria-labelledby={`h-r-${slug(g)}`}>
          <h2 id={`h-r-${slug(g)}`}>{g} <small>{list.length}</small></h2>
          <Hits list={more.includes(g) ? list : list.slice(0, FEW)} />
          {list.length > FEW && !more.includes(g) && <button type="button" className="btn btn-quiet" onClick={() => setMore([...more, g])}>Ver mais {list.length - FEW}<span className="sr"> em {g}</span></button>}
        </section>
      ))}
      </div>
      </Paged>}
      {q.trim() && <p className="wrap fine">Não achou? Veja as listas de <Link to="/lugares">Lugares</Link>, <Link to="/catalunha">Catalunha</Link> e <Link to="/comida">Comida</Link>.</p>}
    </div>
  )
}
