import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { home } from '../data/home'
import { AskHere, HereButton, type Here } from '../here'
import { howFar, nearPlaces, straight, type NearPlace } from '../near'
import { Cards } from './Card'

const filters: { id: string; label: string; keep: (p: NearPlace) => boolean; /** o guia não tem o dado */ unknown?: (p: NearPlace) => boolean; note?: string }[] = [
  { id: 'gratis', label: 'Grátis', keep: p => p.free, unknown: p => !p.free && p.adult === undefined },
  { id: 'ate15', label: 'Até 15 €', keep: p => p.adult !== undefined && p.adult <= 15, unknown: p => p.adult === undefined },
  { id: 'criancas', label: 'Com crianças', keep: p => p.kids, unknown: p => !p.kids, note: 'Com crianças: só os lugares que o guia já indica para isso.' },
  { id: 'coberto', label: 'Coberto, para chuva', keep: p => p.covered, unknown: p => !p.covered, note: 'Para chuva: os museus e as paradas do roteiro Quando chove.' },
]
const lengths = [{ id: '60', label: 'Até 1 h' }, { id: '120', label: 'Até 2 h' }, { id: '240', label: 'Até meio dia' }]
const step = 12
/** Mais longe que isto do lugar mais próximo, a pessoa não está em Barcelona. */
const FAR = 30_000

/** Os lugares por ordem de distância, e as escolhas do endereço da página: as mesmas para os blocos do dia e para a lista completa. */
export function useNear(here: Here) {
  const [params, setParams] = useSearchParams()
  // Parte do endereço de agora: dois filtros tocados em seguida valem os dois.
  const change = (k: string, v: string) => { const p = new URLSearchParams(window.location.search); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true, preventScrollReset: true }) }
  const on = filters.filter(f => params.has(f.id)), size = params.get('duracao') ?? ''
  const away = !!here.at && Math.min(...nearPlaces.map(p => straight(here.at!, p))) > FAR
  const mine = !!here.at && !away
  const sorted = useMemo(() => nearPlaces.map(p => ({ ...p, key: p.card.id, m: straight(mine ? here.at! : home, p) })).sort((a, b) => a.m - b.m), [here.at, mine])
  const keep = (p: NearPlace) => on.every(f => f.keep(p)) && (!size || (p.minutes !== undefined && p.minutes <= +size))
  const lacks = (p: NearPlace) => on.some(f => f.unknown?.(p)) || (!!size && p.minutes === undefined)
  return {
    here, away, mine, sorted, keep, lacks, on, size, change, active: on.length + (size ? 1 : 0), notes: on.map(f => f.note).filter(Boolean).join(' '),
    clear: () => { const p = new URLSearchParams(window.location.search); for (const k of [...filters.map(f => f.id), 'duracao']) p.delete(k); setParams(p, { replace: true, preventScrollReset: true }) },
    from: mine ? 'de você' : 'de casa',
  }
}
export type Nearby = ReturnType<typeof useNear>

export function DistanceFrom({ near, hint }: { near: Nearby; hint?: boolean }) {
  const { here, mine, away } = near
  return (
    <>
      <div className="today-from" role="group" aria-label="Medir a distância">
        <button type="button" aria-pressed={!mine} onClick={here.forget}>De casa</button>
        <HereButton here={here} label="Perto de mim" />
      </div>
      <AskHere here={here} keep="A lista continua a partir de casa." />
      {hint && here.state === 'parado' && <p className="fine">Toque em “Perto de mim” para ordenar a partir de onde você está.</p>}
      {away && <p className="here-box" role="status">Você está longe de Barcelona. A lista continua a partir de casa.</p>}
    </>
  )
}
export const Choices = ({ near: { on, size, change } }: { near: Nearby }) => (
  <>
    <div className="today-filters" role="group" aria-label="Mostrar só">
      {filters.map(f => { const pressed = on.includes(f); return <button key={f.id} type="button" className="chip" aria-pressed={pressed} onClick={() => change(f.id, pressed ? '' : '1')}>{f.label}</button> })}
    </div>
    <div className="today-filters" role="group" aria-label="Tempo de visita">
      {lengths.map(l => <button key={l.id} type="button" className="chip" aria-pressed={size === l.id} onClick={() => change('duracao', size === l.id ? '' : l.id)}>{l.label}</button>)}
    </div>
  </>
)
export const NothingFits = ({ near, children }: { near: Nearby; children: string }) => <div className="empty"><p>{children}</p><button type="button" className="btn" onClick={near.clear}>Limpar escolhas</button></div>

/** Todos os lugares e museus de Barcelona, do mais perto ao mais longe. */
export function NearList({ near, hint }: { near: Nearby; hint?: boolean }) {
  const { sorted, keep, lacks, active, notes, from, on, size } = near
  // Outra escolha, outra lista: volta às primeiras.
  const choice = `${on.map(f => f.id)}/${size}`
  const [more, setMore] = useState({ choice, shown: step }), shown = more.choice === choice ? more.shown : step
  const list = sorted.filter(keep), unknown = active ? sorted.filter(lacks).length : 0
  return (
    <>
      <DistanceFrom near={near} hint={hint} />
      <Choices near={near} />
      <p className="count" aria-live="polite">{list.length} {list.length === 1 ? 'lugar' : 'lugares'}, do mais perto ao mais longe {from}{unknown > 0 && ` · ${unknown} sem essa informação no guia ficaram de fora`}</p>
      <p className="fine">Distância aproximada, medida em linha reta. Andando pelas ruas, é um pouco mais. {notes}</p>
      {list.length ? <Cards row items={list.slice(0, shown).map(p => ({ ...p.card, kicker: `${howFar(p.m)} ${from} · ${p.card.kicker}`.replace(/^c/, 'C') }))} /> : <NothingFits near={near}>Nenhum lugar junta todas estas escolhas.</NothingFits>}
      {list.length > shown && <p className="actions"><button type="button" className="btn btn-quiet" onClick={() => setMore({ choice, shown: shown + step })}>Mostrar mais {Math.min(step, list.length - shown)}</button></p>}
      <p className="today-more">Veja o horário na ficha antes de sair. Também dá para olhar <Link to="/mapa">no mapa</Link>, <Link to="/catalunha/calendario">as festas do mês</Link> ou <Link to="/fora">sair de Barcelona</Link>.</p>
    </>
  )
}
