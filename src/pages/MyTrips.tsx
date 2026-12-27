import { useEffect, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Paged } from '../components/Paged'
import { Shortcuts } from '../components/Shortcuts'
import { Icon, Picture } from '../components/ui'
import { access, type Access } from '../data/day-trips'
import { museumPhoto } from '../data/museums'
import { heroOf, normalise, useTitle } from '../lib'
import { activeTrip, addStop, bases, createTrip, fromRoute, isDate, isPlace, isoDate as iso, lastDate, museumPlaces, placeOf, places, startRoutes as routes, ticket } from '../planner/engine'
import { ActiveTripBanner } from '../planner/ActiveTripBanner'
import { baseLabel, dateRange } from '../planner/ui/common'
import StoreNotice from '../planner/ui/StoreNotice'
import { deleteTrip, duplicateTrip, saveTrip, tripUrl, useTrips } from '../planner/store'
import type { Mode, Pace, PPlace, Trip } from '../planner/types'
import '../planner/home.css'
import '../planner/mode.css'

type Start = 'livre' | 'roteiro' | 'branco'

const MAX_DAYS = 21

const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d) }
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const insideAndOut = places.filter(p => p.modo === 'ambos').map(p => p.id)
const modeOfRoute = (carro: string): Mode => (carro === 'sim' || carro === 'recomendado' ? 'carro' : 'tp')


const starts: [Start, string, string][] = [
  ['livre', 'Escolher lugares', 'Você marca o que quer ver e o guia distribui pelos dias.'],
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
  useTitle('Minha viagem')
  return (
    <>
      <PageHeader title="Minha viagem">
        <p className="lead">Um roteiro pronto é só seguir. Aqui você monta a sua viagem: escolhe os lugares, ou copia um roteiro e muda o que quiser.</p>
        <p>Ela fica salva só neste aparelho, e você pode compartilhar por link.</p>
        <Shortcuts links={[{ to: '/roteiros', icon: 'days', label: 'Roteiros prontos' }, { to: '/favoritos', icon: 'heart', label: 'Favoritos' }, { to: '/ja-vi', icon: 'check', label: 'Já vi' }]} />
      </PageHeader>
      <Paged parts={[{ id: 'suas-viagens', title: 'Suas viagens' }, { id: 'nova-viagem', title: 'Nova viagem' }]}>
      <div className="wrap mv">
        <StoreNotice />
        <ActiveTripBanner key={useTrips().map(t => t.id + t.date).join()} />
        <Saved />
        <NewTripForm />
      </div>
      </Paged>
    </>
  )
}

/** Lugares pedidos por uma ficha: /minha-viagem?lugar=id ou ?lugar=id,id&dias=2 */
function useAsked() {
  const [params] = useSearchParams()
  return { ids: (params.get('lugar') ?? '').split(',').filter(isPlace), days: Number(params.get('dias')) || 0 }
}
/** O que se pediu e não coube: aparece ao abrir a viagem, para ninguém dar o lugar como incluído. */
const leftOut = (t: Trip, ids: string[]) => {
  const out = ids.filter(id => t.out.some(o => o.p === id))
  return out.length ? `Não coube na viagem: ${namesOf(out)}. Veja o motivo e escolha um dia em “Ficou de fora”, no fim da página.` : ''
}
const namesOf = (ids: string[]) => ids.map(id => placeOf(id).nome.split(' — ')[0]).join(', ')

function Saved() {
  const trips = useTrips()
  const navigate = useNavigate()
  const { ids } = useAsked()
  const add = (t: Trip) => {
    const has = new Set(t.days.flatMap(d => d.stops.map(s => s.p)))
    const next = ids.filter(id => !has.has(id)).reduce((x, id) => addStop(x, id, undefined, iso(new Date())), t)
    const saved = next !== t ? saveTrip(next) : undefined
    const at = ids.flatMap(id => { const d = next.days.findIndex(x => x.stops.some(s => s.p === id)); return d < 0 ? [] : [`${namesOf([id])} ${has.has(id) ? 'já estava' : 'entrou'} no dia ${d + 1}.`] })
    navigate(tripUrl(t.id), { state: { aviso: [...at, leftOut(next, ids)].filter(Boolean).join(' '), ...(saved && { antes: t, edited: saved.edited }) } })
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
      <h2 id="h-viagens" ref={heading} tabIndex={-1}>Suas viagens</h2>
      <p className="fine mv-status" aria-live="polite">{msg}</p>
      {ids.length > 0 && (
        <Notice title="Acrescentar à minha viagem">
          {namesOf(ids)}. {!trips.length && 'Monte a viagem no formulário abaixo: a escolha já está marcada.'}
          {first && (
            <span className="actions mvh-ask">
              <button type="button" className="btn" onClick={() => add(first)}><Icon name="plus" />Acrescentar a “{first.name}”</button>
              <a className="btn btn-quiet" href="#nova-viagem">Nova viagem</a>
            </span>
          )}
          {trips.length > 1 && 'Ou escolha outra das viagens abaixo.'}
        </Notice>
      )}
      {!trips.length ? (
        <Notice title="Você ainda não tem nenhuma viagem."><a href="#nova-viagem">Comece a primeira aqui embaixo</a> ou parta de um dos <Link to="/roteiros">roteiros</Link>.</Notice>
      ) : (
        <ul className="mv-trips">
          {trips.map(t => <SavedTrip key={t.id} t={t} today={today} asking={asking === t.id} ask={v => setAsking(v ? t.id : null)} duplicate={() => duplicate(t)} remove={() => remove(t)} add={ids.length ? () => add(t) : undefined} />)}
        </ul>
      )}
    </section>
  )
}

function SavedTrip({ t, today, asking, ask, duplicate, remove, add }: { t: Trip; add?: () => void; today: string; asking: boolean; ask: (v: boolean) => void; duplicate: () => void; remove: () => void }) {
  // Uma viagem estragada não pode derrubar a lista.
  let end = t.date
  try { end = lastDate(t) } catch { /* fica só o primeiro dia */ }
  const stops = t.days.reduce((n, d) => n + d.stops.length, 0)
  const now = today >= t.date && today <= end
  const trigger = useRef<HTMLButtonElement>(null)
  const cancel = () => { ask(false); setTimeout(() => trigger.current?.focus()) }
  return (
    <li className={now ? 'mv-trip mv-now' : 'mv-trip'}>
      <h3><Link to={tripUrl(t.id)}>{t.name}</Link></h3>
      <p className="mv-when">{dateRange(t.date, end)}</p>
      <p className="mv-facts"><span>{plural(t.days.length, 'dia', 'dias')}</span><span>{plural(stops, 'parada', 'paradas')}</span><span>{t.mode === 'carro' ? 'De carro' : 'Transporte público'}</span></p>
      {asking ? (
        // As chaves impedem que o botão “Apagar” vire “Sim, apagar”: um clique duplo apagaria a viagem.
        <div key="confirmar" className="mvh-actions" role="group" aria-label={`Apagar ${t.name}`}>
          <p>Apagar “{t.name}”? Não dá para desfazer.</p>
          <button type="button" className="btn" onClick={remove}>Sim, apagar</button>
          <button type="button" className="btn btn-quiet" autoFocus onClick={cancel}>Cancelar</button>
        </div>
      ) : (
        <div key="acoes" className="mvh-actions">
          {add && <button type="button" className="btn" onClick={add}><Icon name="plus" />Acrescentar a esta viagem</button>}
          <button type="button" className="btn btn-quiet" onClick={duplicate} aria-label={`Duplicar ${t.name}`}>Duplicar</button>
          <button type="button" className="btn btn-quiet" ref={trigger} onClick={() => ask(true)} aria-label={`Apagar ${t.name}`}>Apagar</button>
        </div>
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

const Step = ({ title, children }: { title: string; children: ReactNode }) => <li className="mvh-step"><h3>{title}</h3>{children}</li>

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
  const asked = useAsked()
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
  const [picked, setPicked] = useState<string[]>(asked.ids)
  const [outside, setOutside] = useState<string[]>([])
  const [error, setError] = useState('')
  const top = useRef<HTMLElement>(null)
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
    const timer = setTimeout(() => top.current?.scrollIntoView(), 60)
    return () => clearTimeout(timer)
  }, [wanted])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!isDate(date)) return setError('Escolha uma data válida para o primeiro dia.')
    if (start === 'roteiro' && !route) return setError('Escolha um roteiro ou passeio.')
    if (start !== 'roteiro' && !(Number.isInteger(days) && days >= 1 && days <= MAX_DAYS)) return setError(`A viagem pode ter de 1 a ${MAX_DAYS} dias.`)
    if (start === 'livre' && !picked.length) return setError('Marque pelo menos um lugar, ou escolha “Viagem em branco”.')
    try {
      const trip = start === 'roteiro'
        ? fromRoute(routeId, { date, mode, pace })
        : createTrip({ date, days, from, to, mode, pace, places: start === 'livre' ? picked : [], fora: outside })
      // Duas viagens com o mesmo nome confundem a lista: a segunda ganha número.
      const names = new Set(trips.map(t => t.name))
      if (names.has(trip.name)) { let n = 2; while (names.has(`${trip.name} (${n})`)) n++; trip.name = `${trip.name} (${n})` }
      saveTrip(trip)
      // roteiro sem horas publicadas: a ordem já nasce ajustada à abertura dos lugares nestas datas
      const asPublished = start !== 'roteiro' || !route || trip.days.every((d, i) => d.stops.map(s => s.p).join() === route.dias[i].paradas.map(p => p.p).join())
      navigate(tripUrl(trip.id), { state: { aviso: [asPublished ? '' : 'A ordem do roteiro foi ajustada aos horários de abertura nas suas datas.', leftOut(trip, trip.out.map(o => o.p))].filter(Boolean).join(' ') } })
    } catch {
      setError('Não deu para montar a viagem. Confira as escolhas e tente de novo.')
    }
  }

  return (
    <section className="grp mv-section mv-new" id="nova-viagem" tabIndex={-1} ref={top} aria-labelledby="h-nova">
      <h2 id="h-nova">Nova viagem</h2>
      <form onSubmit={submit} noValidate>
        <ol>
          <Step title="1. Como começar">
            <Choice name="mv-start" legend="Ponto de partida" options={starts} value={start} onChange={v => { setStart(v); setError('') }} />
            {start === 'roteiro' && <RoutePicker value={routeId} onChange={pickRoute} />}
          </Step>

          <Step title="2. Datas">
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
          </Step>

          <Step title="3. Como viajar">
            {start === 'roteiro' ? (
              <p className="fine">A saída e a chegada vêm do roteiro. Você pode mudar depois.</p>
            ) : (
              <div className="mv-inputs">
                {([['De onde sai', from, setFrom], ['Onde termina', to, setTo]] as const).map(([label, value, set]) => (
                  <label key={label} className="mv-input select">{label}
                    <select value={value} onChange={e => set(e.target.value)}>{bases.map(b => <option key={b.id} value={b.id}>{baseLabel(b)}</option>)}</select>
                  </label>
                ))}
              </div>
            )}
            <Choice name="mv-mode" legend="Transporte" options={modes} value={mode} onChange={setMode} />
            <Choice name="mv-pace" legend="Ritmo" options={paces} value={pace} onChange={setPace} />
          </Step>

          {start === 'livre' && (
            <Step title="4. Lugares">
              <PlacePicker picked={picked} mode={mode} outside={outside} setOutside={setOutside} toggle={id => { setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id])); setError('') }} clear={() => setPicked([])} />
            </Step>
          )}
        </ol>
        <div className="mv-submit">
          <p className="mvh-error" role="alert">{error}</p>
          {start === 'livre' && <p className="mv-total" aria-live="polite">{plural(picked.length, 'lugar', 'lugares')}</p>}
          {ready ? <button type="submit" className="btn">Montar viagem</button> : <p className="fine">{start === 'roteiro' ? 'Escolha um roteiro para continuar.' : 'Escolha pelo menos um lugar para continuar.'}</p>}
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

function PlacePicker({ picked, mode, outside, setOutside, toggle, clear }: { picked: string[]; mode: Mode; outside: string[]; setOutside: Dispatch<SetStateAction<string[]>>; toggle: (id: string) => void; clear: () => void }) {
  const see = (id: string, out: boolean) => setOutside(v => (out ? [...new Set([...v, id])] : v.filter(x => x !== id)))
  const [q, setQ] = useState('')
  const term = normalise(q.trim())
  const [only, setOnly] = useState<'todos' | 'bcn' | 'museus' | 'fora' | 'meus'>('todos')
  const list = [...places, ...museumPlaces].filter(p => normalise(`${p.nome} ${p.mun ?? ''}`).includes(term) && (only === 'todos' || (only === 'meus' ? picked.includes(p.id) : only === 'museus' ? !!p.museu : !p.museu && p.bcn === (only === 'bcn'))))
  const groups: [string, PPlace[]][] = [['Em Barcelona', list.filter(p => p.bcn && !p.museu)], ['Museus de Barcelona', list.filter(p => p.museu)], ['Pela Catalunha', list.filter(p => !p.bcn)]]
  return (
    <>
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
                      <span><strong>{p.nome.split(' — ')[0]}</strong><small>{p.modo === 'ambos' && outside.includes(p.id) ? 'grátis (só por fora)' : ticket(p.id).text}</small>{mode === 'tp' && p.acesso !== null && p.acesso >= 3 && <small className="mv-car">{access[p.acesso as Access]}</small>}</span>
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
