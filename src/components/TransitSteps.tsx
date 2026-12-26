import type { TransitOption } from '../data/types'
import './transit-steps.css'

/** Instrução de transporte público, sempre no mesmo formato em todas as páginas. */
export function TransitSteps({ options }: { options?: TransitOption[] }) {
  if (!options?.length) return null
  const many = options.length > 1
  return (
    <>
      {many && <p className="transit-pick">São alternativas: escolha uma das {options.length} opções.</p>}
      <ul className="transit">
        {options.map((o, n) => {
          const rows = [['Sai de', o.from], ['Linha', o.line], ['Baldeação', o.via], ['Desce em', o.to ?? 'parada de descida não confirmada'], ['Depois', o.lastLeg], ['Volta de', o.back]]
          const sources = [...new Set(Object.values(o.source))]
          return (
            <li key={o.line + o.to}>
              {many && <p className="transit-n">Opção {n + 1}</p>}
              <dl>{rows.map(([label, text]) => text && <div key={label} className={label === 'Desce em' ? 'transit-off' : undefined}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
              <p className="transit-src">{sources.map((s, i) => <a key={s} href={s} target="_blank" rel="noreferrer">Fonte{sources.length > 1 && ` ${i + 1}`}</a>)}</p>
            </li>
          )
        })}
      </ul>
    </>
  )
}
