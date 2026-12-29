// A regra da posição de um roteiro, sem dependências, para poder ser testada sozinha (run-pos.test.ts).
/** Uma tela, só com o que a posição precisa. */
export type Pg = { day: number; home?: 'ida' | 'volta'; n?: number; of?: number; pt?: number; pts?: number }
/**
 * Onde se está, dito pelo que a tela é: a parada de referência (pela identidade dela; na saída de casa é a primeira do dia, na volta a última),
 * o ponto, se é saída ou volta, as paradas já vistas (percorridas até o fim com o botão de avançar), as que a viagem dava como já visitadas
 * e as que vinham depois da referência. Abrir uma parada pela visão geral, ou espiar a seguinte, não a torna vista.
 */
export type Anchor = { s: string[]; pt?: number; home?: 'ida' | 'volta'; seen: string[]; after?: string[]; done?: string[] }

const has = (u: string[], list: string[]) => u.some(x => list.includes(x))

/** A parada da tela `from` fica vista quando se avança dela para a tela seguinte e essa já é outra coisa (outra parada ou a volta). */
export const completed = (pages: Pg[], units: string[][][], from: number, to: number): string[] => {
  const a = pages[from], b = pages[to]
  return a && b && to === from + 1 && !a.home && (b.home || b.day !== a.day || b.n !== a.n) ? units[a.day][(a.n ?? 1) - 1] : []
}

/** `seen`: as paradas já percorridas até o fim. `done`: as que a viagem dá agora como já visitadas. */
export const anchorOf = (pages: Pg[], units: string[][][], i: number, seen: string[] = [], done: string[] = []): Anchor | undefined => {
  const p = pages[i]
  if (!p) return undefined
  const of = (x: Pg) => units[x.day][(x.n ?? 1) - 1], day = units[p.day]
  const s = p.home === 'ida' ? day[0] : p.home === 'volta' ? day[day.length - 1] : of(p)
  const flat = units.flat(), at = flat.indexOf(s)
  return { s, pt: p.pt, home: p.home, seen: [...new Set(seen)], after: flat.slice(at + 1).flat(), done }
}

/**
 * A tela guardada, procurada no roteiro como ele é agora. Uma regra só:
 * 1. a parada em que se estava, no mesmo ponto, se ainda existe, não foi marcada como já visitada e não foi adiada;
 * 2. se foi adiada (uma parada não vista que vinha depois passou para antes dela), essa parada não vista, e a adiada volta a contar como não vista;
 *    o mesmo se uma parada anterior deixou de estar marcada como já visitada;
 * 3. se saiu ou foi marcada como já visitada, a primeira parada não vista, na ordem de agora;
 * 4. se todas já foram vistas, a ficha da última que ficou.
 * `done`: paradas que a viagem dá como já visitadas. `marked`: essas e as puladas. Devolve a tela, se é exatamente a guardada, e o que conta como visto dali em diante.
 */
export function locate(pages: Pg[], units: string[][][], i: number, anchor?: Anchor | string, done: string[] = [], marked: string[] = done) {
  const fallback = Math.max(0, Math.min(i, pages.length - 1))
  // Roteiro começado numa versão anterior do site: só há o número da tela.
  if (!anchor || typeof anchor === 'string' || !Array.isArray(anchor.s)) return { k: fallback, exact: true, seen: [] as string[] }
  const of = (x: Pg) => units[x.day][(x.n ?? 1) - 1]
  // `walked`: só o que foi percorrido, e é só isso que se guarda. As marcas da viagem («Já visitei», «Pular») leem-se a cada vez, para poderem ser desfeitas.
  let walked = [...new Set(anchor.seen ?? [])]
  const seen = [...new Set([...walked, ...done])]
  const cards = pages.map((p, k) => ({ p, k })).filter(x => !x.p.home && x.p.pt === undefined)
  if (!cards.length) return { k: 0, exact: false, seen: walked }
  type Card = (typeof cards)[number]
  const unseen = (c: Card) => !has(of(c.p), seen)
  // Vindo de uma saída ou de uma volta, começa-se pela saída do dia, se a parada for a primeira dele.
  const go = (c: Card) => ({ k: anchor.home && c.p.n === 1 ? c.k - 1 : c.k, exact: false, seen: walked })
  const onward = (skip?: Card) => { const next = cards.find(c => c !== skip && unseen(c)); return next ? go(next) : { k: cards[cards.length - 1].k, exact: false, seen: walked } }
  const match = cards.filter(c => has(of(c.p), anchor.s)), mine = anchor.home === 'volta' ? match[match.length - 1] : match[0]
  if (!mine) return onward()
  // Passou à frente: uma parada não vista que vinha depois da referência está agora antes dela (a referência foi adiada),
  // ou uma parada anterior que a viagem dava como já visitada deixou de estar marcada.
  const undone = (anchor.done ?? []).filter(u => !walked.includes(u) && !marked.includes(u))
  const jumped = cards.slice(0, cards.indexOf(mine)).find(c => unseen(c) && has(of(c.p), [...(anchor.after ?? []), ...undone]))
  if (!anchor.home) {
    if (has(of(mine.p), done)) return onward(mine)
    if (jumped) { walked = walked.filter(u => !anchor.s.includes(u)); return go(jumped) }
    return { k: anchor.pt !== undefined && anchor.pt < (mine.p.pts ?? 0) ? mine.k + 1 + anchor.pt : mine.k, exact: true, seen: walked }
  }
  if (jumped) return go(jumped)
  if (anchor.home === 'ida') return mine.p.n === 1 && !has(of(mine.p), done) ? { k: mine.k - 1, exact: true, seen: walked } : onward()
  // Volta: vale se a parada de referência ainda fecha o dia; se entrou outra depois dela, é para lá que se vai.
  if (mine.p.n !== mine.p.of) return { k: cards[cards.indexOf(mine) + 1].k, exact: false, seen: walked }
  const back = mine.k + (mine.p.pts ?? 0) + 1
  return back === pages.length - 1 && cards.some(unseen) ? onward() : { k: back, exact: true, seen: walked }
}
