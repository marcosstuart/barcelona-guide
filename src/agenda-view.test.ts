import { agenda, type AgendaEvent } from './agenda.ts'
import { answer, fresh, hoursText, isSpecial, kidsFor, openDay, overnight, overnightText, whenLine, liveItems, basedOn, centre, dateRows, dayOptions, distance, distanceText, ending, farText, filterCount, hoursOn, icsOf, isLive, isOver, itemById, itemOf, items, listIn, listOn, nextDay, nextWith, noFilters, occurs, originOf, passes, quickRanges, rangeOn, rangeTitle, runs, span, startsIn, stateOn, tipsOf, whenBox, type Extra, type Query } from './agenda-view.ts'
import { parseKept, withKept } from './agenda-store.ts'

let n = 0, bad = 0
const eq = (got: unknown, want: unknown, what: string) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.error(`✗ ${what}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`) } }
const ev = (id: string, from: string, to: string, more: Partial<AgendaEvent> = {}): AgendaEvent => ({ id, title: id, type: 'festas', from, to, place: 'Sala X, Poblenou', text: 'Uma frase. Outra frase.', url: 'https://x', source: 'x', ...more })
const item = (e: AgendaEvent, x: Omit<Extra, 'based'> = {}) => itemOf(e, { based: basedOn(e), ...x })
const at = (date: string, h: number) => ({ date, min: h * 60 })
const now = at('2026-12-29', 17)
const q = (filters = {}, more: Partial<Query> = {}): Query => ({ filters: { ...noFilters, ...filters }, sort: 'hora', now, from: centre, ...more })

// ── o dia de cada atividade ──
const week = item(ev('w', '2026-12-28', '2027-01-17', { except: ['2026-12-31'], time: 'terça a sábado, 19h; domingo, 18h' }), { week: { 0: '18h', 2: '19h', 3: '19h', 4: '19h', 5: '19h', 6: '19h' }, special: { '2026-12-28': '20h', '2027-01-02': null }, duration: 1 })
eq([occurs(week, '2026-12-29'), occurs(week, '2027-01-04'), occurs(week, '2026-12-31')], [true, false, false], 'dia da semana: acontece na terça, não na segunda nem na exceção')
eq(occurs(week, '2026-12-28'), true, 'data especial vale mesmo no dia de folga')
eq([hoursOn(week, '2026-12-29'), hoursOn(week, '2027-01-03'), hoursOn(week, '2026-12-28')], ['19h', '18h', '20h'], 'horário por dia da semana e por data especial')
eq(hoursOn(week, '2027-01-02'), null, 'data especial sem horário: não publicado')
const ses = item(ev('s', '2027-01-02', '2027-01-14', { dates: ['2027-01-02', '2027-01-09'], sessions: [{ date: '2027-01-02', time: '16h–19h' }, { date: '2027-01-09', time: '17h', status: 'lotado' }] }))
eq([hoursOn(ses, '2027-01-02'), hoursOn(ses, '2027-01-09')], ['16h–19h', '17h'], 'horário por sessão')
eq([rangeOn(week, '2026-12-29'), rangeOn(ses, '2027-01-02'), rangeOn(ses, '2027-01-09')], [[19, 20], [16, 19], [17, null]], 'início e fim: duração anotada, fim publicado e, sem nenhum dos dois, sem fim')
eq(rangeOn(item(ev('m', '2026-12-31', '2026-12-31', { time: '22h30–6h' })), '2026-12-31'), [22.5, 30], 'atravessa a meia-noite')
eq(rangeOn(itemOf(ev('t', '2026-12-28', '2027-01-17', { time: 'terça a sábado, 19h; domingo, 18h' }), undefined), '2026-12-29'), null, 'texto que separa dias não vira horário do dia')

// ── registro que muda sem o complemento ser revisto ──
const old = { based: { days: '2026-12-28 2027-01-17', time: '19h', price: '10 €', place: 'Sala X, Poblenou' }, short: 'Peça', when: 'de terça a domingo', week: { 0: '18h' }, price: '10 €' }
const moved = itemOf(ev('z', '2026-12-28', '2027-01-24', { time: '20h', price: '12 €' }), old)
eq([moved.when, moved.week, moved.time, moved.price, moved.short], [undefined, undefined, '20h', '12 €', 'Peça'], 'datas, horário e preço mudaram: vale o registro')
// ── sem complemento ──
const bare = itemOf(ev('n', '2026-12-28', '2027-01-04', { price: 'adulto 14,90 € ou 17,90 €, conforme o dia; reduzido 12 €', type: 'criancas' }), undefined)
eq([bare.short, bare.spot, bare.zone, bare.kids, bare.price], ['Uma frase', 'Sala X', 'Poblenou', true, 'adulto 14,90 € ou 17,90 €'], 'evento novo, sem complemento: funciona com o registro')
eq(itemOf(ev('g', '2026-12-28', '2027-01-04', { price: 'Entrada livre' }), undefined).free, true, 'entrada livre é grátis')
eq(itemOf(ev('g', '2026-12-28', '2027-01-04', { price: '6 €; grátis para menores de 3 anos' }), undefined).free, false, 'grátis só para alguns não é grátis')

// ── avisos ──
const one = item(ev('one', '2026-12-31', '2026-12-31')), run = item(ev('run', '2026-12-20', '2026-12-31', { time: '10h–14h' }))
eq([ending(one, '2026-12-31'), ending(run, '2026-12-31'), ending(run, '2026-12-29'), ending(run, '2026-12-27')], ['Só neste dia', 'Acaba neste dia', 'Últimos dias', null], 'só neste dia, acaba, últimos dias')
eq(ending(item(ev('x', '2026-12-20', '2027-01-05', { except: ['2027-01-05', '2027-01-04'] })), '2027-01-03'), 'Acaba neste dia', 'o último dia é o último em que acontece')
eq([isOver(run, '2026-12-29', now), stateOn(run, '2026-12-29', now), isOver(run, '2026-12-29', at('2026-12-29', 13)), isOver(run, '2026-12-30', now)], [true, 'Já terminou hoje', false, false], 'já terminou hoje')
eq([stateOn(ses, '2027-01-09', now), stateOn(ses, '2027-01-02', now)], ['Lotado', null], 'lotado só no dia que a fonte diz')
eq(stateOn(item(ev('c', '2027-01-02', '2027-01-10', { status: 'cancelado' })), '2027-01-03', now), 'Cancelado', 'cancelado aparece')
eq([startsIn(one, '2026-12-29'), startsIn(one, '2026-12-30'), startsIn(one, '2026-12-31')], ['Começa em 2 dias', 'Começa amanhã', null], 'começa em N dias')
eq([isLive(ses, at('2027-01-09', 12)), isLive(ses, at('2027-01-10', 12))], [true, false], 'vencida: depois do último dia certo, mesmo com período aberto')

// ── períodos ──
eq(quickRanges('2026-12-29').map(r => [r.from, r.to, r.text]), [['2026-12-29', '2026-12-29', 'ter, 29 de dez'], ['2026-12-30', '2026-12-30', 'qua, 30 de dez'], ['2027-01-02', '2027-01-03', 'sáb 2 e dom 3 de jan'], ['2027-01-09', '2027-01-10', 'sáb 9 e dom 10 de jan']], 'os quatro quadros numa terça')
eq(quickRanges('2027-01-02').slice(2).map(r => [r.from, r.to]), [['2027-01-02', '2027-01-03'], ['2027-01-09', '2027-01-10']], 'no sábado, o fim de semana é este')
eq(quickRanges('2027-01-03').slice(2).map(r => [r.from, r.to]), [['2027-01-03', '2027-01-03'], ['2027-01-09', '2027-01-10']], 'no domingo, só o próprio dia')
eq(quickRanges('2027-01-28')[2].text, 'sáb 30 e dom 31 de jan', 'fim de semana no mesmo mês')
eq(quickRanges('2027-07-28')[2].text, 'sáb 31 de jul e dom 1 de ago', 'fim de semana entre dois meses')
eq([rangeTitle('2026-12-29', '2026-12-29', '2026-12-29'), rangeTitle('2026-12-31', '2026-12-31', '2026-12-29'), rangeTitle('2027-01-02', '2027-01-03', '2026-12-29'), rangeTitle('2027-01-20', '2027-01-27', '2026-12-29')], ['Hoje, terça-feira, 29 de dezembro', 'Quinta-feira, 31 de dezembro', 'Fim de semana, sábado 2 e domingo 3 de janeiro', 'De qua 20 jan a qua 27 jan'], 'título da lista')
eq(runs(['2027-01-20', '2027-01-21', '2027-01-22', '2027-01-24', '2027-01-25', '2027-01-27']), 'de qua 20 jan a sex 22 jan, dom 24 jan e seg 25 jan, qua 27 jan', 'dias seguidos se juntam')
eq(span('2026-12-31', '2027-01-02').length, 3, 'período atravessa o ano')

// ── filtros ──
const f = item(ev('f', '2026-12-28', '2027-01-10', { time: '18h30–22h', price: 'Grátis', type: 'feiras', title: 'Fira de Reis' }), { kids: true, zone: 'Gràcia', words: 'natal presentes' })
const p = (filters: object, d = '2026-12-29', m = now) => passes(f, d, { ...noFilters, ...filters }, m)
eq([p({}), p({ free: true }), p({ kids: true }), p({ outdoor: true }), p({ zone: 'Gràcia' }), p({ zone: 'Raval' })], [true, true, true, false, true, false], 'grátis, crianças, ao ar livre, zona')
eq([p({ types: ['musica'] }), p({ types: ['musica', 'feiras'] })], [false, true], 'dois tipos alargam')
eq([p({ q: 'NATAL' }), p({ q: 'gracia' }), p({ q: 'reis fira' }), p({ q: 'castell' })], [true, true, true, false], 'busca sem acento, em qualquer ordem')
eq([p({ part: 'manha' }), p({ part: 'tarde' }), p({ part: 'noite' })], [false, false, true], 'parte do dia')
eq([p({ now: true }), p({ now: true }, '2026-12-29', at('2026-12-29', 16)), p({ now: true }, '2026-12-29', at('2026-12-29', 22)), p({ now: true }, '2026-12-30')], [true, false, false, false], 'agora: começa em até 2 horas ou está aberto; só hoje')
eq(filterCount({ ...noFilters, types: ['musica', 'feiras'], free: true }, 'perto'), 4, 'quantos filtros')
eq(nextWith([one, f], '2026-12-29', q({ types: ['festas'] })), '2026-12-31', 'próximo dia com os filtros')
eq(nextWith([one, f], '2026-12-31', q({ types: ['festas'] })), null, 'não há mais')
eq(listOn([run, one, week, f], '2026-12-29', q()).map(e => e.id), ['f', 'w', 'run'], 'por horário, com o que já terminou no fim')
eq(listIn([week, one], span('2026-12-29', '2027-01-01'), q()).map(x => [x.item.id, x.days.length]), [['w', 3], ['one', 1]], 'período: cada uma aparece uma vez, com os dias')

// ── distância ──
const here = { lat: 41.3833, lng: 2.1766 }
eq([distanceText(0.1), distanceText(1), distanceText(8.72)], ['2 min a pé', '13 min a pé', '8,7 km'], 'distância por extenso')
eq([originOf(here).mine, originOf({ lat: 40.4, lng: -3.7 }).mine, originOf(null).from], [true, false, centre], 'longe de Barcelona, ou sem localização: do centro')
eq([distance(f, here), farText(f, originOf(null))], [null, null], 'sem coordenada, sem distância')
eq(/do centro$/.test(farText(item(ev('m', '2026-12-28', '2027-01-04'), { lat: 41.3831, lng: 2.16677 }), originOf(null)) ?? ''), true, 'sem a localização, diz que é do centro')

// ── ficha ──
eq(answer(f, '2026-12-29', now), { tone: 'sim', text: 'Dá para ir hoje, terça-feira, 29 de dezembro: 18h30–22h.' }, 'dá para ir')
eq(answer(one, '2026-12-31', at('2026-12-30', 12)).tone, 'talvez', 'sem horário: talvez')
eq(answer(week, '2026-12-31', now), { tone: 'nao', text: 'Não há na quinta-feira, 31 de dezembro.', note: 'O próximo dia é sexta-feira, 1 de janeiro, 19h.' }, 'não há: diz o próximo dia')
eq(answer(ses, '2027-01-09', now).text, 'Sábado, 9 de janeiro: lotado.', 'lotado')
eq(dateRows(week, dayOptions(week, '2026-12-29', '2026-12-29'), '2026-12-29').slice(0, 3).map(r => [r.label, r.text]), [['De ter 29 dez a qua 30 dez', '19h'], ['Quinta-feira, 31 de dezembro', 'não há'], ['Sexta-feira, 1 de janeiro', '19h']], 'dias seguidos com o mesmo horário numa linha')
eq([whenBox(run, '2026-12-29'), whenBox(one, '2026-12-29'), whenBox(week, '2026-12-29')], [{ text: 'Até 31 de dezembro' }, { text: 'Quinta-feira, 31 de dezembro' }, { text: 'Até 17 de janeiro', note: 'Não há em 31 de dezembro' }], 'quando: nunca "todos os dias"')
eq(tipsOf(one, '2026-12-31', '2026-12-29'), ['Acontece num dia só.', 'O horário não está na agenda do guia: confirme na página oficial antes de sair.'], 'dicas só com o que se sabe')
const url = 'https://exemplo/agenda/x', stamp = new Date('2026-12-29T10:00:00Z')
eq([/DTSTART;TZID=Europe\/Madrid:20261229T183000/.test(icsOf(f, '2026-12-29', url, stamp)), /DTEND;TZID=Europe\/Madrid:20261229T220000/.test(icsOf(f, '2026-12-29', url, stamp))], [true, true], 'calendário: início e fim publicados')
eq([/DTSTART;TZID=Europe\/Madrid:20261229T190000/.test(icsOf(week, '2026-12-29', url, stamp)), /DTEND/.test(icsOf(week, '2026-12-29', url, stamp))], [true, false], 'calendário: sem fim publicado, só o início')
eq([/DTSTART;VALUE=DATE:20261231/.test(icsOf(one, '2026-12-31', url, stamp)), /DTEND/.test(icsOf(one, '2026-12-31', url, stamp))], [true, false], 'calendário: sem horário, o dia inteiro')
eq(icsOf(f, '2026-12-29', url, stamp).split('\r\n').every(l => new TextEncoder().encode(l).length <= 75), true, 'calendário: linhas de até 75 octetos')

// ── dados reais ──
const sj = itemById('nadal-sant-jaume')
if (sj) eq([hoursOn(sj, '2026-12-31'), hoursOn(sj, '2027-01-01'), hoursOn(sj, '2027-01-02'), hoursOn(sj, '2027-01-03')], ['18h30–22h', '18h30–23h', '18h30–23h', '18h30–22h'], 'projeções: sexta, sábado e feriado até as 23h')
eq(items.length, agenda.events.length, 'toda atividade do registro vira item')
eq(agenda.events.every(e => { const i = itemOf(e, undefined), d = nextDay(i, e.from); return !!i.short && !!i.spot && !!d && answer(i, d, at(d, 12)).text.length > 5 }), true, 'todas funcionam também sem complemento') // a resposta mais curta é «Lotado.»

// ── depois da meia-noite: 31/12 vista à 0h30 de 1/1 ──
const party = item(ev('party', '2026-12-31', '2026-12-31', { time: '22h30–6h' })), open = item(ev('open', '2026-12-31', '2026-12-31', { time: 'a partir das 22h30' })), play = item(ev('play', '2026-12-31', '2026-12-31', { time: '19h' }))
const y = '2026-12-31', night = at('2027-01-01', .5), dawn = at('2027-01-01', 6)
eq([overnight(party, night), overnight(party, at('2027-01-01', 5.98))?.end, overnight(party, dawn)], [{ date: y, end: 6 }, 6, null], 'com fim publicado: viva até as 6h em ponto')
eq([overnight(open, night), overnight(open, at('2027-01-01', 5.98))?.end, overnight(open, dawn)], [{ date: y, end: null }, null, null], 'sem fim publicado: só de madrugada, sem inventar a hora')
eq([overnight(play, night), isLive(play, night)], [null, false], 'a peça das 19h de ontem não vira madrugada')
eq([liveItems(night, [party, open, play]).map(e => e.id), liveItems(dawn, [party, open, play]).length], [['party', 'open'], 0], 'às 0h30 as duas festas estão vivas; às 6h, nenhuma')
eq(listOn([party, open, play], '2027-01-01', q({}, { now: night })).map(e => e.id), ['party', 'open'], 'em "hoje", as festas da véspera continuam, com ou sem hora de fim')
eq([q({ now: true }), q({ part: 'noite' }), q({ part: 'manha' })].map(x => listOn([party], '2027-01-01', { ...x, now: night }).length), [1, 1, 0], 'e responde a "Agora" e "À noite"')
eq([overnightText(party, overnight(party, night)!), overnightText(open, overnight(open, night)!)], ['Começou ontem, vai até as 6h', 'Começou ontem, a partir das 22h30'], 'a linha da lista')
eq([openDay(party, night), openDay(open, night), openDay(open, dawn)], [y, y, null], 'a ficha abre no dia em que começou')
eq(answer(party, y, night), { tone: 'sim', text: 'Começou ontem, 31 de dezembro, e vai até as 6h.' }, 'ficha com fim')
eq(answer(open, y, night), { tone: 'talvez', text: 'Começou ontem, 31 de dezembro, a partir das 22h30. A hora em que termina não está na agenda do guia.' }, 'ficha sem fim')
eq([isOver(open, y, at(y, 23.9)), isOver(play, y, at(y, 23)), stateOn(play, y, at(y, 23))], [false, false, 'Só neste dia'], 'sem fim conhecido, nunca "já terminou" no próprio dia')
eq([passes(play, y, { ...noFilters, now: true }, at(y, 22)), passes(item(ev('d', y, y, { time: '19h' }), { duration: 1 }), y, { ...noFilters, now: true }, at(y, 22))], [true, false], '"Agora": sem fim, vale até o fim do dia; com duração no registro, não')

// ── dias que o registro não garante ──
const vague = itemOf(ev('v', '2026-12-27', '2027-03-14'), undefined)
eq([vague.daysUnknown, itemOf(ev('v', '2026-12-27', '2027-03-14', { time: 'terça a sábado, 19h; domingo, 18h' }), undefined).daysUnknown, itemOf(ev('v', '2026-12-27', '2026-12-27'), undefined).daysUnknown, itemOf(ev('v', '2026-12-27', '2027-03-14', { except: ['2027-01-01'] }), undefined).daysUnknown, itemOf(ev('v', '2026-12-27', '2027-01-06', { time: '10h–21h' }), undefined).daysUnknown, week.daysUnknown], [true, true, false, false, false, false], 'evento novo, de vários dias e sem horário: os dias não são afirmados')
eq(answer(vague, '2026-12-29', now), { tone: 'talvez', text: 'Está em cartaz até 14 de março, mas os dias e horários não estão publicados aqui: confira na página oficial.' }, 'faixa amarela')
eq([whenBox(vague, '2026-12-29'), whenLine(vague, '2026-12-29'), dayOptions(vague, '2026-12-29', '2026-12-29')], [{ text: 'Até 14 de março', note: 'dias e sessões na página oficial' }, 'Dias e horários na página oficial', []], 'quadro, linha da lista e nenhum dia oferecido')
eq(/SUMMARY:v \(confirmar o dia\)/.test(icsOf(vague, '2026-12-29', url, stamp)), true, 'calendário avisa que o dia é a confirmar')
// ── horário que não é o da atividade ──
const port = itemOf(ev('port', '2026-12-27', '2027-01-06', { time: 'luzes e música às 18h30, 20h30 e 22h30' }), undefined)
eq([rangeOn(port, '2026-12-29'), passes(port, '2026-12-29', { ...noFilters, now: true }, now), /VALUE=DATE:20261229/.test(icsOf(port, '2026-12-29', url, stamp))], [null, false, true], 'hora de um espetáculo dentro da feira não é o horário da feira')
eq([rangeOn(item(ev('a', y, y, { time: 'das 18h30 às 22h' })), y), rangeOn(item(ev('a', y, y, { time: '17h e 19h' })), y), rangeOn(item(ev('a', y, y, { time: '11h–14h e 17h–20h45' })), y)], [[18.5, 22], [17, null], [11, 20.75]], 'fim só quando está escrito')
// ── feriado ──
const museum = item(ev('mu', '2026-12-28', '2027-05-02', { except: ['2027-01-01'], time: 'x' }), { week: { 0: '10h–15h', 1: '11h–19h30', 3: '11h–19h30' }, special: { '2027-01-06': null } })
eq([isSpecial(museum, '2027-01-06'), hoursText(museum, '2027-01-06'), answer(museum, '2027-01-06', now).text], [true, 'horário especial de feriado', 'Quarta-feira, 6 de janeiro: horário especial de feriado. Confira na página oficial.'], 'feriado: não afirma o horário da semana')
// ── crianças, por dia ──
const some = item(ev('k', '2027-01-02', '2027-01-14', { dates: ['2027-01-02', '2027-01-14'] }), { kidsOn: ['2027-01-02'] })
eq([kidsFor(some, '2027-01-02'), kidsFor(some, '2027-01-14')], [true, false], 'só os dias que o registro sustenta')
// ── lugar que muda ──
const there = { ...basedOn(ev('l', y, y)) }, away = itemOf(ev('l', y, y, { place: 'Outra sala, Sants' }), { based: there, lat: 41.4, lng: 2.2, guide: 'gracia', zone: 'Gràcia', short: 'Festa' })
eq([away.lat, away.guide, away.zone, away.short], [undefined, undefined, 'Sants', 'Festa'], 'mudou o lugar: ponto, ficha e zona antigos não valem')
// ── textos que não envelhecem ──
eq(fresh('2 de janeiro: sem reserva. 14 de janeiro: com inscrição.', ses, '2027-01-05'), '14 de janeiro: com inscrição.', 'frase com data passada some')
eq(whenBox(ses, '2026-12-29'), { text: 'Sáb 2 jan', note: 'sáb 9 jan: lotado' }, 'quando: dias que ainda vêm, e o lotado à parte')

// ── guardadas em Minha viagem ──
const k = (id: string, date: string, time?: string) => ({ id, date, title: id, ...(time && { time }), place: 'x', url: `/agenda/${id}` })
eq(withKept(withKept([], k('a', '2026-12-30', '19h')), k('a', '2026-12-31')).map(x => x.date), ['2026-12-31'], 'escolher outro dia troca, não duplica')
eq(withKept([k('a', '2026-12-30', '19h')], k('b', '2026-12-30', '9h30')).map(x => x.id), ['b', 'a'], 'em ordem de horário')
eq([parseKept('lixo'), parseKept('{}'), parseKept(JSON.stringify([k('a', '2026-12-30'), { id: 1 }, { ...k('c', '2026-12-30'), url: 'https://fora' }])).length], [[], [], 1], 'armazenamento estragado não derruba a página')

// ── destaques e fora de Barcelona ──
{
  const big = itemOf({ ...agenda.events[0], id: 'x-big', featured: true, city: 'Girona', place: 'Centro histórico, Girona' }, undefined), small = itemOf({ ...agenda.events[0], id: 'x-small' }, undefined)
  const d = nextDay(big, big.from)!, now = at(d, 12)
  eq([passes(big, d, { ...noFilters, featured: true }, now), passes(small, d, { ...noFilters, featured: true }, now)], [true, false], 'destaques: só o que está marcado')
  eq([passes(big, d, { ...noFilters, away: true }, now), passes(small, d, { ...noFilters, away: true }, now), big.zone], [true, false, 'Girona'], 'fora de Barcelona: só o que tem cidade, e a cidade vale como zona')
  eq(filterCount({ ...noFilters, featured: true, away: true }, 'hora'), 2, 'destaques e fora contam como filtros')
  const fest = itemOf({ ...agenda.events[0], id: 'x-fest', title: 'Festival de teste' }, undefined), plain = itemOf({ ...agenda.events[0], id: 'x-plain', title: 'Concerto de teste' }, undefined)
  eq([passes(fest, d, { ...noFilters, fest: true }, now), passes(plain, d, { ...noFilters, fest: true }, now)], [true, false], 'festivais: só o que traz festival no nome')
}

console.log(`${n - bad}/${n} verificações passaram`)
if (bad) process.exit(1)
