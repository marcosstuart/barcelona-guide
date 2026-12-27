/** O que "O que fazer hoje" mostra em cada dia e hora. Executar: node src/today.test.ts */
import { fromRoute, museumPlaces, places } from './planner/engine.ts'
import { blocksFor, dayNotes, dayTitle, freeOn, isFirstSunday, momentOf, plannerId, statusOf, tripToday, type Blocks, type Item, type Moment } from './today.ts'

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail: unknown = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name}`, detail) } }
const eq = (name: string, got: unknown, want: unknown) => check(name, got === want, `${got} em vez de ${want}`)

// Barcelona e os museus, como em near.ts; a distância é a posição na lista.
const items: Item[] = [...places.filter(p => p.bcn).map(p => p.id), ...museumPlaces.filter(p => p.museu !== 'tapies').map(p => `museu/${p.museu}`)].map((key, m) => ({ key, m }))
const ids = items.map(i => plannerId(i.key))
const on = (date: string, time: string): Moment => ({ date, min: +time.slice(0, 2) * 60 + +time.slice(3) })
const text = (id: string, date: string, time: string) => statusOf(id, on(date, time)).text
const kind = (id: string, date: string, time: string) => statusOf(id, on(date, time)).kind
const day = (date: string, time: string) => blocksFor(items, on(date, time))
const has = (list: Blocks<Item>['open'], key: string) => list.some(e => e.item.key === key)

// ───── relógio ─────
const utc = (s: string) => { const m = momentOf(new Date(s)); return `${m.date} ${m.min}` }
eq('Madri no inverno', utc('2026-12-27T23:30:00Z'), '2026-12-28 30'); eq('Madri no verão', utc('2027-07-01T22:05:00Z'), '2027-07-02 5'); eq('meia-noite é a hora 0', utc('2026-12-31T23:00:00Z'), '2027-01-01 0')
eq('data por extenso', dayTitle('2026-12-27'), 'Domingo, 27 de dezembro'); eq('segunda por extenso', dayTitle('2026-12-28'), 'Segunda-feira, 28 de dezembro')
check('primeiro domingo', isFirstSunday('2027-01-03') && !isFirstSunday('2027-01-10') && !isFirstSunday('2027-01-04') && isFirstSunday('2027-02-07'))

// ───── todos os dias: cada lugar num só bloco de horário, por ordem ─────
for (let n = 0; n < 400; n += 3) for (const time of ['00:10', '08:00', '12:30', '16:45', '23:30']) {
  const date = new Date(Date.UTC(2026, 11, 20 + n, 12)).toISOString().slice(0, 10), b = day(date, time)
  const all = [...b.open, ...b.outdoors, ...b.closed, ...b.over, ...b.check]
  if (all.length !== items.length || new Set(all.map(e => e.item.key)).size !== items.length) check('cada lugar num só bloco', false, `${date} ${time}`)
  if (all.some(e => !e.status.text || /undefined|NaN|null|\d:\d\d/.test(e.status.text))) check('texto limpo', false, `${date} ${time} ${all.find(e => /undefined|NaN|null|\d:\d\d/.test(e.status.text))?.status.text}`)
  if (b.free.some(e => !b.open.includes(e))) check('grátis só entre os que abrem', false, `${date} ${time}`)
  if (b.open.some((e, i) => i && b.open[i - 1].status.kind === e.status.kind && b.open[i - 1].item.m > e.item.m)) check('do mais perto ao mais longe', false, `${date} ${time}`)
}

// ───── segunda-feira ─────
const mon = day('2026-12-28', '11:30')
for (const id of ['picasso', 'miro', 'born', 'musica']) check(`segunda: ${id} fechado`, has(mon.closed, `museu/${id}`) && !has(mon.open, `museu/${id}`))
eq('segunda: motivo', text('museu-picasso', '2026-12-28', '11:30'), 'fecha às segundas'); eq('terça: MACBA', text('museu-macba', '2027-02-02', '11:30'), 'fecha às terças')
check('segunda: o que abre continua', has(mon.open, 'sagrada-familia') && has(mon.open, 'museu/macba') && has(mon.open, 'museu/maritim'))
check('segunda: ruas à parte', has(mon.outdoors, 'gracia') && !has(mon.open, 'gracia') && !has(mon.free, 'gracia'))

// ───── primeiro domingo ─────
const first = day('2027-01-03', '11:30'), other = day('2027-01-10', '11:30')
for (const id of ['picasso', 'macba', 'muhba']) check(`1.º domingo: ${id} grátis`, has(first.free, `museu/${id}`))
check('1.º domingo: o MNAC também', has(first.free, 'placa-espanya-mnac'))
check('1.º domingo: Miró paga', has(first.open, 'museu/miro') && !has(first.free, 'museu/miro'))
check('1.º domingo: avisa', dayNotes('2027-01-03', ids).some(n => /Primeiro domingo/.test(n)))
check('2.º domingo: Picasso paga e não há aviso', !has(other.free, 'museu/picasso') && !dayNotes('2027-01-10', ids).length)
eq('domingo de manhã: grátis à tarde', freeOn('museu-maritim', on('2027-01-10', '11:30'))?.text, 'grátis a partir das 15h')
eq('domingo de manhã: ainda se paga', freeOn('museu-maritim', on('2027-01-10', '11:30'))?.now, false); eq('domingo à tarde: já é grátis', freeOn('museu-maritim', on('2027-01-10', '15:00'))?.now, true)
check('sábado: não é grátis', !freeOn('museu-maritim', on('2027-01-09', '16:00')))
check('domingo que fecha às 14h não tem tarde grátis', !freeOn('museu-muhba', on('2027-12-26', '11:00')))
check('fechado ou já fechou não é grátis', !freeOn('museu-born', on('2026-12-28', '11:00')) && !freeOn('museu-macba', on('2027-01-03', '15:30')))

// ───── 25/12 e 1/1 ─────
const xmas = day('2026-12-25', '11:00'), year = day('2027-01-01', '11:00')
eq('Natal: só a Sagrada Família', xmas.open.map(e => e.item.key).join(), 'sagrada-familia'); eq('Natal: horário especial', text('sagrada-familia', '2026-12-25', '11:00'), 'aberto até 14h (horário especial de hoje)')
check('Natal: museus fechados', has(xmas.closed, 'museu/picasso') && has(xmas.closed, 'placa-espanya-mnac') && !xmas.free.length)
check('Natal: sem horário de feriado, não se afirma', has(xmas.check, 'casa-batllo') && has(xmas.check, 'parc-de-la-ciutadella'))
check('Natal: o bairro não promete a Boqueria', !/\dh/.test(text('la-rambla-boqueria', '2026-12-25', '11:00')))
check('Natal: aviso', /^Feriado: Natal\./.test(dayNotes('2026-12-25', ids)[0]))
check('Ano-Novo', has(year.closed, 'museu/caixaforum') && has(year.closed, 'camp-nou') && has(year.open, 'sagrada-familia') && /^Feriado: Ano-Novo\./.test(dayNotes('2027-01-01', ids)[0]))
check('véspera de Natal: horários especiais', dayNotes('2026-12-24', ids).some(n => /horário especial/.test(n)))
check('dia comum: nada a dizer', !dayNotes('2027-02-10', ids).length)

// ───── antes de abrir, perto de fechar, depois de fechar ─────
const early = day('2026-12-29', '06:30'), late = day('2026-12-29', '23:00')
check('antes de abrir: nada aberto, tudo por abrir', early.open.length > 20 && early.open.every(e => e.status.kind === 'abre') && !early.over.length)
eq('abre às', text('museu-picasso', '2026-12-29', '06:30'), 'abre às 10h e fecha às 19h')
check('depois de fechar: sobram as ruas', !late.open.length && !late.free.length && late.outdoors.length === 9 && late.over.length > 20)
eq('já fechou', text('museu-picasso', '2026-12-29', '23:00'), 'já fechou, às 19h'); eq('aberto até', text('museu-picasso', '2026-12-29', '12:00'), 'aberto até 19h'); eq('falta pouco', text('museu-picasso', '2026-12-29', '18:20'), 'fecha em 40 min')
eq('quase a fechar já não se sugere', kind('museu-picasso', '2026-12-29', '18:45'), 'fechou')
eq('última entrada passou', text('camp-nou', '2026-12-29', '17:30'), 'a última entrada foi às 17h15')
eq('pausa do almoço', text('museu-egipci', '2026-12-29', '15:00'), 'reabre às 16h e fecha às 19h30')
eq('anoitecer é aproximado', text('parc-de-la-ciutadella', '2026-12-29', '12:00'), 'aberto até o anoitecer, por volta das 17h20')
eq('horário de outra época', kind('la-pedrera', '2027-06-01', '12:00'), 'confira')

// ───── viagem de hoje ─────
const trip = fromRoute('barcelona-em-tres-dias', { date: '2026-12-26' }), today = tripToday([trip], on('2026-12-27', '09:30'))!
check('viagem: segundo dia', today.id === trip.id && today.day === 1 && today.days === 3)
eq('viagem: as paradas do dia, na ordem', today.stops.map(s => s.k).join(), trip.days[1].stops.map(s => s.k).join())
check('viagem: hora e ficha', today.stops.every(s => /^\d+h(\d\d)?$/.test(s.start) && s.url.startsWith('/')), JSON.stringify(today.stops))
check('viagem: fora das datas', !tripToday([trip], on('2026-12-29', '09:30')) && !tripToday([trip], on('2026-12-25', '23:59')) && !tripToday([], on('2026-12-27', '09:30')))

console.log(`${total - failed}/${total} verificações passaram`)
if (failed) process.exit(1)
