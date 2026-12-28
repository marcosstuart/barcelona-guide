import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Cards, type CardData } from '../components/Card'
import { FilterBar, noFavourites, options, useFilters } from '../components/FilterBar'
import { Hits } from '../components/Hits'
import { Notice } from '../components/Notice'
import { Actions, PageHeader } from '../components/PageHeader'
import { Group, MainList, Paged } from '../components/Paged'
import { Intro } from '../components/Shortcuts'
import { Items, dishCard, foodPhotoOf as photoOf } from '../components/Taste'
import { Credit, Icon, Picture } from '../components/ui'
import { dishes, drinks, experiences, firstTastes, foodCalendar, foodIntro, foodRegions, products, sweets, type FoodEntry, type FoodItem } from '../data/food'
import { seasons, type SeasonId } from '../data/trips'
import { dishSeasons } from '../food'
import { found, photoById, useSaved, useTitle } from '../lib'
import type { Hit } from '../search-index'

const food = { to: '/comida', label: 'Comida local' }
const entryText = (e: FoodEntry) => [e.name, ...e.notes, ...e.facts.flatMap(f => [f.label, f.text, ...f.list.map(i => `${i.name} ${i.text}`)])].join(' ')

function Entry({ e }: { e: FoodEntry }) {
  const photo = photoOf(e.id)
  // Listas soltas do texto original: "- **Nome:** descrição"
  const bullets = e.notes.flatMap(n => (n.startsWith('- ') ? n.split('\n') : [])).map(n => {
    const m = n.match(/^- (?:\*\*(.+?):\*\* )?(.*)$/)!
    return { name: m[1] ?? '', text: m[2] }
  })
  return (
    <article id={e.id} tabIndex={-1} className={`dish ${photo ? '' : 'dish-plain'}`}>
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
  /** Só com busca, e sem os filtros de época e de favoritos, que não valem para o resto da seção. */
  const others = (shown: string[]): Hit[] => (f.q.trim() && !favs.on && !when ? f.index?.search(f.q).filter(h => h.group === 'Comida' && !shown.includes(h.to)) ?? [] : [])
  return { keep, keepItems, bar, others }
}

/** O que mais fala da busca nesta seção, fora da lista filtrada. */
const Also = ({ list }: { list: Hit[] }) => list.length > 0 && <Group id="tambem" title="Também em Comer"><Hits list={list} /></Group>

import { cultureCount } from '../tab-counts'
const sorts = { barcelona: 'Pratos de Barcelona', epoca: 'Pratos de época', regioes: 'A mesa de cada região' }
/** O cartão de uma região: leva à sua parte na página das regiões. */
const regionCard = (r: FoodEntry): CardData => ({ to: `/comida/regioes#${r.id}`, title: r.name, kicker: 'Cozinha regional', text: r.notes[0] ?? '', photo: photoOf(r.id), id: `prato/${r.id}`, facts: [] })

/** A comida local, no molde das outras listas: as caixas do que provar, a busca, os filtros e os cartões. O calendário, a primeira visita
 *  e as experiências vêm abaixo. */
export default function Food() {
  useTitle('Comida local')
  // O mês só se sabe no aparelho de quem lê, não ao gerar a página.
  const [now, setNow] = useState(-1)
  useEffect(() => setNow(new Date().getMonth()), [])
  const f = useFilters()
  const { fav } = useSaved()
  const favs = f.flag('favoritos'), when = f.get('epoca') as SeasonId | '', sort = f.get('tipo')
  const ok = (e: FoodEntry) => (!favs.on || fav.includes(`prato/${e.id}`)) && found(f.q, entryText(e))
  const list = dishes.filter(d => (!sort || d.group === sort) && (!when || !dishSeasons[d.id] || dishSeasons[d.id].includes(when)) && ok(d))
  // As regiões não têm época: saem da lista quando se filtra por ela.
  const regions = (!sort || sort === 'regioes') && !when ? foodRegions.filter(ok) : []
  const shown = [...list.map(d => `/comida/pratos#${d.id}`), ...regions.map(r => `/comida/regioes#${r.id}`)]
  const also: Hit[] = f.q.trim() && !favs.on && !when && !sort ? f.index?.search(f.q).filter(h => h.group === 'Comida' && !shown.includes(h.to)) ?? [] : []
  const count = (v: string) => (v === 'regioes' ? foodRegions.length : dishes.filter(d => d.group === v).length)
  return (
    <>
      <PageHeader cover title="Cultura" sub="O que comer, beber e provar na Catalunha" photo={photoById('comida-calcots') ?? photoOf('pa-amb-tomaquet')} counts={cultureCount} />
      <div className="wrap lp lp-side">
        <FilterBar q={f.q} onQ={f.onQ} place="Comida local" season={f.pick('epoca', options(seasons))} fav={favs}
          cats={{ label: 'O que você quer provar?', total: dishes.length + foodRegions.length, value: sort, onChange: v => f.set('tipo', v), items: Object.entries(sorts).map(([value, label]) => ({ value, label, count: count(value) })), unit: ['', ''] }}
          extra={<><Link className="chip" to="/comida/pratos#g-doces">Doces</Link><Link className="chip" to="/comida/despensa">Produtos e bebidas</Link><Link className="chip" to={{ hash: 'calendario' }}><Icon name="agenda" />Calendário</Link></>}
          count={list.length + regions.length + also.length} noun={also.length ? ['resultado', 'resultados'] : ['prato ou região', 'pratos e regiões']} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        <Cards items={[...list.map(dishCard), ...regions.map(regionCard)]} />
      </div>
      <div className="wrap lp">
        <Also list={also} />

        <Group id="sobre" title="A cozinha catalã"><Intro text={foodIntro} /></Group>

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
          <Items items={experiences} anchors />
          <p className="actions"><Link className="btn btn-quiet" to="/roteiros?tema=comida">Roteiros à mesa</Link></p>
        </Group>
      </div>
    </>
  )
}

export function Dishes() {
  useTitle('Pratos e doces')
  const groups = [['barcelona', 'Pratos e experiências gastronômicas de Barcelona', 'De Barcelona'], ['epoca', 'Pratos sazonais e tradições gastronômicas', 'De época']] as const
  const { keep, keepItems, bar } = useFood(true)
  const { search } = useLocation()
  const list = keep(dishes), sweet = keepItems(sweets.items)
  const shown = groups.map(([id, title, short]) => ({ id, title, short, items: list.filter(d => d.group === id) })).filter(g => g.items.length > 0)
  return (
    <>
      <PageHeader cover title="Pratos e doces" crumbs={[{ to: '/museus', label: 'Cultura' }, food]} photo={photoOf('crema-catalana')} />
      <Paged parts={[...shown.map(g => ({ id: `g-${g.id}`, title: g.short })), sweet.length > 0 && { id: 'g-doces', title: 'Doces e sobremesas' }]}>
      <div className="wrap">
        {bar(list.length + sweet.length, ['prato ou doce', 'pratos e doces'])}
        {list.length > 0 && <nav className="jump" aria-label="Pratos nesta página">{list.map(d => <Link key={d.id} to={{ search, hash: d.id }}>{d.name.split(' — ')[0]}</Link>)}</nav>}
        {shown.map(g => <Group key={g.id} id={`g-${g.id}`} title={g.title}>{g.items.map(d => <Entry key={d.id} e={d} />)}</Group>)}
        {sweet.length > 0 && <Group id="g-doces" title="Doces e sobremesas tradicionais">{sweets.intro.map(p => <p key={p}>{p}</p>)}<Items items={sweet} anchors /></Group>}
      </div>
      </Paged>
    </>
  )
}

export function FoodRegions() {
  useTitle('Especialidades por região')
  const { keep, bar } = useFood()
  const { search } = useLocation()
  const list = keep(foodRegions)
  return (
    <>
      <PageHeader cover title="Especialidades por região" crumbs={[{ to: '/museus', label: 'Cultura' }, food]} photo={photoOf('costa-brava-e-emporda')} />
      <Paged parts={list.map(r => ({ id: r.id, title: r.name }))}>
      <div className="wrap">
        {bar(list.length, ['região', 'regiões'])}
        {list.length > 0 && <nav className="jump jump-parts" aria-label="Regiões nesta página">{list.map(d => <Link key={d.id} to={{ search, hash: d.id }}>{d.name}</Link>)}</nav>}
        <div className="grp"><h2 className="sr">As regiões</h2>{list.map(r => <Entry key={r.id} e={r} />)}</div>
      </div>
      </Paged>
    </>
  )
}

export function Pantry() {
  useTitle('Produtos e bebidas')
  const { keep, keepItems, bar } = useFood()
  const goods = keepItems(products.items), list = keep(drinks)
  return (
    <>
      <PageHeader cover title="Produtos e bebidas" crumbs={[{ to: '/museus', label: 'Cultura' }, food]} photo={photoOf('ratafia')} />
      <Paged parts={[goods.length > 0 && { id: 'g-produtos', title: 'Produtos locais' }, list.length > 0 && { id: 'g-bebidas', title: 'Bebidas típicas' }]}>
      <div className="wrap">
        {bar(goods.length + list.length, ['produto ou bebida', 'produtos e bebidas'])}
        {goods.length > 0 && <Group id="g-produtos" title="Produtos locais que vale a pena conhecer">{products.intro.map(p => <p key={p}>{p}</p>)}<Items items={goods} anchors /></Group>}
        {list.length > 0 && <Group id="g-bebidas" title="Bebidas típicas">{list.map(d => <Entry key={d.id} e={d} />)}</Group>}
      </div>
      </Paged>
    </>
  )
}
