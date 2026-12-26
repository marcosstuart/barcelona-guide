/** "Já vi": tudo o que o guia tem para visitar e provar, para marcar neste aparelho. */
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Paged } from '../components/Paged'
import { foodPhotoOf } from '../components/Taste'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { categories } from '../data/categories'
import { dayTrips } from '../data/day-trips'
import { dishes } from '../data/food'
import { itineraries } from '../data/itineraries'
import { museumPhoto, museums } from '../data/museums'
import { traditions } from '../data/traditions'
import type { Photo } from '../data/types'
import { asset, heroOf, photoById, setSeen, useSaved, useTitle } from '../lib'
import { placeUrl } from '../places'
import { isFestival } from '../region'
import { outingPhoto, totals } from '../trip-cards'
import './seen.css'

type Item = {
  /** Chaves de "visitado": a primeira é a da própria ficha; as outras são do mesmo lugar em outra parte do guia */
  keys: string[]
  name: string; to: string; note: string; photo?: Photo
}
type Group = { id: string; title: string; verb: 'Já vi' | 'Já provei'; items: Item[] }

const short = (name: string) => name.split(' — ')[0]
/** Um passeio a um destino é o mesmo lugar: marcar um marca o outro. "Santes Creus e Valls" é só parte da ficha dos mosteiros. */
const pairs = dayTrips.filter(t => t.place && t.place !== 'mosteiros').map(t => [`passeio/${t.id}`, t.place!] as const)
const keysOf = (key: string) => [key, ...pairs.flatMap(([a, b]) => (a === key ? [b] : b === key ? [a] : []))]

const city: Item[] = attractions.map(a => ({ keys: keysOf(a.id), name: a.name, to: placeUrl(a.id), note: categories.find(c => c.id === a.category)!.short, photo: heroOf(a.id) }))
const museumList: Item[] = museums.map(m => ({ keys: [`museu/${m.id}`], name: short(m.name), to: `/museus#${m.id}`, note: m.closed ? `${m.area} · ${m.closed}` : m.area, photo: museumPhoto(m.id) }))
const outings: Item[] = dayTrips.map(t => ({ keys: keysOf(`passeio/${t.id}`), name: t.title, to: `/passeios/${t.id}`, note: totals[t.total], photo: outingPhoto(t) }))
const away: Item[] = beyond.filter(b => !isFestival(b)).map(b => ({ keys: keysOf(b.id), name: short(b.name), to: placeUrl(b.id), note: b.region, photo: heroOf(b.id) }))
const feasts: Item[] = [
  // A ficha "tradicoes" só reúne as tradições, que já vêm uma a uma.
  ...beyond.filter(b => isFestival(b) && b.id !== 'tradicoes').map(b => ({ keys: [b.id], name: short(b.name), to: placeUrl(b.id), note: b.glance.season ?? b.region, photo: heroOf(b.id) })),
  ...traditions.map(t => ({ keys: [`tradicao/${t.id}`], name: t.name, to: `/tradicoes/${t.id}`, note: 'Tradição', photo: photoById(`tradicao-${t.id}`) })),
]
const food: Item[] = dishes.map(d => ({ keys: [`prato/${d.id}`], name: short(d.name), to: `/comida/pratos#${d.id}`, note: d.group === 'barcelona' ? 'O ano todo' : 'De época', photo: foodPhotoOf(d.id) }))

const groups: Group[] = [
  { id: 'barcelona', title: 'Barcelona', verb: 'Já vi', items: city },
  { id: 'museus', title: 'Museus', verb: 'Já vi', items: museumList },
  { id: 'passeios', title: 'Passeios de um dia', verb: 'Já vi', items: outings },
  { id: 'catalunha', title: 'Destinos na Catalunha', verb: 'Já vi', items: away },
  { id: 'festas', title: 'Festas e tradições', verb: 'Já vi', items: feasts },
  { id: 'pratos', title: 'Pratos para provar', verb: 'Já provei', items: food },
]
const all = groups.flatMap(g => g.items)
/** Para o total, um lugar que aparece duas vezes (passeio e destino) conta uma só. */
const unique = [...new Map(all.map(i => [[...i.keys].sort().join(), i])).values()]
const parts = [{ id: 'a-seguir', title: 'O que ver a seguir' }, ...groups.map(g => ({ id: g.id, title: g.title }))]

/* Prioridade: os lugares do roteiro de três dias (na numeração do guia, que começa pelos ícones), o resto de Barcelona, passeios, destinos e museus.
 * Festas e pratos ficam de fora: dependem da data e da mesa. */
const inThreeDays = new Set(itineraries.flatMap(d => d.stops.filter(s => s.kind === 'principal').map(s => s.placeId)))
const ranked = [...city.filter(i => inThreeDays.has(i.keys[0])), ...city.filter(i => !inThreeDays.has(i.keys[0])), ...outings, ...away, ...museumList]
const NEXT = 6

const isSeen = (i: Item, seen: string[]) => i.keys.some(k => seen.includes(k))
const count = (items: Item[], seen: string[]) => items.filter(i => isSeen(i, seen)).length

function Row({ i, verb, seen }: { i: Item; verb: Group['verb']; seen: string[] }) {
  const on = isSeen(i, seen)
  return (
    <li className={on ? 'seen-row seen-done' : 'seen-row'}>
      <label className="seen-check">
        <input type="checkbox" checked={on} onChange={() => setSeen(i.keys, !on)} aria-label={`${verb}: ${i.name}`} />
      </label>
      {i.photo ? <img className="seen-thumb" src={asset(`${i.photo.file}-400.jpg`)} width={56} height={56} alt="" loading="lazy" decoding="async" /> : <span className="seen-thumb" aria-hidden="true" />}
      <p><Link to={i.to}>{i.name}</Link><span className="fine">{i.note}</span></p>
    </li>
  )
}

const Bar = ({ done, total, label }: { done: number; total: number; label: string }) => <progress className="seen-bar" value={done} max={total} aria-label={label} />

export default function Seen() {
  useTitle('Já vi')
  const { seen } = useSaved()
  const [params, setParams] = useSearchParams()
  const onlyLeft = params.get('mostrar') === 'falta'
  const show = (left: boolean) => setParams(left ? { mostrar: 'falta' } : {}, { replace: true })
  const done = count(unique, seen)
  // Um lugar que já apareceu como outro item (passeio e destino) não se repete.
  const taken = new Set<string>()
  const next = ranked.filter(i => !isSeen(i, seen) && !i.keys.some(k => taken.has(k)) && i.keys.map(k => taken.add(k))).slice(0, NEXT)
  const clear = () => { if (window.confirm('Apagar todas as marcações desta página neste aparelho? Os favoritos continuam.')) setSeen(all.flatMap(i => i.keys), false) }
  return (
    <>
      <PageHeader title="Já vi" sub="Marque o que já conhece e veja o que falta" crumbs={[{ to: '/', label: 'Início' }]}>
        <p className="seen-total"><strong>{done} de {unique.length}</strong> vistos</p>
        <Bar done={done} total={unique.length} label="Progresso total" />
        <p className="fine">As marcações ficam só neste aparelho e valem também para o botão "Visitado" das fichas.</p>
      </PageHeader>
      <Paged parts={parts}>
      <div className="wrap seen">
        <section id="a-seguir" tabIndex={-1} aria-labelledby="h-a-seguir">
          <h2 id="h-a-seguir">O que ver a seguir</h2>
          <p className="fine">Primeiro os lugares do roteiro de três dias, na ordem do guia (os ícones antes); depois o resto de Barcelona, os passeios, a Catalunha e os museus.</p>
          {next.length ? <ul className="seen-list">{next.map(i => <Row key={i.keys[0]} i={i} verb="Já vi" seen={seen} />)}</ul> : <p>Você já viu todos os lugares do guia.</p>}
        </section>

        <div className="chips seen-show" role="group" aria-label="Mostrar">
          <span>Mostrar:</span>
          <button type="button" className="chip" aria-pressed={!onlyLeft} onClick={() => show(false)}>Tudo</button>
          <button type="button" className="chip" aria-pressed={onlyLeft} onClick={() => show(true)}>Só o que falta</button>
        </div>

        {groups.map((g, n) => {
          const got = count(g.items, seen)
          const list = onlyLeft ? g.items.filter(i => !isSeen(i, seen)) : g.items
          return (
            <section key={g.id} id={g.id} tabIndex={-1} className="seen-group" aria-labelledby={`h-${g.id}`}>
              <details open={n === 0}>
                <summary>
                  <h2 id={`h-${g.id}`}>{g.title}</h2>
                  <span className="fine">{got} de {g.items.length}</span>
                  <Bar done={got} total={g.items.length} label={`Progresso: ${g.title}`} />
                </summary>
                {list.length ? <ul className="seen-list">{list.map(i => <Row key={i.keys[0]} i={i} verb={g.verb} seen={seen} />)}</ul> : <p>Nada falta aqui.</p>}
              </details>
            </section>
          )
        })}

        {done > 0 && <p className="seen-clear"><button type="button" onClick={clear}>Limpar marcações</button></p>}
      </div>
      </Paged>
    </>
  )
}
