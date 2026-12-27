import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { access, type Access } from '../data/day-trips'
import { found } from '../lib'
import { Icon } from './ui'

type Option = { value: string; label: string }
type Choice = { value: string; onChange: (v: string) => void; options: Option[] }

type Toggle = { label: string; on: boolean; toggle: () => void }

export type FilterBarProps = {
  q: string
  onQ: (v: string) => void
  /** Ao usar a busca ou abrir os filtros */
  onFocus?: () => void
  duration?: Choice
  season?: Choice
  theme?: Choice
  car?: Choice
  fav?: { on: boolean; toggle: () => void }
  /** Filtros de sim ou não, próprios de uma lista */
  toggles?: Toggle[]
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
}

const Select = ({ label, all, value, onChange, options }: Choice & { label: string; all: string }) => (
  <label className="select"><span className="fb-label">{label}</span>
    <select value={value} onChange={e => onChange(e.target.value)}>
      <option value="">{all}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
)
const Chips = ({ label, children }: { label: string; children: ReactNode }) => {
  const id = useId()
  return <div role="group" aria-labelledby={id}><p className="fb-label" id={id}>{label}</p><div className="chips">{children}</div></div>
}

/** Filtros de todas as listas: a busca à vista e um botão "Filtros" que abre o painel, sempre na mesma ordem
 *  (duração, época, tema, carro, categorias, favoritos). Fechado o painel, os filtros ativos ficam à vista e saem com um toque. */
export function FilterBar({ q, onQ, onFocus, duration, season, theme, car, fav, toggles = [], categories, order, count, noun, note, clear, empty }: FilterBarProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const yesNo: Toggle[] = [...toggles, ...(fav ? [{ label: 'Favoritos', ...fav }] : [])]
  const active = [
    ...[duration, season, theme, car, categories].flatMap(c => { const o = c?.value && c.options.find(o => o.value === c.value); return c && o ? [{ label: o.label, off: () => c.onChange('') }] : [] }),
    ...yesNo.filter(t => t.on).map(t => ({ label: t.label, off: t.toggle })),
  ]
  const panel = !!(duration || season || theme || car || categories || order || yesNo.length)
  const close = () => { setOpen(false); button.current?.focus() }
  return (
    <div className="fb">
      <div className="fb-row">
        <label className="search"><Icon name="search" /><span className="sr">Buscar {noun[1]}</span>
          <input type="search" placeholder="Buscar" value={q} onFocus={onFocus} onChange={e => onQ(e.target.value)} />
        </label>
        {panel && (
          <button type="button" className="fb-open" ref={button} aria-expanded={open} aria-controls={id} onClick={() => { if (!open) onFocus?.(); setOpen(!open) }}>
            <Icon name="sliders" />Filtros{active.length > 0 && <span className="fb-n">{active.length}<span className="sr"> {active.length === 1 ? 'ativo' : 'ativos'}</span></span>}
          </button>
        )}
      </div>
      {panel && open && (
        <div className="fb-panel" id={id} role="group" aria-label="Filtros" onKeyDown={e => { if (e.key === 'Escape') close() }}>
          {(duration || season || theme || car || categories) && (
            <div className="fb-selects">
              {duration && <Select label="Duração" all="Qualquer duração" {...duration} />}
              {season && <Select label="Quando ir" all="Qualquer época" {...season} />}
              {theme && <Select label="Tema" all="Todos os temas" {...theme} />}
              {car && <Select label="Carro" all="Com ou sem carro" {...car} />}
              {categories && <Select label="Categoria" all="Todas as categorias" {...categories} />}
            </div>
          )}
          {yesNo.length > 0 && (
            <Chips label="Mostrar só">
              {yesNo.map(t => <button type="button" className={t.label === 'Favoritos' ? 'chip chip-fav' : 'chip'} key={t.label} aria-pressed={t.on} onClick={t.toggle}>{t.label === 'Favoritos' && <Icon name="heart" />}{t.label}</button>)}
            </Chips>
          )}
          {order && (
            <Chips label="Ordem da lista">
              {order.options.map(o => <button type="button" className="chip" key={o.value} aria-pressed={order.value === o.value} onClick={() => order.onChange(o.value)}>{o.label}</button>)}
            </Chips>
          )}
          <div className="fb-end">
            {active.length > 0 && <button type="button" className="btn btn-quiet" onClick={clear}>Limpar</button>}
            <button type="button" className="btn" onClick={close}>Ver {count} {noun[count === 1 ? 0 : 1]}</button>
          </div>
        </div>
      )}
      {!open && active.length > 0 && count > 0 && (
        <div className="fb-on" role="group" aria-label="Filtros ativos">
          {active.map(a => <button type="button" key={a.label} aria-label={`Tirar o filtro ${a.label}`} onClick={() => { a.off(); button.current?.focus() }}>{a.label}<Icon name="close" /></button>)}
          <button type="button" className="fb-clear" onClick={() => { clear(); button.current?.focus() }}>Limpar filtros</button>
        </div>
      )}
      <p className="count" aria-live="polite">{count} {noun[count === 1 ? 0 : 1]}{note && ` · ${note}`}</p>
      {q.trim() && <p className="fine also"><Link to={`/buscar?q=${encodeURIComponent(q.trim())}`}>Buscar “{q.trim()}” no guia inteiro</Link></p>}
      {count === 0 && (
        <div className="empty">
          <p>{empty ?? (active.length + (q.trim() ? 1 : 0) > 1 ? `Nenhum resultado junta ${new Intl.ListFormat('pt-BR').format([...active.map(a => `“${a.label}”`), ...(q.trim() ? [`a busca “${q.trim()}”`] : [])])}. Tire um deles para ver mais:` : 'Nada corresponde a este filtro nesta lista.')}</p>
          {active.length > 0 && <div className="fb-on">{active.map(a => <button type="button" key={a.label} aria-label={`Tirar o filtro ${a.label}`} onClick={() => { a.off(); button.current?.focus() }}>{a.label}<Icon name="close" /></button>)}</div>}
          <button type="button" className="btn" onClick={clear}>Limpar filtros</button>
        </div>
      )}
    </div>
  )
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
