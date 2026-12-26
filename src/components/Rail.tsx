import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export type Part = { id: string; title: string }

/** Barra fina na lateral: um traço por seção, com a atual em destaque. Repete o índice, por isso fica fora do leitor de tela e da tecla Tab. */
export function Rail({ parts }: { parts: Part[] }) {
  const { search } = useLocation()
  const [now, setNow] = useState(0)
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
    <div className="rail" aria-hidden="true">
      {parts.map((p, n) => <Link key={p.id} to={{ search, hash: p.id }} tabIndex={-1} className={n === now ? 'rail-now' : undefined}><span>{p.title}</span></Link>)}
    </div>
  )
}
