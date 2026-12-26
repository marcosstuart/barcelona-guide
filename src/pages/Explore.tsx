import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { FilterBar, noFavourites, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { categories, themes } from '../data/categories'
import { heroOf, placeText, useSaved, useTitle } from '../lib'

export default function Explore() {
  useTitle('Lugares')
  const f = useFilters()
  const { fav, seen } = useSaved()
  const cat = f.get('categoria'), theme = f.get('tema'), favs = f.flag('favoritos')

  const list = attractions.filter(a =>
    (!cat || a.category === cat) &&
    (!theme || a.themes.some(t => t === theme)) &&
    (!favs.on || fav.includes(a.id)) &&
    f.hit(`/lugar/${a.id}`, ...placeText(a)))
  const awayFav = favs.on && !cat && !theme ? beyond.filter(b => fav.includes(b.id) && f.hit(`/catalunha/${b.id}`, ...placeText(b))) : []
  const visited = attractions.filter(a => seen.includes(a.id)).length

  return (
    <>
      <PageHeader cover title="Lugares" sub="22 lugares em Barcelona" photo={heroOf('park-guell')}>
        <p className="lead">Uma pequena colônia romana, uma capital medieval, uma cidade modernista. Escolha por onde começar.</p>
      </PageHeader>
      <div className="wrap">
        <FilterBar q={f.q} onQ={f.onQ} theme={f.pick('tema', themes.map(t => ({ value: t.id, label: t.title })))} fav={favs} categories={f.pick('categoria', categories.map(c => ({ value: c.id, label: c.short })))}
          count={list.length + awayFav.length} noun={['lugar', 'lugares']} note={visited > 0 ? `${visited} já ${visited === 1 ? 'visitado' : 'visitados'}` : undefined} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        {categories.map(c => {
          const items = list.filter(a => a.category === c.id)
          return items.length > 0 && <section key={c.id} className="grp" aria-labelledby={`c-${c.id}`}><h2 id={`c-${c.id}`}>{c.title}</h2><Cards items={items.map(a => placeCard(a))} /></section>
        })}
        {awayFav.length > 0 && <section className="grp" aria-labelledby="c-catalunha"><h2 id="c-catalunha">Catalunha</h2><Cards items={awayFav.map(b => placeCard(b))} /></section>}
      </div>
    </>
  )
}
