import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { access, type Access } from '../data/day-trips'
import { found } from '../lib'
import { Icon } from './ui'

type Option = { value: string; label: string }
type Choice = { value: string; onChange: (v: string) => void; options: Option[] }

/** `group`: a dimensão em que o filtro aparece no painel. Sem ela, sai do nome: preço, ocasião ou "Seus". */
export type Toggle = { label: string; on: boolean; toggle: () => void; group?: string }
/** Uma dimensão do painel: um título e as opções, em pílulas. */
export type Dim = { label: string; chips: Toggle[] }

export type FilterBarProps = {
  q: string
  onQ: (v: string) => void
  /** Ao usar a busca ou abrir os filtros */
  onFocus?: () => void
  duration?: Choice
  /** Nome da dimensão de duração: "Tempo de visita", "Quanto tempo" */
  durationLabel?: string
  season?: Choice
  theme?: Choice
  car?: Choice
  fav?: { on: boolean; toggle: () => void }
  /** Filtros de sim ou não, próprios de uma lista */
  toggles?: Toggle[]
  /** Dimensões a mais, próprias de uma lista: bairro, distância, o que se vê */
  dims?: Dim[]
  categories?: Choice
  /** Ordem da lista: fica no painel, mas não conta como filtro */
  order?: Choice
  count: number
  noun: [one: string, many: string]
  /** Acrescentado à contagem */
  note?: string
  clear: () => void
  /** Mensagem própria quando a lista fica vazia */
  empty?: string
  /** Nome da lista, para o campo: "Buscar em Barcelona" */
  place?: string
  /** A classificação principal, em caixas com a quantidade, que filtram a lista; no computador, a barra lateral */
  cats?: Cats
  /** Pílulas a mais ao lado de "Filtros": "Ver no mapa" */
  extra?: ReactNode
  /** Entre os filtros e a contagem: os roteiros feitos por você */
  before?: ReactNode
}
export type Cats = { label: string; total: number; value: string; onChange: (v: string) => void; items: { value: string; label: string; count: number }[]; unit?: [string, string] }

const groupOf = (t: Toggle) => t.group ?? (/gr[aá]tis|€/i.test(t.label) ? 'Preço' : /crian|chuva/i.test(t.label) ? 'Ocasião' : 'Seus')
const pick = (label: string, c?: Choice): Dim[] => (c ? [{ label, chips: c.options.map(o => ({ label: o.label, on: c.value === o.value, toggle: () => c.onChange(c.value === o.value ? '' : o.value) })) }] : [])

/** Os filtros de todas as listas, no mesmo molde: as caixas da classificação principal, a busca e um botão "Filtros",
 *  que vem recolhido e abre todas as dimensões daquela lista, sempre na mesma ordem (duração, época, tema, transporte, preço, ocasião,
 *  as próprias da lista e, por fim, "Seus"). Recolhido o painel, os filtros ativos ficam à vista e saem com um toque. */
export function FilterBar({ q, onQ, onFocus, duration, durationLabel = 'Duração', season, theme, car, fav, toggles = [], dims = [], categories, order, count, noun, note, clear, empty, place, cats, extra, before }: FilterBarProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const yesNo: Toggle[] = [...toggles, ...(fav ? [{ label: 'Favoritos', group: 'Seus', ...fav }] : [])]
  const named = ['Preço', 'Ocasião'].flatMap(g => { const chips = yesNo.filter(t => groupOf(t) === g); return chips.length ? [{ label: g, chips }] : [] })
  const own = [...new Set(yesNo.map(groupOf))].filter(g => !['Preço', 'Ocasião', 'Seus'].includes(g)).map(g => ({ label: g, chips: yesNo.filter(t => groupOf(t) === g) }))
  const yours = yesNo.filter(t => groupOf(t) === 'Seus')
  const all: Dim[] = [
    ...pick(durationLabel, duration), ...pick('Quando ir', season), ...pick('Tema', theme), ...pick('Transporte', car), ...(cats ? [] : pick('Categoria', categories)),
    ...named, ...own, ...dims.filter(d => d.chips.length > 0), ...(yours.length ? [{ label: 'Seus', chips: yours }] : []),
  ]
  const active = all.flatMap(d => d.chips.filter(c => c.on).map(c => ({ label: c.label, off: c.toggle })))
  const close = () => { setOpen(false); button.current?.focus() }
  const more = all.length > 0 || !!order
  const any = active.length > 0 || !!q.trim() || !!cats?.value
  const list = useRef<HTMLParagraphElement>(null)
  const wipe = () => { cats?.onChange(''); clear() }
  const pickCat = (v: string) => { if (!cats) return; const on = cats.value !== v; cats.onChange(on ? v : ''); if (on) setTimeout(() => list.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60) }
  return (
    <div className="fb">
      {cats && cats.items.length > 0 && (
        <div className="lp-cats lp-tiles" role="group" aria-label={cats.label}>
          <p className="label">{cats.label}</p>
          <div className="lp-cats-in">
            <button type="button" className="lp-all" aria-pressed={!cats.value} onClick={() => cats.onChange('')}>Todos <small>{cats.total}</small></button>
            {cats.items.map(c => <button type="button" key={c.value} aria-pressed={cats.value === c.value} onClick={() => pickCat(c.value)}><span>{c.label}</span> <small>{c.count}<i> {cats.unit?.[c.count === 1 ? 0 : 1] ?? noun[c.count === 1 ? 0 : 1]}</i></small></button>)}
          </div>
        </div>
      )}
      <label className="search"><Icon name="search" /><span className="sr">Buscar {noun[1]}</span>
        <input type="search" placeholder={place ? `Buscar em ${place}` : 'Buscar'} value={q} onFocus={onFocus} onChange={e => onQ(e.target.value)} />
      </label>
      {(more || extra) && (
        <div className="lp-quick">
          {more && (
            <button type="button" className="chip fb-open" ref={button} aria-expanded={open} aria-controls={id} onClick={() => { if (!open) onFocus?.(); setOpen(!open) }}>
              <Icon name="sliders" />Filtros{active.length > 0 && <span className="fb-n">{active.length}<span className="sr"> {active.length === 1 ? 'ativo' : 'ativos'}</span></span>}<Icon name="chevron" />
            </button>
          )}
          {extra}
        </div>
      )}
      {more && open && (
        <div className="fb-panel" id={id} role="group" aria-label="Filtros" onKeyDown={e => { if (e.key === 'Escape') close() }}>
          {all.map(d => <Chips key={d.label} label={d.label}>{d.chips.map(c => <button type="button" className={c.label === 'Favoritos' ? 'chip chip-fav' : 'chip'} key={c.label} aria-pressed={c.on} onClick={c.toggle}>{c.label === 'Favoritos' && <Icon name="heart" />}{c.label}</button>)}</Chips>)}
          {order && (
            <Chips label="Ordem da lista">
              {order.options.map(o => <button type="button" className="chip" key={o.value} aria-pressed={order.value === o.value} onClick={() => order.onChange(o.value)}>{o.label}</button>)}
            </Chips>
          )}
          <div className="fb-end">
            {active.length > 0 && <button type="button" className="btn btn-quiet" onClick={wipe}>Limpar</button>}
            <button type="button" className="btn" onClick={close}>Ver {count} {noun[count === 1 ? 0 : 1]}</button>
          </div>
        </div>
      )}
      {!open && active.length > 0 && count > 0 && (
        <div className="fb-on" role="group" aria-label="Filtros ativos">
          {active.map(a => <button type="button" key={a.label} aria-label={`Tirar o filtro ${a.label}`} onClick={a.off}>{a.label}<Icon name="close" /></button>)}
        </div>
      )}
      {before}
      <h2 className="sr">{noun[1][0].toUpperCase() + noun[1].slice(1)}</h2>
      <p className="count" ref={list}><span aria-live="polite">{count} {noun[count === 1 ? 0 : 1]}{note && ` · ${note}`}</span>{any && <button type="button" onClick={wipe}>Limpar filtros</button>}</p>
      {q.trim() && <p className="fine also"><Link to={`/buscar?q=${encodeURIComponent(q.trim())}`}>Buscar “{q.trim()}” no guia inteiro</Link></p>}
      {count === 0 && (
        <div className="empty">
          <p>{empty ?? (active.length + (q.trim() ? 1 : 0) > 1 ? `Nenhum resultado junta ${new Intl.ListFormat('pt-BR').format([...active.map(a => `“${a.label}”`), ...(q.trim() ? [`a busca “${q.trim()}”`] : [])])}. Tire um deles para ver mais:` : 'Nada com esses filtros. Tire um deles ou limpe a busca.')}</p>
          {active.length > 0 && <div className="fb-on">{active.map(a => <button type="button" key={a.label} aria-label={`Tirar o filtro ${a.label}`} onClick={a.off}>{a.label}<Icon name="close" /></button>)}</div>}
          <button type="button" className="btn" onClick={wipe}>Limpar filtros</button>
        </div>
      )}
    </div>
  )
}
const Chips = ({ label, children }: { label: string; children: ReactNode }) => {
  const id = useId()
  return <div className="fb-dim" role="group" aria-labelledby={id}><p className="fb-label" id={id}>{label}</p><div className="chips">{children}</div></div>
}

export const noFavourites = 'Você ainda não salvou favoritos aqui. Toque no coração de um cartão para encontrá-lo nesta lista.'

/** O índice da busca, pedido só quando `want` é verdadeiro. */
export function useIndex(want: boolean) {
  const [index, setIndex] = useState<typeof import('../search-index')>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!want || index) return
    let on = true
    import('../search-index').then(m => on && setIndex(m), () => on && setFailed(true))
    return () => { on = false }
  }, [want, index])
  return { index, failed }
}

const levels: Option[] = [{ value: '1', label: access[1] }, { value: '2', label: access[2] }, { value: '3', label: 'Precisa de carro' }]

/** Filtros guardados no endereço, para o link levar a mesma lista. */
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  // O endereço muda um pouco depois da tecla: o campo guarda o que se digita, para não perder letras.
  const inUrl = get('q'), sent = useRef<string | null>(null)
  const [q, setQ] = useState(inUrl)
  useEffect(() => {
    if (sent.current === null) setQ(inUrl)
    else if (sent.current === inUrl) sent.current = null
  }, [inUrl])
  const { index } = useIndex(!!q.trim())
  // Parte do endereço de agora, não do último desenho: dois filtros tocados em seguida valem os dois.
  const change = (f: (p: URLSearchParams) => void) => { const p = new URLSearchParams(window.location.search); f(p); setParams(p, { replace: true, preventScrollReset: true }) }
  const set = (k: string, v: string) => change(p => { v ? p.set(k, v) : p.delete(k) })
  const on = (k: string) => params.has(k)
  return {
    get, set, on,
    q, onQ: (v: string) => { if (v !== inUrl) sent.current = v; setQ(v); set('q', v) }, index,
    /** O cartão corresponde à busca: pelo nome (o primeiro texto) ou por qualquer texto da página `to`, incluídos os itens dela. Sem o índice, pelos textos dados. */
    hit: (to: string, ...texts: (string | undefined)[]) => (index?.has(to) ? !q.trim() || found(q, texts[0]) || index.inPage(to, q) : found(q, ...texts)),
    /** Prático ou só possível sem carro. Endereços antigos usam ?semcarro=1. */
    car: { value: get('acesso') || (on('semcarro') ? '1' : ''), onChange: (v: string) => change(p => { p.delete('semcarro'); v ? p.set('acesso', v) : p.delete('acesso') }), options: levels } satisfies Choice,
    byCar: (level: Access) => { const v = get('acesso') || (on('semcarro') ? '1' : ''); return !v || (v === '3' ? level >= 3 : String(level) === v) },
    pick: (k: string, options: Option[]): Choice => ({ value: get(k), onChange: v => set(k, v), options }),
    flag: (k: string) => ({ on: on(k), toggle: () => set(k, on(k) ? '' : '1') }),
    /** `keep`: o que não é filtro, como a ordem da lista */
    clear: (...keep: unknown[]) => { sent.current = null; setQ(''); change(p => [...p.keys()].forEach(k => { if (!keep.includes(k)) p.delete(k) })) },
  }
}
export const options = (o: Record<string, string>): Option[] => Object.entries(o).map(([value, label]) => ({ value, label }))
