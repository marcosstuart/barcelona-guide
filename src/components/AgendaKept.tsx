/** As atividades da Agenda guardadas em Minha viagem: no dia da viagem em que caem ou, sem viagem nesse dia, na lista das viagens. */
import { Link } from 'react-router-dom'
import { addDays } from '../agenda'
import { unkeep, useKept, type Kept } from '../agenda-store'
import { cap, itemById, longDay, overnight } from '../agenda-view'
import { momentOf } from '../moment'
import type { Trip } from '../planner/types'
import './agenda-kept.css'

const Rows = ({ list, dated }: { list: Kept[]; dated?: boolean }) => {
  const now = momentOf(new Date())
  // A festa de ontem que ainda não acabou não "já terminou".
  const over = (k: Kept) => { const e = itemById(k.id); return k.date < now.date && !(e && overnight(e, now)?.date === k.date) }
  return (
    <ul className="agk-list">
      {list.map(k => (
        <li key={k.id}>
          <div>
            <Link to={`${k.url}?dia=${k.date}`}>{k.title}</Link>
            <span>{[dated && cap(longDay(k.date)), k.time ?? 'Horário não publicado', k.place, over(k) && 'já terminou'].filter(Boolean).join(' · ')}</span>
          </div>
          <button type="button" onClick={() => unkeep(k.id)} aria-label={`Tirar da viagem: ${k.title}`}>Tirar</button>
        </li>
      ))}
    </ul>
  )
}

/** "Da Agenda neste dia": à parte das paradas, porque o planejador não conta com o horário delas. */
export function AgendaOfDay({ date }: { date: string }) {
  const list = useKept().filter(k => k.date === date)
  if (!list.length) return null
  return (
    <section className="agk" aria-label="Da Agenda neste dia">
      <h3>Da Agenda neste dia</h3>
      <p>{list.length === 1 ? 'Evento com data marcada, fora das paradas do dia: o horário dele não entra na conta.' : 'Eventos com data marcada, fora das paradas do dia: o horário deles não entra na conta.'}</p>
      <Rows list={list} />
    </section>
  )
}

/** Em Minha viagem: o que se guardou para um dia que não é de nenhuma viagem. */
export function AgendaLoose({ trips }: { trips: Trip[] }) {
  const list = useKept().filter(k => !trips.some(t => k.date >= t.date && k.date <= addDays(t.date, Math.max(1, t.days.length) - 1)))
  if (!list.length) return null
  return (
    <section className="agk" aria-label="Da Agenda, fora das suas viagens">
      <h3>Da Agenda, fora das suas viagens</h3>
      <p>Eventos que você guardou para dias em que não há viagem.</p>
      <Rows list={list} dated />
    </section>
  )
}
