import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MapView from '../components/MapView'
import { Block8, Icon, Picture } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond, regionCategories } from '../data/beyond'
import { categories } from '../data/categories'
import { heroOf, normalise, placeUrl, useTitle } from '../lib'

const scopes = {
  city: { title: 'Mapa de Barcelona com os 22 lugares', places: attractions.map(a => ({ ...a, section: a.category as string })), sections: categories.map(c => ({ id: c.id as string, short: c.short, colour: undefined as string | undefined })), reset: 'Centrar na cidade', focus: 15, label: 16 },
  beyond: { title: 'Mapa da Catalunha com destinos e festas', places: beyond.map(b => ({ ...b, section: b.categories[0] as string })), sections: regionCategories.map(c => ({ id: c.id as string, short: c.title, colour: c.colour })), reset: 'Ver toda a região', focus: 13, label: 11 },
}

export default function MapPage({ scope }: { scope: keyof typeof scopes }) {
  const { title, places: all, sections, reset, focus, label } = scopes[scope]
  useTitle(scope === 'city' ? 'Mapa' : 'Mapa da Catalunha')
  const [params, setParams] = useSearchParams()
  const selected = params.get('lugar')
  const cat = params.get('categoria') ?? ''
  const places = useMemo(() => all.filter(p => !cat || p.section === cat || ('categories' in p && p.categories.some(c => c === cat))), [all, cat])
  const pins = useMemo(() => places.map(a => ({ key: a.id, name: a.name, label: String(a.n), lat: a.lat, lng: a.lng, colour: sections.find(s => s.id === a.section)?.colour })), [places, sections])
  const place = places.find(a => a.id === selected)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [recentre, setRecentre] = useState(0)
  const mobile = useMemo(() => matchMedia('(max-width: 899px)').matches, [])
  const drag = useRef<{ y: number; moved: boolean } | null>(null)
  const listEl = useRef<HTMLDivElement>(null)

  const select = (id: string | null) => {
    setParams(p => { id ? p.set('lugar', id) : p.delete('lugar'); return p }, { replace: true })
    setOpen(false)
  }
  useEffect(() => { listEl.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }) }, [selected])

  const down = (e: PointerEvent) => { drag.current = { y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const d = e.clientY - drag.current.y
    if (Math.abs(d) > 24) { drag.current.moved = true; setOpen(d < 0) }
  }
  const list = places.filter(a => normalise(a.name).includes(normalise(q.trim())))

  return (
    <div className="mapper">
      <h1 className="sr">{title}</h1>
      <MapView key={cat} label={title} focusZoom={focus} labelZoom={label} pins={pins} cluster selected={selected} onSelect={select} recentre={recentre} bottomInset={mobile ? 236 : 0} />
      <button type="button" className="recentre" onClick={() => { select(null); setRecentre(n => n + 1) }}><Icon name="centre" />{reset}</button>

      <div className={`sheet ${open ? 'sheet-open' : ''}`}>
        <button type="button" className="handle" aria-expanded={open} aria-label={open ? 'Recolher a lista' : 'Abrir a lista de lugares'}
          onPointerDown={down} onPointerMove={move}
          onClick={() => { if (!drag.current?.moved) setOpen(o => !o); drag.current = null }} onPointerCancel={() => { drag.current = null }}>
          <span />
        </button>
        {place && !open ? (
          <div className="mini" aria-live="polite">
            <Picture photo={heroOf(place.id)} sizes="400px" eager />
            <div>
              <div className="mini-body"><h2>{place.name}</h2>
              {place.areaNote && <p className="fine">{place.areaNote}</p>}
              <p className="mini-text">{place.description[0]}</p></div>
              <p className="mini-links">
                <Link className="btn" to={placeUrl(place.id)}>Abrir ficha</Link>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`} target="_blank" rel="noreferrer" aria-label="Direções no Google Maps">Google Maps</a>
                <a href={`https://maps.apple.com/?daddr=${place.lat},${place.lng}`} target="_blank" rel="noreferrer" aria-label="Direções no Apple Maps">Apple Maps</a>
              </p>
            </div>
            <button type="button" className="mini-close" aria-label="Fechar" onClick={() => select(null)}><Icon name="close" /></button>
          </div>
        ) : null}
        <div className={`map-list ${place && !open ? 'map-list-behind' : ''}`} ref={listEl}>
          <nav className="scope" aria-label="Área do mapa">
            <Link to="/mapa" aria-current={scope === 'city' ? 'page' : undefined}>Barcelona</Link>
            <Link to="/catalunha/mapa" aria-current={scope === 'beyond' ? 'page' : undefined}>Catalunha</Link>
          </nav>
          <label className="search"><Icon name="search" /><span className="sr">Procurar lugar</span>
            <input type="search" placeholder="Procurar um lugar" value={q} onFocus={() => setOpen(true)} onChange={e => setQ(e.target.value)} />
          </label>
          <label className="select map-filter"><span className="sr">Categoria</span>
            <select value={cat} onChange={e => { const v = e.target.value; setParams(v ? { categoria: v } : {}, { replace: true }) }}>
              <option value="">Todas as categorias</option>
              {sections.map(c => <option key={c.id} value={c.id}>{c.short}</option>)}
            </select>
          </label>
          {sections.map(c => {
            const items = list.filter(a => a.section === c.id)
            return items.length > 0 && (
              <section key={c.id}>
                <h2>{c.colour && <span className="dot" style={{ background: c.colour }} />}{c.short}</h2>
                <ul>{items.map(a => (
                  <li key={a.id}>
                    <button type="button" aria-current={a.id === selected || undefined} onClick={() => select(a.id)}><Block8 colour={c.colour}>{a.n}</Block8>{a.name}</button>
                  </li>
                ))}</ul>
              </section>
            )
          })}
          {!list.length && <p>Nenhum lugar com esse nome.</p>}
        </div>
      </div>
    </div>
  )
}
