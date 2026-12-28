import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { calendar } from '../data/calendar'
import { useHere } from '../here'
import { useSaved } from '../lib'
import { howFar, type NearPlace } from '../near'
import { festaKey, festaOf, festaUrl } from '../data/festas'
import { tripUrl, useTrips } from '../planner/store'
import { blocksFor, dayNotes, dayTitle, momentOf, plannerId, tripToday, type Entry, type Item, type Moment } from '../today'
import { Agenda } from './Agenda'
import { Choices, DistanceFrom, FirstCards, NothingFits, useNear } from './NearList'
import { Group } from './Paged'
import { Icon } from './ui'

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

const Block = ({ id, title, why, children }: { id: string; title: string; why: ReactNode; children?: ReactNode }) => <Group id={id} title={title}><p>{why}</p>{children}</Group>

/** A frase em destaque é o que vale hoje: até quando está aberto, por que é grátis. */
const Places = ({ list, first, from, say }: { list: Entry<Place>[]; first: number; from: string; say: (e: Entry<Place>) => string }) => (
  <FirstCards first={first} list={list.map(e => ({
    ...e.item.card, text: say(e), kicker: cap(`${howFar(e.item.m)} ${from}`),
    // Grátis agora: o preço normal do cartão desmentiria a frase.
    facts: e.free?.now && !e.item.free ? ['Grátis hoje', ...e.item.card.facts.slice(1)] : e.item.card.facts,
  }))} />
)
const Fold = ({ label, list }: { label: string; list: Entry<Place>[] }) => (
  <details className="fold"><summary>{label}</summary>
    <ul className="day-list">{list.map(({ item, status }) => <li key={item.key}><Link to={item.card.to}>{item.card.title}</Link> <span>{status.text.replace(/\.$/, '')}</span></li>)}</ul>
  </details>
)
const places = (n: number) => `${n} ${n === 1 ? 'lugar' : 'lugares'}`

export default function DayBlocks() {
  const now = useMoment(), here = useHere(), near = useNear(here), trips = useTrips(), { seen } = useSaved(), { search } = useLocation()
  const [showSeen, setShowSeen] = useState(false), [pick, setPick] = useState(''), [filters, setFilters] = useState(false)
  const { sorted, keep, lacks, active, from } = near

  const trip = useMemo(() => { try { return tripToday(trips, now) } catch (e) { console.warn(e); return null } }, [trips, now])
  const blocks = useMemo(() => blocksFor(sorted, now), [sorted, now])
  const notes = useMemo(() => dayNotes(now.date, sorted.map(p => plannerId(p.key))), [sorted, now.date])
  const month = calendar[+now.date.slice(5, 7) - 1], feastsNow = month.entries.map(e => { const f = festaOf(e.id)!; return { ...e, to: festaUrl(f), key: festaKey(f) } })

  const had = (key: string) => seen.includes(key), ok = (key: string) => showSeen || !had(key)
  const hidden = new Set([...sorted.map(p => p.key), ...(trip?.stops.map(s => s.key) ?? []), ...feastsNow.map(e => e.key)].filter(had)).size
  // Num dia grátis, o filtro "Grátis" acha também quem costuma cobrar.
  const fits = (e: Entry<Place>) => ok(e.item.key) && keep(e.free?.now ? { ...e.item, free: true, adult: 0 } : e.item)
  const open = blocks.open.filter(fits), outdoors = blocks.outdoors.filter(fits), free = blocks.free.filter(fits)
  const closed = blocks.closed.filter(fits), over = blocks.over.filter(fits), check = blocks.check.filter(fits)
  const stops = trip?.stops.filter(s => ok(s.key)) ?? [], events = feastsNow.filter(e => ok(e.key))
  const nowOpen = open.filter(e => e.status.kind === 'aberto'), later = open.filter(e => e.status.kind === 'abre'), count = open.length + outdoors.length
  const laterTitle = nowOpen.length ? 'Ainda abre hoje' : 'Abre hoje', closedTitle = closed.length ? 'Fechado hoje' : 'Já fechou'
  const unknown = active ? sorted.filter(p => ok(p.key) && lacks(p)).length : 0

  const late = !blocks.open.length, noFit = active > 0 && !count
  // As caixas listam só os blocos que existem agora, com a quantidade; a escolhida mostra só o seu bloco.
  const tiles = [
    nowOpen.length > 0 && { id: 'aberto', title: 'Aberto agora', n: nowOpen.length },
    later.length > 0 && { id: 'abre', title: laterTitle, n: later.length },
    outdoors.length > 0 && { id: 'livre', title: 'Ao ar livre', n: outdoors.length },
    free.length > 0 && { id: 'gratis', title: 'Grátis hoje', n: free.length },
    events.length > 0 && { id: 'mes', title: 'Festas do mês', n: events.length },
  ].filter(t => !!t)
  const show = (id: string) => !pick || pick === id
  return (
    <div className="wrap lp lp-side today">
      <div className="fb">
        <div className="lp-cats lp-tiles" role="group" aria-label="O que você quer fazer hoje?">
          <p className="label">O que você quer fazer hoje?</p>
          <div className="lp-cats-in">
            <button type="button" className="lp-all" aria-pressed={!pick} onClick={() => setPick('')}>Tudo</button>
            {tiles.map(t => <button type="button" key={t.id} aria-pressed={pick === t.id} onClick={() => setPick(pick === t.id ? '' : t.id)}><span>{t.title}</span> <small>{t.n}<i> {t.id === 'mes' ? (t.n === 1 ? 'festa' : 'festas') : t.n === 1 ? 'lugar' : 'lugares'}</i></small></button>)}
          </div>
        </div>
        <p className="day-date"><time dateTime={now.date}>{dayTitle(now.date)}</time></p>
        {notes.length > 0 && <ul className="day-notes">{notes.map(n => <li key={n}>{n}</li>)}</ul>}
        <div className="lp-quick">
          <button type="button" className="chip fb-open" aria-expanded={filters} onClick={() => setFilters(!filters)}><Icon name="sliders" />Filtros{active > 0 && <span className="fb-n">{active}<span className="sr"> {active === 1 ? 'ativo' : 'ativos'}</span></span>}<Icon name="chevron" /></button>
          <Link className="chip" to="/agenda"><Icon name="agenda" />Agenda da cidade</Link>
          <Link className="chip" to={{ pathname: '/perto', search }}>Tudo por distância</Link>
        </div>
        {filters && <div className="fb-panel fb-near" role="group" aria-label="Filtros"><DistanceFrom near={near} /><Choices near={near} /></div>}
        <h2 className="sr">Hoje</h2>
        {active > 0 && <p className="count" aria-live="polite">{places(count)} para hoje com {active === 1 ? 'essa escolha' : 'essas escolhas'}{unknown > 0 && ` · ${unknown} sem essa informação no guia ficaram de fora`}. {near.notes}</p>}
        {hidden > 0 && <p className="day-seen"><span>{hidden === 1 ? '1 lugar que você já viu' : `${hidden} lugares que você já viu`} {showSeen ? (hidden === 1 ? 'está' : 'estão') : (hidden === 1 ? 'não aparece' : 'não aparecem')}{showSeen && ' na lista'}.</span><button type="button" className="day-link" aria-pressed={showSeen} onClick={() => setShowSeen(!showSeen)}>{showSeen ? 'Esconder' : 'Mostrar'}</button></p>}
        {noFit && <NothingFits near={near}>Nada aberto hoje junta todas estas escolhas.</NothingFits>}
        {late && <p className="day-late">{blocks.over.length ? 'A esta hora, os lugares com horário já fecharam.' : 'Hoje o guia não tem nenhum lugar com horário certo para abrir.'}</p>}
      </div>

      {trip && !pick && (
        <section id="viagem" tabIndex={-1} className="day-trip" aria-labelledby="h-viagem"><h2 id="h-viagem">Hoje na sua viagem</h2>
          <p>{trip.name}, dia {trip.day + 1} de {trip.days}. {stops.length ? 'As paradas que você planejou para hoje:' : trip.stops.length ? 'Você já viu todas as paradas de hoje.' : 'Sem paradas marcadas para hoje.'}</p>
          {stops.length > 0 && <ul>{stops.map(s => <li key={s.k}><span>{s.start}</span><Link to={s.url}>{s.name}{s.status && ` (${s.status === 'feito' ? 'feito' : 'pulado'})`}</Link></li>)}</ul>}
          <p className="actions"><Link className="btn btn-light" to={tripUrl(trip.id)} state={{ dia: trip.day }}>Abrir o dia na viagem</Link></p>
        </section>
      )}

      {!pick && <Agenda today={now.date} />}


      {nowOpen.length > 0 && show('aberto') && (
        <Block id="aberto" title="Aberto agora" why={`Lugares com horário, abertos a esta hora. Do mais perto ao mais longe ${from}.`}>
          <Places list={nowOpen} first={6} from={from} say={e => `${cap(e.status.text)}.`} />
        </Block>
      )}
      {later.length > 0 && show('abre') && (
        <Block id="abre" title={laterTitle} why={`A esta hora está fechado, mas abre mais tarde. Do mais perto ao mais longe ${from}.`}>
          <Places list={later} first={Math.max(3, 6 - nowOpen.length)} from={from} say={e => `${cap(e.status.text)}.`} />
        </Block>
      )}

      {outdoors.length > 0 && show('livre') && (
        <Block id="livre" title="Sempre aberto, ao ar livre" why="Ruas, bairros e praças: dá para ir a qualquer hora, e passear é grátis.">
          <Places list={outdoors} first={3} from={from} say={e => e.status.text} />
        </Block>
      )}

      {free.length > 0 && show('gratis') && (
        <Block id="gratis" title="Grátis hoje" why={<>Lugares com horário em que hoje dá para entrar sem pagar, o dia todo ou em parte dele{outdoors.length > 0 && ', além dos passeios ao ar livre'}. Alguns pedem reserva mesmo assim: <Link to="/museus">veja em Museus</Link>.</>}>
          <Places list={free} first={4} from={from} say={e => `${cap(e.free!.text)}. ${cap(e.status.text)}.`} />
        </Block>
      )}

      {closed.length + over.length > 0 && !pick && (
        <Block id="fechado" title={closedTitle} why="Para você não ir à toa.">
          {closed.length > 0 && <Fold label={`Ver ${places(closed.length)} que não ${closed.length === 1 ? 'abre' : 'abrem'} hoje`} list={closed} />}
          {over.length > 0 && <Fold label={`Ver ${places(over.length)} que já ${over.length === 1 ? 'fechou ou está para fechar' : 'fecharam ou estão para fechar'}`} list={over} />}
        </Block>
      )}

      {events.length > 0 && show('mes') && (
        <Block id="mes" title="Acontece neste mês" why={<>As festas de {month.month.toLowerCase()} que têm página no guia. Veja a data de cada uma.</>}>
          <ul className="day-list">{events.map(e => <li key={e.name}><Link to={e.to}>{e.name}</Link> <span>{e.when}</span></li>)}</ul>
          <p className="actions"><Link className="btn btn-quiet" to="/catalunha/calendario">Calendário do ano</Link></p>
        </Block>
      )}

      {check.length > 0 && !pick && (
        <Block id="confira" title="Confira o horário na ficha" why="O guia não tem um horário certo para hoje nestes lugares. Antes de ir, veja a ficha e o site oficial.">
          <Fold label={`Ver ${places(check.length)}`} list={check} />
        </Block>
      )}

      <Block id="tudo" title="Todos os lugares" why="A lista completa de Barcelona, aberta ou não hoje, com o que você já viu.">
        <p className="actions"><Link className="btn btn-quiet" to={{ pathname: '/perto', search }}>Ver tudo por distância</Link></p>
      </Block>
    </div>
  )
}
