import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './banner.css'

type Bare = { id: string; name: string; date: string; days: unknown[]; edited?: number }
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const end = (t: Bare) => { const d = new Date(`${t.date}T12:00:00`); d.setDate(d.getDate() + t.days.length - 1); return iso(d) }

/* Lê só o essencial do que está guardado (a chave é a de store.ts), para não carregar o planejador na página inicial. */
function active(): (Bare & { day: number }) | null {
  try {
    const today = iso(new Date()), list = JSON.parse(localStorage.getItem('barcelona-guide-viagens') ?? '[]') as Bare[]
    const t = list.filter(x => x?.id && typeof x.name === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.date) && x.days?.length && today >= x.date && today <= end(x))
      .sort((a, b) => a.days.length - b.days.length || (b.edited ?? 0) - (a.edited ?? 0))[0]
    return t ? { ...t, day: Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${t.date}T12:00:00Z`)) / 864e5) + 1 } : null
  } catch { return null }
}

/** Cartão "Em viagem hoje". Sem propriedades; não mostra nada quando nenhuma viagem salva neste aparelho está acontecendo hoje. */
export function ActiveTripBanner() {
  const [t, setT] = useState(active)
  useEffect(() => {
    const again = () => setT(active())
    window.addEventListener('storage', again)
    document.addEventListener('visibilitychange', again)
    return () => { window.removeEventListener('storage', again); document.removeEventListener('visibilitychange', again) }
  }, [])
  if (!t) return null
  return (
    <aside className="trip-now" aria-label="Viagem em andamento">
      <p><strong>Em viagem hoje: {t.name}</strong><span>Dia {t.day} de {t.days.length}</span></p>
      <Link className="btn btn-light" to={`/minha-viagem/viagem?id=${t.id}`}>Abrir o dia de hoje</Link>
    </aside>
  )
}
export default ActiveTripBanner
