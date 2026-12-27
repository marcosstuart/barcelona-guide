import { filters, lasts, visitLengths, type FilterId } from '../filters'
import { options, type useFilters } from './FilterBar'

/** Os filtros que saem dos dados do guia (src/filters.ts), guardados no endereço: ?gratis=1&ate15=1&criancas=1&coberto=1&visita=2h.
 *  `visit`: também o tempo de visita, em Barcelona e nos museus. */
export function useDataFilters(f: ReturnType<typeof useFilters>, ids: FilterId[], visit = false, labels: Partial<Record<FilterId, string>> = {}) {
  const on = ids.filter(id => f.on(id)), long = visit && f.get('visita') in visitLengths ? f.get('visita') : ''
  const answers = (key: string) => [...on.map(id => filters[id].test(key)), ...(long ? [lasts(key, long)] : [])]
  const passes = (key: string) => answers(key).every(a => a === true)
  return {
    passes,
    toggles: ids.map(id => ({ label: labels[id] ?? filters[id].label, ...f.flag(id) })),
    duration: visit ? f.pick('visita', options(visitLengths)) : undefined,
    /** A lista filtrada, e quantos ficaram de fora só porque o guia não tem o dado. */
    apply: <T,>(all: T[], key: (x: T) => string, keep: (x: T) => boolean) => {
      const some = all.filter(keep), out = some.filter(x => { const a = answers(key(x)); return a.includes(null) && !a.includes(false) }).length
      return { list: some.filter(x => passes(key(x))), missing: out ? `${out} sem essa informação` : undefined }
    },
  }
}
