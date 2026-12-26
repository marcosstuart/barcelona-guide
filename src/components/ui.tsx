import { Fragment, useState, type ReactNode } from 'react'
import type { Block, Photo } from '../data/types'
import { asset, toggleSaved, useSaved } from '../lib'
import { Icon } from './Icon'

export { Icon, type IconName } from './Icon'

export function Picture({ photo, sizes, eager, className }: { photo?: Photo; sizes: string; eager?: boolean; className?: string }) {
  if (!photo) return <div className={`photo-missing ${className ?? ''}`} role="img" aria-label="Foto indisponível"><span>Foto indisponível</span></div>
  return (
    <img
      className={className}
      src={asset(`${photo.file}-800.jpg`)}
      srcSet={`${asset(`${photo.file}-400.jpg`)} 400w, ${asset(`${photo.file}-800.jpg`)} 800w, ${asset(`${photo.file}.jpg`)} ${photo.width}w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      style={photo.focus ? { objectPosition: photo.focus } : undefined}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding={eager ? undefined : 'async'}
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

/** Só o coração, sobre a foto do cartão. */
export function Heart({ id, name }: { id: string; name: string }) {
  const f = useSaved().fav.includes(id)
  return <button type="button" className="heart" aria-pressed={f} onClick={() => toggleSaved('fav', id)} aria-label={`Favorito: ${name}`}><Icon name="heart" /></button>
}

/** A mesma marcação em todo o guia: "Já vi"; num prato, "Já provei". */
export const seenWord = (id: string) => (id.startsWith('prato/') ? 'Já provei' : 'Já vi')

export function SaveButtons({ id, name }: { id: string; name: string }) {
  const { fav, seen } = useSaved()
  return (
    <>
      <button type="button" className="btn btn-quiet" aria-pressed={fav.includes(id)} aria-label={`Favorito: ${name}`} onClick={() => toggleSaved('fav', id)}><Icon name="heart" />Favorito</button>
      <button type="button" className="btn btn-quiet" aria-pressed={seen.includes(id)} aria-label={`${seenWord(id)}: ${name}`} onClick={() => toggleSaved('seen', id)}><Icon name="check" />{seenWord(id)}</button>
    </>
  )
}

export function ShareButton({ title, anchor }: { title: string; anchor?: string }) {
  const [msg, setMsg] = useState('')
  const share = async () => {
    const url = anchor ? `${location.href.split('#')[0]}#${anchor}` : location.href
    if (navigator.share) {
      try { await navigator.share({ title, url }) } catch { /* cancelado */ }
      return
    }
    try { await navigator.clipboard.writeText(url); setMsg('Link copiado') } catch { setMsg('Copie o link da barra de endereço') }
    setTimeout(() => setMsg(''), 2500)
  }
  return <button type="button" className="btn btn-quiet" onClick={share}><Icon name="share" /><span aria-live="polite">{msg || 'Compartilhar'}</span></button>
}
