import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { baseOf, placeOf } from '../engine'
import type { PlanDay, Row, State, Trip, Warn } from '../types'

export type Apply = (fn: (t: Trip) => Trip, msg?: string) => boolean

export const stateName: Record<State, string> = {
  confirmado: 'confirmado', estimado: 'estimado', recomendacao: 'recomendação do guia',
  desconhecido: 'desconhecido', ajustado: 'ajustado por você',
}
const stateHelp: Record<State, string> = {
  confirmado: 'vem de fonte verificável', estimado: 'foi calculado', recomendacao: 'orientação nossa',
  desconhecido: 'não temos o dado; confira', ajustado: 'você escolheu',
}
export const StateMark = ({ state }: { state: State }) => (
  <span className={`mv-st mv-st-${state}`}><i aria-hidden="true" />{stateName[state] ?? state}</span>
)
export const Legend = () => (
  <ul className="mv-legend" aria-label="Legenda dos estados">
    {(Object.keys(stateName) as State[]).map(s => <li key={s}><StateMark state={s} /> <span>{stateHelp[s]}</span></li>)}
  </ul>
)

export const byLevel = (w: Warn[]) => [...w].sort((a, b) => Number(a.level !== 'atencao') - Number(b.level !== 'atencao'))
export const Warns = ({ list }: { list: Warn[] }) => list.length ? (
  <ul className="mv-warns">
    {byLevel(list).map((w, i) => (
      <li key={i} className={`mv-warn mv-warn-${w.level}`}><strong>{w.level === 'atencao' ? 'Atenção' : 'Nota'}:</strong> {w.text}</li>
    ))}
  </ul>
) : null

export const dur = (min: number) => {
  const m = Math.max(0, Math.round(min))
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`
}
const week = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const asDate = (iso: string) => new Date(`${iso}T12:00:00`)
export const shortDate = (iso: string) => {
  const d = asDate(iso)
  return Number.isNaN(+d) ? iso : `${week[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`
}
export const longDate = (iso: string) => {
  const d = asDate(iso)
  return Number.isNaN(+d) ? iso : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/* Os nomes nunca podem derrubar a página. */
export const placeName = (id: string) => { try { return placeOf(id)?.nome ?? id } catch { return id } }
export const baseName = (id: string) => { try { return baseOf(id)?.nome ?? id } catch { return id } }

export const howName = { 'a-pe': 'A pé', carro: 'De carro', transporte: 'Transporte público', desconhecido: 'Deslocamento' } as const
export type LegRow = Extract<Row, { type: 'leg' }>
/** O que o texto do trecho acrescenta ao título (que já diz o meio e o tempo). */
export const legExtra = (r: LegRow) => (r.text ?? '').replace(`${howName[r.how]}, ${dur(r.min)}`, '').replace(/^ · /, '')
export type VisitRow = Extract<Row, { type: 'visit' }>
export const visitsOf = (d: PlanDay) => d.rows.filter((r): r is VisitRow => r.type === 'visit')
export const countStops = (t: Trip) => t.days.reduce((n, d) => n + d.stops.length, 0)

/** Campo que só grava ao sair, com Enter ou (opcionalmente) após uma pausa. */
export function Draft({ value, onCommit, valid = () => true, delay, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string; onCommit: (v: string) => void; valid?: (v: string) => boolean; delay?: number
}) {
  const [draft, setDraft] = useState(value)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const commit = useRef(onCommit)
  commit.current = onCommit
  useEffect(() => { setDraft(value) }, [value])
  useEffect(() => () => clearTimeout(timer.current), [])
  const save = (v: string) => {
    clearTimeout(timer.current)
    if (v !== value && valid(v)) commit.current(v)
  }
  return (
    <input {...props} value={draft}
      onChange={e => {
        const v = e.target.value
        setDraft(v)
        clearTimeout(timer.current)
        if (delay) timer.current = setTimeout(() => save(v), delay)
      }}
      onBlur={e => { const v = e.target.value; save(v); if (!valid(v)) setDraft(value) }}
      onKeyDown={e => { if (e.key === 'Enter') save(e.currentTarget.value) }}
    />
  )
}
