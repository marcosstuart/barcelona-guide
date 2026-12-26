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
