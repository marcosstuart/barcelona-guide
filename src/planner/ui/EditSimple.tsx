/** Editar, no simples: o dia como lista, com o que dá para fazer em cada parada. Os ajustes finos continuam no editor completo. */
import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Icon } from '../../components/ui'
import { setSeen, useSaved, useTitle } from '../../lib'
import { addStop, isoDate, mark, moveStop, moveToDay, organise, patchStop, plan, putOff, removeStop, restore } from '../engine'
import { tripUrl } from '../store'
import type { Plan, Trip } from '../types'
import AddPlace from './AddPlace'
import { seenId } from '../use'
import { useActions } from './Hoje'
import StoreNotice from './StoreNotice'
import { dur, placeName, shortDate, type VisitRow } from './common'
import { safe, useNow } from './hooks'
import '../hoje.css'

const short = (nome: string) => nome.split(' — ')[0]

export default function EditSimple({ trip }: { trip: Trip }) {
  useTitle(`Editar: ${trip.name}`)
  const { state } = useLocation(), now = useNow(), hoje = isoDate(now)
  const p = useMemo<Plan | null>(() => safe(() => plan(trip), null), [trip])
  const today = Math.round((Date.parse(hoje + 'T12:00:00Z') - Date.parse(trip.date + 'T12:00:00Z')) / 864e5)
  const [picked, setPicked] = useState<number>(() => (typeof state?.dia === 'number' && state.dia >= 0 ? state.dia : today >= 0 && today < trip.days.length ? today : 0))
  const day = Math.min(picked, trip.days.length - 1), isToday = day === today
  const { act, bar } = useActions(trip)
  const [adding, setAdding] = useState(false)
  const { seen } = useSaved()
  const back = tripUrl(trip.id), full = `${back}&editar=tudo`
  if (!p) return <PageHeader title="Editar a viagem" backTo={back}><p>Não conseguimos calcular os horários desta viagem agora. Ela continua salva; recarregue a página.</p></PageHeader>

  const d = p.days[day], stops = trip.days[day].stops, visits = d.rows.filter((r): r is VisitRow => r.type === 'visit')
  const nb = d.warns.filter(w => w.nofit).length
  const here = isToday ? 'hoje' : `o dia ${day + 1}`
  const off = safe(() => putOff(trip, day), []).filter(o => o.k && o.to !== undefined && o.to !== day)
  const out = trip.out.filter(o => !trip.days.some(x => x.stops.some(s => s.p === o.p)))
  // um dia que já passou não recebe paradas
  const other = [day - 1, day + 1].filter(i => i >= 0 && i < trip.days.length && (today < 0 || i >= today))
  return (
    <div className="mv">
      <PageHeader title="Editar a viagem" crumbs={[{ to: '/minha-viagem', label: 'Minha viagem' }, { to: back, label: trip.name }]} backTo={back} sub="Nada é apagado aqui: o que sai da viagem fica em «Ficou de fora» e pode voltar. O que você já visitou continua marcado; se marcou sem querer, use «Desmarcar»." />
      <div className="wrap">
        <StoreNotice />
        {bar}
        <nav className="mv-tabs" aria-label="Dias da viagem">
          {p.days.map(x => <button key={x.i} type="button" aria-current={day === x.i ? 'true' : undefined} onClick={() => setPicked(x.i)}>Dia {x.i + 1} · {shortDate(x.date)}{x.i === today && ' · hoje'}</button>)}
        </nav>
        <section className="hj" aria-labelledby="hj-ed-title">
          <h2 id="hj-ed-title" tabIndex={-1}>{d.label.replace(/^./, c => c.toUpperCase())}</h2>
          <p className="hj-sub">{visits.length ? `${visits.length === 1 ? 'Uma parada' : `${visits.length} paradas`}${nb ? `; ${nb === 1 ? 'uma não cabe' : `${nb} não cabem`}.` : `, das ${d.start} às ${d.end}.`}` : 'Este dia ainda está vazio.'} A cada mudança o guia refaz os horários e avisa se algo deixar de caber.</p>
          {visits.map(v => {
            const k = v.stop.k, name = short(v.place.nome), j = stops.findIndex(s => s.k === k)
            const bad = d.warns.find(w => w.nofit && (w.stop ?? w.para) === k)
            // hoje, o «Já vi» da ficha também conta como visitada
            const viaSeen = !v.status && isToday && seen.includes(seenId(v.stop.p))
            if (v.status || viaSeen) return (
              <div key={k} className="hj-ed hj-ed-off">
                <h3>{name}</h3>
                <p>{viaSeen ? '✓ já visitada (marcada com «Já vi»)' : v.status === 'feito' ? '✓ já visitada' : 'pulada'}</p>
                <p className="actions"><button type="button" className="chip" onClick={() => { if (viaSeen || v.status === 'feito') setSeen([seenId(v.stop.p)], false); act(t => mark(t, k, null), `${name} voltou para as paradas que faltam.`) }}>Desmarcar</button></p>
              </div>
            )
            return (
              <div key={k} className="hj-ed">
                <h3>{name}</h3>
                <p>{bad ? `Não cabe: ${bad.nofit!.replace(/^Não cabe:\s*/i, '').replace(/\s*(Mude a hora|Encurte|Passe para)[^.]*\.$/, '')}` : `${v.start} · ${v.fora ? 'só por fora, ' : ''}${dur(v.min)}${v.fixed ? ' · hora marcada' : ''}`}</p>
                <p className="actions">
                  <button type="button" className="chip" disabled={j <= 0} onClick={() => act(t => moveStop(t, k, day, j - 1), `${name} subiu. Horários refeitos.`)}>↑ Subir</button>
                  <button type="button" className="chip" disabled={j < 0 || j >= stops.length - 1} onClick={() => act(t => moveStop(t, k, day, j + 1), `${name} desceu. Horários refeitos.`)}>↓ Descer</button>
                  {other.map(i => <button key={i} type="button" className="chip" onClick={() => act(t => { const n = moveToDay(t, k, i), s = n === t ? undefined : n.days[i]?.stops.find(x => x.k === k); if (s && i > day) s.de = day; return n }, `${name} passou para o dia ${i + 1}.`)}>Passar para o dia {i + 1}</button>)}
                  {v.place.modo === 'ambos' && <button type="button" className="chip" onClick={() => act(t => patchStop(t, k, { fora: !v.fora }), v.fora ? `${name}: volta a ser visita por dentro.` : `${name}: só por fora.`)}>{v.fora ? 'Voltar a entrar (não só por fora)' : 'Ver só por fora'}</button>}
                  <button type="button" className="chip" onClick={() => act(t => removeStop(t, k), `${name} saiu desta viagem. Está em «Ficou de fora», aqui embaixo.`)}>Tirar da viagem</button>
                </p>
              </div>
            )
          })}
          {off.length > 0 && <>
            <p className="hj-label">Passaram d{isToday ? 'e hoje' : `o dia ${day + 1}`} para outro dia</p>
            {off.map(o => <div key={o.k} className="hj-ed"><h3>{short(placeName(o.p))}</h3><p>Está no dia {o.to! + 1}.</p><p className="actions"><button type="button" className="chip" onClick={() => act(t => moveToDay(t, o.k!, day), `${short(placeName(o.p))} voltou para ${here}.`)}>Trazer de volta para {here}</button></p></div>)}
          </>}
          {out.length > 0 && <>
            <p className="hj-label">Ficou de fora desta viagem</p>
            {out.map(o => <div key={o.p} className="hj-ed"><h3>{short(placeName(o.p))}</h3><p>{o.why}</p><p className="actions"><button type="button" className="chip" onClick={() => act(t => restore(t, o.p, day, hoje), `${short(placeName(o.p))} voltou para ${here}.`)}>Pôr de volta em {here}</button></p></div>)}
          </>}
          <p className="actions">
            <button type="button" className="btn btn-quiet" onClick={() => setAdding(true)}><Icon name="plus" />Pôr um lugar neste dia</button>
            {visits.filter(v => !v.status).length > 1 && <button type="button" className="chip" onClick={() => act(t => organise(t, day, hoje), 'O guia arrumou a ordem deste dia.')}>Arrumar a ordem para mim</button>}
          </p>
          <div className="hj-card">
            <p className="hj-label">Mais ajustes</p>
            <p>Hora de saída, horário marcado (tenho reserva), tempo de cada visita, ritmo, transporte, datas, nome da viagem e número de dias.</p>
            <p className="actions"><Link className="chip" to={full} state={{ dia: day }}><Icon name="sliders" />Abrir todos os ajustes</Link></p>
          </div>
          <p className="actions"><Link className="btn" to={back} state={{ ver: isToday ? 'agora' : 'dia', dia: day }}><Icon name="check" />Pronto</Link></p>
          <p className="hj-saved">✓ Tudo salvo neste aparelho</p>
        </section>
        {adding && <AddPlace trip={trip} day={day} onPick={id => { act(t => addStop(t, id, day, hoje), `${short(placeName(id))} entrou n${isToday ? 'o dia de hoje' : `o dia ${day + 1}`}.`); setAdding(false) }} onClose={() => setAdding(false)} />}
      </div>
    </div>
  )
}
