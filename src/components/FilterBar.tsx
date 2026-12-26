import { useSearchParams } from 'react-router-dom'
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
  noCar?: { on: boolean; toggle: () => void }
  fav?: { on: boolean; toggle: () => void }
  categories?: Choice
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

/** Filtros de todas as listas, sempre na mesma ordem: busca, duração, época, tema, sem carro, favoritos, categorias. */
export function FilterBar({ q, onQ, onFocus, duration, season, theme, noCar, fav, categories, count, noun, note, clear, empty }: FilterBarProps) {
  return (
    <div className="fb">
      <div className="filters">
        <label className="search"><Icon name="search" /><span className="sr">Buscar {noun[1]}</span>
          <input type="search" placeholder="Buscar" value={q} onFocus={onFocus} onChange={e => onQ(e.target.value)} />
        </label>
        {duration && <Select label="Duração" all="Qualquer duração" {...duration} />}
        {season && <Select label="Quando ir" all="Qualquer época" {...season} />}
        {theme && <Select label="Tema" all="Todos os temas" {...theme} />}
        {noCar && <button type="button" className="chip" aria-pressed={noCar.on} onClick={noCar.toggle}>Sem carro</button>}
        {fav && <button type="button" className="chip" aria-pressed={fav.on} onClick={fav.toggle}><Icon name="heart" />Favoritos</button>}
        {categories && (
          <div className="chips" role="group" aria-label="Categoria">
            <button type="button" className="chip" aria-pressed={!categories.value} onClick={() => categories.onChange('')}>Todas</button>
            {categories.options.map(o => <button type="button" className="chip" key={o.value} aria-pressed={categories.value === o.value} onClick={() => categories.onChange(categories.value === o.value ? '' : o.value)}>{o.label}</button>)}
          </div>
        )}
      </div>
      <p className="count" aria-live="polite">{count} {noun[count === 1 ? 0 : 1]}{note && ` · ${note}`}</p>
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

/** Filtros guardados no endereço, para o link levar a mesma lista. */
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams(p => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true, preventScrollReset: true })
  const on = (k: string) => params.has(k)
  return {
    get, set, on,
    q: get('q'), onQ: (v: string) => set('q', v),
    pick: (k: string, options: Option[]): Choice => ({ value: get(k), onChange: v => set(k, v), options }),
    flag: (k: string) => ({ on: on(k), toggle: () => set(k, on(k) ? '' : '1') }),
    clear: () => setParams({}, { replace: true, preventScrollReset: true }),
  }
}
export const options = (o: Record<string, string>): Option[] => Object.entries(o).map(([value, label]) => ({ value, label }))
