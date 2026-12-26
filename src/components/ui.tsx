import { Fragment, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Block, Photo, Place } from '../data/types'
import { asset, heroOf, placeUrl, toggleSaved, useSaved } from '../lib'

const paths = {
  heart: 'M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z',
  check: 'M4.500 12.500l5 5 10-11',
  pin: 'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11zM12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z',
  share: 'M12 15V4M8 7.500L12 3.500l4 4M5 12v7.500h14V12',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20',
  arrow: 'M4 12h15M13.500 6.500L19 12l-5.500 5.500',
  back: 'M20 12H5M10.500 6.500L5 12l5.500 5.500',
  home: 'M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z',
  grid: 'M4 4h6.500v9H4zM13.500 4H20v5.500h-6.500zM4 16h6.500v4H4zM13.500 12.500H20V20h-6.500z',
  map: 'M3.500 6.500l5.500-2.500 6 2.500 5.500-2.500v13.500L15 20l-6-2.500L3.500 20zM9 4v13.500M15 6.500V20',
  days: 'M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8',
  centre: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z',
  close: 'M6 6l12 12M18 6L6 18',
  cup: 'M5 8.500h11v6a4.500 4.500 0 0 1-4.500 4.500h-2A4.500 4.500 0 0 1 5 14.500zM16 10h1.500a2.300 2.300 0 0 1 0 4.700H16M8.500 3.500v2M12 3.500v2',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700',
  peaks: 'M2.500 19.500l6.500-12 4 7 2.500-4 6 9zM7 11.200l2 1.500 2-1.500',
  flame: 'M12 21a6 6 0 0 1-6-6c0-3 2-4.500 3-7 2 1 2.500 2.500 2.500 4 1.500-1.500 2-4 1.500-8.500C17 6 18 10.500 18 15a6 6 0 0 1-6 6z',
  trip: 'M4 8h16v12H4zM9 8V4.500h6V8M8.500 8v12M15.500 8v12',
  out: 'M9 5H5v14h14v-4M13 5h6v6M19 5l-9 9',
  up: 'M12 19V5M6.500 10.500L12 5l5.500 5.500',
  down: 'M12 5v14M6.500 13.500L12 19l5.500-5.500',
  plus: 'M12 5v14M5 12h14',
  trash: 'M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13M10 10.500v6M14 10.500v6',
  mail: 'M3.500 6h17v12h-17zM3.500 7l8.500 6.500L20.500 7',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8M12 12.500v5M9.500 15h5',
  print: 'M7 9V3.500h10V9M7 17H4V9h16v8h-3M7 14h10v6.500H7z',
  undo: 'M8.500 5L4 9.500 8.500 14M4 9.500h10a6 6 0 0 1 0 12h-3',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  unlock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 6.800-1.200',
}
export type IconName = keyof typeof paths
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
)

export function Picture({ photo, sizes, eager, className }: { photo?: Photo; sizes: string; eager?: boolean; className?: string }) {
  if (!photo) return <div className={`photo-missing ${className ?? ''}`} role="img" aria-label="Foto indisponível"><span>Foto indisponível</span></div>
  return (
    <img
      className={className}
      src={asset(`${photo.file}-800.jpg`)}
      srcSet={`${asset(`${photo.file}-800.jpg`)} 800w, ${asset(`${photo.file}.jpg`)} ${photo.width}w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  )
}

export const Credit = ({ photo }: { photo: Photo }) => (
  <small className="credit">Foto: <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>, {photo.license}</small>
)

/** Converte [texto](url) em ligação. */
export const Rich = ({ text }: { text: string }) => (
  <>
    {text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
      const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      return m ? <a key={i} href={m[2]} target="_blank" rel="noreferrer">{m[1]}</a> : <Fragment key={i}>{part}</Fragment>
    })}
  </>
)

export const Blocks = ({ blocks }: { blocks: Block[] }) => (
  <>
    {blocks.map((b, i) =>
      b.list ? <ul key={i}>{b.list.map(t => <li key={t}><Rich text={t} /></li>)}</ul> : <p key={i}><Rich text={b.p!} /></p>)}
  </>
)

export const Block8 = ({ children, colour }: { children: ReactNode; colour?: string }) => <span className="block8" style={colour ? { background: colour } : undefined}>{children}</span>

export function SaveButtons({ id, name, labels }: { id: string; name: string; labels?: boolean }) {
  const { fav, seen } = useSaved()
  const f = fav.includes(id), s = seen.includes(id)
  return (
    <div className="save">
      <button type="button" className="save-btn" aria-pressed={f} onClick={() => toggleSaved('fav', id)} aria-label={labels ? undefined : `Favorito: ${name}`}>
        <Icon name="heart" />{labels && (f ? 'Nos favoritos' : 'Favorito')}
      </button>
      <button type="button" className="save-btn" aria-pressed={s} onClick={() => toggleSaved('seen', id)} aria-label={labels ? undefined : `Visitado: ${name}`}>
        <Icon name="check" />{labels && (s ? 'Visitado' : 'Marcar visitado')}
      </button>
    </div>
  )
}

export function ShareButton({ title }: { title: string }) {
  const [msg, setMsg] = useState('')
  const share = async () => {
    const url = location.href
    if (navigator.share) {
      try { await navigator.share({ title, url }) } catch { /* cancelado */ }
      return
    }
    try { await navigator.clipboard.writeText(url); setMsg('Link copiado') } catch { setMsg('Copie o link da barra de endereço') }
    setTimeout(() => setMsg(''), 2500)
  }
  return <button type="button" className="save-btn" onClick={share}><Icon name="share" /><span aria-live="polite">{msg || 'Compartilhar'}</span></button>
}

export function PlaceCard({ place, kicker, sizes = '(min-width: 900px) 33vw, 100vw', className = '' }: { place: Place & { n?: number }; kicker?: string; sizes?: string; className?: string }) {
  return (
    <article className={`card ${className}`}>
      <div className="card-photo">
        <Picture photo={heroOf(place.id)} sizes={sizes} />
        <SaveButtons id={place.id} name={place.name} />
      </div>
      <div className="card-text">
        <h3><Link to={placeUrl(place.id)}>{place.name}</Link></h3>
        <p>{place.description[0]}</p>
        <p className="card-meta">{kicker && <span>{kicker}</span>}<span>{place.priceTag}</span></p>
      </div>
    </article>
  )
}
