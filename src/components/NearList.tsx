import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { home } from '../data/home'
import { AskHere, HereButton, useHere, type Here } from '../here'
import { FAR, howFar, nearPlaces, straight, type NearPlace } from '../near'
import { Cards, type CardData } from './Card'
import { Icon } from './ui'
import { Group } from './Paged'

const filters: { id: string; label: string; keep: (p: NearPlace) => boolean; /** o guia não tem o dado */ unknown?: (p: NearPlace) => boolean; note?: string }[] = [
  { id: 'gratis', label: 'Grátis', keep: p => p.free, unknown: p => !p.free && p.adult === undefined },
  { id: 'ate15', label: 'Até 15 €', keep: p => p.adult !== undefined && p.adult <= 15, unknown: p => p.adult === undefined },
  { id: 'criancas', label: 'Com crianças', keep: p => p.kids, unknown: p => !p.kids, note: 'Com crianças: só os lugares que o guia já indica para isso.' },
  { id: 'coberto', label: 'Coberto, para chuva', keep: p => p.covered, unknown: p => !p.covered, note: 'Para chuva: os museus e as paradas do roteiro Quando chove.' },
]
const lengths = [{ id: '60', label: 'Até 1 h' }, { id: '120', label: 'Até 2 h' }, { id: '240', label: 'Até meio dia' }]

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

/** Os primeiros cartões, e o resto num toque. */
export function FirstCards({ list, first }: { list: CardData[]; first: number }) {
  const [all, setAll] = useState(false)
  const rest = list.length - first
  return (
    <>
      <Cards items={all ? list : list.slice(0, first)} />
      {rest > 0 && <p className="actions"><button type="button" className="btn btn-quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Mostrar menos' : `Mostrar mais ${rest}`}</button></p>}
    </>
  )
}

/** Faixas de distância, em minutos a pé, com a conta de howFar. */
const bands = [{ id: 'ate-15', title: 'Até 15 minutos a pé', to: 15 }, { id: 'ate-30', title: 'De 15 a 30 minutos a pé', to: 30 }, { id: 'longe', title: 'Mais longe', to: Infinity }]
const bandOf = (m: number) => bands.find(b => Math.round(m / 75) <= b.to)!.id

/** Buscas genéricas, sem endereço nem coordenadas no link: o Google Maps procura em volta de quem toca. */
const services = [['Farmácia', 'farmácia'], ['Supermercado', 'supermercado'], ['Caixa eletrônico', 'caixa eletrônico'], ['Pronto-socorro ou hospital', 'pronto-socorro hospital'], ['Estação de metrô', 'estação de metrô']]

/** Todos os lugares e museus de Barcelona, do mais perto ao mais longe, em faixas. */
export default function NearSections() {
  const near = useNear(useHere())
  const { sorted, keep, lacks, active, notes, from, on, size } = near
  const list = sorted.filter(keep), unknown = active ? sorted.filter(lacks).length : 0
  const groups = bands.map(b => ({ ...b, list: list.filter(p => bandOf(p.m) === b.id) })).filter(b => b.list.length > 0)
  // Outra escolha, outra lista: volta às primeiras.
  const choice = `${on.map(f => f.id)}/${size}/${from}`
  const [band, setBand] = useState(''), [filters, setFilters] = useState(false)
  const shown = groups.filter(g => !band || g.id === band)
  return (
    <>
      <div className="wrap lp lp-side today near">
        <div className="fb">
          <div className="lp-cats lp-tiles" role="group" aria-label="A que distância?">
            <p className="label">A que distância?</p>
            <div className="lp-cats-in">
              <button type="button" className="lp-all" aria-pressed={!band} onClick={() => setBand('')}>Todos <small>{list.length}</small></button>
              {groups.map(g => <button type="button" key={g.id} aria-pressed={band === g.id} onClick={() => setBand(band === g.id ? '' : g.id)}><span>{g.title}</span> <small>{g.list.length}<i> {g.list.length === 1 ? 'lugar' : 'lugares'}</i></small></button>)}
            </div>
          </div>
          <div className="lp-quick">
            <button type="button" className="chip fb-open" aria-expanded={filters} onClick={() => setFilters(!filters)}><Icon name="sliders" />Filtros{active > 0 && <span className="fb-n">{active}<span className="sr"> {active === 1 ? 'ativo' : 'ativos'}</span></span>}<Icon name="chevron" /></button>
            <Link className="chip" to="/mapa"><Icon name="map" />Ver no mapa</Link>
          </div>
          {filters && <div className="fb-panel fb-near" role="group" aria-label="Filtros"><DistanceFrom near={near} hint /><Choices near={near} /></div>}
          <h2 className="sr">Lugares</h2>
          <p className="count" aria-live="polite"><span>{list.length} {list.length === 1 ? 'lugar' : 'lugares'}, do mais perto ao mais longe {from}{unknown > 0 && ` · ${unknown} sem essa informação no guia ficaram de fora`}</span></p>
          <p className="fine">Distância aproximada, medida em linha reta. Andando pelas ruas, é um pouco mais. {notes}</p>
          {!list.length && <NothingFits near={near}>Nenhum lugar junta todas estas escolhas.</NothingFits>}
        </div>
        {shown.map(g => (
          <section key={`${g.id}/${choice}`} id={g.id} tabIndex={-1} aria-label={g.title}>
            <p className="label">{g.title}</p>
            <FirstCards first={6} list={g.list.map(p => ({ ...p.card, kicker: `${howFar(p.m)} ${from} · ${p.card.kicker}`.replace(/^c/, 'C') }))} />
          </section>
        ))}
      </div>
      <div className="wrap lp today near">
        <Group id="servicos" title="Serviços por perto">
          <p>O guia não lista esses serviços: o Google Maps procura perto de onde você está.</p>
          <p className="actions">{services.map(([label, query]) => <a key={query} className="btn btn-quiet" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`} target="_blank" rel="noreferrer" aria-label={`Procurar ${label.toLowerCase()} no Google Maps`}><Icon name="out" />{label}</a>)}</p>
        </Group>
        <Group id="mais" title="Veja também">
          <p>Veja o horário na ficha antes de sair.</p>
          <p className="actions"><Link className="btn btn-quiet" to="/aberto-hoje">O que está aberto hoje</Link><Link className="btn btn-quiet" to="/mapa">Ver no mapa</Link><Link className="btn btn-quiet" to="/fora">Sair de Barcelona</Link></p>
        </Group>
      </div>
    </>
  )
}
