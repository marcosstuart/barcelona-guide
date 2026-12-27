/** Testes do motor de "Minha viagem". Executar: node src/planner/engine.test.ts */
import { readFileSync } from 'node:fs'
import * as e from './engine.ts'
import { clean, decodeTrip, encodeTrip } from './store.ts'
import raw from '../data/planner.json' with { type: 'json' }
import type { Mode, NewTrip, Pace, Plan, PlanDay, Row, Trip } from './types'

const D = raw as any
let total = 0, failed = 0
const fails = new Map<string, { n: number; first: string }>()
const check = (name: string, cond: unknown, detail?: unknown) => {
  total++
  if (cond) return
  failed++
  const f = fails.get(name)
  if (f) f.n++
  else fails.set(name, { n: 1, first: detail === undefined ? '' : typeof detail === 'string' ? detail : JSON.stringify(detail) })
}
/** Decisões discutíveis: registadas, não contam como falha. */
const notes = new Map<string, { n: number; first: string }>()
const note = (name: string, detail: string) => { const x = notes.get(name); if (x) x.n++; else notes.set(name, { n: 1, first: detail }) }
/** Uma exceção num cenário conta como falha e não interrompe o resto. */
const group = (name: string, fn: () => void) => { try { fn() } catch (err) { check(`${name}: não deve lançar`, false, String((err as Error).stack).slice(0, 400)) } }

const PACES: Pace[] = ['rapido', 'equilibrado', 'tranquilo']
const MODES: Mode[] = ['carro', 'tp']
const DATES = ['2027-03-06', '2027-08-14']
const mm = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3)
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/
const plusDays = (d: string, n: number) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const stopsOf = (t: Trip) => t.days.flatMap(d => d.stops)
const visits = (d: PlanDay) => d.rows.filter((r): r is Extract<Row, { type: 'visit' }> => r.type === 'visit')
const legs = (d: PlanDay) => d.rows.filter((r): r is Extract<Row, { type: 'leg' }> => r.type === 'leg')
const kinds = (d: PlanDay) => d.warns.map(w => w.kind)
const J = JSON.stringify
/** Viagem montada à mão: um array de paradas por dia. */
const manual = (days: string[][], o: Partial<NewTrip> & { sleep?: string[] } = {}): Trip => {
  const t = e.createTrip({ date: o.date ?? '2027-03-10', days: days.length, from: o.from ?? 'barcelona', to: o.to ?? 'barcelona', mode: o.mode ?? 'carro', pace: o.pace ?? 'equilibrado', places: [], start: o.start, lunch: o.lunch })
  let n = 0
  days.forEach((ps, i) => { t.days[i].stops = ps.map(p => ({ k: `s${n++}`, p })); if (o.sleep?.[i] && i < days.length - 1) t.days[i].sleep = o.sleep[i] })
  return t
}
/** Primeira abertura conhecida (regras sem "parte"), calculada aqui a partir dos dados. null = nada a comparar; -1 = fechado. */
const isHol = (id: string, date: string) => kinds(e.plan(manual([[id]], { date })).days[0]).includes('feriado')
const opening = (id: string, date: string): number | null => {
  const ab = e.placeOf(id).ab as any
  if (ab.livre || ab.est === 'desconhecido' || !ab.regras) return null
  // o horário de uma única parte vale para a visita inteira quando se paga para entrar nela, ou quando é o recinto
  const names = new Set([...ab.regras, ...(ab.excecoes ?? [])].map((r: any) => r.parte)), one = names.size === 1 ? [...names][0] : undefined
  const whole = (x: any) => !x.parte || (x.parte === one && (e.placeOf(id).modo !== 'livre' || one === 'Recinto'))
  const main = ab.regras.filter(whole)
  if (!main.length) return null
  // museus que publicam 'domingos e feriados' abrem no horário de domingo
  const md = date.slice(5), sunday = ab.feriadosComoDomingo === true && isHol(id, date), wd = sunday ? 0 : new Date(date + 'T12:00:00Z').getUTCDay()
  const inDates = (x: any) => x.datas?.some((d: string) => d === md || d === date)
  const exc = (ab.excecoes ?? []).find((x: any) => whole(x) && inDates(x))
  const inSeason = (r: any) => (r.datas ? date >= [...r.datas].sort()[0] && date <= [...r.datas].sort().at(-1) : !r.de || (r.de <= r.ate ? md >= r.de && md <= r.ate : md >= r.de || md <= r.ate))
  if (!exc && !main.some(inSeason)) return null // época fora do que o guia sabe: desconhecido, nem aberto nem fechado
  if (exc?.fechado) return -1
  if (exc?.abre) return mm(exc.abre)
  const w = main.filter((r: any) => (r.datas ? inDates(r) : (!r.de || (r.de <= r.ate ? md >= r.de && md <= r.ate : md >= r.de || md <= r.ate)) && (!r.dias || r.dias.includes(wd))) && r.abre)
  return w.length ? Math.min(...w.map((r: any) => mm(r.abre))) : -1
}

let midnight = 0
const invariants = (tag: string, t: Trip, pl: Plan) => {
  const s = J(pl)
  check('A: nenhum NaN/undefined/Invalid no plano', !/NaN|undefined|Invalid/.test(s), () => 0) // detalhe abaixo
  if (/NaN|undefined|Invalid/.test(s)) { const f = fails.get('A: nenhum NaN/undefined/Invalid no plano')!; if (!f.first || f.first === '') f.first = `${tag}: …${s.slice(Math.max(0, s.search(/NaN|undefined|Invalid/) - 250), s.search(/NaN|undefined|Invalid/) + 40)}` }
  check('A: um dia de plano por dia de viagem', pl.days.length === t.days.length, tag)
  const seen: string[] = []
  pl.days.forEach((d, i) => {
    let prev = mm(d.start), wrapped = false
    check('A: o dia não começa mais de 1 h antes da hora de saída', !!t.days[i].prog || prev >= mm(t.start) - 60, `${tag} dia ${i + 1} ${d.start}`)
    check('A: só começa antes da hora de saída com aviso', prev >= mm(t.start) || kinds(d).includes('saida-antecipada'), `${tag} dia ${i + 1} ${d.start}`)
    for (const r of d.rows) {
      check('A: horas HH:MM', HHMM.test(r.start) && HHMM.test(r.end), `${tag} dia ${i + 1}: ${r.type} ${r.start}-${r.end}`)
      check('A: durações ≥ 0 e finitas', Number.isFinite(r.min) && r.min >= 0, `${tag} dia ${i + 1}: ${r.type} min=${r.min}`)
      const gap = (mm(r.start) - (prev % 1440) + 1440) % 1440, len = (mm(r.end) - mm(r.start) + 1440) % 1440
      check('A: linhas em ordem e sem sobreposição', gap < 720 && len === r.min % 1440, `${tag} dia ${i + 1}: ${r.type} ${r.start}-${r.end} min=${r.min} depois de ${prev}`)
      if (mm(r.end) < mm(r.start) || mm(r.start) < prev % 1440) wrapped = true
      prev += gap + len
    }
    if (wrapped) { midnight++; check('A: dia que passa da meia-noite tem aviso dia-longo', kinds(d).includes('dia-longo'), `${tag} dia ${i + 1}`) }
    check('A: cabeçalho do dia em HH:MM', HHMM.test(d.start) && HHMM.test(d.end), `${tag} ${d.start} ${d.end}`)
    check('A: somas do dia finitas e ≥ 0', [d.driveMin, d.walkMin, d.visitMin, d.freeMin].every(x => Number.isFinite(x) && x >= 0), tag)
    for (const v of visits(d)) {
      seen.push(v.stop.k)
      if (v.status === 'pulado' || v.fora) continue
      const o = opening(v.place.id, d.date)
      if (o === null) continue
      const w = d.warns.filter(x => x.stop === v.stop.k).map(x => x.kind)
      if (o < 0) check('A: visita em dia fechado tem aviso', w.includes('fechado'), `${tag} dia ${i + 1} ${v.place.id} ${d.date}`)
      else check('A: visita antes da abertura tem aviso', mm(v.start) >= o || w.includes('abre-depois') || w.includes('fechado'), `${tag} dia ${i + 1} ${v.place.id} ${v.start} < abre ${o}`)
    }
    const long = d.warns.filter(w => w.kind === 'conducao' && w.text.startsWith(`Dia ${i + 1}: são ${Math.floor(d.driveMin / 60)} h`) && /dormir no caminho|durma no caminho|Durma no caminho/.test(w.text))
    check('A: dia com mais de 4h30 ao volante, e só ele, tem o aviso com o dia, as horas e o que fazer', long.length === (d.driveMin > 270 ? 1 : 0), `${tag} dia ${i + 1} ${d.driveMin} min: ${J(long)}`)
    if (legs(d).some(l => l.state === 'desconhecido')) check('A: trecho desconhecido tem aviso no dia', kinds(d).some(k => k === 'trecho-desconhecido' || k === 'sem-ligacao' || k === 'acesso'), `${tag} dia ${i + 1}`)
  })
  const ks = stopsOf(t).map(x => x.k)
  check('A: cada parada aparece exatamente uma vez como visit', seen.length === ks.length && new Set(seen).size === ks.length && ks.every(k => seen.includes(k)), `${tag}: paradas=${ks.length} visits=${seen.length}`)
}
const covered = (tag: string, t: Trip, asked: string[], n: number) => {
  const inDays = stopsOf(t).map(s => s.p), out = t.out.map(o => o.p)
  for (const p of new Set(asked)) check('A: createTrip não perde lugares', inDays.includes(p) || out.includes(p), `${tag}: ${p}`)
  check('A: createTrip não duplica lugares', new Set(inDays).size === inDays.length && new Set(out).size === out.length && !out.some(p => inDays.includes(p)), `${tag}: days=${J(inDays)} out=${J(out)}`)
  check('A: out tem motivo', t.out.every(o => o.why.trim().length > 0), tag)
  check('A: days.length igual ao pedido', t.days.length === n, `${tag}: ${t.days.length} vs ${n}`)
  check('A: último dia dorme em to', t.days.at(-1)!.sleep === t.to, `${tag}: ${t.days.at(-1)!.sleep} vs ${t.to}`)
}

// ───── A + B. roteiros publicados ─────
check('dados: 47 roteiros', e.routes.length === 47, e.routes.length)
for (const r of e.startRoutes) for (const mode of MODES) for (const date of DATES) group(`roteiro ${r.id} ${mode} ${date}`, () => {
  const sums: number[] = []
  const base = e.fromRoute(r.id, { date, mode })
  // uma parada com duração manual, a mesma nos três ritmos
  const mk = stopsOf(base)[0]?.k
  for (const pace of PACES) {
    const t = e.patchTrip(base, { pace }), tag = `fromRoute('${r.id}',{date:'${date}',mode:'${mode}',pace:'${pace}'})`
    const pl = e.plan(t)
    invariants(tag, t, pl)
    sums.push(pl.days.reduce((n, d) => n + d.visitMin, 0))
    if (mk) {
      const v = e.plan(e.patchStop(t, mk, { min: 37 })).days.flatMap(visits).find(x => x.stop.k === mk)!
      check('B: duração manual igual nos três ritmos', v.min === 37 && v.state === 'ajustado', `${tag}: ${v.min}`)
    }
    // hora marcada: a última parada de cada dia, com folga e impossível
    t.days.forEach((d, i) => {
      const last = d.stops.at(-1)
      if (!last || e.isOutside(last)) return // só por fora, a hora do ingresso não conta
      for (const at of ['20:00', '09:01']) {
        const t2 = e.patchStop(t, last.k, { at }), pd = e.plan(t2).days[i], v = visits(pd).find(x => x.stop.k === last.k)!
        const w = kinds(pd).includes('hora-marcada'), arrived = pd.rows.slice(0, pd.rows.indexOf(v)).filter(x => x.type !== 'free').reduce((_, x) => mm(x.end), mm(t.start))
        if (arrived <= mm(at)) check('B: chega a tempo → começa na hora marcada', v.start === at && !w, `${tag} dia ${i + 1} ${last.p} at=${at}: start=${v.start} aviso=${w}`)
        else if (arrived > mm(at) + 5) check('B: chega tarde → aviso hora-marcada', w, `${tag} dia ${i + 1} ${last.p} at=${at}: start=${v.start}`)
      }
    })
  }
  check('B: visitMin rápido ≤ equilibrado ≤ tranquilo', sums[0] <= sums[1] && sums[1] <= sums[2], `${r.id} ${mode} ${date}: ${sums}`)
})

// ───── A. viagens livres com semente fixa ─────
let seed = 20271
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]
const free: { o: NewTrip; t: Trip }[] = []
for (let i = 0; i < 48; i++) group(`livre ${i}`, () => {
  const pool = e.places.map(p => p.id), places: string[] = []
  const bcnOnly = rnd() < 0.2
  const n = 1 + Math.floor(rnd() * 14)
  while (places.length < n) { const p = pick(pool); if (!places.includes(p) && (!bcnOnly || e.placeOf(p).bcn)) places.push(p) }
  const baseIds = e.bases.map(b => b.id)
  const o: NewTrip = { date: pick([...DATES, '2027-05-01', '2027-09-24', '2027-12-24']), days: 1 + Math.floor(rnd() * 8), from: rnd() < 0.6 ? 'barcelona' : pick(baseIds), to: rnd() < 0.6 ? 'barcelona' : pick(baseIds), mode: pick(MODES), pace: pick(PACES), places }
  const t = e.createTrip(o), tag = `createTrip(${J(o)})`
  // no modo "só por conflito real", nenhum dia fica com parada fechada à chegada
  e.plan(e.createTrip({ ...o, ordem: 'conflito' })).days.forEach((d, j) => check('A+: no modo conflito, createTrip nunca deixa parada fechada', !d.warns.some(w => ['ultima-volta', 'sem-partida', 'fechado'].includes(w.kind) || /não é viável/.test(w.text)), `${tag} dia ${j + 1}: ${J(d.warns.map(w => w.text))}`))
  free.push({ o, t })
  covered(tag, t, places, o.days)
  const pl = e.plan(t)
  invariants(tag, t, pl)
  pl.days.forEach((d, j) => {
    const nStops = t.days[j].stops.length
    const bad = d.warns.filter(w => ['dia-longo', 'ultima-volta', 'hora-marcada'].includes(w.kind))
    // no padrão ("minha ordem"), uma parada pode ficar com aviso de hora de chegada; fechada em todos os dias da viagem, sem volta ou além da meia-noite, nunca
    const shutAllDay = (w: { kind: string; stop?: string }) => w.kind === 'fechado' && t.days[j].stops.some(s => s.k === w.stop && t.days.every((_, x) => e.closedOn(t, s, x)))
    check('A+: createTrip nunca monta dia impossível (fechado o dia todo, sem volta, além da meia-noite)', !d.warns.some(w => ['ultima-volta', 'sem-partida'].includes(w.kind) || shutAllDay(w) || /não é viável/.test(w.text)), `${tag} dia ${j + 1}: ${J(d.warns.map(w => w.text))}`)
    if (nStops >= 2) check('A+: createTrip não monta dia de 2+ paradas com dia-longo/última volta', !bad.length, `${tag} dia ${j + 1} ${J(t.days[j].stops.map(s => s.p))} fim ${d.end}: ${bad.map(w => w.kind)}`)
    else if (bad.length) note('createTrip aceita dia de 0/1 parada com dia-longo/última volta (lugar não vai para out)', `${tag} dia ${j + 1} ${J(t.days[j].stops.map(s => s.p))} fim ${d.end} drive ${d.driveMin}: ${bad.map(w => w.kind)}`)
    // a base escolhida pode ela mesma não ter ligação: tirar paradas não resolve, e fica o aviso
    if (o.mode === 'tp') check('A+: createTrip sem carro não monta dia com trecho sem ligação conhecida', !nStops || !kinds(d).includes('sem-ligacao') || kinds(e.plan({ ...t, days: t.days.map(x => ({ ...x, stops: [] })) }).days[j]).includes('sem-ligacao'), `${tag} dia ${j + 1} ${J(t.days[j].stops.map(s => s.p))}`)
    if (d.driveMin > 270) note('createTrip monta dia com mais de 4h30 ao volante', `${tag} dia ${j + 1} ${d.driveMin} min ${J(t.days[j].stops.map(s => s.p))}`)
    if (d.warns.some(w => w.kind === 'fechado')) note('createTrip deixa parada com aviso fechado', `${tag} dia ${j + 1} ${d.warns.find(w => w.kind === 'fechado')!.text}`)
  })
})

// ───── C. alterações manuais sobrevivem ─────
free.forEach(({ o, t: t0 }, n) => group(`C ${n}`, () => {
  const all = stopsOf(t0)
  if (all.length < 3) return
  const [a, b, c] = [all[0], all[Math.floor(all.length / 2)], all[all.length - 1]]
  let t = e.patchStop(t0, a.k, { lock: true })
  t = e.patchStop(t, b.k, { min: 45 })
  t = e.patchStop(t, c.k, { at: '16:00' })
  const lockDay = t.days.findIndex((d, i) => d.stops.length && !d.stops.some(s => s.k === a.k) && i > 0)
  if (lockDay >= 0) t = e.patchDay(t, lockDay, { lock: true })
  if (t.days.length > 2) t = e.patchDay(t, 0, { sleep: 'girona' })
  const dayOf = (x: Trip, k: string) => x.days.findIndex(d => d.stops.some(s => s.k === k))
  const before = J(t), r = e.organise(t), tag = `organise(createTrip(${J(o)}) + lock ${a.p}, min ${b.p}, at ${c.p}${lockDay >= 0 ? `, dia ${lockDay + 1} bloqueado` : ''}${t.days.length > 2 ? ", sleep[0]='girona'" : ''})`
  check('C: organise não altera a entrada', J(t) === before, tag)
  check('C: parada bloqueada fica no mesmo dia', dayOf(r, a.k) === dayOf(t, a.k), `${tag}: ${dayOf(t, a.k)} → ${dayOf(r, a.k)}`)
  if (lockDay >= 0) check('C: dia bloqueado fica idêntico', J(r.days[lockDay].stops) === J(t.days[lockDay].stops), tag)
  if (t.days.length > 2) check('C: base escolhida à mão continua', r.days[0].sleep === 'girona', `${tag}: ${r.days[0].sleep}`)
  for (const [s, key, v] of [[a, 'lock', true], [b, 'min', 45], [c, 'at', '16:00']] as const) {
    const now = stopsOf(r).find(x => x.k === s.k) as any
    check(`C: ${key} continua na mesma chave após organise`, now?.[key] === v, `${tag}: ${s.p} ${now ? 'sem o campo' : r.out.some(q => q.p === s.p) ? 'foi para out (perde o ajuste)' : stopsOf(r).some(q => q.p === s.p) ? 'mudou de chave: ' + J(stopsOf(r).find(q => q.p === s.p)) : 'sumiu'}`)
  }
  check('C: nada some sem ir para out', all.every(s => stopsOf(r).some(x => x.p === s.p) || r.out.some(q => q.p === s.p)), tag)
  check('C: organise não duplica', new Set(stopsOf(r).map(s => s.p)).size === stopsOf(r).length, `${tag}: ${J(stopsOf(r).map(s => s.p))}`)
  check('C: número de dias e destino', r.days.length === t.days.length && r.days.at(-1)!.sleep === r.to, tag)
  if (dayOf(r, c.k) >= 0 && dayOf(r, c.k) !== dayOf(t, c.k)) note('organise(trip) muda de DIA uma parada com hora marcada (reserva) sem bloqueio', `${tag}: dia ${dayOf(t, c.k) + 1} → ${dayOf(r, c.k) + 1}`)
  t.days.forEach((_, i) => {
    const one = e.organise(t, i)
    check('C: organise(t,i) não toca os outros dias', one.days.every((d, j) => j === i || J(d) === J(t.days[j])) && J(one.out) === J(t.out), tag)
    check('C: organise(t,i) só reordena o dia i', J(one.days[i].stops.map(s => J(s)).sort()) === J(t.days[i].stops.map(s => J(s)).sort()) && one.days[i].sleep === t.days[i].sleep, tag)
    if (t.days[i].lock) check('C: organise(t,i) em dia bloqueado não muda', J(one.days[i]) === J(t.days[i]), tag)
  })
}))

group('C: organise com excesso de paradas mantém ajustes e chaves', () => {
  let t = manual([['sagrada-familia', 'park-guell', 'montjuic', 'barceloneta', 'gracia', 'barri-gotic', 'el-born', 'tibidabo', 'camp-nou']], { mode: 'tp' })
  const last = t.days[0].stops.at(-1)!
  t = e.patchStop(t, last.k, { min: 30 })
  t = e.mark(t, t.days[0].stops[0].k, 'feito')
  const r = e.organise(t)
  const inDay = stopsOf(r).find(s => s.p === last.p)
  if (inDay) check('C: min e chave mantidos quando organise transborda', inDay.k === last.k && inDay.min === 30, `${last.p}: ${J(inDay)}`)
  else note('organise tira do dia uma parada com duração manual (vai para out e o min perde-se)', `organise(1 dia com ${J(t.days[0].stops.map(s => s.p))}, min=30 em ${last.p}) → out=${J(r.out.map(x => x.p))}`)
  for (const s of t.days[0].stops) {
    const now = stopsOf(r).find(x => x.p === s.p)
    if (now) check('C: chave preservada quando organise transborda', now.k === s.k, `${s.p}: ${s.k} → ${now.k}`)
  }
  check('C: nada some no transbordo', t.days[0].stops.every(s => stopsOf(r).some(x => x.p === s.p) || r.out.some(q => q.p === s.p)))
})

// ───── D. edição ─────
group('D', () => {
  const t = manual([['sagrada-familia', 'park-guell'], ['barri-gotic', 'el-born'], ['montjuic']], { mode: 'tp' })
  const frozen = J(t)
  const imm = <T>(name: string, fn: () => T): T => { const r = fn(); check('D: imutabilidade', J(t) === frozen, name); return r }
  const places = (x: Trip) => x.days.map(d => d.stops.map(s => s.p))
  const a1 = imm('addStop', () => e.addStop(t, 'gracia'))
  check('D: addStop sem dia acrescenta uma vez', stopsOf(a1).filter(s => s.p === 'gracia').length === 1, J(places(a1)))
  const a2 = imm('addStop dia', () => e.addStop(t, 'gracia', 2))
  check('D: addStop com dia', a2.days[2].stops.some(s => s.p === 'gracia'), J(places(a2)))
  check('D: addStop id inexistente ignorado', imm('addStop x', () => e.addStop(t, 'nao-existe')) === t)
  const a3 = imm('addStop dia 99', () => e.addStop(t, 'gracia', 99))
  check('D: addStop com dia inexistente não perde o lugar', stopsOf(a3).some(s => s.p === 'gracia') || a3.out.some(o => o.p === 'gracia'))
  const rm = imm('removeStop', () => e.removeStop(e.mark(t, 's0', 'feito'), 's0'))
  check('D: removeStop', !stopsOf(rm).some(s => s.k === 's0') && !('s0' in rm.done), J(places(rm)))
  check('D: removeStop chave inexistente', imm('rm x', () => e.removeStop(t, 'zz')) === t)
  for (const [idx, pos] of [[-5, 0], [99, 2], [0, 0], [1, 1]] as const) {
    const m = imm('moveStop', () => e.moveStop(t, 's4', 0, idx))
    check('D: moveStop com índice fora do intervalo', m.days[0].stops.findIndex(s => s.k === 's4') === pos && !m.days[2].stops.length, `índice ${idx}: ${J(places(m))}`)
  }
  check('D: moveStop para dia inexistente', imm('mv x', () => e.moveStop(t, 's4', 9, 0)) === t && e.moveStop(t, 's4', -1, 0) === t)
  const ad = imm('addDay', () => e.addDay(t))
  check('D: addDay no fim', ad.days.length === 4 && ad.days[3].sleep === ad.to && J(places(ad).slice(0, 3)) === J(places(t)))
  const ad0 = imm('addDay 0', () => e.addDay(t, 0))
  check('D: addDay(0) insere depois do 1.º', ad0.days.length === 4 && ad0.days[1].stops.length === 0 && J(places(ad0)[2]) === J(places(t)[1]))
  let big = t; for (let i = 0; i < 30; i++) big = e.addDay(big)
  check('D: addDay limitado a 21', big.days.length === 21, big.days.length)
  const rd = imm('removeDay', () => e.removeDay(e.mark(t, 's2', 'feito'), 1))
  check('D: removeDay manda paradas para out', rd.days.length === 2 && ['barri-gotic', 'el-born'].every(p => rd.out.some(o => o.p === p && o.why)) && !('s2' in rd.done))
  const one = manual([['gracia']])
  check('D: não remove o único dia', e.removeDay(one, 0) === one)
  check('D: removeDay inexistente', e.removeDay(t, 9) === t)
  const rs = imm('restore', () => e.restore(rd, 'el-born'))
  check('D: restore volta e sai de out', stopsOf(rs).some(s => s.p === 'el-born') && !rs.out.some(o => o.p === 'el-born'), J(rs.out))
  const rs2 = e.restore(rd, 'el-born', 0)
  check('D: restore com dia', rs2.days[0].stops.some(s => s.p === 'el-born'))
  const mk = imm('mark', () => e.mark(t, 's0', 'pulado'))
  const pv = visits(e.plan(mk).days[0]).find(v => v.stop.k === 's0')!
  check('D: parada pulada não consome tempo', pv.min === 0 && pv.start === pv.end && pv.status === 'pulado')
  const without = e.plan(e.removeStop(t, 's0')).days[0], withSkip = e.plan(mk).days[0]
  check('D: dia com pulada = dia sem ela', withSkip.end === without.end && withSkip.visitMin === without.visitMin && withSkip.driveMin === without.driveMin, `${withSkip.end} vs ${without.end}`)
  check('D: mark feito / null', e.mark(t, 's0', 'feito').done.s0 === 'feito' && !('s0' in e.mark(mk, 's0', null).done))
  for (const p of [{ pace: 'rapido' }, { pace: 'tranquilo' }, { mode: 'carro' }, { date: '2027-08-01' }, { start: '11:00' }, { lunch: false }, { walk: true }, { from: 'girona' }, { to: 'begur' }] as const) {
    const q = imm('patchTrip', () => e.patchTrip(t, p))
    check('D: patchTrip não redistribui paradas', J(places(q)) === J(places(t)), J(p))
    check('D: patchTrip mantém último dia = to', q.days.at(-1)!.sleep === q.to, J(p))
  }
  check('D: patchTrip base inválida ignorada', e.patchTrip(t, { from: 'xx', to: 'yy' }).from === 'barcelona')
  imm('patchStop', () => e.patchStop(t, 's0', { at: '10:00', min: 30, lock: true }))
  const ps = e.patchStop(e.patchStop(t, 's0', { at: '10:00', min: 30, lock: true }), 's0', { at: '', min: 0, lock: false })
  check('D: patchStop limpa campos', J(ps.days[0].stops[0]) === J(t.days[0].stops[0]), J(ps.days[0].stops[0]))
  imm('patchDay', () => e.patchDay(t, 0, { sleep: 'girona', lock: true }))
  check('D: patchDay no último muda to', e.patchDay(t, 2, { sleep: 'girona' }).to === 'girona')
  imm('organise', () => e.organise(t)); imm('organise i', () => e.organise(t, 0)); imm('plan', () => e.plan(t)); imm('suggest', () => e.suggest(t, 0)); imm('today', () => e.today(t, new Date(2027, 2, 10)))
  const neg = e.patchStop(t, 's0', { min: -30 })
  if (neg.days[0].stops[0].min === -30) note('patchStop aceita duração negativa (só store.clean valida; o campo da UI tem min=0)', `patchStop(t,'s0',{min:-30}) → visit.min=${visits(e.plan(neg).days[0])[0].min}`)
})

// ───── E. cenários reais ─────
group('E1 Sagrada domingo', () => {
  const t = manual([['sagrada-familia']], { date: '2027-03-07' }), v = visits(e.plan(t).days[0])[0]
  check('E: Sagrada no domingo de março começa às 10:30', v.start === '10:30', v.start)
})
group('E2 fechos conhecidos', () => {
  for (const [p, date] of [['camp-nou', '2027-01-01'], ['camp-nou', '2027-12-25'], ['sant-pau', '2027-12-25']]) {
    const t = manual([[p]], { date })
    check('E: lugar em dia fechado gera aviso fechado', kinds(e.plan(t).days[0]).includes('fechado'), `${p} ${date}`)
    for (const [start, days] of [[date, 3], [plusDays(date, -1), 3]] as [string, number][]) {
      const o: NewTrip = { date: start, days, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: [p, 'barri-gotic', 'el-born', 'gracia', 'montjuic', 'barceloneta'] }
      const r = e.createTrip(o), w = e.plan(r).days.flatMap(d => d.warns).filter(x => x.kind === 'fechado')
      check('E: createTrip evita o dia fechado', !w.length && stopsOf(r).some(s => s.p === p), `createTrip(${J(o)}) → ${J(r.days.map(d => d.stops.map(s => s.p)))} ${w.map(x => x.text)}`)
    }
  }
  const t = manual([[], []], { date: '2027-12-25' }), a = e.addStop(t, 'camp-nou')
  check('E: addStop sem dia evita o dia fechado', a.days[1].stops.length === 1, J(a.days.map(d => d.stops.map(s => s.p))))
})
group('E2b horários não numéricos', () => {
  const v = visits(e.plan(manual([['parc-de-la-ciutadella']])).days[0])[0]
  check('E: Ciutadella (fecha "anoitecer") não mostra NaN', !v.open.text.includes('NaN'), `plan(1 dia ['parc-de-la-ciutadella']) → open.text = "${v.open.text}"`)
  const s = visits(e.plan(manual([['santa-maria-del-mar']])).days[0])[0]
  check('E: Santa Maria del Mar sem regras de horário não é apresentada como "acesso livre"', !/Acesso livre/.test(s.open.text), `regras=[] → open={state:${s.open.state}, text:"${s.open.text}"}`)
})
group('E3 feriados', () => {
  const w = (ps: string[], date: string) => e.plan(manual([ps], { date })).days[0]
  check('E: 2027-05-01 feriado nacional', kinds(w(['barri-gotic'], '2027-05-01')).includes('feriado'))
  check('E: 2027-09-24 La Mercè em Barcelona', kinds(w(['barri-gotic'], '2027-09-24')).includes('feriado'))
  check('E: festa local de Girona não aparece em Barcelona', !kinds(w(['barri-gotic'], '2027-07-26')).includes('feriado'))
  check('E: La Mercè não aparece num dia em Girona', !kinds(w(['girona'], '2027-09-24')).includes('feriado'))
  const aran = w(['barri-gotic'], '2027-06-17')
  check('E: feriado só do território de Aran (2027-06-17) não aparece em Barcelona', !kinds(aran).includes('feriado'), `plan(1 dia ['barri-gotic'], 2027-06-17) → ${aran.warns.find(x => x.kind === 'feriado')?.text}`)
})
group('E4 calendário', () => {
  for (const date of ['2026-12-27', '2028-03-06']) check('E: fora de 2027 gera aviso geral', e.plan(manual([['gracia']], { date })).warns.some(w => w.kind === 'feriado'), date)
  check('E: em 2027 não gera', !e.plan(manual([['gracia']])).warns.some(w => w.kind === 'feriado'))
})
group('E5 Núria de carro', () => {
  const d = e.plan(manual([['vall-de-nuria']])).days[0], l = legs(d)
  const i = l.findIndex(x => x.to === e.placeOf('vall-de-nuria').nome)
  check('E: Núria passa por Ribes e cremalheira de 40 min', i > 0 && l[i].how === 'transporte' && l[i].min === 40 && l[i - 1].how === 'carro' && /Ribes/.test(l[i].from), J(l.map(x => [x.from, x.to, x.how, x.min])))
  check('E: Núria na volta desce de trem até Ribes', l[i + 1]?.min === 40 && /Ribes/.test(l[i + 1].to), J(l.map(x => [x.from, x.to, x.how, x.min])))
  check('E: partida da cremalheira é do horário', ['09:35', '11:10', '12:55', '14:30', '16:25'].includes(l[i].start), l[i].start)
})
group('E6 La Molina transporte público', () => {
  const t = manual([['la-molina-masella']], { mode: 'tp', from: 'ribes', to: 'ribes' })
  const d = e.plan(t).days[0], l = legs(d).at(-1)!
  check('E: La Molina → Ribes sai num dos trens', ['06:17', '08:15', '10:46', '14:45', '17:44'].includes(l.start), J(legs(d).map(x => [x.from, x.to, x.start, x.how])))
  const d2 = e.plan(manual([['la-molina-masella']], { mode: 'tp' })).days[0]
  const bad = d2.warns.find(w => /não tem partidas neste dia da semana/.test(w.text))
  check('E: Barcelona → La Molina não afirma que não há partidas (dias:[] = dias não informados)', !bad, `plan(1 dia tp ['la-molina-masella'], 2027-03-10) → ${bad?.text}`)
  const late = e.patchStop(manual([['la-molina-masella']], { mode: 'tp' }), 's0', { at: '14:00', min: 250 })
  const d3 = e.plan(late).days[0], back = legs(d3).at(-1)!
  check('E: volta de La Molina depois do trem das 17:44 gera ultima-volta', kinds(d3).includes('ultima-volta'), `at 14:00 min 250 → volta ${back.start} "${back.text}" (18:30 nos dados é o ônibus das pistas, não a volta a Barcelona)`)
})
group('E7/E8 Tossa', () => {
  // 30 min antes da partida para chegar à estação; às 9h, compensa sair às 8h45 para não esperar pelas 10h45
  for (const [date, start, exp, dep] of [['2027-03-10', '09:00', '08:45', '09:15'], ['2027-03-10', '13:00', '13:00', '13:30'], ['2027-03-07', '13:00', '17:00', '17:30'], ['2027-03-10', '10:00', '10:15', '10:45']]) {
    const l = legs(e.plan(manual([['tossa-de-mar']], { mode: 'tp', date, start })).days[0])[0]
    check('E: ônibus de Tossa sai numa partida do horário', l.start === exp && l.text.includes(`partida ${dep}`) && l.min === 110, `${date} start ${start}: ${l.start} ${l.text} ${l.min}`)
  }
  const t = e.patchStop(manual([['tossa-de-mar']], { mode: 'tp' }), 's0', { min: 540 })
  check('E: depois da última volta gera ultima-volta', kinds(e.plan(t).days[0]).includes('ultima-volta'), J(e.plan(t).days[0].warns))
  const none = e.plan(manual([['tossa-de-mar']], { mode: 'tp', start: '21:00' })).days[0]
  check('E: depois da última ida avisa', none.warns.some(w => w.kind === 'sem-partida' && /partida/.test(w.text)), J(none.warns))
  const n2 = legs(e.plan(manual([['tossa-de-mar'], ['tossa-de-mar']], { mode: 'tp', sleep: ['barcelona'] })).days[0]).length
  check('E: ida e volta a Tossa têm 2 trechos', n2 === 2, n2)
})
group('E9 vigência linha 1', () => {
  for (const p of ['begur', 'pals', 'palamos', 'l-escala']) {
    const d = e.plan(manual([[p]], { mode: 'tp' })).days[0]
    check('E: linha 1 depois de 2027-01-02 gera vigencia', kinds(d).includes('vigencia'), `${p}: ${kinds(d)}`)
    check('E: linha 1 dentro da vigência não gera', !kinds(e.plan(manual([[p]], { mode: 'tp', date: '2026-12-28' })).days[0]).includes('vigencia'), p)
  }
})
group('E10 sem ligação', () => {
  const d = e.plan(manual([['peratallada', 'rupit']], { mode: 'tp' })).days[0]
  check('E: dois lugares de fora sem ligação → sem-ligacao, dito com clareza', d.warns.some(w => w.kind === 'sem-ligacao' && w.level === 'atencao' && /não dá para fazer/.test(w.text)), J(d.warns))
  const u = e.plan(manual([['rupit']], { mode: 'tp' })).days[0]
  check('E: há ônibus, sem tempo → trecho-desconhecido, não "sem ligação"', kinds(u).includes('trecho-desconhecido') && !kinds(u).includes('sem-ligacao'), J(kinds(u)))
})
group('E11 circuito do norte', () => {
  const ps = ['cadaques', 'figueres', 'besalu', 'garrotxa', 'vall-de-nuria', 'la-molina-masella']
  for (const pace of PACES) for (const date of DATES) {
    const o: NewTrip = { date, days: 6, from: 'barcelona', to: 'barcelona', mode: 'carro', pace, places: ps }
    const t = e.createTrip(o), pl = e.plan(t), away = t.days.filter(d => d.sleep !== 'barcelona').length, drive = pl.days.map(d => d.driveMin)
    const tag = `createTrip(${J(o)}) → ${J(t.days.map(d => [d.sleep, d.stops.map(s => s.p)]))} drive=${J(drive)} out=${J(t.out.map(x => x.p))}`
    check('E: circuito dorme fora ≥ 3 noites', away >= 3, tag)
    check('E: circuito sem dia acima de 4h30 ao volante', drive.every(x => x <= 270), tag)
    check('E: circuito cabe em 6 dias', !t.out.length, tag)
  }
})
group('E11b dia longo evitado com outra dormida', () => {
  for (const o of [
    { date: '2027-03-06', days: 2, places: ['begur', 'la-molina-masella'] }, { date: '2027-03-06', days: 7, places: ['cadaques', 'la-molina-masella', 'begur'] }, { date: '2027-03-06', days: 3, places: ['vallter', 'girona'] },
  ]) {
    const t = e.createTrip({ from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', ...o }), pl = e.plan(t)
    check('E: nenhum dia acima de 4h30 e nada de fora', pl.days.every(d => d.driveMin <= 270) && !t.out.length, `${J(o)} → ${J(t.days.map((d, i) => [d.sleep, d.stops.map(s => s.p), pl.days[i].driveMin]))} out=${J(t.out.map(x => x.p))}`)
  }
})
group('E12 só Barcelona', () => {
  const ps = e.places.filter(p => p.bcn).map(p => p.id)
  for (const mode of MODES) for (const from of ['barcelona']) {
    const t = e.createTrip({ date: '2027-03-06', days: 6, from, to: from, mode, pace: 'equilibrado', places: ps })
    check('E: só Barcelona nunca usa carro', e.plan(t).days.every(d => d.driveMin === 0 && legs(d).every(l => l.how !== 'carro')), mode)
    check('E: só Barcelona dorme em Barcelona', t.days.every(d => d.sleep === 'barcelona'), J(t.days.map(d => d.sleep)))
  }
})
group('E13 branco e mínimo', () => {
  const b = e.createTrip({ date: '2027-03-06', days: 3, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: [] })
  const pl = e.plan(b)
  check('E: viagem em branco', pl.days.length === 3 && pl.warns.some(w => w.kind === 'vazio') && pl.days.every(d => kinds(d).includes('vazio') && !d.rows.length))
  invariants('branco', b, pl)
  const u = e.createTrip({ date: '2027-03-06', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['gracia'] })
  check('E: 1 dia 1 lugar', u.days[0].stops.length === 1 && !u.out.length && visits(e.plan(u).days[0]).length === 1)
})
group('E14 today', () => {
  const t = manual([['gracia'], ['montjuic']], { date: '2027-03-10' })
  check('E: today antes', e.today(t, new Date(2027, 2, 9, 23, 59)) === null)
  check('E: today depois', e.today(t, new Date(2027, 2, 12, 0, 1)) === null)
  const a = e.today(t, new Date(2027, 2, 10, 0, 1))
  check('E: today 1.º dia', a?.day === 0 && a.next?.stop.p === 'gracia' && !!a.leg, J(a))
  check('E: today 2.º dia', e.today(t, new Date(2027, 2, 11, 23, 59))?.day === 1)
  const done = e.today(e.mark(t, 's0', 'feito'), new Date(2027, 2, 10, 12))
  check('E: today com tudo feito', done?.day === 0 && !done.next, J(done))
})
group('E15 suggest', () => {
  const t = e.fromRoute('uma-semana-sem-carro', { date: '2027-03-06' })
  const s = e.suggest(t, 5).map(x => x.p)
  check('E: dia 6 sugere o "à escolha" primeiro', s[0] === 'tarragona' && s[1] === 'sitges', J(s))
  for (const { t: f } of free) for (let i = 0; i <= f.days.length; i++) {
    const used = new Set(stopsOf(f).map(x => x.p)), sg = e.suggest(f, i < f.days.length ? i : undefined)
    check('E: suggest não repete lugares da viagem nem a si próprio', sg.length <= 6 && sg.every(x => !used.has(x.p)) && new Set(sg.map(x => x.p)).size === sg.length, J(sg.map(x => x.p)))
    check('E: textos de suggest sem undefined', !/undefined|NaN/.test(J(sg)), J(sg))
  }
})
group('E16 fromRoute', () => {
  for (const r of e.routes) { const t = e.fromRoute(r.id, { date: '2027-03-06' }); check('E: fromRoute mantém dias e paradas', t.days.length === r.dias.length && J(t.days.map(d => d.stops.map(s => s.p))) === J(r.dias.map(d => d.paradas.map(p => p.p))), r.id) }
})
group('E17 almoço vs hora marcada', () => {
  let t = manual([['barri-gotic', 'el-born']])
  t = e.patchStop(t, 's0', { min: 225 })
  const free_ = e.plan(e.patchTrip(t, { lunch: false })).days[0]
  const arrive = legs(free_).filter(l => l.to === e.placeOf('el-born').nome)[0].end
  const at = `${String(Math.floor((mm(arrive) + 20) / 60)).padStart(2, '0')}:${String((mm(arrive) + 20) % 60).padStart(2, '0')}`
  const d = e.plan(e.patchStop(t, 's1', { at })).days[0], v = visits(d)[1]
  check('E: a pausa de almoço não empurra uma visita com hora marcada', v.start === at && !kinds(d).includes('hora-marcada'), `manual([['barri-gotic','el-born']]), min=225 no 1.º, at='${at}' no 2.º (chegada sem almoço ${arrive}) → ${J(d.rows.map(r => [r.type, r.start, r.end]))} avisos=${kinds(d)}`)
})

// ───── F. robustez ─────
group('F', () => {
  const t = e.createTrip({ date: '2027-12-30', days: 5, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['sagrada-familia', 'gracia', 'camp-nou'] })
  check('F: virada de ano', J(e.plan(t).days.map(d => d.date)) === J(['2027-12-30', '2027-12-31', '2028-01-01', '2028-01-02', '2028-01-03']) && e.lastDate(t) === '2028-01-03')
  invariants('virada', t, e.plan(t))
  const b = e.plan(manual([['sagrada-familia'], ['sagrada-familia'], ['sagrada-familia']], { date: '2028-02-28' }))
  check('F: bissexto', J(b.days.map(d => d.date)) === J(['2028-02-28', '2028-02-29', '2028-03-01']) && b.days.every(d => !kinds(d).includes('fechado')), J(b.days.map(d => [d.date, kinds(d)])))
  const many = e.places.slice(0, 15).concat(e.places.slice(22, 37)).map(p => p.id)
  for (const mode of MODES) {
    const o: NewTrip = { date: '2027-03-06', days: 14, from: 'barcelona', to: 'barcelona', mode, pace: 'equilibrado', places: many }
    const t0 = performance.now(), r = e.createTrip(o), ms = performance.now() - t0
    console.log(`tempo createTrip 14 dias / ${many.length} lugares (${mode}): ${ms.toFixed(0)} ms · out=${r.out.length}`)
    check('F: createTrip 14 dias < 5 s', ms < 5000, ms)
    covered(`14d ${mode}`, r, many, 14); invariants(`14d ${mode}`, r, e.plan(r))
  }
  const o: NewTrip = { date: '2027-03-06', days: 2, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['gracia', 'gracia', 'nao-existe', 'montjuic', 'gracia'] }
  const r = e.createTrip(o)
  check('F: repetidos e inexistentes', J(stopsOf(r).map(s => s.p).sort()) === J(['gracia', 'montjuic']) && !r.out.length, J(r))
  check('F: days 0 → 1', e.createTrip({ ...o, days: 0 }).days.length === 1)
  check('F: days 99 → 21', e.createTrip({ ...o, days: 99 }).days.length === 21)
  try { const n = e.createTrip({ ...o, days: NaN }); if (!n.days.length) note('days: NaN gera viagem sem dias', '') } catch (x) { note('createTrip({days: NaN}) lança exceção (withDays não filtra NaN)', String(x).slice(0, 120)) }
})

// ───── entrar ou só por fora, e custo ─────
group('G: por fora e custo', () => {
  const ids = ['passeig-de-gracia', 'casa-batllo', 'la-pedrera']
  const base = { date: '2027-03-10', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp' as Mode, pace: 'equilibrado' as Pace, places: ids }
  const inside = e.createTrip(base), outside = e.createTrip({ ...base, fora: ids })
  const a = e.plan(inside).days[0], b = e.plan(outside).days[0]
  check('G: por fora muito mais curto', a.visitMin - b.visitMin >= 120 && b.visitMin <= a.visitMin / 2, [a.visitMin, b.visitMin])
  check('G: fora só em "ambos"', J(stopsOf(outside).filter(s => s.fora).map(s => s.p).sort()) === J(['casa-batllo', 'la-pedrera']))
  check('G: duração de fora = foraMin em qualquer ritmo', PACES.every(pace => visits(e.plan({ ...outside, pace }).days[0]).filter(r => r.fora).every(r => r.min === r.place.fora!.min && r.state === 'recomendacao')))
  check('G: custo entrando', a.cost.eur === e.placeOf('casa-batllo').preco.adulto! + e.placeOf('la-pedrera').preco.adulto! && a.cost.unknown === 0, a.cost)
  check('G: custo por fora', b.cost.eur === 0 && b.cost.unknown === 0, b.cost)
  const k = stopsOf(outside).find(s => s.p === 'casa-batllo')!.k
  check('G: min manual vence', visits(e.plan(e.patchStop(outside, k, { min: 45 })).days[0]).find(r => r.stop.k === k)!.min === 45)
  check('G: patchStop volta a entrar', !stopsOf(e.patchStop(outside, k, { fora: false })).find(s => s.k === k)!.fora)

  // dia em que o Sant Pau / Palau estariam fechados ou fora de horário
  const late = manual([['sagrada-familia']], { start: '23:00' })
  const lateK = late.days[0].stops[0].k
  const lateOut = e.patchStop(e.patchStop(late, lateK, { fora: true }), lateK, { at: '08:00' })
  check('G: entrando tarde avisa fechado', kinds(e.plan(late).days[0]).includes('fechado'))
  const lp = e.plan(lateOut).days[0]
  check('G: por fora sem fechado, reserva nem hora marcada', !kinds(lp).some(x => ['fechado', 'fecha-cedo', 'abre-depois', 'reserva', 'hora-marcada', 'horario-desconhecido'].includes(x)) && !visits(lp)[0].fixed, kinds(lp))
  let closedFound = 0
  for (const p of e.places.filter(p => p.modo === 'ambos')) for (let n = 0; n < 366; n++) {
    const t = manual([[p.id]], { date: plusDays('2027-01-01', n) })
    if (!kinds(e.plan(t).days[0]).includes('fechado')) continue
    closedFound++
    check('G: fechado não vale por fora', !kinds(e.plan(e.patchStop(t, t.days[0].stops[0].k, { fora: true })).days[0]).includes('fechado'), p.id)
  }
  console.log(`G: ${closedFound} casos de dia fechado conferidos por fora`)

  const free = e.places.filter(p => p.modo === 'so-entrar' && p.preco.adulto === null)[0]
  const price = (id: string) => e.placeOf(id).preco.adulto!
  const mix = manual([['casa-batllo', free.id], ['sagrada-familia']])
  const m = e.plan(mix)
  check('G: desconhecido não vira zero', m.days[0].cost.eur === price('casa-batllo') && m.days[0].cost.unknown === 1 && visits(m.days[0]).find(r => r.place.id === free.id)!.cost.eur === null, m.days[0].cost)
  check('G: total da viagem', m.cost.eur === price('casa-batllo') + price('sagrada-familia') && m.cost.unknown === 1, m.cost)
  check('G: texto do total', e.costText({ eur: 55, unknown: 1, options: 0 }) === 'a partir de 55 € por adulto, sem contar 1 ingresso sem preço confirmado', e.costText({ eur: 55, unknown: 1, options: 0 }))
  check('G: só desconhecido não diz zero', !e.costText({ eur: 0, unknown: 2, options: 0 }).includes('0 €'))
  check('G: opcionais nunca somem do total', /4 atrações pagas opcionais/.test(e.costText({ eur: 26, unknown: 0, options: 4 })) && /sem ingresso obrigatório; 1 atração paga opcional/.test(e.costText({ eur: 0, unknown: 0, options: 1 })))
  check('G: pulado não conta', e.plan(e.mark(mix, mix.days[0].stops[0].k, 'pulado')).days[0].cost.eur === 0)

  check('G: organise preserva fora', stopsOf(e.organise(outside)).filter(s => s.fora).length === 2)
  const big = e.createTrip({ ...base, days: 3, places: ['sagrada-familia', 'park-guell', 'casa-batllo', 'la-pedrera'], fora: ['casa-batllo', 'la-pedrera'] })
  check('G: organise preserva fora (3 dias)', stopsOf(e.organise(big)).filter(s => s.fora).length === 2)
  const back = decodeTrip(encodeTrip(outside))!
  check('G: link preserva fora', stopsOf(back).filter(s => s.fora).length === 2, back)
  const removed = e.removeDay(e.addDay(outside, 0), 0)
  check('G: ficou de fora guarda fora', removed.out.filter(o => o.fora).length === 2 && decodeTrip(encodeTrip(removed))!.out.filter(o => o.fora).length === 2)
  check('G: restore preserva fora', stopsOf(e.restore(removed, 'casa-batllo')).find(s => s.p === 'casa-batllo')?.fora === true)

  const pg = manual([['park-guell', 'gracia']])
  const pgOut: Trip = { ...pg, days: [{ ...pg.days[0], stops: pg.days[0].stops.map(s => ({ ...s, fora: true })) }] }
  const x = visits(e.plan(pg).days[0]), y = visits(e.plan(pgOut).days[0])
  check('G: so-entrar e livre ignoram fora', J(x.map(r => [r.min, r.cost.eur, r.open.text])) === J(y.map(r => [r.min, r.cost.eur, r.open.text])) && !y.some(r => r.fora))
  check('G: roteiro só fica por fora onde o texto do roteiro diz', e.routes.every(r => e.fromRoute(r.id, { date: '2027-03-10' }).days.every((d, i) => d.stops.every(s => !!s.fora === !!r.dias[i].paradas.find(x => x.p === s.p)!.fora))))
})

// ───── H. correções da rodada final ─────
group('H', () => {
  const day = (id: string, date: string, o: Partial<NewTrip> = {}) => e.plan(manual([[id]], { date, ...o })).days[0]
  const vis = (id: string, date: string, o: Partial<NewTrip> = {}) => visits(day(id, date, o))[0]
  const has = (d: { warns: { kind: string; text: string }[] }, kind: string, re = /./) => d.warns.some(w => w.kind === kind && re.test(w.text))

  // aberturas
  check('H: MNAC fecha à segunda', has(day('placa-espanya-mnac', '2027-03-08'), 'fechado') || /fechado neste dia/i.test(vis('placa-espanya-mnac', '2027-03-08').open.text), vis('placa-espanya-mnac', '2027-03-08').open)
  check('H: Tibidabo fora do calendário consultado é desconhecido', vis('tibidabo', '2027-05-12').open.state === 'desconhecido', vis('tibidabo', '2027-05-12').open)
  check('H: cidade não diz que falta horário', /livre/.test(vis('girona', '2027-03-10').open.text) && vis('girona', '2027-03-10').open.state === 'estimado')
  check('H: mosteiro fecha à segunda', has(day('santes-creus', '2027-03-08'), 'fechado'), day('santes-creus', '2027-03-08').warns)
  check('H: mosteiro abre à quarta', /10:00/.test(vis('santes-creus', '2027-03-10').open.text))
  check('H: castelo de Cardona no verão é desconhecido', vis('cardona', '2027-07-14').open.state === 'desconhecido')
  const late = e.plan({ ...manual([['sant-pau']], { date: '2027-03-10', start: '09:00' }), start: '16:20' }).days[0]
  check('H: última entrada aparece', /última entrada/.test(visits(late)[0].open.text), visits(late)[0].open.text)

  // feriados e épocas
  check('H: feriado de 2027 é afirmado', has(day('girona', '2027-03-26'), 'feriado', /^Feriado/))
  for (const [d, n] of [['2026-12-25', 'Natal'], ['2028-04-14', 'Sexta-feira Santa'], ['2028-04-17', 'Segunda-feira de Páscoa'], ['2028-01-06', 'Reis']]) check('H: feriado habitual fora de 2027', has(day('girona', d), 'feriado', new RegExp(`^Feriado habitual: .*${n}.*confirme o de ${d.slice(0, 4)}`)), `${d} ${J(day('girona', d).warns)}`)
  check('H: dia comum de 2028 não é feriado', !has(day('girona', '2028-03-15'), 'feriado'))
  for (const d of ['2026-06-10', '2028-06-07']) check('H: fora de 2027 avisa do calendário', e.plan(manual([['girona']], { date: d })).warns.some(w => w.kind === 'feriado'))
  check('H: neve no verão', has(day('la-molina-masella', '2027-08-14', { mode: 'carro' }), 'sazonal') && !has(day('la-molina-masella', '2027-02-10', { mode: 'carro' }), 'sazonal'))
  check('H: PortAventura sem calendário', has(day('portaventura', '2027-03-10', { mode: 'carro' }), 'sazonal'))
  const patum = (date: string) => e.plan(e.fromRoute('patum-e-corpus', { date })).warns.some(w => w.kind === 'sazonal' && w.level === 'atencao')
  check('H: festa fora da data avisa', patum('2027-03-10') && !patum('2027-05-26'))
  check('H: janela e época de todos os roteiros são legíveis', e.routes.every(r => (!r.janela || (r.janela.de && r.janela.ate)) && (r.epoca ?? []).every(x => ['primavera', 'verao', 'outono', 'inverno'].includes(x))), e.routes.flatMap(r => r.epoca ?? []))
  check('H: horário de transporte vencido avisa', has(day('tossa-de-mar', '2027-06-09', { mode: 'tp' }), 'vigencia'))

  // edição
  const three = manual([['sagrada-familia', 'park-guell', 'casa-batllo'], ['montserrat'], []], { mode: 'carro' }), ks = three.days[0].stops.map(s => s.k)
  const moved = e.moveStop(three, ks[0], 2, 0, true), again = e.organise(moved)
  check('H: mudança de dia sobrevive ao reorganizar', again.days[2].stops.some(s => s.k === ks[0]), again.days.map(d => d.stops.map(s => s.p)))
  const swapped = e.moveStop(three, ks[2], 0, 0, true), re = e.organise(swapped), re1 = e.organise(swapped, 0)
  for (const r of [re, re1]) check('H: ordem manual sobrevive ao reorganizar', J(r.days[0].stops.filter(s => s.lock).map(s => s.k)) === J([ks[2], ks[0], ks[1]]), r.days[0].stops)
  const gone = e.removeStop(three, ks[1])
  check('H: remover vai para fora e volta', gone.out[0]?.p === 'park-guell' && e.restore(gone, 'park-guell').days.some(d => d.stops.some(s => s.p === 'park-guell')) && !e.forget(gone, 'park-guell').out.length)
  const post = e.postpone(three, ks[0]), at = post.days.findIndex(d => d.stops.some(s => s.k === ks[0]))
  check('H: adiar vai para um dia seguinte ou fica de fora', at > 0 || post.out.some(o => o.p === 'sagrada-familia'), at)
  check('H: adiada não volta ao reorganizar', e.organise(post, undefined, three.date).days.findIndex(d => d.stops.some(s => s.k === ks[0])) === at, at)
  const lastDay = e.postpone(three, three.days[1].stops[0].k)
  check('H: adiar não volta atrás', lastDay.days.findIndex(d => d.stops.some(s => s.p === 'montserrat')) !== 0 && lastDay.days.findIndex(d => d.stops.some(s => s.p === 'montserrat')) !== 1)
  const during = e.organise(three, undefined, '2027-03-08'), pastDays = Math.round((Date.parse('2027-03-08') - Date.parse(three.date)) / 864e5)
  if (pastDays > 0) check('H: dias passados não mudam', J(during.days.slice(0, pastDays)) === J(three.days.slice(0, pastDays)))
  const pr = e.progress(e.mark(e.mark(three, ks[0], 'feito'), ks[1], 'pulado'))
  check('H: progresso', pr.total === 4 && pr.feito === 1 && pr.pulado === 1, pr)
  check('H: lugar repetido em fora não duplica', e.removeDay(e.addStop(gone, 'park-guell', 1), 1).out.filter(o => o.p === 'park-guell').length <= 1)
  check('H: datas e horas impossíveis recusadas', !e.isDate('2027-02-30') && !e.isTime('29:99') && e.patchTrip(three, { date: '2027-02-30', start: '29:99' }).date === three.date)

  // custos
  const sitges = e.plan(manual([['girona']]))
  check('H: opcionais pagos à parte, sem somar', sitges.cost.options > 0 && sitges.cost.eur === 0 && /opciona/.test(e.costText(sitges.cost)), sitges.cost)
  const dt = e.costDetail(sitges.days)
  check('H: detalhe bate com o total', dt.options.length === sitges.cost.options && dt.options.every(o => o.eur !== 0))
  check('H: preço por data', e.ticket('sant-pau', false, '2026-12-30').eur === 18 && e.ticket('sant-pau', false, '2027-01-02').eur === 19)

  // links
  const strip = (t: Trip) => { const { id, done, edited, ...r } = t; return J({ ...r, days: r.days.map(d => ({ ...d, stops: d.stops.map(({ k, ...s }) => s) })) }) }
  const norm = (t: Trip) => strip(decodeTrip(btoa(String.fromCharCode(...new TextEncoder().encode(J(t)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''))!)
  for (const t of [three, moved, gone, post, e.fromRoute('uma-semana-sem-carro', { date: '2027-03-10' }), e.patchDay(three, 1, { sleep: 'girona', lock: true }), { ...three, name: 'São João | “ç” ;,\n!', lunch: false, walk: true }]) {
    const back = decodeTrip(encodeTrip(t as Trip))
    check('H: link compacto leva tudo', !!back && strip(back) === norm(t as Trip), `${back && strip(back)}\n${norm(t as Trip)}`)
  }
  const big = e.createTrip({ date: '2027-03-10', days: 21, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'rapido', places: e.places.slice(0, 50).map(p => p.id) }), n = encodeTrip(big).length
  check('H: 21 dias e 50 lugares num link curto', n < 2500 && strip(decodeTrip(encodeTrip(big))!) === norm(big), n)
  console.log(`link de 21 dias e ${stopsOf(big).length} paradas: ${n} caracteres`)
  check('H: mesmo link dá as mesmas chaves', J(stopsOf(decodeTrip(encodeTrip(three))!).map(s => s.k)) === J(stopsOf(decodeTrip(encodeTrip(three))!).map(s => s.k)))
  check('H: link estragado ou de versão futura é recusado', decodeTrip(encodeTrip(three).slice(0, 40)) === null && decodeTrip(btoa('[3,"2027-03-10"]').replace(/=/g, '')) === null && decodeTrip('%%%') === null)
})

// ───── I. correções do teste de uso ─────
{
  const stay = (t: Trip) => t.days.map(d => d.sleep).join('>'), hh = (d: PlanDay, p: string) => visits(d).find(v => v.place.id === p)
  const warnOf = (d: PlanDay, kind: string, re: RegExp) => d.warns.some(w => w.kind === kind && re.test(w.text))
  const grave = (t: Trip) => e.plan(t).days.reduce((n, d) => n + d.warns.filter(w => w.level === 'atencao').length, 0)
  const at = (h: number, m = 0, day = 26) => new Date(2026, 11, day, h, m)

  group('I1 reorganizar roteiro com bases', () => {
    const t = e.fromRoute('costa-brava-inteira', { date: '2027-07-12', mode: 'carro' }), r = e.organise(t)
    check('I1: Costa Brava já está boa e não muda', r === t, r.days.map(d => d.stops.map(s => s.p)))
    for (const x of e.routes) for (const mode of MODES) for (const date of ['2026-12-25', '2027-07-12']) {
      const a = e.fromRoute(x.id, { date, mode }), b = e.organise(a), tag = `${x.id} ${mode} ${date}`
      check('I1: as dormidas do roteiro ficam', stay(a) === stay(b), tag)
      // só sai o que está fechado à hora da visita e não cabe em nenhum outro dia, com o motivo
      const gone = stopsOf(a).filter(s => !stopsOf(b).some(z => z.k === s.k)), shut = new Set(e.plan(a).days.flatMap(d => d.warns).filter(w => w.kind === 'fechado').map(w => w.stop))
      check('I1: nenhum lugar sai, a não ser o que está fechado', gone.every(s => shut.has(s.k) && b.out.some(o => o.p === s.p && /^Fechado|ligação de transporte/.test(o.why))) && b.out.length === a.out.length + gone.length, tag)
      check('I1: nunca mais avisos graves', grave(b) <= grave(a), `${tag}: ${grave(a)} → ${grave(b)}`)
      check('I1: nunca mais estrada, sem ganhar em avisos', grave(b) < grave(a) || e.plan(b).days.reduce((n, d) => n + d.driveMin, 0) <= e.plan(a).days.reduce((n, d) => n + d.driveMin, 0) + 5, tag)
      check('I1: segunda vez não muda mais', e.organise(b) === b || grave(e.organise(b)) <= grave(b), tag)
      // dia mudado: só entre dias com a mesma base de partida e chegada
      const ends = (q: Trip, i: number) => `${i ? q.days[i - 1].sleep : q.from}>${q.days[i].sleep}`, dayOf = (q: Trip, k: string) => q.days.findIndex(d => d.stops.some(s => s.k === k))
      check('I1: só troca dias com as mesmas bases', stopsOf(a).every(s => { const i = dayOf(a, s.k), j = dayOf(b, s.k); return i === j || j < 0 || ends(a, i) === ends(a, j) }), tag)
    }
    const locked = e.patchDay(e.fromRoute('primeiro-fim-de-semana', { date: '2026-12-25', mode: 'tp' }), 0, { lock: true })
    check('I1: dia bloqueado fica igual', J(e.organise(locked).days[0]) === J(locked.days[0]))
    const slept = e.patchDay(manual([['besalu'], ['begur'], ['girona']], { date: '2027-05-11' }), 0, { sleep: 'girona' })
    check('I1: base escolhida à mão fica', e.organise(slept).days[0].sleep === 'girona')
  })

  group('I2 feitas e passadas imóveis', () => {
    const t = manual([['barri-gotic', 'barceloneta', 'gracia', 'el-born', 'arc-de-triomf']], { date: '2026-12-26', mode: 'tp' })
    const m = e.mark(t, 's0', 'feito'), r = e.organise(m, 0), q = e.organise(m, undefined, '2026-12-26')
    check('I2: a parada feita continua a primeira', r.days[0].stops[0].k === 's0' && q.days[0].stops[0].k === 's0', r.days[0].stops)
    const s = e.mark(e.mark(t, 's1', 'feito'), 's3', 'pulado'), z = e.organise(s, 0).days[0].stops.map(x => x.k)
    check('I2: o que vem antes de uma feita não muda, e a pulada guarda o lugar', z[0] === 's0' && z[1] === 's1' && z[3] === 's3', z)
    const pub = e.fromRoute('primeiro-fim-de-semana', { date: '2027-05-11', mode: 'tp' })
    check('I2: a ordem publicada não muda por minutos', e.organise(pub, 0) === pub)
    const two = manual([['gracia', 'barceloneta', 'el-born'], ['sant-pau', 'barri-gotic', 'park-guell']], { date: '2026-12-25', mode: 'tp' })
    check('I2: dia passado não muda nem a pedido', e.organise(two, 0, '2026-12-26') === two)
    check('I2: dia passado não muda ao reorganizar tudo', J(e.organise(two, undefined, '2026-12-26').days[0]) === J(two.days[0]))
  })

  group('I3 portas de dentro', () => {
    const born = e.plan(manual([['el-born']], { date: '2026-12-26', mode: 'tp' })).days[0]
    check('I3: espera o El Born abrir', hh(born, 'el-born')!.start === '10:00', hh(born, 'el-born')!.start)
    const lateT = manual([['el-born']], { date: '2026-12-26', mode: 'tp' }); lateT.days[0].stops[0].at = '14:30'
    check('I3: passa do fechamento, avisa a hora', warnOf(e.plan(lateT).days[0], 'dentro-horario', /fecha às 14:00 neste dia/), e.plan(lateT).days[0].warns)
    const early = manual([['el-born']], { date: '2026-12-26', mode: 'tp' }); Object.assign(early.days[0].stops[0], { at: '08:00', min: 60 })
    check('I3: chega antes de abrir', warnOf(e.plan(early).days[0], 'dentro-horario', /chega antes de abrir/))
    const mon = e.plan(manual([['figueres'], []], { date: '2027-04-19', mode: 'tp' })).days[0], v = hh(mon, 'figueres')!
    check('I3: Figueres à segunda diz fechado', warnOf(mon, 'dentro-fechado', /Teatro-Museu Dalí: fechado às segundas-feiras/) && /fechado às segundas/.test(v.open.text) && !/qualquer hora/.test(v.open.text), v.open.text)
    check('I3: sugere outro dia da viagem', warnOf(mon, 'dentro-fechado', /Abre no dia 2 da viagem/))
    check('I3: aberto, avisa a reserva', warnOf(e.plan(manual([['figueres']], { date: '2027-04-20', mode: 'tp' })).days[0], 'reserva', /Teatro-Museu Dalí: reserva recomendada/))
    check('I3: Portlligat pede reserva obrigatória', warnOf(e.plan(manual([['cadaques']], { date: '2027-07-15' })).days[0], 'reserva', /Casa-Museu Dalí: reserva obrigatória/))
    for (const id of ['figueres', 'cadaques', 'girona', 'tarragona', 'montjuic', 'barri-gotic', 'sitges']) check('I3: cada lugar livre com atração paga traz o horário dela', (e.placeOf(id).dentro?.length ?? 0) > 0, id)
    const make = (ordem?: NewTrip['ordem']) => e.createTrip({ date: '2027-04-19', days: 2, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['figueres', 'montserrat'], ordem }), created = make('conflito'), asked = make()
    check('I3: ao distribuir no modo conflito, Figueres não fica na segunda', created.days[1].stops.some(s => s.p === 'figueres'), created.days.map(d => d.stops.map(s => s.p)))
    // na ordem da pessoa, Figueres é a primeira: fica, com o aviso e uma saída já experimentada
    check('I3: na ordem da pessoa, fica onde ela pôs, com o aviso e a alternativa', J(stopsOf(asked).map(s => s.p)) === J(['figueres', 'montserrat']) && warnOf(e.plan(asked).days[0], 'dentro-fechado', /segundas/) && e.fixes(asked, 0).some(f => f.actions.length > 0), [asked.days.map(d => d.stops.map(s => s.p)), e.fixes(asked, 0)])
  })

  group('I4 feriados das fichas', () => {
    const txt = (id: string, date: string) => hh(e.plan(manual([[id]], { date, mode: 'tp' })).days[0], id)!.open.text
    check('I4: 26/12 no Gòtic', /Catedral: 14:00–17:00/.test(txt('barri-gotic', '2026-12-26')) && /MUHBA: 10:00–14:00/.test(txt('barri-gotic', '2026-12-26')), txt('barri-gotic', '2026-12-26'))
    check('I4: sábado comum no Gòtic', /Catedral: 09:30–17:15/.test(txt('barri-gotic', '2027-02-06')) && /MUHBA: 10:00–19:00/.test(txt('barri-gotic', '2027-02-06')))
    const smm = txt('santa-maria-del-mar', '2026-12-26')
    check('I4: Santa Maria del Mar tem um horário só', /^Aberto 10:00–18:00/.test(smm) && !/não registrado/.test(smm), smm)
  })

  group('I5 acesso de carro', () => {
    const cap = (date: string, mode: Mode) => e.plan(manual([['cap-de-creus']], { date, mode })).days[0]
    check('I5: Cap de Creus em julho avisa', warnOf(cap('2027-07-15', 'carro'), 'acesso', /9h30 às 21h30.*Regra de 2026; confira/s), cap('2027-07-15', 'carro').warns)
    check('I5: em janeiro não avisa', !kinds(cap('2027-01-20', 'carro')).includes('acesso'))
    check('I5: de transporte público não fala de carro', !kinds(cap('2027-07-15', 'tp')).includes('acesso'))
  })

  group('I6 validade', () => {
    const fig = e.plan(manual([['figueres']], { date: '2027-04-09', mode: 'tp' })).days[0], legsText = legs(fig).map(l => l.text).join(' ')
    check('I6: a volta de 26/12 não vale numa sexta de abril', !/19:10/.test(legsText) && warnOf(fig, 'vigencia', /em 26\/12\/2026, a última volta .*19:10\. Confira/), legsText)
    check('I6: no próprio dia vale', legs(e.plan(manual([['figueres']], { date: '2026-12-26', mode: 'tp' })).days[0]).some(l => /última volta 19:10/.test(l.text)))
    const mont = (date: string) => legs(e.plan(manual([['montserrat']], { date, mode: 'tp' })).days[0]).map(l => l.detail).join(' ')
    check('I6: cremalheira pelo preço do ano', /15 €/.test(mont('2026-12-30')) && !/15,55/.test(mont('2026-12-30')) && /15,55/.test(mont('2027-05-04')), mont('2026-12-30'))
    const pals = hh(e.plan(manual([['pals']], { date: '2027-07-14' })).days[0], 'pals')!.open.text
    check('I6: Pals no verão é referência datada', /Referência/.test(pals) && /confira para a sua data/i.test(pals), pals)
    const costa = e.plan(e.fromRoute('costa-brava-inteira', { date: '2027-07-12', mode: 'carro' })), casa = costa.days.flatMap(d => visits(d).flatMap(v => [{ nome: v.cost.nome ?? '', eur: v.cost.eur }, ...(v.options ?? [])].filter(o => /Casa-Museu/.test(o.nome)).map(o => ({ i: d.i, eur: o.eur }))))
    check('I6/15: a Casa-Museu aparece num dia só, com um preço', casa.length === 1 && casa[0].i === 3, casa)
    for (const r of e.routes) { const seen = new Map<string, number | null>(); for (const d of e.plan(e.fromRoute(r.id, { date: '2027-07-12' })).days) for (const v of visits(d)) for (const o of v.options ?? []) { check('I6: um lugar, um preço por viagem', !seen.has(o.nome) || seen.get(o.nome) === o.eur, `${r.id} ${o.nome}`); seen.set(o.nome, o.eur) } }
  })

  group('I7 cópia fiel do roteiro', () => {
    const t = e.fromRoute('costa-brava-inteira', { date: '2027-07-12', mode: 'carro' }), p = e.plan(t)
    check('I7: Cap de Creus às 15:30', hh(p.days[3], 'cap-de-creus')?.start === '15:30')
    check('I7: almoço e mergulho no dia 1', p.days[0].rows.some(r => r.type === 'lunch' && /mergulho/.test(r.text)))
    check('I7: Camí de Ronda e castelo de Begur no dia 2', p.days[1].rows.some(r => r.type === 'act' && /Camí de Ronda/.test(r.text) && r.start === '16:00') && p.days[1].rows.some(r => r.type === 'act' && /Castelo de Begur/.test(r.text)))
    for (const r of e.routes) for (const mode of MODES) {
      const trip = e.fromRoute(r.id, { date: '2027-05-11', mode }), plan = e.plan(trip)
      r.dias.forEach((d, i) => {
        if (!d.passos) return
        const used = new Set([...trip.days[i].stops.map(s => +s.rs!.split('.')[1]), ...(trip.days[i].acts ?? []).map(a => a.n)])
        check('I7: nenhum passo publicado se perde', used.size === d.passos.length, `${r.id} dia ${i + 1}: ${used.size} de ${d.passos.length}`)
        const text = J(plan.days[i].rows)
        for (const s of d.passos) if (s.t !== 'd') check('I7: o texto de cada passo está no plano', text.includes(J(s.x).slice(1, -1)), `${r.id} dia ${i + 1}: ${s.x}`)
        if (mode === 'carro') for (const v of visits(plan.days[i])) if (v.stop.rat) check('I7: de carro, a hora publicada ±30 min', Math.abs(mm(v.start) - mm(v.stop.rat)) <= 30, `${r.id} dia ${i + 1} ${v.place.id}: ${v.stop.rat} → ${v.start}`)
      })
    }
    const moved = e.moveStop(t, t.days[3].stops[1].k, 4, 0)
    check('I7: parada mudada de dia perde a hora do roteiro', stopsOf(moved).find(s => s.p === 'cap-de-creus')?.rat === undefined)
    check('I7: mudar a hora de saída deixa a do roteiro', e.patchTrip(t, { start: '08:00' }).days.every(d => !d.prog))
  })

  group('I ingressos e tempos de uma fonte só', () => {
    const read = (f: string) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
    const paid = read('paid-inside.json'), cars = read('car-times.json'), P = read('planner.json')
    for (const [id, list] of Object.entries<any[]>(paid)) for (const x of list) {
      const d = e.placeOf(id).dentro?.find(y => y.nome === x.nome)
      check('I: principal pago igual no custo e no plano', !!x.principal === !!(d?.principal && x.adulto), [id, x.nome])
      check('I: horário de dentro não se repete em paid-inside', !(x.horario && d?.horario), [id, x.nome])
    }
    const from = P.carro.nos.indexOf('base:barcelona')
    let n = 0
    for (const [id, c] of Object.entries<any>(cars)) { const k = P.carro.nos.indexOf(id); if (k < 0 || c.ate) continue; n++; check('I: tempo de carro da ficha = o do plano', P.carro.min[from][k] === c.min, [id, c.min, P.carro.min[from][k]]) }
    check('I: tempos de carro comparados', n > 20, n)
  })
  group('I8 obras', () => {
    const sit = e.plan(manual([['sitges']], { date: '2027-05-11', mode: 'tp' })).days[0]
    check('I8: Sitges de trem avisa das obras', kinds(sit).includes('obras'), sit.warns)
    for (const id of ['tarragona', 'portaventura']) check('I8: linha do sul avisa das obras', kinds(e.plan(manual([[id]], { date: '2027-05-11', mode: 'tp' })).days[0]).includes('obras'), id)
    check('I8: Sitges de carro não', !kinds(e.plan(manual([['sitges']], { date: '2027-05-11' })).days[0]).includes('obras'))
  })

  group('I9 viagem ativa', () => {
    const now = manual([['gracia'], ['el-born']], { date: '2026-12-26' }), later = { ...manual([['gracia']], { date: '2027-03-01' }), id: 'depois' }
    check('I9: acha a viagem de hoje', e.activeTrip([later, now], at(10))?.date === '2026-12-26' && e.activeTrip([now], at(23, 59, 27)) === now)
    check('I9: sem viagem hoje', e.activeTrip([later], at(10)) === undefined && e.activeTrip([now], at(9, 0, 28)) === undefined)
  })

  group('I10 mapa e estação', () => {
    const d = e.plan(manual([['park-guell', 'sagrada-familia']], { date: '2027-05-11', mode: 'tp' })).days[0]
    check('I10: todo trecho abre no mapa', e.routes.every(r => e.plan(e.fromRoute(r.id, { date: '2027-05-11', mode: 'tp' })).days.every(x => legs(x).every(l => /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1.*destination=-?\d/.test(l.mapa)))))
    check('I10: trecho urbano diz a estação', legs(d).some(l => /Lesseps/.test(l.text)) , legs(d).map(l => l.text))
    check('I10/16: a origem é a casa, sem endereço', legs(d)[0].from === 'Casa, em Barcelona' && !legs(d)[0].mapa.includes('origin='))
  })

  group('I11 hoje', () => {
    const t = manual([['barri-gotic', 'gracia']], { date: '2026-12-26', mode: 'tp' }), n = e.today(t, at(9, 0))!, m = e.today(t, at(17, 30))!, z = e.today(t, at(23, 30))!
    check('I11: traz o feriado', n.warns.some(w => w.kind === 'feriado'))
    check('I11: de manhã, a próxima é a primeira', n.next?.stop.k === 's0' && !n.missed.length)
    check('I11: de tarde, o que passou não é a próxima', m.missed.some(v => v.stop.k === 's0') && m.next?.stop.k !== 's0', m.next?.stop)
    check('I11: à noite, o dia acabou', z.ended && !z.next)
  })

  group('I12 adiar, pular, repor', () => {
    const t = manual([['barri-gotic', 'gracia'], ['el-born', 'sant-pau'], ['montjuic']], { date: '2027-05-11', mode: 'tp' })
    const p = e.postpone(t, 's1'), list = e.putOff(p, 0)
    check('I12: a lista diz o dia de destino', list.length === 1 && list[0].p === 'gracia' && list[0].to === p.days.findIndex(d => d.stops.some(s => s.k === 's1')), list)
    check('I12: a pulada está na lista', e.putOff(e.mark(t, 's0', 'pulado'), 0).some(x => x.k === 's0'))
    const legsMin = (q: Trip, i: number) => legs(e.plan(q).days[i]).reduce((n, l) => n + l.min, 0), i = list[0].to!
    check('I12: adiar não cria vai-e-volta evitável', legsMin(p, i) <= legsMin(e.organise(p, i), i) + 1)
    const l = e.patchStop(e.patchStop(t, 's2', { lock: true }), 's2', { min: 50 }), back = e.restore(e.removeStop(l, 's2'), 'el-born')
    check('I12: repor devolve dia, posição, bloqueio e duração', back.days[1].stops[0].p === 'el-born' && back.days[1].stops[0].lock === true && back.days[1].stops[0].min === 50 && !back.out.length, back.days[1])
    check('I12: tirar um dia não troca a lista de dono', e.putOff(e.removeDay(p, 0), 0).every(x => x.to !== undefined || x.k || x.why))
  })

  group('I13 sobra tempo', () => {
    const few = e.createTrip({ date: '2027-04-06', days: 3, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['sagrada-familia', 'barri-gotic', 'barceloneta', 'gracia'] }), f = e.fewerDays(few)
    check('I13: 4 lugares em 3 dias cabem em 2', f?.days.length === 2 && !f.out.length && stopsOf(f).length === 4, f?.days.map(d => d.stops.map(s => s.p)))
    check('I13: rótulo da sobra pela hora', e.plan(few).days.every(d => d.rows.every(r => r.type !== 'free' || !/Fim de tarde/.test(r.text) || mm(r.start) >= 960)))
    check('I13: viagem cheia não oferece', e.fewerDays(manual([['barri-gotic', 'el-born', 'montjuic', 'gracia'], ['sagrada-familia', 'park-guell', 'sant-pau', 'camp-nou']], { date: '2027-04-06', mode: 'tp' })) === null)
  })

  group('I14/15 pessoas', () => {
    const t = e.patchTrip(manual([['sagrada-familia']], { date: '2027-04-06' }), { people: 3 })
    check('I15: número de adultos viaja no link', decodeTrip(encodeTrip(t))?.people === 3 && decodeTrip(encodeTrip(e.patchTrip(t, { people: 1 })))?.people === undefined)
  })
}

// ───── J. segunda passada ─────
{
  const at = (d: PlanDay, p: string) => visits(d).find(v => v.place.id === p)
  const TIMING = ['fecha-cedo', 'dentro-fecha', 'dentro-horario', 'dentro-fechado', 'fechado']
  group('J-A ligação herdada do destino', () => {
    let said = 0
    for (const r of e.routes) for (const date of ['2027-04-13', '2027-07-15']) {
      const t = e.fromRoute(r.id, { date, mode: 'tp' })
      for (const d of e.plan(t).days) for (const l of legs(d)) if (/\btrem\b|ônibus|metrô/i.test(l.nota ?? '')) { said++; check('J-A: o roteiro diz trem ou ônibus, o plano também', l.how !== 'desconhecido' && !/não tem ligação/.test(J([l.text, l.detail])), `${r.id} dia ${d.i + 1}: ${l.from} → ${l.to} · ${l.nota} · ${l.text}`) }
    }
    check('J-A: há trechos com transporte dito no roteiro', said > 10, said)
    for (const order of [['figueres', 'castell-de-sant-ferran'], ['castell-de-sant-ferran', 'figueres'], ['castell-de-sant-ferran']]) {
      const ls = legs(e.plan(manual([order], { date: '2027-04-13', mode: 'tp' })).days[0]), a = ls[0], z = ls.at(-1)!
      check('J-A: ida e volta de trem, com ou sem o castelo', a.how === 'transporte' && z.how === 'transporte' && /R11/.test(a.text) && /R11/.test(z.text), ls.map(l => l.text))
      if (order.at(-1) === 'castell-de-sant-ferran') check('J-A: a volta conta o trecho a pé até a estação', /a pé até a estação/.test(z.text) && z.min > legs(e.plan(manual([['figueres']], { date: '2027-04-13', mode: 'tp' })).days[0]).at(-1)!.min, z)
    }
  })
  group('J-B caber nos horários', () => {
    let t = manual([['barri-gotic', 'santa-maria-del-mar', 'el-born'], ['gracia'], []], { date: '2026-12-26', mode: 'tp' })
    t = e.mark(t, 's0', 'feito')
    check('J-B: antes, o El Born passa do fechamento', kinds(e.plan(t).days[0]).includes('dentro-fecha'), kinds(e.plan(t).days[0]))
    check('J-B: visita feita não tem aviso', !e.plan(t).days[0].warns.some(w => w.stop === 's0'))
    const r = e.organise(t, 0, '2026-12-26')
    check('J-B: reorganizar põe antes o que fecha mais cedo', r !== t && r.days[0].stops.map(s => s.p).join() === 'barri-gotic,el-born,santa-maria-del-mar', r.days[0].stops.map(s => s.p))
    check('J-B: e a visita cabe', !e.plan(r).days[0].warns.some(w => w.stop === 's2' && TIMING.includes(w.kind)), e.plan(r).days[0].warns)
    // nada antes resolve: a única saída é encurtar ou adiar
    const late = e.patchStop(e.patchStop(t, 's1', { lock: true }), 's2', { lock: true }), f = e.fixes(late, 0)
    check('J-B: sem ordem possível, propõe a ação', e.organise(late, 0, '2026-12-26') === late && f.length === 1 && f[0].actions.length > 0, f)
    for (const a of f.flatMap(x => x.actions)) check('J-B: a ação resolve', !e.plan(a.trip).days[0].warns.some(w => w.stop === 's2' && TIMING.includes(w.kind)), a.label)
    check('J-B: há encurtar e adiar', /Encurtar El Born/.test(J(f)) && /Adiar El Born para o dia/.test(J(f)), f.flatMap(x => x.actions.map(a => a.label)))
    check('J-B: dia bom não tem ação', !e.fixes(manual([['gracia']], { date: '2027-05-11' }), 0).length)
    // qualquer dia de três lugares: reorganizado, ou os horários fecham, ou há ação
    const ids = ['barri-gotic', 'el-born', 'santa-maria-del-mar', 'gracia', 'montjuic', 'sagrada-familia', 'park-guell', 'sant-pau']
    for (const date of ['2026-12-26', '2027-04-18', '2027-07-12']) for (const a of ids) for (const b of ids) for (const c of ids) if (a < b && b < c) {
      const o = e.organise(manual([[a, b, c], []], { date, mode: 'tp' }), 0), bad = e.plan(o).days[0].warns.filter(w => TIMING.includes(w.kind))
      check('J-B: problema de horário sempre tem saída', !bad.length || e.fixes(o, 0).length > 0, [date, a, b, c, bad.map(w => w.text)])
    }
  })
  group('J-C estrada fechada', () => {
    const day = (date: string) => e.plan(e.fromRoute('costa-brava-inteira', { date, mode: 'carro' })).days[3]
    const jul = day('2027-07-12'), go = legs(jul).find(l => l.to === 'Cap de Creus')!, back = legs(jul).find(l => l.from === 'Cap de Creus')!
    check('J-C: em julho o trecho não é de carro', go.how === 'transporte' && go.state === 'desconhecido' && /em 2026, carros não iam até o farol \(das 9h30 às 21h30\)/.test(go.text) && /Corral/.test(go.text) && /confira o ano/.test(go.text), go)
    check('J-C: a volta também não', back.how === 'transporte' && /traslado/.test(back.text), back)
    check('J-C: não conta como tempo ao volante', jul.driveMin === 0, jul.driveMin)
    const sep = legs(day('2027-09-02')).find(l => l.to === 'Cap de Creus')!
    check('J-C: em setembro não promete traslado', sep.how === 'transporte' && /já não havia traslado/.test(sep.text), sep)
    const jan = legs(day('2027-01-20')).find(l => l.to === 'Cap de Creus')!
    check('J-C: em janeiro vai de carro', jan.how === 'carro' && !/farol/.test(jan.text), jan)
    const early = manual([['cap-de-creus']], { date: '2027-07-15', sleep: ['cadaques'] }); early.from = 'cadaques'; early.start = '08:00'
    check('J-C: antes das 9h30 vai de carro', legs(e.plan(early).days[0])[0].how === 'carro', legs(e.plan(early).days[0]))
    const capOpts = visits(jul).flatMap(v => v.options ?? [])
    const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')
    check('J-C: o ônibus de Barcelona e o traslado não se confundem', /preço do ônibus de Barcelona a Cadaqués/.test(read('../data/practical/transport.json')) && capOpts.every(o => !/ônibus/i.test(o.nome) || /Cadaqués ao farol \(preço de 2026\)/.test(o.nome)), capOpts)
  })
  group('J-D última volta', () => {
    const d = e.plan(manual([['figueres']], { date: '2027-04-13', mode: 'tp' })).days[0], z = legs(d).at(-1)!, w = d.warns.find(x => x.kind === 'vigencia')!
    check('J-D: diz serviço, dia e data da consulta', /última volta 20:46, de Regional R11 \(em dias úteis, hora aproximada\), horário consultado em \d\d\/\d\d\/\d{4}/.test(z.text), z.text)
    check('J-D: a nota junta os dois horários', /20:46/.test(w.text) && /alta velocidade/i.test(w.text) && /26\/12\/2026/.test(w.text) && /19:10/.test(w.text), w)
    for (const l of (JSON.parse(readFileSync(new URL('../data/planner.json', import.meta.url), 'utf8')).links as any[]).flatMap(x => x.para).filter((x: string) => e.places.some(q => q.id === x))) for (const date of ['2027-04-13', '2027-04-17', '2027-04-18']) for (const x of legs(e.plan(manual([[l]], { date, mode: 'tp' })).days[0])) if (/última volta \d/.test(x.text)) check('J-D: toda última volta tem linha e data', /última volta \d\d:\d\d, de .+(\d\d\/\d\d\/\d{4}|vál)/i.test(x.text), [l, x.text])
  })
  group('J-E menos dias', () => {
    const t = e.createTrip({ date: '2026-12-27', days: 3, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['barri-gotic', 'santa-maria-del-mar', 'el-born', 'gracia'] }), f = e.fewerDays(t)
    check('J-E: quatro lugares não viram um dia só', f === null || f.days.length === 2, f?.days.length)
    const ids = ['barri-gotic', 'el-born', 'santa-maria-del-mar', 'gracia', 'montjuic', 'sagrada-familia', 'park-guell', 'barceloneta']
    let offered = 0
    for (const date of ['2026-12-27', '2027-02-08', '2027-07-12']) for (let m = 1; m < 256; m++) {
      const pick = ids.filter((_, i) => m >> i & 1)
      if (pick.length > 5) continue
      const g = e.fewerDays(e.createTrip({ date, days: 3, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: pick }))
      if (!g) continue
      offered++
      for (const d of e.plan(g).days) check('J-E: o que se oferece cabe nos horários e com folga', mm(d.end) <= 1080 && !d.warns.some(w => TIMING.includes(w.kind)), [date, pick, g.days.length, d.end, kinds(d)])
    }
    check('J-E: ainda oferece quando cabe', offered > 100, offered)
  })
}

// ───── P1. plano que dá para fazer: fechamento, dia longo e trecho sem transporte ─────
{
  const HOUSE = 'barcelona-em-tres-dias', SHUT = ['fechado', 'fecha-cedo', 'abre-depois', 'dentro-fechado', 'dentro-horario', 'dentro-fecha', 'hora-marcada']
  /** Última hora a que se pode entrar, lida dos dados: calculada à parte do motor. null = sem hora publicada. */
  const lastEntry = (id: string, date: string): number | null => {
    const ab = e.placeOf(id).ab as any, md = date.slice(5), wd = ab.feriadosComoDomingo === true && isHol(id, date) ? 0 : new Date(date + 'T12:00:00Z').getUTCDay()
    const names = new Set((ab.regras ?? []).map((r: any) => r.parte)), one = names.size === 1 && e.placeOf(id).modo !== 'livre' ? [...names][0] : undefined
    const hit = (ab.regras ?? []).filter((r: any) => (!r.parte || r.parte === one) && (!r.de || (r.de <= r.ate ? md >= r.de && md <= r.ate : md >= r.de || md <= r.ate)) && (!r.dias || r.dias.includes(wd)))
    const ends = hit.map((r: any) => (r.ultimaEntrada ? mm(r.ultimaEntrada) : /^\d/.test(r.fecha ?? '') ? mm(r.fecha) - (r.ultimaEntradaMinAntes ?? 0) : null)).filter((x: number | null) => x !== null)
    return ends.length ? Math.max(...ends) : null
  }
  group('P1.1 Barcelona em três dias', () => {
    for (const date of ['2026-12-27', '2026-12-28', '2027-05-10', '2027-05-15']) for (const pace of PACES) {
      const t = e.fromRoute(HOUSE, { date, pace }), p = e.plan(t), tag = `${date} ${pace}`
      p.days.forEach((d, i) => {
        const day = `${tag} dia ${i + 1} (${d.end})`
        for (const v of visits(d)) {
          if (v.fora) continue
          const o = opening(v.place.id, d.date), z = lastEntry(v.place.id, d.date)
          check('P1.1: nenhuma visita antes de abrir', o === null || (o >= 0 && mm(v.start) >= o), `${day} ${v.place.id} ${v.start}`)
          check('P1.1: nenhuma visita depois do fechamento ou da última entrada', z === null || mm(v.start) <= z, `${day} ${v.place.id} ${v.start}`)
        }
        check('P1.1: nenhum aviso de lugar fechado', !kinds(d).some(k => SHUT.includes(k)), `${day} ${d.warns.filter(w => SHUT.includes(w.kind)).map(w => w.text)}`)
        check('P1.1: nenhum dia acaba depois das 21h30', mm(d.end) <= 1290 && mm(d.end) > mm(d.start), day)
      })
      check('P1.1: reorganizar logo a seguir não desfaz a ordem do roteiro', e.organise(t) === t, `${tag} ${J(e.organise(t).days.map(d => d.stops.map(s => s.p)))}`)
      check('P1.1: nada fica de fora em silêncio nem some', stopsOf(t).length + t.out.length === 17 && t.out.every(o => o.why), `${tag} ${stopsOf(t).length} ${J(t.out)}`)
    }
  })
  group('P1.1b configuração aprovada e tempos publicados', () => {
    const t = e.fromRoute(HOUSE, { date: '2027-05-11' }), all = e.plan(t).days.flatMap(visits), v = (p: string) => all.find(x => x.place.id === p)!
    check('P1.1: por fora, Sant Pau, La Pedrera e Santa Maria del Mar, e só eles', J(all.filter(x => x.fora).map(x => x.place.id).sort()) === J(['la-pedrera', 'sant-pau', 'santa-maria-del-mar']), all.filter(x => x.fora).map(x => x.place.id))
    // as durações do texto do roteiro, à mão: média de cada intervalo
    for (const [p, min] of [['sant-pau', 20], ['la-pedrera', 13], ['santa-maria-del-mar', 15], ['casa-batllo', 75], ['sagrada-familia', 105], ['park-guell', 90], ['gracia', 53], ['passeig-de-gracia', 45], ['palau-de-la-musica', 60], ['parc-de-la-ciutadella', 53], ['arc-de-triomf', 15], ['mirador-de-lalcalde', 25]] as const) check('P1.1: duração do roteiro', Math.abs(v(p).min - min) <= 3 && /roteiro/.test(v(p).why), `${p}: ${v(p).min}, ${v(p).why}`)
    const k = v('la-pedrera').stop.k, inn = e.plan(e.patchStop(t, k, { fora: false })).days.flatMap(visits).find(x => x.stop.k === k)!
    check('P1.1: quem decide entrar na Pedrera recebe o tempo de entrar, não o de ver da rua', inn.min === 90 && inn.cost.eur === 29, [inn.min, inn.cost])
    const s = t.days.flatMap(d => d.stops).find(x => x.k === k)!
    check('P1.1: o botão "Entrar" mostra o mesmo tempo', e.autoMinutes(s, t.pace, false, t) === 90 && e.autoMinutes(s, t.pace, true, t) === v('la-pedrera').min, e.autoMinutes(s, t.pace, false, t))
    for (const date of ['2026-12-27', '2027-05-15']) { const x = e.fromRoute(HOUSE, { date }); x.days.forEach((d, i) => { const a = e.dayAdvice(x, i); check('P1.1: o conselho publicado acompanha as paradas do dia', !!a && (d.stops.some(q => q.p === 'sagrada-familia') ? /Sagrada Família/ : d.stops.some(q => q.p === 'barri-gotic') ? /Catedral/ : /museu/).test(a), [date, i, a]) }) }
    check('P1.1: conselho só onde o roteiro o publica', e.dayAdvice(manual([['gracia']]), 0) === undefined)
    const again = decodeTrip(encodeTrip(t))!
    check('P1.1: o link leva tempos e "por fora"', J(e.plan(again).days.map(d => [d.end, d.cost])) === J(e.plan(t).days.map(d => [d.end, d.cost])))
  })
  group('P1.1c qualquer data', () => {
    // um ano inteiro de partidas: ao nascer, nenhum lugar fechado no plano; o que fecha nos três dias vai para "Ficou de fora" com o motivo
    for (let n = 0; n < 380; n++) { const date = plusDays('2026-12-20', n), t = e.fromRoute(HOUSE, { date })
      e.plan(t).days.forEach((d, i) => { check('P1.1: em qualquer data, nada fechado ao nascer', !kinds(d).includes('fechado'), `${date} dia ${i + 1} ${d.warns.filter(w => w.kind === 'fechado').map(w => w.text)}`); check('P1.1: em qualquer data, nenhum dia além das 21h30', mm(d.end) <= 1290 && mm(d.end) > mm(d.start), `${date} dia ${i + 1} ${d.end}`) })
      check('P1.1: em qualquer data, nada some', stopsOf(t).length + t.out.length === 17 && t.out.every(o => o.why), `${date} ${J(t.out)}`)
    }
  })
  group('P1.2 dia longo', () => {
    for (const r of e.startRoutes) for (const date of ['2026-12-27', '2027-05-10']) e.plan(e.fromRoute(r.id, { date })).days.forEach((d, i) => check('P1.2: dia que acaba depois das 20h tem aviso', mm(d.end) <= 1200 || d.warns.some(w => w.kind === 'dia-longo' || w.kind === 'dia-cheio'), `${r.id} ${date} dia ${i + 1} ${d.end}`))
  })
  group('P1.3 anoitecer', () => {
    const at = (date: string, start: string) => e.plan(manual([['parc-de-la-ciutadella']], { date, start, mode: 'tp' })).days[0], shut = (d: PlanDay) => d.warns.some(w => ['fechado', 'fecha-cedo'].includes(w.kind) && w.level === 'atencao' && /anoitec/.test(w.text) && /aproximad/.test(w.text))
    check('P1.3: Ciutadella em dezembro à noite avisa', shut(at('2026-12-27', '18:00')), at('2026-12-27', '18:00').warns)
    check('P1.3: e quando a visita só termina no escuro também', shut(at('2026-12-27', '16:15')), at('2026-12-27', '16:15').warns)
    check('P1.3: em junho, à mesma hora, é dia', !shut(at('2027-06-15', '18:00')), at('2027-06-15', '18:00').warns)
    check('P1.3: a mudança da hora conta', !shut(at('2027-10-20', '16:45')) && shut(at('2027-11-02', '16:45')) && !shut(at('2027-03-29', '18:00')) && shut(at('2027-03-20', '18:00')))
    check('P1.3: o texto do horário diz que é aproximado', /até o anoitecer.*aproximad/.test(visits(at('2026-12-27', '10:00'))[0].open.text), visits(at('2026-12-27', '10:00'))[0].open.text)
  })
  group('P1.4 porta sem horário, ao fim do dia', () => {
    const at = (date: string, start: string) => e.plan(manual([['tibidabo']], { date, start, mode: 'tp' })).days[0], strong = (d: PlanDay) => d.warns.some(w => w.stop === 's0' && w.level === 'atencao' && w.kind === 'horario-tarde')
    check('P1.4: Tibidabo em maio até depois das 18h: atenção', strong(at('2027-05-10', '15:00')), at('2027-05-10', '15:00').warns)
    check('P1.4: hora de fechar não registrada: atenção', strong(at('2026-12-27', '16:00')), at('2026-12-27', '16:00').warns)
    check('P1.4: de manhã, continua nota', !strong(at('2027-05-10', '10:00')) && kinds(at('2027-05-10', '10:00')).includes('horario-desconhecido'), at('2027-05-10', '10:00').warns)
    check('P1.4: praia não tem porta', !e.plan(manual([['barceloneta']], { start: '19:00' })).days[0].warns.some(w => w.kind === 'horario-tarde'))
  })
  group('P1.5 sem carro', () => {
    const far = ['santa-pau', 'besalu', 'montserrat'], none = (t: Trip) => e.plan(t).days.every(d => !kinds(d).includes('sem-ligacao')), why = (t: Trip, p: string) => t.out.find(o => o.p === p)?.why ?? ''
    for (const days of [1, 2, 3, 5]) for (const pace of PACES) {
      const t = e.createTrip({ date: '2027-07-12', days, from: 'barcelona', to: 'barcelona', mode: 'tp', pace, places: far }), tag = `${days} dias ${pace} ${J(t.days.map(d => d.stops.map(s => s.p)))} ${J(t.out)}`
      check('P1.5: criação sem trecho sem ligação', none(t), tag)
      check('P1.5: Santa Pau fica de fora com o motivo próprio', /ligação de transporte público/.test(why(t, 'santa-pau')), tag)
      if (days >= 2) check('P1.5: Besalú e Montserrat entram, em dias separados', t.days.filter(d => d.stops.length === 1).length === 2, tag)
    }
    let t = e.createTrip({ date: '2027-07-12', days: 2, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: ['montserrat'] })
    for (const p of ['santa-pau', 'besalu']) t = e.addStop(t, p)
    check('P1.5: acréscimo sem dia', none(t) && /ligação de transporte público/.test(why(t, 'santa-pau')) && stopsOf(t).some(s => s.p === 'besalu'), [t.days.map(d => d.stops.map(s => s.p)), t.out])
    const lone = e.addStop(e.createTrip({ date: '2027-07-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: [] }), 'santa-pau')
    check('P1.5: sozinha num dia vazio também não', !stopsOf(lone).length && /ligação de transporte público/.test(why(lone, 'santa-pau')), lone.out)
    const byCar = e.createTrip({ date: '2027-07-12', days: 3, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', places: far })
    check('P1.5: de carro entram todas', stopsOf(byCar).length === 3, byCar.out)
    const hand = e.addStop(t, 'santa-pau', 0), d = e.plan(hand).days[0]
    check('P1.5: posta à mão, fica, com o aviso de que assim não dá', stopsOf(hand).some(s => s.p === 'santa-pau') && d.warns.some(w => w.kind === 'sem-ligacao' && /não dá para fazer/.test(w.text)), d.warns)
    check('P1.5: motivos antigos do link não mudam de número', e.WHY.length === 10 && /^Retirada/.test(e.WHY[3]) && /^Longe demais/.test(e.WHY[7]))
  })
  group('P1.6 viagens antigas do roteiro de três dias', () => {
    // link feito antes desta mudança: sem tempos do roteiro, sem "por fora"
    const old = decodeTrip('WzIsIjIwMjYtMTItMjciLCJCYXJjZWxvbmEgZW0gdHLDqnMgZGlhcyIsIiIsIiIsInRlYS0iLCIwOTowMCIsImJhcmNlbG9uYS1lbS10cmVzLWRpYXMiLFsifGJhcnJpLWdvdGljfGxhLXJhbWJsYS1ib3F1ZXJpYXxwYWxhdS1kZS1sYS1tdXNpY2F8ZWwtYm9ybnxzYW50YS1tYXJpYS1kZWwtbWFyfHBhcmMtZGUtbGEtY2l1dGFkZWxsYXxhcmMtZGUtdHJpb21mIiwifHNhZ3JhZGEtZmFtaWxpYXxzYW50LXBhdXxwYXJrLWd1ZWxsfGdyYWNpYXxwYXNzZWlnLWRlLWdyYWNpYXxsYS1wZWRyZXJhIiwifHBsYWNhLWVzcGFueWEtbW5hY3xtb250anVpY3xtaXJhZG9yLWRlLWxhbGNhbGRlIl0sWyJjYXNhLWJhdGxsbzt3MztrMS42Il1d')!
    check('P1.6: o link antigo abre', !!old && old.src === HOUSE && stopsOf(old).length === 16 && old.out[0]?.why === e.WHY[3], old)
    const saved = clean({ ...JSON.parse(J(old)), id: 'abcd1234', done: { [old.days[0].stops[0].k]: 'feito' } })!
    check('P1.6: a viagem salva abre igual', J(saved.days) === J(old.days) && Object.keys(saved.done).length === 1)
    for (const t of [old, saved]) { invariants('viagem antiga', t, e.plan(t)); check('P1.6: ninguém entra ou sai por fora sem pedir', stopsOf(t).every(s => !s.fora)) }
    const r = e.organise(saved), bad = (q: Trip) => e.plan(q).days.flatMap(d => d.warns).filter(w => SHUT.includes(w.kind)).length
    check('P1.6: reorganizar a antiga melhora e não perde nada', bad(r) < bad(saved) && stopsOf(r).length + r.out.length === 17, [bad(saved), bad(r)])
  })
}

// ───── rodada 3: não cabe, reorganizar entre dias, viagens antigas, museus ─────
{
  const HOUSE = 'barcelona-em-tres-dias', all = (t: Trip) => [...stopsOf(t).map(s => s.p), ...t.out.map(o => o.p)].sort().join()
  const row = (t: Trip, k: string) => e.plan(t).days.flatMap(d => d.warns).filter(w => (w.stop ?? w.para) === k && w.nofit).map(w => w.nofit!)
  const shutLoose = (t: Trip) => e.plan(t).days.flatMap(d => d.warns).filter(w => w.kind === 'fechado' && stopsOf(t).some(s => s.k === w.stop && !s.lock && !s.at && !t.done[s.k]))

  group('R3.1 não cabe, na linha da parada', () => {
    const one = (p: string, o: Parameters<typeof manual>[1], at?: string) => { const t = manual([[p]], { mode: 'tp', ...o }); return row(at ? e.patchStop(t, 's0', { at }) : t, 's0') }
    const says = (name: string, list: string[], re: RegExp) => check(`R3.1: ${name}`, list.length > 0 && re.test(list[0]) && /tire|outro dia/.test(list[0]) && !/\d:\d\d/.test(list[0]), list)
    says('fechado o dia todo', one('camp-nou', { date: '2027-12-25' }), /^Não cabe: neste dia está fechado/)
    says('depois de fechar', one('sagrada-familia', { date: '2027-03-10', start: '19:30' }), /^Não cabe: você chegaria às 19h\d* e fecha às 19h\. Mude a hora/)
    says('depois da última entrada', one('sant-pau', { date: '2027-03-10' }, '16:45'), /^Não cabe: você chegaria às 16h45 e a última entrada é às 16h30/)
    says('antes de abrir', one('sagrada-familia', { date: '2027-03-10', start: '07:00' }, '08:00'), /^Não cabe: a hora marcada é 8h e só abre às 9h/)
    says('hora marcada perdida', one('sagrada-familia', { date: '2027-03-10', start: '12:00' }, '10:00'), /^Não cabe: a hora marcada é 10h e você só chegaria às 12h/)
    says('sem ligação posta à mão', one('santa-pau', {}), /^Não cabe: o guia não conhece ônibus nem trem entre Barcelona e/)
    const long = manual([['sagrada-familia', 'park-guell', 'gracia', 'barceloneta', 'tibidabo', 'montjuic', 'el-born', 'barri-gotic']], { mode: 'tp' }), w = e.plan(long).days[0].warns.find(x => x.kind === 'dia-longo')!
    check('R3.1: dia que passa do limite aponta a parada que o faz passar', !!w.para && /o dia só termina às/.test(w.nofit!) && mm(visits(e.plan(long).days[0]).find(v => v.stop.k === w.para)!.end) !== 0, w)
    check('R3.1: dia bom não tem nada', !row(manual([['gracia']], { mode: 'tp' }), 's0').length)
    const f = e.fixes(e.patchStop(manual([['sagrada-familia'], ['gracia']], { date: '2027-03-10', mode: 'tp', start: '12:00' }), 's0', { min: 600 }), 0)
    check('R3.1: a saída proposta existe', f.length > 0 && f[0].actions.length > 0, f)
  })
  group('R3.2 mover à mão', () => {
    const t = e.fromRoute(HOUSE, { date: '2027-05-11' }), before = J(t)
    for (const s of stopsOf(t)) for (let d = 0; d <= t.days.length; d++) {
      const x = e.moveToDay(t, s.k, d), from = t.days.findIndex(q => q.stops.includes(s))
      if (d === from) { check('R3.2: mesmo dia não muda', x === t); continue }
      check('R3.2: nenhuma parada perdida ao mover', all(x) === all(t) && x.days[d].stops.some(q => q.k === s.k && q.lock) && new Set(stopsOf(x).map(q => q.k)).size === stopsOf(t).length, `${s.p} → ${d + 1}`)
      check('R3.2: só o dia de destino novo é criado', x.days.length === (d === t.days.length ? 4 : 3))
    }
    check('R3.2: a original não muda', J(t) === before)
    const at = e.moveToDay(e.patchStop(t, t.days[0].stops[0].k, { min: 33, at: '12:00' }), t.days[0].stops[0].k, 1), s = at.days[1].stops.find(q => q.k === t.days[0].stops[0].k)!
    check('R3.2: leva a duração e a hora marcada', s.min === 33 && s.at === '12:00', s)
    check('R3.2: chave ou dia que não existem', e.moveToDay(t, 'zz', 1) === t && e.moveToDay(t, t.days[0].stops[0].k, 9) === t)
  })
  group('R3.2b reorganizar entre dias', () => {
    // o Picasso e a Sagrada nas mãos do calendário: segunda-feira fechada
    const t = e.addStop(e.fromRoute(HOUSE, { date: '2027-05-15' }), 'museu-picasso', 2), k = t.days[2].stops.find(s => s.p === 'museu-picasso')!.k
    check('R3.2: segunda-feira, o museu está fechado', row(t, k).length === 1, row(t, k))
    const r = e.organise(t), c = e.dayChanges(t, r)
    check('R3.2: passa para outro dia e di-lo', c.moved.some(m => m.from === 2 && m.p.includes('museu-picasso')) || c.out.includes('museu-picasso'), c)
    check('R3.2: nada fechado no fim, nada perdido', !shutLoose(r).length && all(r) === all(t), [shutLoose(r).map(w => w.text), all(r)])
    // muitas viagens cheias, com coisas fixadas
    const city = [...e.places.filter(p => p.bcn).map(p => p.id), ...e.museumPlaces.map(p => p.id)]
    for (let n = 0; n < 30; n++) {
      const days = Array.from({ length: 2 + (n % 3) }, () => [] as string[]), left = city.slice()
      for (const d of days) for (let q = 1 + Math.floor(rnd() * 5); q > 0; q--) d.push(left.splice(Math.floor(rnd() * left.length), 1)[0])
      let x: Trip = { ...manual(days, { date: plusDays('2027-01-04', n * 11), mode: 'tp', pace: pick(PACES) }), ...(n % 2 ? { src: HOUSE } : { ordem: 'conflito' as const }) }
      const fix = pick(stopsOf(x)), hour = pick(stopsOf(x))
      x = e.patchStop(x, fix.k, { lock: true })
      if (hour.k !== fix.k) x = e.patchStop(x, hour.k, { at: '12:00' })
      const was = J(x), y = e.organise(x), tag = `${n} ${x.date} ${J(days)}`, dayOf = (q: Trip, key: string) => q.days.findIndex(d => d.stops.some(s => s.k === key)), ch = e.dayChanges(x, y)
      check('R3.2: reorganizar nunca deixa visita com lugar fechado', !shutLoose(y).length, `${tag} ${shutLoose(y).map(w => w.text)}`)
      check('R3.2: nenhuma parada perdida', all(x) === all(y), tag)
      check('R3.2: o que foi fixado fica no dia', [fix, hour].every(s => dayOf(x, s.k) === dayOf(y, s.k)), tag)
      check('R3.2: não muda a original', J(x) === was)
      check('R3.2: conta todas as mudanças de dia', ch.moved.reduce((a, m) => a + m.p.length, 0) === stopsOf(x).filter(s => dayOf(y, s.k) >= 0 && dayOf(x, s.k) !== dayOf(y, s.k)).length, tag)
    }
    // mudar o ritmo depois de criar: reorganizar volta a fazer caber
    for (const date of ['2026-12-28', '2027-05-10']) { const slow = e.patchTrip(e.fromRoute(HOUSE, { date }), { pace: 'tranquilo' }), z = e.organise(slow); check('R3.2: ritmo mudado e reorganizado, nada fechado nem perdido', !shutLoose(z).length && all(z) === all(slow), date) }
  })
  group('R3.4 viagens antigas', () => {
    const old = (date: string): Trip => { const t = e.fromRoute(HOUSE, { date }); return { ...t, out: [], days: e.houseRoute.dias.map((d, i) => ({ sleep: 'barcelona', stops: d.paradas.map((x, n) => ({ k: `o${i}${n}`, p: x.p })) })) } }
    for (const date of ['2026-12-27', '2026-12-28', '2027-05-10', '2027-05-15']) {
      const o = clean(JSON.parse(J(old(date))))!, u = e.upgrade(o), fresh = e.fromRoute(HOUSE, { date })
      check('R3.4: reconhece a antiga, e só a antiga', e.outdated(o) && !e.outdated(fresh) && !e.outdated(u) && !e.outdated(e.fromRoute('primeiro-fim-de-semana', { date })), date)
      check('R3.4: em que ninguém mexeu, fica igual a uma nova', J(u.days.map(d => d.stops.map(s => [s.p, s.rmin, s.fora]))) === J(fresh.days.map(d => d.stops.map(s => [s.p, s.rmin, s.fora]))) && u.out.length === fresh.out.length, date)
      check('R3.4: nada se perde', all(u) === all(o))
      const saved = clean(JSON.parse(J(u)))!
      check('R3.4: a versão anterior fica guardada com a viagem', J(saved.antes) === J(o), date)
      const back = e.downgrade(e.patchTrip(saved, { pace: 'rapido' }))
      check('R3.4: desfazer devolve a viagem de antes', J({ ...back, semrev: undefined }) === J(o) && back.semrev === true && !back.antes, date)
      check('R3.4: quem desfez pode voltar a atualizar', e.outdated(back) && !e.upgrade(back).semrev)
      check('R3.4: o link não leva a versão anterior', !decodeTrip(encodeTrip(u))!.antes && encodeTrip(u).length < 1500)
    }
    // mexida à mão: só os tempos e o "por fora"; dias, ordem e escolhas ficam
    let m = old('2027-05-10')
    m = e.patchStop(e.patchStop(e.moveStop(m, 'o00', 1, 0, true), 'o11', { min: 70 }), 'o10', { at: '10:00' })
    m = e.mark(e.addStop(m, 'tibidabo', 2), 'o15', 'feito')
    const u = e.upgrade(m), strip = (t: Trip) => J(t.days.map(d => ({ ...d, stops: d.stops.map(({ rmin: _r, fora: _f, ...s }) => s) })))
    check('R3.4: editada à mão, dias, ordem, horas e bloqueios ficam', strip(u) === strip(m) && J(u.done) === J(m.done), strip(u))
    const st = (k: string) => stopsOf(u).find(s => s.k === k)!
    check('R3.4: quem escolheu a duração ou já visitou não passa a ver só por fora', !st('o11').fora && st('o11').min === 70 && !st('o15').fora, [st('o11'), st('o15')])
    check('R3.4: o que a pessoa acrescentou não ganha tempo do roteiro', !stopsOf(u).find(s => s.p === 'tibidabo')!.rmin)
    check('R3.4: atualizar duas vezes não faz nada', e.upgrade(u) === u)
    check('R3.4: versão anterior estragada não impede de abrir', !!clean({ ...JSON.parse(J(u)), antes: { v: 7 } }) && !clean({ ...JSON.parse(J(u)), antes: { v: 7 } })!.antes)
  })
  group('R3.6 museus', () => {
    check('R3.6: 22 museus novos; MNAC e Barça já são lugares', e.museumPlaces.length === 22 && e.isPlace('museu-picasso') && !e.isPlace('museu-mnac'), e.museumPlaces.length)
    check('R3.6: todos com duração publicada', e.museumPlaces.every(p => p.vis && 'min' in p.vis && p.vis.min >= 30 && p.vis.max <= 180 && p.vis.min <= p.vis.max))
    // cada hora das regras tem de estar escrita no texto do museu
    const src = JSON.parse(readFileSync(new URL('../data/museums.json', import.meta.url), 'utf8')).museums as { id: string; hours: { text: string } }[]
    for (const p of e.museumPlaces) for (const x of [...(p.ab.regras ?? []), ...(p.ab.excecoes ?? [])] as any[]) for (const h of [x.abre, x.fecha, x.ultimaEntrada]) if (h) check('R3.6: hora escrita na ficha do museu', src.find(q => q.id === p.museu)!.hours.text.includes(`${+h.slice(0, 2)}h${h.slice(3) === '00' ? '' : h.slice(3)}`), `${p.id} ${h}`)
    const open = (p: string, date: string) => visits(e.plan(manual([[p]], { date, mode: 'tp' })).days[0])[0].open.text
    check('R3.6: horários por dia', /10:00–14:00/.test(open('museu-picasso', '2026-12-31')) && /^Fechado/.test(open('museu-picasso', '2027-05-10')) && /09:00–21:00/.test(open('museu-picasso', '2027-05-13')) && /^Fechado/.test(open('museu-macba', '2027-05-11')) && /^Fechado/.test(open('museu-xocolata', '2027-03-29')) && /^Fechado/.test(open('museu-canframis', '2027-10-12')), [open('museu-picasso', '2026-12-31'), open('museu-canframis', '2027-10-12')])
    const tap = e.plan(manual([['museu-tapies']], { date: '2027-05-11', mode: 'tp' })).days[0]
    check('R3.6: em obras entra com horário a confirmar', tap.warns.some(w => w.kind === 'horario-desconhecido' && /horário a confirmar/.test(w.text) && /obras/.test(w.text)), tap.warns)
    const mix = manual([['museu-cosmocaixa', 'gracia'], ['montserrat', 'museu-picasso', 'el-born']], { date: '2027-05-12', mode: 'tp' }), p = e.plan(mix)
    invariants('museus', mix, p); invariants('museus de carro', { ...mix, mode: 'carro' }, e.plan({ ...mix, mode: 'carro' }))
    check('R3.6: há caminho até o museu', legs(p.days[0]).length > 1 && legs(p.days[0]).every(l => l.min > 0 && l.state === 'estimado'), legs(p.days[0]))
    check('R3.6: o bairro não volta a oferecer o museu que já está na viagem', !visits(p.days[1]).find(v => v.place.id === 'el-born')!.options!.some(o => o.nome === 'Museu Picasso'))
    check('R3.6: o link leva museus', J(decodeTrip(encodeTrip(mix))!.days.map(d => d.stops.map(s => s.p))) === J(mix.days.map(d => d.stops.map(s => s.p))))
  })
}

// ───── tempos ─────
group('tempos', () => {
  const t = e.createTrip({ date: '2027-03-06', days: 7, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', places: e.places.slice(0, 30).map(p => p.id) })
  const bench = (n: number, fn: () => void) => { fn(); const a = performance.now(); for (let i = 0; i < n; i++) fn(); return (performance.now() - a) / n }
  const p = bench(200, () => { e.plan(t) }), o = bench(5, () => { e.organise(t) }), o1 = bench(20, () => { e.organise(t, 0) })
  console.log(`tempo plan() 7 dias, ${stopsOf(t).length} paradas: ${p.toFixed(2)} ms · organise(): ${o.toFixed(1)} ms · organise(t,0): ${o1.toFixed(1)} ms (${t.days[0].stops.length} paradas)`)
  check('tempo: plan() 7 dias < 20 ms', p < 20, p)
})


// ───────── ordem escolhida, três preferências, "Manter minha ordem", partida e chegada, compatibilidade ─────────
group('ordem', () => {
  const EX = ['passeig-de-gracia', 'la-pedrera', 'sagrada-familia', 'palau-de-la-musica']
  const ids = (t: Trip, i = 0) => t.days[i].stops.map(s => s.p)
  const REALK = ['fechado', 'fecha-cedo', 'hora-marcada', 'ultima-volta', 'dia-longo']
  const real = (t: Trip, i = 0) => e.plan(t).days[i].warns.filter(w => w.level === 'atencao' && REALK.includes(w.kind))
  const legs = (t: Trip) => e.plan(t).days[0].rows.reduce((n, r) => n + (r.type === 'leg' ? r.min : 0), 0)
  const store = (t: Trip) => clean(JSON.parse(JSON.stringify(t)))!
  // dia de inverno (terça, 12/1/2027), de transporte público, saindo de casa
  const mk = (pace: Pace, extra: Partial<NewTrip> = {}) => e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace, start: '09:00', places: EX, ...extra })

  // ── reprodução obrigatória: 2 horas de saída × 3 ritmos, no padrão ("Respeitar minha ordem") ──
  // o que se espera de cada cenário foi apurado rodando o motor com os horários do projeto; o teste fixa esse resultado
  const expected: Record<string, 'viavel' | 'fechado' | 'fecha-cedo' | 'fora'> = { '09:00 rapido': 'viavel', '09:00 equilibrado': 'fechado', '09:00 tranquilo': 'fechado', '10:00 rapido': 'fecha-cedo', '10:00 equilibrado': 'fechado', '10:00 tranquilo': 'fechado' }
  console.log('reprodução (terça 12/1/2027, transporte público; ordem: Passeig de Gràcia, La Pedrera, Sagrada Família, Palau):')
  for (const start of ['09:00', '10:00']) for (const pace of PACES) {
    const t = mk(pace, { start }), d = e.plan(t).days[0], vs = visits(d), tag = `${start} ${pace}`, bad = real(t), out = t.out.map(o => o.p)
    const got = out.length ? 'fora' : bad.some(w => w.kind === 'fechado') ? 'fechado' : bad.some(w => w.kind === 'fecha-cedo') ? 'fecha-cedo' : bad.length ? 'outro' : 'viavel'
    console.log(`  ${tag}: ${vs.map(v => `${v.place.id.slice(0, 8)} ${v.start}–${v.end}`).join(' · ')} | deslocamentos ${legs(t)} min | fim ${d.end} | ${got}${bad.length ? ': ' + bad.map(w => w.text).join(' ') : ''}${out.length ? ` (ficou de fora: ${out}; ${t.out[0].why})` : ''}`)
    check('reprodução: a ordem escolhida nunca é trocada no padrão', J(ids(t)) === J(EX.filter(p => !out.includes(p))), `${tag} ${ids(t)}`)
    check('reprodução: sem troca não há explicação de troca', e.orderNote(t, 0) === undefined, tag)
    check(`reprodução ${tag}: resultado apurado`, got === expected[tag], got)
    check('reprodução: os avisos de horário não são escondidos', got === 'viavel' || got === 'fora' || bad.some(w => /Palau/.test(w.text) && /15:30/.test(w.text)), `${tag} ${J(bad)}`)
    // modo "só por conflito real": em todos os cenários acaba sem conflito, ou diz que não coube
    const c = mk(pace, { start, ordem: 'conflito' })
    check('reprodução, modo conflito: não sobra conflito real', real(c).length === 0, `${tag} ${J(real(c))}`)
    check('reprodução, modo conflito: só muda quando a ordem escolhida tem conflito', got !== 'viavel' || J(ids(c)) === J(EX), `${tag} ${ids(c)}`)
    check('reprodução, modo conflito: toda mudança vem explicada', J(ids(c)) === J(EX.filter(p => c.days[0].stops.some(s => s.p === p))) || /^Pus .* porque, na sua ordem, /.test(e.orderNote(c, 0) ?? ''), `${tag} ${e.orderNote(c, 0)}`)
  }

  // ── 1. Respeitar minha ordem (padrão) ──
  const fast = mk('rapido'), mid = mk('equilibrado')
  check('padrão: é "Respeitar minha ordem"', e.orderMode(fast) === 'minha' && fast.ordem === undefined)
  check('padrão: exemplo viável fica na ordem escolhida, sem conflito', J(ids(fast)) === J(EX) && real(fast).length === 0 && fast.out.length === 0)
  const palau = visits(e.plan(fast).days[0]).find(v => v.place.id === 'palau-de-la-musica')!
  check('padrão: no ritmo rápido o Palau acaba antes das 15h30', mm(palau.end) <= 930, palau.end)
  check('padrão: exemplo com conflito fica na ordem escolhida, com o aviso no Palau', J(ids(mid)) === J(EX) && mid.out.length === 0 && real(mid).some(w => w.kind === 'fechado' && /Palau/.test(w.text)), [ids(mid), real(mid)])
  check('padrão: "Reorganizar tudo" não troca a ordem do dia', J(ids(e.organise(mid))) === J(EX) && J(ids(e.organise(fast))) === J(EX), ids(e.organise(mid)))
  // o caso que deu origem ao pedido: três paradas viáveis não mudam (o código antigo punha o Palau primeiro)
  const three = e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', start: '09:00', places: ['passeig-de-gracia', 'sagrada-familia', 'palau-de-la-musica'] })
  check('padrão: três paradas viáveis ficam na ordem escolhida', J(ids(three)) === J(['passeig-de-gracia', 'sagrada-familia', 'palau-de-la-musica']) && real(three).length === 0, [ids(three), real(three)])
  // ziguezague pela cidade, sem conflito: minutos de deslocamento não são motivo
  const ZIG = ['barceloneta', 'park-guell', 'barri-gotic', 'gracia'], zig = (ordem?: NewTrip['ordem']) => e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'rapido', start: '09:00', places: ZIG, ordem })
  for (const m of [undefined, 'minha', 'conflito'] as const) check(`ziguezague sem conflito fica como a pessoa pôs (${m ?? 'padrão'})`, J(ids(zig(m))) === J(ZIG) && e.orderNote(zig(m), 0) === undefined, ids(zig(m)))
  // parada nova entra no fim
  const plus = e.addStop(e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'rapido', start: '09:00', places: ['sagrada-familia', 'passeig-de-gracia'] }), 'la-pedrera', 0)
  check('padrão: parada nova entra no fim do dia', J(ids(plus)) === J(['sagrada-familia', 'passeig-de-gracia', 'la-pedrera']), ids(plus))

  // ── 2. Otimizar o percurso, mantendo os horários: cada trecho vai pelo meio mais rápido; a sequência só muda por um ganho de ROUTE_GAIN minutos ou mais ──
  const PAIR = ['gracia', 'bunkers-del-carmel'], pair = (ordem?: NewTrip['ordem']) => e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'rapido', start: '09:00', places: PAIR, ordem })
  check('percurso: sem ganho, não altera a sequência das paradas', J(ids(pair('rota'))) === J(PAIR) && J(ids(mk('equilibrado', { ordem: 'rota' }))) === J(EX))
  check('percurso: reduz os deslocamentos', legs(pair('rota')) < legs(pair()), [legs(pair('rota')), legs(pair())])
  check('percurso: nunca aumenta os deslocamentos', legs(zig('rota')) <= legs(zig()) && legs(mk('rapido', { ordem: 'rota' })) <= legs(fast), [legs(zig('rota')), legs(zig())])
  check('percurso: mantém as durações das visitas', J(visits(e.plan(pair('rota')).days[0]).map(v => v.min)) === J(visits(e.plan(pair()).days[0]).map(v => v.min)))
  check('percurso: mostra os conflitos de horário, sem trocar a ordem', real(mk('equilibrado', { ordem: 'rota' })).some(w => /Palau/.test(w.text)))
  check('percurso: quem prefere caminhar continua a pé', e.plan(e.patchTrip(pair('rota'), { walk: true })).days[0].rows.every(r => r.type !== 'leg' || r.how === 'a-pe'))

  // ── 3. Reorganizar somente se houver conflito real: a menor mudança, com o motivo ──
  const conf = mk('equilibrado', { ordem: 'conflito' }), noteConf = e.orderNote(conf, 0) ?? ''
  check('conflito: muda só o necessário', J(ids(conf)) === J(['passeig-de-gracia', 'la-pedrera', 'palau-de-la-musica', 'sagrada-familia']), ids(conf))
  check('conflito: depois da mudança não sobra conflito real', real(conf).length === 0, real(conf))
  check('conflito: sem conflito não muda nada', J(ids(mk('rapido', { ordem: 'conflito' }))) === J(EX) && e.orderNote(mk('rapido', { ordem: 'conflito' }), 0) === undefined)
  check('explicação: diz o que passou para antes de quê', noteConf.includes('Pus o Palau de la Música Catalana antes da Sagrada Família'), noteConf)
  check('explicação: diz o motivo, com a hora de fechar', /porque, na sua ordem, .*15:30/.test(noteConf), noteConf)
  check('explicação: nunca é genérica', !/reorganizad/i.test(noteConf) && noteConf.endsWith('.'), noteConf)
  check('explicação: sobrevive ao armazenamento', e.orderNote(store(conf), 0) === noteConf)
  check('explicação: some quando a pessoa mexe na ordem à mão', e.orderNote(e.moveStop(conf, conf.days[0].stops[0].k, 0, 1, true), 0) === undefined && e.orderNote(e.removeStop(conf, conf.days[0].stops[0].k), 0) === undefined)
  const slow = mk('tranquilo', { ordem: 'conflito' }), noteSlow = e.orderNote(slow, 0) ?? ''
  check('conflito: ritmo tranquilo resolve e explica', real(slow).length === 0 && slow.out.length === 0 && /^Pus o Palau de la Música Catalana antes d/.test(noteSlow) && /15:30/.test(noteSlow), [ids(slow), noteSlow])
  // duas mudanças no mesmo dia: uma frase para cada
  const two = e.createTrip({ date: '2027-01-12', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', start: '12:30', places: ['passeig-de-gracia', 'barceloneta', 'palau-de-la-musica', 'sagrada-familia'], ordem: 'minha' })
  const twoFixed = e.organise(two, 0), noteTwo = e.orderNote(twoFixed, 0) ?? ''
  check('explicação: cada parada mudada tem a sua frase', twoFixed === two || (noteTwo.match(/Pus /g) ?? []).length === ids(twoFixed).filter((p, n) => { const b = ids(two).indexOf(p); return ids(twoFixed).slice(n + 1).some(x => ids(two).indexOf(x) < b) && real(two).some(w => two.days[0].stops.find(s => s.k === w.stop)?.p === p) }).length, [ids(two), ids(twoFixed), noteTwo])
  // hora marcada: conflito real com um ingresso
  const booked = e.patchStop(mk('rapido', { ordem: 'conflito' }), fast.days[0].stops[2].k, { at: '09:30' })
  const bookedT = e.patchStop(e.setOrder(fast, 'conflito'), e.setOrder(fast, 'conflito').days[0].stops[2].k, { at: '09:30' }), fixedDay = e.organise(bookedT, 0)
  check('hora marcada: a ordem escolhida perde a hora', real(bookedT).some(w => w.kind === 'hora-marcada') && booked !== undefined, real(bookedT))
  check('hora marcada: mudar a ordem do dia resolve e explica', !real(fixedDay).some(w => w.kind === 'hora-marcada') && ids(fixedDay)[0] === 'sagrada-familia' && /hora marcada/.test(e.orderNote(fixedDay, 0) ?? ''), [ids(fixedDay), e.orderNote(fixedDay, 0)])

  // ── "Manter minha ordem" ──
  const kept = e.keepOrder(conf)
  check('manter: volta a ordem original', J(ids(kept)) === J(EX), ids(kept))
  check('manter: mostra o conflito de horário no Palau', real(kept).some(w => w.kind === 'fechado' && /Palau/.test(w.text) && /15:30/.test(w.text)), real(kept))
  check('manter: nada sai do dia, e durações e horas marcadas ficam', kept.out.length === 0 && J(kept.days[0].stops.map(s => [s.p, s.min, s.at]).sort()) === J(conf.days[0].stops.map(s => [s.p, s.min, s.at]).sort()))
  check('manter: a agenda é recalculada', J(visits(e.plan(kept).days[0]).map(v => v.place.id)) === J(EX) && visits(e.plan(kept).days[0]).every((v, n, l) => !n || mm(v.start) >= mm(l[n - 1].end)))
  check('manter: a explicação some e o dia fica fora das mudanças automáticas', e.orderNote(kept, 0) === undefined && kept.days[0].fixa === true && J(ids(e.organise(kept))) === J(EX))
  check('manter: sobrevive ao armazenamento e ao link', store(kept).days[0].fixa === true && J(ids(store(kept))) === J(EX) && decodeTrip(encodeTrip(kept))?.days[0].fixa === true && J(ids(decodeTrip(encodeTrip(kept))!)) === J(EX))
  check('manter: sem mudança registada não faz nada', e.keepOrder(fast) === fast)
  const freed = e.freeOrder(kept)
  check('manter: "deixar o planejador ajustar" volta a resolver o conflito', real(freed).length === 0 && !freed.days[0].fixa && !!e.orderNote(freed, 0), ids(freed))
  // no padrão, o botão "Mudar a ordem do dia" resolve o conflito, explica, e "Manter minha ordem" desfaz
  const asked = e.organise(mid, 0)
  check('padrão: pedir outra ordem para o dia resolve, explica e pode ser desfeito', real(asked).length === 0 && /^Pus o Palau/.test(e.orderNote(asked, 0) ?? '') && J(ids(e.keepOrder(asked))) === J(EX), [ids(asked), e.orderNote(asked, 0)])

  // ── trocar de preferência e persistência ──
  const toConf = e.setOrder(mid, 'conflito')
  check('trocar para "conflito" resolve o conflito, com explicação', J(ids(toConf)) === J(ids(conf)) && toConf.ordem === 'conflito' && !!e.orderNote(toConf, 0), ids(toConf))
  for (const m of ['minha', 'rota'] as const) check(`trocar de "conflito" para "${m}" repõe a ordem original`, J(ids(e.setOrder(toConf, m))) === J(EX) && e.orderNote(e.setOrder(toConf, m), 0) === undefined && e.orderMode(e.setOrder(toConf, m)) === m)
  for (const m of ['minha', 'rota', 'conflito'] as const) {
    const t = e.setOrder(fast, m)
    check(`preferência ${m}: sobrevive ao armazenamento e ao link`, store(t).ordem === m && decodeTrip(encodeTrip(t))?.ordem === m && e.orderMode(decodeTrip(encodeTrip(t))!) === m)
  }
  check('link sem preferência abre no padrão', decodeTrip(encodeTrip(fast))?.ordem === undefined && J(ids(decodeTrip(encodeTrip(fast))!)) === J(EX))
  const changes = e.dayChanges(mid, toConf)
  check('o que mudou: a troca de ordem vem com o motivo', changes.order.length === 1 && changes.order[0].day === 0 && /^Pus o Palau/.test(changes.order[0].txt), changes)

  // ── partida e chegada do dia ──
  const ends = e.patchDay(fast, 0, { de: 'sagrada-familia', ate: 'barri-gotic' }), pd = e.plan(ends).days[0], rows = pd.rows.filter((r): r is Extract<Row, { type: 'leg' }> => r.type === 'leg')
  const homeRows = e.plan(fast).days[0].rows.filter((r): r is Extract<Row, { type: 'leg' }> => r.type === 'leg')
  check('base predefinida: o primeiro e o último trecho contam de casa', homeRows[0].min > 0 && homeRows.at(-1)!.min > 0 && /casa/i.test(homeRows[0].from) && /casa/i.test(homeRows.at(-1)!.to), [homeRows[0], homeRows.at(-1)])
  check('partida: o dia sai do ponto escolhido, com o tempo do primeiro trecho', pd.de?.id === 'sagrada-familia' && rows[0].from === 'Sagrada Família' && rows[0].min > 0, [pd.de, rows[0]])
  check('chegada: o dia acaba no ponto escolhido, com o tempo do último trecho', pd.ate?.id === 'barri-gotic' && rows.at(-1)!.to === 'Bairro Gótico (Barri Gòtic)' && rows.at(-1)!.min > 0, [pd.ate, rows.at(-1)])
  check('partida e chegada entram no cálculo do percurso', legs(ends) !== legs(fast), [legs(ends), legs(fast)])
  check('partida e chegada: não trocam a ordem nem a base de dormida', J(ids(ends)) === J(EX) && pd.from.id === 'barcelona' && pd.to.id === 'barcelona')
  check('partida e chegada sobrevivem ao armazenamento', store(ends).days[0].de === 'sagrada-familia' && store(ends).days[0].ate === 'barri-gotic')
  const viaLink = decodeTrip(encodeTrip(ends))
  check('partida e chegada sobrevivem ao link', viaLink?.days[0].de === 'sagrada-familia' && viaLink?.days[0].ate === 'barri-gotic' && J(ids(viaLink)) === J(EX))
  check('o link leva só ids de lugares do guia, nunca um endereço', /^[a-z0-9-]+$/.test(ends.days[0].de!) && !/carrer|calle|rua |\d{5}/i.test(new TextDecoder().decode(Uint8Array.from(atob(encodeTrip(ends).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))))
  const cleared = e.patchDay(ends, 0, { de: undefined, ate: undefined })
  check('partida e chegada: dá para voltar à casa', cleared.days[0].de === undefined && cleared.days[0].ate === undefined && e.plan(cleared).days[0].de === undefined && legs(cleared) === legs(fast))
  // desde o pedido "partida e chegada fora de casa", qualquer lugar do guia serve; o que o guia não conhece continua de fora
  check('partida: lugar inexistente ou texto livre não é aceito', e.patchDay(fast, 0, { ate: 'nao-existe' }).days[0].ate === undefined && e.patchDay(fast, 0, { de: 'Carrer de Exemplo 1' }).days[0].de === undefined)
  check('partida: lugar do guia fora de Barcelona é aceito', e.patchDay(fast, 0, { de: 'montserrat' }).days[0].de === 'montserrat')
  check('partida: valor inválido vindo de fora é ignorado', (c => c.days[0].de === undefined && c.days[0].ate === undefined)(clean({ ...JSON.parse(JSON.stringify(fast)), days: [{ ...fast.days[0], de: 'nao-existe', ate: 42 }] })!))
  check('mapa de casa: a ponta de casa nunca leva coordenadas', !/origin=/.test(e.mapsUrl('base:barcelona', 'sagrada-familia', 'a-pe')))

  // ── compatibilidade histórica: links e viagem salva gerados com o código de antes destas mudanças (etiqueta producao-2026-12-27-antes-planejador) ──
  const old = JSON.parse(readFileSync(new URL('./fixtures-antigos.json', import.meta.url), 'utf8')) as { routeId: string; links: { code: string; days: string[][]; out: string[]; name: string }[]; json1: { code: string; days: string[][] }; saved: Trip }
  check('compatibilidade: há três links antigos de formato 2 e um de formato 1', old.links.length === 3 && !!old.json1.code)
  old.links.forEach((l, n) => {
    const t = decodeTrip(l.code)
    check(`link antigo ${n + 1}: abre`, !!t, l.name)
    if (!t) return
    check(`link antigo ${n + 1}: mesmos dias e mesma ordem`, J(t.days.map(d => d.stops.map(s => s.p))) === J(l.days) && J(t.out.map(o => o.p)) === J(l.out) && t.name === l.name, t.days.map(d => d.stops.map(s => s.p)))
    check(`link antigo ${n + 1}: sem preferência guardada, sem ordem fixa, sem partida ou chegada`, t.ordem === undefined && t.days.every(d => !d.fixa && !d.de && !d.ate) && !t.minha)
    check(`link antigo ${n + 1}: o plano calcula-se`, e.plan(t).days.length === l.days.length && e.plan(t).days.every(d => HHMM.test(d.start) && HHMM.test(d.end)))
    check(`link antigo ${n + 1}: abrir e compartilhar de novo dá a mesma viagem`, J(decodeTrip(encodeTrip(t))!.days.map(d => d.stops.map(s => s.p))) === J(l.days))
    if (!t.src) check(`link antigo ${n + 1}: "Reorganizar tudo" não troca a ordem dentro dos dias`, e.organise(t).days.every(d => { const was = t.days.flatMap(x => x.stops.map(s => s.k)), now = d.stops.map(s => was.indexOf(s.k)); return now.every((x, a) => !a || x > now[a - 1]) }), e.organise(t).days.map(d => d.stops.map(s => s.p)))
  })
  const oldRoute = decodeTrip(old.links[2].code)!
  check('roteiro pronto em link antigo: continua ligado ao roteiro e no modo que só cede a conflito', oldRoute.src === old.routeId && e.orderMode(oldRoute) === 'conflito')
  const f1 = decodeTrip(old.json1.code)
  check('formato antigo de compartilhamento (JSON): abre com a mesma ordem', !!f1 && J(f1.days.map(d => d.stops.map(s => s.p))) === J(old.json1.days), f1?.days)
  const savedOld = clean(JSON.parse(JSON.stringify(old.saved)))!
  check('viagem salva antes das mudanças: abre igual', !!savedOld && J(savedOld.days) === J(old.saved.days) && savedOld.id === old.saved.id && savedOld.start === old.saved.start && savedOld.pace === old.saved.pace, savedOld?.days)
  check('viagem salva antes das mudanças: cai no padrão e a ordem guardada não é mexida', e.orderMode(savedOld) === 'minha' && J(ids(e.organise(savedOld))) === J(ids(savedOld)) && e.plan(savedOld).days[0].rows.length > 0)
  // editar e salvar de novo uma viagem antiga: nada se perde
  const edited = store(e.patchStop(e.patchTrip(savedOld, { start: '10:00' }), savedOld.days[0].stops[0].k, { min: 45 }))
  check('viagem salva antes das mudanças: editar e salvar de novo não perde nada', edited.id === old.saved.id && J(ids(edited)) === J(old.saved.days[0].stops.map(x => x.p)) && edited.start === '10:00' && edited.days[0].stops[0].min === 45 && J(edited.days[0].stops.map(x => x.k)) === J(old.saved.days[0].stops.map(x => x.k)) && edited.out.length === old.saved.out.length, edited)
  check('viagem salva antes das mudanças: depois de editada, compartilha e reabre igual', J(ids(decodeTrip(encodeTrip(edited))!)) === J(ids(edited)))
  // roteiros prontos do guia: a ordem publicada é preservada em todos, em todos os ritmos
  for (const r of e.startRoutes) for (const pace of PACES) {
    const date = r.janela && /^\d{4}/.test(r.janela.de) ? r.janela.de : '2027-05-04'
    let t: Trip
    try { t = e.fromRoute(r.id, { date, pace }) } catch { continue }
    const pub = r.dias.map(d => d.paradas.map(x => x.p))
    // a ordem publicada só cede a um conflito real de horário na data escolhida, e então o dia traz a explicação
    t.days.forEach((d, i) => check('roteiro pronto: nasce com a ordem publicada, salvo conflito real explicado', J(d.stops.map(x => x.p)) === J(pub[i].filter(p => d.stops.some(x => x.p === p))) || /porque, na ordem do roteiro, /.test(e.orderNote(t, i) ?? ''), `${r.id} ${pace} dia ${i + 1}: ${J(d.stops.map(x => x.p))} · ${e.orderNote(t, i)}`))
    check('roteiro pronto: sem preferência guardada, só cede a conflito real', t.ordem === undefined && e.orderMode(t) === 'conflito', r.id)
    const o = e.organise(t)
    check('roteiro pronto: reorganizar só muda a ordem com explicação', o.days.every((d, i) => J(d.stops.map(s => s.p)) === J(t.days[i].stops.map(s => s.p)) || J(d.stops.map(s => s.k).sort()) !== J(t.days[i].stops.map(s => s.k).sort()) || !!e.orderNote(o, i)), `${r.id} ${pace} ${date}`)
  }
})

console.log(`dias de plano que passaram da meia-noite: ${midnight}`)
for (const [k, v] of notes) console.log(`NOTA (${v.n}x) ${k}\n    ex.: ${v.first.slice(0, 700)}`)
for (const [k, v] of fails) console.log(`FALHA (${v.n}x) ${k}\n    ex.: ${v.first.slice(0, 900)}`)
console.log(`verificações: ${total} · falhas: ${failed}`)
if (failed) process.exit(1)
