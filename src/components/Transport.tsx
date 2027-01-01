import { useEffect, useState, type ReactNode } from 'react'
import carJson from '../data/car-times.json'
import transportJson from '../data/practical/transport.json'
import type { TransitOption } from '../data/types'
import { verifiedOf } from '../region'
import { transitIds } from '../transit-ids'
import { roadTime } from '../roads'
import { Notice } from './Notice'
import type { InfoFact } from './PracticalInfo'
import { TransitSteps } from './TransitSteps'
import { Fontes, fontesDe } from './Molde'

/** validity: período em que o horário vale, como a fonte o dá. timetable: data do horário publicado. validUntil: fim da validade.
 *  unclearDate: data guardada sem se saber se é a do horário ou a da consulta; não é data de verificação. */
type Fact = string | { text: string; source?: string; validity?: string; timetable?: string; validUntil?: string; unclearDate?: string }
/** class: 1 e 2, prático sem carro; 3 e 4, carro recomendado. works: obras que mexem na linha. */
type Transport = { class?: 1 | 2 | 3 | 4; works?: Fact; mode?: Fact; from?: Fact; duration?: Fact; changes?: Fact; frequency?: Fact; lastReturn?: Fact; price?: Fact; local?: Fact; parking?: Fact; visit?: Fact; pending?: string[]; options?: TransitOption[] }
const transport = transportJson as unknown as Record<string, Transport>
export const hasTransport = (id: string) => !!transport[id]

export { transitIds }

const names: Record<string, string> = {
  // Expansão de 2027: início
  "aiguestortes": "Parque Nacional d'Aigüestortes i Estany de Sant Maurici", "vall-de-boi": "Vall de Boí", "val-d-aran": "Val d'Aran", "neve-pirineus-de-lleida": "Neve nos Pirineus de Lleida", "pedraforca": "Pedraforca", "cadi-moixero": "Parc Natural del Cadí-Moixeró", "fonts-del-llobregat": "Fonts del Llobregat", "esqui-nordico-cerdanya": "Esqui nórdico na Cerdanya", "via-verda-carrilet": "Via Verda del Carrilet: Olot a Girona", "alta-garrotxa": "Alta Garrotxa: Sadernes e Sant Aniol", "serra-albera": "Serra de l'Albera", "monells-ullastret": "Monells e Ullastret", "calas-de-palamos": "Calas de Palamós", "cami-de-ronda": "Camí de Ronda da Costa Brava", "illes-medes": "Illes Medes e L'Estartit", "montseny": "Parque Natural do Montseny", "sant-llorenc-del-munt": "Sant Llorenç del Munt i l'Obac", "sau-guilleries": "Pantà de Sau e Guilleries-Savassona", "praias-do-garraf": "Praias do Garraf", "praias-do-maresme": "Praias do Maresme", "mont-rebei": "Congost de Mont-rebei", "montsec": "Serra del Montsec e Àger", "geoparc-origens": "Geoparc Orígens", "noguera-pallaresa": "Noguera Pallaresa", "montsant": "Montsant, Escaladei e La Morera", "siurana": "Siurana", "prades": "Prades e Muntanyes de Prades", "els-ports": "Parc Natural dels Ports", "estrets-arnes": "Estrets d'Arnes e rio Algars", "terra-alta": "Terra Alta", "bosc-de-la-marquesa": "Bosc de la Marquesa e Cala Fonda",
  // Expansão de 2027: fim
  montblanc: 'Montblanc', poblet: 'Poblet', 'santes-creus': 'Santes Creus', valls: 'Valls', besalu: 'Besalú', garrotxa: 'Garrotxa', peratallada: 'Peratallada', pals: 'Pals', vallter: 'Vallter', 'port-del-comte': 'Port del Comte',
  'cap-de-creus': 'Cap de Creus', aiguamolls: 'Aiguamolls de l’Empordà', 'sant-pere-de-rodes': 'Sant Pere de Rodes', 'tossa-de-mar': 'Tossa de Mar', palamos: 'Palamós', begur: 'Begur', 'l-escala': 'L’Escala',
  cadaques: 'Cadaqués', sitges: 'Sitges', montserrat: 'Montserrat', girona: 'Girona', figueres: 'Figueres', tarragona: 'Tarragona', portaventura: 'PortAventura', rupit: 'Rupit', 'vall-de-nuria': 'Vall de Núria', 'la-molina': 'La Molina', berga: 'Berga', cardona: 'Cardona', vic: 'Vic', ripoll: 'Ripoll', 'colonia-guell': 'Colònia Güell', 'delta-de-lebre': 'Delta do Ebro', 'sant-sadurni': 'Sant Sadurní d’Anoia',
}

/** Só as instruções de saída, linha e descida de um ou mais destinos. */
export const Transit = ({ ids }: { ids: string[] }) => <>{ids.map(id => <TransitSteps key={id} options={transport[id]?.options} />)}</>

const rows: [keyof Transport, string][] = [['mode', 'Transporte'], ['from', 'Partida'], ['duration', 'Duração'], ['changes', 'Baldeações'], ['frequency', 'Frequência'], ['lastReturn', 'Última volta'], ['local', 'No local']]
type Read = Exclude<Fact, string>
const read = (f: Fact): Read => (typeof f === 'string' ? { text: f } : f)
const sentence = (o: Read) => o.text[0].toUpperCase() + o.text.slice(1) + (o.validity ? ` (${o.validity.replace(/(\d{2})\/(\d{2})\/(\d{4})/g, (_, d, m, y) => `${+d}/${+m}/${y}`).replace(/–(?=\d{1,2}\/)/, ' a ')})` : '')
const Src = ({ url }: { url?: string }) => url ? <a className="src" href={url} target="_blank" rel="noreferrer">Fonte</a> : null

/** Onde ver o horário de uma data: o buscador do operador, quando a fonte é um PDF ou uma consulta de um só dia. */
const timetableOf = (url?: string) => !url ? undefined : /rodalies\.gencat/.test(url) ? 'https://rodalies.gencat.cat/ca/horaris/' : /renfe\.com/.test(url) ? 'https://www.renfe.com/es/es' : url
const lastDay = (f: Read) => {
  const iso = f.validUntil?.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
  if (iso) return iso
  const m = f.validity?.match(/–\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  return m && `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
}
/** Horário com data: convida a conferir e avisa, no aparelho, quando já passou da validade. */
function Dated({ f }: { f: Read }) {
  const [over, setOver] = useState(false)
  const end = lastDay(f), url = timetableOf(f.source)
  useEffect(() => { setOver(!!end && new Date().toLocaleDateString('sv-SE') > end) }, [end])
  if (!url || !(f.validity || f.timetable || f.validUntil || f.unclearDate || /\d\/20\d\d|\b20\d\d\b/.test(f.text))) return null
  return <span className="dated">{over && <strong>Este horário já venceu. </strong>}<a href={url} target="_blank" rel="noreferrer">Confira o horário da sua data</a></span>
}

/** Estrada que fecha a carros em parte do ano. */
const closed: Record<string, string> = { cadaques: 'cap-de-creus-aiguamolls', 'cap-de-creus': 'cap-de-creus-aiguamolls' }
const carTimes = carJson as Record<string, { min: number; km: number; ate?: string }>
/** Lugares onde o guia recomenda ir de carro. */
export const wantsCar = (id: string) => (transport[id]?.class ?? 1) >= 3
const parkingOf = (id: string) => (transport[id]?.parking ? read(transport[id].parking!) : undefined)
const restrictionOf = (id: string) => (closed[id] ? verifiedOf(closed[id])?.season : undefined)
/** De carro: tempo até o primeiro lugar, estacionamento de cada um e, quando há, a restrição da estrada. `road` troca o tempo de ida pelo do dia inteiro. */
export function CarInfo({ ids, road }: { ids: string[]; road?: ReactNode }) {
  const c = carTimes[ids[0]], known = ids.filter(k => parkingOf(k)), rule = ids.map(restrictionOf).find(Boolean)
  if (!c && !road) return null
  return (
    <dl className="facts-dl">
      <div><dt>De carro</dt><dd>{road ?? <>Cerca de {c.km} km e {roadTime(c.min)} a partir de Barcelona, só a ida{c.ate && `, até ${c.ate}`}. Estimativa sem trânsito nem paradas.</>}</dd></div>
      {(known.length > 0 || ids.some(wantsCar)) && (
        <div><dt>Estacionamento</dt><dd>
          {known.map(k => { const p = parkingOf(k)!; return <div key={k}>{ids.length > 1 && `${names[k] ?? k}: `}{sentence(p)} <Src url={p.source} /></div> })}
          {!known.length && <span className="trail-missing">não informado: confira no site do lugar</span>}
        </dd></div>
      )}
      {rule && <div><dt>Restrição na estrada</dt><dd>{rule.text} <Src url={rule.source} /></dd></div>}
    </dl>
  )
}

/** Nas trilhas, a mesma informação numa frase, antes do transporte público. */
export function CarHint({ place }: { place: string }) {
  const ids = transitIds(place), c = ids.length === 1 ? carTimes[ids[0]] : undefined
  if (!ids.some(wantsCar)) return null
  const parking = c && parkingOf(ids[0])
  return <p><strong>De carro (recomendado):</strong> {c ? `cerca de ${c.km} km e ${roadTime(c.min)} de Barcelona até a zona, só a ida, sem trânsito. Estacionamento: ${parking ? parking.text : 'não informado'}` : 'os tempos a partir de Barcelona estão em "Como chegar", na página do lugar'}{!(c && parking) && '.'}</p>
}

/** Fatos de transporte com fonte. Onde o carro é recomendado, ele vem primeiro. O custo fica no bloco "Informações práticas" (`fareFacts`). */
export function TransportInfo({ id, car = true, children }: { id: string; car?: boolean; children?: ReactNode }) {
  const t = transport[id]
  if (!t) return <>{children}</>
  const first = car && wantsCar(id), pending = t.pending?.filter(p => p !== 'estacionamento' && p !== 'Estacionamento')
  return (
    <>
      {first && <><CarInfo ids={[id]} /><p className="how">De transporte público</p></>}
      {children}
      {t.works && <Notice kind="atencao" title="Obras na linha">{read(t.works).text} <Src url={read(t.works).source} /></Notice>}
      <TransitSteps options={t.options} />
      <dl className="facts-dl">{rows.map(([k, label]) => {
        const f = t[k] as Fact | undefined
        if (!f || (k === 'from' && t.options?.length)) return null
        const o = read(f)
        return <div key={k}><dt>{label}</dt><dd>{sentence(o)} <Src url={o.source} />{(k === 'lastReturn' || k === 'frequency') && <Dated f={o} />}</dd></div>
      })}</dl>
      {car && !first && <CarInfo ids={[id]} />}
      {!!pending?.length && <Notice kind="confirmar">{pending.map(p => p.replace(/[.\s]+$/, '')).join('; ')}.</Notice>}
    </>
  )
}
/** Uma opção de transporte em passos: de onde sai, onde troca, onde desce. */
export const Passos = ({ o }: { o: TransitOption }) => (
  <ol className="md-steps">
    <li><b>{o.from ?? 'De onde você estiver'}</b><small>{o.line}</small></li>
    {o.via && <li><b>{o.via}</b></li>}
    <li><b>Desça em {o.to ?? 'parada não confirmada'}</b>{o.lastLeg && <small>{o.lastLeg}</small>}</li>
  </ol>
)
const tabela: [keyof Transport, string][] = [['duration', 'Duração'], ['frequency', 'Frequência'], ['changes', 'Baldeações'], ['local', 'No local'], ['price', 'Passagem']]

/** Como chegar no molde das fichas: uma aba por opção (e uma para o carro), passos, caixa da última volta, passagem e fontes recolhidas.
 *  `options` sozinho serve às atrações da cidade, que só têm a linha e a estação. */
export function Ways({ id, options, abas, children }: { id?: string; options?: TransitOption[]; abas?: string[]; children?: ReactNode }) {
  const t = id ? transport[id] : undefined
  const opts = options ?? t?.options ?? []
  const car = !!id && !!carTimes[id]
  const tabs = [...opts.map((o, n) => ({ label: abas?.[n] ?? (opts.length > 1 ? `Opção ${n + 1}` : 'Transporte público'), o })), ...(car ? [{ label: 'De carro', o: undefined }] : [])]
  if (car && wantsCar(id!)) tabs.unshift(tabs.pop()!)
  const [tab, setTab] = useState(0)
  if (!t && !opts.length) return <>{children}</>
  const on = tabs[tab] ?? tabs[0], back = t?.lastReturn ? read(t.lastReturn) : undefined
  const pending = t?.pending?.filter(p => p !== 'estacionamento' && p !== 'Estacionamento')
  const facts = t ? tabela.flatMap(([k, label]) => { const f = t[k] as Fact | undefined; return f ? [{ label, o: read(f) }] : [] }) : []
  return (
    <>
      {children}
      {tabs.length > 1 && <div className="md-seg" role="group" aria-label="Como ir">{tabs.map((x, n) => <button key={x.label} type="button" aria-pressed={n === tab} onClick={() => setTab(n)}>{x.label}</button>)}</div>}
      {on && !on.o && id ? <CarInfo ids={[id]} /> : (
        <>
          {t?.works && <Notice kind="atencao" title="Obras na linha">{read(t.works).text}</Notice>}
          {on?.o && <Passos o={on.o} />}
          {(back || on?.o?.back) && (
            <div className="md-back">
              <small>Última volta</small>
              {back ? <b>{sentence(back)}</b> : <b>Confira o último horário na sua data</b>}
              {on?.o?.back && <span>Volta: {on.o.back}</span>}
              {back && <Dated f={back} />}
            </div>
          )}
          {facts.length > 0 && <table className="md-kv md-l"><tbody>{facts.map(f => <tr key={f.label}><td>{f.label}</td><td>{sentence(f.o)}{f.label === 'Frequência' && <Dated f={f.o} />}</td></tr>)}</tbody></table>}
        </>
      )}
      {!!pending?.length && <Notice kind="confirmar">{pending.map(p => p.replace(/[.\s]+$/, '')).join('; ')}.</Notice>}
      <Fontes list={fontesDe([...opts.flatMap(o => Object.values(o.source)), ...facts.map(f => f.o.source), back?.source, t?.works ? read(t.works).source : undefined])} />
    </>
  )
}
/** Vários destinos numa ficha: cada um recolhido, com o mesmo molde dentro. */
export const WaysList = ({ ids, abas, children }: { ids: string[]; abas?: string[]; children?: ReactNode }) => {
  const list = ids.filter(hasTransport)
  return list.length === 1 ? <Ways id={list[0]} abas={abas}>{children}</Ways> : <>{children}{list.map(k => <Point key={k} title={names[k] ?? k} more="Ver ida e volta"><Ways id={k} /></Point>)}</>
}

/** Um destino entre vários: recolhido, abre no clique. */
export const Point = ({ title, more = 'Ver como chegar', children }: { title: string; more?: string; children: ReactNode }) => (
  <details className="point">
    <summary><h3>{title}</h3><span className="sight-more"><span className="when-closed">{more}</span><span className="when-open">Fechar</span></span></summary>
    {children}
  </details>
)
/** Um ou mais destinos, com o nome de cada um quando são vários. */
export const TransportList = ({ ids, car, children }: { ids: string[]; car?: boolean; /** abre a parte do transporte público, quando o destino é um só */ children?: ReactNode }) => {
  const list = ids.filter(hasTransport)
  return list.length === 1 ? <TransportInfo id={list[0]} car={car}>{children}</TransportInfo> : <>{children}{list.map(k => <Point key={k} title={names[k] ?? k}><TransportInfo id={k} car={car} /></Point>)}</>
}

/** Passagem e ingresso guardados com o transporte, para a linha "Custo". */
export const fareFacts = (ids: string[], tickets: boolean): InfoFact[] => ids.filter(hasTransport).flatMap((k, _, all) => {
  const of = all.length > 1 ? `, ${names[k] ?? k}` : ''
  const fact = (label: string, f?: Fact): InfoFact[] => (f ? [{ label: label + of, text: sentence(read(f)), source: read(f).source, state: read(f).source ? 'confirmado' : 'estimado' }] : [])
  return [...(tickets ? fact('Ingresso', transport[k].visit) : []), ...fact('Passagem', transport[k].price)]
})
