import modesJson from './data/visit-modes.json' with { type: 'json' }
import paidJson from './data/paid-inside.json' with { type: 'json' }
import routesJson from './data/route-tickets.json' with { type: 'json' }

/** Como se visita cada lugar e quanto custa entrar. As chaves são os ids do planejador (planner.json → lugares). */
type Mode = { modo: 'ambos' | 'so-entrar' | 'livre'; foraMin: number | null; foraNota: string | null; preco: { adulto: number | null; gratis: boolean; texto: string | null; fonte: string | null; est: string } }
const modes = modesJson as unknown as Record<string, Mode>
/** Atrações pagas dentro de lugares de acesso livre: opcionais, nunca somadas. `lugar`: tem ficha própria, e o preço vem de lá. */
type Paid = { nome: string; /** é por ela que se vai ao lugar */ principal?: true; lugar?: string; adulto: number | null; porData?: { de: string; ate: string; adulto: number }[] }
const paid = paidJson as unknown as Record<string, Paid[]>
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
export type Visit = { id: string; /** só por fora, sem ingresso */ out?: boolean; /** dá para ver das duas maneiras, mesmo que a ficha só fale em entrar */ both?: boolean; /** o roteiro visita, com hora, a atração principal paga deste lugar livre: entra na conta */ main?: boolean; /** vem de um roteiro: a atração principal que ele não visita é só mais uma opção */ route?: boolean; /** dia em que o roteiro visita a atração principal */ day?: number; /** a atração principal fica para outro dia: não se repete neste */ other?: boolean }

/** Lugares de um passeio ou roteiro tal como o planejador os copia, dizendo quais o texto só vê por fora: a conta do cartão é a mesma da viagem. */
export const routeVisits = (id: string): Visit[] | undefined => (routesJson as Record<string, string[]>)[id]?.map(x => (x[0] === '-' ? { id: x.slice(1), out: true } : x[0] === '+' ? { id: x.slice(1).split('#')[0], main: true, route: true, day: +x.split('#')[1] } : { id: x, route: true }))
/** Os lugares de um dia, com o que o roteiro inteiro diz de cada um. */
export const dayStops = (id: string, stops: string[], day: number): (string | Visit)[] => stops.map(s => { const v = routeVisits(id)?.find(x => x.id === s); return !v ? s : v.main && v.day !== day ? { id: s, route: true, other: true } : v })

/** Ingressos de adulto de um conjunto de lugares: do mínimo (o que dá para ver por fora fica por fora) ao máximo (entrar em tudo). */
export function tickets(visits: (string | Visit)[]) {
  let min = 0, max = 0, unknown = 0
  const seen = new Set<string>(), free: Visit[] = [], counted: Paid[] = []
  for (const v of visits.map(x => (typeof x === 'string' ? { id: x } : x) as Visit)) for (const id of plannerIds(v.id)) {
    const m = modes[id]
    if (v.out || seen.has(id)) continue
    seen.add(id)
    if (m.modo === 'livre') {
      free.push({ ...v, id })
      const main = v.main && paid[id]?.find(x => x.principal && x.adulto)
      if (main) { counted.push(main); max += main.adulto!; min += main.adulto! }
      continue
    }
    if (m.preco.adulto === null) { unknown++; continue }
    max += m.preco.adulto
    if (m.modo === 'so-entrar' && !v.both) min += m.preco.adulto
  }
  const options = free.flatMap(({ id, route, other }) => (paid[id] ?? []).filter(x => !counted.includes(x) && !(other && x.principal)).filter(x => !x.lugar || !seen.has(x.lugar)).map(x => ({ nome: x.nome, principal: !!x.principal && !route, eur: x.lugar ? modes[x.lugar].preco.adulto : x.adulto })))
  return { min, max, unknown, options, counted }
}

/** Versão curta, para cartões. */
export function ticketShort(visits: (string | Visit)[]) {
  const { max, unknown, options } = tickets(visits)
  if (!max) {
    const main = options.filter(o => o.principal)
    if (main.length) return `${main.length > 1 ? 'Atrações principais' : 'Atração principal'} a partir de ${eur(Math.min(...main.map(o => o.eur!)))} €`
    if (unknown) return 'Ingressos sem preço confirmado'
    return options.length ? 'Entrada livre, com atrações pagas' : 'Grátis'
  }
  return `A partir de ${eur(max)} € em ingressos${unknown ? ', fora os sem preço' : ''}`
}
/** Versão por extenso, para o bloco prático. `inside`: o que quer dizer o valor maior. Onde a entrada é livre mas o principal é pago, começa pela atração principal, não por "Grátis". */
export function ticketLong(visits: (string | Visit)[], inside = 'entrando em tudo') {
  const { min, max, unknown, options: all, counted } = tickets(visits)
  const main = max ? [] : all.filter(o => o.principal), options = all.filter(o => !main.includes(o))
  const day = (x: string) => `${+x.slice(3)}/${+x.slice(0, 2)}`
  const tail = [
    ...counted.flatMap(x => (x.porData ?? []).map(d => `${x.nome}: ${eur(d.adulto)} € de ${day(d.de)} a ${day(d.ate)}, em vez de ${eur(x.adulto!)} €.`)),
    unknown && (unknown === 1 ? 'Fora da conta: 1 ingresso sem preço confirmado.' : `Fora da conta: ${unknown} ingressos sem preço confirmado.`),
    options.length && `Opcionais pagos, à parte: ${options.map(o => `${o.nome} (${o.eur === null ? 'sem preço confirmado' : `a partir de ${eur(o.eur)} €`})`).join('; ')}.`,
  ].filter(Boolean).join(' ')
  const head = !max ? (main.length ? `${main.map(o => `${o.nome}: a partir de ${eur(o.eur!)} €`).join('; ')}, por adulto. ${unknown ? 'Passear é livre.' : visits.length > 1 ? 'Os lugares têm entrada livre.' : 'O lugar em si tem entrada livre.'}` : unknown ? 'Ingressos pagos.' : options.length ? 'Entrada livre.' : 'Grátis.')
    : min === max ? `A partir de ${eur(max)} € em ingressos, por adulto.`
    : min ? `A partir de ${eur(max)} € em ingressos, por adulto, ${inside}; ${eur(min)} € vendo por fora o que der.`
    : `A partir de ${eur(max)} € em ingressos, por adulto, ${inside}; grátis vendo tudo por fora.`
  return [head, tail].filter(Boolean).join(' ')
}
