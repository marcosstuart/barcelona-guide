import modesJson from './data/visit-modes.json'

/** Como se visita cada lugar e quanto custa entrar. As chaves são os ids do planejador (planner.json → lugares). */
type Mode = { modo: 'ambos' | 'so-entrar' | 'livre'; foraMin: number | null; foraNota: string | null; preco: { adulto: number | null; gratis: boolean; texto: string | null; fonte: string | null; est: string } }
const modes = modesJson as unknown as Record<string, Mode>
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
  let min = 0, max = 0, unknown = false, inside = false
  const seen = new Set<string>()
  for (const v of visits.map(x => (typeof x === 'string' ? { id: x } : x) as Visit)) for (const id of plannerIds(v.id)) {
    const m = modes[id]
    if (v.out || seen.has(id)) continue
    seen.add(id)
    if (m.modo === 'livre') { if (/€|pag/i.test(m.preco.texto ?? '')) inside = true; continue }
    if (m.preco.adulto === null) { unknown = true; continue }
    max += m.preco.adulto
    if (m.modo === 'so-entrar' && !v.both) min += m.preco.adulto
  }
  return { min, max, unknown, inside }
}

/** Versão curta, para cartões. */
export function ticketShort(visits: (string | Visit)[]) {
  const { min, max, unknown, inside } = tickets(visits)
  if (!max) return unknown ? 'Ingressos pagos' : inside ? 'Grátis, com atrações pagas' : 'Grátis'
  const range = min === max ? `${eur(max)} €` : min ? `${eur(min)}–${eur(max)} €` : `Até ${eur(max)} €`
  return `${range}${unknown ? ' ou mais' : ''} em ingressos`
}
/** Versão por extenso, para o bloco prático. */
export function ticketLong(visits: (string | Visit)[]) {
  const { min, max, unknown, inside } = tickets(visits)
  const tail = [unknown && 'Há ingressos cujo preço o guia não tem.', inside && 'Alguns lugares gratuitos têm atrações pagas à parte.'].filter(Boolean).join(' ')
  const head = !max ? (unknown ? 'Ingressos pagos.' : 'Grátis.')
    : min === max ? `${eur(max)} € em ingressos, por adulto.`
    : min ? `${eur(min)} € em ingressos, por adulto, vendo por fora o que der; ${eur(max)} € entrando em tudo.`
    : `Grátis vendo tudo por fora; ${eur(max)} € em ingressos, por adulto, entrando em tudo.`
  return [head, tail].filter(Boolean).join(' ')
}
