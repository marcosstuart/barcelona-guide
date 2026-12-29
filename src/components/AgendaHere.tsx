/** "Acontece aqui nestes dias": as atividades ligadas a uma ficha, pelo id. Só no navegador, porque depende da data; sem nenhuma, nada aparece. */
import { useEffect, useState, type ReactNode } from 'react'

const find = async (id: string): Promise<{ count: number; content: ReactNode } | null> => {
  const [{ ending, liveItems, openDay, originOf, startsIn }, { EventCard }, { momentOf }, { lastHere }] = await Promise.all([import('../agenda-view'), import('./AgendaCard'), import('../moment'), import('../here')])
  const now = momentOf(new Date()), origin = originOf(lastHere())
  const list = liveItems(now).filter(e => e.guide === id).flatMap(e => { const date = openDay(e, now); return date ? [{ e, date }] : [] }).sort((a, b) => a.date.localeCompare(b.date))
  return list.length ? { count: list.length, content: <ul className="ag-cards ag-here">{list.map(({ e, date }) => <EventCard key={e.id} item={e} date={date} now={now} origin={origin} dated state={startsIn(e, now.date) ?? ending(e, date)} />)}</ul> } : null
}
/** `id`: o da ficha, ou "museu/<id>". */
export function useHappening(id: string | undefined) {
  const [found, setFound] = useState<{ count: number; content: ReactNode } | null>(null)
  useEffect(() => {
    let on = true
    setFound(null)
    // Sem rede ou com o arquivo trocado por uma publicação nova, a ficha segue sem o bloco.
    if (id) find(id).then(r => { if (on) setFound(r) }, () => {})
    return () => { on = false }
  }, [id])
  return found
}
/** Num museu, que não tem página própria: o bloco dentro do item. */
export function HappeningAt({ id }: { id: string }) {
  const found = useHappening(id)
  return found && <><h3>Acontece aqui nestes dias</h3>{found.content}</>
}
