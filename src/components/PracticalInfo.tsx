import type { ReactNode } from 'react'
import type { State } from '../planner/types'
import { glue } from '../lib'
import { Notice } from './Notice'
import { Section } from './Section'
import { QuietMark, StateLegend } from './StateMark'
import { Icon, Rich } from './ui'

export type InfoFact = { text: ReactNode; label?: string; state?: State; source?: string | null }
export type InfoKey = 'custo' | 'duracao' | 'quando' | 'carro' | 'reserva'
export type Info = Partial<Record<InfoKey, (InfoFact | false | null | undefined | '')[]>> & {
  site?: { url: string; label?: string }[]
  /** Texto do guia que complementa a linha, a um toque */
  more?: Partial<Record<InfoKey, ReactNode>>
  pending?: string[]
  /** Festas e tradições: "Quando acontece" no lugar de "Quando ir" */
  festival?: boolean
}

const order: [InfoKey, string][] = [['custo', 'Custo'], ['duracao', 'Duração'], ['quando', 'Quando ir'], ['carro', 'Sem carro?'], ['reserva', 'Reserva']]
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url } }
export const checkedNote = 'Consultado em dezembro de 2026. Confirme antes de ir.'
export const pendingText = (list: string[]) =>
  list.map(p => p[0].toLowerCase() + p.slice(1).replace(/[.\s]+$/, '')).join('; ').replace(/\((https?:[^)]+)\)/g, '([ver fonte]($1))') + '.'

/** Um horário por época em cada linha, quando o texto traz vários. */
const Long = ({ text }: { text: ReactNode }) => {
  if (typeof text !== 'string') return <>{text}</>
  if (text.length < 260) return <>{glue(text)}</>
  const parts = text.split(/(?<=[.)])\s+(?=\p{Lu}[\p{L}-]+)/u)
  return parts.length < 4 ? <>{glue(text)}</> : <ul>{parts.map(p => <li key={p}>{glue(p)}</li>)}</ul>
}

/** Bloco prático único: mesmos rótulos e mesma ordem em todas as fichas. Linha sem dado não aparece. */
export function PracticalInfo({ info }: { info: Info }) {
  const rows = order.map(([k, label]) => ({ k, label: k === 'quando' && info.festival ? 'Quando acontece' : label, facts: (info[k] ?? []).filter(f => !!f), more: info.more?.[k] })).filter(r => r.facts.length || r.more)
  const all = rows.flatMap(r => r.facts), sourced = all.some(f => f.source)
  const states = [...new Set(all.flatMap(f => (f.state || f.source ? [f.state ?? 'confirmado' as const] : [])))]
  return (
    <Section id="informacoes" title="Informações práticas">
      <dl className="info">
        {rows.map(r => (
          <div key={r.k}>
            <dt>{r.label}</dt>
            <dd>
              {r.facts.map((f, i) => (
                <div key={i} className="info-fact">
                  {f.label && <span className="info-label">{f.label}: </span>}<Long text={f.text} />{' '}
                  {(f.state || f.source) && <QuietMark state={f.state ?? 'confirmado'} />}
                  {f.source && <> <a className="src" href={f.source} target="_blank" rel="noreferrer">Fonte</a></>}
                </div>
              ))}
              {r.more && (r.facts.length ? <details className="info-more"><summary>Mais sobre {r.label.toLowerCase()}</summary><div>{r.more}</div></details> : r.more)}
            </dd>
          </div>
        ))}
        {!!info.site?.length && (
          <div><dt>Site oficial</dt><dd className="info-links">{info.site.map(s => <a key={s.url + s.label} href={s.url} target="_blank" rel="noreferrer">{s.label ?? host(s.url)}<Icon name="out" /></a>)}</dd></div>
        )}
      </dl>
      <StateLegend states={states} />
      {!!info.pending?.length && <Notice kind="confirmar"><Rich text={pendingText(info.pending)} /></Notice>}
      {sourced && <p className="fine">{checkedNote}</p>}
    </Section>
  )
}
