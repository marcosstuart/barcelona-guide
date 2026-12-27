import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useFilters, useIndex } from '../components/FilterBar'
import { Hits } from '../components/Hits'
import { Icon } from '../components/ui'
import { useTitle } from '../lib'

/** O que se quer fazer, e depois nomes: as primeiras respondem com os dados do guia. */
const ideas = ['Grátis', 'Barato', 'Com crianças', 'Chuva', 'Perto', 'Vista', 'Praia', 'Gaudí', 'Dalí', 'Castells']
const FEW = 10

/** Busca no guia inteiro. O que se busca fica no endereço: ao voltar de um resultado, a lista está lá. */
export default function Search() {
  useTitle('Buscar')
  const { q, onQ } = useFilters()
  const { index, failed } = useIndex(true)
  const field = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null)
  const [all, setAll] = useState(false), [cites, setCites] = useState(false)
  useEffect(() => { if (!q) field.current?.focus({ preventScroll: true }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const asked = q.trim(), { meaning, shortcuts, main, cited } = (asked && index?.find(q)) || { meaning: undefined, shortcuts: [], main: [], cited: [] }
  const change = (v: string) => { setAll(false); setCites(false); onQ(v) }
  const keys = (e: KeyboardEvent) => {
    const down = e.key === 'ArrowDown' || (e.key === 'Enter' && e.target === field.current)
    if (!down && e.key !== 'ArrowUp') return
    const list = [field.current!, ...box.current!.querySelectorAll<HTMLElement>('[data-hit]')], now = list.indexOf(document.activeElement as HTMLInputElement)
    const to = list[now + (down ? 1 : -1)]
    if (now < 0 || !to) return
    e.preventDefault()
    to.focus()
  }
  const none = !main.length && !cited.length
  const status = failed ? 'A busca não carregou. Verifique a conexão e recarregue a página.'
    : !asked ? 'Escreva um nome ou o que você quer: grátis, com crianças, chuva…'
    : !index ? 'Carregando…'
    : none ? (asked.length < 3 ? 'Escreva pelo menos três letras.' : `Nada no guia fala de “${asked}”. Tente uma palavra só, ou outra grafia.`)
    : main.length ? `${main.length} ${main.length === 1 ? 'resultado' : 'resultados'}` : `Nenhum lugar ou página com “${asked}” no nome, mas o guia fala disso:`
  const open = cites || !main.length
  return (
    <div className="finder wrap" ref={box} onKeyDown={keys}>
      <h1>Buscar</h1>
      <form role="search" onSubmit={e => e.preventDefault()}>
        <label className="search"><Icon name="search" /><span className="sr">Buscar no guia inteiro</span>
          <input ref={field} type="search" enterKeyHint="search" autoComplete="off" placeholder="Lugar, prato, grátis, chuva…" value={q} onChange={e => change(e.target.value)} />
        </label>
      </form>
      {shortcuts.length > 0 && (
        <nav className="finder-lists" aria-label="Listas já filtradas">
          <ul>{shortcuts.map(s => <li key={s.to}><Link to={s.to} data-hit>{s.label}<Icon name="arrow" /></Link></li>)}</ul>
        </nav>
      )}
      <p className="count" role="status">{status}</p>
      {meaning && <p className="fine">{meaning}.</p>}
      {(!asked || (index && none)) && <p className="finder-ideas">{ideas.map(i => <button type="button" className="chip" key={i} onClick={() => change(i)}>{i}</button>)}</p>}
      {main.length > 0 && (
        <section aria-labelledby="h-achados">
          <h2 id="h-achados" className="sr">Resultados</h2>
          <Hits list={all ? main : main.slice(0, FEW)} />
          {main.length > FEW && !all && <button type="button" className="btn btn-quiet" onClick={() => setAll(true)}>Ver mais {main.length - FEW}</button>}
        </section>
      )}
      {cited.length > 0 && (
        <section aria-labelledby="h-citado" className="finder-cited">
          <h2 id="h-citado">{main.length > 0
            ? <button type="button" aria-expanded={open} aria-controls="citado" onClick={() => setCites(!cites)}>Também citado em <small>{cited.length}</small><span aria-hidden="true">{open ? '−' : '+'}</span></button>
            : <>Citado em <small>{cited.length}</small></>}</h2>
          <div id="citado" hidden={!open}>{open && <Hits list={cited} />}</div>
        </section>
      )}
      {asked && <p className="fine finder-end">Não achou? Veja as listas de <Link to="/lugares">Lugares</Link>, <Link to="/catalunha">Catalunha</Link> e <Link to="/comida">Comida</Link>.</p>}
    </div>
  )
}
