import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Cards, type CardData } from '../components/Card'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import { Notice } from '../components/Notice'
import { Actions, PageHeader } from '../components/PageHeader'
import { Section } from '../components/Section'
import { Credit, Icon, Picture } from '../components/ui'
import { dishes, drinks, experiences, firstTastes, foodCalendar, foodIntro, foodRegions, products, sweets, type FoodEntry, type FoodItem } from '../data/food'
import { seasons, type SeasonId } from '../data/trips'
import { dishSeasons, foodPhoto, type tasteAt } from '../food'
import { found, photoById, useSaved, useTitle } from '../lib'

const photoOf = (id: string) => photoById(`comida-${foodPhoto[id]}`)
const food = { to: '/comida', label: 'Comida' }
const entryText = (e: FoodEntry) => [e.name, ...e.notes, ...e.facts.flatMap(f => [f.label, f.text, ...f.list.map(i => `${i.name} ${i.text}`)])].join(' ')
const dishCard = (d: FoodEntry): CardData => {
  const when = d.facts.find(f => f.label === 'Quando')
  return { to: `/comida/pratos#${d.id}`, title: d.name, text: d.facts[0].text, photo: photoOf(d.id), id: `prato/${d.id}`, facts: [when?.text ? when.text.split(/[.;]/)[0] : 'Todo o ano'] }
}

const Items = ({ items }: { items: FoodItem[] }) => (
  <ul className="items">{items.map(i => <li key={i.name + i.text}>{i.name && <strong>{i.name}</strong>}{i.text}</li>)}</ul>
)

function Entry({ e }: { e: FoodEntry }) {
  const photo = photoOf(e.id)
  // Listas soltas do texto original: "- **Nome:** descrição"
  const bullets = e.notes.flatMap(n => (n.startsWith('- ') ? n.split('\n') : [])).map(n => {
    const m = n.match(/^- (?:\*\*(.+?):\*\* )?(.*)$/)!
    return { name: m[1] ?? '', text: m[2] }
  })
  return (
    <article id={e.id} className={`dish ${photo ? '' : 'dish-plain'}`}>
      {photo && <figure><Picture photo={photo} sizes="(min-width: 900px) 38vw, 100vw" /><figcaption><Credit photo={photo} /></figcaption></figure>}
      <div>
        <h3>{e.name}</h3>
        <Actions id={`prato/${e.id}`} title={e.name} anchor={e.id} />
        {e.notes.filter(n => !n.startsWith('- ')).map(n => <p key={n}>{n}</p>)}
        {bullets.length > 0 && <Items items={bullets} />}
        <dl className="info">{e.facts.map(f => (
          <div key={f.label}><dt>{f.label}</dt><dd>{f.text}{f.list.length > 0 && <ul>{f.list.map(i => <li key={i.name + i.text}>{i.name && <strong>{i.name}: </strong>}{i.text}</li>)}</ul>}</dd></div>
        ))}</dl>
      </div>
    </article>
  )
}

/** Busca, época e favoritos sobre as entradas de comida, iguais em todas as páginas da seção. */
function useFood(bySeason = false) {
  const f = useFilters()
  const { fav } = useSaved()
  const favs = f.flag('favoritos'), when = bySeason ? f.get('epoca') as SeasonId | '' : ''
  const keep = <T extends FoodEntry>(list: T[]) => list.filter(e => (!favs.on || fav.includes(`prato/${e.id}`)) && (!when || !dishSeasons[e.id] || dishSeasons[e.id].includes(when)) && found(f.q, entryText(e)))
  const keepItems = (list: FoodItem[]) => (favs.on || when ? [] : list.filter(i => found(f.q, i.name, i.text)))
  const bar = (count: number, noun: [string, string]) => (
    <FilterBar q={f.q} onQ={f.onQ} season={bySeason ? f.pick('epoca', options(seasons)) : undefined} fav={favs} count={count} noun={noun} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
  )
  return { keep, keepItems, bar }
}

const Group = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section className="grp" aria-labelledby={`h-${id}`}><h2 id={`h-${id}`}>{title}</h2>{children}</section>
)

export default function Food() {
  useTitle('Comida')
  const now = new Date().getMonth()
  const { keep, bar } = useFood(true)
  const list = keep(dishes)
  return (
    <>
      <PageHeader cover title="Comida" sub="O que comer, beber e provar na Catalunha" photo={photoById('comida-calcots') ?? photoOf('pa-amb-tomaquet')}>
        {foodIntro.map(p => <p key={p} className="read">{p}</p>)}
        <p className="actions">
          <Link className="btn btn-quiet" to="/comida/pratos">Pratos e doces</Link>
          <Link className="btn btn-quiet" to="/comida/despensa">Produtos e bebidas</Link>
          <Link className="btn btn-quiet" to="/comida/regioes">Especialidades por região</Link>
        </p>
      </PageHeader>
      <div className="wrap">
        {bar(list.length, ['prato', 'pratos'])}
        <Cards items={list.map(dishCard)} />

        <Group id="regioes" title="Cada região, a sua mesa">
          <ul className="tiles tiles-3">{foodRegions.map(r => <li key={r.id}><Link to={`/comida/regioes#${r.id}`}><Picture photo={photoOf(r.id)} sizes="(min-width: 900px) 33vw, 50vw" /><span>{r.name}</span></Link></li>)}</ul>
        </Group>

        <Group id="calendario" title="Calendário gastronômico">
          {foodCalendar.intro.map(p => <p key={p}>{p}</p>)}
          <ol className="food-months">{foodCalendar.months.map((m, i) => (
            <li key={m.month} aria-current={i === now ? 'date' : undefined}><h3>{m.month}{i === now && <small>agora</small>}</h3><p>{m.text}</p></li>
          ))}</ol>
        </Group>

        <Group id="primeira" title="Os sabores que não devem faltar em uma primeira visita">
          {firstTastes.intro.map(p => <p key={p}>{p}</p>)}
          <ol className="first-tastes">{firstTastes.items.map(t => <li key={t}>{t}</li>)}</ol>
          {firstTastes.closing.map(p => <Notice key={p}>{p.replace(/\*\*/g, '')}</Notice>)}
        </Group>

        <Group id="experiencias" title="Experiências gastronômicas que justificam uma viagem">
          <Items items={experiences} />
          <p className="actions"><Link className="btn btn-quiet" to="/roteiros?tema=comida">Roteiros à mesa</Link></p>
        </Group>
      </div>
    </>
  )
}

export function Dishes() {
  useTitle('Pratos e doces')
  const groups = [['barcelona', 'Pratos e experiências gastronômicas de Barcelona'], ['epoca', 'Pratos sazonais e tradições gastronômicas']] as const
  const { keep, keepItems, bar } = useFood(true)
  const list = keep(dishes), sweet = keepItems(sweets.items)
  return (
    <>
      <PageHeader cover title="Pratos e doces" crumbs={[food]} photo={photoOf('crema-catalana')} />
      <div className="wrap">
        {bar(list.length + sweet.length, ['prato ou doce', 'pratos e doces'])}
        {list.length > 0 && <nav className="jump" aria-label="Pratos nesta página">{list.map(d => <Link key={d.id} to={{ search: location.search, hash: d.id }}>{d.name.split(' — ')[0]}</Link>)}</nav>}
        {groups.map(([g, title]) => {
          const items = list.filter(d => d.group === g)
          return items.length > 0 && <Group key={g} id={g} title={title}>{items.map(d => <Entry key={d.id} e={d} />)}</Group>
        })}
        {sweet.length > 0 && <Group id="doces" title="Doces e sobremesas tradicionais">{sweets.intro.map(p => <p key={p}>{p}</p>)}<Items items={sweet} /></Group>}
      </div>
    </>
  )
}

export function FoodRegions() {
  useTitle('Especialidades por região')
  const { keep, bar } = useFood()
  const list = keep(foodRegions)
  return (
    <>
      <PageHeader cover title="Especialidades por região" crumbs={[food]} photo={photoOf('costa-brava-e-emporda')} />
      <div className="wrap">
        {bar(list.length, ['região', 'regiões'])}
        {list.length > 0 && <nav className="jump" aria-label="Regiões nesta página">{list.map(d => <Link key={d.id} to={{ search: location.search, hash: d.id }}>{d.name}</Link>)}</nav>}
        <div className="grp">{list.map(r => <Entry key={r.id} e={r} />)}</div>
      </div>
    </>
  )
}

export function Pantry() {
  useTitle('Produtos e bebidas')
  const { keep, keepItems, bar } = useFood()
  const goods = keepItems(products.items), list = keep(drinks)
  return (
    <>
      <PageHeader cover title="Produtos e bebidas" crumbs={[food]} photo={photoOf('ratafia')} />
      <div className="wrap">
        {bar(goods.length + list.length, ['produto ou bebida', 'produtos e bebidas'])}
        {goods.length > 0 && <Group id="produtos" title="Produtos locais que vale a pena conhecer">{products.intro.map(p => <p key={p}>{p}</p>)}<Items items={goods} /></Group>}
        {list.length > 0 && <Group id="bebidas" title="Bebidas típicas">{list.map(d => <Entry key={d.id} e={d} />)}</Group>}
      </div>
    </>
  )
}

/** Seção "O que provar" das fichas. */
export function Taste({ dishes: d, regions }: ReturnType<typeof tasteAt>) {
  if (!d.length && !regions.length) return null
  return (
    <Section id="o-que-provar" title="O que provar">
      {regions.map(r => {
        const list = r.facts.find(f => f.list.length)?.list ?? []
        return <div key={r.id} className="taste-region"><Items items={list} /><p className="actions"><Link className="btn btn-quiet" to={`/comida/regioes#${r.id}`}>A cozinha de {r.name}</Link></p></div>
      })}
      {d.length > 0 && <Cards items={d.map(dishCard)} row />}
    </Section>
  )
}
