/** "Em que dia?": a folha que põe uma atividade da Agenda em Minha viagem. Com viagem guardada, só os dias dela em que a atividade acontece. */
import { useEffect, useRef } from 'react'
import { addDays } from '../agenda'
import { cap, hoursOn, isSpecial, longDay, occurs, shortDay, span, statusFor, type Item } from '../agenda-view'
import { keep, unkeep, useKept } from '../agenda-store'
import { statusLabels } from '../agenda'
import { useTrips } from '../planner/store'
import type { Trip } from '../planner/types'

const endOf = (t: Trip) => addDays(t.date, Math.max(1, t.days.length) - 1)

export default function AgendaPickDay({ item: e, seen, today, close }: { item: Item; /** o dia aberto na ficha */ seen: string; today: string; close: (said?: string) => void }) {
  const box = useRef<HTMLDialogElement>(null), kept = useKept().find(k => k.id === e.id), trips = useTrips()
  useEffect(() => { const d = box.current; if (d && !d.open) d.showModal(); return () => d?.close() }, [])
  const can = (list: string[]) => list.filter(d => d >= today && occurs(e, d))
  // Viagens ainda por fazer cujas datas cruzam as da atividade.
  const ahead = trips.filter(t => /^\d{4}-\d{2}-\d{2}$/.test(t.date) && endOf(t) >= today)
  const groups = ahead.filter(t => t.date <= e.to && endOf(t) >= e.from).map(t => ({ trip: t, days: can(span(t.date, endOf(t))) }))
  const inTrips = groups.filter(g => g.days.length > 0)
  const loose = inTrips.length ? [] : can(span(today > e.from ? today : e.from, e.to)).slice(0, 10)
  if (!inTrips.length && occurs(e, seen) && !loose.includes(seen)) loose.unshift(seen)

  const put = (d: string, trip?: Trip) => {
    const time = hoursOn(e, d) ?? undefined
    keep({ id: e.id, date: d, title: e.title, ...(time && { time }), place: e.place, url: `/agenda/${e.id}` })
    close(`${trip ? 'Posto na sua viagem' : 'Posto em Minha viagem'} em ${shortDay(d)}${time ? ', com hora marcada' : e.daysUnknown ? '. Os dias e horários estão na página oficial: confirme antes de ir' : '. O horário não foi publicado: confirme antes de ir'}.`)
  }
  const option = (d: string, trip?: Trip) => {
    const s = statusFor(e, d)
    return (
      <button key={`${trip?.id}${d}`} type="button" className="ag-opt" aria-pressed={kept?.date === d} disabled={s !== 'anunciado'} onClick={() => put(d, trip)}>
        <b>{cap(longDay(d))}</b>{d === seen && ' · o dia que você estava vendo'}{kept?.date === d && ' · escolhido'}<br /><small>{s !== 'anunciado' ? statusLabels[s] : e.daysUnknown ? 'confirme na página oficial se há sessão neste dia' : hoursOn(e, d) ?? (isSpecial(e, d) ? 'horário especial de feriado' : 'horário não informado')}</small>
      </button>
    )
  }
  return (
    <dialog className="ag-sheet" ref={box} aria-labelledby="ag-em-que-dia" onClose={() => close()} onClick={ev => { if (ev.target === ev.currentTarget) close() }}>
      <div>
        <h2 id="ag-em-que-dia">Em que dia?</h2>
        {inTrips.map(g => <div key={g.trip.id}><p>Sua viagem «{g.trip.name}». {e.daysUnknown ? 'O guia só sabe o período desta atividade: confirme o dia na página oficial.' : 'Só aparecem os dias em que esta atividade acontece.'}</p>{g.days.map(d => option(d, g.trip))}</div>)}
        {!inTrips.length && (
          <>
            {ahead.length > 0 && <p>Esta atividade não acontece nos dias da sua viagem.</p>}
            {loose.length > 0 && <p>{ahead.length ? 'Se quiser guardar mesmo assim, escolha' : 'Escolha'} {e.daysUnknown ? 'o dia e confirme na página oficial se há sessão.' : 'um dos próximos dias em que ela acontece.'} Fica em Minha viagem.</p>}
            {loose.map(d => option(d))}
          </>
        )}
        <div className="ag-row">
          <button type="button" className="btn btn-quiet" onClick={() => close()}>Cancelar</button>
          {kept && <button type="button" className="btn btn-quiet" onClick={() => { unkeep(e.id); close('Tirado de Minha viagem.') }}>Tirar da minha viagem</button>}
        </div>
      </div>
    </dialog>
  )
}
