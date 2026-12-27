import { KID_PRICE, costText, dayAdvice, optionPrice, usedMode } from '../engine'
import { dayLinks, linkText, modeName } from '../../gmaps'
import { lunchLine, mapDay } from '../export'
import type { Plan, Trip } from '../types'
import { CostBox, Legend, StateMark, Warns, baseLabel, dateRange, dur, inText, howName, legExtra, longDate, placeName } from './common'

/** Versão para papel: todos os dias, sem controles. Escondida na tela. */
export default function PrintView({ trip, plan, summary, end }: { trip: Trip; plan: Plan; summary: string; end: string }) {
  return (
    <div className="mv-print">
      <h1>{trip.name}</h1>
      <p>{dateRange(trip.date, end)}. {summary}.</p>
      <CostBox label="Ingressos da viagem" cost={plan.cost} days={plan.days} mode={usedMode(trip)} people={trip.people} kids={trip.kids} open />
      <Legend />
      <Warns list={plan.warns} />
      {plan.days.map(d => { const route = mapDay(trip, d), links = dayLinks(route); return (
        <section key={d.i} className="mv-print-day">
          <h2>Dia {d.i + 1}: {d.label}</h2>
          <p>Saída de {d.de ? d.de.nome : inText(d.from)}. {d.i === plan.days.length - 1 ? 'Destino final' : 'Pernoite'}: {baseLabel(d.to)}.{d.ate && ` Chegada do dia em ${d.ate.nome}.`}{d.mode !== trip.mode && ` Transporte deste dia: ${d.mode === 'carro' ? 'carro' : 'transporte público'}.`}</p>
          <p><strong>Ingressos do dia:</strong> {costText(d.cost)}.</p>
          {links.length > 0 && <p><strong>Abrir no Google Maps:</strong> {links.map((l, i) => <span key={l.href}>{i > 0 && '; '}<a href={l.href}>{links.length > 1 ? linkText(l, i, route) : `rota do dia, ${modeName[l.mode]}`}</a></span>)}.</p>}
          {dayAdvice(trip, d.i) && <p><strong>Conselho do roteiro:</strong> {dayAdvice(trip, d.i)}</p>}
          <Warns list={d.warns.filter(w => !w.stop)} />
          {!trip.days[d.i]?.stops.length && <p>Dia sem paradas.</p>}
          <ol>
            {d.rows.map((r, i) => (
              <li key={i}>
                <span className="mv-print-time">{r.start}–{r.end}</span>
                <div>
                  {r.type === 'leg' && <><p>{r.how === 'desconhecido' ? 'Trecho sem ligação conhecida' : `${howName[r.how]}, ${dur(r.min)}`}: {r.from} → {r.to} <StateMark state={r.state} /></p>{legExtra(r) && <p>{legExtra(r)}</p>}{r.detail && <p>{r.detail}</p>}{r.nota && <p>No roteiro: {r.nota}</p>}</>}
                  {r.type === 'visit' && (
                    <>
                      <p><strong>{r.place.nome}</strong>{r.status !== 'pulado' && `, ${dur(r.min)}`} <StateMark state={r.state} />{r.fora && ' · só por fora'}{r.fixed && ' · hora marcada'}{r.status && ` · ${r.status}`}</p>
                      {r.status !== 'pulado' && <>
                      <p>{r.open.text} <StateMark state={r.open.state} /></p>
                      <p>Ingresso: {r.cost.text}{!r.fora && r.place.preco.fonte ? ` (fonte: ${r.place.preco.fonte})` : ''}{!r.fora && <> <StateMark state={r.cost.state} /></>}{!!trip.kids && !r.fora && r.cost.eur !== 0 && ` ${KID_PRICE}`}</p>
                      {!!r.options?.length && <p>Opcionais pagos, fora da conta: {r.options.map(o => `${o.nome} (${optionPrice(o.eur)}${o.aberto ? `; ${o.aberto}` : ''})`).join('; ')}</p>}
                      {r.booking && <p>Reserva: {r.booking.replace(/^Reserva (\S)/, (_, c: string) => c)}</p>}
                      {r.roteiro && <p>No roteiro: {r.roteiro}</p>}
                      <Warns list={d.warns.filter(w => w.stop === r.stop.k)} /></>}
                    </>
                  )}
                  {r.type === 'lunch' && <p>{lunchLine(r.text, dur(r.min))} <StateMark state={r.state} /></p>}
                  {r.type === 'act' && <p>{r.text}{r.min > 0 && ` (${dur(r.min)})`} <StateMark state={r.state} /></p>}
                  {r.type === 'free' && <p>Tempo livre, {dur(r.min)}.{r.text !== 'Tempo livre' && ` ${r.text}`}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) })}
      {trip.out.length > 0 && (
        <section>
          <h2>Ficou de fora</h2>
          <ul>{trip.out.map(o => <li key={o.p}><p><strong>{placeName(o.p)}</strong>: {o.why}</p></li>)}</ul>
        </section>
      )}
    </div>
  )
}
