import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Icon } from '../components/ui'
import { useTitle } from '../lib'
import { costText, lastDate, organise, patchTrip, plan, restore, today } from '../planner/engine'
import { decodeTrip, saveTrip, shareUrl, tripUrl, useTrip } from '../planner/store'
import type { Plan, Trip } from '../planner/types'
import DayView, { stopDomId } from '../planner/ui/DayView'
import ExportActions from '../planner/ExportActions'
import PrintView from '../planner/ui/PrintView'
import Settings from '../planner/ui/Settings'
import TripMap, { dayColours } from '../planner/ui/TripMap'
import { Legend, Warns, countStops, dur, longDate, placeName, shortDate, visitsOf, type Apply } from '../planner/ui/common'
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

const paceName = { rapido: 'ritmo rápido', equilibrado: 'ritmo equilibrado', tranquilo: 'ritmo tranquilo' }
const sessionKey = (id: string) => `mv-dia-${id}`
const safe = <T,>(fn: () => T, fallback: T) => { try { return fn() } catch (e) { console.warn(e); return fallback } }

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
  const now = useNow()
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
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [history, setHistory] = useState<Trip[]>([])
  const [link, setLink] = useState('')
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
      current.current = saveTrip(next)
      setHistory(h => [...h.slice(-19), before])
      setError('')
      setStatus(msg ?? '')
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
    el?.focus()
  }, [trip])

  useEffect(() => {
    const box = tabs.current
    const on = box?.querySelector<HTMLElement>('[aria-current]')
    // Só centraliza se o dia não couber inteiro a partir do começo, para não cortar “Visão geral” à toa.
    if (box && on) box.scrollLeft = on.offsetLeft + on.offsetWidth <= box.clientWidth ? 0 : on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2
  }, [day, trip.days])

  const share = async () => {
    setLink('')
    let url = ''
    try {
      url = shareUrl(current.current)
      if (navigator.share) {
        try { await navigator.share({ title: trip.name, url }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
      }
      await navigator.clipboard.writeText(url)
      setStatus('Link copiado. Quem abrir vê a viagem e pode salvar uma cópia.')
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

  return (
    <div className="mv mve">
      <div className="mv-screen">
        <PageHeader title={readOnly ? trip.name : <Name trip={trip} apply={apply} />} crumbs={crumbs} backTo="/minha-viagem"
          sub={<>{longDate(trip.date)}{end !== trip.date && ` a ${longDate(end)}`} · {summary}</>}>
          {readOnly && <Notice title="Viagem compartilhada.">Salve para poder editar. <span className="actions"><button type="button" className="btn" onClick={keep}>Salvar nas minhas viagens</button></span></Notice>}
        </PageHeader>
        <div className="wrap">
        {td && (
          <section className="mv-today" aria-label="Hoje">
            <h2>Hoje · dia {td.day + 1}</h2>
            {td.next ? (
              <>
                <p className="mv-next"><span>{td.next.start}</span><strong>{td.next.place.nome}</strong></p>
                {td.leg && <p>{td.leg.text || `${td.leg.from} → ${td.leg.to}, ${dur(td.leg.min)}`}</p>}
                <button type="button" className="btn btn-light" onClick={() => { const k = td.next!.stop.k; goDay(td.day); setTimeout(() => show(k), 0) }}>Ver a parada</button>
              </>
            ) : <p>{trip.days[td.day]?.stops.length ? 'Não falta nenhuma parada por hoje.' : 'Sem paradas marcadas para hoje.'}</p>}
          </section>
        )}

        <div className="mv-head">
          <p className="mv-head-cost"><strong>Custo da viagem:</strong> {costText(p.cost)} <small>(só ingressos; sem transporte nem comida)</small></p>
          <div className="mv-actions">
            <button type="button" className="btn btn-quiet" onClick={share}><Icon name="share" />Compartilhar</button>
            <button type="button" className="btn btn-quiet" onClick={() => window.print()}><Icon name="print" />Imprimir ou PDF</button>
            <ExportActions trip={trip} plan={p} readOnly={readOnly} onOpen={() => setStatus('')} />
            {!readOnly && (
              <>
                <button type="button" className="btn btn-quiet" aria-expanded={settings} aria-controls="mv-settings" onClick={() => setSettings(!settings)}><Icon name="sliders" />Ajustes</button>
                <button type="button" className="btn btn-quiet" onClick={() => apply(organise, 'Viagem reorganizada.')} aria-describedby="mv-organise-help">Reorganizar tudo</button>
                <button type="button" className="btn btn-quiet" disabled={!history.length} onClick={undo}><Icon name="undo" />Desfazer</button>
              </>
            )}
          </div>
          {!readOnly && <p className="fine" id="mv-organise-help">Ao reorganizar, paradas e dias bloqueados, durações e horas marcadas ficam como estão.</p>}
          {link && <label className="mv-field mv-linkbox"><span>Link da viagem</span><input readOnly value={link} onFocus={e => e.target.select()} /></label>}
          {!readOnly && <div id="mv-settings" hidden={!settings}>{settings && <Settings trip={trip} apply={apply} />}</div>}
        </div>

        <div className="mv-toast" aria-live="polite">
          {status && <p><span>{status}</span>{history.length > 0 && !/desfeita|^Link|Copie/.test(status) && <button type="button" className="mv-toast-undo" onClick={() => { undo(); focusId.current = 'mv-day-title' }}>Desfazer</button>}<button type="button" className="mv-ico" aria-label="Fechar aviso" onClick={() => setStatus('')}><Icon name="close" /></button></p>}
        </div>
        <div role="alert">{error && <Notice kind="atencao">{error}</Notice>}</div>

        <Warns list={p.warns} />
        <details className="mv-key"><summary>O que significam os estados</summary><Legend /></details>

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
              <DayView key={day} day={planDay} trip={trip} apply={apply} readOnly={readOnly} live={!!td} goDay={goDay} refocus={id => { focusId.current = id }} />
            ) : (
              <section id="mv-day-title" tabIndex={-1} aria-label="Visão geral">
                <p className="mv-head-cost"><strong>Total por adulto (só ingressos):</strong> {costText(p.cost)}</p>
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

        {trip.out.length > 0 && (
          <section className="mv-out" aria-labelledby="mv-out-title">
            <h2 id="mv-out-title">Ficou de fora</h2>
            <ul>
              {trip.out.map(o => (
                <li key={o.p}>
                  <span><strong>{placeName(o.p)}</strong><small>{o.why}</small></span>
                  {!readOnly && <button type="button" className="btn btn-quiet" aria-label={`Repor ${placeName(o.p)}`} onClick={() => { if (apply(t => restore(t, o.p), `${placeName(o.p)} voltou à viagem.`)) focusId.current = 'mv-day-title' }}>Repor</button>}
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
