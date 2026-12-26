import type { State } from '../planner/types'
import './state-mark.css'

export const stateName: Record<State, string> = {
  confirmado: 'confirmado', estimado: 'estimado', recomendacao: 'recomendação do guia',
  desconhecido: 'desconhecido', ajustado: 'ajustado por você',
}
/** Estado de um dado: sempre texto e forma, com as mesmas palavras nas fichas e em "Minha viagem". */
export const StateMark = ({ state }: { state: State }) => (
  <span className={`mv-st mv-st-${state}`}><i aria-hidden="true" />{stateName[state] ?? state}</span>
)

/** Nas fichas: um sinal pequeno para o que é seguro; palavra visível só no que ainda não é certo. */
const loud = (s: State) => s === 'estimado' || s === 'desconhecido'
export const QuietMark = ({ state }: { state: State }) => loud(state) ? <StateMark state={state} /> : (
  <span className={`mv-st mv-st-${state} mv-quiet`} title={stateName[state]}><i aria-hidden="true" /><span className="sr">({stateName[state]})</span></span>
)
/** Uma só legenda por bloco, com os sinais que aparecem nele. Quem usa leitor de tela já ouve o estado em cada linha. */
const explain: Partial<Record<State, string>> = { confirmado: 'confirmado na fonte', recomendacao: 'recomendação do guia', estimado: 'valor aproximado' }
export const StateLegend = ({ states }: { states: State[] }) => {
  const list = (['confirmado', 'recomendacao', 'estimado'] as const).filter(s => states.includes(s))
  return list.length > 0 && <p className="mv-legend" aria-hidden="true">{list.map(s => <span key={s} className={`mv-st mv-st-${s} mv-quiet`}><i />{explain[s]}</span>)}</p>
}
