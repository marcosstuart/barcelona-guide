import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Cards } from '../components/Card'
import { PageHeader } from '../components/PageHeader'
import { home } from '../data/home'
import { AskHere, HereButton, useHere } from '../here'
import { useTitle } from '../lib'
import { howFar, nearPlaces, straight, type NearPlace } from '../near'
import './start.css'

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

/** Lugares e museus de Barcelona, do mais perto ao mais longe. As duas páginas têm a mesma lista; "Perto" começa pelo pedido de localização. */
function List({ near }: { near?: boolean }) {
  const here = useHere()
  const [params, setParams] = useSearchParams()
  const [shown, setShown] = useState(step)
  // Parte do endereço de agora: dois filtros tocados em seguida valem os dois.
  const change = (k: string, v: string) => { setShown(step); const p = new URLSearchParams(window.location.search); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true, preventScrollReset: true }) }
  const on = filters.filter(f => params.has(f.id)), size = params.get('duracao') ?? ''
  const away = !!here.at && Math.min(...nearPlaces.map(p => straight(here.at!, p))) > FAR
  const mine = here.at && !away
  const sorted = useMemo(() => nearPlaces.map(p => ({ ...p, m: straight(mine ? here.at! : home, p) })).sort((a, b) => a.m - b.m), [here.at, mine])
  const list = sorted.filter(p => on.every(f => f.keep(p)) && (!size || (p.minutes !== undefined && p.minutes <= +size)))
  const unknown = nearPlaces.filter(p => on.some(f => f.unknown?.(p)) || (size && p.minutes === undefined)).length
  return (
    <div className="wrap today">
      <div className="today-from" role="group" aria-label="Medir a distância">
        <button type="button" aria-pressed={!mine} onClick={here.forget}>De casa</button>
        <HereButton here={here} label="Perto de mim" />
      </div>
      <AskHere here={here} keep="A lista continua a partir de casa." />
      {near && here.state === 'parado' && <p className="fine">Toque em “Perto de mim” para ordenar a partir de onde você está.</p>}
      {away && <p className="here-box" role="status">Você está longe de Barcelona. A lista continua a partir de casa.</p>}
      <div className="today-filters" role="group" aria-label="Mostrar só">
        {filters.map(f => <button key={f.id} type="button" className="chip" aria-pressed={params.has(f.id)} onClick={() => change(f.id, params.has(f.id) ? '' : '1')}>{f.label}</button>)}
      </div>
      <div className="today-filters" role="group" aria-label="Tempo de visita">
        {lengths.map(l => <button key={l.id} type="button" className="chip" aria-pressed={size === l.id} onClick={() => change('duracao', size === l.id ? '' : l.id)}>{l.label}</button>)}
      </div>
      <p className="count" aria-live="polite">{list.length} {list.length === 1 ? 'lugar' : 'lugares'}, do mais perto ao mais longe {mine ? 'de você' : 'de casa'}{unknown > 0 && ` · ${unknown} sem essa informação no guia ficaram de fora`}</p>
      <p className="fine">Distância aproximada, medida em linha reta. Andando pelas ruas, é um pouco mais. {on.map(f => f.note).filter(Boolean).join(' ')}</p>
      {list.length ? <Cards row items={list.slice(0, shown).map(p => ({ ...p.card, kicker: `${howFar(p.m)} ${mine ? 'de você' : 'de casa'} · ${p.card.kicker}`.replace(/^c/, 'C') }))} /> : (
        <div className="empty"><p>Nenhum lugar junta todas estas escolhas.</p><button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>Limpar escolhas</button></div>
      )}
      {list.length > shown && <p className="actions"><button type="button" className="btn btn-quiet" onClick={() => setShown(shown + step)}>Mostrar mais {Math.min(step, list.length - shown)}</button></p>}
      <p className="today-more">Veja o horário na ficha antes de sair. Também dá para olhar <Link to="/mapa">no mapa</Link>, <Link to="/catalunha/calendario">as festas do mês</Link> ou <Link to="/fora">sair de Barcelona</Link>.</p>
    </div>
  )
}

export default function Today() {
  useTitle('O que fazer hoje')
  return (
    <>
      <PageHeader title="O que fazer hoje" crumbs={[{ to: '/', label: 'Início' }]}><p className="lead">Lugares e museus de Barcelona, começando pelos mais perto. Escolha o que combina com o seu dia.</p></PageHeader>
      <List />
    </>
  )
}
export function Near() {
  useTitle('Perto')
  return (
    <>
      <PageHeader title="Perto" crumbs={[{ to: '/', label: 'Início' }]}><p className="lead">O que há por perto, de casa ou de onde você está agora.</p></PageHeader>
      <List near />
    </>
  )
}
