import modesJson from './data/visit-modes.json'
import paidJson from './data/paid-inside.json'

/** Como se visita cada lugar e quanto custa entrar. As chaves são os ids do planejador (planner.json → lugares). */
type Mode = { modo: 'ambos' | 'so-entrar' | 'livre'; foraMin: number | null; foraNota: string | null; preco: { adulto: number | null; gratis: boolean; texto: string | null; fonte: string | null; est: string } }
const modes = modesJson as unknown as Record<string, Mode>
/** Atrações pagas dentro de lugares de acesso livre: opcionais, nunca somadas. `lugar`: tem ficha própria, e o preço vem de lá. */
const paid = paidJson as unknown as Record<string, { nome: string; lugar?: string; adulto: number | null }[]>
export const modeOf = (id: string): Mode | undefined => modes[id]

/** Fichas que juntam vários lugares do planejador. */
const groups: Record<string, string[]> = {
  mosteiros: ['poblet', 'santes-creus', 'sant-pere-de-rodes'], 'vallter-port-del-comte': ['vallter', 'port-del-comte'],
  'cap-de-creus-aiguamolls': ['cap-de-creus', 'aiguamolls'], 'peratallada-pals': ['peratallada', 'pals'],
}
/** Lugares do planejador que correspondem a uma ficha; vazio se ela não estiver lá (festas, Costa Brava inteira). */
export const plannerIds = (id: string): string[] => groups[id] ?? (modes[id] ? [id] : [])
export const addToTrip = (ids: string[], days?: number) => {
  const list = [...new Set(ids.flatMap(plannerIds))]
  return list.length ? `/minha-viagem?lugar=${list.join(',')}${days ? `&dias=${days}` : ''}` : undefined
}

const eur = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','))
export type Visit = { id: string; /** só por fora, sem ingresso */ out?: boolean; /** dá para ver das duas maneiras, mesmo que a ficha só fale em entrar */ both?: boolean }

/** Ingressos de adulto de um conjunto de lugares: do mínimo (o que dá para ver por fora fica por fora) ao máximo (entrar em tudo). */
export function tickets(visits: (string | Visit)[]) {
  let min = 0, max = 0, unknown = 0
  const seen = new Set<string>(), free: string[] = []
  for (const v of visits.map(x => (typeof x === 'string' ? { id: x } : x) as Visit)) for (const id of plannerIds(v.id)) {
    const m = modes[id]
    if (v.out || seen.has(id)) continue
    seen.add(id)
    if (m.modo === 'livre') { free.push(id); continue }
    if (m.preco.adulto === null) { unknown++; continue }
    max += m.preco.adulto
    if (m.modo === 'so-entrar' && !v.both) min += m.preco.adulto
  }
  const options = free.flatMap(id => (paid[id] ?? []).filter(x => !x.lugar || !seen.has(x.lugar)).map(x => ({ nome: x.nome, eur: x.lugar ? modes[x.lugar].preco.adulto : x.adulto })))
  return { min, max, unknown, options }
}

/** Versão curta, para cartões. */
export function ticketShort(visits: (string | Visit)[]) {
  const { min, max, unknown, options } = tickets(visits)
  if (!max) return unknown ? 'Ingressos sem preço confirmado' : options.length ? 'Grátis, com atrações pagas' : 'Grátis'
  const range = min === max ? `A partir de ${eur(max)} €` : min ? `${eur(min)}–${eur(max)} €` : `Até ${eur(max)} €`
  return `${range} em ingressos${unknown ? ', fora os sem preço' : ''}`
}
/** Versão por extenso, para o bloco prático. */
export function ticketLong(visits: (string | Visit)[]) {
  const { min, max, unknown, options } = tickets(visits)
  const tail = [
    unknown && (unknown === 1 ? 'Fora da conta: 1 ingresso sem preço confirmado.' : `Fora da conta: ${unknown} ingressos sem preço confirmado.`),
    options.length && `Opcionais pagos, à parte: ${options.map(o => `${o.nome} (${o.eur === null ? 'sem preço confirmado' : `a partir de ${eur(o.eur)} €`})`).join('; ')}.`,
  ].filter(Boolean).join(' ')
  const head = !max ? (unknown ? 'Ingressos pagos.' : 'Grátis.')
    : min === max ? `A partir de ${eur(max)} € em ingressos, por adulto.`
    : min ? `A partir de ${eur(min)} € em ingressos, por adulto, vendo por fora o que der; ${eur(max)} € entrando em tudo.`
    : `Grátis vendo tudo por fora; a partir de ${eur(max)} € em ingressos, por adulto, entrando em tudo.`
  return [head, tail].filter(Boolean).join(' ')
}
