import { useMemo } from 'react'
import { DRIVE_DEFAULT, DRIVE_LIMITS, bases, isDate, isTime, isoDate, museumPlaces, orderMode, orderNotes, patchTrip, places, ROUTE_GAIN, setOrder, stations } from '../engine'
import type { Mode, OrderMode, Pace, Trip } from '../types'
import { Draft, StatesLine, baseLabel, dur, placeName, type Apply } from './common'

const ORDER: { id: OrderMode; name: string; text: string; done: string }[] = [
  { id: 'minha', name: 'Respeitar minha ordem', text: 'O planejador nunca troca a sequência, nem de um dia para outro. Se uma visita não cabe no horário, o aviso aparece na parada.', done: 'Ordem: fica sempre a sua. Os avisos de horário aparecem em cada parada.' },
  { id: 'rota', name: 'Otimizar o percurso, mantendo os horários', text: `Cada trecho vai pelo meio mais rápido. A sequência só muda se poupar pelo menos ${ROUTE_GAIN} minutos de deslocamento na viagem, sem criar conflito de horário, e o dia diz quanto poupou.`, done: `Ordem: fica a sua, porque nenhuma troca poupa ${ROUTE_GAIN} minutos ou mais. Cada trecho vai pelo meio mais rápido.` },
  { id: 'conflito', name: 'Reorganizar somente se houver conflito real', text: 'A sequência só muda para evitar porta fechada, visita que não cabe ou hora marcada perdida, pela menor troca, e o dia diz por quê.', done: 'Ordem: fica a sua. O planejador só a muda se houver conflito real de horário.' },
]
/** Aplica a preferência e diz o que aconteceu de fato: se a ordem mudou, quantas paradas. */
const choose = (apply: Apply, o: (typeof ORDER)[number]) => {
  let n = 0
  apply(t => { const r = setOrder(t, o.id, isoDate(new Date())); n = orderNotes(r).length; return r }, () => (n ? `Ordem: ${n === 1 ? 'mudei 1 parada' : `mudei ${n} paradas`} de lugar. O motivo está no alto do dia, com “Manter minha ordem”.` : o.done))
}
export default function Settings({ trip, apply, onChange }: { trip: Trip; apply: Apply; /** Mudou algo que pode deixar paradas fora do lugar */ onChange: (what: string) => void }) {
  const names: Partial<Record<string, string>> = { pace: 'o ritmo', date: 'as datas', start: 'a hora de sair', mode: 'o transporte', from: 'a partida', to: 'a chegada', lunch: 'a pausa do almoço', walk: 'o modo de andar na cidade', de: 'o ponto de partida', ate: 'o ponto de chegada' }
  const set = (p: Parameters<typeof patchTrip>[1]) => { if (apply(t => patchTrip(t, p, isoDate(new Date())), 'Ajuste salvo. Os horários foram recalculados.')) onChange(names[Object.keys(p)[0]] ?? 'os ajustes') }
  const base = (label: string, key: 'from' | 'to') => (
    <label className="mv-field">
      <span>{label}</span>
      <select value={trip[key]} onChange={e => set({ [key]: e.target.value })}>
        {bases.map(b => <option key={b.id} value={b.id}>{baseLabel(b)}</option>)}
      </select>
    </label>
  )
  // o limite ao volante é só um aviso: não pede para reorganizar
  const limit = (v: string) => { const volante = v === '' ? undefined : Number(v); apply(t => patchTrip(t, { volante }), volante === undefined ? `Aviso de condução: o do guia, a partir de ${dur(DRIVE_DEFAULT)} ao volante num dia.` : volante ? `Aviso de condução: a partir de ${dur(volante)} ao volante num dia. É só um aviso: nenhuma parada sai por causa dele.` : 'Sem aviso de tempo ao volante.') }
  const points = useMemo(() => [...places, ...museumPlaces].sort((a, b) => a.nome.localeCompare(b.nome, 'pt')), [])
  // um lugar de Barcelona só substitui a casa: com outra base, só entram os de fora
  const point = (label: string, key: 'de' | 'ate', baseId: string) => (
    <label className="mv-field">
      <span>{label}</span>
      <select value={trip[key] ?? ''} onChange={e => { const v = e.target.value || undefined; if (apply(t => patchTrip(t, { [key]: v }, isoDate(new Date())), `${label}: ${v ? placeName(v) : 'a base da viagem'}. Os horários foram recalculados.`)) onChange(names[key]!) }}>
        <option value="">{baseLabel(bases.find(b => b.id === baseId) ?? { id: baseId, nome: baseId })}</option>
        {baseId === 'barcelona' && <optgroup label="Lugares do guia em Barcelona">{points.filter(p => p.bcn).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>}
        {baseId === 'barcelona' && <optgroup label="Estações">{stations.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>}
        <optgroup label="Lugares do guia pela Catalunha">{points.filter(p => !p.bcn).map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}</optgroup>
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
            <input type="radio" name="mv-ordem" value={o.id} checked={orderMode(trip) === o.id} onChange={() => choose(apply, o)} />
            <span><strong>{o.name}</strong><small>{o.text}</small></span>
          </label>
        ))}
      </fieldset>
      {base('De onde a viagem sai', 'from')}
      {base('Onde a viagem termina', 'to')}
      {point('Ponto de partida do primeiro dia', 'de', trip.from)}
      {point('Ponto de chegada do último dia', 'ate', trip.to)}
      <p className="fine mv-settings-note">Entram os lugares do guia e três estações de Barcelona (Sants, França e Passeig de Gràcia). Endereço digitado e aeroporto não entram: para um hotel ou um restaurante, escolha o lugar do guia mais perto; para o aeroporto, veja a página “Do aeroporto a casa”. Cada dia pode ter a sua partida, a sua chegada e o seu transporte, no alto do dia.</p>
      <label className="mv-field"><span>Avisar de muito tempo ao volante</span>
        <select value={trip.volante ?? ''} onChange={e => limit(e.target.value)}>
          <option value="">A partir de {dur(DRIVE_DEFAULT)} num dia (padrão)</option>
          {DRIVE_LIMITS.map(m => <option key={m} value={m}>{m ? `A partir de ${dur(m)} num dia` : 'Sem aviso'}</option>)}
          {trip.volante !== undefined && !(DRIVE_LIMITS as readonly number[]).includes(trip.volante) && <option value={trip.volante}>A partir de {dur(trip.volante)} num dia</option>}
        </select>
      </label>
      <label className="mv-check"><input type="checkbox" checked={trip.lunch} onChange={e => set({ lunch: e.target.checked })} />Reservar pausa para o almoço</label>
      <label className="mv-check"><input type="checkbox" checked={!!trip.walk} onChange={e => set({ walk: e.target.checked })} />Prefiro caminhar em Barcelona</label>
      <StatesLine />
    </div>
  )
}
