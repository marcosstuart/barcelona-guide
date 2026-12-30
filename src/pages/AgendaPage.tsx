/** A Agenda: o que acontece em Barcelona, dia a dia. Um endereço só para o dia, os filtros, a ordem e a vista: tudo fica na barra de endereços,
 *  e voltar da ficha devolve a mesma lista. /hoje e /perto são esta página já escolhida. O HTML publicado não traz a lista: a data só existe no navegador. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { addDays, agenda, daysSince, isStale, type AgendaType } from '../agenda'
import { SOON, WS, brDate, cap, countOn, dayNum, dayParts, filterCount, isWeekend, listIn, listOn, liveItems, longDay, monthName, nextWith, originOf, quickRanges, rangeTitle, relDay, shortDay, span, typeTitle, weekday, type DayPart, type Filters, type Item, type Query, type Sort } from '../agenda-view'
import { EventCard } from '../components/AgendaCard'
import LazyMap from '../components/LazyMap'
import { Notice } from '../components/Notice'
import { PageHeader } from '../components/PageHeader'
import { Icon } from '../components/ui'
import { AskHere, lastHere, useHere } from '../here'
import { glue, heroOf, useTitle } from '../lib'
import { useMoment } from '../use-moment'
import './agenda.css'

const isDay = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
const allTypes: AgendaType[] = ['festas', 'feiras', 'musica', 'teatro', 'exposicoes', 'cinema', 'criancas', 'arlivre', 'comida']
const plural = (n: number) => `${n} ${n === 1 ? 'atividade' : 'atividades'}`
const clock = (min: number) => { const m = min % 1440, h = Math.floor(m / 60); return `${h === 1 ? 'a' : 'as'} ${h}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` }

/** Nome curto de cada tipo, para os botões à vista */
const SHORT: Record<AgendaType, string> = { festas: 'Festas', feiras: 'Feiras', musica: 'Shows e concertos', teatro: 'Teatro e circo', exposicoes: 'Exposições', cinema: 'Cinema', criancas: 'Oficinas e jogos', arlivre: 'Ar livre', comida: 'Comida' }
const Chip = ({ on, press, children }: { on: boolean; press: () => void; children: ReactNode }) => <button type="button" className="chip" aria-pressed={on} onClick={press}>{children}</button>
const Dim = ({ label, children }: { label: string; children: ReactNode }) => <div className="ag-dim" role="group" aria-label={label}><p className="label" aria-hidden="true">{label}</p><div className="ag-row">{children}</div></div>

export default function AgendaPage() {
  useTitle('Agenda')
  return (
    <div className="ag">
      <PageHeader cover title="Agenda" sub="O que acontece em Barcelona, dia a dia" photo={heroOf('parc-de-la-ciutadella')} />
      <AgendaList />
    </div>
  )
}

function AgendaList() {
  const now = useMoment(), today = now.date, here = useHere(), origin = originOf(here.at ?? lastHere())
  const { pathname } = useLocation(), [params, setParams] = useSearchParams()
  const near = /^\/perto\/?$/.test(pathname)
  // Parte do endereço de agora: dois filtros tocados em seguida valem os dois. A âncora sai, para a página não rolar.
  const change = (next: Record<string, string | false | undefined>) => {
    const p = new URLSearchParams(window.location.search)
    for (const [k, v] of Object.entries(next)) v ? p.set(k, v) : p.delete(k)
    setParams(p, { replace: true, preventScrollReset: true })
  }

  const live = liveItems(now), from = isDay(params.get('dia')) && params.get('dia')! >= today ? params.get('dia')! : today
  const until = params.get('ate'), to = isDay(until) && until > from && until <= addDays(from, 370) ? until : from
  const isToday = from === today && to === today
  const view = params.get('vista') === 'mapa' ? 'mapa' : params.get('vista') === 'calendario' ? 'calendario' : 'lista'
  const sort: Sort = (params.get('ordem') ?? (near ? 'perto' : 'hora')) === 'perto' ? 'perto' : 'hora'
  const part = params.get('parte') as DayPart | null

  // A busca responde na hora e vai para o endereço quando se para de escrever.
  const inUrl = params.get('q') ?? '', [q, setQ] = useState(inUrl), sent = useRef(inUrl)
  useEffect(() => { if (inUrl !== sent.current) { sent.current = inUrl; setQ(inUrl) } }, [inUrl])
  const send = (text: string) => { if (text !== sent.current) { sent.current = text; change({ q: text }) } }
  useEffect(() => { const timer = setTimeout(() => send(q.trim()), 350); return () => clearTimeout(timer) }, [q]) // eslint-disable-line react-hooks/exhaustive-deps

  const filters: Filters = {
    types: (params.get('tipo') ?? '').split(',').filter((t): t is AgendaType => (allTypes as string[]).includes(t)),
    free: params.has('gratis'), kids: params.has('criancas'), outdoor: params.has('arlivre'),
    part: part && part in dayParts ? part : '', now: isToday && params.has('agora'), zone: params.get('zona') ?? '', q: q.trim(), featured: params.has('destaques'), away: params.has('fora'), fest: params.has('festivais'),
  }
  const query: Query = { filters, sort, now, from: origin.from }
  const active = filterCount(filters, sort), inButton = active - (filters.q ? 1 : 0), panel = params.has('filtros')

  const days = span(from, to), whole = days.length > 2
  const period = whole ? listIn(live, days, query) : [], byDay = whole ? [] : days.map(d => ({ d, list: listOn(live, d, query) }))
  const total = whole ? period.length : byDay.reduce((n, g) => n + g.list.length, 0)
  const next = total ? null : nextWith(live, to, query)

  /** Outro dia: o "Agora" só vale para hoje, e o mapa mostra um dia de cada vez. */
  const go = (a: string, b = a, more: Record<string, string | false> = {}) => change({ dia: a !== today && a, ate: b !== a && b, ponto: false, ...(!(a === today && b === today) && { agora: false }), ...(view === 'mapa' && b !== a && { vista: false }), ...more })
  const show = (v: 'mapa' | 'calendario') => { setPick(null); change({ vista: view !== v && v, ponto: false, ...(v === 'mapa' && { ate: false }) }) }
  /** Escolher um tipo no dia de hoje abre os próximos meses: shows, festivais e exposições quase nunca são hoje. Tirar o último tipo volta para hoje. */
  const months = addDays(today, 240)
  const ahead = (on: boolean, others: boolean): Record<string, string | false> => (on ? (isToday && to === today ? { ate: months, agora: false, ponto: false, ...(view === 'mapa' && { vista: false }) } : {}) : !others && !filters.featured && from === today && to === months ? { ate: false } : {})
  const clear = () => { setQ(''); sent.current = ''; change({ ...Object.fromEntries(['tipo', 'gratis', 'criancas', 'arlivre', 'parte', 'agora', 'zona', 'q', 'destaques', 'fora', 'festivais'].map(k => [k, false])), ordem: near && 'hora' }) }
  const order = (s: Sort) => { change({ ordem: s === (near ? 'perto' : 'hora') ? false : s }); if (s === 'perto' && !origin.mine) here.explain() }
  // Quem chega por /perto quer a lista a partir de onde está: a explicação já vem aberta, e o navegador só pergunta depois do toque.
  useEffect(() => { if (near && !lastHere()) here.explain() }, [near]) // eslint-disable-line react-hooks/exhaustive-deps

  const [pick, setPick] = useState<string | null>(null)
  const checked = agenda.checked ?? agenda.updated
  const flag = (k: string, on: boolean, label: string) => <Chip on={on} press={() => change({ [k]: !on && '1' })}>{label}</Chip>
  const inPart = (k: DayPart) => <Chip on={filters.part === k} press={() => change({ parte: filters.part !== k && k })}>{dayParts[k].label}</Chip>
  const types = allTypes.filter(t => live.some(e => e.type === t) || filters.types.includes(t))
  const zones = [...new Set([...live.flatMap(e => e.zone ?? []), ...(filters.zone ? [filters.zone] : [])])].sort((a, b) => a.localeCompare(b, 'pt'))

  return (
    <div className="wrap ag-list">
      {isStale(checked, today) && <Notice kind="atencao" title="Esta lista pode estar desatualizada.">A última conferência foi em {brDate(checked)}, há {daysSince(checked, today)} dias. Confirme cada atividade na página oficial antes de sair.</Notice>}
      <p className="label" id="ag-quando">Quando você quer ir?</p>
      <div className="ag-tiles" role="group" aria-labelledby="ag-quando">
        {quickRanges(today).map(r => <button key={r.label} type="button" aria-pressed={from === r.from && to === r.to} onClick={() => go(r.from, r.to)}><span>{r.label}</span><small>{r.text}</small></button>)}
      </div>
      <Strip live={live} today={today} from={from} to={to} go={go} open={view === 'calendario'} calendar={() => show('calendario')} />

      <label className="search"><Icon name="search" /><input type="search" placeholder="Buscar na agenda" aria-label="Buscar na agenda" value={q} onChange={e => setQ(e.target.value)} onBlur={() => send(q.trim())} /></label>
      <div className="ag-quick">
        <button type="button" className="chip ag-open" aria-expanded={panel} onClick={() => change({ filtros: !panel && '1' })}><Icon name="sliders" />Filtros{inButton > 0 && ` (${inButton})`}<Icon name="chevron" /></button>
        <button type="button" className="chip" aria-pressed={view === 'mapa'} onClick={() => show('mapa')}><Icon name="map" />Ver no mapa</button>
        <span className="ag-brk" />
        <span className="ag-short" role="group" aria-label="Destaques e tipo de atividade">
          {/* Destaques: o que é grande nos próximos meses, cada atividade uma vez, da mais próxima à mais distante */}
          <Chip on={!!filters.featured} press={() => change(filters.featured ? { destaques: false, ate: false } : { destaques: '1', dia: false, ate: addDays(today, 240), agora: false, ponto: false, ...(view === 'mapa' && { vista: false }) })}>★ Destaques</Chip>
          <Chip on={!!filters.fest} press={() => change({ festivais: !filters.fest && '1', ...ahead(!filters.fest, filters.types.length > 0) })}>Festivais</Chip>
          {[...types].sort((a, b) => Number(b === 'musica') - Number(a === 'musica')).map(t => { const on = filters.types.includes(t), rest = filters.types.filter(x => x !== t); return <Chip key={t} on={on} press={() => change({ tipo: (on ? rest : [...filters.types, t]).join(','), ...ahead(!on, rest.length > 0 || !!filters.fest) })}>{SHORT[t]}</Chip> })}
        </span>
      </div>
      {panel && (
        <div className="ag-panel" role="group" aria-label="Filtros">
          <Dim label="Quando no dia">{isToday && flag('agora', filters.now, `Agora (até ${clock(now.min + SOON * 60)})`)}{inPart('manha')}{inPart('tarde')}{inPart('noite')}</Dim>
          <Dim label="Preço">{flag('gratis', filters.free, 'Grátis')}</Dim>
          <Dim label="Ocasião">{flag('criancas', filters.kids, 'Com crianças')}{flag('arlivre', filters.outdoor, 'Ao ar livre')}</Dim>
          <Dim label="Tipo">{types.map(t => { const on = filters.types.includes(t); return <Chip key={t} on={on} press={() => change({ tipo: (on ? filters.types.filter(x => x !== t) : [...filters.types, t]).join(',') })}>{typeTitle(t)}</Chip> })}</Dim>
          <Dim label="Onde">{flag('fora', !!filters.away, 'Fora de Barcelona')}</Dim>
          <Dim label="Zona da cidade">{zones.map(z => <Chip key={z} on={filters.zone === z} press={() => change({ zona: filters.zone !== z && z })}>{z}</Chip>)}</Dim>
          <Dim label="Ordem"><Chip on={sort === 'hora'} press={() => order('hora')}>Por horário</Chip><Chip on={sort === 'perto'} press={() => order('perto')}>Mais perto de mim</Chip></Dim>
          {active > 0 && <div className="ag-dim ag-end"><button type="button" className="btn btn-quiet" onClick={clear}>Limpar os filtros</button></div>}
        </div>
      )}
      <AskHere here={here} keep="A distância continua contada do centro, da Plaça de Catalunya." />

      {view === 'calendario' && <Calendar live={live} today={today} from={from} to={to} pick={pick} setPick={setPick} go={(a, b, keep) => go(a, b, keep ? {} : { vista: false })} />}

      <div className="ag-sel">
        <h2>{from === today && to >= addDays(today, 200) ? (filters.featured ? 'Destaques dos próximos meses' : 'Nos próximos meses') : rangeTitle(from, to, today)}</h2>
        <p className="ag-count" aria-live="polite">{plural(total)}{active > 0 && ' com os filtros escolhidos'}{whole && ' · cada uma aparece uma vez, com os dias em que acontece'}{sort === 'perto' && ` · da mais perto à mais longe${origin.mine ? '' : ' do centro'}`}</p>
      </div>

      {view === 'mapa' && total > 0 ? <OnMap list={byDay[0].list} date={from} now={now} origin={origin} picked={params.get('ponto')} choose={id => change({ ponto: id })} />
        : whole ? <ul className="ag-cards">{period.map(({ item, days: on }) => <EventCard key={item.id} item={item} date={on[0]} days={on} all={on.length === days.length} now={now} origin={origin} />)}</ul>
          : total > 0 && byDay.map(({ d, list }) => (
            <section key={d} aria-label={cap(longDay(d))}>
              {days.length > 1 && <div className="ag-dayhead"><h3>{cap(longDay(d))}</h3><span>{plural(list.length)}</span></div>}
              {list.length ? <ul className="ag-cards">{list.map(e => <EventCard key={e.id} item={e} date={d} now={now} origin={origin} />)}</ul> : <p className="ag-fine">Nada neste dia com os filtros escolhidos.</p>}
            </section>
          ))}

      {!total && (
        <div className="ag-empty">
          <h3>Nada {active > 0 && 'com esses filtros '}{days.length > 1 ? 'nesses dias' : 'neste dia'}</h3>
          <p>{next ? `O próximo dia com atividades${active ? ' assim' : ''} é ${longDay(next)}.` : active ? 'Não há mais atividades anotadas com esses filtros.' : 'Não há mais atividades anotadas.'}</p>
          <div className="ag-row">
            {next && <button type="button" className="btn" onClick={() => go(next)}>Ver {shortDay(next)}</button>}
            {active > 0 && <button type="button" className="btn btn-quiet" onClick={clear}>Limpar os filtros</button>}
          </div>
        </div>
      )}
      <p className="ag-fine">Agenda feita à mão pelo guia e conferida nas páginas oficiais em {brDate(checked)}. Horários e preços mudam: confirme antes de sair.</p>
    </div>
  )
}

/** Os próximos 14 dias, numa fila que desliza. */
function Strip({ live, today, from, to, go, open, calendar }: { live: Item[]; today: string; from: string; to: string; go: (a: string) => void; open: boolean; calendar: () => void }) {
  const days = span(today, addDays(today, 13)), last = days[13], box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const on = box.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (box.current && on) box.current.scrollLeft = on.offsetLeft - box.current.offsetLeft - 60
  }, [from, to])
  return (
    <div className="ag-strip">
      <div className="ag-strip-h"><b>{cap([...new Set(days.map(monthName))].join(' e '))}</b><button type="button" aria-expanded={open} className={open ? 'on' : undefined} onClick={calendar}><Icon name="agenda" />Outra data</button></div>
      <div className="ag-days" ref={box} role="group" aria-label="Escolha o dia">
        {days.map((d, i) => {
          const n = countOn(live, d), first = i > 0 && dayNum(d) === 1, r = relDay(d, today)
          return (
            <button key={d} type="button" className={['ag-day', isWeekend(d) && 'we', d === today && 'td', !n && 'zero', first && 'm1'].filter(Boolean).join(' ')} aria-pressed={d >= from && d <= to} aria-label={`${r ? `${r}, ` : ''}${longDay(d)}, ${plural(n)}`} onClick={() => go(d)}>
              <i>{WS[weekday(d)]}</i><b>{dayNum(d)}</b>
            </button>
          )
        })}
      </div>
      <p className="ag-strip-f"><i>Deslize os dias para o lado para ver mais. </i>Depois de {dayNum(last)} de {monthName(last)}, toque em «Outra data».</p>
    </div>
  )
}

/** O mês inteiro, para outra data ou para um período. */
function Calendar({ live, today, from, to, pick, setPick, go }: { live: Item[]; today: string; from: string; to: string; /** null: um dia só; '': falta o primeiro dia; data: falta o último */ pick: string | null; setPick: (v: string | null) => void; go: (a: string, b: string, keep?: boolean) => void }) {
  const [month, setMonth] = useState(from.slice(0, 7))
  useEffect(() => setMonth(from.slice(0, 7)), [from])
  const first = `${month}-01`, [y, m] = month.split('-').map(Number), size = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = (weekday(first) + 6) % 7
  const final = live.reduce((x, e) => (e.to > x ? e.to : x), today).slice(0, 7)
  const move = (n: number) => setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7))
  const press = (d: string) => {
    if (pick === null) return go(d, d)
    if (pick === '') { setPick(d); return go(d, d, true) }
    const [a, b] = [pick, d].sort()
    setPick(null)
    go(a, b)
  }
  return (
    <div className="ag-cal">
      <div className="ag-cal-h"><button type="button" aria-label="Mês anterior" disabled={month <= today.slice(0, 7)} onClick={() => move(-1)}>‹</button><h2 aria-live="polite">{cap(monthName(first))} de {y}</h2><button type="button" aria-label="Mês seguinte" disabled={month >= final} onClick={() => move(1)}>›</button></div>
      <div className="ag-grid">
        {['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => <i key={x} aria-hidden="true">{x}</i>)}
        {Array.from({ length: lead }, (_, i) => <span key={`v${i}`} />)}
        {Array.from({ length: size }, (_, i) => {
          const d = `${month}-${String(i + 1).padStart(2, '0')}`, n = d < today ? 0 : countOn(live, d), end = d === from || d === to
          return <button key={d} type="button" disabled={!n} className={[end ? 'on' : d > from && d < to && 'in', d === today && 'td'].filter(Boolean).join(' ')} aria-pressed={d >= from && d <= to} aria-label={`${longDay(d)}, ${plural(n)}`} onClick={() => press(d)}>{i + 1}</button>
        })}
      </div>
      <p className="ag-fine" aria-live="polite">{pick ? `Começa em ${shortDay(pick)}. Agora toque no último dia.` : pick === '' ? 'Toque no primeiro dia do período.' : 'Toque num dia para ver o que há. Os dias em cinza não têm atividades.'}</p>
      <div className="ag-row"><button type="button" className="chip" aria-pressed={pick !== null} onClick={() => setPick(pick === null ? '' : null)}>{pick === null ? 'Escolher um período (vários dias)' : 'Escolhendo um período…'}</button></div>
    </div>
  )
}

/** Um dia no mapa: pinos com o número da lista, e a mesma lista embaixo. */
function OnMap({ list, date, now, origin, picked, choose }: { list: Item[]; date: string; now: ReturnType<typeof useMoment>; origin: ReturnType<typeof originOf>; picked: string | null; choose: (id: string) => void }) {
  const on = list.filter(e => e.lat !== undefined && e.lng !== undefined), off = list.filter(e => !on.includes(e)), chosen = on.find(e => e.id === picked)
  const pins = on.map((e, i) => ({ key: e.id, name: e.title, label: String(i + 1), lat: e.lat!, lng: e.lng! }))
  return (
    <>
      {pins.length > 0 && <div className="ag-map"><LazyMap auto spread redraw={pins.map(p => p.key).join()} label={`Mapa das atividades de ${longDay(date)}`} pins={pins} selected={chosen?.id ?? null} onSelect={choose} focusZoom={12} me={origin.mine ? origin.from : null} /></div>}
      {chosen && <div className="ag-chosen" role="status"><ul className="ag-cards"><EventCard item={chosen} n={on.indexOf(chosen) + 1} date={date} now={now} origin={origin} /></ul></div>}
      <ul className="ag-cards">{on.map((e, i) => <EventCard key={e.id} item={e} n={i + 1} date={date} now={now} origin={origin} />)}</ul>
      {off.length > 0 && <><p className="ag-fine">{glue(`Sem lugar no mapa: ${off.map(e => e.title).join('; ')}.`)}</p><ul className="ag-cards">{off.map(e => <EventCard key={e.id} item={e} date={date} now={now} origin={origin} />)}</ul></>}
    </>
  )
}
