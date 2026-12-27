import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../components/ui'
import { normalise } from '../../lib'
import { museumPlaces, nearDay, places, ticket } from '../engine'
import type { PPlace, Trip } from '../types'

/** Nomes legíveis dos tipos guardados nos dados. */
const tipoName: Record<string, string> = { 'parque-tematico': 'parque temático', esqui: 'esqui e montanha', 'sem-classificar': 'outro lugar' }
const tipoOf = (t: string) => tipoName[t] ?? t

/** Folha com busca sobre todos os lugares do guia. */
export default function AddPlace({ trip, day, onPick, onClose }: { trip: Trip; day: number; onPick: (id: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  // Fechar pelo próprio <dialog> devolve o foco ao botão que abriu a folha.
  const close = () => ref.current?.close()
  // autoFocus não serve aqui: o campo nasce antes de o <dialog> abrir.
  useEffect(() => { const d = ref.current; if (d && !d.open) { d.showModal(); d.querySelector('input')?.focus() } }, [])
  const where = new Map<string, number>()
  trip.days.forEach((d, i) => d.stops.forEach(s => { if (!where.has(s.p)) where.set(s.p, i + 1) }))
  const found = [...places, ...museumPlaces].filter(p => normalise(`${p.nome} ${tipoOf(p.tipo)} ${p.dest} ${p.mun ?? ''} ${p.id === 'placa-espanya-mnac' ? 'museu' : p.id === 'camp-nou' ? 'museu barça' : ''}`).includes(normalise(q.trim())))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  // sem busca, começa pelo que fica perto do dia
  const near = q.trim() ? [] : nearDay(trip, day)
  const groups: [string, PPlace[]][] = [['Perto deste dia', near], ...(['Barcelona', 'Catalunha'] as const).map((name): [string, PPlace[]] => [name, found.filter(p => !p.museu && p.bcn === (name === 'Barcelona') && !near.includes(p))]), ['Museus de Barcelona', found.filter(p => p.museu)]]
  return (
    <dialog ref={ref} className="mv-sheet" aria-labelledby="mv-add-title" onClose={onClose} onClick={e => { if (e.target === ref.current) close() }}>
      <div className="mv-sheet-in">
        <div className="mv-sheet-head">
          <h2 id="mv-add-title">Acrescentar ao dia {day + 1}</h2>
          <button type="button" className="mv-ico" aria-label="Fechar" onClick={close}><Icon name="close" /></button>
        </div>
        <label className="mv-field">
          <span>Buscar lugar</span>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Nome ou tipo" onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); close() } }} />
        </label>
        <p className="sr" aria-live="polite">{found.length} {found.length === 1 ? 'lugar' : 'lugares'}</p>
        <div className="mv-sheet-list">
          {groups.map(([name, list]) => {
            return list.length > 0 && (
              <section key={name}>
                <h3>{name}</h3>
                <ul>
                  {list.map(p => (
                    <li key={p.id}>
                      <button type="button" disabled={where.has(p.id)} onClick={() => { close(); onPick(p.id) }}>
                        <span><strong>{p.nome}</strong><small>{tipoOf(p.tipo)}</small><small>{ticket(p.id).text}{p.modo === 'ambos' ? ' · dá para ver só por fora' : ''}</small></span>
                        <span className="mv-pick">{where.has(p.id) ? <><Icon name="check" />dia {where.get(p.id)}</> : <Icon name="plus" />}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
          {!found.length && <p>Nenhum lugar com esse nome.</p>}
        </div>
      </div>
    </dialog>
  )
}
