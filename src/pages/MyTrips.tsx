import { useEffect, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AgendaLoose } from '../components/AgendaKept'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Paged } from '../components/Paged'
import { Shortcuts } from '../components/Shortcuts'
import { Icon, Picture } from '../components/ui'
import { access, type Access } from '../data/day-trips'
import { museumPhoto } from '../data/museums'
import { heroOf, normalise, useSaved, useTitle } from '../lib'
import { activeTrip, addStop, bases, closedOn, createTrip, fromRoute, isDate, isoDate as iso, lastDate, museumPlaces, places, startRoutes as routes, stations, ticket } from '../planner/engine'
import { NowCard, hojeOf, useLive } from '../planner/ui/Hoje'
import { safe, useNow } from '../planner/ui/hooks'
import { baseLabel, dateRange, shortDate } from '../planner/ui/common'
import StoreNotice from '../planner/ui/StoreNotice'
import { deleteTrip, duplicateTrip, saveTrip, tripUrl, useTrips } from '../planner/store'
import { getPending, setPending, usePending } from '../planner/pending'
import { byInterest, interests, matches } from '../planner/interests'
import { namesOf, noPending, withAsked } from '../planner/use'
import type { Mode, Pace, PPlace, Trip } from '../planner/types'
import '../planner/home.css'
import '../planner/mode.css'

type Start = 'livre' | 'roteiro' | 'branco'

const MAX_DAYS = 21

const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d) }
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const insideAndOut = places.filter(p => p.modo === 'ambos').map(p => p.id)
const allPlaces: PPlace[] = [...places, ...museumPlaces].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
const modeOfRoute = (carro: string): Mode => (carro === 'sim' || carro === 'recomendado' ? 'carro' : 'tp')


const starts: [Start, string, string][] = [
  ['livre', 'Escolher lugares', 'Você marca o que quer ver e o guia reparte pelos dias, na ordem em que marcou.'],
  ['roteiro', 'Partir de um roteiro ou passeio', 'Copie um já pronto e mude o que quiser.'],
  ['branco', 'Viagem em branco', 'Só os dias. Os lugares entram depois.'],
]
const modes: [Mode, string][] = [['carro', 'Carro'], ['tp', 'Transporte público']]
const paces: [Pace, string, string][] = [
  ['rapido', 'Rápido', 'Visitas mais curtas e um dia que acaba cedo.'],
  ['equilibrado', 'Equilibrado', 'As durações do guia.'],
  ['tranquilo', 'Tranquilo', 'Mais tempo em cada lugar.'],
]

export default function MyTrips() {
  useAsked()
  const trips = useTrips(), none = !trips.length
  const { hash } = useLocation(), [params] = useSearchParams()
  // Montar é uma tela à parte: abre pelo botão, pelo endereço (#nova-viagem) ou para quem chega de um roteiro (?roteiro=).
  const forming = hash === '#nova-viagem' || params.has('montar') || params.has('roteiro')
  useTitle(forming ? 'Montar uma viagem' : 'Minha viagem')
  const now = useNow(), { seen } = useSaved()
  useLive()
  const active = activeTrip(trips, now), h = active ? safe(() => hojeOf(active, seen, now), null) : null
  if (forming) return (
    <>
      <PageHeader title="Montar uma viagem" sub="Quatro passos curtos. Você pode mudar tudo depois." backTo="/minha-viagem" crumbs={[{ to: '/minha-viagem', label: 'Minha viagem' }]} />
      <div className="wrap mv">
        <StoreNotice />
        <NewTripForm />
      </div>
    </>
  )
  const start = (
    <section className="grp mv-section" aria-labelledby="h-comecar">
      <div className="hm-h"><h2 id="h-comecar">{none ? 'Começar uma viagem' : 'Começar outra viagem'}</h2></div>
      <div className="opts">
        <Link className={none ? 'opt opt-strong' : 'opt'} to="/roteiros"><span><b>Seguir um roteiro pronto</b>Os dias e os lugares já vêm escolhidos. Você começa e vai marcando o que visitou.</span><i aria-hidden="true">›</i></Link>
        <Link className="opt" to="/minha-viagem?montar=1"><span><b>Montar a minha viagem</b>Você escolhe os lugares e as datas, e o guia reparte tudo pelos dias, com horários.</span><i aria-hidden="true">›</i></Link>
      </div>
    </section>
  )
  return (
    <>
      <PageHeader title="Minha viagem" sub={h ? 'O dia de hoje, as suas viagens e como começar outra' : 'Siga um roteiro pronto ou monte a sua viagem'} />
      <div className="wrap mv">
        <StoreNotice />
        {active && h && <NowCard trip={active} h={h} />}
        {!none && <p className="hj-saved">✓ Tudo salvo neste aparelho</p>}
        {none && start}
        <Saved />
        {!none && start}
        <p className="fine mv-kept">{none ? 'A viagem que você montar' : 'Cada viagem'} fica salva só neste aparelho. Para levar a outro, abra a viagem e toque em «Enviar ou baixar».</p>
      </div>
    </>
  )
}

/** Lugares pedidos por uma ficha (/minha-viagem?lugar=id ou ?lugar=id,id&dias=2): passam para a escolha pendente e saem do endereço, para não voltarem depois de usados. */
function useAsked() {
  const [params, setParams] = useSearchParams()
  const lugar = params.get('lugar'), dias = params.get('dias')
  useEffect(() => {
    if (lugar === null) return
    setPending(withAsked(getPending(), lugar, dias))
    setParams(p => { p.delete('lugar'); p.delete('dias'); return p }, { replace: true })
  }, [lugar, dias])
}
/** O que se pediu e não coube: aparece ao abrir a viagem, para ninguém dar o lugar como incluído. */
const leftOut = (t: Trip, ids: string[]) => {
  const out = ids.filter(id => t.out.some(o => o.p === id))
  return out.length ? `Não coube na viagem: ${namesOf(out)}. Para escolher um dia mesmo assim, toque em “Editar viagem” e procure “Ficou de fora”, no fim da página.` : ''
}
function Saved() {
  const trips = useTrips()
  const navigate = useNavigate()
  const { ids } = usePending()
  const add = (t: Trip, day?: number) => {
    const has = new Set(t.days.flatMap(d => d.stops.map(s => s.p)))
    const next = ids.filter(id => !has.has(id)).reduce((x, id) => addStop(x, id, day, iso(new Date())), t)
    const saved = next !== t ? saveTrip(next) : undefined
    const at = ids.flatMap(id => { const d = next.days.findIndex(x => x.stops.some(s => s.p === id)); return d < 0 ? [] : [`${namesOf([id])} ${has.has(id) ? 'já estava' : 'entrou'} no dia ${d + 1}.`] })
    const to = next.days.findIndex(x => x.stops.some(s => ids.includes(s.p)))
    setPending(noPending)
    navigate(tripUrl(t.id), { state: { ...(to >= 0 && { dia: to }), aviso: [...at, leftOut(next, ids)].filter(Boolean).join(' '), ...(saved && { antes: t, edited: saved.edited }) } })
  }
  const [asking, setAsking] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const today = iso(new Date())
  // a viagem de hoje; sem ela, a próxima; sem ela, a última em que se mexeu
  const first = activeTrip(trips, new Date()) ?? trips.filter(t => t.date > today).sort((a, b) => a.date.localeCompare(b.date))[0] ?? trips[0]
  const duplicate = (t: Trip) => { duplicateTrip(t.id); setMsg(`Cópia de “${t.name}” criada.`) }
  const remove = (t: Trip) => { deleteTrip(t.id); setAsking(null); setMsg(`“${t.name}” apagada.`); heading.current?.focus() }
  return (
    <section id="suas-viagens" tabIndex={-1} className="grp mv-section" aria-labelledby="h-viagens">
      <div className="hm-h"><h2 id="h-viagens" ref={heading} tabIndex={-1}>{trips.length ? 'Suas viagens' : 'Lugares que você escolheu'}</h2><span className="fine">{trips.length || ids.length}</span></div>
      {!trips.length && !ids.length && <p className="empty-note">Nenhum ainda. Abra um lugar e toque em «Acrescentar».</p>}
      <p className="fine mv-status" aria-live="polite">{msg}</p>
      {ids.length > 0 && (
        <Notice title={`Você escolheu: ${namesOf(ids)}.`}>
          {first ? <>Pôr na viagem “{first.name}”? <PutIn trip={first} add={add} />{trips.length > 1 && 'Ou escolha outra das viagens abaixo.'}</>
            : <span className="actions mvh-ask"><Link className="btn" to="/minha-viagem?montar=1">Montar viagem</Link></span>}
          <button type="button" className="btn btn-quiet" onClick={() => setPending(noPending)}>Desistir da escolha</button>
        </Notice>
      )}
      {!trips.length ? null : (
        <ul className="mv-trips">
          {trips.map(t => <SavedTrip key={t.id} t={t} today={today} asking={asking === t.id} ask={v => setAsking(v ? t.id : null)} duplicate={() => duplicate(t)} remove={() => remove(t)} add={ids.length && t !== first ? add : undefined} />)}
        </ul>
      )}
      <AgendaLoose trips={trips} />
    </section>
  )
}

type Put = (t: Trip, day?: number) => void
/** Pôr o que se escolheu numa viagem: um toque para o melhor dia, ou o dia que a pessoa quiser. */
const PutIn = ({ trip, add }: { trip: Trip; add: Put }) => {
  const { ids } = usePending(), shut = (i: number) => ids.length === 1 && closedOn(trip, { k: '', p: ids[0] }, i)
  return (
  <span className="mv-put">
    <button type="button" className="btn" aria-label={`Pôr na viagem ${trip.name}, no melhor dia`} onClick={() => add(trip)}><Icon name="plus" />Pôr no melhor dia</button>
    <select className="mv-moveday" aria-label={`Escolher o dia da viagem ${trip.name}`} value="" onChange={e => add(trip, Number(e.target.value))}>
      <option value="" disabled>Escolher o dia…</option>
      {trip.days.map((_, i) => { const d = new Date(`${trip.date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i); return <option key={i} value={i}>Dia {i + 1} · {shortDate(d.toISOString().slice(0, 10))}{shut(i) ? ' (fechado)' : ''}</option> })}
    </select>
  </span>
  )
}

function SavedTrip({ t, today, asking, ask, duplicate, remove, add }: { t: Trip; add?: Put; today: string; asking: boolean; ask: (v: boolean) => void; duplicate: () => void; remove: () => void }) {
  // Uma viagem estragada não pode derrubar a lista.
  let end = t.date
  try { end = lastDate(t) } catch { /* fica só o primeiro dia */ }
  const stops = t.days.reduce((n, d) => n + d.stops.length, 0)
  const now = today >= t.date && today <= end
  const trigger = useRef<HTMLButtonElement>(null)
  const cancel = () => { ask(false); setTimeout(() => trigger.current?.focus()) }
  const soon = !now && today < t.date
  return (
    <li className={now ? 'mv-trip mv-now hj-trip' : 'mv-trip hj-trip'}>
      <div>
        {now ? <span className="hj-tag">Em curso</span> : soon ? null : <span className="hj-tag hj-tag-quiet">Já passou</span>}
        <h3><Link to={tripUrl(t.id)}>{t.name}</Link></h3>
        <p>{dateRange(t.date, end)}</p>
        <p>{plural(t.days.length, 'dia', 'dias')} · {plural(stops, 'parada', 'paradas')} · {t.mode === 'carro' ? 'de carro' : 'transporte público'}</p>
      </div>
      <Link className={now ? 'btn' : 'btn btn-quiet'} to={tripUrl(t.id)} aria-label={`${now ? 'Continuar' : 'Abrir'} ${t.name}`}>{now ? 'Continuar' : 'Abrir'}</Link>
      {add && <PutIn trip={t} add={add} />}
      {asking ? (
        // As chaves impedem que o botão “Apagar” vire “Sim, apagar”: um clique duplo apagaria a viagem.
        <div key="confirmar" className="mvh-actions hj-more" role="group" aria-label={`Apagar ${t.name}`}>
          <p>Apagar “{t.name}”? Não dá para desfazer.</p>
          <button type="button" className="btn" onClick={remove}>Sim, apagar</button>
          <button type="button" className="btn btn-quiet" autoFocus onClick={cancel}>Cancelar</button>
        </div>
      ) : (
        <details key="acoes" className="hj-more">
          <summary aria-label={`Opções de ${t.name}`}>Opções</summary>
          <p className="fine">Nada acontece só de abrir. Apagar pede confirmação.</p>
          <div className="mvh-actions">
            <Link className="btn btn-quiet" to={`${tripUrl(t.id)}&editar=1`}>Editar</Link>
            <Link className="btn btn-quiet" to={`${tripUrl(t.id)}&editar=tudo`}>Renomear e ajustes</Link>
            <Link className="btn btn-quiet" to={tripUrl(t.id)} state={{ ver: 'dia' }}>Enviar ou baixar</Link>
            <button type="button" className="btn btn-quiet" onClick={duplicate} aria-label={`Duplicar ${t.name}`}>Duplicar</button>
            <button type="button" className="btn btn-quiet" ref={trigger} onClick={() => ask(true)} aria-label={`Apagar ${t.name}`}>Apagar</button>
          </div>
        </details>
      )}
    </li>
  )
}

/** Grupo de opções exclusivas, com os botões de rádio do navegador. */
function Choice<T extends string>({ name, legend, options, value, onChange }: { name: string; legend: string; options: [T, string, string?][]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="mvh-field">
      <legend>{legend}</legend>
      <div className="mv-options">
        {options.map(([v, label, hint]) => (
          <label key={v} className="mv-option">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
            <span><strong>{label}</strong>{hint && <small>{hint}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const Step = ({ title, children }: { title: string; children: ReactNode }) => { const [n, name] = title.split('. '); return <li className="mvh-step"><h3><b aria-hidden="true">{n}</b><span className="sr">{n}. </span>{name}</h3>{children}</li> }

const Search = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="search mv-search">
    <span className="sr">{label}</span>
    <Icon name="search" />
    <input type="search" placeholder={label} value={value} onChange={e => onChange(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.preventDefault() }} />
  </label>
)

function NewTripForm() {
  const navigate = useNavigate()
  const trips = useTrips()
  const [params] = useSearchParams()
  const asked = usePending()
  const wanted = params.get('roteiro')
  const initial = routes.find(r => r.id === wanted)
  const [start, setStart] = useState<Start>(initial ? 'roteiro' : 'livre')
  const [routeId, setRouteId] = useState(initial?.id ?? '')
  const [date, setDate] = useState(tomorrow)
  const [days, setDays] = useState(Math.min(MAX_DAYS, asked.days || 3))
  const [from, setFrom] = useState('barcelona')
  const [to, setTo] = useState('barcelona')
  const [mode, setMode] = useState<Mode>(initial ? modeOfRoute(initial.carro) : 'tp')
  const [pace, setPace] = useState<Pace>('equilibrado')
  // a escolha de lugares é a pendente: sair da página e voltar não a perde
  const picked = asked.ids, setPicked = (ids: string[]) => setPending({ ids, days: asked.days })
  useEffect(() => { if (asked.days) setDays(asked.days) }, [asked.days])
  const [outside, setOutside] = useState<string[]>([])
  // partida e chegada fora de casa: um lugar do guia; os de Barcelona só substituem a casa
  const [de, setDe] = useState(''), [ate, setAte] = useState('')
  const endOk = (id: string, base: string) => !!id && (base === 'barcelona' || !(allPlaces.find(p => p.id === id) ?? stations.find(p => p.id === id))?.bcn)
  const [error, setError] = useState('')
  const top = useRef<HTMLElement>(null)
  const [step, setStep] = useState(1)
  const route = routes.find(r => r.id === routeId)
  /** O botão só aparece quando há o que montar */
  const ready = start === 'branco' || (start === 'roteiro' ? !!route : picked.length > 0)

  const pickRoute = (id: string) => {
    setRouteId(id)
    const r = routes.find(x => x.id === id)
    if (r) setMode(modeOfRoute(r.carro))
    setError('')
  }

  // Quem chega de um roteiro cai direto no formulário. A espera deixa o salto para o topo, feito na troca de página, acontecer antes.
  useEffect(() => {
    if (!routes.some(r => r.id === wanted)) return
    setStart('roteiro')
    pickRoute(wanted!)
    setStep(2)
    const timer = setTimeout(() => top.current?.scrollIntoView(), 60)
    return () => clearTimeout(timer)
  }, [wanted])

  const steps = start === 'livre' ? 4 : 3
  const goStep = (n: number) => { setError(''); setStep(n); setTimeout(() => top.current?.scrollIntoView(), 30) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (step < steps) {
      if (step === 1 && start === 'roteiro' && !route) return setError('Escolha um roteiro ou passeio.')
      if (step === 2 && !isDate(date)) return setError('Escolha uma data válida para o primeiro dia.')
      if (step === 2 && start !== 'roteiro' && !(Number.isInteger(days) && days >= 1 && days <= MAX_DAYS)) return setError(`A viagem pode ter de 1 a ${MAX_DAYS} dias.`)
      return goStep(step + 1)
    }
    if (!isDate(date)) return setError('Escolha uma data válida para o primeiro dia.')
    if (start === 'roteiro' && !route) return setError('Escolha um roteiro ou passeio.')
    if (start !== 'roteiro' && !(Number.isInteger(days) && days >= 1 && days <= MAX_DAYS)) return setError(`A viagem pode ter de 1 a ${MAX_DAYS} dias.`)
    if (start === 'livre' && !picked.length) return setError('Marque pelo menos um lugar, ou escolha “Viagem em branco”.')
    try {
      const trip = start === 'roteiro'
        ? fromRoute(routeId, { date, mode, pace })
        : createTrip({ date, days, from, to, mode, pace, places: start === 'livre' ? picked : [], fora: outside, ...(endOk(de, from) ? { de } : {}), ...(endOk(ate, to) ? { ate } : {}) })
      // Duas viagens com o mesmo nome confundem a lista: a segunda ganha número.
      const names = new Set(trips.map(t => t.name))
      if (names.has(trip.name)) { let n = 2; while (names.has(`${trip.name} (${n})`)) n++; trip.name = `${trip.name} (${n})` }
      saveTrip(trip)
      if (start === 'livre') setPending(noPending)
      // roteiro sem horas publicadas: a ordem já nasce ajustada à abertura dos lugares nestas datas
      const asPublished = start !== 'roteiro' || !route || trip.days.every((d, i) => d.stops.map(s => s.p).join() === route.dias[i].paradas.map(p => p.p).join())
      navigate(tripUrl(trip.id), { state: { nova: true, aviso: [asPublished ? '' : 'A ordem do roteiro foi ajustada aos horários de abertura nas suas datas.', leftOut(trip, trip.out.map(o => o.p))].filter(Boolean).join(' ') } })
    } catch {
      setError('Não deu para montar a viagem. Confira as escolhas e tente de novo.')
    }
  }

  return (
    <section className="grp mv-section mv-new" id="nova-viagem" tabIndex={-1} ref={top} aria-labelledby="h-nova">
      <h2 id="h-nova" className="sr">Nova viagem</h2>
      <p className="hj-label hj-step">Passo {Math.min(step, steps)} de {steps}</p>
      <div className="hj-steps" aria-hidden="true">{Array.from({ length: steps }, (_, i) => <i key={i} className={i < step ? 'on' : undefined} />)}</div>
      <form onSubmit={submit} noValidate>
        <ol>
          {step === 1 && <Step title="1. Como começar">
            <Choice name="mv-start" legend="Ponto de partida" options={starts} value={start} onChange={v => { setStart(v); setError('') }} />
            {start === 'roteiro' && <RoutePicker value={routeId} onChange={pickRoute} />}
          </Step>}

          {step === 2 && <Step title="2. Datas">
            <div className="mv-inputs">
              <label className="mv-input">Primeiro dia<input type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
              <div className="mv-soon">
                <p>{date === iso(new Date()) ? 'A viagem começa hoje.' : date === tomorrow() ? 'A viagem começa amanhã.' : 'Atalhos para a data:'}</p>
                <button type="button" className="chip" aria-pressed={date === iso(new Date())} onClick={() => setDate(iso(new Date()))}>Hoje</button>
                <button type="button" className="chip" aria-pressed={date === tomorrow()} onClick={() => setDate(tomorrow())}>Amanhã</button>
              </div>
              <label className="mv-input">Número de dias
                {start === 'roteiro'
                  ? <input type="text" readOnly value={route ? route.dias.length : ''} placeholder="Vem do roteiro" />
                  : <input type="number" min={1} max={MAX_DAYS} inputMode="numeric" value={Number.isNaN(days) ? '' : days} onChange={e => setDays(e.target.valueAsNumber)} />}
              </label>
            </div>
          </Step>}

          {step === 3 && <Step title="3. Como viajar">
            {start === 'roteiro' ? (
              <p className="fine">A saída e a chegada vêm do roteiro. Você pode mudar depois.</p>
            ) : (
              <div className="mv-inputs">
                {([['De onde sai', from, setFrom], ['Onde termina', to, setTo]] as const).map(([label, value, set]) => (
                  <label key={label} className="mv-input select">{label}
                    <select value={value} onChange={e => set(e.target.value)}>{bases.map(b => <option key={b.id} value={b.id}>{baseLabel(b)}</option>)}</select>
                  </label>
                ))}
                <details className="mv-ends mv-ends-new">
                  <summary>Sair ou chegar em outro ponto (estação, hotel, restaurante)</summary>
                  <div className="mv-inputs">
                    {([['Ponto de partida do primeiro dia', de, setDe, from], ['Ponto de chegada do último dia', ate, setAte, to]] as const).map(([label, value, set, base]) => (
                      <label key={label} className="mv-input select">{label}
                        <select value={endOk(value, base) ? value : ''} onChange={e => set(e.target.value)}>
                          <option value="">{baseLabel(bases.find(b => b.id === base)!)}</option>
                          {base === 'barcelona' && <optgroup label="Lugares do guia em Barcelona">{allPlaces.filter(p => p.bcn).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>}
                          {base === 'barcelona' && <optgroup label="Estações">{stations.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>}
                          <optgroup label="Lugares do guia pela Catalunha">{allPlaces.filter(p => !p.bcn).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>
                        </select>
                      </label>
                    ))}
                  </div>
                  <p className="fine">Entram os lugares do guia e três estações de Barcelona (Sants, França e Passeig de Gràcia). Endereço digitado e aeroporto não entram: para um hotel ou um restaurante, escolha o lugar do guia mais perto; para o aeroporto, veja a página “Do aeroporto a casa”. Depois, cada dia pode ter a sua partida, a sua chegada e o seu transporte.</p>
                </details>
              </div>
            )}
            <Choice name="mv-mode" legend="Transporte" options={modes} value={mode} onChange={setMode} />
            <Choice name="mv-pace" legend="Ritmo" options={paces} value={pace} onChange={setPace} />
          </Step>}

          {start === 'livre' && step === 4 && (
            <Step title="4. Lugares">
              <PlacePicker picked={picked} mode={mode} outside={outside} setOutside={setOutside} toggle={id => { setPicked(picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id]); setError('') }} pickMany={ids => { setPicked([...new Set([...picked, ...ids])]); setError('') }} clear={() => setPicked([])} />
            </Step>
          )}
        </ol>
        <div className="mv-submit">
          <p className="mvh-error" role="alert">{error}</p>
          {start === 'livre' && step === steps && <p className="mv-total" aria-live="polite">{plural(picked.length, 'lugar', 'lugares')}</p>}
          {step > 1 && <button type="button" className="btn btn-quiet" onClick={() => goStep(step - 1)}>Voltar</button>}
          {step < steps ? <button type="submit" className="btn">Continuar</button>
            : ready ? <button type="submit" className="btn">Montar viagem{start === 'livre' ? ` · ${plural(picked.length, 'lugar', 'lugares')}` : ''}</button> : <p className="fine">{start === 'roteiro' ? 'Escolha um roteiro para continuar.' : 'Escolha pelo menos um lugar para continuar.'}</p>}
        </div>
      </form>
    </section>
  )
}

function RoutePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [q, setQ] = useState('')
  const term = normalise(q.trim())
  // "3 dias" também acha: o número de dias entra na busca.
  const list = routes.filter(r => normalise(`${r.nome} ${r.dias.length} dias ${r.dias.length} dia`).includes(term))
  const chosen = routes.find(r => r.id === value)
  const [open, setOpen] = useState(!value)
  // O roteiro que veio no endereço chega já escolhido: a lista recolhe e não se atravessa 47 opções para continuar.
  useEffect(() => { if (value) setOpen(false) }, [value])
  if (chosen && !open) return (
    <div className="mvh-field mv-chosen">
      <p><strong>{chosen.nome}</strong><small>{chosen.tipo === 'passeio' ? 'Passeio' : 'Roteiro'} · {plural(chosen.dias.length, 'dia', 'dias')}</small></p>
      <button type="button" className="btn btn-quiet" onClick={() => setOpen(true)}>Trocar</button>
    </div>
  )
  return (
    <fieldset className="mvh-field">
      <legend>Roteiro ou passeio</legend>
      <Search label="Buscar pelo nome" value={q} onChange={setQ} />
      <p className="fine mv-status" aria-live="polite">{chosen ? `Escolhido: ${chosen.nome}` : plural(list.length, 'opção', 'opções')}</p>
      <ul className="mv-list">
        {list.map(r => (
          <li key={r.id}>
            <label className="mv-item">
              <input type="radio" name="mv-route" checked={value === r.id} onChange={() => { onChange(r.id); setOpen(false) }} />
              <span><strong>{r.nome}</strong><small>{r.tipo === 'passeio' ? 'Passeio' : 'Roteiro'} · {plural(r.dias.length, 'dia', 'dias')}</small></span>
            </label>
          </li>
        ))}
      </ul>
      {!list.length && <p>Nada com esse nome.</p>}
    </fieldset>
  )
}

function PlacePicker({ picked, mode, outside, setOutside, toggle, pickMany, clear }: { picked: string[]; mode: Mode; outside: string[]; setOutside: Dispatch<SetStateAction<string[]>>; toggle: (id: string) => void; pickMany: (ids: string[]) => void; clear: () => void }) {
  // interesses de quem viaja: servem para ordenar e destacar a lista; a escolha dos lugares continua a ser da pessoa
  const [liked, setLiked] = useState<string[]>([])
  const fitting = liked.length ? allPlaces.filter(p => matches(p.id, liked)) : [], toMark = fitting.filter(p => !picked.includes(p.id))
  const see = (id: string, out: boolean) => setOutside(v => (out ? [...new Set([...v, id])] : v.filter(x => x !== id)))
  const [q, setQ] = useState('')
  const term = normalise(q.trim())
  const [only, setOnly] = useState<'todos' | 'bcn' | 'museus' | 'fora' | 'meus'>('todos')
  const list = [...places, ...museumPlaces].filter(p => normalise(`${p.nome} ${p.mun ?? ''}`).includes(term) && (only === 'todos' || (only === 'meus' ? picked.includes(p.id) : only === 'museus' ? !!p.museu : !p.museu && p.bcn === (only === 'bcn'))))
  const groups: [string, PPlace[]][] = ([['Em Barcelona', list.filter(p => p.bcn && !p.museu)], ['Museus de Barcelona', list.filter(p => p.museu)], ['Pela Catalunha', list.filter(p => !p.bcn)]] as [string, PPlace[]][]).map(([title, items]) => [title, byInterest(items, liked)])
  return (
    <>
      <fieldset className="mvh-field mv-interests">
        <legend>Seus interesses (opcional)</legend>
        <div className="mv-filter">
          {interests.map(i => <button key={i.id} type="button" className="chip" aria-pressed={liked.includes(i.id)} onClick={() => setLiked(v => (v.includes(i.id) ? v.filter(x => x !== i.id) : [...v, i.id]))}>{i.title}</button>)}
        </div>
        {liked.length > 0 && (
          <div className="mv-fit">
            <p aria-live="polite">{plural(fitting.length, 'lugar combina', 'lugares combinam')}: aparecem primeiro, com a marca “combina”.</p>
            <button type="button" className="btn btn-quiet" disabled={!toMark.length} onClick={() => pickMany(toMark.map(p => p.id))}>Marcar os que combinam</button>
          </div>
        )}
        <p className="fine">Vale para os lugares que o guia classificou por tema (os de Barcelona e os museus). Os outros continuam na lista, sem marca. Você pode desmarcar qualquer um.</p>
      </fieldset>
      <label className="mv-allout">
        <input type="checkbox" checked={insideAndOut.every(id => outside.includes(id))} onChange={e => setOutside(e.target.checked ? insideAndOut : [])} />
        <span>Ver edifícios só por fora (mais rápido e sem ingresso)</span>
      </label>
      <Search label="Buscar um lugar" value={q} onChange={setQ} />
      <div className="mv-filter" role="group" aria-label="Mostrar">
        {([['todos', 'Todos'], ['bcn', 'Barcelona'], ['museus', 'Museus'], ['fora', 'Catalunha'], ['meus', 'Escolhidos']] as const).map(([v, label]) => <button key={v} type="button" className="chip" aria-pressed={only === v} onClick={() => setOnly(v)}>{label}</button>)}
      </div>
      <div className="mv-picked">
        <p aria-live="polite">{plural(picked.length, 'escolhido', 'escolhidos')}</p>
        {picked.length > 0 && <button type="button" className="btn btn-quiet" onClick={clear}>Limpar</button>}
      </div>
      <div className="mv-list mv-places">
        {groups.map(([title, items]) => items.length > 0 && (
          <fieldset key={title}>
            <legend>{title}</legend>
            <ul>
              {items.map(p => {
                const photo = p.museu ? museumPhoto(p.museu) : p.foto ? heroOf(p.foto) : undefined
                return (
                  <li key={p.id}>
                    <label className="mv-item">
                      <input type="checkbox" checked={picked.includes(p.id)} onChange={() => toggle(p.id)} />
                      {photo ? <span className="mv-thumb" aria-hidden="true"><Picture photo={photo} sizes="56px" /></span> : <span className="mv-thumb" aria-hidden="true" />}
                      <span><strong>{p.nome.split(' — ')[0]}</strong>{matches(p.id, liked) && <small className="mv-fits">combina</small>}<small>{p.modo === 'ambos' && outside.includes(p.id) ? 'grátis (só por fora)' : ticket(p.id).text}</small>{mode === 'tp' && p.acesso !== null && p.acesso >= 3 && <small className="mv-car">{access[p.acesso as Access]}</small>}</span>
                    </label>
                    {p.modo === 'ambos' && picked.includes(p.id) && (
                      <div className="mv-mode mv-mode-pick" role="group" aria-label={`Como ver ${p.nome}`}>
                        <button type="button" aria-pressed={!outside.includes(p.id)} onClick={() => see(p.id, false)}><strong>Entrar</strong></button>
                        <button type="button" aria-pressed={outside.includes(p.id)} onClick={() => see(p.id, true)}><strong>Só por fora</strong></button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </fieldset>
        ))}
        {!list.length && <p>{only === 'meus' && !picked.length ? 'Você ainda não escolheu nenhum lugar.' : 'Nenhum lugar com esse nome.'}</p>}
      </div>
    </>
  )
}
