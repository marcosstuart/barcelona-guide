import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { useDataFilters } from '../components/data-filters'
import { FilterBar, noFavourites, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { Group, Paged } from '../components/Paged'
import { Shortcuts } from '../components/Shortcuts'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { categories, themes } from '../data/categories'
import { heroOf, placeText, useSaved, useTitle } from '../lib'

export default function Explore() {
  useTitle('Barcelona')
  const f = useFilters()
  const { fav, seen } = useSaved()
  const cat = f.get('categoria'), theme = f.get('tema'), favs = f.flag('favoritos')

  const data = useDataFilters(f, ['gratis', 'ate15', 'criancas', 'coberto'], true)

  const { list, missing } = data.apply(attractions, a => a.id, a =>
    (!cat || a.category === cat) &&
    (!theme || a.themes.some(t => t === theme)) &&
    (!favs.on || fav.includes(a.id)) &&
    f.hit(`/lugar/${a.id}`, ...placeText(a)))
  const awayFav = favs.on && !cat && !theme ? beyond.filter(b => fav.includes(b.id) && data.passes(b.id) && f.hit(`/catalunha/${b.id}`, ...placeText(b))) : []
  const visited = list.filter(a => seen.includes(a.id)).length

  const groups = categories.map(c => ({ ...c, items: list.filter(a => a.category === c.id) })).filter(g => g.items.length > 0)

  return (
    <>
      <PageHeader cover title="Barcelona" sub="22 lugares para ver" crumbs={[{ to: '/ver', label: 'O que ver' }]} photo={heroOf('park-guell')}>
        <p className="lead">Uma pequena colônia romana, uma capital medieval, uma cidade modernista. Escolha por onde começar.</p>
        <Shortcuts links={[{ to: '/museus', icon: 'museum', label: 'Museus de Barcelona' }]} />
      </PageHeader>
      <Paged parts={[...groups.map(g => ({ id: g.id, title: g.short })), awayFav.length > 0 && { id: 'catalunha', title: 'Catalunha' }]}>
      <div className="wrap">
        <FilterBar q={f.q} onQ={f.onQ} duration={data.duration} toggles={data.toggles} theme={f.pick('tema', themes.map(t => ({ value: t.id, label: t.title })))} fav={favs} categories={f.pick('categoria', categories.map(c => ({ value: c.id, label: c.short })))}
          count={list.length + awayFav.length} noun={['lugar', 'lugares']} note={[visited > 0 && `${visited} já ${visited === 1 ? 'visto' : 'vistos'}`, missing].filter(Boolean).join(' · ') || undefined} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        {groups.map(g => <Group key={g.id} id={g.id} title={g.title}><Cards items={g.items.map(a => placeCard(a))} /></Group>)}
        {awayFav.length > 0 && <Group id="catalunha" title="Catalunha"><Cards items={awayFav.map(b => placeCard(b))} /></Group>}
      </div>
      </Paged>
    </>
  )
}
