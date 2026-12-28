import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { useDataFilters } from '../components/data-filters'
import { FilterBar, noFavourites, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { Link } from 'react-router-dom'
import { Icon } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { categories, themes } from '../data/categories'
import { heroOf, placeText, useSaved, useTitle } from '../lib'
import { nearOrder } from '../near-order'

export default function Explore() {
  useTitle('Barcelona')
  const f = useFilters()
  const { fav, seen } = useSaved()
  const cat = f.get('categoria'), theme = f.get('tema'), favs = f.flag('favoritos'), left = f.flag('falta')

  const data = useDataFilters(f, ['gratis', 'ate15', 'criancas', 'coberto'], true)

  const { list, missing } = data.apply(attractions, a => a.id, a =>
    (!cat || a.category === cat) &&
    (!theme || a.themes.some(t => t === theme)) &&
    (!favs.on || fav.includes(a.id)) && (!left.on || !seen.includes(a.id)) &&
    f.hit(`/lugar/${a.id}`, ...placeText(a)))
  const awayFav = favs.on && !cat && !theme ? beyond.filter(b => fav.includes(b.id) && data.passes(b.id) && f.hit(`/catalunha/${b.id}`, ...placeText(b))) : []
  const near = f.get('ordem') === 'perto' ? nearOrder(attractions) : null
  const visited = list.filter(a => seen.includes(a.id)).length

  const groups = categories.map(c => ({ ...c, items: list.filter(a => a.category === c.id) })).filter(g => g.items.length > 0)

  const flat = near ? near.sort(list).map(a => { const card = placeCard(a); return { ...card, kicker: [near.far(a), card.kicker].filter(Boolean).join(' · ') } }) : groups.flatMap(g => g.items).map(a => placeCard(a))
  return (
    <>
      <PageHeader cover title="Barcelona" sub="Os lugares da cidade" photo={heroOf('sagrada-familia')} />
      <div className="wrap lp lp-side">
        <FilterBar q={f.q} onQ={f.onQ} place="Barcelona" duration={data.duration} durationLabel="Tempo de visita" toggles={[...data.toggles, { label: 'Ainda não vi', group: 'Seus', ...left }]} theme={f.pick('tema', themes.map(t => ({ value: t.id, label: t.title })))} fav={favs}
          cats={{ label: 'O que você quer ver?', total: attractions.length, value: cat, onChange: v => f.set('categoria', v), items: categories.map(c => ({ value: c.id, label: c.short, count: attractions.filter(a => a.category === c.id).length })) }}
          extra={<Link className="chip" to="/mapa"><Icon name="map" />Ver no mapa</Link>}
          count={list.length + awayFav.length} noun={['lugar', 'lugares']} order={{ value: near ? 'perto' : 'categoria', onChange: v => f.set('ordem', v === 'perto' ? 'perto' : ''), options: [{ value: 'categoria', label: 'Por categoria' }, { value: 'perto', label: 'Mais perto primeiro' }] }}
          note={[near && `do mais perto ao mais longe ${near.from}, em linha reta`, visited > 0 && `${visited} já ${visited === 1 ? 'visto' : 'vistos'}`, missing].filter(Boolean).join(' · ') || undefined} clear={() => f.clear('ordem')} empty={favs.on ? noFavourites : undefined} />
        <Cards items={flat} />
        {awayFav.length > 0 && <><p className="label">Catalunha</p><Cards items={awayFav.map(b => placeCard(b))} /></>}
      </div>
    </>
  )
}
