import type { ReactNode } from 'react'
import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { Notice } from '../../components/Notice'
import '../../components/state-mark.css'
import { baseOf, costDetail, costOutside, costText, euro, groupText, optionPrice, placeOf } from '../engine'
import type { Cost, Mode, PlanDay, Row, State, Trip, Warn } from '../types'

export type Apply = (fn: (t: Trip) => Trip, msg?: string | (() => string)) => boolean

const stateHelp: Record<State, string> = {
  confirmado: 'vem de fonte verificável', estimado: 'foi calculado', recomendacao: 'orientação nossa',
  desconhecido: 'não temos o dado; confira', ajustado: 'você escolheu',
}
/** Os quatro estados de um dado, sempre com estes nomes no planejador; "ajustado" é a escolha de quem viaja, não um estado do dado. */
export const stateName: Record<State, string> = { confirmado: 'Confirmado', estimado: 'Estimado', recomendacao: 'Recomendação do guia', desconhecido: 'Desconhecido', ajustado: 'Ajustado por você' }
/** Estado de um dado: sempre texto e forma. */
export const StateMark = ({ state }: { state: State }) => <span className={`mv-st mv-st-${state}`}><i aria-hidden="true" />{stateName[state] ?? state}</span>
/** Na linha do dia, o que é seguro leva só o sinal (com o nome para leitor de tela); a palavra fica para o que é estimado ou desconhecido. */
export const QuietMark = ({ state }: { state: State }) => (state === 'estimado' || state === 'desconhecido' ? <StateMark state={state} /> : (
  <span className={`mv-st mv-st-${state} mv-quiet`} title={stateName[state]}><i aria-hidden="true" /><span className="sr">({stateName[state]})</span></span>
))
const calm = (s: State) => s === 'confirmado' || s === 'recomendacao'
export const Legend = () => (
  <ul className="mv-legend" aria-label="Legenda dos estados">
    {(Object.keys(stateName) as State[]).map(s => <li key={s}>{calm(s) ? <span className={`mv-st mv-st-${s} mv-quiet`}><i aria-hidden="true" />{stateName[s]}</span> : <StateMark state={s} />} <span>{stateHelp[s]}</span></li>)}
  </ul>
)
/** A legenda numa linha, para os lugares discretos. */
export const StatesLine = () => <p className="fine mv-states-line">Estados dos dados: <strong>Confirmado</strong> vem de fonte verificável; <strong>Estimado</strong> foi calculado; <strong>Recomendação do guia</strong> é orientação nossa; <strong>Desconhecido</strong>: não temos o dado, confira.</p>

export const byLevel = (w: Warn[]) => [...w].sort((a, b) => Number(a.level !== 'atencao') - Number(b.level !== 'atencao'))
export const Warns = ({ list }: { list: Warn[] }) => list.length ? (
  <ul className="mv-warns">
    {byLevel(list).map((w, i) => (
      <li key={i}><Notice kind={w.level === 'atencao' ? 'atencao' : 'dica'} title={w.level === 'atencao' ? undefined : 'Nota'}>{w.text}</Notice></li>
    ))}
  </ul>
) : null

/** Total por adulto, com o que entra na conta e o que ficou de fora. `open`: tudo à vista, para o papel. */
export function CostBox({ label, cost, days, mode, people, kids, open, extra }: { label: string; cost: Cost; days: PlanDay[]; mode?: Mode | 'misto'; people?: number; kids?: number; open?: boolean; /** Controle que pertence à conta (número de adultos): vai para dentro do detalhe */ extra?: ReactNode }) {
  const c = costDetail(days)
  const body = (
    <dl className="mv-cost-list">
      {c.included.length > 0 && <><dt>Na conta</dt><dd>{c.included.map(x => `${x.nome}, ${euro(x.eur)}`).join('; ')}</dd></>}
      {c.unknown.length > 0 && <><dt>Pagos, sem preço confirmado</dt><dd>{c.unknown.join('; ')}</dd></>}
      {c.options.length > 0 && <><dt>Opcionais pagos, fora da conta</dt><dd>{c.options.map(x => `${x.nome}, ${optionPrice(x.eur)}`).join('; ')}</dd></>}
    </dl>
  )
  return (
    <div className="mv-cost">
      <p className="mv-head-cost"><strong>{label}:</strong> {costText(cost).replace(/ €/g, '\u00a0€')}.</p>
      {groupText(cost, people, kids) && <p className="mv-sub">{groupText(cost, people, kids).replace(/ €/g, '\u00a0€')}</p>}
      {mode && <p className="mv-sub">{costOutside(mode)}</p>}
      {(open || c.included.length + c.unknown.length + c.options.length === 0) ? <>{open && body}{extra}</> : <details className="mv-more"><summary>Quais ingressos entram nesta conta{extra ? ' e para quantas pessoas' : ''}</summary>{body}{extra}</details>}
    </div>
  )
}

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
const part = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { ...o, timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`))
/** "6 a 8 de março de 2027": o mesmo formato na lista de viagens, na viagem e na versão para imprimir. */
export function dateRange(a: string, b: string) {
  const full = { day: 'numeric', month: 'long', year: 'numeric' } as const
  if (a === b) return part(a, full)
  const from = a.slice(0, 7) === b.slice(0, 7) ? String(Number(a.slice(8))) : part(a, a.slice(0, 4) === b.slice(0, 4) ? { day: 'numeric', month: 'long' } : full)
  return `${from} a ${part(b, full)}`
}
export const longDate = (iso: string) => {
  const d = asDate(iso)
  return Number.isNaN(+d) ? iso : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/* Os nomes nunca podem derrubar a página. */
export const placeName = (id: string) => { try { return placeOf(id)?.nome ?? id } catch { return id } }
/** Barcelona é a casa de quem viaja: o guia não sabe nem mostra o endereço. */
export const HOME = 'Casa, em Barcelona'
export const baseLabel = (b: { id: string; nome: string }) => (b.id === 'barcelona' ? HOME : b.nome)
/** No meio de uma frase. */
export const inText = (b: { id: string; nome: string }) => baseLabel(b).replace(/^Casa/, 'casa')
export const baseName = (id: string) => { try { if (id === 'barcelona') return HOME; return baseOf(id)?.nome ?? id } catch { return id } }

export const howName = { 'a-pe': 'A pé', carro: 'De carro', transporte: 'Transporte público', desconhecido: 'Trecho sem ligação conhecida' } as const
export type LegRow = Extract<Row, { type: 'leg' }>
/** O que o texto do trecho acrescenta ao título (que já diz o meio e o tempo). */
export const legExtra = (r: LegRow) => (r.text ?? '').replace(`${howName[r.how]}, ${dur(r.min)}`, '').replace(/^ · /, '')
/** As frases que explicam a mudança de ordem: uma corre no texto, várias viram lista. Igual na leitura e na edição. */
export const Moves = ({ list }: { list: { k: string; txt: string }[] }) => (list.length === 1 ? <>{list[0].txt}</> : <ul>{list.map(x => <li key={x.k}>{x.txt}</li>)}</ul>)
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
