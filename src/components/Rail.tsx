import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'

export type Part = { id: string; title: string }

/** Barra das seções, sempre à esquerda. No computador é uma lista que acompanha a rolagem;
 *  no celular, um traço fino por seção que, ao toque, abre a mesma lista. */
export function Rail({ parts }: { parts: Part[] }) {
  const { search } = useLocation()
  const [now, setNow] = useState(0)
  const [open, setOpen] = useState(false)
  const panel = useId()
  const nav = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null)
  /** Seção escolhida na barra: vale até a pessoa rolar, mesmo que seja curta demais para chegar ao alto. */
  const held = useRef<string | null>(null)
  const ids = parts.map(p => p.id).join()

  useEffect(() => {
    const all = ids.split(',')
    let frame = 0
    const check = () => {
      frame = 0
      if (held.current && all.includes(held.current)) return setNow(all.indexOf(held.current))
      const line = innerHeight * .35
      // No fim da página vale a última seção, mesmo que curta demais para chegar ao alto.
      if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return setNow(all.length - 1)
      setNow(Math.max(0, all.findLastIndex(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line)))
    }
    const ask = () => { frame ||= requestAnimationFrame(check) }
    const free = () => { held.current = null }
    const events = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    check()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    events.forEach(e => addEventListener(e, free, { passive: true }))
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
      events.forEach(e => removeEventListener(e, free))
    }
  }, [ids])

  // Lista mais alta que a tela: a seção atual fica sempre à vista, sem mexer na página.
  useEffect(() => {
    const box = list.current, item = box?.children[now] as HTMLElement | undefined
    if (!box || !item) return
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop
    else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight
  }, [now, open])

  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    addEventListener('pointerdown', out)
    addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc) }
  }, [open])

  if (!parts.length) return null
  const at = Math.min(now, parts.length - 1)
  return (
    <nav className={`rail${open ? ' rail-open' : ''}`} aria-label="Seções da página" ref={nav} style={{ '--n': parts.length } as CSSProperties}>
      <button type="button" className="rail-strip" ref={button} aria-expanded={open} aria-controls={panel} aria-label={`Seções da página. Agora: ${parts[at].title}`} onClick={() => setOpen(!open)}>
        {parts.map((p, n) => <i key={p.id} className={n === at ? 'rail-now' : undefined} />)}
      </button>
      <ul id={panel} className="rail-list" ref={list}>
        {parts.map((p, n) => (
          <li key={p.id}><Link to={{ search, hash: p.id }} aria-current={n === at ? 'location' : undefined} onClick={() => { held.current = p.id; setNow(n); setOpen(false) }}>{p.title}</Link></li>
        ))}
      </ul>
    </nav>
  )
}
