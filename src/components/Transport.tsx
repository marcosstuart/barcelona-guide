import transportJson from '../data/practical/transport.json'
import linesJson from '../data/trips-lines.json'
import type { TransitOption } from '../data/types'
import { Notice } from './Notice'
import type { InfoFact } from './PracticalInfo'
import { TransitSteps } from './TransitSteps'

/** validity: período em que o horário vale, como a fonte o dá. timetable: data do horário publicado. validUntil: fim da validade.
 *  unclearDate: data guardada sem se saber se é a do horário ou a da consulta; não é data de verificação. */
type Fact = string | { text: string; source?: string; validity?: string; timetable?: string; validUntil?: string; unclearDate?: string }
type Transport = { mode?: Fact; from?: Fact; duration?: Fact; changes?: Fact; frequency?: Fact; lastReturn?: Fact; price?: Fact; local?: Fact; parking?: Fact; visit?: Fact; pending?: string[]; options?: TransitOption[] }
const transport = transportJson as unknown as Record<string, Transport>
export const hasTransport = (id: string) => !!transport[id]

export const roads = linesJson as unknown as Record<string, { m: number; min: number; line: [number, number][] }>
const roadTime = (min: number) => { const r = Math.round(min / 5) * 5, h = Math.floor(r / 60), m = r % 60; return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min` }
export const roadText = (key: string) => { const r = roads[key]; return r && `cerca de ${Math.round(r.m / 1000)} km e ${roadTime(r.min)} ao volante, sem trânsito nem paradas` }

/** Chaves de transport.json para as fichas cujo id não é o mesmo. */
export const transitIds = (id: string) => ({
  'la-molina-masella': ['la-molina'], 'vallter-port-del-comte': ['vallter', 'port-del-comte'], 'cap-de-creus-aiguamolls': ['cap-de-creus', 'aiguamolls'], mosteiros: ['poblet', 'santes-creus'], 'peratallada-pals': ['peratallada', 'pals'],
  'costa-brava': ['tossa-de-mar', 'palamos', 'begur', 'l-escala'], 'la-patum': ['berga'], 'santa-tecla': ['tarragona'], 'carnaval-sitges': ['sitges'],
} as Record<string, string[]>)[id] ?? [id]

const names: Record<string, string> = {
  montblanc: 'Montblanc', poblet: 'Poblet', 'santes-creus': 'Santes Creus', valls: 'Valls', besalu: 'Besalú', garrotxa: 'Garrotxa', peratallada: 'Peratallada', pals: 'Pals', vallter: 'Vallter', 'port-del-comte': 'Port del Comte',
  'cap-de-creus': 'Cap de Creus', aiguamolls: 'Aiguamolls de l’Empordà', 'sant-pere-de-rodes': 'Sant Pere de Rodes', 'tossa-de-mar': 'Tossa de Mar', palamos: 'Palamós', begur: 'Begur', 'l-escala': 'L’Escala',
}

/** Só as instruções de saída, linha e descida de um ou mais destinos. */
export const Transit = ({ ids }: { ids: string[] }) => <>{ids.map(id => <TransitSteps key={id} options={transport[id]?.options} />)}</>

const rows: [keyof Transport, string][] = [['mode', 'Transporte'], ['from', 'Partida'], ['duration', 'Duração'], ['changes', 'Baldeações'], ['frequency', 'Frequência'], ['lastReturn', 'Última volta'], ['local', 'No local'], ['parking', 'Estacionamento']]
const read = (f: Fact) => (typeof f === 'string' ? { text: f, source: undefined, validity: undefined } : f)
const sentence = (o: { text: string; validity?: string }) => o.text[0].toUpperCase() + o.text.slice(1) + (o.validity ? ` (${o.validity})` : '')

/** Fatos de transporte com fonte. O custo fica no bloco "Informações práticas" (`fareFacts`). */
export function TransportInfo({ id }: { id: string }) {
  const t = transport[id]
  if (!t) return null
  return (
    <>
      <TransitSteps options={t.options} />
      <dl className="facts-dl">{rows.map(([k, label]) => {
        const f = t[k] as Fact | undefined
        if (!f || (k === 'from' && t.options?.length)) return null
        const o = read(f)
        return <div key={k}><dt>{label}</dt><dd>{sentence(o)} {o.source && <a className="src" href={o.source} target="_blank" rel="noreferrer">Fonte</a>}</dd></div>
      })}</dl>
      {!!t.pending?.length && <Notice kind="confirmar">{t.pending.map(p => p.replace(/[.\s]+$/, '')).join('; ')}.</Notice>}
    </>
  )
}
/** Um ou mais destinos, com o nome de cada um quando são vários. */
export const TransportList = ({ ids }: { ids: string[] }) => <>{ids.filter(hasTransport).map((k, _, all) => <div key={k} className="point">{all.length > 1 && <h3>{names[k] ?? k}</h3>}<TransportInfo id={k} /></div>)}</>

/** Passagem e ingresso guardados com o transporte, para a linha "Custo". */
export const fareFacts = (ids: string[], tickets: boolean): InfoFact[] => ids.filter(hasTransport).flatMap((k, _, all) => {
  const of = all.length > 1 ? `, ${names[k] ?? k}` : ''
  const fact = (label: string, f?: Fact): InfoFact[] => (f ? [{ label: label + of, text: sentence(read(f)), source: read(f).source, state: read(f).source ? 'confirmado' : 'estimado' }] : [])
  return [...(tickets ? fact('Ingresso', transport[k].visit) : []), ...fact('Passagem', transport[k].price)]
})
