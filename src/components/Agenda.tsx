import { useState } from 'react'
import { addDays, agenda, byType, daysSince, emptyText, eventsOn, factsOf, isStale, lastDay, liveEvents, weekendOf } from '../agenda'
import { dayTitle, momentOf } from '../today'

type View = 'hoje' | 'fds' | 'data'
const br = (iso: string) => iso.split('-').reverse().join('/')

/** Agenda da cidade: o que acontece hoje, no fim de semana ou num dia à escolha, por tipo de atividade. */
export function Agenda({ today }: { today: string }) {
  const [view, setView] = useState<View>('hoje'), [picked, setPicked] = useState('')
  const live = liveEvents(agenda.events, today), last = lastDay(live)
  const weekend = weekendOf(today), day = picked || addDays(today, 1)
  const dates = view === 'hoje' ? [today] : view === 'fds' ? weekend : [day]
  const groups = byType(eventsOn(live, dates)), count = groups.reduce((n, g) => n + g.events.length, 0)
  const sources = [...new Set(live.map(e => e.source))], checked = agenda.checked ?? agenda.updated, stale = isStale(checked, today)
  const label = view === 'hoje' ? 'hoje' : view === 'fds' ? (weekend.length === 1 ? 'neste domingo' : `no fim de semana de ${+weekend[0].slice(8)} e ${+weekend[1].slice(8)}`) : `em ${dayTitle(day).toLowerCase()}`
  const tab = (v: View, text: string) => <button type="button" aria-pressed={view === v} onClick={() => setView(v)}>{text}</button>

  return (
    <section className="day-block agenda" aria-labelledby="h-agenda">
      <h2 id="h-agenda">Agenda da cidade</h2>
      <p>Feiras, festas, música e outras atividades com data marcada. A programação muda: confirme no site oficial antes de ir.</p>
      {stale && <p className="agenda-stale" role="note"><strong>Esta lista pode estar desatualizada.</strong> A última conferência foi em {br(checked)}, há {daysSince(checked, today)} dias. Confirme cada atividade na página oficial antes de sair.</p>}
      <div className="today-from agenda-tabs">{tab('hoje', 'Hoje')}{tab('fds', 'Fim de semana')}{tab('data', 'Outro dia')}</div>
      {view === 'data' && (
        <p className="agenda-pick"><label htmlFor="agenda-dia">Escolha o dia</label>
          <input id="agenda-dia" type="date" value={day} min={today} max={last > today ? last : undefined} onChange={e => e.target.value && setPicked(e.target.value)} /></p>
      )}
      <p className="count" aria-live="polite">{count ? `${count} ${count === 1 ? 'atividade' : 'atividades'} ${label}.` : emptyText(label, live.length > 0)}</p>
      {!count && <p><a href="https://www.barcelona.cat/agenda" target="_blank" rel="noreferrer">Abrir a agenda oficial da cidade</a></p>}
      {groups.map(g => (
        <details key={`${view}-${g.id}`} className="day-fold agenda-group" open={groups.length === 1}>
          <summary><h3>{g.title}</h3><span>{g.events.length}</span></summary>
          <ul>{g.events.map(e => (
            <li key={e.id}>
              <a href={e.url} target="_blank" rel="noreferrer">{e.title}</a>
              <span className="agenda-facts">{factsOf(e, today).join(' · ')}</span>
              <span>{e.text}</span>
            </li>
          ))}</ul>
        </details>
      ))}
      <p className="fine">Lista feita à mão pelo guia, não em tempo real, conferida às segundas e quintas. Última conferência: {br(checked)}{last > today && `; há atividades anotadas até ${br(last)}`}. Horários, preços e lotação podem mudar: confirme na página oficial antes de sair. {sources.length > 0 && `Pistas: ${sources.join(', ')}. `}Os textos são do guia; cada título leva à página oficial.</p>
    </section>
  )
}

/** A agenda na página própria: a data de Barcelona, lida no navegador. */
export default function AgendaToday() {
  const [today] = useState(() => momentOf(new Date()).date)
  return <Agenda today={today} />
}
