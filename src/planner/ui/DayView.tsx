import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Notice } from '../../components/Notice'
import { TransitSteps } from '../../components/TransitSteps'
import { Block8, Icon } from '../../components/ui'
import { addDay, addStop, autoMinutes, bases, isTime, mark, moveStop, optionPrice, organise, patchDay, patchStop, postpone, removeDay, removeStop, suggest, ticket } from '../engine'
import type { PlanDay, Trip } from '../types'
import AddPlace from './AddPlace'
import { CostBox, Draft, StateMark, Warns, baseName, dur, howName, legExtra, placeName, visitsOf, type Apply, type LegRow, type VisitRow } from './common'

export const stopDomId = (k: string) => `mv-stop-${k}`

/** Adia e diz para onde foi. Usado também no cartão de hoje. */
export const postponeStop = (apply: Apply, k: string, name: string) => {
  let to = -1
  return apply(t => { const next = postpone(t, k); to = next.days.findIndex(d => d.stops.some(s => s.k === k)); return next }, () => (to >= 0 ? `${name}: parada adiada para o dia ${to + 1}.` : `${name} não coube nos dias seguintes: está em “Ficou de fora”.`))
}

type Common = { trip: Trip; apply: Apply; readOnly: boolean; live: boolean; refocus: (id: string) => void }

export function Leg({ row }: { row: LegRow }) {
  return (
    <li className="mv-row mv-leg">
      <div className="mv-time">{row.start}</div>
      <div className="mv-body">
        <p className="mv-line"><strong>{howName[row.how] ?? 'Deslocamento'}, {dur(row.min)}</strong> <StateMark state={row.state} /></p>
        <p className="mv-sub">{row.from} → {row.to}</p>
        {legExtra(row) && <p className="mv-sub">{legExtra(row)}</p>}
        {(row.detail || row.alt) && (
          <details className="mv-more">
            <summary>Mais sobre este trecho</summary>
            <TransitSteps options={row.opcoes} />
            {row.detail && <p>{row.detail}</p>}
            {row.alt && <p>{row.alt}</p>}
          </details>
        )}
      </div>
    </li>
  )
}

function Visit({ row, n, index, count, day, trip, apply, readOnly, live, refocus }: Common & { row: VisitRow; n: number; index: number; count: number; day: PlanDay }) {
  const { stop, place } = row
  const k = stop.k
  const move = (to: number, btn: string) => {
    if (apply(t => moveStop(t, k, day.i, to, true), `${place.nome}: agora é a parada ${to + 1}. A ordem ficou bloqueada, para reorganizar não a desfazer.`)) refocus(`mv-${btn}-${k}`)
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
    const c = ticket(place.id, out, day.date), m = out === fora ? row.min : autoMinutes(stop, trip.pace, out)
    return (
      <button type="button" aria-pressed={out === fora} onClick={() => see(out)}>
        <strong>{out ? 'Só por fora' : 'Entrar'}</strong>
        <span>{dur(m)} · {c.eur === 0 ? 'grátis' : optionPrice(c.eur).replace(' €', '\u00a0€')}</span>
      </button>
    )
  }
  const toggle = (s: 'feito' | 'pulado') => apply(t => mark(t, k, row.status === s ? null : s), row.status === s ? 'Marca retirada.' : `${place.nome}: ${s}.`)
  const tracking = !readOnly && (
    <div className="mv-track" role="group" aria-label={`Acompanhamento de ${place.nome}`}>
      <button type="button" className="chip" aria-pressed={row.status === 'feito'} onClick={() => toggle('feito')}><Icon name="check" />Feito</button>
      <button type="button" className="chip" aria-pressed={row.status === 'pulado'} onClick={() => toggle('pulado')}><Icon name="arrow" />Pular</button>
      {day.i < trip.days.length - 1 && row.status !== 'feito' && <button type="button" className="chip" onClick={() => { if (postponeStop(apply, k, place.nome)) refocus('mv-day-title') }}><Icon name="calendar" />Adiar</button>}
    </div>
  )
  return (
    <li id={stopDomId(k)} tabIndex={-1} className={`mv-row mv-visit ${row.status ? `mv-${row.status}` : ''}`}>
      <div className="mv-time"><Block8>{n}</Block8><span>{row.start}</span><small>{row.end}</small></div>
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
        {place.modo === 'ambos' && !readOnly && (
          <div className="mv-mode" role="group" aria-label={`Como ver ${place.nome}`}>{option(false)}{option(true)}</div>
        )}
        <p className="mv-line">{fora ? 'Parada' : 'Visita'} de {dur(row.min)} <StateMark state={row.state} /></p>
        {row.why && <p className="mv-sub">{row.why}</p>}
        <p className="mv-line mv-open">{row.open.text} <StateMark state={row.open.state} /></p>
        <Price place={place} cost={row.cost} fora={fora} options={row.options ?? []} />
        {row.booking && <p className="mv-line"><strong>Reserva:</strong> {row.booking}</p>}
        <Warns list={day.warns.filter(w => w.stop === k)} />
        {!readOnly && (live ? tracking : <details className="mv-more"><summary>Acompanhamento</summary>{tracking}</details>)}
        {!readOnly && (
          <div className="mv-controls">
            <button type="button" id={`mv-up-${k}`} className="mv-ico" aria-label={`Subir ${place.nome}`} disabled={index === 0} onClick={() => move(index - 1, 'up')}><Icon name="up" /></button>
            <button type="button" id={`mv-down-${k}`} className="mv-ico" aria-label={`Descer ${place.nome}`} disabled={index === count - 1} onClick={() => move(index + 1, 'down')}><Icon name="down" /></button>
            <details className="mv-edit">
              <summary aria-label={`Editar ${place.nome}`}><Icon name="sliders" />Editar</summary>
              <div className="mv-edit-in">
                <label className="mv-field"><span>Dia</span>
                  <select value={day.i} onChange={e => {
                    const to = Number(e.target.value)
                    if (apply(t => moveStop(t, k, to, t.days[to].stops.length, true), `${place.nome} foi para o dia ${to + 1}. A parada ficou bloqueada nele.`)) refocus('mv-day-title')
                  }}>
                    {trip.days.map((_, i) => <option key={i} value={i}>Dia {i + 1}</option>)}
                  </select>
                </label>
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
                  <button type="button" className="btn btn-quiet" onClick={() => { if (apply(t => removeStop(t, k), `${place.nome} saiu do dia. Está em “Ficou de fora”, se quiser repor.`)) refocus('mv-day-title') }}><Icon name="trash" />Remover</button>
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
function Price({ place, cost, fora, options }: { place: VisitRow['place']; cost: VisitRow['cost']; fora: boolean; options: NonNullable<VisitRow['options']> }) {
  const { texto, fonte } = place.preco
  return (
    <div className="mv-price">
      <p className="mv-line">
        <span className={`mv-tag ${cost.eur ? 'mv-tag-paid' : cost.eur === null ? 'mv-tag-unknown' : ''}`}>
          {fora && cost.eur === 0 ? 'grátis (só por fora)' : cost.text}
        </span>
        {!fora && fonte && <a href={fonte} target="_blank" rel="noreferrer">Fonte do preço</a>}
      </p>
      {!fora && texto && <p className="mv-sub">{texto}</p>}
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

function Suggestions({ title, list, onAdd }: { title: string; list: { p: string; why?: string }[]; onAdd: (p: string) => void }) {
  if (!list.length) return null
  return (
    <section className="mv-suggest">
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

export default function DayView(props: Common & { day: PlanDay; goDay: (i: number) => void }) {
  const { day, trip, apply, readOnly, goDay } = props
  const [adding, setAdding] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const i = day.i
  const raw = trip.days[i]
  const visits = visitsOf(day)
  const last = i === trip.days.length - 1
  const legMin = day.rows.reduce((n, r) => n + (r.type === 'leg' ? r.min : 0), 0)
  const inTrip = new Set(trip.days.flatMap(d => d.stops.map(s => s.p)))
  let tips: { p: string; why: string }[] = []
  if (!readOnly) { try { tips = suggest(trip, i).slice(0, 5) } catch { /* sem sugestões */ } }
  const choice = (raw.choice ?? []).filter(p => !inTrip.has(p))
  // O botão usado some depois da alteração: o foco vai para a parada nova ou para o título do dia.
  const toTitle = () => props.refocus('mv-day-title')
  const add = (p: string) => {
    let k = ''
    const ok = apply(t => { const next = addStop(t, p, i); k = next.days[i].stops.find(s => s.p === p)?.k ?? ''; return next }, `${placeName(p)} entrou no dia ${i + 1}.`)
    if (ok) props.refocus(k ? stopDomId(k) : 'mv-day-title')
    setAdding(false)
  }
  const atStops = day.warns.filter(w => w.stop && w.level === 'atencao' && visits.some(v => v.stop.k === w.stop))
  const elsewhere = day.warns.filter(w => !w.stop || !visits.some(v => v.stop.k === w.stop))
  let n = 0
  return (
    <section className="mv-day" aria-labelledby="mv-day-title">
      <header className="mv-day-head">
        <h2 id="mv-day-title" tabIndex={-1}>{day.label}</h2>
        <p className="mv-sub">Dia {i + 1} de {trip.days.length}. Saída de {day.from.nome}.</p>
        {readOnly || last ? (
          <p className="mv-line"><strong>{last ? 'Destino final:' : 'Onde se dorme:'}</strong> {day.to.nome}</p>
        ) : (
          <label className="mv-field mv-sleep"><span>Onde se dorme</span>
            <select value={raw.sleep} onChange={e => apply(t => patchDay(t, i, { sleep: e.target.value }), `Pernoite do dia ${i + 1}: ${baseName(e.target.value)}.`)}>
              {bases.map(b => <option key={b.id} value={b.id}>{b.nome}</option>)}
            </select>
          </label>
        )}
        <dl className="mv-totals">
          <div><dt>Visitas</dt><dd>{dur(day.visitMin)}</dd></div>
          <div><dt>Deslocamentos</dt><dd>{dur(legMin)}{day.driveMin > 0 && <small> {dur(day.driveMin)} ao volante</small>}</dd></div>
          <div><dt>Tempo livre</dt><dd>{dur(day.freeMin)}</dd></div>
          <div><dt>Horário</dt><dd>{visits.length || legMin ? `${day.start}–${day.end}` : '—'}</dd></div>
        </dl>
        <CostBox label="Ingressos do dia" cost={day.cost} days={[day]} />
        <Warns list={elsewhere} />
        {atStops.length > 0 && (
          <p className="mv-atstops"><strong>Atenção nas paradas:</strong>{' '}
            {visits.filter(v => atStops.some(w => w.stop === v.stop.k)).map(v => (
              <button key={v.stop.k} type="button" className="mv-link" onClick={() => document.getElementById(stopDomId(v.stop.k))?.focus()}>{v.place.nome}</button>
            ))}
          </p>
        )}
        {!readOnly && (
          <div className="mv-day-actions">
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
      </header>

      {!raw.stops.length && (
        <Notice title="Este dia ainda está vazio.">{readOnly ? '' : 'Acrescente um lugar ou escolha uma das sugestões abaixo.'}</Notice>
      )}

      {day.rows.length > 0 && (
        <ol className="mv-rows">
          {day.rows.map((r, x) => {
            if (r.type === 'leg') return <Leg key={`leg-${x}`} row={r} />
            if (r.type === 'visit') {
              const index = raw.stops.findIndex(s => s.k === r.stop.k)
              return <Visit key={r.stop.k} {...props} row={r} n={++n} index={index} count={raw.stops.length} />
            }
            return (
              <li key={`${r.type}-${x}`} className={`mv-row mv-${r.type}`}>
                <div className="mv-time">{r.start}</div>
                <div className="mv-body">
                  <p className="mv-line"><strong>{r.type === 'lunch' ? 'Almoço' : 'Tempo livre'}, {dur(r.min)}</strong> {r.type === 'lunch' && <StateMark state={r.state} />}</p>
                  {r.text && <p className="mv-sub">{r.text}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {!readOnly && (
        <>
          <div className="mv-day-actions">
            <button type="button" className="btn" onClick={() => setAdding(true)}><Icon name="plus" />Acrescentar lugar</button>
            <button type="button" className="btn btn-quiet" disabled={raw.stops.length < 2 || raw.lock} onClick={() => apply(t => organise(t, i), `Dia ${i + 1} reorganizado.`)}>Reorganizar este dia</button>
          </div>
          {raw.lock && <p className="fine">O dia está bloqueado: desbloqueie para reorganizar.</p>}
          {!raw.stops.length && <Suggestions title="À escolha, segundo o roteiro" list={choice.map(p => ({ p }))} onAdd={add} />}
          <Suggestions title="Sugestões para este dia" list={tips.filter(s => raw.stops.length || !choice.includes(s.p))} onAdd={add} />
          {adding && <AddPlace trip={trip} day={i} onPick={add} onClose={() => setAdding(false)} />}
        </>
      )}
    </section>
  )
}
