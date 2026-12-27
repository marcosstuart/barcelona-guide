import { useEffect, useId, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import './saved-note.css'

/* Uma confirmação de cada vez, em toda a página: a do último botão tocado. */
let now: { owner: string; text: string } | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()
const set = (next: typeof now) => { now = next; listeners.forEach(l => l()) }
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }

/** A caixa já está na página, vazia, antes do primeiro aviso: assim o leitor de tela o anuncia. */
let box: HTMLElement | undefined
const place = () => {
  if (box) return
  box = document.createElement('div')
  box.setAttribute('role', 'status')
  document.body.append(box)
}

/** Confirmação discreta de um favorito, com o caminho para a página deles. Devolve o que pôr na página e a função que avisa. */
export function useSavedNote(): [ReactNode, (text: string) => void] {
  const owner = useId()
  const note = useSyncExternalStore(subscribe, () => (now?.owner === owner ? now : null), () => null)
  useEffect(() => {
    place()
    return () => { if (now?.owner === owner) set(null) }
  }, [owner])
  const say = (text: string) => {
    clearTimeout(timer)
    timer = setTimeout(() => set(null), 5000)
    set({ owner, text })
  }
  return [note && box && createPortal(<p className="saved-note"><span>{note.text}</span><Link to="/favoritos">Ver favoritos</Link></p>, box), say]
}
