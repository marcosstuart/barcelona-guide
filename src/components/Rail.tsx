import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export type Part = { id: string; title: string }

/** Barra fina na lateral: um traço por seção, com a atual em destaque. Repete o índice, por isso fica fora da tecla Tab. */
export function Rail({ parts }: { parts: Part[] }) {
  const { search } = useLocation()
  const [now, setNow] = useState(0)
  const [tip, setTip] = useState(-1)
  // No toque não há "passar o mouse": o nome da seção aparece por um instante.
  useEffect(() => { if (tip < 0) return; const t = setTimeout(() => setTip(-1), 1600); return () => clearTimeout(t) }, [tip])
  const ids = parts.map(p => p.id).join()
  useEffect(() => {
    const list = ids.split(',')
    let frame = 0
    const check = () => {
      frame = 0
      const line = innerHeight * .35
      // No fim da página vale a última seção, mesmo que curta demais para chegar ao alto.
      if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return setNow(list.length - 1)
      setNow(Math.max(0, list.findLastIndex(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line)))
    }
    const ask = () => { frame ||= requestAnimationFrame(check) }
    check()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask) }
  }, [ids])
  return (
    <nav className="rail" aria-label="Posição na página">
      {parts.map((p, n) => <Link key={p.id} to={{ search, hash: p.id }} tabIndex={-1} aria-label={p.title} title={p.title} aria-current={n === now ? 'location' : undefined} onPointerDown={() => setTip(n)} className={n === now ? 'rail-now' : undefined}><span className={n === tip ? 'rail-tip' : undefined}>{p.title}</span></Link>)}
    </nav>
  )
}
