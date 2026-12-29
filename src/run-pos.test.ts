// A regra da posição, testada com milhares de viagens alteradas ao acaso: nunca pular parada não vista, nunca voltar a uma já vista.
import { anchorOf, completed, locate, type Pg } from './run-pos.ts'

let n = 0, bad = 0
const check = (ok: boolean, what: string) => { n++; if (!ok) { bad++; if (bad <= 10) console.log('FALHA:', what) } }
let seed = 12345
const rnd = (k: number) => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return k > 0 ? (seed >>> 8) % k : 0 }
type S = { uid: string; pts: number }
const pagesOf = (days: S[][]): Pg[] => days.flatMap((d, day) => (d.length ? [{ day, home: 'ida' as const }, ...d.flatMap((s, i) => { const at = { day, n: i + 1, of: d.length, pts: s.pts }; return [at, ...Array.from({ length: s.pts }, (_, pt) => ({ ...at, pt }))] }), { day, home: 'volta' as const }] : []))
const unitsOf = (days: S[][]) => days.map(d => d.map(s => s.uid.split(',')))
const stopAt = (days: S[][], p: Pg) => (p.home ? undefined : days[p.day][p.n! - 1])
let id = 0
const fresh = (): S => ({ uid: `k${++id}`, pts: rnd(4) })

for (let t = 0; t < 20000; t++) {
  const days: S[][] = Array.from({ length: 1 + rnd(4) }, () => Array.from({ length: rnd(4) }, fresh))
  if (!days.some(d => d.length)) continue
  const pages = pagesOf(days), i = rnd(pages.length - 1), cur = pages[i]
  // a pessoa andou tela a tela até aqui: viu as paradas anteriores e a desta tela
  const seen = new Set(pages.slice(0, i).filter(p => !p.home && (cur.home || p.day !== cur.day || p.n !== cur.n)).map(p => stopAt(days, p)!.uid))
  const anchor = anchorOf(pages, unitsOf(days), i, [...seen])!, oldOrder = days.flat().map(s => s.uid)
  // alterações: tirar paradas, tirar um dia, trocar a ordem, acrescentar
  let now = days.map(d => [...d])
  for (let e = 1 + rnd(3); e > 0; e--) {
    const kind = rnd(5), d = rnd(now.length)
    if (kind === 0 && now[d].length) now[d].splice(rnd(now[d].length), 1)
    else if (kind === 1 && now.length > 1) now.splice(d, 1)
    else if (kind === 2 && now[d].length > 1) { const a = rnd(now[d].length), [x] = now[d].splice(a, 1); now[d].splice(rnd(now[d].length + 1), 0, x) }
    else if (kind === 3) now[d].splice(rnd(now[d].length + 1), 0, fresh())
    else if (kind === 4 && now[d].length) { const [x] = now[d].splice(rnd(now[d].length), 1); now[rnd(now.length)].push(x) }
  }
  const after = pagesOf(now)
  if (!after.length) continue
  // às vezes a viagem marca paradas como já visitadas
  const order = now.flat().map(s => s.uid), done = rnd(3) === 0 ? order.filter(() => rnd(4) === 0) : []
  for (const u of done) seen.add(u)
  const at = locate(after, unitsOf(now), i, anchor, done), land = after[at.k], unseen = order.filter(u => !seen.has(u))
  const what = JSON.stringify({ days, i, cur, now, at, land })
  check(!!land, 'tela inexistente ' + what)
  if (!land) continue
  const landStop = stopAt(now, land)?.uid, curStop = stopAt(days, cur)?.uid
  const wasAfter = (u: string) => oldOrder.indexOf(u) > oldOrder.indexOf(curStop ?? anchor.s[0])
  if (curStop && order.includes(curStop) && !done.includes(curStop)) {
    // adiada: a primeira não vista que vinha depois e agora vem antes
    const jumped = order.slice(0, order.indexOf(curStop)).find(u => !seen.has(u) && wasAfter(u))
    if (jumped) { check(landStop === jumped && land.pt === undefined, 'parada adiada: devia ir para a que passou à frente ' + what); check(!at.seen.includes(curStop), 'parada adiada continua como vista ' + what) }
    else {
      check(landStop === curStop, 'a parada em que se estava existe e não foi mantida ' + what)
      const pts = now.flat().find(s => s.uid === curStop)!.pts
      check(land.pt === (cur.pt !== undefined && cur.pt < pts ? cur.pt : undefined), 'o ponto não foi mantido ' + what)
    }
  } else if (curStop) {
    // a parada saiu: a primeira não vista, ou a última que ficou
    const rest = unseen.filter(u => u !== curStop)
    check(landStop === (rest[0] ?? order[order.length - 1]) && land.pt === undefined, 'parada retirada ou já visitada: destino errado ' + what)
  } else {
    // saída ou volta: nunca cair numa parada já vista havendo não vistas antes do fim, nem pular a primeira não vista
    const firstUnseen = unseen[0], k1 = firstUnseen ? after.findIndex(p => stopAt(now, p)?.uid === firstUnseen) : -1
    if (land.home) {
      // telas de saída/volta: tudo o que vem antes já foi visto, salvo quando a referência continua a mesma (a pessoa não saiu do lugar)
      const before = after.slice(0, at.k).filter(p => !p.home).map(p => stopAt(now, p)!.uid)
      const ref = anchor.s[0], same = order.includes(ref)
      check(same || before.every(u => seen.has(u)), 'saída ou volta com parada não vista para trás ' + what)
      if (at.k === after.length - 1 && at.exact) check(unseen.length === 0, 'deu o roteiro por terminado com parada não vista ' + what)
    } else check(!seen.has(landStop!) ? landStop === firstUnseen || order.includes(anchor.s[0]) : unseen.length === 0 || order.includes(anchor.s[0]), 'saída ou volta: destino errado ' + what)
    void k1
  }
}
// casos da revisão independente, um a um
{
  const A = { uid: 'A', pts: 2 }, B = { uid: 'B', pts: 1 }, C = { uid: 'C', pts: 0 }, D = { uid: 'D', pts: 0 }, days = [[A, B], [C, D]], pages = pagesOf(days), units = unitsOf(days)
  const land = (now: S[][], i: number, anchor: ReturnType<typeof anchorOf>, done: string[] = []) => { const pg = pagesOf(now), at = locate(pg, unitsOf(now), i, anchor, done); return `${stopAt(now, pg[at.k])?.uid ?? pg[at.k].home}${pg[at.k].pt ?? ''}` }
  // espiar a parada seguinte não a torna vista: tirar, pular ou marcar a atual leva a ela
  check(land([[B], [C, D]], 2, anchorOf(pages, units, 2)) === 'B', 'espiar e tirar a atual')
  check(land(days, 2, anchorOf(pages, units, 2), ['A']) === 'B', 'espiar e «Já visitei» na atual')
  // «Mais tarde» na atual, mesmo já percorrida até o fim numa espiada: abre a que passou à frente
  check(land([[B, A], [C, D]], 2, anchorOf(pages, units, 2, ['A'])) === 'B', '«Mais tarde» depois de espiar')
  // passar a atual para o dia seguinte
  check(land([[B], [C, D, A]], 2, anchorOf(pages, units, 2)) === 'B', 'passar a atual para o dia 2')
  // desmarcar «Já visitei» de uma parada anterior nunca aberta: o roteiro volta a ela
  check(land(days, 8, anchorOf(pages, units, 8, ['A'], ['B'])) === 'B', 'desmarcar uma parada já visitada')
  // marcar, continuar, desmarcar e continuar, pela mesma gravação: a parada desmarcada volta à vez («Já visitei» e «Pular»)
  for (const how of ['feito', 'pulado']) {
    const now = how === 'feito' ? days : [[B], [C, D]], done = how === 'feito' ? ['A'] : [], pg = pagesOf(now), un = unitsOf(now)
    const r1 = locate(pg, un, 2, anchorOf(pages, units, 2), done, ['A'])
    check(stopAt(now, pg[r1.k])?.uid === 'B', `${how}: depois de marcar devia abrir B`)
    const r2 = locate(pages, units, r1.k, anchorOf(pg, un, r1.k, r1.seen, ['A']))
    check(stopAt(days, pages[r2.k])?.uid === 'A' && pages[r2.k].pt === undefined, `${how}: depois de desmarcar devia voltar a A`)
  }
  // avançar do último ponto para a parada seguinte dá a parada por vista; abrir pela visão geral não
  check(completed(pages, units, 3, 4).join() === 'A' && completed(pages, units, 2, 3).length === 0 && completed(pages, units, 1, 4).length === 0 && completed(pages, units, 5, 6).join() === 'B', 'o que conta como vista')
}
// roteiro guardado numa versão anterior (sem âncora): vale o número da tela
{ const days = [[fresh(), fresh()]], pages = pagesOf(days); check(locate(pages, unitsOf(days), 2).k === 2 && locate(pages, unitsOf(days), 2, '0||x|').k === 2, 'formato antigo') }
console.log(`${n - bad}/${n} verificações passaram`)
if (bad) process.exit(1)
