import { badgeOf, openOn, statusOn, timeText, STALE_DAYS, daysSince, isStale, addDays, agenda, agendaTypes, byType, emptyText, eventsOn, factsOf, happensOn, lastDay, liveEvents, weekendOf, whenText, type AgendaEvent } from './agenda.ts'
import { momentOf } from './today.ts'
import { readFileSync } from 'node:fs'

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

// ── tempo: futura, hoje, encerrada, último dia passado, mudança da data do aparelho ──
eq(liveEvents(all, '2026-12-27').map(e => e.id), ['a', 'b', 'c', 'd'], 'no dia 27 todas estão vivas')
eq(liveEvents(all, '2026-12-30').map(e => e.id), ['a', 'b', 'c', 'd'], 'último dia de validade: ainda aparece')
eq(liveEvents(all, '2026-12-31').map(e => e.id), ['b', 'c', 'd'], 'um dia depois do último: some')
eq(liveEvents(all, '2027-01-06').map(e => e.id), [], 'tudo vencido: lista vazia')
eq(eventsOn(liveEvents(all, '2026-12-31'), ['2026-12-31']).map(e => e.id), ['b'], 'acontecendo hoje')
eq(eventsOn(liveEvents(all, '2026-12-27'), ['2026-12-27']).some(e => e.id === 'd'), false, 'futura não aparece em hoje')
eq(eventsOn(liveEvents(all, '2026-12-27'), ['2027-01-03']).map(e => e.id), ['d'], 'futura aparece no dia dela')
const late = ev('late', '2026-12-20', '2027-01-10', { dates: ['2026-12-20', '2026-12-28'] })
eq(liveEvents([late], '2026-12-29').length, 0, 'datas certas todas passadas: vencida, mesmo com período aberto')
for (const day of ['2026-12-27', '2026-12-31', '2027-01-06', '2027-03-15', '2028-01-01']) {
  const live = liveEvents(agenda.events, day)
  eq(live.every(e => e.to >= day), true, `agenda real em ${day}: nenhuma vencida`)
  eq(eventsOn(live, [day]).every(e => happensOn(e, day)), true, `agenda real em ${day}: "hoje" só traz o que acontece no dia`)
}
eq(liveEvents(agenda.events, '2028-01-01').length, 0, 'agenda real, um ano depois: nada aparece como disponível')
// fuso: a data é a de Barcelona, seja qual for o relógio do aparelho
eq(momentOf(new Date('2026-12-31T22:59:00Z')).date, '2026-12-31', '23h59 em Barcelona ainda é dia 31')
eq(momentOf(new Date('2026-12-31T23:00:00Z')).date, '2027-01-01', 'meia-noite em Barcelona (23h UTC): já é dia 1')
eq(momentOf(new Date('2027-06-30T22:30:00Z')).date, '2027-07-01', 'no verão, 22h30 UTC já é o dia seguinte em Barcelona')
// dias de exceção (fechado)
const x = ev('x', '2026-12-27', '2027-01-17', { except: ['2026-12-31', '2027-01-05'] })
eq(happensOn(x, '2026-12-31'), false, 'dia de exceção não conta')
eq(happensOn(x, '2027-01-01'), true, 'dia seguinte à exceção conta')
eq(whenText(x, '2026-12-27'), 'até 17 de jan, menos 31 de dez e 5 de jan', 'exceções aparecem no texto')
eq(whenText(x, '2027-01-06'), 'até 17 de jan', 'exceção passada some do texto')
// ── vazio e dados parciais ──
eq(liveEvents([], '2026-12-27'), [], 'agenda vazia: sem erro')
eq(eventsOn([], ['2026-12-27']), [], 'agenda vazia: nada hoje')
eq(byType([]), [], 'agenda vazia: nenhum grupo, nenhum cartão vazio')
eq(lastDay([]), '', 'agenda vazia: sem último dia')
eq(/programação oficial/.test(emptyText('hoje', true)) && /nenhuma atividade anotada hoje/.test(emptyText('hoje', true)), true, 'vazio no período: explica e manda confirmar a programação oficial')
eq(/feita à mão/.test(emptyText('hoje', false)) && /programação oficial/.test(emptyText('hoje', false)), true, 'agenda toda vazia: explica e manda confirmar a programação oficial')
eq(factsOf(a, '2026-12-27'), ['até 30 de dez', 'horário não informado', 'x', 'preço não informado'], 'dado ausente aparece como não informado')
eq(factsOf(ev('p', '2026-12-27', '2026-12-30', { time: '19h', price: 'Grátis' }), '2026-12-27'), ['até 30 de dez', '19h', 'x', 'Grátis'], 'dado presente aparece como está')
for (const t of agendaTypes) eq(byType(all.filter(e => e.type === t.id)).every(g => g.id === t.id && g.events.length > 0), true, `tipo ${t.id}: funciona com ou sem conteúdo`)
// ── lista desatualizada ──
eq(daysSince('2026-12-27', '2027-01-03'), 7, 'dias desde a conferência, atravessando o ano')
eq(isStale('2026-12-27', '2026-12-27'), false, 'conferida hoje: sem aviso')
eq(isStale('2026-12-27', addDays('2026-12-27', STALE_DAYS)), false, 'no limite: sem aviso')
eq(isStale('2026-12-27', addDays('2026-12-27', STALE_DAYS + 1)), true, 'passou do limite: avisa')
eq(/^\d{4}-\d{2}-\d{2}$/.test(agenda.checked ?? ''), true, 'data da última conferência registrada')
// ── conteúdo real ──
eq(agenda.events.every(e => /^https:\/\//.test(e.url) && !/instagram|facebook|tiktok|fever\.pxf|utm_|[?&]ref=/.test(e.url)), true, 'sem rede social, afiliado nem rastreio nos links')
eq(agenda.events.every(e => !/emprego|patrocin|cupom/i.test(`${e.title} ${e.text}`)), true, 'sem anúncio nem vaga de emprego')
eq(agenda.events.every(e => !e.price || !/^\s*$/.test(e.price)), true, 'preço: ou tem valor, ou o campo não existe')
eq(/^\d{4}-\d{2}-\d{2}$/.test(agenda.updated), true, 'data de atualização presente')

// ── situação: lotado, inscrições encerradas, cancelado ──
const s = ev('s', '2027-01-02', '2027-01-14', { dates: ['2027-01-02', '2027-01-09', '2027-01-14'], sessions: [{ date: '2027-01-02', time: '16h–19h' }, { date: '2027-01-09', time: '17h', status: 'lotado' }, { date: '2027-01-14', time: '18h' }] })
eq([statusOn(s, '2027-01-09'), openOn(s, '2027-01-09'), openOn(s, '2027-01-02')], ['lotado', false, true], 'a sessão lotada não está disponível')
eq(eventsOn([s], ['2027-01-09'], true).length, 0, 'em "Hoje", a lotada não é sugerida')
eq(eventsOn([s], ['2027-01-09']).length, 1, 'em outro dia, aparece com rótulo')
eq(badgeOf(s, ['2027-01-09']), 'lotado', 'rótulo de lotado')
eq(badgeOf(s, ['2027-01-02']), undefined, 'dia com vaga: sem rótulo')
eq(whenText(s, '2027-01-01'), '2 de jan e 14 de jan (9 de jan: lotado)', 'a data lotada não é oferecida')
eq(timeText(s, '2027-01-02', ['2027-01-02']), '16h–19h', 'um dia só: o horário dele')
eq(timeText(s, '2027-01-03'), '9 de jan: 17h; 14 de jan: 18h', 'sem dia escolhido: horários dia a dia')
const off = ev('o', '2027-01-02', '2027-01-02', { status: 'cancelado' })
eq([eventsOn([off], ['2027-01-02'], true).length, badgeOf(off, ['2027-01-02'])], [0, 'cancelado'], 'cancelado: fora de hoje e rotulado')
eq(factsOf(ev('n', '2027-01-02', '2027-01-02', { checked: null }), '2027-01-02').at(-1), 'não conferido na página oficial', 'página que recusou acesso aparece como não conferida')
// ── registros reais ──
const by = (id: string) => agenda.events.find(e => e.id === id)!
eq(agenda.events.every(e => e.checked === null || (/^\d{4}-\d{2}-\d{2}$/.test(e.checked?.date ?? '') && /^https:\/\//.test(e.checked?.url ?? ''))), true, 'cada registro guarda data e página da conferência')
eq([openOn(by('nadal-palau-robert'), '2027-01-09'), timeText(by('nadal-palau-robert'), '2027-01-02', ['2027-01-02'])], [false, '16h–19h'], 'Palau Robert: 9/1 lotado, horários oficiais')
eq(/14,90 €/.test(by('llums-sant-pau').price ?? ''), true, 'Sant Pau: preço oficial')
eq(/^público geral 50 €.*sócios 30 €/.test(by('alianca-cap-dany').price ?? ''), true, 'Aliança: público geral separado dos sócios')
eq(/segundas e quintas/i.test(readFileSync(new URL('./components/Agenda.tsx', import.meta.url), 'utf8')), false, 'sem promessa de dias fixos de conferência')

console.log(`${n - bad}/${n} verificações passaram`)
if (bad) process.exit(1)
