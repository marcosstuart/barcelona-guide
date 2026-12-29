/** A viagem para usar no caminho: só leitura, dia a dia. A única coisa que se altera aqui é “Já vi”. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { AgendaOfDay } from '../../components/AgendaKept'
import { DayRoute } from '../../components/GoogleMaps'
import { googleMaps } from '../../components/MapBlock'
import { Notice } from '../../components/Notice'
import { PageHeader } from '../../components/PageHeader'
import { Block8, Icon, Picture } from '../../components/ui'
import { museumPhoto } from '../../data/museums'
import { glue, heroOf, setSeen, useSaved, useTitle } from '../../lib'
import ExportActions from '../ExportActions'
import { costText, dayAdvice, lastDate, modeSummary, orderNotes, outdated, plan, usedMode } from '../engine'
import { mapDay } from '../export'
import { saveTrip, tripUrl } from '../store'
import type { Plan, PlanDay, Trip } from '../types'
import { seenId, todayFor } from '../use'
import { tripSource } from '../run-source'
import { StartButton } from '../../run'
import PrintView from './PrintView'
import StoreNotice from './StoreNotice'
import TripMap, { dayColours } from './TripMap'
import { CostBox, Moves, countStops, dateRange, dur, howName, inText, legExtra, placeName, shortDate, visitsOf, type LegRow, type VisitRow } from './common'
import { safe, sessionKey, useNow, useOnline, useShare } from './hooks'
import { HojeTabs, HojeView, hojeOf, useActions, useLive, type Ver } from './Hoje'

/** Viagens abertas desde que a página carregou: ao voltar de uma ficha, fica o dia em que se estava; ao abrir ou recarregar, é o de hoje. */
const opened = new Set<string>()
const domId = (k: string) => `mvu-${k}`

/** Abas dos dias, iguais nos dois modos. -1 é a visão geral. */
export function DayTabs({ trip, days, day, goDay }: { trip: Trip; days: PlanDay[]; day: number; goDay: (i: number) => void }) {
  const tabs = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = tabs.current
    const on = box?.querySelector<HTMLElement>('[aria-current]')
    // Só centraliza se o dia não couber inteiro a partir do começo, para não cortar “Visão geral” à toa.
    if (box && on) box.scrollLeft = on.offsetLeft + on.offsetWidth <= box.clientWidth ? 0 : on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2
  }, [day, trip.days])
  return (
    <nav className="mv-tabs" aria-label="Dias da viagem" ref={tabs}>
      <button type="button" aria-current={day === -1 ? 'true' : undefined} onClick={() => goDay(-1)}>Visão geral</button>
      {days.map(d => (
        <button key={d.i} type="button" aria-current={day === d.i ? 'true' : undefined} onClick={() => goDay(d.i)}>
          Dia {d.i + 1} · {shortDate(d.date)}
          {trip.days[d.i]?.lock && <><Icon name="lock" /><span className="sr">bloqueado</span></>}
        </button>
      ))}
    </nav>
  )
}

export const Overview = ({ days, goDay, warns = true }: { days: PlanDay[]; goDay: (i: number) => void; /** Diz quantos avisos há em cada dia */ warns?: boolean }) => (
  <ol className="mv-overview">
    {days.map(d => {
      const v = visitsOf(d)
      return (
        <li key={d.i}>
          <button type="button" onClick={() => goDay(d.i)}>
            <span className="mv-dot" style={{ background: dayColours[d.i % dayColours.length] }}>{d.i + 1}</span>
            <span>
              <strong>{d.label}</strong>
              <small>{v.length ? `${d.start}–${d.end} · ${v.length} ${v.length === 1 ? 'parada' : 'paradas'}` : 'Sem paradas'}{warns && ` · ${d.warns.length} ${d.warns.length === 1 ? 'aviso' : 'avisos'}`}</small>
              {v.length > 0 && <small>{v.map(x => x.place.nome + (x.fora ? ' (só por fora)' : '')).join(', ')}</small>}
              {v.length > 0 && <small className="mv-day-cost">Ingressos: {costText(d.cost)}</small>}
            </span>
          </button>
        </li>
      )
    })}
  </ol>
)

const Leg = ({ row }: { row: LegRow }) => {
  // no transporte público o texto do trecho já diz o meio e o tempo
  const more = legExtra(row), alone = row.how === 'transporte' && /\bmin\b/.test(more)
  return (
    <li className="mvu-leg">
      <Icon name="arrow" />
      <p>{row.how === 'desconhecido' ? 'Trecho sem ligação conhecida: confira antes de sair' : alone ? glue(more) : `${howName[row.how]}, ${row.state === 'estimado' ? 'cerca de ' : ''}${dur(row.min)}`}{more && !alone && <small>{glue(more)}</small>}</p>
    </li>
  )
}

function Stop({ row, n, day, now, edit }: { row: VisitRow; n: number; day: PlanDay; now?: 'Agora' | 'A seguir'; edit: ReactNode }) {
  const { stop, place, fora } = row, id = seenId(place.id), seen = useSaved().seen.includes(id)
  const photo = place.museu ? museumPhoto(place.museu) : place.foto ? heroOf(place.foto) : undefined
  // o que não cabe vem primeiro; dos outros, só o que pede atenção e não está já dito na linha da reserva
  const mine = day.warns.filter(w => (w.stop ?? w.para) === stop.k && w.level === 'atencao'), nofit = mine.filter(w => w.nofit), rest = mine.filter(w => !w.nofit && w.kind !== 'reserva')
  const skipped = row.status === 'pulado'
  return (
    <li id={domId(stop.k)} tabIndex={-1} className={`mvu-stop${now ? ' mvu-now' : ''}`}>
      {photo && !skipped && <Link to={place.url} className="mvu-photo" tabIndex={-1} aria-hidden="true"><Picture photo={photo} sizes="(max-width: 700px) 100vw, 600px" /></Link>}
      <div className="mvu-body">
        {now && <p className="mvu-when">{now}</p>}
        <h3><Block8>{n}</Block8><Link to={place.url}>{place.nome}</Link></h3>
        {skipped ? <p className="mv-sub">Você pulou esta parada.</p> : (
          <>
            <p className="mvu-time"><strong>{row.start}</strong> · {fora ? 'só por fora, ' : ''}{dur(row.min)}{row.fixed && ' · hora marcada'}</p>
            {!fora && <p className="mv-sub">{row.open.text}</p>}
            {!fora && row.booking && <p className="mv-sub">{row.booking}</p>}
            {nofit.slice(0, 1).map(w => <p key={w.text} className="mv-nofit">{w.nofit} {edit}</p>)}
            {rest.map(w => <p key={w.text} className="mv-nofit">{w.text}</p>)}
          </>
        )}
        <div className="mvu-acts">
          <button type="button" className="btn btn-quiet" aria-pressed={seen} aria-label={`Já vi: ${place.nome}`} onClick={() => setSeen([id], !seen)}><Icon name="check" />Já vi</button>
          <a className="btn btn-quiet" href={googleMaps(place)} target="_blank" rel="noopener noreferrer"><Icon name="out" />Abrir no Google Maps<span className="sr">: {place.nome}, abre em nova aba</span></a>
        </div>
      </div>
    </li>
  )
}

export default function UseView({ trip }: { trip: Trip }) {
  useTitle(trip.name)
  // o que a navegação trouxe só vale na chegada, não ao recarregar nem ao voltar
  const fresh = useNavigationType() !== 'POP', { state } = useLocation(), navigate = useNavigate()
  const now = useNow(), online = useOnline(), { seen } = useSaved()
  const p = useMemo<Plan | null>(() => safe(() => plan(trip), null), [trip])
  const td = useMemo(() => safe(() => todayFor(trip, seen, now), null), [trip, seen, now])
  const [picked, setPicked] = useState<number>(() => {
    if (fresh && typeof state?.dia === 'number') return state.dia
    const saved = safe(() => sessionStorage.getItem(sessionKey(trip.id)), null)
    return td && !opened.has(trip.id) ? td.day : saved === null ? td?.day ?? 0 : Number(saved)
  })
  useEffect(() => { opened.add(trip.id) }, [trip.id])
  const day = picked < 0 ? -1 : Math.min(picked, trip.days.length - 1)
  const goDay = (i: number) => { setPicked(i); safe(() => sessionStorage.setItem(sessionKey(trip.id), String(i)), undefined) }
  const [text, say] = useState('')
  // Em viagem hoje, a página abre em «Agora»: a parada em que se está e o que fazer a seguir. «O dia» é a lista completa.
  const live = useLive()
  const h = useMemo(() => safe(() => hojeOf(trip, seen, now), null), [trip, seen, now, live])
  const [ver, setVer] = useState<Ver>(() => (fresh && typeof state?.ver === 'string' ? state.ver : fresh && typeof state?.dia === 'number' ? 'dia' : 'agora'))
  const view: Ver = h ? ver : 'dia'
  const go = (v: Ver) => { setVer(v); if (v === 'dia' && h) goDay(h.day); scrollTo(0, 0) }
  const { act, bar } = useActions(trip)
  const [hello, setHello] = useState(fresh)
  const { link, share } = useShare(() => trip, say, say)
  useEffect(() => {
    if (!text) return
    const timer = setTimeout(() => say(''), Math.max(6000, text.length * 70))
    return () => clearTimeout(timer)
  }, [text])

  const editTo = `${tripUrl(trip.id)}&editar=1`, editState = { dia: day }
  const edit = <Link to={editTo} state={editState}>Editar viagem</Link>
  if (!p) return <PageHeader title={trip.name} backTo="/minha-viagem"><p>Não conseguimos calcular os horários desta viagem agora. Ela continua salva; recarregue a página.</p></PageHeader>

  const end = safe(() => lastDate(trip), p.days.at(-1)?.date ?? trip.date), stops = countStops(trip)
  const summary = `${trip.days.length} ${trip.days.length === 1 ? 'dia' : 'dias'}, ${stops} ${stops === 1 ? 'parada' : 'paradas'}, ${modeSummary(trip)}`
  const d = day >= 0 ? p.days[day] : undefined
  // o lugar que acabou de entrar pode sair com um toque, enquanto nada mais mudou na viagem
  const before: Trip | undefined = state?.antes?.id === trip.id && state.edited === trip.edited ? state.antes : undefined
  const undo = () => { if (before) { saveTrip(before); navigate(tripUrl(trip.id), { replace: true, state: { dia: day, aviso: 'Desfeito: a viagem voltou a ser como era.' } }) } }
  const next = td?.day === day ? td.next : undefined
  const general = d ? d.warns.filter(w => w.level === 'atencao' && !visitsOf(d).some(v => v.stop.k === (w.stop ?? w.para))) : p.warns.filter(w => w.level === 'atencao')
  const notes = d ? d.warns.filter(w => w.level !== 'atencao' && w.kind !== 'reserva') : p.warns.filter(w => w.level !== 'atencao')
  const advice = d && dayAdvice(trip, d.i), moved = d ? orderNotes(trip).filter(x => x.day === d.i || x.from === d.i) : []
  let n = 0
  return (
    <div className="mv mvu">
      <div className="mv-screen">
        <PageHeader title={trip.name} crumbs={[{ to: '/minha-viagem', label: 'Minha viagem' }]} backTo="/minha-viagem" sub={<>{dateRange(trip.date, end)} · {summary}</>}>
          <p className="actions"><StartButton source={tripSource(trip)} /></p>
        </PageHeader>
        <div className="wrap">
          <StoreNotice />
          {hello && (state?.nova || state?.aviso) && (
            <div role="status"><Notice title={state.nova ? 'Sua viagem está pronta.' : 'Pronto.'}>{state.aviso} {state.nova && <>Quer ajustar? {edit}. </>}
              <span className="actions">{before && <button type="button" className="btn btn-quiet" onClick={undo}><Icon name="undo" />Desfazer</button>}<button type="button" className="btn btn-quiet" onClick={() => setHello(false)}>Fechar</button></span></Notice></div>
          )}
          {view === 'dia' && !trip.semrev && outdated(trip) && <Notice title="Este roteiro foi corrigido.">Há uma versão com os tempos de visita revistos. Para atualizar, toque em <Link to={`${tripUrl(trip.id)}&editar=tudo`} state={editState}>Atualizar o roteiro</Link>.</Notice>}
          {!online && <Notice kind="atencao" title="Sem internet.">A programação e as suas marcas continuam funcionando nesta página aberta. Fotos, mapa e fichas que ainda não abriu precisam de rede; não recarregue a página.</Notice>}
          {bar}
          {h && view !== 'dia' && <HojeView trip={trip} h={h} ver={view} go={go} act={act} editTo={editTo} />}
          {h && view === 'agora' && <AgendaOfDay date={h.d.date} />}
          {view === 'dia' && <>
          {h && <HojeTabs ver="dia" go={go} />}
          <div className="mv-head">
            <ExportActions trip={trip} plan={p} readOnly={false} say={say} share={share}>
              <Link className="btn btn-quiet" to={editTo} state={editState}><Icon name="edit" />Editar viagem</Link>
            </ExportActions>
            {link && <label className="mv-field mv-linkbox"><span>Link da viagem</span><input readOnly value={link} onFocus={e => e.target.select()} /></label>}
          </div>
          <div className="mv-toast" aria-live="polite">{text && <p><span>{text}</span><button type="button" className="mv-ico" aria-label="Fechar aviso" onClick={() => say('')}><Icon name="close" /></button></p>}</div>

          <DayTabs trip={trip} days={p.days} day={day} goDay={goDay} />
          <div className="mv-grid">
            <div className="mv-main">
              {d ? (
                <section key={day} className="mv-day" aria-labelledby="mvu-title">
                  <header className="mv-day-head">
                    <h2 id="mvu-title" tabIndex={-1}>{d.label}</h2>
                    <p className="mv-sub">{td?.day === day ? 'Hoje, dia' : 'Dia'} {day + 1} de {trip.days.length}. Saída de {d.de ? d.de.nome : inText(d.from)}. {day === trip.days.length - 1 ? 'Termina em' : 'Dorme em'} {inText(d.to)}.{d.ate && ` Chegada do dia em ${d.ate.nome}.`}{d.mode !== trip.mode && ` Neste dia, ${d.mode === 'carro' ? 'de carro' : 'de transporte público'}.`}</p>
                    <DayRoute day={mapDay(trip, d)} of={`dia ${day + 1}`} label="Abrir este dia no Google Maps" fold />
                    {td?.day === day && !next && visitsOf(d).length > 0 && <Notice>Não falta nenhuma parada por hoje.</Notice>}
                    {advice && <Notice kind="dica" title="Conselho do roteiro">{advice}</Notice>}
                    {moved.length > 0 && <div className="mv-moved"><Notice kind="dica" title={moved.every(x => x.day === d.i && x.from === d.i) ? 'A ordem deste dia mudou.' : 'Há paradas que mudaram de dia.'}><Moves list={moved} /> <span className="mv-moved-back">Para voltar à sua ordem, toque em <Link to={`${tripUrl(trip.id)}&editar=tudo`} state={editState}>Todos os ajustes</Link>.</span></Notice></div>}
                    {general.map(w => <Notice key={w.text} kind="atencao">{w.text}</Notice>)}
                  </header>
                  {!d.rows.length && <Notice title="Este dia ainda está vazio.">Para pôr lugares, toque em {edit}.</Notice>}
                  <ol className="mvu-list">
                    {d.rows.map((r, x) => r.type === 'leg' ? <Leg key={`l${x}`} row={r} />
                      : r.type === 'visit' ? <Stop key={r.stop.k} row={r} n={++n} day={d} edit={edit} now={next?.stop.k === r.stop.k ? (td!.now ? 'Agora' : 'A seguir') : undefined} />
                      : <li key={`x${x}`} className="mvu-leg"><p>{r.type === 'act' ? <><strong>{r.start}</strong> · {r.text}</> : <><strong>{r.start}</strong> · {r.type === 'lunch' ? 'Almoço' : 'Tempo livre'}, {dur(r.min)}{r.text && r.text !== 'Tempo livre' && <small>{r.text}</small>}</>}</p></li>)}
                  </ol>
                  <AgendaOfDay date={d.date} />
                  <CostBox label="Ingressos do dia" cost={d.cost} days={[d]} people={trip.people} kids={trip.kids} />
                </section>
              ) : (
                <section aria-label="Visão geral">
                  {general.map(w => <Notice key={w.text} kind="atencao">{w.text}</Notice>)}
                  <Overview days={p.days} goDay={goDay} warns={false} />
                  <CostBox label="Ingressos da viagem" cost={p.cost} days={p.days} mode={usedMode(trip)} people={trip.people} kids={trip.kids} />
                  {trip.out.length > 0 && <><h3>Ficou de fora</h3><ul>{trip.out.map(o => <li key={o.p}><strong>{placeName(o.p)}</strong>: {o.why}</li>)}</ul><p>Para repor, toque em {edit}.</p></>}
                </section>
              )}
              {notes.length > 0 && <details className="mv-more"><summary>Outras notas {d ? 'do dia' : 'da viagem'}</summary><ul>{notes.map(w => <li key={w.text}>{w.text}</li>)}</ul></details>}
            </div>
            <aside className="mv-side">
              <TripMap days={p.days} day={d} selected={null} onSelect={k => {
                if (!d) { const i = trip.days.findIndex(x => x.stops.some(s => s.k === k)); if (i >= 0) goDay(i); return }
                const el = document.getElementById(domId(k))
                el?.scrollIntoView({ block: 'start' })
                el?.focus({ preventScroll: true })
              }} />
            </aside>
          </div>
          </>}
        </div>
      </div>
      <PrintView trip={trip} plan={p} summary={summary} end={end} />
    </div>
  )
}
