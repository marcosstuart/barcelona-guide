import { addDays, byType, eventsOn, happensOn, weekendOf, whenText, type AgendaEvent } from './agenda.ts'

let n = 0, bad = 0
const eq = (got: unknown, want: unknown, what: string) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.error(`✗ ${what}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`) } }
const ev = (id: string, from: string, to: string, more: Partial<AgendaEvent> = {}): AgendaEvent => ({ id, title: id, type: 'festas', from, to, place: 'x', text: 'x', url: 'https://x', source: 'x', ...more })

const a = ev('a', '2026-12-27', '2026-12-30'), b = ev('b', '2026-12-31', '2026-12-31', { type: 'musica' }), c = ev('c', '2026-12-29', '2027-01-05', { dates: ['2026-12-29', '2027-01-05'], type: 'criancas' }), d = ev('d', '2027-01-02', '2027-01-05', { type: 'feiras' })
const all = [a, b, c, d]

eq(addDays('2026-12-31', 1), '2027-01-01', 'virada do ano')
eq(weekendOf('2026-12-27'), ['2026-12-27'], 'domingo: só o próprio dia')
eq(weekendOf('2026-12-26'), ['2026-12-26', '2026-12-27'], 'sábado: sábado e domingo')
eq(weekendOf('2026-12-28'), ['2027-01-02', '2027-01-03'], 'segunda: o próximo fim de semana')
eq(weekendOf('2027-01-01'), ['2027-01-02', '2027-01-03'], 'sexta: o fim de semana seguinte')
eq(happensOn(a, '2026-12-30'), true, 'último dia conta')
eq(happensOn(a, '2026-12-31'), false, 'vencida não conta')
eq(happensOn(c, '2026-12-30'), false, 'datas certas: dia do meio não conta')
eq(happensOn(c, '2027-01-05'), true, 'datas certas: dia marcado conta')
eq(eventsOn(all, ['2026-12-27']).map(e => e.id), ['a'], 'hoje')
eq(eventsOn(all, ['2026-12-31']).map(e => e.id), ['b'], 'dia 31')
eq(eventsOn(all, ['2027-01-02', '2027-01-03']).map(e => e.id), ['d'], 'fim de semana')
eq(eventsOn(all, ['2027-02-01']).length, 0, 'data sem nada')
eq(eventsOn(all, ['2026-12-29']).map(e => e.id), ['a', 'c'], 'quem acaba antes vem primeiro')
eq(byType(all).map(g => g.id), ['festas', 'feiras', 'musica', 'criancas'], 'grupos na ordem da página, sem grupo vazio')
eq(whenText(a, '2026-12-27'), 'até 30 de dez', 'até')
eq(whenText(a, '2026-12-30'), 'último dia hoje', 'último dia')
eq(whenText(b, '2026-12-31'), 'só hoje', 'só hoje')
eq(whenText(b, '2026-12-27'), 'só em 31 de dez', 'só em')
eq(whenText(c, '2026-12-29'), 'hoje e 5 de jan', 'datas certas')
eq(whenText(c, '2026-12-30'), '5 de jan', 'datas certas, a primeira já passou')
eq(whenText(d, '2026-12-27'), 'de 2 de jan a 5 de jan', 'ainda não começou')

console.log(`${n - bad}/${n} verificações passaram`)
if (bad) process.exit(1)
