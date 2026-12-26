import { costText } from '../engine'
import type { Plan, Trip } from '../types'
import { Legend, StateMark, Warns, dur, howName, legExtra, longDate, placeName } from './common'

/** Versão para papel: todos os dias, sem controles. Escondida na tela. */
export default function PrintView({ trip, plan, summary, end }: { trip: Trip; plan: Plan; summary: string; end: string }) {
  return (
    <div className="mv-print">
      <h1>{trip.name}</h1>
      <p>{longDate(trip.date)}{end !== trip.date && ` a ${longDate(end)}`}. {summary}.</p>
      <p><strong>Custo da viagem (só ingressos, por adulto):</strong> {costText(plan.cost)}.</p>
      <Legend />
      <Warns list={plan.warns} />
      {plan.days.map(d => (
        <section key={d.i} className="mv-print-day">
          <h2>Dia {d.i + 1}: {d.label}</h2>
          <p>Saída de {d.from.nome}. {d.i === plan.days.length - 1 ? 'Destino final' : 'Pernoite'}: {d.to.nome}.</p>
          <p><strong>Custo do dia (só ingressos, por adulto):</strong> {costText(d.cost)}.</p>
          <Warns list={d.warns.filter(w => !w.stop)} />
          {!trip.days[d.i]?.stops.length && <p>Dia sem paradas.</p>}
          <ol>
            {d.rows.map((r, i) => (
              <li key={i}>
                <span className="mv-print-time">{r.start}–{r.end}</span>
                <div>
                  {r.type === 'leg' && <><p>{howName[r.how]}, {dur(r.min)}: {r.from} → {r.to} <StateMark state={r.state} /></p>{legExtra(r) && <p>{legExtra(r)}</p>}{r.detail && <p>{r.detail}</p>}</>}
                  {r.type === 'visit' && (
                    <>
                      <p><strong>{r.place.nome}</strong>, {dur(r.min)} <StateMark state={r.state} />{r.fora && ' · só por fora'}{r.fixed && ' · hora marcada'}{r.status && ` · ${r.status}`}</p>
                      <p>{r.open.text} <StateMark state={r.open.state} /></p>
                      <p>Ingresso: {r.cost.text}{!r.fora && r.place.preco.fonte ? ` (fonte: ${r.place.preco.fonte})` : ''}</p>
                      {r.booking && <p>Reserva: {r.booking}</p>}
                      <Warns list={d.warns.filter(w => w.stop === r.stop.k)} />
                    </>
                  )}
                  {r.type === 'lunch' && <p>Almoço, {dur(r.min)} <StateMark state={r.state} />. {r.text}</p>}
                  {r.type === 'free' && <p>Tempo livre, {dur(r.min)}. {r.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {trip.out.length > 0 && (
        <section>
          <h2>Ficou de fora</h2>
          <ul>{trip.out.map(o => <li key={o.p}><p><strong>{placeName(o.p)}</strong>: {o.why}</p></li>)}</ul>
        </section>
      )}
    </div>
  )
}
