import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Icon } from '../components/ui'
import { useTitle } from '../lib'
import { costText, dayChanges, downgrade, fewerDays, forget, isoDate, lastDate, mark, organise, outdated, patchTrip, plan, progress, putOff, restore, today, upgrade } from '../planner/engine'
import { decodeTrip, saveTrip, shareUrl, tripUrl, useTrip } from '../planner/store'
import type { Plan, Trip } from '../planner/types'
import DayView, { PutOff, postponeStop, stopDomId } from '../planner/ui/DayView'
import ExportActions, { copyText } from '../planner/ExportActions'
import StoreNotice from '../planner/ui/StoreNotice'
import PrintView from '../planner/ui/PrintView'
import Settings from '../planner/ui/Settings'
import TripMap, { dayColours } from '../planner/ui/TripMap'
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
  return <Guard key={trip.id}><Editor trip={trip} readOnly={code !== null} /></Guard>
}

/** A viagem como estava antes de a lista acrescentar um lugar: a navegação a traz, para o “Desfazer” já valer ao abrir. Só vale enquanto nada mais mudou nela. */
const prior = (state: any, trip: Trip): Trip | undefined => (state?.antes?.id === trip.id && state.edited === trip.edited ? state.antes : undefined)
const paceName = { rapido: 'ritmo rápido', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo' }
const sessionKey = (id: string) => `mv-dia-${id}`
const safe = <T,>(fn: () => T, fallback: T) => { try { return fn() } catch (e) { console.warn(e); return fallback } }

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on) }
  }, [])
  return online
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  return now
}

function Editor({ trip, readOnly }: { trip: Trip; readOnly: boolean }) {
  useTitle(trip.name)
  const navigate = useNavigate()
  const now = useNow(), online = useOnline(), hoje = isoDate(now)
  const p = useMemo<Plan | null>(() => safe(() => plan(trip), null), [trip])
  const td = useMemo(() => safe(() => today(trip, now), null), [trip, now])
  const [picked, setPicked] = useState<number>(() => {
    const saved = safe(() => sessionStorage.getItem(sessionKey(trip.id)), null)
    return td ? td.day : saved === null || readOnly ? 0 : Number(saved)
  })
  /* -1 é a visão geral */
  const day = picked < 0 ? -1 : Math.min(picked, trip.days.length - 1)
  const [selected, setSelected] = useState<string | null>(null)
  const [settings, setSettings] = useState(false)
  const { state } = useLocation()
  const [status, setText] = useState<string>(typeof state?.aviso === 'string' ? state.aviso : '')
  const [undoable, setUndoable] = useState(() => !!prior(state, trip))
  const setStatus = (text: string, undo = false) => { setText(text); setUndoable(undo) }
  const say = (text: string) => setStatus(text)
  const [error, setError] = useState('')
  const [history, setHistory] = useState<Trip[]>(() => { const t = prior(state, trip); return t ? [t] : [] })
  const [link, setLink] = useState('')
  /** O que o último “Reorganizar” mudou de dia; e o ajuste que pede para reorganizar */
  const [changes, setChanges] = useState<ReturnType<typeof dayChanges> | null>(null)
  const [stale, setStale] = useState('')
  const current = useRef(trip)
  current.current = trip
  const focusId = useRef<string | null>(null)
  const tabs = useRef<HTMLDivElement>(null)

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
      setStatus(typeof msg === 'function' ? msg() : msg ?? '', true)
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

  useEffect(() => {
    const box = tabs.current
    const on = box?.querySelector<HTMLElement>('[aria-current]')
    // Só centraliza se o dia não couber inteiro a partir do começo, para não cortar “Visão geral” à toa.
    if (box && on) box.scrollLeft = on.offsetLeft + on.offsetWidth <= box.clientWidth ? 0 : on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2
  }, [day, trip.days])

  const reorganise = () => {
    const before = current.current
    let same = false
    if (!apply(t => { const r = organise(t, undefined, hoje); same = r === t; return r }, () => same ? 'Nada mudou: o guia não encontrou uma ordem melhor do que esta, mantendo as bases e o que você bloqueou ou marcou.' : 'Viagem reorganizada.')) return
    setStale('')
    if (same) return
    setChanges(dayChanges(before, current.current))
    setTimeout(() => { const el = document.getElementById('mv-changes'); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center' }) }, 50)
  }
  const toNew = () => {
    if (apply(t => upgrade(t, hoje), 'Viagem atualizada. A versão anterior está guardada em Ajustes, se quiser voltar.')) goDay(td ? td.day : 0)
  }

  const share = async () => {
    setLink('')
    let url = ''
    try {
      url = shareUrl(current.current)
      if (navigator.share) {
        try { await navigator.share({ title: trip.name, url }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
      }
      if (!await copyText(url)) throw new Error('sem cópia')
      setStatus('Link copiado. Leva a viagem toda, menos o que você marcou como feito ou pulado. Quem abrir pode salvar uma cópia.')
    } catch {
      if (url) { setLink(url); setStatus('Copie o link abaixo.') } else setError('Não foi possível criar o link.')
    }
  }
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
  const summary = `${nDays}, ${stops} ${stops === 1 ? 'parada' : 'paradas'}, ${trip.mode === 'carro' ? 'de carro' : 'de transporte público'}, ${paceName[trip.pace]}`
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
          sub={<>{dateRange(trip.date, end)} · {summary}</>}>
          {readOnly && <Notice title="Viagem compartilhada.">Salve para poder editar. <span className="actions"><button type="button" className="btn" onClick={keep}>Salvar nas minhas viagens</button></span></Notice>}
        </PageHeader>
        <div className="wrap">
        <StoreNotice />
        {!online && <Notice kind="atencao" title="Sem internet.">A programação, os avisos e as suas marcas continuam funcionando e salvos nesta página aberta. O mapa e as fichas que ainda não abriu precisam de rede; não recarregue a página.</Notice>}
        {td && (
          <section className="mv-today" aria-label="Hoje">
            <h2>Hoje · dia {td.day + 1}</h2>
            {td.warns.length > 0 && <ul className="mv-today-warns">{td.warns.map(w => <li key={w.text}>{w.text}</li>)}</ul>}
            {td.missed.length > 0 && <p>Já passou da hora prevista, sem marca: {td.missed.map(v => v.place.nome).join(', ')}. Marque como feito, pule ou adie.</p>}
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
                      <button type="button" className="btn btn-light" onClick={() => apply(t => mark(t, nextKey!, 'feito'), `${next!.place.nome}: feito.`)}>Feito</button>
                      <button type="button" className="btn btn-light" onClick={() => apply(t => mark(t, nextKey!, 'pulado'), `${next!.place.nome}: pulado.`)}>Pular</button>
                      {td.day < trip.days.length - 1 && <button type="button" className="btn btn-light" onClick={() => postponeStop(apply, nextKey!, next!.place.nome)}>Adiar</button>}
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
          <CostBox label="Ingressos da viagem" cost={p.cost} days={p.days} mode={trip.mode} people={trip.people} extra={!readOnly && (
            <label className="mv-field mv-people"><span>Adultos</span>
              <select value={trip.people ?? 1} onChange={e => { const people = Number(e.target.value); apply(t => patchTrip(t, { people }), `Conta de ingressos para ${people} ${people === 1 ? 'adulto' : 'adultos'}.`) }}>
                {Array.from({ length: Math.max(8, trip.people ?? 1) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
              {(trip.people ?? 1) > 1 && !p.cost.eur && <small>Nenhum ingresso com preço entra na conta: o total não muda com o número de adultos.</small>}
            </label>
          )} />
          <ExportActions trip={trip} plan={p} readOnly={readOnly} say={say} share={share}>
            {!readOnly && (
              <>
                <button type="button" className="btn btn-quiet" aria-expanded={settings} aria-controls="mv-settings" onClick={() => setSettings(!settings)}><Icon name="sliders" />Ajustes</button>
                <button type="button" className="btn btn-quiet" disabled={over} onClick={reorganise} aria-describedby="mv-organise-help">Reorganizar tudo</button>
                <button type="button" className="btn btn-quiet" disabled={!history.length} onClick={undo}><Icon name="undo" />Desfazer</button>
              </>
            )}
          </ExportActions>
          {link && <label className="mv-field mv-linkbox"><span>Link da viagem</span><input readOnly value={link} onFocus={e => e.target.select()} /></label>}
          {!readOnly && <div id="mv-settings" hidden={!settings}><p className="fine" id="mv-organise-help">Reorganizar pode passar paradas de um dia para outro, para tudo caber, e diz depois o que mudou. Paradas e dias bloqueados, durações e horas marcadas ficam como estão, e o que já foi feito também. O que você muda de dia ou de ordem fica onde pôs.{(trip.src || trip.days.some(d => d.ms)) && ' As bases de dormida e a sequência do roteiro são mantidas.'}{started && !over && ' Os dias que já passaram não mudam.'}</p>{settings && <Settings trip={trip} apply={apply} onChange={setStale} />}
            {trip.antes && <div className="mv-version"><p>Esta viagem foi atualizada para a versão corrigida do roteiro. Se voltar à anterior, sai também o que você mudou depois.</p><button type="button" className="btn btn-quiet" onClick={() => apply(downgrade, 'A viagem voltou à versão anterior.')}><Icon name="undo" />Voltar à versão anterior</button></div>}
            {trip.semrev && outdated(trip) && <div className="mv-version"><p>Há uma versão corrigida deste roteiro, com os tempos de visita revistos.</p><button type="button" className="btn btn-quiet" onClick={toNew}>Atualizar para a versão corrigida do roteiro</button></div>}
          </div>}
          {!readOnly && stale && !over && (
            <div className="mv-stale" role="status">
              <Notice title={`Você mudou ${stale}.`}>Os horários já foram recalculados, mas as paradas continuam nos mesmos dias. <span className="actions"><button type="button" className="btn" onClick={reorganise}>Reorganizar agora</button><button type="button" className="btn btn-quiet" onClick={() => setStale('')}>Deixar como está</button></span></Notice>
            </div>
          )}
          {!readOnly && !trip.semrev && !over && outdated(trip) && (
            <Notice title="Este roteiro foi corrigido.">Você copiou “Barcelona em três dias” antes da correção. A versão nova traz o tempo certo de cada visita e diz o que ver só por fora, para o dia caber. O que você mudou à mão fica como está, e dá para voltar atrás. <span className="actions"><button type="button" className="btn" onClick={toNew}>Atualizar para a versão corrigida do roteiro</button><button type="button" className="btn btn-quiet" onClick={() => apply(t => ({ ...t, semrev: true }), 'Tudo bem: a viagem fica como está. A atualização continua em Ajustes.')}>Agora não</button></span></Notice>
          )}
          {changes && (
            <section id="mv-changes" className="mv-changes" tabIndex={-1} aria-label="O que mudou">
              <p><strong>{changes.moved.length ? 'O que mudou de dia' : changes.out.length ? 'O que mudou' : 'Só mudou a ordem dentro dos dias.'}</strong></p>
              <ul>
                {changes.moved.map(m => <li key={`${m.from}-${m.to}`}>Do dia {m.from + 1} para o dia {m.to + 1}: {m.p.map(placeName).join(', ')}.</li>)}
                {changes.out.length > 0 && <li>Ficou de fora: {changes.out.map(placeName).join(', ')}. O motivo está no fim da página.</li>}
              </ul>
              <p className="actions"><button type="button" className="btn btn-quiet" onClick={undo}><Icon name="undo" />Desfazer</button><button type="button" className="btn btn-quiet" onClick={() => setChanges(null)}>Fechar</button></p>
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

        <nav className="mv-tabs" aria-label="Dias da viagem" ref={tabs}>
          <button type="button" aria-current={day === -1 ? 'true' : undefined} onClick={() => goDay(-1)}>Visão geral</button>
          {p.days.map(d => (
            <button key={d.i} type="button" aria-current={day === d.i ? 'true' : undefined} onClick={() => goDay(d.i)}>
              Dia {d.i + 1} · {shortDate(d.date)}
              {trip.days[d.i]?.lock && <><Icon name="lock" /><span className="sr">bloqueado</span></>}
            </button>
          ))}
        </nav>

        <div className="mv-grid">
          <div className="mv-main">
            {planDay ? (
              <DayView key={day} day={planDay} trip={trip} apply={apply} readOnly={readOnly} hoje={hoje} live={!!td} goDay={goDay} refocus={id => { focusId.current = id }} />
            ) : (
              <section id="mv-day-title" tabIndex={-1} aria-label="Visão geral">
                <ol className="mv-overview">
                  {p.days.map(d => {
                    const v = visitsOf(d)
                    return (
                      <li key={d.i}>
                        <button type="button" onClick={() => goDay(d.i)}>
                          <span className="mv-dot" style={{ background: dayColours[d.i % dayColours.length] }}>{d.i + 1}</span>
                          <span>
                            <strong>{d.label}</strong>
                            <small>{v.length ? `${d.start}–${d.end} · ${v.length} ${v.length === 1 ? 'parada' : 'paradas'}` : 'Sem paradas'} · {d.warns.length} {d.warns.length === 1 ? 'aviso' : 'avisos'}</small>
                            {v.length > 0 && <small>{v.map(x => x.place.nome + (x.fora ? ' (só por fora)' : '')).join(', ')}</small>}
                            {v.length > 0 && <small className="mv-day-cost">Ingressos: {costText(d.cost)}</small>}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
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
