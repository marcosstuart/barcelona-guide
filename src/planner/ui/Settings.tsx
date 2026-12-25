import { bases, patchTrip } from '../engine'
import type { Mode, Pace, Trip } from '../types'
import { Draft, type Apply } from './common'

const okDate = (v: string) => /^20[2-9]\d-\d\d-\d\d$/.test(v)
const okTime = (v: string) => /^\d\d:\d\d$/.test(v)

export default function Settings({ trip, apply }: { trip: Trip; apply: Apply }) {
  const set = (p: Parameters<typeof patchTrip>[1]) => apply(t => patchTrip(t, p), 'Ajuste salvo. Os horários foram recalculados.')
  const base = (label: string, key: 'from' | 'to') => (
    <label className="mv-field">
      <span>{label}</span>
      <select value={trip[key]} onChange={e => set({ [key]: e.target.value })}>
        {bases.map(b => <option key={b.id} value={b.id}>{b.nome}</option>)}
      </select>
    </label>
  )
  return (
    <div className="mv-settings">
      <label className="mv-field"><span>Primeiro dia</span><Draft type="date" value={trip.date} delay={900} valid={okDate} onCommit={v => set({ date: v })} /></label>
      <label className="mv-field"><span>Saída de manhã</span><Draft type="time" value={trip.start} delay={900} valid={okTime} onCommit={v => set({ start: v })} /></label>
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
      {base('Base de partida', 'from')}
      {base('Base final', 'to')}
      <label className="mv-check"><input type="checkbox" checked={trip.lunch} onChange={e => set({ lunch: e.target.checked })} />Reservar pausa para o almoço</label>
      <label className="mv-check"><input type="checkbox" checked={!!trip.walk} onChange={e => set({ walk: e.target.checked })} />Prefiro caminhar em Barcelona</label>
    </div>
  )
}
