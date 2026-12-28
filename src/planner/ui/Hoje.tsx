/** Seguir o dia de hoje: a parada de agora, a seguinte, e o que fazer quando o dia sai do plano. Uma só conta, usada pela entrada, pela viagem e pelo resumo. */
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { googleMaps } from '../../components/MapBlock'
import { Icon, Picture } from '../../components/ui'
import { museumPhoto } from '../../data/museums'
import { glue, heroOf, setSeen, useSaved } from '../../lib'
import { findPlace } from '../../places'
import { fixes, isoDate, lunchAt, mark, moveStop, moveToDay, patchStop, plan, postpone, putOff, removeStop, restore, ticket } from '../engine'
import { saveTrip, tripUrl } from '../store'
import type { PlanDay, Row, Trip } from '../types'
import { seenId } from '../use'
import { dur, howName, legExtra, placeName, type LegRow, type VisitRow } from './common'
import { safe } from './hooks'
import '../hoje.css'

// A ficha é a mesma página dos lugares, carregada como ela: a pedido.
const PlaceFicha = lazy(() => import('../../pages/PlacePage').then(m => ({ default: m.PlaceFicha })))

export type Ver = 'agora' | 'dia' | 'resumo' | 'mudar' | 'naocabe' | 'casa' | 'ontem'
const mm = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
const short = (nome: string) => nome.split(' — ')[0]
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names.at(-1)}`)

/** O que só vale para o dia de hoje e para este aparelho: se o dia já começou, a parada a que se chegou e a pausa. */
type Live = { id: string; date: string; started?: true; at?: string; pause?: string }
const LIVE = 'guia-hoje'
const liveOf = (id: string, date: string): Live => {
  try { const x = JSON.parse(localStorage.getItem(LIVE) ?? 'null') as Live | null; if (x && x.id === id && x.date === date) return x } catch { /* sem armazenamento: começa do zero */ }
  return { id, date }
}
export const setLive = (trip: Trip, p: Partial<Live>) => {
  try { localStorage.setItem(LIVE, JSON.stringify({ ...liveOf(trip.id, isoDate(new Date())), ...p })); dispatchEvent(new Event(LIVE)) } catch { /* fica só nesta tela */ }
}
/** Muda quando o estado de hoje muda: entra nas contas de quem mostra o dia. */
export function useLive() {
  const [n, bump] = useState(0)
  useEffect(() => { const f = () => bump(x => x + 1); addEventListener(LIVE, f); return () => removeEventListener(LIVE, f) }, [])
  return n
}

export type Hoje = {
  /** Índice do dia de hoje na viagem */
  day: number
  d: PlanDay
  visits: VisitRow[]
  /** A primeira parada ainda sem marca: é onde a pessoa está, ou para onde vai */
  cur?: VisitRow
  next?: VisitRow
  /** "Parada n de of de hoje" */
  n: number
  of: number
  /** Trecho até a parada de agora, e o almoço, se vier antes dela */
  leg?: LegRow
  lunch?: Extract<Row, { type: 'lunch' }>
  /** A pessoa disse «Já cheguei», ou já é hora da visita. Antes disso, está a caminho. */
  here: boolean
  /** Em pausa nesta parada */
  paused: boolean
  /** O dia ainda não começou: nada marcado, nenhum toque */
  fresh: boolean
  /** Paradas por fazer que vieram de um dia anterior */
  carried: VisitRow[]
  /** O almoço do dia, na programação */
  meal?: Extract<Row, { type: 'lunch' }>
  /** Paradas por fazer que não cabem hoje */
  nofit: VisitRow[]
  left: VisitRow[]
}

/** O dia de hoje de uma viagem. A parada marcada com «Já vi» na ficha conta como visitada; a viagem salva não muda. */
export function hojeOf(trip: Trip, seen: string[], now: Date): Hoje | null {
  const day = Math.round((Date.parse(isoDate(now) + 'T12:00:00Z') - Date.parse(trip.date + 'T12:00:00Z')) / 864e5)
  if (day < 0 || day >= trip.days.length) return null
  const done = { ...trip.done }
  for (const s of trip.days[day].stops) if (!done[s.k] && seen.includes(seenId(s.p))) done[s.k] = 'feito'
  const d = plan({ ...trip, done }).days[day], rows = d.rows
  const visits = rows.filter((r): r is VisitRow => r.type === 'visit'), left = visits.filter(v => !v.status)
  const cur = left[0], at = cur ? rows.indexOf(cur) : -1
  let leg: LegRow | undefined, lunch: Hoje['lunch']
  for (let i = at - 1; i >= 0; i--) {
    const r = rows[i]
    if (r.type === 'visit' && r.status !== 'pulado') break
    if (r.type === 'leg' && !leg) leg = r
    if (r.type === 'lunch') lunch = r
  }
  const bad = new Set(d.warns.filter(w => w.nofit).map(w => w.stop ?? w.para))
  const clock = now.getHours() * 60 + now.getMinutes(), live = liveOf(trip.id, isoDate(now)), arrived = !!cur && live.at === cur.stop.k
  return {
    day, d, visits, cur, next: left[1], n: cur ? visits.indexOf(cur) + 1 : visits.length, of: visits.length, leg, lunch, nofit: left.filter(v => bad.has(v.stop.k)), left,
    here: !!cur && (arrived || mm(cur.start) <= clock), paused: !!cur && live.pause === cur.stop.k, fresh: !!cur && !live.started && !arrived && !visits.some(v => v.status),
    carried: left.filter(v => v.stop.de !== undefined && v.stop.de < day), meal: rows.find((r): r is Extract<Row, { type: 'lunch' }> => r.type === 'lunch'),
  }
}

const legLine = (row: LegRow) => {
  const more = legExtra(row), alone = row.how === 'transporte' && /\bmin\b/.test(more)
  return row.how === 'desconhecido' ? 'Trecho sem ligação conhecida: confira antes de sair' : alone ? glue(more) : `${howName[row.how]}, ${row.state === 'estimado' ? 'cerca de ' : ''}${dur(row.min)}${more ? ` · ${glue(more)}` : ''}`
}
const photoOf = (v: VisitRow) => (v.place.museu ? museumPhoto(v.place.museu) : v.place.foto ? heroOf(v.place.foto) : undefined)
const nofitText = (n: number) => (n === 1 ? 'Uma parada não cabe hoje' : `${n} paradas não cabem hoje`)

export type Act = (fn: (t: Trip) => Trip, msg: string | ((next: Trip) => string), back?: () => void) => boolean

/** Aplica uma mudança, guarda a viagem de antes e mostra a faixa com «Desfazer». */
export function useActions(trip: Trip) {
  const current = useRef(trip)
  current.current = trip
  const history = useRef<{ trip: Trip; back?: () => void }[]>([])
  const [toast, setToast] = useState<{ text: string; undo: boolean; n: number } | null>(null)
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 9000)
    return () => clearTimeout(timer)
  }, [toast])
  const act: Act = (fn, msg, back) => {
    const before = current.current
    try {
      const next = fn(before)
      if (next === before) { setToast({ text: typeof msg === 'function' ? msg(next) : msg, undo: false, n: Date.now() }); return true }
      current.current = saveTrip(next)
      history.current = [...history.current.slice(-19), { trip: before, back }]
      setToast({ text: typeof msg === 'function' ? msg(next) : msg, undo: true, n: Date.now() })
      return true
    } catch (e) {
      console.warn(e)
      setToast({ text: 'Não foi possível fazer essa mudança. A viagem continua como estava.', undo: false, n: Date.now() })
      return false
    }
  }
  const undo = () => {
    const last = history.current.pop()
    if (!last) return
    current.current = saveTrip(last.trip)
    last.back?.()
    setToast({ text: 'Desfeito. A viagem voltou a ser como era.', undo: false, n: Date.now() })
  }
  const say = (text: string) => setToast({ text, undo: false, n: Date.now() })
  const bar = (
    <div className="mv-toast hj-toast" aria-live="polite">
      {toast && <p key={toast.n}><span>{toast.text}</span>{toast.undo && <button type="button" className="mv-toast-undo" onClick={undo}>Desfazer</button>}<button type="button" className="mv-ico" aria-label="Fechar aviso" onClick={() => setToast(null)}><Icon name="close" /></button></p>}
    </div>
  )
  return { act, undo, say, bar }
}

/** O cartão «Hoje» da entrada: o que fazer agora, sem abrir nada. */
export function NowCard({ trip, h }: { trip: Trip; h: Hoje }) {
  const { cur, next } = h, to = tripUrl(trip.id)
  const { seen } = useSaved()
  const ontem = h.fresh && h.day > 0 ? safe(() => hojeOf(trip, seen, new Date(Date.now() - 864e5))?.visits.filter(v => v.status === 'feito').length ?? 0, 0) : 0
  return (
    <section className="hj-now" aria-label="Hoje">
      <p className="hj-k">Hoje · dia {h.day + 1} de {trip.days.length} · {trip.name}</p>
      {cur && h.fresh ? (
        <>
          <h2>{new Date().getHours() < 12 ? 'Bom dia. ' : ''}Hoje: {plural(h.of, 'parada', 'paradas')}</h2>
          <p>Primeira: {short(cur.place.nome)}, às {cur.start}{h.leg ? ` · ${legLine(h.leg).replace(/^./, c => c.toLowerCase())}` : ''}</p>
          {h.carried.length > 0 && <p className="hj-next"><b>{h.carried.length > 1 ? 'Vieram' : 'Veio'} de ontem:</b> {list(h.carried.map(v => short(v.place.nome)))}. {h.nofit.length ? 'Nem tudo cabe no dia: veja abaixo o que o guia propõe antes de sair.' : 'Cabem no dia: o guia já encaixou.'}</p>}
          <p className="actions"><Link className="btn btn-light" to={to} state={{ ver: 'agora' }} onClick={() => setLive(trip, { started: true })}><Icon name="play" />Começar o dia {h.day + 1}</Link><Link className="btn hj-ghost" to={to} state={{ ver: 'dia', dia: h.day }}>Ver o dia inteiro</Link></p>
          {h.nofit.length > 0 && <p className="hj-next"><Link to={to} state={{ ver: 'naocabe' }}>⚠ {nofitText(h.nofit.length)}. Ver o que o guia propõe</Link></p>}
          {h.day > 0 && <p className="hj-next">✓ Tudo de ontem está salvo{ontem ? `: ${plural(ontem, 'parada visitada', 'paradas visitadas')}` : ''}. <Link to={to} state={{ ver: 'ontem' }}>Ver o resumo de ontem</Link></p>}
        </>
      ) : cur ? (
        <>
          <h2>{h.paused ? 'Em pausa: ' : h.here ? 'Agora: ' : 'A caminho de '}{short(cur.place.nome)}</h2>
          <p>{h.here ? `${cur.fora ? 'Só por fora' : 'Visita'} até as ${cur.end}` : `Chegada às ${cur.start}`}{!cur.fora && cur.open.text ? ` · ${cur.open.text}` : ''}</p>
          <div className="hj-prog" role="progressbar" aria-label="Paradas de hoje" aria-valuemin={0} aria-valuemax={h.of} aria-valuenow={h.n - 1}><i style={{ width: `${((h.n - 1) / h.of) * 100}%` }} /></div>
          <p className="hj-count">Parada {h.n} de {h.of} de hoje</p>
          <p className="hj-next"><b>Em seguida:</b> {next ? `${short(next.place.nome)}, ${next.start}` : `volta para ${h.d.to.nome === h.d.from.nome ? 'casa' : h.d.to.nome}, por volta das ${h.d.end}`}</p>
          <p className="actions"><Link className="btn btn-light" to={to} state={{ ver: 'agora' }} onClick={() => { if (h.paused) setLive(trip, { pause: undefined }) }}><Icon name="play" />Continuar de onde parei</Link><Link className="btn hj-ghost" to={to} state={{ ver: 'dia', dia: h.day }}>Ver o dia inteiro</Link></p>
          <p className="hj-next"><Link to={to} state={{ ver: 'mudar' }}>Cansou? Encurtar ou voltar para casa</Link></p>
          {h.nofit.length > 0 && <p className="hj-next"><Link to={to} state={{ ver: 'naocabe' }}>⚠ {nofitText(h.nofit.length)}. Ver o que o guia propõe</Link></p>}
        </>
      ) : (
        <>
          <h2>{h.of ? 'O dia de hoje terminou' : 'Hoje não há paradas marcadas'}</h2>
          <p>{h.of ? `Você passou pelas ${plural(h.of, 'parada', 'paradas')} de hoje.` : 'Para pôr lugares neste dia, abra a viagem e toque em «Editar».'}</p>
          <p className="actions"><Link className="btn btn-light" to={to} state={{ ver: h.of ? 'resumo' : 'dia', dia: h.day }}>{h.of ? 'Ver o resumo de hoje' : 'Abrir a viagem'}</Link></p>
        </>
      )}
    </section>
  )
}

export const HojeTabs = ({ ver, go }: { ver: Ver; go: (v: Ver) => void }) => (
  <div className="hj-seg" role="tablist" aria-label="Hoje">
    {([['agora', 'Agora'], ['dia', 'O dia'], ['resumo', 'Resumo']] as const).map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={ver === k || (k === 'agora' && ver !== 'dia' && ver !== 'resumo')} onClick={() => go(k)}>{t}</button>)}
  </div>
)
const Back = ({ go, to = 'agora', children = 'Voltar' }: { go: (v: Ver) => void; to?: Ver; children?: ReactNode }) => <button type="button" className="hj-back" onClick={() => go(to)}><Icon name="back" />{children}</button>
const Opt = ({ strong, tag, title, text, onClick }: { strong?: boolean; tag?: string; title: string; text: string; onClick: () => void }) => (
  <button type="button" className={strong ? 'hj-opt hj-opt-strong' : 'hj-opt'} onClick={onClick}><span>{tag && <em>{tag}</em>}<b>{title}</b>{text}</span><i aria-hidden="true">›</i></button>
)

/** As telas de hoje: agora, mudar o dia, voltar para casa, o que não cabe e o resumo. «O dia» é a lista completa, na página da viagem. */
export function HojeView({ trip, h, ver, go, act, editTo }: { trip: Trip; h: Hoje; ver: Ver; go: (v: Ver) => void; act: Act; editTo: string }) {
  const { cur, next, day } = h, hoje = trip.days[day], last = day === trip.days.length - 1
  const { seen } = useSaved()
  const [ficha, setFicha] = useState(false)
  useEffect(() => setFicha(false), [cur?.stop.k])
  // quem chegou à tela de agora já começou o dia
  useEffect(() => { if (ver === 'agora' && h.fresh) setLive(trip, { started: true }) }, [ver, h.fresh])
  const pend = h.left, rest = pend.slice(1)
  const names = (rows: VisitRow[]) => list(rows.map(v => short(v.place.nome)))
  /** O que sai de hoje: antes do toque, a promessa; depois, onde cada parada foi parar de fato. */
  const where = (n: number) => `${n > 1 ? 'saem' : 'sai'} de hoje e ${n > 1 ? 'ficam guardadas' : 'fica guardada'}${last ? ' em «Ficou de fora»' : ': o guia encaixa nos próximos dias o que couber'}`
  const send = (rows: VisitRow[]) => (t: Trip) => rows.reduce((x, v) => postpone(x, v.stop.k), t)
  const sent = (rows: VisitRow[], lead: string) => (t: Trip) => {
    const moved = rows.filter(v => t.days.some((d, i) => i > day && d.stops.some(s => s.k === v.stop.k))), out = rows.filter(v => !moved.includes(v))
    return [lead, moved.length ? `${names(moved)} ${moved.length > 1 ? 'passaram' : 'passou'} para ${trip.days.length - day === 2 ? 'amanhã' : 'os próximos dias'}.` : '', out.length ? `${names(out)} não ${out.length > 1 ? 'couberam' : 'coube'} nos outros dias: ${out.length > 1 ? 'ficaram' : 'ficou'} em «Ficou de fora», no resumo.` : ''].filter(Boolean).join(' ')
  }
  // A casa só entra no navegador, no toque: nunca no HTML publicado.
  const [home, setHome] = useState('')
  useEffect(() => {
    let on = true
    setHome('')
    const from = cur?.place ?? h.visits.at(-1)?.place
    if (ver === 'casa' && from && (!hoje.sleep || hoje.sleep === 'barcelona')) import('../../data/home').then(({ home: c }) => { if (on) setHome(`https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${c.lat},${c.lng}&travelmode=transit`) })
    return () => { on = false }
  }, [ver, cur?.stop.k])

  if (ver === 'resumo') return <Resumo trip={trip} h={h} go={go} act={act} />
  if (ver === 'ontem') {
    const y = day > 0 ? safe(() => hojeOf(trip, seen, new Date(Date.now() - 864e5)), null) : null
    return y ? <Resumo trip={trip} h={y} go={go} act={act} into={day} /> : <section className="hj"><Back go={go} /><h2 tabIndex={-1}>Ontem a viagem ainda não tinha começado</h2></section>
  }

  if (ver === 'mudar') return (
    <section className="hj" aria-labelledby="hj-mudar">
      <Back go={go} />
      <h2 id="hj-mudar" tabIndex={-1}>Mudar o dia de hoje</h2>
      <p className="hj-sub">{cur ? `Você está ${h.here ? 'em' : 'a caminho de'} ${short(cur.place.nome)}. Faltam ${plural(pend.length, 'parada', 'paradas')}.` : 'Não falta nenhuma parada por hoje.'} Nada é apagado: o que sair de hoje fica guardado.</p>
      {rest.length > 0 && <Opt strong title="Encurtar o dia" text={`Fica só ${short(cur!.place.nome)}. ${names(rest)} ${where(rest.length)}.`} onClick={() => { if (act(send(rest), sent(rest, 'Dia encurtado.'))) go('agora') }} />}
      {pend.length > 0 && <Opt title="Voltar para casa agora" text="O guia mostra o caminho e guarda o que falta." onClick={() => go('casa')} />}
      <Opt title="Terminei por hoje" text={pend.length ? `${names(pend)} ${where(pend.length)}. Depois, o resumo do dia.` : 'Ver o resumo do dia.'} onClick={() => { if (!pend.length || act(send(pend), sent(pend, 'Dia encerrado.'))) go('resumo') }} />
      <p className="actions"><Link className="chip" to={editTo} state={{ dia: day }}><Icon name="edit" />Editar o dia</Link></p>
    </section>
  )

  if (ver === 'casa') return (
    <section className="hj" aria-labelledby="hj-casa">
      <Back go={go} to="mudar" />
      <h2 id="hj-casa" tabIndex={-1}>Voltar para casa</h2>
      <p className="hj-sub">O caminho abre no Google Maps, a partir de {cur ? short(cur.place.nome) : 'onde você está'}.</p>
      {home && <p className="actions"><a className="btn btn-quiet" href={home} target="_blank" rel="noopener noreferrer"><Icon name="out" />Abrir o caminho no Google Maps</a></p>}
      <div className="hj-card">
        <p className="hj-label">O que falta de hoje</p>
        <p>{pend.length ? `${names(pend)} ${where(pend.length)}. Nada se perde: no resumo do dia dá para trazer de volta.` : 'Nada: você passou por todas as paradas de hoje.'}</p>
        {cur && h.here && <p className="actions"><button type="button" className="chip" onClick={() => visit(act, cur)}>Já visitei {short(cur.place.nome)}: marcar antes de sair</button></p>}
        <p className="actions"><button type="button" className="btn" onClick={() => { if (!pend.length || act(send(pend), sent(pend, 'Dia encerrado.'))) go('resumo') }}>Voltar para casa e encerrar o dia</button><Link className="chip" to={editTo} state={{ dia: day }}>Escolher eu mesmo</Link></p>
      </div>
    </section>
  )

  if (ver === 'naocabe') return <NaoCabe trip={trip} h={h} go={go} act={act} editTo={editTo} />

  if (!cur) return (
    <section className="hj">
      <HojeTabs ver={ver} go={go} />
      <h2 tabIndex={-1}>{h.of ? 'Não falta nenhuma parada por hoje' : 'Hoje não há paradas marcadas'}</h2>
      <p className="hj-sub">{h.of ? `Volta para ${h.d.to.nome === h.d.from.nome ? 'casa' : h.d.to.nome}.` : 'Para pôr lugares neste dia, toque em «Editar o dia».'}</p>
      <p className="actions">{h.of > 0 && <button type="button" className="btn" onClick={() => go('resumo')}>Ver o resumo de hoje</button>}<Link className="chip" to={editTo} state={{ dia: day }}><Icon name="edit" />Editar o dia</Link></p>
    </section>
  )

  const photo = photoOf(cur), fits = !h.nofit.includes(cur), price = cur.fora ? '' : ticket(cur.place.id, false, h.d.date).text
  const how = h.leg && (
    <div className="hj-card">
      <p className="hj-label">Como chegar aqui</p>
      <p>{h.lunch ? `Almoço, ${dur(h.lunch.min)} · depois ` : ''}{h.lunch ? legLine(h.leg).replace(/^./, c => c.toLowerCase()) : legLine(h.leg)}</p>
      <p className="actions"><a className="btn btn-quiet hj-sm" href={googleMaps(cur.place)} target="_blank" rel="noopener noreferrer"><Icon name="out" />Abrir no Google Maps<span className="sr">: {cur.place.nome}, abre em nova aba</span></a></p>
    </div>
  )
  const k = cur.stop.k, name = short(cur.place.nome), lunchHere = hoje.alm?.k === k
  const resume = () => setLive(trip, { pause: undefined })
  const pause = () => {
    // a primeira pausa do dia é o almoço do plano, tomado aqui; depois dela, é só um descanso
    if (trip.lunch && !hoje.alm) act(t => lunchAt(t, day, k, h.here), 'Pausa para almoço: já contada nos horários do dia.', resume)
    setLive(trip, { pause: k, started: true })
    scrollTo(0, 0)
  }
  if (h.paused) {
    const after = h.here ? next : cur
    return (
      <section className="hj" aria-labelledby="hj-pausa">
        <p className="hj-label">Em pausa · parada {h.n} de {h.of}</p>
        <h2 id="hj-pausa" tabIndex={-1}>Pausa</h2>
        <p className="hj-sub">Você está {h.here ? 'em' : 'a caminho de'} {name}. {lunchHere && h.meal ? `Esta pausa é o almoço de hoje: ${dur(h.meal.min)}, já contada nos horários. ${h.here ? 'Com a visita e o almoço, você sai daqui' : 'Almoço até'} por volta das ${h.meal.end}.` : hoje.alm ? 'Pausa curta: o almoço de hoje já foi contado, e os horários não mudam.' : 'Pausa curta: os horários não mudam.'}</p>
        <div className="hj-card">
          <p className="hj-label">Depois</p>
          <h3>{after ? short(after.place.nome) : `Volta para ${h.d.to.nome === h.d.from.nome ? 'casa' : h.d.to.nome}`}</h3>
          <p className="hj-sub">{after ? (h.nofit.includes(after) ? 'Não cabe hoje: toque no aviso para ver o que o guia propõe.' : `Chegada às ${after.start}`) : `Por volta das ${h.d.end}`}</p>
        </div>
        {h.nofit.length > 0 && <p className="actions"><button type="button" className="chip hj-warn" onClick={() => { resume(); go('naocabe') }}>⚠ {nofitText(h.nofit.length)}: ver o que o guia propõe</button></p>}
        <p className="actions"><button type="button" className="btn" onClick={resume}><Icon name="play" />Retomar</button>{lunchHere && <button type="button" className="chip" onClick={() => { act(t => lunchAt(t, day), 'Pausa cancelada. O almoço voltou para a hora de antes.'); resume() }}>Não era almoço: tirar do plano</button>}<button type="button" className="chip" onClick={() => { resume(); go('mudar') }}>Encurtar ou voltar para casa</button></p>
        <p className="hj-saved">✓ Salvo. Pode fechar: ao voltar, continua daqui.</p>
      </section>
    )
  }
  const fid = cur.place.url.split(/[?#]/)[0].split('/').filter(Boolean).pop(), hasFicha = !!fid && !!findPlace(fid)
  const later = () => {
    const end = hoje.stops.length
    act(t => moveStop(t, cur.stop.k, day, end), nextTrip => {
      const p = safe(() => plan(nextTrip).days[day], null), row = p?.rows.find((r): r is VisitRow => r.type === 'visit' && r.stop.k === cur.stop.k), bad = p?.warns.find(w => w.nofit && (w.stop ?? w.para) === cur.stop.k)
      return bad ? `${name}: no fim do dia não cabe. Desfaça, ou toque no aviso para ver o que o guia propõe.` : `${name} foi para o fim do dia${row ? `, às ${row.start}` : ''}. Horários refeitos.`
    })
  }
  return (
    <section className="hj" aria-labelledby="hj-titulo">
      <HojeTabs ver={ver} go={go} />
      {photo && <Link to={cur.place.url} className="hj-photo" tabIndex={-1} aria-hidden="true"><Picture photo={photo} sizes="(max-width: 700px) 100vw, 720px" /></Link>}
      <p className="hj-label">{!fits ? 'Não cabe hoje' : h.here ? `Agora · ${cur.start} às ${cur.end}` : `A caminho · chegada às ${cur.start}`}{lunchHere && hoje.alm?.em && h.meal ? ` · com o almoço, até ${h.meal.end}` : ''} · parada {h.n} de {h.of}</p>
      <h2 id="hj-titulo" tabIndex={-1}><Link to={cur.place.url}>{short(cur.place.nome)}</Link></h2>
      <p className="hj-sub">{cur.fora ? 'Você vê a fachada, sem ingresso' : [cur.open.text, cur.booking, price].filter(Boolean).join(' · ')}</p>
      {h.nofit.length > 0 && <p className="actions"><button type="button" className="chip hj-warn" onClick={() => go('naocabe')}>⚠ {nofitText(h.nofit.length)}: ver o que o guia propõe</button></p>}
      {!h.here && how}
      {!h.here && <p className="actions"><button type="button" className="chip" onClick={() => setLive(trip, { at: k, started: true })}><Icon name="check" />Já cheguei</button></p>}
      <div className="hj-three">
        <button type="button" className="btn" onClick={() => visit(act, cur)}><Icon name="check" />Já visitei</button>
        <button type="button" className="btn btn-quiet" onClick={() => act(t => mark(t, cur.stop.k, 'pulado'), `${short(cur.place.nome)}: pulado. Horários refeitos.`)}>Pular</button>
        <button type="button" className="btn btn-quiet" disabled={!next} onClick={later}>Mais tarde</button>
      </div>
      <p className="actions"><button type="button" className="chip" onClick={pause}>{trip.lunch && !hoje.alm ? 'Pausa para almoço' : 'Pausa'}</button><button type="button" className="chip" onClick={() => go('mudar')}>Encurtar ou voltar para casa</button><Link className="chip" to={editTo} state={{ dia: day }}><Icon name="edit" />Editar o dia</Link></p>
      <p className="hj-fine">«Pular» tira de hoje, sem apagar. «Mais tarde» põe no fim do dia. Depois de cada toque aparece «Desfazer» por alguns segundos; passado isso, em «Editar o dia» dá para desmarcar, trazer de volta ou mudar a ordem.</p>
      {h.here && how}
      <div className="hj-card">
        <p className="hj-label">Em seguida</p>
        <h3>{next ? short(next.place.nome) : `Volta para ${h.d.to.nome === h.d.from.nome ? 'casa' : h.d.to.nome}`}</h3>
        <p className="hj-sub">{next ? (h.nofit.includes(next) ? 'Não cabe hoje: toque no aviso para ver o que o guia propõe.' : `Chegada às ${next.start}`) : `Por volta das ${h.d.end}`}</p>
      </div>
      <div className="hj-card">
        <p className="hj-label">O que ver aqui</p>
        {hasFicha
          ? <><p>A ficha do lugar, com as fotos e o texto do guia, abre aqui mesmo, sem sair do dia.</p><p className="actions"><button type="button" className="chip" aria-expanded={ficha} onClick={() => setFicha(!ficha)}>{ficha ? 'Fechar a ficha' : 'Abrir a ficha'}<Icon name="chevron" /></button></p></>
          : <><p>Este lugar tem a sua página no guia.</p><p className="actions"><Link className="chip" to={cur.place.url}>Ver no guia</Link></p></>}
      </div>
      {ficha && hasFicha && (
        <div className="hj-ficha">
          <Suspense fallback={<p role="status">Carregando a ficha…</p>}>
            <PlaceFicha id={fid!} embed={{ kicker: `Parada ${h.n} de ${h.of} de hoje`, first: <button type="button" className="btn" onClick={() => { setFicha(false); document.getElementById('hj-titulo')?.scrollIntoView({ block: 'start' }) }}><Icon name="back" />Voltar aos botões do dia</button> }} />
          </Suspense>
        </div>
      )}
      {ficha && hasFicha && <p className="actions"><button type="button" className="btn btn-quiet" onClick={() => { setFicha(false); document.getElementById('hj-titulo')?.scrollIntoView({ block: 'start' }) }}><Icon name="back" />Fechar a ficha e voltar ao dia</button></p>}
      <p className="hj-saved">✓ Salvo. Pode fechar: ao voltar, continua daqui.</p>
    </section>
  )
}

/** «Já visitei» é um gesto só: marca a parada da viagem e o lugar como visto no guia. */
function visit(act: Act, v: VisitRow) {
  const id = seenId(v.place.id)
  act(t => mark(t, v.stop.k, 'feito'), `${short(v.place.nome)}: marcado como visitado.`, () => setSeen([id], false))
  setSeen([id], true)
}

function NaoCabe({ trip, h, go, act, editTo }: { trip: Trip; h: Hoje; go: (v: Ver) => void; act: Act; editTo: string }) {
  const hoje = isoDate(new Date()), found = safe(() => fixes(trip, h.day, hoje), [])
  // cada parada com problema: as saídas que o guia já experimentou, e as duas que valem sempre
  const items = h.nofit.map(v => ({ v, fix: found.find(f => f.k === v.stop.k), why: (h.d.warns.find(w => w.nofit && (w.stop ?? w.para) === v.stop.k)?.nofit ?? '').replace(/\s*(Mude a hora|Encurte|Passe para)[^.]*\.$/, '') }))
  if (!items.length) return (
    <section className="hj">
      <Back go={go} />
      <h2 tabIndex={-1}>Tudo cabe hoje</h2>
      <p className="hj-sub">Não há nada para resolver.</p>
    </section>
  )
  return (
    <section className="hj" aria-labelledby="hj-naocabe">
      <Back go={go} />
      <h2 id="hj-naocabe" tabIndex={-1}>{nofitText(items.length)}</h2>
      {items.length > 1 && <p className="hj-sub">Resolva uma de cada vez: a cada toque o guia refaz os horários, e a seguinte pode passar a caber.</p>}
      {h.carried.length > 0 && <Opt strong tag="Recomendado" title="Ficar com o dia de hoje como estava" text={`${list(h.carried.map(v => short(v.place.nome)))} ${h.carried.length > 1 ? 'vieram de ontem: saem' : 'veio de ontem: sai'} do plano e ${h.carried.length > 1 ? 'ficam' : 'fica'} em «Ficou de fora», de onde ${h.carried.length > 1 ? 'podem' : 'pode'} voltar.`} onClick={() => act(t => h.carried.reduce((x, v) => removeStop(x, v.stop.k), t), 'O dia de hoje voltou a ser como estava. O que veio de ontem está em «Ficou de fora».')} />}
      {items.map(({ v, fix, why }) => {
        const name = short(v.place.nome), acts = fix?.actions.filter(a => !/^Tirar /.test(a.label)) ?? []
        return (
          <div key={v.stop.k} className="hj-fix">
            <p className="hj-why"><strong>{name}</strong>{why}</p>
            <p className="hj-label">O guia propõe</p>
            {acts.map((a, i) => <Opt key={a.label} strong={i === 0 && !h.carried.length} tag={i === 0 && !h.carried.length ? 'Recomendado' : undefined} title={a.label} text="Os horários do dia são refeitos." onClick={() => act(() => a.trip, a.done)} />)}
            {v.place.modo === 'ambos' && !v.fora && <Opt strong={!acts.length} tag={!acts.length ? 'Recomendado' : undefined} title="Ver só por fora, hoje" text="Só a fachada, sem ingresso. Em «Editar o dia» dá para voltar a entrar." onClick={() => act(t => patchStop(t, v.stop.k, { fora: true }), `${name}: hoje, só por fora. Horários refeitos.`)} />}
            <Opt title="Deixar fora desta viagem" text="Sai do plano e fica em «Ficou de fora», de onde pode voltar." onClick={() => act(t => removeStop(t, v.stop.k), `${name} saiu desta viagem. Está em «Ficou de fora», em Editar.`)} />
          </div>
        )
      })}
      <p className="actions"><Link className="chip" to={editTo} state={{ dia: h.day }}><Icon name="edit" />Eu mesmo arrumo</Link></p>
    </section>
  )
}

/** O resumo de um dia. Com `into`, é o de ontem, visto hoje: o que voltar, volta para o dia `into`. */
function Resumo({ trip, h, go, act, into }: { trip: Trip; h: Hoje; go: (v: Ver) => void; act: Act; into?: number }) {
  const past = into !== undefined, target = into ?? h.day
  const done = h.visits.filter(v => v.status === 'feito'), skipped = h.visits.filter(v => v.status === 'pulado')
  const all = safe(() => putOff(trip, h.day), []), off = all.filter(o => o.k && o.to !== undefined && o.to !== h.day)
  const out = trip.out.filter(o => !trip.days.some(d => d.stops.some(s => s.p === o.p))), hoje = isoDate(new Date())
  const nextDay = h.day + 1 < trip.days.length ? safe(() => plan(trip).days[h.day + 1], null) : null
  const nv = nextDay?.rows.filter((r): r is VisitRow => r.type === 'visit') ?? []
  const Row = ({ k, children }: { k: string; children: ReactNode }) => <li><b>{k}</b><span>{children}</span></li>
  return (
    <section className="hj" aria-labelledby="hj-resumo">
      {past ? <Back go={go} /> : <HojeTabs ver="resumo" go={go} />}
      <h2 id="hj-resumo" tabIndex={-1}>{past ? `Ontem, dia ${h.day + 1}` : h.left.length ? `Dia ${h.day + 1}, até agora` : `Dia ${h.day + 1}, encerrado`}</h2>
      <p className="hj-sub">{h.d.label.replace(/^./, c => c.toUpperCase())}</p>
      <ul className="hj-names">
        {done.map(v => <Row key={v.stop.k} k="✓ Visitei">{short(v.place.nome)}</Row>)}
        {skipped.map(v => <Row key={v.stop.k} k="Pulei">{short(v.place.nome)} <button type="button" className="hj-link" onClick={() => act(t => mark(t, v.stop.k, null), `${short(v.place.nome)} voltou para as paradas que faltam.`)}>desmarcar</button></Row>)}
        {h.left.map(v => <Row key={v.stop.k} k={past ? 'Não visitei' : 'Falta'}>{short(v.place.nome)}{past && <> <button type="button" className="hj-link" onClick={() => act(t => moveToDay(t, v.stop.k, target), `${short(v.place.nome)} veio para hoje.`)}>trazer para hoje</button></>}</Row>)}
        {off.map(o => <Row key={o.k} k={past && o.to === target ? 'Hoje' : `Dia ${o.to! + 1}`}>{short(placeName(o.p))}{past && o.to === target ? ' · veio de ontem' : <> <button type="button" className="hj-link" onClick={() => act(t => moveToDay(t, o.k!, target), `${short(placeName(o.p))} ${past ? 'veio' : 'voltou'} para hoje.`)}>{past ? 'trazer para hoje' : 'trazer de volta para hoje'}</button></>}</Row>)}
        {out.map(o => <Row key={o.p} k="Ficou de fora">{short(placeName(o.p))} <button type="button" className="hj-link" onClick={() => act(t => restore(t, o.p, target, hoje), `${short(placeName(o.p))} voltou para hoje.`)}>pôr de volta em hoje</button></Row>)}
      </ul>
      {!done.length && !skipped.length && !h.left.length && !off.length && !out.length && <p className="hj-sub">Hoje não havia paradas marcadas.</p>}
      {!past && nextDay && (
        <>
          <p className="hj-label">Amanhã · dia {h.day + 2} de {trip.days.length}</p>
          <div className="hj-card">
            <h3>{nv.length ? nv.length > 2 ? `${nv.slice(0, 2).map(v => short(v.place.nome)).join(', ')} e mais ${nv.length - 2}` : list(nv.map(v => short(v.place.nome))) : 'Dia livre'}</h3>
            <p className="hj-sub">{nv.length ? `${plural(nv.length, 'parada', 'paradas')}, das ${nextDay.start} às ${nextDay.end}` : 'Sem paradas marcadas.'}{nextDay.warns.some(w => w.nofit) ? ' · há parada que não cabe: de manhã o guia propõe o que fazer.' : ''}</p>
            <p className="actions"><Link className="btn btn-quiet hj-sm" to={tripUrl(trip.id)} state={{ ver: 'dia', dia: h.day + 1 }}>Ver o dia {h.day + 2}</Link></p>
          </div>
        </>
      )}
      <p className="hj-saved">✓ Tudo salvo neste aparelho</p>
      <p className="actions">{past ? <button type="button" className="btn" onClick={() => go('agora')}>Ir para hoje</button> : h.left.length > 0 && <button type="button" className="btn" onClick={() => go('agora')}>Continuar o dia</button>}<Link className="chip" to="/minha-viagem">Minha viagem</Link></p>
    </section>
  )
}
