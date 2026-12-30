/** Uma atividade da Agenda numa linha, igual em todas as listas, e a imagem dela. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cap, dayNum, farText, hoursText, isOver, monthShort, occurs, overnight, overnightText, runs, stateOn, whenLine, agendaPhotos, type Item, type Origin } from '../agenda-view'
import type { Moment } from '../moment'
import { asset } from '../lib'
import './agenda-card.css'

/** Imagem de divulgação, foto do lugar, foto ilustrativa ou, sem nenhuma, um quadro com a data. */
export function EventPhoto({ item, big }: { item: Item; big?: boolean }) {
  const p = agendaPhotos[item.id], box = big ? 'ag-photo' : 'ag-thumb'
  if (!p || p.tipo === 'sem-foto') return <div className={`${box} ag-none`} aria-hidden={big ? undefined : true}><b>{dayNum(item.from)}</b><span>{monthShort(item.from)}</span></div>
  const alt = p.tipo === 'divulgacao' ? `Imagem de divulgação de ${item.title}` : p.tipo === 'ilustrativa' ? 'Foto ilustrativa' : `Foto de ${p.de ?? item.spot}`
  // Divulgação: arquivo pequeno (520 px), que não se estica na capa do computador.
  const own = p.tipo === 'divulgacao', whole = own && p.fit === 'contain'
  return <div className={[box, big && own && 'ag-promo', whole && 'ag-whole'].filter(Boolean).join(' ')} style={whole ? { background: p.fundo } : undefined}><img src={asset(big && p.tipo !== 'divulgacao' ? p.grande : p.arquivo)} alt={alt} loading={big ? 'eager' : 'lazy'} decoding="async" /></div>
}
/** O crédito, como manda o tipo da imagem. */
export function EventCredit({ item }: { item: Item }) {
  const p = agendaPhotos[item.id]
  return (
    <small className="credit">
      {!p || p.tipo === 'sem-foto' ? 'Sem imagem deste evento'
        : p.tipo === 'divulgacao' ? <>Imagem de divulgação: <a href={item.url} target="_blank" rel="noreferrer">{p.organizador}</a></>
          : <>{p.tipo === 'ilustrativa' ? 'Foto ilustrativa' : 'Foto do lugar'}: <a href={p.fonte} target="_blank" rel="noreferrer">{p.autor}</a>, {p.licenca}</>}
    </small>
  )
}
export const Price = ({ item }: { item: Item }) => (item.free ? <span className="ag-free">Grátis</span> : <>{item.price ?? 'preço não publicado'}</>)

type Props = {
  item: Item
  /** O dia que a linha mostra e que a ficha abre */
  date: string
  now: Moment
  origin: Origin
  /** Num período: os dias em que acontece, no lugar do horário; `all`, quando são todos */
  days?: string[]; all?: boolean
  /** Número no mapa */
  n?: number
  /** Fora da lista do dia, o aviso é outro: "Começa em 3 dias" */
  state?: ReactNode
  /** Diz também o dia, quando a lista não é de um dia só */
  dated?: boolean
}
export function EventCard({ item, date, now, origin, days, all, n, state, dated }: Props) {
  const over = !days && isOver(item, date, now), far = farText(item, origin), note = (date === now.date && !occurs(item, date)) || date < now.date ? null : state !== undefined ? state : stateOn(item, date, now, !!days)
  // De madrugada, a festa que começou ontem.
  const last = date === now.date && !occurs(item, date) || date < now.date ? overnight(item, now) : null
  const when = last ? overnightText(item, last) : item.daysUnknown ? 'Dias e horários na página oficial' : days ? (all ? 'Todos os dias do período' : cap(runs(days))) : dated ? whenLine(item, date, ' · ') : cap(hoursText(item, date))
  return (
    <li>
      {/* `list`: a ficha sabe que veio de uma lista e volta a ela no mesmo ponto. */}
      <Link className={over ? 'ag-card ag-over' : 'ag-card'} to={`/agenda/${item.id}?dia=${last?.date ?? date}`} state={{ list: true }}>
        <EventPhoto item={item} />
        <div className="ag-text">
          <h3>{n !== undefined && `${n}. `}{item.title}</h3>
          <p className="ag-when"><b>{when}</b> · <Price item={item} /></p>
          <p className="ag-line">{item.short}</p>
          <p className="ag-line">{item.spot}{item.city && item.city !== item.spot && ` · ${item.city}`}{far && ` · ${far}`}</p>
          {note && <p className="ag-state">{note}</p>}
        </div>
      </Link>
    </li>
  )
}
