/** A ficha de uma atividade da Agenda, no molde das outras fichas: dá para ir neste dia?, quanto custa, onde, quando mais. */
import { Suspense, lazy, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { agenda } from '../agenda'
import { answer, brDate, dateRows, dayOptions, dayText, farText, fresh, hoursOn, icsOf, isLive, itemById, kidsFor, nextDay, occurs, openDay, originOf, overnight, overnightText, shortDay, tipsOf, typeTitle, whenBox, whenLine, type Item } from '../agenda-view'
import { useKept } from '../agenda-store'
import { EventCredit, EventPhoto } from '../components/AgendaCard'
import { PageHeader } from '../components/PageHeader'
import { Icon, SaveButtons, ShareButton } from '../components/ui'
import { saveBlob, textFile } from '../gmaps'
import { lastHere } from '../here'
import { useTitle } from '../lib'
import type { Moment } from '../moment'
import { useMoment } from '../use-moment'
import './agenda.css'

/** À parte: lê as viagens guardadas. */
const PickDay = lazy(() => import('../components/AgendaPickDay'))
const modes = [['transit', 'Metrô e ônibus'], ['walking', 'A pé'], ['driving', 'De carro']] as const

export default function AgendaEventPage() {
  const { id = '' } = useParams(), now = useMoment(), item = itemById(id)
  return item && isLive(item, now) ? <Sheet key={id} item={item} now={now} /> : <Gone title={item?.title} />
}

/** Atividade vencida ou que a Agenda já não tem: os links antigos continuam levando a algum lugar. */
function Gone({ title }: { title?: string }) {
  useTitle('Esta atividade já terminou')
  return (
    <PageHeader title={title ? 'Esta atividade já terminou' : 'Esta atividade não está na Agenda'} crumbs={[{ to: '/agenda', label: 'Agenda' }]} sub={title}>
      <p>{title ? 'As datas dela já passaram.' : 'Ela pode já ter terminado, ou o endereço está incompleto.'} Veja o que há nos próximos dias.</p>
      <p className="actions"><Link className="btn" to="/agenda">Abrir a Agenda</Link></p>
    </PageHeader>
  )
}

/** Desce até uma parte da ficha, sem criar outra página no histórico: "voltar" continua levando à lista. */
const down = (id: string) => (e: MouseEvent) => {
  const el = document.getElementById(id)
  if (!el) return
  e.preventDefault()
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  el.focus({ preventScroll: true })
}
const Sec = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section className="ag-sec" id={id} tabIndex={-1} aria-labelledby={`h-${id}`}><h2 id={`h-${id}`}>{title}</h2>{children}</section>

function Sheet({ item: e, now }: { item: Item; now: Moment }) {
  const today = now.date, last = overnight(e, now)
  useTitle(e.title)
  const [params, setParams] = useSearchParams(), { key, state } = useLocation(), navigate = useNavigate()
  const asked = params.get('dia') ?? '', first = openDay(e, now)!
  // Um dia que já passou, ou nenhum: abre no próximo em que acontece.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) && (asked >= today || asked === last?.date) ? asked : first
  const change = (day: string) => { const p = new URLSearchParams(window.location.search); p.set('dia', day); setParams(p, { replace: true, preventScrollReset: true, state }) }
  const [mode, setMode] = useState<(typeof modes)[number][0]>('transit'), [picking, setPicking] = useState(false), [said, setSaid] = useState('')
  const kept = useKept().find(k => k.id === e.id), opener = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (!said) return; const timer = setTimeout(() => setSaid(''), 5000); return () => clearTimeout(timer) }, [said])
  const days = useRef<HTMLDivElement>(null)
  useEffect(() => { const box = days.current, on = box?.querySelector<HTMLElement>('[aria-pressed=true]'); if (box && on) box.scrollLeft = on.offsetLeft - box.offsetLeft - 18 }, [])

  const origin = originOf(lastHere()), far = farText(e, origin), a = answer(e, d, now), options = dayOptions(e, d, today), tips = tipsOf(e, d, today)
  const maps = e.lat !== undefined && e.lng !== undefined ? `https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}&travelmode=${mode}` : undefined
  const day = occurs(e, d) ? d : nextDay(e, d) ?? first, time = hoursOn(e, day)
  const when = last?.date === day ? overnightText(e, last) : whenLine(e, day), box = whenBox(e, today), book = fresh(e.book, e, today)
  const link = `${window.location.origin}${import.meta.env.BASE_URL}agenda/${e.id}/?dia=${day}`
  const place = e.guide?.startsWith('museu/') ? `/museus#${e.guide.slice(6)}` : e.guide && `/lugar/${e.guide}`
  const checked = e.checked === null ? null : brDate(e.checked?.date ?? agenda.checked ?? agenda.updated)
  const parts = [['resumo', 'Resumo'], tips.length > 0 && ['dicas', 'Dicas'], ['datas', 'Datas'], place && ['lugar', 'O lugar'], maps && ['como', 'Como ir'], ['fonte', 'Fonte']].filter((p): p is [string, string] => !!p)
  const plain = (t?: string) => t?.toLowerCase().replace(/\.$/, ''), samePrice = plain(e.priceNote) === plain(e.price)
  const reading = useSpy(parts.map(p => p[0]))

  const up = `/agenda${d === today ? '' : `?dia=${d}`}`
  const back = () => (key === 'default' ? navigate(up) : navigate(-1))
  const calendar = () => { saveBlob(textFile(`${e.id}-${day}.ics`, 'text/calendar', icsOf(e, day, link, new Date()))); setSaid(`Arquivo para o calendário: ${shortDay(day)}${e.daysUnknown ? ', dia inteiro. Confirme o dia na página oficial' : time ? `, ${time}` : ', dia inteiro (horário não publicado)'}.`) }
  return (
    <article className="ag ag-ficha">
      <div className="wrap ph-bar">
        <button type="button" className="back" onClick={back} aria-label="Voltar para a Agenda"><Icon name="back" /></button>
        {/* De uma lista da Agenda, a trilha volta a ela como estava. */}
        <nav aria-label="Localização no guia" className="crumbs"><span><Link to={up} onClick={ev => { if (state?.list && key !== 'default') { ev.preventDefault(); navigate(-1) } }}>Agenda</Link></span><span className="crumb-here"><i aria-hidden="true">/</i>{e.title}</span></nav>
      </div>
      <EventPhoto item={e} big />
      <div className="wrap"><div className="ag-in">
        <EventCredit item={e} />
        <h1>{e.title}</h1>
        <p className="ag-sub">{[typeTitle(e.type), e.zone, far, kidsFor(e, day) && 'bom com crianças'].filter(Boolean).join(' · ')}</p>
        <div className={`ag-answer ag-${a.tone}`} aria-live="polite">{a.text}{a.note && <small>{a.note}</small>}</div>

        {options.length > 0 && <><p className="label" id="ag-outro">Outro dia? Toque para trocar</p>
        <div className="ag-next" role="group" aria-labelledby="ag-outro" ref={days}>
          {options.map(o => (o.off ? <span key={o.date}><b>{shortDay(o.date)}</b><i className="sr">: </i>não há</span>
            : <button key={o.date} type="button" aria-pressed={o.date === d} onClick={() => change(o.date)}><b>{shortDay(o.date)}</b>{dayText(e, o, 'sem horário')}</button>))}
        </div></>}

        <div className="ag-quadro">
          <a href="#datas" onClick={down('datas')}><span>Quando</span><b>{box.text}</b>{box.note && <small>{box.note}</small>}</a>
          <a href={tips.length ? '#dicas' : '#resumo'} onClick={down(tips.length ? 'dicas' : 'resumo')}><span>Quanto custa</span><b>{e.price ?? 'Preço não publicado'}</b>{e.priceNote && e.priceNote.length <= 40 && !samePrice ? <small>{e.priceNote}</small> : !e.price && <small>Não está na agenda do guia: veja na página oficial</small>}</a>
          <a href={maps ? '#como' : '#resumo'} onClick={down(maps ? 'como' : 'resumo')}><span>Onde</span><b>{e.spot}</b><small>{[e.zone, far].filter(Boolean).join(' · ')}</small></a>
          <a href={tips.length ? '#dicas' : '#fonte'} onClick={down(tips.length ? 'dicas' : 'fonte')}><span>Reservar</span><b>{book ? 'Depende do dia' : 'Sem informação'}</b><small>{book ? 'Veja em Dicas' : 'A agenda do guia não diz se precisa reservar'}</small></a>
        </div>
        <div className="acts">
          <button type="button" className="btn" ref={opener} onClick={() => setPicking(true)}><Icon name="bag" />{kept ? `Na minha viagem: ${shortDay(kept.date)}` : 'Pôr na minha viagem'}</button>
          <div className="acts-round">
            <SaveButtons id={`agenda/${e.id}`} name={e.title} />
            <ShareButton title={e.title} text={[e.title, when, e.place].join('\n')} link={link} />
            {maps && <a className="btn btn-quiet" href="#como" onClick={down('como')}><Icon name="pin" />Como ir</a>}
            <button type="button" className="btn btn-quiet" onClick={calendar}><Icon name="calendar" />Calendário</button>
          </div>
        </div>
      </div></div>

      <nav className="ag-rail" aria-label="Nesta página"><div className="wrap"><div className="ag-in">{parts.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={reading === id ? 'true' : undefined} onClick={down(id)}>{label}</a>)}</div></div></nav>
      <div className="wrap"><div className="ag-in">
        <Sec id="resumo" title="Resumo">
          <p>{e.text}</p>
          <p>Acontece {e.where ?? `em ${e.place}`}{far && `, a ${far}${origin.mine ? ' de onde você está' : ''}`}. {e.free ? 'A entrada é grátis.' : e.price ? `O ingresso custa ${e.price}.` : 'O preço não está na agenda do guia: veja na página oficial.'}</p>
        </Sec>
        {tips.length > 0 && <Sec id="dicas" title="Dicas"><ul className="ag-tips">{tips.map(t => <li key={t}>{t}</li>)}</ul></Sec>}
        <Sec id="datas" title="Datas e horários">
          <ul className="ag-dates">{dateRows(e, options, today).map(r => <li key={r.label} className={r.off ? 'off' : undefined}><span>{r.label}</span>{r.off ? <span>{r.text}</span> : <b>{r.text}</b>}</li>)}</ul>
          <p className="ag-fine">{checked ? `${e.timeNote && !time ? `${fresh(e.timeNote, e, today)} ` : ''}Conferido na página oficial em ${checked}.` : 'A página oficial não pôde ser conferida: confirme antes de ir.'}</p>
        </Sec>
        {place && (
          <Sec id="lugar" title="O lugar">
            <p>{e.guideLead ?? 'Acontece em'} <b>{e.guideName ?? e.spot}</b>, que {e.guideIn ? `está na ficha «${e.guideIn}» do guia` : 'tem ficha completa no guia'}, com a história, o que ver e as dicas.</p>
            <div className="ag-row"><Link className="btn btn-quiet" to={place}>Ver a ficha do lugar<Icon name="arrow" /></Link></div>
          </Sec>
        )}
        {maps && (
          <Sec id="como" title="Como ir">
            <p className="ag-fine">{[e.place, far && `${far}${origin.mine ? ' de onde você está' : ''}`].filter(Boolean).join(' · ')}</p>
            <div className="ag-row" role="group" aria-label="Como você quer ir?">{modes.map(([m, label]) => <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>{label}</button>)}</div>
            <div className="ag-row"><a className="btn" href={maps} target="_blank" rel="noreferrer">Abrir o caminho no Google Maps</a></div>
            <p className="ag-fine">O caminho começa de onde você está. Abrir o mapa não fecha o guia: ele fica aberto nesta mesma ficha, à sua espera. Para voltar, saia do mapa e toque de novo no guia, como você faz para voltar do WhatsApp.</p>
          </Sec>
        )}
        <Sec id="fonte" title="Fonte">
          <p className="ag-fine">{e.org && `${e.org}. `}{checked ? `Conferido pelo guia em ${checked}. ` : 'Não conferido na página oficial. '}<a href={e.url} target="_blank" rel="noreferrer">Abrir a página oficial</a> (abre numa tela à parte, em catalão ou espanhol; o guia continua aberto nesta ficha).</p>
        </Sec>
      </div></div>

      {picking && <Suspense fallback={null}><PickDay item={e} seen={day} today={today} close={text => { setPicking(false); if (text) setSaid(text); opener.current?.focus() }} /></Suspense>}
      <div role="status">{said && <p className="ag-toast">{said}</p>}</div>
    </article>
  )
}

/** A parte da ficha que está sendo lida. */
function useSpy(ids: string[]) {
  const [now, setNow] = useState(ids[0]), list = ids.join()
  useEffect(() => {
    const look = () => {
      const end = scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      const at = list.split(',').filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) <= 190).at(-1)
      setNow(end ? list.split(',').at(-1)! : at ?? list.split(',')[0])
    }
    look()
    addEventListener('scroll', look, { passive: true })
    return () => removeEventListener('scroll', look)
  }, [list])
  return now
}
