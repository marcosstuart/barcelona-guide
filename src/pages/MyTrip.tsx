import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Icon } from '../components/ui'
import { glue, useTitle } from '../lib'
import { costText, dayChanges, downgrade, fewerDays, forget, isoDate, lastDate, mark, modeSummary, orderMode, organise, outdated, patchTrip, plan, progress, putOff, restore, today, upgrade, usedMode } from '../planner/engine'
import { compareTrips, markText } from '../planner/compare'
import { decodeTrip, saveTrip, tripUrl, useTrip } from '../planner/store'
import type { Plan, Trip } from '../planner/types'
import { AgendaOfDay } from '../components/AgendaKept'
import DayView, { PutOff, postponeStop, stopDomId } from '../planner/ui/DayView'
import ExportActions from '../planner/ExportActions'
import StoreNotice from '../planner/ui/StoreNotice'
import PrintView from '../planner/ui/PrintView'
import Settings from '../planner/ui/Settings'
import TripMap from '../planner/ui/TripMap'
import EditSimple from '../planner/ui/EditSimple'
import UseView, { DayTabs, Overview } from '../planner/ui/UseView'
import { safe, sessionKey, useNow, useOnline, useShare } from '../planner/ui/hooks'
import { CostBox, Legend, Warns, countStops, dateRange, dur, longDate, placeName, shortDate, visitsOf, type Apply } from '../planner/ui/common'
import '../planner/trip.css'
import '../planner/mode.css'

const crumbs = [{ to: '/minha-viagem', label: 'Minha viagem' }]

function Problem({ title, children }: { title: string; children: ReactNode }) {
  useTitle(title)
  return (
    <PageHeader title={title} crumbs={crumbs} backTo="/minha-viagem">
      <p className="lead">{children}</p>
      <p className="actions"><Link className="btn" to="/minha-viagem">Ir para Minha viagem</Link></p>
    </PageHeader>
  )
}

class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() {
    return this.state.bad
      ? <Problem title="Algo deu errado">Não conseguimos mostrar esta viagem. Recarregue a página; a viagem continua salva neste aparelho.</Problem>
      : this.props.children
  }
}

export default function MyTrip() {
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const code = hash.startsWith('#d=') ? hash.slice(3) : null
  const id = params.get('id')
  const stored = useTrip(code === null ? id : null)
  const shared = useMemo(() => (code === null ? null : decodeTrip(code)), [code])
  const trip = code === null ? stored : shared
  if (!trip) {
    return code === null
      ? <Problem title="Viagem não encontrada">Ela não está salva neste aparelho. Peça o link de compartilhamento a quem a criou ou escolha outra viagem.</Problem>
      : <Problem title="Link inválido">Este link de viagem está incompleto ou foi alterado. Peça um link novo.</Problem>
  }
  // A viagem salva abre para usar; editar é um passo à parte, primeiro no simples (editar=1) e, para os ajustes finos, no editor completo (editar=tudo). A que chega por link continua só para leitura.
  return <Guard key={trip.id}>{code === null && !params.has('editar') ? <UseView trip={trip} /> : code === null && params.get('editar') !== 'tudo' ? <EditSimple trip={trip} /> : <Editor trip={trip} readOnly={code !== null} />}</Guard>
}

const paceName = { rapido: 'ritmo rápido', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo' }
function Editor({ trip, readOnly }: { trip: Trip; readOnly: boolean }) {
  useTitle(trip.name)
  const navigate = useNavigate()
  const { state } = useLocation()
  const now = useNow(), online = useOnline(), hoje = isoDate(now)
  const p = useMemo<Plan | null>(() => safe(() => plan(trip), null), [trip])
  const td = useMemo(() => safe(() => today(trip, now), null), [trip, now])
  const [picked, setPicked] = useState<number>(() => {
    if (typeof state?.dia === 'number') return state.dia
    const saved = safe(() => sessionStorage.getItem(sessionKey(trip.id)), null)
    return td ? td.day : saved === null || readOnly ? 0 : Number(saved)
  })
  /* -1 é a visão geral */
  const day = picked < 0 ? -1 : Math.min(picked, trip.days.length - 1)
  const [selected, setSelected] = useState<string | null>(null)
  const [settings, setSettings] = useState(false)
  const [status, setText] = useState('')
  const [undoable, setUndoable] = useState(false)
  const setStatus = (text: string, undo = false) => { setText(text); setUndoable(undo) }
  const say = (text: string) => setStatus(text)
  const [error, setError] = useState('')
  const [history, setHistory] = useState<Trip[]>([])
  /** O que o último “Reorganizar” mudou de dia; e o ajuste que pede para reorganizar */
  const [changes, setChanges] = useState<ReturnType<typeof dayChanges> | null>(null)
  const [stale, setStale] = useState('')
  /** “Comparar com a versão anterior”: a viagem de antes da última alteração (a que o “Desfazer” repõe) ao lado da de agora */
  const [comparing, setComparing] = useState(false)
  const versus = useMemo(() => { const before = history.at(-1); return before ? safe(() => compareTrips(before, trip), null) : null }, [history, trip])
  const canCompare = !!versus?.some(d => d.changed)
  const compare = () => { setComparing(true); setTimeout(() => { const el = document.getElementById('mv-compare'); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' }) }, 50) }
  const current = useRef(trip)
  current.current = trip
  const focusId = useRef<string | null>(null)

  const goDay = (i: number) => {
    setPicked(i)
    setSelected(null)
    safe(() => sessionStorage.setItem(sessionKey(trip.id), String(i)), undefined)
  }

  const apply: Apply = (fn, msg) => {
    const before = current.current
    try {
      const next = fn(before)
      // nada mudou: não grava nem gasta um “Desfazer”
      if (next === before) { setError(''); setStatus(typeof msg === 'function' ? msg() : msg ?? ''); return true }
      current.current = saveTrip(next)
      setChanges(null)
      setHistory(h => [...h.slice(-19), before])
      setError('')
      // um ajuste pode fazer o conflito desaparecer, ou pedir outra mudança: diz o que aconteceu com a ordem
      const seq = (t: Trip) => t.days.flatMap(d => d.stops.map(s => s.k)).join(), again = typeof msg === 'string' && before.minha && next.ordem === before.ordem && seq(next) !== seq(before) && !next.days.some((d, i) => d.fixa && !before.days[i]?.fixa)
      setStatus(typeof msg === 'function' ? msg() : (msg ?? '') + (again ? (next.minha ? ' A ordem foi ajustada de novo: o motivo está no alto do dia.' : seq(next) === before.minha!.flat().join() ? ' A ordem voltou a ser a sua: o conflito que pedia a mudança já não existe.' : '') : ''), true)
      return true
    } catch (e) {
      console.warn(e)
      setError('Não foi possível fazer essa alteração. A viagem continua como estava.')
      return false
    }
  }
  const undo = () => {
    const before = history.at(-1)
    if (!before) return
    current.current = saveTrip(before)
    setChanges(null)
    setStale('')
    setHistory(history.slice(0, -1))
    setError('')
    setStatus('Última alteração desfeita.')
  }

  useEffect(() => {
    const id = focusId.current
    if (!id) return
    focusId.current = null
    let el = document.getElementById(id) as HTMLButtonElement | null
    if (el?.disabled) el = document.getElementById(id.startsWith('mv-up-') ? id.replace('mv-up-', 'mv-down-') : id.replace('mv-down-', 'mv-up-')) as HTMLButtonElement | null
    if (!el) return
    // o foco vai para lá; a tela só anda se o elemento estiver fora dela, e nunca salta para o topo por causa de um dia que continua aberto
    el.focus({ preventScroll: true })
    const r = el.getBoundingClientRect()
    if (r.bottom < 80 || r.top > window.innerHeight - 80) el.scrollIntoView({ block: id === 'mv-day-title' ? 'start' : 'nearest' })
  }, [trip])

  // O aviso some sozinho; parado sobre ele, ou com o foco nele, espera. “Desfazer” continua no topo da página.
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (!status || hold) return
    const timer = setTimeout(() => setText(''), Math.max(6000, status.length * 70))
    return () => clearTimeout(timer)
  }, [status, hold])

  // Sobram dias? A conta refaz a viagem várias vezes: espera a página assentar.
  const [fewer, setFewer] = useState<Trip | null>(null)
  useEffect(() => {
    setFewer(null)
    if (readOnly || hoje >= trip.date) return
    const timer = setTimeout(() => setFewer(safe(() => fewerDays(trip), null)), 400)
    return () => clearTimeout(timer)
  }, [trip, readOnly, hoje])

  const reorganise = () => {
    const before = current.current
    let same = false, ch: ReturnType<typeof dayChanges> | null = null
    if (!apply(t => { const r = organise(t, undefined, hoje); same = r === t; ch = same ? null : dayChanges(t, r); return r }, () => {
      if (same) return before.minha ? 'Nada mudou: com os ajustes de agora, a ordem já é a menor mudança que resolve. O motivo está no alto do dia.' : `Nada mudou: o guia não encontrou uma distribuição melhor do que esta, mantendo ${orderMode(before) === 'minha' ? 'a sua ordem, ' : ''}as bases e o que você bloqueou ou marcou. Se uma parada não cabe, o aviso e as saídas estão na linha dela.`
      return `${ch!.back ? 'A viagem voltou à sua ordem.' : ch!.moved.length ? 'Mudei paradas de dia.' : ch!.order.length ? 'Mudei a ordem de paradas.' : 'Refiz a distribuição da viagem.'} O que mudou e por quê está no alto da página.`
    })) return
    setStale('')
    if (same) return
    setChanges(ch)
    setTimeout(() => { const el = document.getElementById('mv-changes'); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center' }) }, 50)
  }
  const toNew = () => {
    if (apply(t => upgrade(t, hoje), 'Viagem atualizada. A versão anterior está guardada em Ajustes, se quiser voltar.')) goDay(td ? td.day : 0)
  }

  const { link, share } = useShare(() => current.current, say, setError)
  const finish = () => { navigate(tripUrl(trip.id), { replace: true, state: { dia: day } }); scrollTo(0, 0) }
  const keep = () => {
    try {
      const saved = saveTrip(trip)
      navigate(tripUrl(saved.id), { replace: true })
    } catch { setError('Não foi possível salvar a viagem.') }
  }
  const show = (k: string) => {
    setSelected(k)
    const el = document.getElementById(stopDomId(k))
    el?.scrollIntoView({ block: 'center' })
    el?.focus({ preventScroll: true })
  }

  if (!p) return <Problem title={trip.name}>Não conseguimos calcular os horários desta viagem agora. Ela continua salva; recarregue a página.</Problem>

  const end = safe(() => lastDate(trip), p.days.at(-1)?.date ?? trip.date)
  const stops = countStops(trip)
  const nDays = `${trip.days.length} ${trip.days.length === 1 ? 'dia' : 'dias'}`
  const summary = `${nDays}, ${stops} ${stops === 1 ? 'parada' : 'paradas'}, ${modeSummary(trip)}, ${paceName[trip.pace]}`
  const planDay = day >= 0 ? p.days[day] : undefined
  const done = progress(trip)
  const next = td?.next, nextKey = next?.stop.k
  const started = hoje >= trip.date
  const over = hoje > end
  const back = (id: string, to?: number) => {
    let at = -1
    const name = placeName(id)
    if (apply(t => { const r = restore(t, id, to, hoje); at = r.days.findIndex(d => d.stops.some(s => s.p === id)); return r }, () => (at >= 0 ? `${name} voltou, no dia ${at + 1}.` : `${name} não coube em nenhum dia sem problema. Escolha um dia ao lado para pôr mesmo assim.`)) && at >= 0) focusId.current = 'mv-day-title'
  }

  return (
    <div className="mv mve">
      <div className="mv-screen">
        <PageHeader title={readOnly ? trip.name : <Name trip={trip} apply={apply} />} crumbs={crumbs} backTo="/minha-viagem"
          sub={glue(`${dateRange(trip.date, end)} · ${summary}`)}>
          {readOnly && <Notice title="Viagem compartilhada.">Salve para poder editar. <span className="actions"><button type="button" className="btn" onClick={keep}>Salvar nas minhas viagens</button></span></Notice>}
          {!readOnly && <p className="mv-editing"><button type="button" className="btn" onClick={finish}><Icon name="check" />Concluir</button> <span>Você está editando. Cada mudança é salva na hora.</span></p>}
        </PageHeader>
        <div className="wrap">
        <StoreNotice />
        {!online && <Notice kind="atencao" title="Sem internet.">A programação, os avisos e as suas marcas continuam funcionando e salvos nesta página aberta. O mapa e as fichas que ainda não abriu precisam de rede; não recarregue a página.</Notice>}
        {td && (
          <section className="mv-today" aria-label="Hoje">
            <h2>Hoje · dia {td.day + 1}</h2>
            {td.warns.length > 0 && <ul className="mv-today-warns">{td.warns.map(w => <li key={w.text}>{w.text}</li>)}</ul>}
            {td.missed.length > 0 && <p>Já passou da hora prevista, sem marca: {td.missed.map(v => v.place.nome).join(', ')}. Marque como visitado, pule ou passe para outro dia.</p>}
            {td.next ? (
              <>
                <p className="mv-next"><span>{td.now ? 'Agora' : td.next.start}</span><strong>{td.next.place.nome}</strong></p>
                {td.now && <p>Visita prevista das {td.next.start} às {td.next.end}.</p>}
                {td.leg && !td.now && <p>{td.leg.text || `${td.leg.from} → ${td.leg.to}, ${dur(td.leg.min)}`}</p>}
                <p>{td.next.open.text}</p>
                <div className="mv-actions">
                  <button type="button" className="btn btn-light" onClick={() => { goDay(td.day); setTimeout(() => show(nextKey!), 0) }}>Ver a parada</button>
                  <Link className="btn btn-light" to={td.next.place.url}>Abrir a ficha</Link>
                  {!readOnly && (
                    <>
                      <button type="button" className="btn btn-light" onClick={() => apply(t => mark(t, nextKey!, 'feito'), `${next!.place.nome}: marcado como visitado.`)}>Já visitei</button>
                      <button type="button" className="btn btn-light" onClick={() => apply(t => mark(t, nextKey!, 'pulado'), `${next!.place.nome}: pulado.`)}>Pular</button>
                      {td.day < trip.days.length - 1 && <button type="button" className="btn btn-light" onClick={() => postponeStop(apply, nextKey!, next!.place.nome)}>Passar para outro dia</button>}
                    </>
                  )}
                </div>
              </>
            ) : <p>{trip.days[td.day]?.stops.length ? (td.missed.length ? 'A programação de hoje terminou.' : 'Não falta nenhuma parada por hoje.') : 'Sem paradas marcadas para hoje.'}</p>}
          </section>
        )}

        <div className="mv-head">
          {!readOnly && (started || done.feito + done.pulado > 0) && done.total > 0 && (
            <p className="mv-progress"><progress aria-label="Paradas feitas" max={done.total} value={done.feito} /> {done.feito} de {done.total} {done.total === 1 ? 'parada feita' : 'paradas feitas'}{done.pulado > 0 && `, ${done.pulado} ${done.pulado === 1 ? 'pulada' : 'puladas'}`}</p>
          )}
          <CostBox label="Ingressos da viagem" cost={p.cost} days={p.days} mode={usedMode(trip)} people={trip.people} kids={trip.kids} extra={!readOnly && (<>
            <label className="mv-field mv-people"><span>Adultos</span>
              <select value={trip.people ?? 1} onChange={e => { const people = Number(e.target.value); apply(t => patchTrip(t, { people }), `Conta de ingressos para ${people} ${people === 1 ? 'adulto' : 'adultos'}.`) }}>
                {Array.from({ length: Math.max(8, trip.people ?? 1) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
              {(trip.people ?? 1) > 1 && !p.cost.eur && <small>Nenhum ingresso com preço entra na conta: o total não muda com o número de adultos.</small>}
            </label>
            <label className="mv-field mv-people"><span>Crianças</span>
              <select value={trip.kids ?? 0} onChange={e => { const kids = Number(e.target.value); apply(t => patchTrip(t, { kids }), kids ? `${kids} ${kids === 1 ? 'criança' : 'crianças'} na viagem. O guia não tem preço de criança: o total continua a ser só dos adultos.` : 'Viagem sem crianças.') }}>
                {Array.from({ length: Math.max(9, (trip.kids ?? 0) + 1) }, (_, i) => <option key={i} value={i}>{i}</option>)}
              </select>
              <small>O guia só tem preço de adulto. Nos ingressos pagos, o preço de criança não é informado e fica fora do total.</small>
            </label>
          </>)} />
          <ExportActions quiet={!readOnly} trip={trip} plan={p} readOnly={readOnly} say={say} share={share}>
            {!readOnly && (
              <>
                <button type="button" className="btn btn-quiet" aria-expanded={settings} aria-controls="mv-settings" onClick={() => setSettings(!settings)}><Icon name="sliders" />Ajustes</button>
                <button type="button" className="btn btn-quiet" disabled={over} onClick={reorganise} aria-describedby="mv-organise-help">Reorganizar tudo</button>
                <button type="button" className="btn btn-quiet" disabled={!history.length} onClick={undo}><Icon name="undo" />Desfazer</button>
                {canCompare && <button type="button" className="btn btn-quiet" aria-expanded={comparing} aria-controls="mv-compare" onClick={() => (comparing ? setComparing(false) : compare())}>Comparar com a versão anterior</button>}
              </>
            )}
          </ExportActions>
          {link && <label className="mv-field mv-linkbox"><span>Link da viagem</span><input readOnly value={link} onFocus={e => e.target.select()} /></label>}
          {!readOnly && <div id="mv-settings" hidden={!settings}><p className="fine" id="mv-organise-help">Reorganizar pode passar paradas de um dia para outro, para tudo caber, e diz depois o que mudou.{orderMode(trip) === 'minha' && ' A sequência é sempre a sua: só muda onde um dia acaba e o outro começa.'} Paradas e dias bloqueados, durações e horas marcadas ficam como estão, e o que já foi feito também. O que você muda de dia ou de ordem fica onde pôs.{(trip.src || trip.days.some(d => d.ms)) && ' As bases de dormida e a sequência do roteiro são mantidas.'}{started && !over && ' Os dias que já passaram não mudam.'}</p>{settings && <Settings trip={trip} apply={apply} onChange={setStale} />}
            {trip.antes && <div className="mv-version"><p>Esta viagem foi atualizada para a versão corrigida do roteiro. Se voltar à anterior, sai também o que você mudou depois.</p><button type="button" className="btn btn-quiet" onClick={() => apply(downgrade, 'A viagem voltou à versão anterior.')}><Icon name="undo" />Voltar à versão anterior</button></div>}
            {trip.semrev && outdated(trip) && <div className="mv-version"><p>Há uma versão corrigida deste roteiro, com os tempos de visita revistos.</p><button type="button" className="btn btn-quiet" onClick={toNew}>Atualizar para a versão corrigida do roteiro</button></div>}
          </div>}
          {!readOnly && stale && !over && (
            <div className="mv-stale" role="status">
              <Notice title={`Você mudou ${stale}.`}>Os horários já foram recalculados. Reorganizar reparte de novo as paradas com este ajuste. <span className="actions"><button type="button" className="btn" onClick={reorganise}>Reorganizar agora</button><button type="button" className="btn btn-quiet" onClick={() => setStale('')}>Deixar como está</button></span></Notice>
            </div>
          )}
          {!readOnly && !trip.semrev && !over && outdated(trip) && (
            <Notice title="Este roteiro foi corrigido.">Você copiou “Barcelona em três dias” antes da correção. A versão nova traz o tempo certo de cada visita e diz o que ver só por fora, para o dia caber. O que você mudou à mão fica como está, e dá para voltar atrás. <span className="actions"><button type="button" className="btn" onClick={toNew}>Atualizar para a versão corrigida do roteiro</button><button type="button" className="btn btn-quiet" onClick={() => apply(t => ({ ...t, semrev: true }), 'Tudo bem: a viagem fica como está. A atualização continua em Ajustes.')}>Agora não</button></span></Notice>
          )}
          {changes && (
            <section id="mv-changes" className="mv-changes" tabIndex={-1} aria-label="O que mudou">
              <p><strong>{changes.moved.length ? 'O que mudou de dia, e por quê' : 'O que mudou, e por quê'}</strong></p>
              <ul>
                {changes.moved.map(m => <li key={`${m.from}-${m.to}-${m.why}`}>Do dia {m.from + 1} para o dia {m.to + 1}: {m.p.map(placeName).join(', ')}, {m.why}.</li>)}
                {changes.back && <li>A ordem voltou a ser a sua: o motivo da mudança já não existe.</li>}
                {changes.order.map(o => <li key={o.txt}>Dia {o.day + 1}: {o.txt}</li>)}
                {changes.out.length > 0 && <li>Ficou de fora: {changes.out.map(placeName).join(', ')}. O motivo está no fim da página.</li>}
              </ul>
              <p className="actions"><button type="button" className="btn btn-quiet" onClick={undo}><Icon name="undo" />Desfazer</button>{canCompare && <button type="button" className="btn btn-quiet" onClick={compare}>Comparar com a versão anterior</button>}<button type="button" className="btn btn-quiet" onClick={() => setChanges(null)}>Fechar</button></p>
            </section>
          )}
          {comparing && canCompare && versus && (
            <section id="mv-compare" className="mv-compare" tabIndex={-1} aria-labelledby="mv-compare-title">
              <h2 id="mv-compare-title">Antes e agora</h2>
              <p className="fine">A viagem como estava antes da última alteração e como está agora. É só para ler: para voltar à versão anterior, use “Desfazer”.</p>
              {versus.map(d => (
                <div key={d.i} className="mv-compare-day">
                  <h3>Dia {d.i + 1}</h3>
                  {!d.changed ? <p className="fine">Sem mudança.</p> : (
                    <div className="mv-compare-cols">
                      {([['antes', 'Antes', d.before], ['agora', 'Agora', d.after]] as const).map(([side, title, list]) => (
                        <div key={side}>
                          <h4>{title}</h4>
                          {list.length ? <ol>{list.map(s => <li key={s.k} className={s.mark === 'igual' ? undefined : 'mv-compare-moved'}>{s.nome}{markText(s, side) && <small> ({markText(s, side)})</small>}</li>)}</ol> : <p className="fine">Sem paradas.</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <p className="actions"><button type="button" className="btn btn-quiet" onClick={undo}><Icon name="undo" />Desfazer</button><button type="button" className="btn btn-quiet" onClick={() => setComparing(false)}>Fechar a comparação</button></p>
            </section>
          )}
        </div>

        <div className="mv-toast" aria-live="polite" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
          {status && <p><span>{status}</span>{undoable && history.length > 0 && <button type="button" className="mv-toast-undo" onClick={() => { undo(); setHold(false) }}>Desfazer</button>}<button type="button" className="mv-ico" aria-label="Fechar aviso" onClick={() => { setStatus(''); setHold(false) }}><Icon name="close" /></button></p>}
        </div>
        <div role="alert">{error && <Notice kind="atencao">{error}</Notice>}</div>

        {fewer && (
          <Notice kind="dica" title={`Sobra tempo: estes lugares cabem em ${fewer.days.length} ${fewer.days.length === 1 ? 'dia' : 'dias'}.`}>
            A viagem tem {trip.days.length}, e alguns acabam cedo.{' '}
            <span className="actions">
              <button type="button" className="btn btn-quiet" onClick={() => { const to = fewer; if (apply(() => to, `A viagem agora tem ${to.days.length} ${to.days.length === 1 ? 'dia' : 'dias'}.`)) goDay(0) }}>Reduzir para {fewer.days.length} {fewer.days.length === 1 ? 'dia' : 'dias'}</button>
              <button type="button" className="btn btn-quiet" onClick={() => {
                const i = p.days.reduce((b, d) => (d.visitMin < p.days[b].visitMin ? d.i : b), 0)
                goDay(i)
                setTimeout(() => { const el = document.getElementById('mv-suggest'); el?.scrollIntoView({ block: 'start' }); el?.focus({ preventScroll: true }) }, 50)
              }}>Ver sugestões para o dia mais livre</button>
            </span>
          </Notice>
        )}
        <Warns list={p.warns} />

        <DayTabs trip={trip} days={p.days} day={day} goDay={goDay} />

        <div className="mv-grid">
          <div className="mv-main">
            {planDay && <AgendaOfDay date={planDay.date} />}
            {planDay ? (
              <DayView key={day} day={planDay} trip={trip} apply={apply} readOnly={readOnly} hoje={hoje} live={!!td} goDay={goDay} refocus={id => { focusId.current = id }} />
            ) : (
              <section id="mv-day-title" tabIndex={-1} aria-label="Visão geral">
                <Overview days={p.days} goDay={goDay} />
                {!readOnly && p.days.filter(d => putOff(trip, d.i).length > 0).map(d => <PutOff key={d.i} trip={trip} i={d.i} apply={apply} goDay={goDay} of />)}
              </section>
            )}
          </div>
          <aside className="mv-side">
            <TripMap days={p.days} day={planDay} selected={selected} onSelect={k => {
              if (planDay) return show(k)
              const i = trip.days.findIndex(d => d.stops.some(s => s.k === k))
              if (i >= 0) goDay(i)
            }} />
          </aside>
        </div>

        <details className="mv-key"><summary>O que significam os estados</summary><Legend /></details>
        {trip.out.length > 0 && (
          <section className="mv-out" aria-labelledby="mv-out-title">
            <h2 id="mv-out-title">Ficou de fora</h2>
            <ul>
              {trip.out.map(o => (
                <li key={o.p}>
                  <span><strong>{placeName(o.p)}</strong><small>{o.why}</small></span>
                  {!readOnly && (
                    <span className="mv-out-actions">
                      <button type="button" className="btn btn-quiet" aria-label={`Repor ${placeName(o.p)} no melhor dia`} onClick={() => back(o.p)}>Repor</button>
                      <select aria-label={`Pôr ${placeName(o.p)} num dia à sua escolha`} value="" onChange={e => back(o.p, Number(e.target.value))}>
                        <option value="" disabled>Escolher o dia…</option>
                        {trip.days.map((_, i) => <option key={i} value={i}>Dia {i + 1}</option>)}
                      </select>
                      <button type="button" className="mv-ico" aria-label={`Tirar ${placeName(o.p)} desta lista`} onClick={() => apply(t => forget(t, o.p), `${placeName(o.p)} saiu da lista.`)}><Icon name="close" /></button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        {!readOnly && <p className="actions"><button type="button" className="btn" onClick={finish}><Icon name="check" />Concluir e ver a viagem</button></p>}
        </div>
      </div>
      <PrintView trip={trip} plan={p} summary={summary} end={end} />
    </div>
  )
}

function Name({ trip, apply }: { trip: Trip; apply: Apply }) {
  const [name, setName] = useState(trip.name)
  useEffect(() => { setName(trip.name) }, [trip.name])
  const save = () => {
    const v = name.trim()
    if (!v) return setName(trip.name)
    if (v !== trip.name) apply(t => patchTrip(t, { name: v }), 'Nome salvo.')
  }
  return (
      <textarea className="mv-name" rows={1} maxLength={80} aria-label="Nome da viagem (editável)" value={name} onChange={e => setName(e.target.value.replace(/\n/g, ''))} onBlur={save}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} />
  )
}
