import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { addDays, agenda, badgeOf, byType, daysSince, emptyText, eventsOn, factsOf, isStale, lastDay, liveEvents, weekendOf, type AgendaEvent } from '../agenda'
import { dayTitle, momentOf } from '../today'
import { glue } from '../lib'
import { Notice } from './Notice'
import { Group, Paged } from './Paged'

type View = 'hoje' | 'fds' | 'data'
const br = (iso: string) => iso.split('-').reverse().join('/')

/** As atividades do período escolhido, e os textos que as acompanham: os mesmos na página da agenda e em "O que fazer hoje". */
function useAgenda(today: string) {
  const [view, setView] = useState<View>('hoje'), [picked, setPicked] = useState('')
  const live = liveEvents(agenda.events, today), last = lastDay(live)
  const weekend = weekendOf(today), day = picked || addDays(today, 1)
  const dates = view === 'hoje' ? [today] : view === 'fds' ? weekend : [day]
  // Em "Hoje", o que está lotado ou cancelado não é sugerido; nos outros dias aparece com o rótulo.
  const groups = byType(eventsOn(live, dates, view === 'hoje')), count = groups.reduce((n, g) => n + g.events.length, 0)
  const sources = [...new Set(live.map(e => e.source))], checked = agenda.checked ?? agenda.updated, stale = isStale(checked, today)
  const label = view === 'hoje' ? 'hoje' : view === 'fds' ? (weekend.length === 1 ? 'neste domingo' : `no fim de semana de ${+weekend[0].slice(8)} e ${+weekend[1].slice(8)}`) : `em ${dayTitle(day).toLowerCase()}`
  const tab = (v: View, text: string) => <button type="button" aria-pressed={view === v} onClick={() => setView(v)}>{text}</button>
  return {
    view, groups, dates,
    choose: (
      <>
        {stale && <Notice kind="atencao" title="Esta lista pode estar desatualizada.">A última conferência foi em {br(checked)}, há {daysSince(checked, today)} dias. Confirme cada atividade na página oficial antes de sair.</Notice>}
        <div className="today-from agenda-tabs" role="group" aria-label="Quando">{tab('hoje', 'Hoje')}{tab('fds', 'Fim de semana')}{tab('data', 'Outro dia')}</div>
        {view === 'data' && (
          <p className="agenda-pick"><label htmlFor="agenda-dia">Escolha o dia</label>
            <input id="agenda-dia" type="date" value={day} min={today} max={last > today ? last : undefined} onChange={e => e.target.value && setPicked(e.target.value)} /></p>
        )}
        <p className="count" aria-live="polite">{count ? `${count} ${count === 1 ? 'atividade' : 'atividades'} ${label}.` : emptyText(label, live.length > 0)}</p>
        {!count && <p className="actions"><a className="btn btn-quiet" href="https://www.barcelona.cat/agenda" target="_blank" rel="noreferrer">Abrir a agenda oficial da cidade</a></p>}
      </>
    ),
    about: <>Lista feita à mão pelo guia, não em tempo real. Última conferência nas páginas oficiais: {br(checked)}; passados 7 dias sem outra, a página avisa{last > today && `; há atividades anotadas até ${br(last)}`}. Horários, preços e lotação podem mudar: confirme na página oficial antes de sair. {sources.length > 0 && `Pistas: ${sources.join(', ')}. `}Os textos são do guia; cada título leva à página oficial.</> as ReactNode,
  }
}

const Events = ({ list, today, dates }: { list: AgendaEvent[]; today: string; dates: string[] }) => (
  <ul className="agenda-list">{list.map(e => (
    <li key={e.id}>
      <a href={e.url} target="_blank" rel="noreferrer">{e.title}</a>
      {badgeOf(e, dates) && <strong className="agenda-status">{badgeOf(e, dates)}</strong>}
      <span className="agenda-facts">{glue(factsOf(e, today, dates).join(' · '))}</span>
      <span>{e.text}</span>
    </li>
  ))}</ul>
)

/** Em "O que fazer hoje": um bloco só, com os tipos recolhidos. */
export function Agenda({ today }: { today: string }) {
  const { view, groups, dates, choose, about } = useAgenda(today)
  return (
    <Group id="agenda" title="Agenda da cidade">
      <p>Feiras, festas, música e outras atividades com data marcada. A programação muda: confirme no site oficial antes de ir.</p>
      {choose}
      {groups.map(g => (
        <details key={`${view}-${g.id}`} className="fold agenda-group" open={groups.length === 1}>
          <summary><h3>{g.title}</h3><span>{g.events.length}</span></summary>
          <Events list={g.events} today={today} dates={dates} />
        </details>
      ))}
      <p className="fine">{about}</p>
      <p className="actions"><Link className="btn btn-quiet" to="/agenda">Abrir a agenda em página própria</Link></p>
    </Group>
  )
}

/** Na página própria: cada tipo é uma seção, já aberta, e a barra lista os tipos que existem no período. A data de Barcelona é lida no navegador. */
export default function AgendaSections() {
  const [today] = useState(() => momentOf(new Date()).date)
  const { groups, dates, choose, about } = useAgenda(today)
  return (
    <Paged parts={[{ id: 'quando', title: 'Escolher o dia' }, ...groups.map(g => ({ id: `tipo-${g.id}`, title: `${g.title} (${g.events.length})` })), { id: 'sobre', title: 'Sobre esta lista' }]}>
      <div className="wrap today">
        <section id="quando" tabIndex={-1} aria-label="Escolher o dia">{choose}</section>
        {groups.map(g => <Group key={g.id} id={`tipo-${g.id}`} title={g.title}><Events list={g.events} today={today} dates={dates} /></Group>)}
        <Group id="sobre" title="Sobre esta lista">
          <p>{about}</p>
          <p className="actions"><Link className="btn btn-quiet" to="/hoje">O que está aberto hoje</Link><Link className="btn btn-quiet" to="/festas">As festas do ano</Link></p>
        </Group>
      </div>
    </Paged>
  )
}
