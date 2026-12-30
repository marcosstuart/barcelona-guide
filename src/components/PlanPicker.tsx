import { Link, useLocation, useSearchParams } from 'react-router-dom'

/** Onde e por quanto tempo: as duas escolhas que abrem a seção Passeios. Cada combinação é um endereço, e a lista de baixo responde a ele. */
export type Where = 'barcelona' | 'catalunha'
export type Span = 'dia' | 'fim-de-semana' | '3-dias' | 'longos'

const spans: Record<Where, { id: Span; label: string; text: string }[]> = {
  barcelona: [
    { id: 'dia', label: '1 dia', text: 'a pé, parada por parada' },
    { id: 'fim-de-semana', label: '2 dias', text: 'um fim de semana' },
    { id: '3-dias', label: '3 dias', text: 'o essencial com calma' },
    { id: 'longos', label: 'Mais longos', text: '5 e 7 dias' },
  ],
  catalunha: [
    { id: 'dia', label: 'Bate e volta', text: 'ida e volta no mesmo dia' },
    { id: 'fim-de-semana', label: 'Fim de semana', text: 'uma noite fora' },
    { id: 'longos', label: 'Roteiros longos', text: 'de 3 a 7 dias' },
  ],
}
/** Na Catalunha, de três dias em diante já é roteiro longo. */
const fit = (where: Where, span: Span): Span => (where === 'catalunha' && span === '3-dias' ? 'longos' : span)
export const planUrl = (where: Where, span: Span) => (fit(where, span) === 'dia' ? `/passeios?onde=${where}` : `/roteiros?onde=${where}&dias=${fit(where, span)}`)
/** A escolha que o endereço guarda. Em /passeios, sem escolha, vale Barcelona; um endereço antigo que só traz filtros dos passeios fora da cidade continua na Catalunha. */
const old = ['tipo', 'duracao', 'epoca', 'acesso', 'semcarro', 'gratis', 'ate15', 'criancas', 'coberto']
export function usePlan(): { where: Where | ''; span: Span | '' } {
  const [params] = useSearchParams(), day = /^\/passeios\/?$/.test(useLocation().pathname)
  const w = params.get('onde'), d = params.get('dias')
  return { where: w === 'barcelona' || w === 'catalunha' ? w : !day ? '' : old.some(k => params.has(k)) ? 'catalunha' : 'barcelona', span: day ? 'dia' : d === 'fim-de-semana' || d === '3-dias' || d === 'longos' ? d : d === '5-dias' || d === '7-dias' ? 'longos' : '' }
}

export function PlanPicker() {
  const { where, span } = usePlan(), list = spans[where || 'barcelona']
  return (
    <div className="pp">
      <p className="label" id="pp-onde">Onde?</p>
      <div className="pp-row" role="group" aria-labelledby="pp-onde">
        {(['barcelona', 'catalunha'] as Where[]).map(w => <Link key={w} className="pp-tile" aria-current={where === w ? 'true' : undefined} to={planUrl(w, span || 'dia')} replace preventScrollReset><span>{w === 'barcelona' ? 'Barcelona' : 'Catalunha'}</span><small>{w === 'barcelona' ? 'sem sair da cidade' : 'saindo de Barcelona'}</small></Link>)}
      </div>
      <p className="label" id="pp-tempo">Por quanto tempo?</p>
      <div className="pp-row" role="group" aria-labelledby="pp-tempo">
        {list.map(s => <Link key={s.id} className="pp-tile" aria-current={where && fit(where, span || 'dia') === s.id ? 'true' : undefined} to={planUrl(where || 'barcelona', s.id)} replace preventScrollReset><span>{s.label}</span><small>{s.text}</small></Link>)}
      </div>
    </div>
  )
}
