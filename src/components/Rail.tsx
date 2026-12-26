import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'

export type Part = { id: string; title: string }

/** Barra das seções, sempre à esquerda. No computador é uma lista que acompanha a rolagem;
 *  no celular, um traço fino por seção que, ao toque, abre a mesma lista. */
export function Rail({ parts, quiet }: { parts: Part[]; quiet?: boolean }) {
  const { search } = useLocation()
  const [now, setNow] = useState(0)
  const [open, setOpen] = useState(false)
  /** Antes de a pessoa chegar ao conteúdo (ainda no cabeçalho ou na foto) a barra do celular fica oculta. */
  const [idle, setIdle] = useState(true)
  /** Na primeira vez, um rótulo diz para que servem os traços. */
  const [hint, setHint] = useState(false)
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
      const box = nav.current?.closest('.paged')
      setIdle(!!box && box.getBoundingClientRect().top > innerHeight * .5)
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

  useEffect(() => {
    if (idle) return
    try { if (localStorage.getItem('rail-hint')) return } catch { return }
    setHint(true)
    const t = setTimeout(() => { setHint(false); try { localStorage.setItem('rail-hint', '1') } catch { /* sem armazenamento: só não lembra */ } }, 6000)
    return () => clearTimeout(t)
  }, [idle, parts.length])

  if (!parts.length) return null
  const at = Math.min(now, parts.length - 1)
  return (
    <nav className={`rail${open ? ' rail-open' : ''}${idle && !open ? ' rail-idle' : ''}`} aria-label="Seções da página" ref={nav} style={{ '--n': parts.length } as CSSProperties}>
      <button type="button" className="rail-strip" ref={button} aria-expanded={open} aria-controls={panel} aria-label={`Seções da página. Agora: ${parts[at].title}`} onClick={() => { setOpen(!open); setHint(false) }}>
        <svg className="rail-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9" /></svg>
        {parts.map((p, n) => <i key={p.id} className={n === at ? 'rail-now' : undefined} />)}
      </button>
      {hint && !quiet && !open && <span className="rail-hint" aria-hidden="true">Seções</span>}
      <ul id={panel} className="rail-list" ref={list}>
        {parts.map((p, n) => (
          <li key={p.id}><Link to={{ search, hash: p.id }} aria-current={n === at ? 'location' : undefined} onClick={() => { held.current = p.id; setNow(n); setOpen(false) }}>{p.title}</Link></li>
        ))}
      </ul>
    </nav>
  )
}
