import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { access, type Access } from '../data/day-trips'
import { found } from '../lib'
import { Icon } from './ui'

type Option = { value: string; label: string }
type Choice = { value: string; onChange: (v: string) => void; options: Option[] }

export type FilterBarProps = {
  q: string
  onQ: (v: string) => void
  onFocus?: () => void
  duration?: Choice
  season?: Choice
  theme?: Choice
  car?: Choice
  fav?: { on: boolean; toggle: () => void }
  /** Onde há mais filtros além das categorias: "Todas" só fica marcada sem nenhum deles, e limpa todos */
  categories?: Choice & { all?: boolean; clear?: () => void }
  count: number
  noun: [one: string, many: string]
  /** Acrescentado à contagem */
  note?: string
  clear: () => void
  /** Mensagem própria quando a lista fica vazia */
  empty?: string
}

const Select = ({ label, all, value, onChange, options }: Choice & { label: string; all: string }) => (
  <label className="select"><span className="sr">{label}</span>
    <select value={value} onChange={e => onChange(e.target.value)}>
      <option value="">{all}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
)

/** Filtros de todas as listas, sempre na mesma ordem: busca, duração, época, tema, carro, favoritos, categorias. */
export function FilterBar({ q, onQ, onFocus, duration, season, theme, car, fav, categories, count, noun, note, clear, empty }: FilterBarProps) {
  return (
    <div className="fb">
      <div className="filters">
        <label className="search"><Icon name="search" /><span className="sr">Buscar {noun[1]}</span>
          <input type="search" placeholder="Buscar" value={q} onFocus={onFocus} onChange={e => onQ(e.target.value)} />
        </label>
        {duration && <Select label="Duração" all="Qualquer duração" {...duration} />}
        {season && <Select label="Quando ir" all="Qualquer época" {...season} />}
        {theme && <Select label="Tema" all="Todos os temas" {...theme} />}
        {car && <Select label="Carro" all="Com ou sem carro" {...car} />}
        {fav && <button type="button" className="chip" aria-pressed={fav.on} onClick={fav.toggle}><Icon name="heart" />Favoritos</button>}
        {categories && (
          <div className="chips" role="group" aria-label="Categoria">
            <button type="button" className="chip" aria-pressed={categories.all ?? !categories.value} onClick={() => (categories.clear ? categories.clear() : categories.onChange(''))}>Todas</button>
            {categories.options.map(o => <button type="button" className="chip" key={o.value} aria-pressed={categories.value === o.value} onClick={() => categories.onChange(categories.value === o.value ? '' : o.value)}>{o.label}</button>)}
          </div>
        )}
      </div>
      <p className="count" aria-live="polite">{count} {noun[count === 1 ? 0 : 1]}{note && ` · ${note}`}</p>
      {q.trim() && <p className="fine also"><Link to={`/buscar?q=${encodeURIComponent(q.trim())}`}>Buscar “{q.trim()}” no guia inteiro</Link></p>}
      {count === 0 && (
        <div className="empty">
          <p>{empty ?? 'Nada corresponde a estes filtros.'}</p>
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

const levels: Option[] = [{ value: '1', label: access[1] }, { value: '2', label: access[2] }]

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
    /** O cartão corresponde à busca: pelos textos dados ou por qualquer texto da página `to`, incluídos os itens dela. */
    hit: (to: string, ...texts: (string | undefined)[]) => found(q, ...texts) || !!index?.inPage(to, q),
    /** Prático ou só possível sem carro. Endereços antigos usam ?semcarro=1. */
    car: { value: get('acesso') || (on('semcarro') ? '1' : ''), onChange: (v: string) => change(p => { p.delete('semcarro'); v ? p.set('acesso', v) : p.delete('acesso') }), options: levels } satisfies Choice,
    byCar: (level: Access) => { const v = get('acesso') || (on('semcarro') ? '1' : ''); return !v || String(level) === v },
    pick: (k: string, options: Option[]): Choice => ({ value: get(k), onChange: v => set(k, v), options }),
    flag: (k: string) => ({ on: on(k), toggle: () => set(k, on(k) ? '' : '1') }),
    /** `keep`: o que não é filtro, como a ordem da lista */
    clear: (...keep: unknown[]) => { sent.current = null; setQ(''); change(p => [...p.keys()].forEach(k => { if (!keep.includes(k)) p.delete(k) })) },
  }
}
export const options = (o: Record<string, string>): Option[] => Object.entries(o).map(([value, label]) => ({ value, label }))
