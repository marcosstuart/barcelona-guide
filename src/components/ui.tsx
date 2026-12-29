import { Fragment, useState, type ReactNode } from 'react'
import type { Block, Photo } from '../data/types'
import { asset } from '../lib'
import { setFav, toggleSaved, useSaved } from '../saved'
import { Icon } from './Icon'
import { useSavedNote } from './SavedNote'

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

/** Guardar ou tirar um favorito, com a confirmação ao pé da tela. O nome diz o que o botão faz; `aria-pressed`, se já está guardado. */
function useFav(id: string, name: string) {
  const on = useSaved().fav.includes(id)
  const [note, say] = useSavedNote()
  const press = () => { setFav(id, !on); say(on ? 'Tirado dos favoritos.' : 'Guardado nos favoritos.') }
  return { note, props: { type: 'button' as const, 'aria-pressed': on, 'aria-label': `Guardar nos favoritos: ${name}`, onClick: press } }
}

/** Só o coração, sobre a foto do cartão. */
export function Heart({ id, name }: { id: string; name: string }) {
  const { note, props } = useFav(id, name)
  return <><button className="heart" title="Guardar nos favoritos" {...props}><Icon name="heart" /></button>{note}</>
}

/** A mesma marcação em todo o guia: "Já vi"; num prato, "Já provei"; numa atividade da Agenda, "Já fui". */
export const seenWord = (id: string) => (id.startsWith('prato/') ? 'Já provei' : id.startsWith('agenda/') ? 'Já fui' : 'Já vi')

export function SaveButtons({ id, name }: { id: string; name: string }) {
  const { seen } = useSaved()
  const { note, props } = useFav(id, name)
  return (
    <>
      <button className="btn btn-quiet" {...props}><Icon name="heart" />Favorito</button>{note}
      <button type="button" className="btn btn-quiet" aria-pressed={seen.includes(id)} aria-label={`${seenWord(id)}: ${name}`} onClick={() => toggleSaved('seen', id)}><Icon name="check" />{seenWord(id)}{seen.includes(id) && <span className="fine acts-on"> · marcado</span>}</button>
    </>
  )
}

export function ShareButton({ title, anchor, text, link }: { title: string; anchor?: string; /** O que vai junto do link: dia, horário, lugar */ text?: string; /** O endereço a enviar, quando não é o da barra */ link?: string }) {
  const [msg, setMsg] = useState('')
  const share = async () => {
    const url = link ?? (anchor ? `${location.href.split('#')[0]}#${anchor}` : location.href)
    if (navigator.share) {
      try { await navigator.share({ title, ...(text && { text }), url }) } catch { /* cancelado */ }
      return
    }
    try { await navigator.clipboard.writeText(text ? `${text}\n${url}` : url); setMsg(text ? 'Copiado' : 'Link copiado') } catch { setMsg('Copie o link da barra de endereço') }
    setTimeout(() => setMsg(''), 2500)
  }
  return <button type="button" className="btn btn-quiet" onClick={share}><Icon name="share" /><span aria-live="polite">{msg || 'Enviar'}</span></button>
}
