import type { DayPlan } from '../data/trip-plans'
import type { Story } from '../data/types'
import { trailPhotos, trails, trailsInStep } from '../data/trails'
import { linkFirst } from './Linked'
import { Notice } from './Notice'
import { Timeline } from './Timeline'
import { StepTrails } from './TrailList'

const pace = { leve: 'Dia leve', normal: 'Ritmo normal', exigente: 'Dia exigente' }
/** Programação de um dia: abre no ponto de partida e fecha onde termina, sempre com as mesmas palavras. */
export function Plan({ plan, links, from = 'De casa.', to = 'De volta a casa.' }: { plan: DayPlan; links?: Story['links']; from?: string; to?: string }) {
  const texts = linkFirst(plan.steps.map(s => s.what), links)
  return (
    <>
      <p className="tl-pace">{pace[plan.pace]}</p>
      <Timeline items={[
        { key: 'de', at: 'Partida', text: from, edge: true },
        ...plan.steps.map((s, n) => ({ key: s.at + s.what, at: s.at, text: texts[n], meta: s.stay && `Duração: ${s.stay}`, extra: <StepTrails trails={trailsInStep(s.what).flatMap(id => trails.filter(t => t.id === id))} photos={trailPhotos} /> })),
        { key: 'ate', at: 'Fim do dia', text: to, edge: true },
      ]} />
      {plan.alt && <Notice title="Se for preciso mudar">{plan.alt}</Notice>}
    </>
  )
}
