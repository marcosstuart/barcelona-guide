import type { DayPlan } from '../data/trip-plans'
import { trailsInStep } from '../data/trails'
import { Notice } from './Notice'
import { Timeline } from './Timeline'
import { TrailLinks } from './TrailList'

const pace = { leve: 'Dia leve', normal: 'Ritmo normal', exigente: 'Dia exigente' }
/** Programação de um dia: abre no ponto de partida e fecha onde termina, sempre com as mesmas palavras. */
export function Plan({ plan, from = 'De casa.', to = 'De volta a casa.' }: { plan: DayPlan; from?: string; to?: string }) {
  return (
    <>
      <p className="tl-pace">{pace[plan.pace]}</p>
      <Timeline items={[
        { key: 'de', at: 'Partida', text: from, edge: true },
        ...plan.steps.map(s => ({ key: s.at + s.what, at: s.at, text: s.what, meta: s.stay && `Duração: ${s.stay}`, extra: <TrailLinks ids={trailsInStep(s.what)} /> })),
        { key: 'ate', at: 'Fim do dia', text: to, edge: true },
      ]} />
      {plan.alt && <Notice title="Se for preciso mudar">{plan.alt}</Notice>}
    </>
  )
}
