/** A viagem a mostrar na capa. Lê só o essencial do que o planejador guardou (chave e formato de planner/store.ts), para não carregá-lo na página inicial. */
type Bare = { id: string; name: string; date: string; days: unknown[]; edited?: number }
export type SavedTrip = { to: string; name: string; note: string }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const noon = (date: string) => new Date(`${date}T12:00:00`)
const end = (t: Bare) => { const d = noon(t.date); d.setDate(d.getDate() + t.days.length - 1); return iso(d) }

/** A de hoje; sem ela, a próxima; sem ela, a última em que se mexeu. A mesma ordem de "Minha viagem". */
export function savedTrip(): SavedTrip | null {
  try {
    const today = iso(new Date())
    const v = JSON.parse(localStorage.getItem('barcelona-guide-viagens') ?? '[]')
    const list = (Array.isArray(v) ? v as Bare[] : []).filter(x => x?.id && typeof x.name === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.date) && x.days?.length)
    const now = list.filter(x => today >= x.date && today <= end(x)).sort((a, b) => a.days.length - b.days.length || (b.edited ?? 0) - (a.edited ?? 0))[0]
    const t = now ?? list.filter(x => x.date > today).sort((a, b) => a.date.localeCompare(b.date))[0] ?? list[0]
    if (!t) return null
    const n = t.days.length, days = `${n} ${n === 1 ? 'dia' : 'dias'}`
    const note = now ? `Hoje é o dia ${Math.round((noon(today).getTime() - noon(t.date).getTime()) / 864e5) + 1} de ${n}` : `${days}, ${t.date > today ? 'a partir de' : 'desde'} ${noon(t.date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}`
    return { to: `/minha-viagem/viagem?id=${t.id}`, name: t.name, note }
  } catch { return null }
}
