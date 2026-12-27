import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DayRoute } from '../../components/GoogleMaps'
import { Notice } from '../../components/Notice'
import { TransitSteps } from '../../components/TransitSteps'
import { Block8, Icon } from '../../components/ui'
import { KID_PRICE, addDay, addStop, autoMinutes, bases, closedOn, dayAdvice, dropAct, fixes, freeOrder, keepOrder, museumPlaces, orderNote, places, stations, isTime, mark, moveStop, moveToDay, optionPrice, orderMode, orderNotes, organise, patchDay, patchStop, postpone, putOff, removeDay, removeStop, restore, suggest, ticket, usefulBases } from '../engine'
import { glue } from '../../lib'
import { mapDay } from '../export'
import type { Mode, PlanDay, State, Trip } from '../types'
import AddPlace from './AddPlace'
import { CostBox, Draft, Moves, QuietMark, StateMark, StatesLine, Warns, baseLabel, baseName, inText, dur, shortDate, howName, legExtra, placeName, visitsOf, type Apply, type LegRow, type VisitRow } from './common'

/** Na linha do dia, o que é seguro leva só o sinal; a palavra fica para o que é estimado, desconhecido ou mudado por você. */
const Mark = ({ state }: { state: State }) => (state === 'ajustado' ? <StateMark state={state} /> : <QuietMark state={state} />)

export const stopDomId = (k: string) => `mv-stop-${k}`

/** Adia e diz para onde foi. Usado também no cartão de hoje. */
export const postponeStop = (apply: Apply, k: string, name: string) => {
  let to = -1
  return apply(t => { const next = postpone(t, k); to = next.days.findIndex(d => d.stops.some(s => s.k === k)); return next }, () => (to >= 0 ? `${name}: parada adiada para o dia ${to + 1}.` : `${name} não coube nos dias seguintes: está em “Ficou de fora”.`))
}

type Fix = ReturnType<typeof fixes>[number]
/** Os avisos que dizem, na linha da parada, que ela não cabe assim. O do dia inteiro só aparece quando não há outro mais direto. */
const nofitOf = (day: PlanDay, k: string) => { const all = day.warns.filter(w => w.nofit && (w.stop ?? w.para) === k), own = all.filter(w => w.kind !== 'dia-longo'); return own.length ? own : all }

/** Passar para outro dia: uma lista do próprio aparelho, sem arrastar. O último item cria um dia novo no fim. */
function MoveDay({ trip, day, stop, name, apply, refocus }: Pick<Common, 'trip' | 'apply' | 'refocus'> & { day: PlanDay; stop: VisitRow['stop']; name: string }) {
  const shift = (i: number) => { const d = new Date(`${day.date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i - day.i); return shortDate(d.toISOString().slice(0, 10)) }
  return (
    <select className="mv-moveday" aria-label={`Passar ${name} para outro dia`} value="" onChange={e => {
      const to = Number(e.target.value)
      if (apply(t => moveToDay(t, stop.k, to), `${name} foi para o dia ${to + 1}${to === trip.days.length ? ', criado agora' : ''}. Fica nele mesmo se você reorganizar.${stop.at ? ` Confira a hora marcada (${stop.at}).` : ''}`)) refocus(neighbour(trip, day.i, stop.k))
    }}>
      <option value="" disabled>Outro dia…</option>
      {trip.days.map((_, i) => i !== day.i && <option key={i} value={i}>Dia {i + 1} · {shift(i)}{closedOn(trip, stop, i) ? ' (fechado)' : ''}</option>)}
      {trip.days.length < 21 && <option value={trip.days.length}>Num dia novo, no fim</option>}
    </select>
  )
}

type Common = { trip: Trip; apply: Apply; readOnly: boolean; live: boolean; refocus: (id: string) => void }

export function Leg({ row }: { row: LegRow }) {
  return (
    <li className="mv-row mv-leg">
      <div className="mv-time">{row.start}</div>
      <div className="mv-body">
        <p className="mv-line"><strong>{row.how === 'desconhecido' ? 'Trecho sem ligação conhecida' : `${howName[row.how] ?? 'Deslocamento'}, ${dur(row.min)}`}</strong> <Mark state={row.state} /></p>
        <p className="mv-sub">{row.from} → {row.to}</p>
        {legExtra(row) && <p className="mv-sub">{glue(legExtra(row))}</p>}
        {row.nota && <p className="mv-sub">No roteiro: {row.nota}</p>}
        <p className="mv-maplink"><a href={row.mapa} target="_blank" rel="noreferrer">Abrir no mapa<span className="sr">: {row.from} até {row.to}</span></a></p>
        {(row.detail || row.alt) && (
          <details className="mv-more">
            <summary>Mais sobre este trecho</summary>
            <TransitSteps options={row.opcoes} />
            {row.detail && <p>{row.detail}</p>}
            {row.alt && <p>{row.alt}</p>}
            <StatesLine />
          </details>
        )}
      </div>
    </li>
  )
}

/** Parada que ocupa o lugar desta depois que ela sai do dia, ou a lista das que saíram: o foco fica por perto e a tela não salta. */
const neighbour = (trip: Trip, i: number, k: string) => { const s = trip.days[i].stops, j = s.findIndex(x => x.k === k), n = s[j + 1]; return n ? stopDomId(n.k) : 'mv-putoff' }

function Visit({ row, n, index, count, day, trip, apply, readOnly, live, refocus, fix }: Common & { fix?: Fix; row: VisitRow; n: number; index: number; count: number; day: PlanDay }) {
  const { stop, place } = row
  const k = stop.k
  const move = (to: number, btn: string) => {
    if (apply(t => moveStop(t, k, day.i, to, true), `${place.nome}: agora é a parada ${to + 1}. Fica nesta posição mesmo se você reorganizar o dia.`)) refocus(`mv-${btn}-${k}`)
  }
  const setMin = (min?: number) => apply(t => patchStop(t, k, { min }), min ? `Duração de ${place.nome}: ${dur(min)}.` : `Duração automática para ${place.nome}.`)
  const clamp = (v: number) => Math.min(1440, Math.max(5, Math.round(v)))
  const fora = !!row.fora
  // A escolha nova vale mais do que uma duração escrita antes: ela sai, e dá para desfazer.
  const see = (out: boolean) => {
    if (out === fora) return
    apply(t => patchStop(t, k, { fora: out, min: undefined }), `${place.nome}: ${out ? 'só por fora' : 'entrar'}.${stop.min ? ' A duração escolhida à mão foi retirada.' : ''}`)
  }
  const option = (out: boolean) => {
    const c = ticket(place.id, out, day.date), m = out === fora ? row.min : autoMinutes(stop, trip.pace, out, trip)
    return (
      <button type="button" aria-pressed={out === fora} onClick={() => see(out)}>
        <strong>{out ? 'Só por fora' : 'Entrar'}</strong>
        <span>{dur(m)} · {c.eur === 0 ? 'grátis' : optionPrice(c.eur).replace(' €', '\u00a0€')}</span>
      </button>
    )
  }
  const remove = () => { if (apply(t => removeStop(t, k), `${place.nome} saiu do dia. Está em “Ficou de fora”, se quiser repor.`)) refocus(neighbour(trip, day.i, k)) }
  const nofit = nofitOf(day, k), mover = !readOnly && row.status !== 'feito' && <MoveDay trip={trip} day={day} stop={stop} name={place.nome} apply={apply} refocus={refocus} />
  const toggle = (s: 'feito' | 'pulado') => apply(t => mark(t, k, row.status === s ? null : s), row.status === s ? 'Marca retirada.' : `${place.nome}: ${s}.`)
  const tracking = !readOnly && (
    <div className="mv-track" role="group" aria-label={`Acompanhamento de ${place.nome}`}>
      <button type="button" className="chip" aria-pressed={row.status === 'feito'} onClick={() => toggle('feito')}><Icon name="check" />Feito</button>
      <button type="button" className="chip" aria-pressed={row.status === 'pulado'} onClick={() => toggle('pulado')}><Icon name="skip" />Pular</button>
      {day.i < trip.days.length - 1 && row.status !== 'feito' && <button type="button" className="chip" onClick={() => { if (postponeStop(apply, k, place.nome)) refocus(neighbour(trip, day.i, k)) }}><Icon name="later" />Adiar</button>}
    </div>
  )
  return (
    <li id={stopDomId(k)} tabIndex={-1} className={`mv-row mv-visit ${row.status ? `mv-${row.status}` : ''}`}>
      <div className="mv-time"><Block8>{n}</Block8>{row.status !== 'pulado' && <><span>{row.start}</span><small>{row.end}</small></>}</div>
      <div className="mv-body">
        <h3><Link to={place.url}>{place.nome}</Link></h3>
        {(row.fixed || stop.lock || row.status || fora) && (
          <p className="mv-badges">
            {fora && <span className="mv-badge">Só por fora</span>}
            {row.status && <span className="mv-badge mv-badge-status">{row.status === 'feito' ? 'Feito' : 'Pulado'}</span>}
            {row.fixed && <span className="mv-badge">Hora marcada</span>}
            {stop.lock && <span className="mv-badge"><Icon name="lock" />Bloqueada</span>}
          </p>
        )}
        {nofit.length > 0 && (
          <div className="mv-nofit">
            {nofit.map(w => <p key={w.nofit}><strong>{w.nofit!.slice(0, w.nofit!.indexOf(':') + 1)}</strong>{w.nofit!.slice(w.nofit!.indexOf(':') + 1)}</p>)}
            {!readOnly && (
              <div className="mv-nofit-do" role="group" aria-label={`O que fazer com ${place.nome}`}>
                {fix?.actions.filter(() => !fix.last).map(a => <button key={a.label} type="button" className="btn" onClick={() => { if (apply(() => a.trip, a.done)) refocus(a.trip.days[day.i]?.stops.some(s => s.k === k) ? stopDomId(k) : neighbour(trip, day.i, k)) }}>{a.label.replace(`${place.nome} `, '')}</button>)}
                {row.fixed && <button type="button" className="btn btn-quiet" onClick={() => apply(t => patchStop(t, k, { at: undefined }), `Hora marcada de ${place.nome} retirada.`)}>Tirar a hora marcada</button>}
                {mover}
                <button type="button" className="btn btn-quiet" aria-label={`Tirar ${place.nome} do dia`} onClick={remove}><Icon name="trash" />Tirar</button>
              </div>
            )}
          </div>
        )}
        {row.roteiro && row.status !== 'pulado' && <p className="mv-sub">No roteiro: {row.roteiro}</p>}
        {row.status === 'pulado' ? <p className="mv-sub">Você pulou esta parada: ela não conta no horário nem nos ingressos.</p> : <>
        {place.modo === 'ambos' && !readOnly && (
          <div className="mv-mode" role="group" aria-label={`Como ver ${place.nome}`}>{option(false)}{option(true)}</div>
        )}
        <p className="mv-line">{fora ? 'Parada' : 'Visita'} de {dur(row.min)} <Mark state={row.state} /></p>
        {row.why && <p className="mv-sub">{row.why}</p>}
        <p className="mv-line mv-open">{row.open.text} <Mark state={row.open.state} /></p>
        <Price place={place} cost={row.cost} fora={fora} options={row.options ?? []} kids={trip.kids} />
        {row.booking && <p className="mv-line"><strong>Reserva:</strong> {row.booking.replace(/^Reserva (\S)/, (_, c: string) => c)}</p>}
        <Warns list={day.warns.filter(w => w.stop === k && !nofit.includes(w))} />
        </>}
        {!readOnly && (live ? tracking : <details className="mv-more"><summary>Acompanhamento</summary>{tracking}</details>)}
        {!readOnly && (
          <div className="mv-controls">
            <button type="button" id={`mv-up-${k}`} className="mv-ico" aria-label={`Subir ${place.nome}`} disabled={index === 0} onClick={() => move(index - 1, 'up')}><Icon name="up" /></button>
            <button type="button" id={`mv-down-${k}`} className="mv-ico" aria-label={`Descer ${place.nome}`} disabled={index === count - 1} onClick={() => move(index + 1, 'down')}><Icon name="down" /></button>
            {!nofit.length && mover}
            <details className="mv-edit">
              <summary aria-label={`Editar ${place.nome}`}><Icon name="edit" />Editar</summary>
              <div className="mv-edit-in">
                <div className="mv-field">
                  <label htmlFor={`mv-min-${k}`}>Duração (min)</label>
                  <div className="mv-step">
                    <button type="button" className="mv-ico" aria-label="Menos 15 minutos" onClick={() => setMin(clamp((stop.min ?? row.min) - 15))}>−</button>
                    <Draft id={`mv-min-${k}`} type="number" inputMode="numeric" min={0} max={1440} step={15} placeholder={`auto: ${row.min}`}
                      value={stop.min ? String(stop.min) : ''} onCommit={v => setMin(v && Number(v) > 0 ? clamp(Number(v)) : undefined)} />
                    <button type="button" className="mv-ico" aria-label="Mais 15 minutos" onClick={() => setMin(clamp((stop.min ?? row.min) + 15))}>+</button>
                  </div>
                </div>
                {!fora && <div className="mv-field">
                  <label htmlFor={`mv-at-${k}`}>Hora marcada</label>
                  <div className="mv-step">
                    <Draft id={`mv-at-${k}`} type="time" delay={900} value={stop.at ?? ''} valid={v => v === '' || isTime(v)}
                      onCommit={v => apply(t => patchStop(t, k, { at: v || undefined }), v ? `Hora marcada: ${v}.` : 'Hora marcada retirada.')} />
                    {stop.at && <button type="button" className="mv-ico" aria-label="Apagar a hora marcada" onClick={() => apply(t => patchStop(t, k, { at: undefined }), 'Hora marcada retirada.')}><Icon name="close" /></button>}
                  </div>
                </div>}
                <div className="mv-edit-actions">
                  <button type="button" className="chip" aria-pressed={!!stop.lock} onClick={() => apply(t => patchStop(t, k, { lock: stop.lock ? undefined : true }), stop.lock ? 'Parada desbloqueada.' : 'Parada bloqueada: reorganizar não a muda de dia.')}>
                    <Icon name={stop.lock ? 'lock' : 'unlock'} />{stop.lock ? 'Bloqueada' : 'Bloquear'}
                  </button>
                  <button type="button" className="btn btn-quiet" onClick={remove}><Icon name="trash" />Remover</button>
                </div>
              </div>
            </details>
          </div>
        )}
      </div>
    </li>
  )
}

/** Selo de custo de uma parada, com a frase do guia e a fonte. */
function Price({ place, cost, fora, options, kids }: { place: VisitRow['place']; cost: VisitRow['cost']; fora: boolean; options: NonNullable<VisitRow['options']>; kids?: number }) {
  const { texto, fonte } = place.preco
  return (
    <div className="mv-price">
      <p className="mv-line">
        <span className={`mv-tag ${cost.eur ? 'mv-tag-paid' : cost.eur === null ? 'mv-tag-unknown' : ''}`}>
          {fora && cost.eur === 0 ? 'grátis (só por fora)' : cost.text}
        </span>
        {!fora && <Mark state={cost.state} />}
        {!fora && (cost.fonte ?? fonte) && <a href={cost.fonte ?? fonte!} target="_blank" rel="noreferrer">Fonte do preço</a>}
      </p>
      {!!kids && !fora && cost.eur !== 0 && <p className="mv-sub">{KID_PRICE}</p>}
      {/* onde a entrada é livre, a lista das atrações de dentro já traz cada preço na data */}
      {!fora && texto && !(place.modo === 'livre' && options.length) && <p className="mv-sub">{texto}</p>}
      {options.length > 0 && (
        <details className="mv-more">
          <summary>{options.length} {options.length === 1 ? 'atração paga opcional' : 'atrações pagas opcionais'}, fora da conta</summary>
          <ul className="mv-options-list">
            {options.map(o => (
              <li key={o.nome}>
                <strong>{o.nome}</strong>: {optionPrice(o.eur)}{o.aberto && `. ${o.aberto}`}.{' '}{o.texto && <small>{o.texto}</small>}
                {o.fonte && <a href={o.fonte} target="_blank" rel="noreferrer">Fonte<span className="sr"> do preço: {o.nome}</span></a>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

function Suggestions({ title, list, onAdd, id }: { id?: string; title: string; list: { p: string; why?: string }[]; onAdd: (p: string) => void }) {
  if (!list.length) return null
  return (
    <section className="mv-suggest" id={id} tabIndex={-1}>
      <h3>{title}</h3>
      <ul>
        {list.map(s => (
          <li key={s.p}>
            <span><strong>{placeName(s.p)}</strong>{s.why && <small>{s.why}</small>}</span>
            <button type="button" className="btn btn-quiet" aria-label={`Acrescentar ${placeName(s.p)}`} onClick={() => onAdd(s.p)}><Icon name="plus" />Acrescentar</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** O que saiu deste dia: adiado (e para onde foi), pulado ou retirado, com o caminho de volta. */
export function PutOff({ trip, i, apply, goDay, of }: { /** Diz o dia no título, quando há vários */ of?: boolean; trip: Trip; i: number; apply: Apply; goDay: (i: number) => void }) {
  const list = putOff(trip, i)
  return (
    <section id={of ? undefined : 'mv-putoff'} className="mv-out mv-putoff" tabIndex={-1} aria-labelledby={`mv-putoff-${i}`} hidden={!list.length}>
      <h3 id={`mv-putoff-${i}`}>Adiadas e puladas{of && ` do dia ${i + 1}`}</h3>
      <ul>
        {list.map(x => {
          const name = placeName(x.p), back = (fn: (t: Trip) => Trip) => apply(fn, `${name} voltou ao dia ${i + 1}.`)
          return (
            <li key={x.k ?? x.p}>
              <span><strong>{name}</strong><small>{x.to !== undefined ? `Foi para o dia ${x.to + 1}.` : x.k ? 'Pulada.' : x.why}</small></span>
              <span className="mv-out-actions">
                {x.to !== undefined && <button type="button" className="btn btn-quiet" aria-label={`Ver o dia ${x.to + 1}, para onde foi ${name}`} onClick={() => goDay(x.to!)}>Ver o dia {x.to + 1}</button>}
                <button type="button" className="btn btn-quiet" aria-label={`Trazer ${name} de volta ao dia ${i + 1}`} onClick={() => back(t => (x.to !== undefined ? moveStop(t, x.k!, i, t.days[i].stops.length) : x.k ? mark(t, x.k, null) : restore(t, x.p, t.out.find(o => o.p === x.p)?.why === x.why && t.out.find(o => o.p === x.p)?.d === i ? undefined : i)))}>Trazer de volta</button>
                {x.k && x.to === undefined && i < trip.days.length - 1 && <button type="button" className="btn btn-quiet" aria-label={`Adiar ${name}`} onClick={() => postponeStop(apply, x.k!, name)}>Adiar</button>}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function DayView(props: Common & { hoje: string; day: PlanDay; goDay: (i: number) => void }) {
  const { day, trip, apply, readOnly, goDay } = props
  const [adding, setAdding] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const i = day.i
  const raw = trip.days[i]
  const visits = visitsOf(day)
  const last = i === trip.days.length - 1
  const legMin = day.rows.reduce((n, r) => n + (r.type === 'leg' ? r.min : 0), 0)
  // horários que não fecham: as saídas concretas, já experimentadas pelo motor
  const past = day.date < props.hoje
  const trouble = useMemo(() => {
    if (readOnly || past) return { list: [], order: false }
    try {
      const list = fixes(trip, i, props.hoje), r = list.length ? organise(trip, i, props.hoje) : trip, order = r !== trip
      // não propõe tirar o que a nova ordem resolve
      const still = order ? fixes(r, i, props.hoje) : list
      return { list: list.map(f => (f.last && !still.some(x => x.k === f.k) ? { ...f, actions: [] } : f)), order }
    } catch { return { list: [], order: false } }
  }, [trip, i, readOnly, past, props.hoje])
  const reorder = () => {
    let same = false, keeps = false, left: ReturnType<typeof fixes> = [], note = ''
    apply(t => { const r = organise(t, i, props.hoje); same = r === t; keeps = same && !!orderNote(t, i); left = fixes(r, i, props.hoje); note = orderNote(r, i) ?? ''; return r }, () => {
      const how = left.map(f => f.actions[0].label).join('; ')
      return `${keeps && !left.length ? `Dia ${i + 1}: a ordem já é a menor mudança que resolve os horários de agora.` : same ? (left.length ? `A ordem não resolve os horários do dia ${i + 1}.` : `Nada mudou: nenhuma outra ordem resolve os horários do dia ${i + 1}, sem mexer no que você marcou ou bloqueou.`) : `Dia ${i + 1}: ${note || 'voltou à sua ordem, que não tem conflito de horário.'}`}${how ? ` ${same ? 'O que resolve' : 'Ainda falta'}: ${how}. Os botões estão na linha de cada parada.` : ''}`
    })
  }
  const inTrip = new Set(trip.days.flatMap(d => d.stops.map(s => s.p)))
  let tips: { p: string; why: string }[] = []
  if (!readOnly) { try { tips = suggest(trip, i).slice(0, 5) } catch { /* sem sugestões */ } }
  const choice = (raw.choice ?? []).filter(p => !inTrip.has(p))
  const jump = (k: string) => document.getElementById(stopDomId(k))?.focus()
  // O botão usado some depois da alteração: o foco vai para a parada nova ou para o título do dia.
  const toTitle = () => props.refocus('mv-day-title')
  const add = (p: string) => {
    let k = ''
    const ok = apply(t => { const next = addStop(t, p, i); k = next.days[i].stops.find(s => s.p === p)?.k ?? ''; return next }, `${placeName(p)} entrou no dia ${i + 1}.`)
    if (ok) props.refocus(k ? stopDomId(k) : 'mv-day-title')
    setAdding(false)
  }
  const atStops = day.warns.filter(w => w.stop && w.level === 'atencao' && visits.some(v => v.stop.k === w.stop))
  const tight = visits.filter(v => !v.status && nofitOf(day, v.stop.k).length), told = new Set(tight.flatMap(v => nofitOf(day, v.stop.k)))
  const elsewhere = day.warns.filter(w => !told.has(w)).filter(w => !w.stop || !visits.some(v => v.stop.k === w.stop))
  const useful = usefulBases(trip), advice = dayAdvice(trip, i)
  // a parada que mudou de dia é explicada nos dois: de onde saiu e aonde chegou
  const moved = useMemo(() => orderNotes(trip).filter(x => x.day === i || x.from === i), [trip, i]), byRoute = orderMode(trip) === 'rota' && !raw.pedida
  // partida e chegada do dia: qualquer lugar do guia. Os de Barcelona só substituem a casa, por isso só aparecem num dia que começa (ou acaba) em Barcelona.
  const fromBase = i ? trip.days[i - 1].sleep : trip.from, toBase = last ? trip.to : raw.sleep
  const points = useMemo(() => [...places, ...museumPlaces].sort((a, b) => a.nome.localeCompare(b.nome, 'pt')), [])
  const point = (key: 'de' | 'ate', label: string, base: string) => {
    // no primeiro e no último dia, o ponto escolhido para a viagem (em Ajustes) vale enquanto o dia não tiver o seu
    const whole = (key === 'de' ? i === 0 : last) ? trip[key] : undefined, home = whole && (base === 'barcelona' || !(points.find(p => p.id === whole) ?? stations.find(p => p.id === whole))?.bcn) ? `${placeName(whole)} (o da viagem)` : baseName(base)
    return (
      <label className="mv-field"><span>{label}</span>
        <select value={raw[key] ?? ''} onChange={e => apply(t => patchDay(t, i, { [key]: e.target.value || undefined }), `${label} do dia ${i + 1}: ${e.target.value ? placeName(e.target.value) : home}. Os horários foram recalculados.`)}>
          <option value="">{home}</option>
          {base === 'barcelona' && <optgroup label="Lugares do guia em Barcelona">{points.filter(p => p.bcn).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>}
          {base === 'barcelona' && <optgroup label="Estações">{stations.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>}
          <optgroup label="Lugares do guia pela Catalunha">{points.filter(p => !p.bcn).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>
        </select>
      </label>
    )
  }
  const modeName = (m: Mode) => (m === 'carro' ? 'Carro' : 'Transporte público')
  let n = 0
  return (
    <section className="mv-day" aria-labelledby="mv-day-title">
      <header className="mv-day-head">
        <h2 id="mv-day-title" tabIndex={-1}>{day.label}</h2>
        <p className="mv-sub">Dia {i + 1} de {trip.days.length}. Saída de {day.de ? day.de.nome : inText(day.from)}{day.ate ? `, chegada em ${day.ate.nome}` : ''}.</p>
        <DayRoute day={mapDay(trip, day)} of={`dia ${i + 1}`} label="Abrir este dia no Google Maps" fold />
        {readOnly || last ? (
          <p className="mv-line"><strong>{last ? 'Destino final:' : 'Onde se dorme:'}</strong> {baseLabel(day.to)}</p>
        ) : (
          <label className="mv-field mv-sleep"><span>Onde se dorme</span>
            <select value={raw.sleep} onChange={e => apply(t => patchDay(t, i, { sleep: e.target.value }), `Pernoite do dia ${i + 1}: ${baseName(e.target.value)}.`)}>
              {bases.filter(b => useful.includes(b.id)).map(b => <option key={b.id} value={b.id}>{baseLabel(b)}</option>)}
              <optgroup label="Outras bases">{bases.filter(b => !useful.includes(b.id)).map(b => <option key={b.id} value={b.id}>{b.nome}</option>)}</optgroup>
            </select>
          </label>
        )}
        {!readOnly && (
          <details className="mv-ends">
            <summary>Partida, chegada e transporte deste dia</summary>
            <div className="mv-ends-fields">
              {point('de', 'Partida', fromBase)}
              {point('ate', 'Chegada', toBase)}
              <label className="mv-field"><span>Transporte</span>
                <select value={raw.modo ?? ''} onChange={e => apply(t => patchDay(t, i, { modo: (e.target.value || undefined) as Mode | undefined }), `Transporte do dia ${i + 1}: ${e.target.value ? modeName(e.target.value as Mode).toLowerCase() : `o da viagem (${modeName(trip.mode).toLowerCase()})`}. Os trechos e os avisos foram recalculados.`)}>
                  <option value="">O da viagem ({modeName(trip.mode).toLowerCase()})</option>
                  <option value="carro">Carro</option><option value="tp">Transporte público</option>
                </select>
              </label>
            </div>
            <p className="fine">O percurso e os horários do dia contam a partir destes pontos, com este transporte. Entram os lugares do guia e três estações de Barcelona (Sants, França e Passeig de Gràcia). Endereço digitado e aeroporto não entram: para um hotel ou um restaurante, escolha o lugar do guia mais perto; para o aeroporto, veja a página “Do aeroporto a casa”.</p>
          </details>
        )}
        {readOnly && day.mode !== trip.mode && <p className="mv-line"><strong>Transporte deste dia:</strong> {modeName(day.mode).toLowerCase()}</p>}
        {moved.length > 0 && (
          <div className="notice notice-dica mv-moved" role="status">
            <strong>{byRoute ? 'Mudei a ordem para encurtar o percurso.' : moved.every(x => x.day === i && x.from === i) ? 'Mudei a ordem deste dia.' : 'Mudei paradas de dia.'}</strong> <Moves list={moved} />
            {!readOnly && <span className="actions"><button type="button" className="btn" onClick={() => apply(t => keepOrder(t), 'A viagem voltou à sua ordem, e o planejador não a muda mais sozinho. Os avisos de horário aparecem em cada parada.')}>Manter minha ordem</button></span>}
          </div>
        )}
        {raw.fixa && !readOnly && (
          <p className="fine mv-kept">Você escolheu manter a sua ordem. <button type="button" className="mv-link" onClick={() => apply(t => freeOrder(t, props.hoje), 'O planejador voltou a poder ajustar a ordem.')}>Deixar o planejador ajustar</button></p>
        )}
        <dl className="mv-totals">
          <div><dt>Visitas</dt><dd>{dur(day.visitMin)}</dd></div>
          <div><dt>Deslocamentos</dt><dd>{dur(legMin)}{day.driveMin > 0 && <small> {dur(day.driveMin)} ao volante</small>}</dd></div>
          <div><dt>Tempo livre</dt><dd>{dur(day.freeMin)}</dd></div>
          <div><dt>Horário</dt><dd>{visits.length || legMin ? `${day.start}–${day.end}` : '—'}</dd></div>
        </dl>
        <CostBox label="Ingressos do dia" cost={day.cost} days={[day]} people={trip.people} kids={trip.kids} />
        {advice && <Notice kind="dica" title="Conselho do roteiro">{advice}</Notice>}
        <Warns list={elsewhere} />
        {tight.length > 0 && (
          <section className="mv-fixes" aria-labelledby="mv-fixes-title">
            <h3 id="mv-fixes-title">{tight.length === 1 ? '1 parada não cabe' : `${tight.length} paradas não cabem`} neste dia</h3>
            <p>{readOnly ? 'O motivo está na linha de cada uma: ' : 'O motivo e o que fazer estão na linha de cada uma: '}{tight.map(v => <button key={v.stop.k} type="button" className="mv-link" onClick={() => jump(v.stop.k)}>{v.place.nome}</button>)}</p>
            {trouble.order && <p><button type="button" className="btn btn-quiet" onClick={reorder}>Mudar a ordem do dia</button></p>}
          </section>
        )}
        {atStops.some(w => !told.has(w)) && (
          <p className="mv-atstops"><strong>Atenção nas paradas:</strong>{' '}
            {visits.filter(v => atStops.some(w => w.stop === v.stop.k && !told.has(w))).map(v => (
              <button key={v.stop.k} type="button" className="mv-link" onClick={() => jump(v.stop.k)}>{v.place.nome}</button>
            ))}
          </p>
        )}
      </header>

      {!raw.stops.length && !raw.acts?.length && (
        <Notice title="Este dia ainda está vazio.">{readOnly ? '' : 'Acrescente um lugar ou escolha uma das sugestões abaixo.'}</Notice>
      )}

      {day.rows.length > 0 && (
        <ol className="mv-rows">
          {day.rows.map((r, x) => {
            if (r.type === 'leg') return <Leg key={`leg-${x}`} row={r} />
            if (r.type === 'visit') {
              const index = raw.stops.findIndex(s => s.k === r.stop.k)
              return <Visit key={r.stop.k} {...props} row={r} n={++n} index={index} count={raw.stops.length} fix={trouble.list.find(f => f.k === r.stop.k)} />
            }
            if (r.type === 'act') return (
              <li key={`act-${r.act.d}-${r.act.n}`} className="mv-row mv-act">
                <div className="mv-time">{r.start}{r.min > 0 && <small>{r.end}</small>}</div>
                <div className="mv-body">
                  <p className="mv-line"><strong>{r.text}</strong></p>
                  <p className="mv-sub">{r.min > 0 ? `${dur(r.min)}, segundo o roteiro.` : 'Do roteiro, sem duração definida.'} {!readOnly && <button type="button" className="mv-link" aria-label={`Tirar do dia: ${r.text}`} onClick={() => apply(t => dropAct(t, i, r.act.d, r.act.n), 'Atividade retirada do dia.')}>Tirar do dia</button>}</p>
                </div>
              </li>
            )
            return (
              <li key={`${r.type}-${x}`} className={`mv-row mv-${r.type}`}>
                <div className="mv-time">{r.start}</div>
                <div className="mv-body">
                  <p className="mv-line"><strong>{r.type === 'lunch' ? 'Almoço' : 'Tempo livre'}, {dur(r.min)}</strong> {r.type === 'lunch' && <Mark state={r.state} />}</p>
                  {r.text && r.text !== 'Tempo livre' && <p className="mv-sub">{r.text}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {!readOnly && <PutOff trip={trip} i={i} apply={apply} goDay={goDay} />}

      {!readOnly && (
        <>
          <div className="mv-day-actions">
            <button type="button" className="btn" onClick={() => setAdding(true)}><Icon name="plus" />Acrescentar lugar</button>
            <button type="button" className="btn btn-quiet" disabled={raw.stops.length < 2 || raw.lock || day.date < props.hoje} onClick={reorder}>Reorganizar este dia</button>
          </div>
          {raw.lock && <p className="fine">O dia está bloqueado: desbloqueie para reorganizar.</p>}
          {!raw.stops.length && <Suggestions title="À escolha, segundo o roteiro" list={choice.map(p => ({ p }))} onAdd={add} />}
          <Suggestions id="mv-suggest" title="Sugestões para este dia" list={tips.filter(s => raw.stops.length || !choice.includes(s.p))} onAdd={add} />
          {adding && <AddPlace trip={trip} day={i} onPick={add} onClose={() => setAdding(false)} />}
        </>
      )}
      {!readOnly && (
        <div className="mv-day-actions mv-day-manage">
          <button type="button" className="chip" aria-pressed={!!raw.lock} onClick={() => apply(t => patchDay(t, i, { lock: raw.lock ? undefined : true }), raw.lock ? 'Dia desbloqueado.' : 'Dia bloqueado: reorganizar não mexe nele.')}>
            <Icon name={raw.lock ? 'lock' : 'unlock'} />{raw.lock ? 'Dia bloqueado' : 'Bloquear dia'}
          </button>
          <button type="button" className="btn btn-quiet" disabled={trip.days.length >= 21} onClick={() => { if (apply(t => addDay(t, i), `Novo dia ${i + 2} criado.`)) { goDay(i + 1); toTitle() } }}><Icon name="plus" />Dia depois deste</button>
          <button type="button" id="mv-del-day" className="btn btn-quiet" disabled={trip.days.length <= 1} aria-expanded={confirming} onClick={() => setConfirming(!confirming)}><Icon name="trash" />Remover dia</button>
        </div>
      )}
      {confirming && (
        <div className="mv-confirm" role="group" aria-label="Confirmar remoção do dia">
          <p>Remover o dia {i + 1}? {raw.stops.length ? 'As paradas dele vão para “Ficou de fora”.' : 'Ele não tem paradas.'}</p>
          <button type="button" className="btn" onClick={() => { setConfirming(false); if (apply(t => removeDay(t, i), `Dia ${i + 1} removido.`)) { goDay(Math.max(0, i - 1)); toTitle() } }}>Remover</button>
          <button type="button" className="btn btn-quiet" onClick={() => { setConfirming(false); document.getElementById('mv-del-day')?.focus() }}>Cancelar</button>
        </div>
      )}
    </section>
  )
}
