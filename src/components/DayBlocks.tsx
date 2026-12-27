import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { calendar } from '../data/calendar'
import { useHere } from '../here'
import { useSaved } from '../lib'
import { howFar, type NearPlace } from '../near'
import { placeUrl } from '../places'
import { tripUrl, useTrips } from '../planner/store'
import { blocksFor, dayNotes, dayTitle, momentOf, plannerId, tripToday, type Entry, type Item, type Moment } from '../today'
import { Agenda } from './Agenda'
import { Cards } from './Card'
import { Choices, DistanceFrom, NearList, NothingFits, useNear } from './NearList'

type Place = NearPlace & Item
const cap = (s: string) => s.replace(/^./, c => c.toUpperCase())

/** A hora de Barcelona, de minuto em minuto e ao voltar para a página. */
function useMoment(): Moment {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const again = () => setNow(new Date()), timer = setInterval(again, 30_000)
    document.addEventListener('visibilitychange', again)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', again) }
  }, [])
  const { date, min } = momentOf(now)
  return useMemo(() => ({ date, min }), [date, min])
}

const Block = ({ id, title, why, className = '', children }: { id: string; title: string; why: ReactNode; className?: string; children?: ReactNode }) => (
  <section className={`day-block ${className}`} aria-labelledby={`h-${id}`}><h2 id={`h-${id}`}>{title}</h2><p>{why}</p>{children}</section>
)

/** Os primeiros cartões, e o resto num toque. A frase em destaque é o que vale hoje: até quando está aberto, por que é grátis. */
function Places({ list, first, from, say }: { list: Entry<Place>[]; first: number; from: string; say: (e: Entry<Place>) => string }) {
  const [all, setAll] = useState(false)
  const rest = list.length - first
  return (
    <>
      <Cards row items={(all ? list : list.slice(0, first)).map(e => ({
        ...e.item.card, text: say(e), kicker: cap(`${howFar(e.item.m)} ${from}`),
        // Grátis agora: o preço normal do cartão desmentiria a frase.
        facts: e.free?.now && !e.item.free ? ['Grátis hoje', ...e.item.card.facts.slice(1)] : e.item.card.facts,
      }))} />
      {rest > 0 && <p className="actions"><button type="button" className="btn btn-quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Mostrar menos' : `Mostrar mais ${rest}`}</button></p>}
    </>
  )
}
const Fold = ({ label, list }: { label: string; list: Entry<Place>[] }) => (
  <details className="day-fold"><summary>{label}</summary>
    <ul className="day-list">{list.map(({ item, status }) => <li key={item.key}><Link to={item.card.to}>{item.card.title}</Link> <span>{status.text.replace(/\.$/, '')}</span></li>)}</ul>
  </details>
)
const places = (n: number) => `${n} ${n === 1 ? 'lugar' : 'lugares'}`

export default function DayBlocks() {
  const now = useMoment(), here = useHere(), near = useNear(here), trips = useTrips(), { seen } = useSaved()
  const [showSeen, setShowSeen] = useState(false), [full, setFull] = useState(false)
  const { sorted, keep, lacks, active, from } = near

  const trip = useMemo(() => { try { return tripToday(trips, now) } catch (e) { console.warn(e); return null } }, [trips, now])
  const blocks = useMemo(() => blocksFor(sorted, now), [sorted, now])
  const notes = useMemo(() => dayNotes(now.date, sorted.map(p => plannerId(p.key))), [sorted, now.date])
  const month = calendar[+now.date.slice(5, 7) - 1]

  const had = (key: string) => seen.includes(key), ok = (key: string) => showSeen || !had(key)
  const hidden = new Set([...sorted.map(p => p.key), ...(trip?.stops.map(s => s.key) ?? []), ...month.entries.map(e => e.id)].filter(had)).size
  // Num dia grátis, o filtro "Grátis" acha também quem costuma cobrar.
  const fits = (e: Entry<Place>) => ok(e.item.key) && keep(e.free?.now ? { ...e.item, free: true, adult: 0 } : e.item)
  const open = blocks.open.filter(fits), outdoors = blocks.outdoors.filter(fits), free = blocks.free.filter(fits)
  const closed = blocks.closed.filter(fits), over = blocks.over.filter(fits), check = blocks.check.filter(fits)
  const stops = trip?.stops.filter(s => ok(s.key)) ?? [], events = month.entries.filter(e => ok(e.id))
  const nowOpen = open.filter(e => e.status.kind === 'aberto'), later = open.filter(e => e.status.kind === 'abre'), count = open.length + outdoors.length
  const unknown = active ? sorted.filter(p => ok(p.key) && lacks(p)).length : 0

  return (
    <>
      <p className="day-date"><time dateTime={now.date}>{dayTitle(now.date)}</time></p>
      {notes.length > 0 && <ul className="day-notes">{notes.map(n => <li key={n}>{n}</li>)}</ul>}

      {trip && (
        <Block id="viagem" className="day-trip" title="Hoje na sua viagem" why={<>{trip.name}, dia {trip.day + 1} de {trip.days}. {stops.length ? 'As paradas que você planejou para hoje:' : trip.stops.length ? 'Você já viu todas as paradas de hoje.' : 'Sem paradas marcadas para hoje.'}</>}>
          {stops.length > 0 && <ul>{stops.map(s => <li key={s.k}><span>{s.start}</span><Link to={s.url}>{s.name}{s.status && ` (${s.status === 'feito' ? 'feito' : 'pulado'})`}</Link></li>)}</ul>}
          <p className="actions"><Link className="btn btn-light" to={tripUrl(trip.id)} state={{ dia: trip.day }}>Abrir o dia na viagem</Link></p>
        </Block>
      )}

      <Agenda today={now.date} />

      <div className="day-tools">
        <DistanceFrom near={near} />
        <details className="day-fold"><summary>Escolher por preço, tempo ou chuva{active > 0 && ` (${active} ${active === 1 ? 'ligada' : 'ligadas'})`}</summary><Choices near={near} /></details>
        {active > 0 && <p className="count" aria-live="polite">{places(count)} para hoje com {active === 1 ? 'essa escolha' : 'essas escolhas'}{unknown > 0 && ` · ${unknown} sem essa informação no guia ficaram de fora`}. {near.notes}</p>}
        {hidden > 0 && <p className="day-seen"><span>{hidden === 1 ? '1 lugar que você já viu' : `${hidden} lugares que você já viu`} {showSeen ? (hidden === 1 ? 'está' : 'estão') : (hidden === 1 ? 'não aparece' : 'não aparecem')}{showSeen && ' na lista'}.</span><button type="button" className="day-link" aria-pressed={showSeen} onClick={() => setShowSeen(!showSeen)}>{showSeen ? 'Esconder' : 'Mostrar'}</button></p>}
      </div>

      {active > 0 && !count && <NothingFits near={near}>Nada aberto hoje junta todas estas escolhas.</NothingFits>}

      {nowOpen.length > 0 && (
        <Block id="aberto" title="Aberto agora" why={`Lugares com horário, abertos a esta hora. Do mais perto ao mais longe ${from}.`}>
          <Places list={nowOpen} first={6} from={from} say={e => `${cap(e.status.text)}.`} />
        </Block>
      )}
      {later.length > 0 && (
        <Block id="abre" title={nowOpen.length ? 'Ainda abre hoje' : 'Abre hoje'} why={`A esta hora está fechado, mas abre mais tarde. Do mais perto ao mais longe ${from}.`}>
          <Places list={later} first={Math.max(3, 6 - nowOpen.length)} from={from} say={e => `${cap(e.status.text)}.`} />
        </Block>
      )}
      {!blocks.open.length && <p className="day-late">{blocks.over.length ? 'A esta hora, os lugares com horário já fecharam.' : 'Hoje o guia não tem nenhum lugar com horário certo para abrir.'}</p>}

      {outdoors.length > 0 && (
        <Block id="livre" title="Sempre aberto, ao ar livre" why="Ruas, bairros e praças: dá para ir a qualquer hora, e passear é grátis.">
          <Places list={outdoors} first={3} from={from} say={e => e.status.text} />
        </Block>
      )}

      {free.length > 0 && (
        <Block id="gratis" title="Grátis hoje" why={<>Lugares com horário em que hoje dá para entrar sem pagar, o dia todo ou em parte dele{outdoors.length > 0 && ', além dos passeios ao ar livre'}. Alguns pedem reserva mesmo assim: <Link to="/museus">veja em Museus</Link>.</>}>
          <Places list={free} first={4} from={from} say={e => `${cap(e.free!.text)}. ${cap(e.status.text)}.`} />
        </Block>
      )}

      {closed.length + over.length > 0 && (
        <Block id="fechado" title={closed.length ? 'Fechado hoje' : 'Já fechou'} why="Para você não ir à toa.">
          {closed.length > 0 && <Fold label={`Ver ${places(closed.length)} que não ${closed.length === 1 ? 'abre' : 'abrem'} hoje`} list={closed} />}
          {over.length > 0 && <Fold label={`Ver ${places(over.length)} que já ${over.length === 1 ? 'fechou ou está para fechar' : 'fecharam ou estão para fechar'}`} list={over} />}
        </Block>
      )}

      {events.length > 0 && (
        <Block id="mes" title="Acontece neste mês" why={<>As festas de {month.month.toLowerCase()} que têm página no guia. Veja a data de cada uma.</>}>
          <ul className="day-list">{events.map(e => <li key={e.name}><Link to={placeUrl(e.id)}>{e.name}</Link> <span>{e.when}</span></li>)}</ul>
          <p className="actions"><Link className="btn btn-quiet" to="/catalunha/calendario">Calendário do ano</Link></p>
        </Block>
      )}

      {check.length > 0 && (
        <Block id="confira" title="Confira o horário na ficha" why="O guia não tem um horário certo para hoje nestes lugares. Antes de ir, veja a ficha e o site oficial.">
          <Fold label={`Ver ${places(check.length)}`} list={check} />
        </Block>
      )}

      <Block id="tudo" title="Todos os lugares" why="A lista completa de Barcelona, aberta ou não hoje, com o que você já viu.">
        <p className="actions"><button type="button" className="btn btn-quiet" aria-expanded={full} onClick={() => setFull(!full)}>{full ? 'Fechar a lista' : 'Ver tudo por distância'}</button></p>
        {full && <div className="day-full"><NearList near={near} /></div>}
      </Block>
    </>
  )
}
