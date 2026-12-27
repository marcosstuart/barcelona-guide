import { bases, isDate, isTime, orderMode, patchTrip, setOrder } from '../engine'
import type { Mode, OrderMode, Pace, Trip } from '../types'
import { Draft, baseLabel, type Apply } from './common'

export default function Settings({ trip, apply, onChange }: { trip: Trip; apply: Apply; /** Mudou algo que pode deixar paradas fora do lugar */ onChange: (what: string) => void }) {
  const names: Partial<Record<string, string>> = { pace: 'o ritmo', date: 'as datas', start: 'a hora de sair', mode: 'o transporte', from: 'a partida', to: 'a chegada', lunch: 'a pausa do almoço', walk: 'o modo de andar na cidade' }
  const set = (p: Parameters<typeof patchTrip>[1]) => { if (apply(t => patchTrip(t, p), 'Ajuste salvo. Os horários foram recalculados.')) onChange(names[Object.keys(p)[0]] ?? 'os ajustes') }
  const base = (label: string, key: 'from' | 'to') => (
    <label className="mv-field">
      <span>{label}</span>
      <select value={trip[key]} onChange={e => set({ [key]: e.target.value })}>
        {bases.map(b => <option key={b.id} value={b.id}>{baseLabel(b)}</option>)}
      </select>
    </label>
  )
  return (
    <div className="mv-settings">
      <label className="mv-field"><span>Primeiro dia</span><Draft type="date" aria-label="Primeiro dia" value={trip.date} delay={900} valid={isDate} onCommit={v => set({ date: v })} /></label>
      <label className="mv-field"><span>Saída de manhã</span><Draft type="time" aria-label="Saída de manhã" value={trip.start} delay={900} valid={isTime} onCommit={v => set({ start: v })} /></label>
      <label className="mv-field"><span>Ritmo</span>
        <select value={trip.pace} onChange={e => set({ pace: e.target.value as Pace })}>
          <option value="rapido">Rápido</option><option value="equilibrado">Equilibrado</option><option value="tranquilo">Tranquilo</option>
        </select>
      </label>
      <label className="mv-field"><span>Transporte</span>
        <select value={trip.mode} onChange={e => set({ mode: e.target.value as Mode })}>
          <option value="carro">Carro</option><option value="tp">Transporte público</option>
        </select>
      </label>
      <label className="mv-field"><span>Ordem das paradas</span>
        <select value={orderMode(trip)} onChange={e => { const m = e.target.value as OrderMode; apply(t => setOrder(t, m), m === 'minha' ? 'Ordem: fica sempre a sua. Os avisos de horário aparecem em cada parada.' : m === 'rota' ? 'Ordem: o planejador procura o percurso mais curto que respeite os horários.' : 'Ordem: fica a sua; o planejador só muda se houver conflito de horário, e diz por quê.') }}>
          <option value="conflito">Minha ordem, salvo conflito</option>
          <option value="minha">Minha ordem, sempre</option>
          <option value="rota">Percurso mais curto</option>
        </select>
        <small>{orderMode(trip) === 'minha' ? 'O planejador nunca muda a ordem; os avisos de horário aparecem em cada parada.' : orderMode(trip) === 'rota' ? 'O planejador procura o percurso mais curto que respeite os horários, e diz o que mudou.' : 'O planejador só muda a ordem se houver porta fechada ou visita que não cabe, e diz por quê.'}</small>
      </label>
      {base('De onde a viagem sai', 'from')}
      {base('Onde a viagem termina', 'to')}
      <label className="mv-check"><input type="checkbox" checked={trip.lunch} onChange={e => set({ lunch: e.target.checked })} />Reservar pausa para o almoço</label>
      <label className="mv-check"><input type="checkbox" checked={!!trip.walk} onChange={e => set({ walk: e.target.checked })} />Prefiro caminhar em Barcelona</label>
    </div>
  )
}
