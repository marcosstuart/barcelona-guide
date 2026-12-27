import { bases, isDate, isTime, orderMode, patchTrip, setOrder } from '../engine'
import type { Mode, OrderMode, Pace, Trip } from '../types'
import { Draft, baseLabel, type Apply } from './common'

const ORDER: { id: OrderMode; name: string; text: string; done: string }[] = [
  { id: 'minha', name: 'Respeitar minha ordem', text: 'O planejador nunca troca a sequência. Se uma visita não cabe no horário, o aviso aparece na parada.', done: 'Ordem: fica sempre a sua. Os avisos de horário aparecem em cada parada.' },
  { id: 'rota', name: 'Otimizar o percurso, mantendo os horários', text: 'A sequência não muda. Entre uma parada e a seguinte, o plano vai pelo meio mais rápido: a pé ou de transporte.', done: 'Ordem: fica a sua. Cada trecho passa a ir pelo meio mais rápido.' },
  { id: 'conflito', name: 'Reorganizar somente se houver conflito real', text: 'A sequência só muda para evitar porta fechada, visita que não cabe ou hora marcada perdida, pela menor troca, e o dia diz por quê.', done: 'Ordem: o planejador só muda a sequência se houver conflito real de horário, e diz por quê em cada dia.' },
]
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
      <fieldset className="mv-order">
        <legend>Ordem das paradas</legend>
        {ORDER.map(o => (
          <label key={o.id} className="mv-order-opt">
            <input type="radio" name="mv-ordem" value={o.id} checked={orderMode(trip) === o.id} onChange={() => apply(t => setOrder(t, o.id), o.done)} />
            <span><strong>{o.name}</strong><small>{o.text}</small></span>
          </label>
        ))}
      </fieldset>
      {base('De onde a viagem sai', 'from')}
      {base('Onde a viagem termina', 'to')}
      <label className="mv-check"><input type="checkbox" checked={trip.lunch} onChange={e => set({ lunch: e.target.checked })} />Reservar pausa para o almoço</label>
      <label className="mv-check"><input type="checkbox" checked={!!trip.walk} onChange={e => set({ walk: e.target.checked })} />Prefiro caminhar em Barcelona</label>
    </div>
  )
}
