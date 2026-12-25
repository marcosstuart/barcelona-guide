import { useSearchParams } from 'react-router-dom'
import { Icon, PlaceCard } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import { categories, themes } from '../data/categories'
import { matches, useSaved, useTitle } from '../lib'

export default function Explore() {
  useTitle('Lugares')
  const [params, setParams] = useSearchParams()
  const { fav, seen } = useSaved()
  const cat = params.get('categoria') ?? ''
  const theme = params.get('tema') ?? ''
  const q = params.get('q') ?? ''
  const onlyFav = params.has('favoritos')
  const set = (k: string, v: string) =>
    setParams(p => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true })

  const list = attractions.filter(a =>
    (!cat || a.category === cat) &&
    (!theme || a.themes.some(t => t === theme)) &&
    (!onlyFav || fav.includes(a.id)) &&
    (!q || matches(a, q)))

  const awayFav = onlyFav && !cat && !theme ? beyond.filter(b => fav.includes(b.id) && matches(b, q)) : []

  return (
    <div className="wrap page">
      <h1>22 lugares</h1>
      <p className="lead">Uma pequena colónia romana, uma capital medieval, uma cidade modernista. Escolha por onde começar.</p>

      <div className="filters">
        <label className="search"><Icon name="search" /><span className="sr">Procurar: Gaudí, praia, mercado</span>
          <input type="search" placeholder="Procurar: Gaudí, praia, mercado" value={q} onChange={e => set('q', e.target.value)} />
        </label>
        <label className="select"><span className="sr">Tipo de experiência</span>
          <select value={theme} onChange={e => set('tema', e.target.value)}>
            <option value="">Todas as experiências</option>
            {themes.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </label>
        <button type="button" className="chip" aria-pressed={onlyFav} onClick={() => set('favoritos', onlyFav ? '' : '1')}><Icon name="heart" />Favoritos</button>
        <div className="chips" role="group" aria-label="Categoria">
          <button type="button" className="chip" aria-pressed={!cat} onClick={() => set('categoria', '')}>Todas</button>
          {categories.map(c => (
            <button type="button" className="chip" key={c.id} aria-pressed={cat === c.id} onClick={() => set('categoria', cat === c.id ? '' : c.id)}>{c.short}</button>
          ))}
        </div>
      </div>
      <p className="count" aria-live="polite">{list.length + awayFav.length} {list.length + awayFav.length === 1 ? 'lugar' : 'lugares'}{seen.length > 0 && ` · ${attractions.filter(a => seen.includes(a.id)).length} já visitados`}</p>

      {categories.map(c => {
        const items = list.filter(a => a.category === c.id)
        if (!items.length) return null
        return (
          <section key={c.id} className="cat" aria-labelledby={`c-${c.id}`}>
            <h2 id={`c-${c.id}`}>{c.title}</h2>
            <div className="cards">{items.map(a => <PlaceCard key={a.id} place={a} kicker={c.short} />)}</div>
          </section>
        )
      })}
      {awayFav.length > 0 && (
        <section className="cat"><h2>Além de Barcelona</h2><div className="cards">{awayFav.map(b => <PlaceCard key={b.id} place={b} kicker={b.region} />)}</div></section>
      )}
      {!list.length && !awayFav.length && (
        <div className="empty">
          <p>{onlyFav && !fav.length ? 'Você ainda não salvou favoritos. Toque no coração de um lugar para encontrá-lo aqui.' : 'Nenhum lugar corresponde a esta procura.'}</p>
          <button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>Mostrar todos os lugares</button>
        </div>
      )}
    </div>
  )
}
