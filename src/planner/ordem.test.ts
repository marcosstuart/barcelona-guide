/** Testes da ordem das paradas em "Minha viagem": sequência entre dias, menor mudança, explicações e persistência. Executar: node src/planner/ordem.test.ts */
import { readFileSync } from 'node:fs'
import * as e from './engine.ts'
import { clean, decodeTrip, encodeTrip } from './store.ts'
import type { NewTrip, OrderMode, Pace, Trip, Warn } from './types'

let total = 0, failed = 0
const fails = new Map<string, { n: number; first: string }>()
const J = JSON.stringify
const check = (name: string, cond: unknown, detail?: unknown) => {
  total++
  if (cond) return
  failed++
  const f = fails.get(name)
  if (f) f.n++
  else fails.set(name, { n: 1, first: typeof detail === 'string' ? detail : J(detail) ?? '' })
}
const group = (name: string, fn: () => void) => { try { fn() } catch (err) { check(`${name}: não deve lançar`, false, String((err as Error).stack).slice(0, 400)) } }
let seed = 1227
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
const sample = (pool: string[], n: number) => { const left = pool.slice(); return Array.from({ length: n }, () => left.splice(Math.floor(rnd() * left.length), 1)[0]) }

const PACES: Pace[] = ['tranquilo', 'equilibrado', 'rapido'], STARTS = ['09:00', '10:00']
const EX = ['passeig-de-gracia', 'la-pedrera', 'sagrada-familia', 'palau-de-la-musica']
const CITY = [...e.places.filter(p => p.bcn), ...e.museumPlaces].map(p => p.id), ALL = e.places.map(p => p.id)
const seq = (t: Trip) => t.days.flatMap(d => d.stops.map(s => s.p)), byDay = (t: Trip) => t.days.map(d => d.stops.map(s => s.p))
const REAL = new Set(['fechado', 'fecha-cedo', 'abre-depois', 'horario-tarde', 'hora-marcada', 'ultima-volta', 'sem-partida', 'dia-longo', 'dentro-fechado', 'dentro-horario', 'dentro-fecha'])
const conflicts = (t: Trip): Warn[] => e.plan(t).days.flatMap(d => d.warns.filter(w => w.level === 'atencao' && REAL.has(w.kind)))
const legs = (t: Trip) => e.plan(t).days.reduce((n, d) => n + d.rows.reduce((m, r) => m + (r.type === 'leg' ? r.min : 0), 0), 0)
const notes = (t: Trip) => t.days.map((_, i) => e.orderNote(t, i) ?? '').join(' ').trim()
const store = (t: Trip) => clean(JSON.parse(J(t)))!
const mk = (o: Partial<NewTrip> = {}) => e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', start: '09:00', places: EX, ...o })
const inversions = (now: string[], was: string[]) => now.reduce((n, x, a) => n + now.slice(a + 1).filter(y => was.indexOf(y) < was.indexOf(x)).length, 0)
const perms = (a: string[]): string[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])))
/** Quantas paradas, no mínimo, têm de ter mudado de lugar (as outras seguem a ordem de partida). */
const fewestMoved = (now: string[], was: string[]) => { const best: number[] = []; now.forEach((x, b) => { best[b] = 1 + Math.max(0, ...best.filter((_, a) => was.indexOf(now[a]) < was.indexOf(x))) }); return now.length - Math.max(0, ...best) }
/** A viagem com as paradas do único dia noutra ordem. */
const inOrder = (t: Trip, order: string[]): Trip => { const { minha: _m, ...x } = structuredClone(t) as Trip & { minha?: unknown }; x.days[0].stops = order.map(p => x.days[0].stops.find(s => s.p === p)!); return x as Trip }

// ───── 1. "Respeitar minha ordem": a sequência da viagem inteira ─────
group('sequência', () => {
  const kept = [0, 0, 0], made = [0, 0, 0]
  let left = 0
  for (let n = 0; n < 40; n++) for (const days of [1, 2, 3]) for (const pace of PACES) for (const start of STARTS) {
    const places = sample(CITY, 3 + Math.floor(rnd() * 5)), t = mk({ places, days, pace, start, date: `2027-0${1 + (n % 9)}-${10 + (n % 18)}`, mode: n % 2 ? 'carro' : 'tp' })
    const out = t.out.map(o => o.p), same = J(seq(t)) === J(places.filter(p => !out.includes(p)))
    made[days - 1]++; if (same) kept[days - 1]++
    left += out.length
    const tag = `${days} dias ${pace} ${start} ${J(places)} → ${J(byDay(t))}`
    check('minha ordem: a sequência da viagem inteira é a escolhida', same, tag)
    check('minha ordem: nada some sem motivo', out.length + seq(t).length === places.length && t.out.every(o => o.why), tag)
    check('minha ordem: sem mudança não há explicação', notes(t) === '', tag)
    if (n % 8 === 0) {
      const r = e.organise(e.patchTrip(t, { pace: pace === 'rapido' ? 'tranquilo' : 'rapido' })), o2 = r.out.map(o => o.p)
      check('minha ordem: "Reorganizar tudo", depois de mudar o ritmo, também a respeita', J(seq(r)) === J(places.filter(p => !o2.includes(p))) && notes(r) === '', `${tag} → ${J(byDay(r))}`)
    }
  }
  console.log(`minha ordem, sequência mantida: ${kept.map((k, i) => `${k} de ${made[i]} viagens de ${i + 1} ${i ? 'dias' : 'dia'}`).join('; ')} (${left} paradas ficaram de fora, com motivo)`)
  // pela Catalunha toda, com dormidas fora e viagens mais longas
  for (let n = 0; n < 60; n++) {
    const places = sample(ALL, 3 + Math.floor(rnd() * 9)), t = mk({ places, days: 2 + (n % 6), pace: PACES[n % 3], mode: n % 3 ? 'carro' : 'tp', from: n % 5 ? 'barcelona' : 'girona', to: n % 7 ? 'barcelona' : 'begur' }), out = t.out.map(o => o.p)
    check('minha ordem, pela Catalunha: a sequência é a escolhida', J(seq(t)) === J(places.filter(p => !out.includes(p))), `${J(places)} → ${J(byDay(t))}`)
  }
  // o que não cabe na ordem fica no lugar, com o aviso e uma saída
  const t = mk()
  check('minha ordem: o conflito aparece na parada, com o que fazer', conflicts(t).some(w => /Palau/.test(w.text) && w.nofit) && e.fixes(t, 0).some(f => f.actions.length) && e.organise(t, 0) !== t, conflicts(t))
})

// ───── 2. sequência de referência ─────
group('referência', () => {
  console.log('| dias | ritmo | saída | preferência | ordem final (| separa os dias) | mudou? | conflito na ordem da pessoa | frase |')
  const short: Record<string, string> = { 'passeig-de-gracia': 'PG', 'la-pedrera': 'LP', 'sagrada-familia': 'SF', 'palau-de-la-musica': 'PM' }
  for (const days of [1, 2, 3]) for (const pace of PACES) for (const start of STARTS) for (const ordem of ['minha', 'conflito', 'rota'] as OrderMode[]) {
    const t = mk({ days, pace, start, ordem }), mine = mk({ days, pace, start, ordem: 'minha' }), bad = conflicts(mine), moved = J(seq(t)) !== J(EX), tag = `${days} ${pace} ${start} ${ordem}`
    console.log(`| ${days} | ${pace} | ${start} | ${ordem} | ${byDay(t).map(d => d.map(p => short[p]).join(' ')).join(' \\| ')} | ${moved ? 'sim' : 'não'} | ${bad.map(w => w.text.split('. ')[0]).join('; ') || 'nenhum'} | ${notes(t) || '—'} |`)
    check('referência: as quatro paradas ficam na viagem', seq(t).length === 4 && !t.out.length, tag)
    if (ordem === 'minha') check('referência: na minha ordem nada muda', !moved && !notes(t), tag)
    if (ordem === 'conflito') { check('referência: só muda por conflito real', moved === bad.length > 0, tag); check('referência: a mudança resolve', !conflicts(t).length, tag); check('referência: a frase diz a hora', !moved || /\d\d:\d\d/.test(notes(t)), `${tag} ${notes(t)}`) }
    if (ordem === 'rota') check('referência, percurso: nunca pior do que a ordem da pessoa', legs(t) <= legs(mk({ days, pace, start, ordem: 'minha' })), tag)
  }
})

// ───── 3. "Só com conflito real": a menor mudança, com uma frase por parada ─────
group('conflito', () => {
  let changed = 0, exact = 0
  for (let n = 0; n < 150; n++) {
    const places = sample(CITY, 3 + (n % 4)), o: Partial<NewTrip> = { places, pace: PACES[n % 3], start: STARTS[n % 2], date: `2027-0${1 + (n % 9)}-${10 + (n % 18)}` }
    const t = mk({ ...o, ordem: 'conflito' }), now = seq(t), was = places.filter(p => now.includes(p)), txt = notes(t), tag = `${J(o)} → ${J(now)} · ${txt}`
    if (t.out.length) continue
    const base = inOrder(t, was)
    check('conflito: sem conflito na ordem da pessoa, nada muda', conflicts(base).length || J(now) === J(was), tag)
    if (!conflicts(t).length) { exact++; const best = Math.min(...perms(was).filter(x => !conflicts(inOrder(t, x)).length).map(x => inversions(x, was))); check('conflito: o número de inversões é o menor possível (força bruta)', inversions(now, was) === best, `${tag}: ${inversions(now, was)} em vez de ${best}`) }
    if (J(now) === J(was)) { check('conflito: sem mudança não há frase', txt === '', tag); continue }
    changed++
    const said = txt.match(/(Pus|Passei) /g)?.length ?? 0
    check('conflito: uma frase por parada que mudou de lugar, nem mais nem menos', said === fewestMoved(now, was), `${tag}: ${said} frases, ${fewestMoved(now, was)} paradas`)
    check('conflito: nenhuma frase genérica ou sem motivo', !/reorganizad|já não existe/i.test(txt) && (txt.match(/ porque/g)?.length ?? 0) === said, tag)
  }
  // vários dias: tudo o que muda de posição relativa tem frase, e quem não mudou não é citado
  let across = 0
  for (let n = 0; n < 120; n++) {
    const places = sample(CITY, 5 + (n % 5)), t = mk({ places, days: 2 + (n % 2), pace: PACES[n % 3], start: STARTS[n % 2], date: `2027-0${1 + (n % 9)}-${10 + (n % 18)}`, ordem: 'conflito' }), now = seq(t), was = places.filter(p => now.includes(p)), list = e.orderNotes(t), tag = `${J(places)} → ${J(byDay(t))} · ${J(list)}`
    if (list.length) across++
    const moved = new Set(list.map(x => t.days.flatMap(d => d.stops).find(s => s.k === x.k)!.p)), rest = now.filter(p => !moved.has(p))
    check('vários dias: tirando as paradas explicadas, as outras seguem a ordem da pessoa', inversions(rest, was) === 0, tag)
    check('vários dias: o número de frases é o mínimo', list.length === fewestMoved(now, was) && moved.size === list.length, tag)
    check('vários dias: nenhuma frase antiga ou vazia', list.every(x => / porque/.test(x.txt)), tag)
    check('vários dias: "Manter minha ordem" repõe a sequência inteira', J(seq(e.keepOrder(t))) === J(was), tag)
  }
  console.log(`só com conflito real: ${changed} viagens de 1 dia mudaram de ordem; ${exact} conferidas por força bruta; ${across} de vários dias com mudança`)
  check('conflito: a amostra exercita mudanças de verdade', changed >= 20 && across >= 5, [changed, across])
  // o caso do auditor: a parada que vai para o fim também é explicada
  const slow = mk({ pace: 'tranquilo', start: '10:00', ordem: 'conflito' })
  check('tranquilo, 10h: todas as que mudaram têm frase', (notes(slow).match(/(Pus|Passei) /g)?.length ?? 0) === fewestMoved(seq(slow), EX), [seq(slow), notes(slow)])
})

// ───── 4. o conflito que desaparece ─────
group('conflito que desaparece', () => {
  for (const from of ['tranquilo', 'equilibrado'] as Pace[]) {
    const t = mk({ pace: from, ordem: 'conflito' }), fast = e.patchTrip(t, { pace: 'rapido' })
    check('some: antes havia mudança e frase', J(seq(t)) !== J(EX) && notes(t) !== '', from)
    check('some: a ordem da pessoa volta e a frase sai', J(seq(fast)) === J(EX) && notes(fast) === '', [from, seq(fast), notes(fast)])
    check('some: não fica nada guardado da mudança antiga', fast.minha === undefined, from)
  }
  // o conflito continua, mas com outra hora: a frase diz a de agora
  const t = mk({ ordem: 'conflito' }), later = e.patchTrip(t, { start: '10:00' }), fresh = mk({ start: '10:00', ordem: 'conflito' })
  check('continua: a frase cita a hora de agora, não a antiga', /15:59/.test(notes(t)) && !/15:59/.test(notes(later)) && /16:59/.test(notes(later)), [notes(t), notes(later)])
  check('continua: a ordem é a menor mudança com os ajustes de agora', J(seq(later)) === J(seq(fresh)) && notes(later) === notes(fresh), [seq(later), seq(fresh)])
  check('"Reorganizar tudo" repetido não muda nem deixa frase velha', e.organise(later) === later, seq(e.organise(later)))
  // uma troca pedida à mão, no padrão, também se desfaz quando o motivo some
  const asked = e.organise(mk(), 0), undone = e.patchTrip(asked, { pace: 'rapido' })
  check('pedida no padrão: explicada, e desfeita quando o conflito some', notes(asked) !== '' && J(seq(undone)) === J(EX) && notes(undone) === '' && !undone.days[0].pedida, [seq(undone), notes(undone)])
  check('pedida no padrão: "Reorganizar tudo" não a perde', e.organise(asked) === asked, seq(e.organise(asked)))
  // tirar a parada que causava o conflito, ou mudar partida, também conta
  const k = t.days[0].stops.find(s => s.p === 'palau-de-la-musica')!.k, gone = e.removeStop(t, k)
  check('sem a parada do conflito, as outras voltam à ordem', J(seq(gone)) === J(EX.slice(0, 3)) && notes(gone) === '', seq(gone))
  const kept = e.keepOrder(t)
  check('manter: repõe a sequência e mostra os avisos', J(seq(kept)) === J(EX) && notes(kept) === '' && conflicts(kept).length > 0)
  check('manter: mudar um ajuste ou reorganizar não desfaz a escolha', J(seq(e.organise(e.patchTrip(kept, { start: '10:00' })))) === J(EX))
})

// ───── 5. "Otimizar o percurso" ─────
group('percurso', () => {
  let better = 0, same = 0
  for (let n = 0; n < 90; n++) {
    const places = sample(CITY, 4 + (n % 5)), o: Partial<NewTrip> = { places, days: 1 + (n % 3), pace: PACES[n % 3], start: STARTS[n % 2], date: `2027-0${1 + (n % 9)}-${10 + (n % 18)}` }
    // a mesma viagem, com os mesmos meios de transporte, na ordem da pessoa
    const t = mk({ ...o, ordem: 'rota' }), mine = e.keepOrder(t), gain = legs(mine) - legs(t), tag = `${J(o)} → ${J(byDay(t))}: ${legs(mine)} → ${legs(t)}`
    if (J(seq(t)) === J(places.filter(p => seq(t).includes(p)))) { same++; check('percurso: sem mudança não há frase', notes(t) === '', tag); continue }
    better++
    check('percurso: só muda por 15 minutos ou mais', gain >= e.ROUTE_GAIN && e.ROUTE_GAIN === 15, tag)
    check('percurso: não cria conflito de horário', conflicts(t).length <= conflicts(mine).length, tag)
    check('percurso: cada parada mudada diz quanto poupa', e.orderNotes(t).length > 0 && e.orderNotes(t).every(x => / encurta os deslocamentos em \d+ (min|h)/.test(x.txt)), `${tag} ${notes(t)}`)
  }
  console.log(`otimizar o percurso: ${better} viagens mudaram com ganho de 15 min ou mais; ${same} ficaram como estavam`)
  check('percurso: a amostra tem os dois casos', better > 5 && same > 5, [better, same])
})

// ───── 6. partida e chegada ─────
group('partida e chegada', () => {
  const t = mk({ pace: 'rapido', ordem: 'conflito' }), first = (x: Trip) => e.plan(x).days[0].rows.find(r => r.type === 'leg')!
  const far = e.patchDay(t, 0, { de: 'park-guell' })
  check('partida: muda o tempo do primeiro trecho', first(far).min !== first(t).min && first(far).start === '09:00', [first(far), first(t)])
  check('partida: não troca a sequência sozinha', J(seq(far)) === J(EX))
  // com a mudança já feita, trocar a partida refaz a conta e a frase
  const moved = mk({ ordem: 'conflito' }), again = e.patchDay(moved, 0, { de: 'park-guell' })
  check('partida: a frase passa a citar a hora nova', notes(again) !== '' && notes(again) !== notes(moved) && !/15:59/.test(notes(again)), [notes(moved), notes(again)])
})

// ───── 7. guardar e abrir ─────
group('persistência', () => {
  for (const [name, t] of [['conflito', mk({ ordem: 'conflito' })], ['percurso', mk({ ordem: 'rota', days: 2, places: ['barceloneta', 'park-guell', 'barri-gotic', 'gracia', 'el-born', 'bunkers-del-carmel'] })], ['pedida', e.organise(mk(), 0)], ['mantida', e.keepOrder(mk({ ordem: 'conflito' }))]] as [string, Trip][]) {
    const back = store(t)
    check('guardar e abrir: ordem, preferência, ordem original e frases iguais', J(byDay(back)) === J(byDay(t)) && back.ordem === t.ordem && J(back.minha) === J(t.minha) && notes(back) === notes(t) && back.days.every((d, i) => d.pedida === t.days[i].pedida && d.fixa === t.days[i].fixa && J(d.stops) === J(t.days[i].stops)), name)
    check('guardar e abrir: editar depois dá o mesmo que sem fechar', J(seq(e.patchTrip(back, { pace: 'rapido' }))) === J(seq(e.patchTrip(t, { pace: 'rapido' }))), name)
    const link = decodeTrip(encodeTrip(t))!
    check('link: leva a ordem que se vê, sem a nota', J(byDay(link)) === J(byDay(t)) && notes(link) === '', name)
  }
  // salva pela versão anterior, com a nota guardada por dia
  const t = mk({ ordem: 'conflito' }), { minha, ...plain } = t, legacy = { ...plain, days: t.days.map(d => ({ ...d, mud: { antes: minha?.[0] ?? [], txt: 'Pus o Palau antes porque, na sua ordem, você chegava às 01:23.' } })) }, opened = store(legacy as unknown as Trip)
  check('salva pela versão anterior: mantém a ordem, e a frase é recalculada', J(seq(opened)) === J(seq(t)) && notes(opened) === notes(t) && !/01:23/.test(notes(opened)), notes(opened))
  check('salva pela versão anterior: "Manter minha ordem" funciona', J(seq(e.keepOrder(opened))) === J(EX))
  const old = JSON.parse(readFileSync(new URL('./fixtures-antigos.json', import.meta.url), 'utf8')) as { links: { code: string; days: string[][] }[]; saved: Trip }
  for (const l of old.links) check('link antigo: abre igual', J(byDay(decodeTrip(l.code)!)) === J(l.days))
  check('viagem antiga: abre igual', J(store(old.saved).days) === J(old.saved.days))
  check('valor inválido na ordem guardada é ignorado', J(seq(clean({ ...JSON.parse(J(mk())), minha: [['x', 'y'], 7] })!)) === J(EX) && clean({ ...JSON.parse(J(mk())), minha: 'x' })!.minha === undefined)
})

for (const [k, v] of fails) console.log(`FALHA (${v.n}x) ${k}\n    ex.: ${v.first.slice(0, 900)}`)
console.log(`verificações: ${total} · falhas: ${failed}`)
if (failed) process.exit(1)
