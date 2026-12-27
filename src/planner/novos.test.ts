/**
 * Testes dos pedidos de 27/12 no planejador: interesses, limite ao volante, transporte por dia, partida e chegada fora de casa,
 * crianças na conta, comparação com a versão anterior e os quatro estados dos dados. Executar: node src/planner/novos.test.ts
 */
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import type { Row, Trip } from './types'

registerHooks({ resolve: (spec, ctx, next) => (/^\.\/(engine|store)$/.test(spec) ? next(`${spec}.ts`, ctx) : next(spec, ctx)) })
const e = await import('./engine.ts')
const s = await import('./store.ts')
const x = await import('./export.ts')
const c = await import('./compare.ts')
const it = await import('./interests.ts')

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail: unknown = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name} ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`.slice(0, 900)) } }
const J = JSON.stringify
type Leg = Extract<Row, { type: 'leg' }>
const legs = (t: Trip, i: number) => e.plan(t).days[i].rows.filter((r): r is Leg => r.type === 'leg')
const keys = (t: Trip) => t.days.map(d => d.stops.map(st => st.p))
const manual = (days: string[][], o: Partial<Trip> = {}): Trip => {
  const t = e.createTrip({ date: '2027-03-10', days: days.length, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', places: [] })
  let n = 0
  days.forEach((ps, i) => { t.days[i].stops = ps.map(p => ({ k: `s${n++}`, p })) })
  return { ...t, ...o }
}
const viaLink = (t: Trip) => s.decodeTrip(s.encodeTrip(t))!
const viaStore = (t: Trip) => s.clean(JSON.parse(J(t)))!
const raw = (t: Trip) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.encodeTrip(t).replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0)))) as unknown[]
const url = 'https://exemplo.test/minha-viagem/viagem#d=x'

// ── 1. interesses ──
{
  const all = [...e.places, ...e.museumPlaces]
  check('interesses: há opções, e todas são de algum lugar', it.interests.length >= 8 && it.interests.every(i => all.some(p => it.matches(p.id, [i.id]))), it.interests)
  check('interesses: os temas vêm das fichas', it.matches('sagrada-familia', ['arquitetura']) && !it.matches('sagrada-familia', ['gastronomia']))
  check('interesses: os museus entram pelo tipo', it.matches('museu-picasso', ['arte']) && it.matches('museu-muhba', ['historia']) && it.matches('camp-nou', ['desporto']))
  const loose = all.filter(p => !it.interestsOf(p.id).length)
  check('interesses: lugar sem classificação não combina com nada', loose.length > 0 && loose.every(p => !it.matches(p.id, it.interests.map(i => i.id))), loose.length)
  check('interesses: todos os interesses de um lugar são oferecidos', all.every(p => it.interestsOf(p.id).every(it.isInterest)))
  const sorted = it.byInterest(all, ['mirantes']), n = all.filter(p => it.matches(p.id, ['mirantes'])).length
  check('interesses: os que combinam vêm primeiro, sem perder nem repetir lugar', n > 0 && sorted.length === all.length && new Set(sorted).size === all.length && sorted.slice(0, n).every(p => it.matches(p.id, ['mirantes'])) && sorted.slice(n).every(p => !it.matches(p.id, ['mirantes'])))
  check('interesses: a ordem dentro de cada grupo é a da lista', J(sorted.slice(n).map(p => p.id)) === J(all.filter(p => !it.matches(p.id, ['mirantes'])).map(p => p.id)))
  check('interesses: sem interesse marcado, a lista não muda', it.byInterest(all, []) === all)
}

// ── 2. limite de horas ao volante ──
{
  const far = manual([['cadaques', 'tarragona']]), d0 = e.plan(far).days[0]
  check('volante: o cenário tem mais de 4h30 ao volante', d0.driveMin > 270, d0.driveMin)
  check('volante: sem escolha, o aviso do guia continua', d0.warns.filter(w => w.kind === 'conducao').length === 1 && /É muito para um dia só/.test(d0.warns.find(w => w.kind === 'conducao')!.text))
  const none = e.patchTrip(far, { volante: 0 }), low = e.patchTrip(far, { volante: 150 })
  check('volante: “sem aviso” tira o aviso', !e.plan(none).days[0].warns.some(w => w.kind === 'conducao'))
  check('volante: com limite, o aviso diz o limite escolhido', e.plan(low).days[0].warns.filter(w => w.kind === 'conducao').length === 1 && /limite que você escolheu, de 2 h 30/.test(e.plan(low).days[0].warns.find(w => w.kind === 'conducao')!.text))
  check('volante: é só aviso, nenhuma parada sai nem muda de lugar', J(keys(none)) === J(keys(far)) && J(keys(low)) === J(keys(far)) && !none.out.length && !low.out.length)
  const mid = manual([['girona', 'besalu']]), dm = e.plan(mid).days[0].driveMin
  check('volante: cenário entre 2h30 e 4h', dm > 150 && dm <= 240, dm)
  check('volante: abaixo do aviso do guia, o limite menor avisa', !e.plan(mid).days[0].warns.some(w => w.kind === 'conducao') && e.plan(e.patchTrip(mid, { volante: 150 })).days[0].warns.some(w => w.kind === 'conducao'))
  check('volante: limite maior do que o dia não avisa', !e.plan(e.patchTrip(mid, { volante: 270 })).days[0].warns.some(w => w.kind === 'conducao'))
  for (const v of [0, 150, 210, 270]) {
    const o = { date: '2027-03-06', days: 4, from: 'barcelona', to: 'barcelona', mode: 'carro' as const, pace: 'equilibrado' as const, places: ['cadaques', 'girona', 'tarragona', 'montserrat', 'besalu', 'sagrada-familia'] }
    const a = e.createTrip(o), b = e.organise({ ...a, volante: v })
    check('volante: a distribuição não depende do limite', J(keys(e.organise(a))) === J(keys(b)) && J(e.organise(a).days.map(d => d.sleep)) === J(b.days.map(d => d.sleep)), v)
  }
  check('volante: sobrevive ao link e ao armazenamento', viaLink(low).volante === 150 && viaStore(low).volante === 150 && viaLink(none).volante === 0 && viaStore(none).volante === 0)
  check('volante: valor inválido é ignorado', e.patchTrip(far, { volante: -5 }).volante === undefined && e.patchTrip(far, { volante: 99999 }).volante === undefined && s.clean({ ...JSON.parse(J(far)), volante: 'muito' })!.volante === undefined)
  check('volante: voltar ao padrão tira o campo', e.patchTrip(low, { volante: undefined }).volante === undefined)
  check('volante: as opções de Ajustes', J(e.DRIVE_LIMITS) === J([150, 210, 270, 0]) && e.DRIVE_DEFAULT === 240)
}

// ── 3. carro só em alguns dias ──
{
  const tp = manual([['sagrada-familia'], ['cadaques'], ['barri-gotic']], { mode: 'tp' }), mix = e.patchDay(tp, 1, { modo: 'carro' })
  const before = e.plan(tp), after = e.plan(mix)
  check('dia de carro: o campo fica no dia', mix.days[1].modo === 'carro' && mix.days[0].modo === undefined && mix.mode === 'tp')
  check('dia de carro: os trechos desse dia são de carro', legs(mix, 1).length > 0 && legs(mix, 1).every(l => l.how === 'carro') && after.days[1].driveMin > 0 && after.days[1].mode === 'carro', legs(mix, 1).map(l => l.how))
  check('dia de carro: os links dos trechos pedem rota de carro', legs(mix, 1).every(l => /travelmode=driving/.test(l.mapa)))
  check('dia de carro: sem a escolha, o mesmo dia era de transporte público', legs(tp, 1).every(l => l.how !== 'carro') && before.days[1].driveMin === 0 && before.days[1].mode === 'tp')
  check('dia de carro: os outros dias não mudam', J(before.days[0].rows) === J(after.days[0].rows) && J(before.days[2].rows) === J(after.days[2].rows))
  check('dia de carro: os avisos de transporte público do dia somem', !after.days[1].warns.some(w => ['sem-ligacao', 'sem-partida', 'ultima-volta', 'trecho-desconhecido'].includes(w.kind)))
  check('dia de carro: o mapa do dia vai de carro, os outros não', x.mapDay(mix, after.days[1]).by === 'driving' && x.mapDay(mix, after.days[0]).by === 'transit' && x.mapDay(tp, before.days[1]).by === 'transit')
  const text = x.tripText(mix, after, url)
  check('dia de carro: o texto compartilhado diz o transporte do dia', /Transporte deste dia: carro/.test(text) && text.match(/Transporte deste dia/g)!.length === 1 && !/Transporte deste dia/.test(x.tripText(tp, before, url)))
  check('dia de carro: o resumo diz em que dias', x.tripHead(mix).summary.includes('de transporte público (de carro no dia 2)') && x.tripHead(tp).summary.includes('de transporte público ·'), x.tripHead(mix).summary)
  check('dia de carro: o que fica fora da conta cita os dois transportes', /combustível.*passagens/.test(x.costLine(mix, after)) && !/combustível/.test(x.costLine(tp, before)))
  check('dia de carro: sobrevive ao link e ao armazenamento', viaLink(mix).days[1].modo === 'carro' && viaStore(mix).days[1].modo === 'carro' && viaLink(mix).days[0].modo === undefined)
  check('dia de carro: dá para voltar ao da viagem', e.patchDay(mix, 1, { modo: undefined }).days[1].modo === undefined && J(e.plan(e.patchDay(mix, 1, { modo: undefined })).days[1].rows) === J(before.days[1].rows))
  check('dia de carro: valor inválido é ignorado', e.patchDay(tp, 1, { modo: 'barco' as never }).days[1].modo === undefined && s.clean({ ...JSON.parse(J(tp)), days: tp.days.map(d => ({ ...d, modo: 'barco' })) })!.days.every(d => d.modo === undefined))
  // difícil sem carro: só conta nos dias de transporte público
  const hard = e.places.find(p => (p.acesso ?? 0) >= 3 && !p.bcn)!
  const h = manual([['sagrada-familia'], [hard.id]], { mode: 'tp' }), said = (t: Trip) => e.plan(t).warns.some(w => w.kind === 'transporte' && w.text.includes(hard.nome))
  check('dia de carro: “difícil sem carro” não aparece para o dia de carro', said(h) && !said(e.patchDay(h, 1, { modo: 'carro' })), hard.id)
  const car = manual([['sagrada-familia'], ['girona']]), carMix = e.patchDay(car, 1, { modo: 'tp' })
  check('dia de transporte público numa viagem de carro', legs(carMix, 1).every(l => l.how !== 'carro') && e.plan(carMix).days[1].driveMin === 0 && legs(car, 1).some(l => l.how === 'carro'))
  check('dia de carro: reorganizar mantém o transporte no dia', e.organise(mix).days[1].modo === 'carro' && e.organise(carMix).days[1].modo === 'tp')
}

// ── 4. partida e chegada fora de casa ──
{
  const base = manual([['sagrada-familia', 'barri-gotic'], ['girona']])
  const out = e.patchDay(base, 1, { de: 'sitges', ate: 'montserrat' }), d = e.plan(out).days[1], l = legs(out, 1)
  check('partida fora de Barcelona: o dia sai do lugar escolhido', d.de?.id === 'sitges' && l[0].from === e.placeOf('sitges').nome && l[0].min > 0 && l[0].state === 'estimado', l[0])
  check('chegada fora de Barcelona: o dia acaba no lugar escolhido', d.ate?.id === 'montserrat' && l.at(-1)!.to === e.placeOf('montserrat').nome && l.at(-1)!.min > 0, l.at(-1))
  // o tempo é o do mesmo cálculo de qualquer trecho entre dois lugares do guia
  const same = legs(manual([['sitges', 'girona']]), 0).find(r => r.from === e.placeOf('sitges').nome && r.to === e.placeOf('girona').nome)
  check('partida: o tempo é o do mesmo cálculo dos outros trechos', !!same && same.min === l[0].min && same.how === l[0].how, [same?.min, l[0].min])
  check('partida e chegada: a base de dormida e a ordem não mudam', d.from.id === 'barcelona' && d.to.id === 'barcelona' && J(keys(out)) === J(keys(base)))
  check('partida: o mapa do dia começa e acaba nos lugares escolhidos', x.mapDay(out, d).from?.name === e.placeOf('sitges').nome && x.mapDay(out, d).to?.name === e.placeOf('montserrat').nome)
  check('partida e chegada do dia sobrevivem ao link e ao armazenamento', viaLink(out).days[1].de === 'sitges' && viaLink(out).days[1].ate === 'montserrat' && viaStore(out).days[1].de === 'sitges')
  // da viagem: primeiro e último dia
  const trip = e.patchTrip(base, { de: 'sitges', ate: 'tarragona' }), p = e.plan(trip)
  check('partida da viagem: vale no primeiro dia, só nele', p.days[0].de?.id === 'sitges' && p.days[1].de === undefined)
  check('chegada da viagem: vale no último dia, só nele', p.days[1].ate?.id === 'tarragona' && p.days[0].ate === undefined)
  check('partida da viagem: a do dia tem prioridade', e.plan(e.patchDay(trip, 0, { de: 'park-guell' })).days[0].de?.id === 'park-guell')
  check('partida e chegada da viagem sobrevivem ao link e ao armazenamento', viaLink(trip).de === 'sitges' && viaLink(trip).ate === 'tarragona' && viaStore(trip).de === 'sitges' && viaStore(trip).ate === 'tarragona')
  check('partida da viagem: dá para voltar à casa', (t => t.de === undefined && J(e.plan(t).days[0].rows) === J(e.plan(base).days[0].rows))(e.patchTrip(trip, { de: undefined, ate: undefined })))
  check('partida da viagem: endereço digitado ou lugar inexistente não entra', e.patchTrip(base, { de: 'Carrer de Exemplo 1' }).de === undefined && e.patchTrip(base, { ate: 'hotel' }).ate === undefined && s.clean({ ...JSON.parse(J(base)), de: 'Rua 1', ate: 7 })!.de === undefined)
  check('criar viagem com partida e chegada escolhidas', (t => t.de === 'sitges' && t.ate === 'girona' && e.plan(t).days[0].de?.id === 'sitges')(e.createTrip({ date: '2027-03-10', days: 1, from: 'barcelona', to: 'barcelona', mode: 'carro', pace: 'equilibrado', places: ['montserrat'], de: 'sitges', ate: 'girona' })))
  // um lugar de Barcelona só substitui a casa
  const away = manual([['girona'], ['besalu']], { from: 'girona' })
  away.days[0].sleep = 'girona'
  check('lugar de Barcelona não vale num dia que começa em outra base', e.plan(e.patchDay(away, 1, { de: 'sagrada-familia' })).days[1].de === undefined && e.plan(e.patchTrip(away, { de: 'sagrada-familia' })).days[0].de === undefined)
  check('lugar de fora vale num dia que começa em outra base', e.plan(e.patchDay(away, 1, { de: 'figueres' })).days[1].de?.id === 'figueres')
  check('qualquer lugar do guia com coordenadas serve de ponta', [...e.places, ...e.museumPlaces].every(pl => e.endpointOk(pl.id)) && !e.endpointOk('nao-existe') && !e.endpointOk(undefined))
  check('o link leva só ids de lugares, nunca um endereço', raw(trip).every(v => typeof v !== 'string' || !/carrer|calle|rua |\d{5}/i.test(v)))
}

// ── 4b. estações como partida e chegada ──
{
  const data = JSON.parse(readFileSync(new URL('./stations.json', import.meta.url), 'utf8')) as { fonte: string; consultadoEm: string; estacoes: { id: string; nome: string; lat: number; lng: number; osm: string }[] }
  check('estações: os dados guardam a fonte, a data e a referência de cada uma', /OpenStreetMap/.test(data.fonte) && data.consultadoEm === '2026-12-27' && data.estacoes.length === 3 && data.estacoes.every(st => /^(way|node) \d+$/.test(st.osm)))
  check('estações: as coordenadas são as consultadas', J(data.estacoes.map(st => [st.id, st.lat, st.lng])) === J([['estacao-sants', 41.37901, 2.13996], ['estacao-franca', 41.38413, 2.18635], ['estacao-passeig-de-gracia', 41.39159, 2.16535]]))
  check('estações: servem de ponta, mas não são lugares a visitar', e.stations.length === 3 && e.stations.every(st => e.endpointOk(st.id) && e.isStation(st.id) && !e.isPlace(st.id)) && !e.places.some(p => e.isStation(p.id)) && !e.museumPlaces.some(p => e.isStation(p.id)))
  const base = manual([['sagrada-familia', 'barri-gotic'], ['girona']], { mode: 'tp' })
  check('estações: não entram como parada', e.addStop(base, 'estacao-sants') === base && s.clean({ ...JSON.parse(J(base)), days: [{ sleep: 'barcelona', stops: [{ k: 'a', p: 'estacao-sants' }, { k: 'b', p: 'gracia' }] }] })!.days[0].stops.length === 1)
  for (const mode of ['tp', 'carro'] as const) for (const st of e.stations) {
    const t = e.patchDay({ ...base, mode }, 0, { de: st.id, ate: st.id }), d = e.plan(t).days[0], l = legs(t, 0)
    check('estações: o dia sai e chega na estação, com tempo calculado', d.de?.id === st.id && d.ate?.id === st.id && l[0].from === st.nome && l.at(-1)!.to === st.nome && l[0].min > 0 && l.at(-1)!.min > 0, [st.id, mode])
    check('estações: o tempo nunca é “confirmado”', l[0].state !== 'confirmado' && l.at(-1)!.state !== 'confirmado', [l[0].state, l.at(-1)!.state])
    check('estações: o link do trecho sai das coordenadas da estação', l[0].mapa.includes(`origin=${st.lat},${st.lng}`) && x.mapDay(t, d).from?.lat === st.lat)
    check('estações: sobrevivem ao link e ao armazenamento', viaLink(t).days[0].de === st.id && viaStore(t).days[0].ate === st.id)
  }
  const out = e.patchDay({ ...base, mode: 'carro' }, 1, { de: 'estacao-sants' }), lo = legs(out, 1)
  check('estações: de carro para fora da cidade, o trecho tem tempo e é estimado', lo[0].from === 'Estació de Sants' && lo[0].how === 'carro' && lo[0].min > 30 && lo[0].state === 'estimado', lo[0])
  const trip = e.patchTrip(base, { de: 'estacao-sants', ate: 'estacao-franca' }), p = e.plan(trip)
  check('estações: valem como partida e chegada da viagem', p.days[0].de?.id === 'estacao-sants' && p.days[1].ate?.id === 'estacao-franca' && viaLink(trip).de === 'estacao-sants' && viaLink(trip).ate === 'estacao-franca')
  const away = manual([['girona'], ['besalu']], { from: 'girona' }); away.days[0].sleep = 'girona'
  check('estações: são de Barcelona, só substituem a casa', e.plan(e.patchDay(away, 1, { de: 'estacao-sants' })).days[1].de === undefined)
  check('estações: o texto e o calendário saem sem erro', x.tripText(trip, p, url).includes('Estació de Sants') && x.tripIcs(trip, p, url).length > 0)
}

// ── 5. custo com crianças ──
{
  const t = manual([['sagrada-familia', 'barri-gotic']], { mode: 'tp' }), p = e.plan(t), adult = p.cost.eur
  check('crianças: o cenário tem ingresso pago', adult > 0, adult)
  const kids = e.patchTrip(e.patchTrip(t, { people: 2 }), { kids: 2 }), line = x.costLine(kids, e.plan(kids))
  check('crianças: o campo fica na viagem e não mexe nos horários', kids.kids === 2 && J(e.plan(kids).days[0].rows) === J(p.days[0].rows))
  check('crianças: o total continua a ser só dos adultos', line.includes(`Para 2 adultos: a partir de ${e.euro(adult * 2)}`) && !line.includes(e.euro(adult * 4)), line)
  check('crianças: a conta diz que o preço de criança não é informado e que o total fica incompleto', /2 crianças: preço de criança não informado/.test(line) && /incompleto/.test(line), line)
  check('crianças: uma criança, no singular, com um adulto', /Para 1 adulto: .*1 criança: preço de criança não informado/.test(e.groupText(p.cost, 1, 1)), e.groupText(p.cost, 1, 1))
  check('crianças: sem crianças, a frase é a de sempre', e.groupText(p.cost, 1) === '' && e.groupText(p.cost, 2) === e.groupText(p.cost, 2, 0) && /^Para 2 adultos/.test(e.groupText(p.cost, 2)))
  const text = x.tripText(kids, e.plan(kids), url)
  check('crianças: o texto compartilhado marca o ingresso pago e só ele', text.split('\n').filter(l => l.includes(e.KID_PRICE)).length === 1 && !x.tripText(t, p, url).includes(e.KID_PRICE))
  const free = e.patchTrip(manual([['barri-gotic']], { mode: 'tp' }), { kids: 1 }), fp = e.plan(free)
  check('crianças: onde tudo é grátis, não se inventa total', fp.cost.eur === 0 && fp.cost.unknown === 0 && /não há ingresso a pagar/.test(e.groupText(fp.cost, 1, 1)) && !/€/.test(e.groupText(fp.cost, 1, 1)))
  const unknown = e.places.find(pl => !pl.preco.gratis && pl.preco.adulto === null)
  if (unknown) { const u = e.plan(manual([[unknown.id]])); check('crianças: ingresso sem preço não vira total', !/€/.test(e.groupText(u.cost, 2, 1)) && /não informado/.test(e.groupText(u.cost, 2, 1)), e.groupText(u.cost, 2, 1)) }
  check('crianças: nenhum dado do guia tem preço de criança estruturado', [...e.places, ...e.museumPlaces].every(pl => Object.keys(pl.preco).every(k => ['adulto', 'porData', 'gratis', 'texto', 'fonte', 'est'].includes(k))))
  check('crianças: sobrevivem ao link e ao armazenamento', viaLink(kids).kids === 2 && viaLink(kids).people === 2 && viaStore(kids).kids === 2)
  check('crianças: zero ou inválido tira o campo', e.patchTrip(kids, { kids: 0 }).kids === undefined && e.patchTrip(t, { kids: -1 }).kids === undefined && e.patchTrip(t, { kids: 1.5 }).kids === undefined && s.clean({ ...JSON.parse(J(t)), kids: 'duas' })!.kids === undefined)
}

// ── 6. comparar com a versão anterior ──
{
  const a = manual([['sagrada-familia', 'barri-gotic', 'el-born'], ['gracia', 'montjuic']], { mode: 'tp' })
  check('comparar: viagem igual não tem diferença', !c.differs(a, a) && c.compareTrips(a, a).every(d => !d.changed && d.before.every(i => i.mark === 'igual')))
  const moved = e.moveStop(a, 's1', 1, 0), cm = c.compareTrips(a, moved)
  check('comparar: a parada que mudou de dia aparece nos dois dias', cm[0].before.find(i => i.k === 's1')?.mark === 'dia' && cm[0].before.find(i => i.k === 's1')?.other === 1 && cm[1].after.find(i => i.k === 's1')?.mark === 'dia' && cm[1].after.find(i => i.k === 's1')?.other === 0, cm)
  check('comparar: as que ficaram não são marcadas', cm[0].after.every(i => i.mark === 'igual') && cm[1].before.every(i => i.mark === 'igual') && c.differs(a, moved))
  check('comparar: a marca diz de onde veio e para onde foi', c.markText(cm[0].before.find(i => i.k === 's1')!, 'antes') === 'foi para o dia 2' && c.markText(cm[1].after.find(i => i.k === 's1')!, 'agora') === 'veio do dia 1')
  const swapped = e.moveStop(a, 's2', 0, 0), cs = c.compareTrips(a, swapped)
  check('comparar: mudança de posição no mesmo dia marca só o que mudou', J(cs[0].after.map(i => i.mark)) === J(['posicao', 'igual', 'igual']) && cs[0].before.find(i => i.k === 's2')?.mark === 'posicao' && !cs[1].changed, cs[0])
  check('comparar: a ordem de antes e a de agora são as das viagens', J(cs[0].before.map(i => i.k)) === J(['s0', 's1', 's2']) && J(cs[0].after.map(i => i.k)) === J(['s2', 's0', 's1']))
  const gone = e.removeStop(a, 's3'), cg = c.compareTrips(a, gone)
  check('comparar: o que saiu da viagem', cg[1].before.find(i => i.k === 's3')?.mark === 'saiu' && cg[1].after.length === 1 && c.markText(cg[1].before[0], 'antes') === 'saiu da viagem')
  const more = e.addStop(a, 'park-guell', 1), ca = c.compareTrips(a, more)
  check('comparar: o que entrou', ca[1].after.some(i => i.mark === 'entrou') && ca[1].before.every(i => i.mark === 'igual'))
  const longer = e.addDay(a), cl = c.compareTrips(a, longer)
  check('comparar: número de dias diferente não derruba', cl.length === 3 && !cl[2].changed && c.compareTrips(longer, a).length === 3)
  check('comparar: é só leitura', J(a) === J(manual([['sagrada-familia', 'barri-gotic', 'el-born'], ['gracia', 'montjuic']], { mode: 'tp', id: a.id, name: a.name, edited: a.edited })))
  // depois de “Reorganizar”: a comparação mostra exatamente o que mudou de dia
  const many = e.createTrip({ date: '2027-03-06', days: 3, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: [] })
  many.days[0].stops = ['sagrada-familia', 'park-guell', 'casa-batllo', 'la-pedrera', 'montjuic', 'placa-espanya-mnac', 'camp-nou', 'tibidabo'].map((p, n) => ({ k: `m${n}`, p }))
  const org = e.organise(many), co = c.compareTrips(many, org)
  const dayOf = (t: Trip, k: string) => t.days.findIndex(d => d.stops.some(st => st.k === k))
  check('comparar: reorganizar mudou alguma coisa neste cenário', org !== many && c.differs(many, org))
  check('comparar: cada parada marcada “dia” mudou mesmo de dia, e nenhuma outra', many.days.flatMap(d => d.stops).every(st => { const m = co.flatMap(d => d.before).find(i => i.k === st.k)!; return dayOf(org, st.k) < 0 ? m.mark === 'saiu' : (m.mark === 'dia') === (dayOf(org, st.k) !== dayOf(many, st.k)) }))
}

// ── 7. os quatro estados dos dados ──
{
  const four = ['confirmado', 'estimado', 'recomendacao', 'desconhecido']
  check('estados: a legenda do texto tem os quatro nomes', ['Confirmado', 'Estimado', 'Recomendação do guia', 'Desconhecido'].every(n => x.STATES.includes(n)))
  const t = e.createTrip({ date: '2027-03-06', days: 5, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'equilibrado', places: [...e.places, ...e.museumPlaces].slice(0, 30).map(p => p.id) }), p = e.plan(t)
  const states = p.days.flatMap(d => d.rows.flatMap(r => (r.type === 'leg' ? [r.state] : r.type === 'visit' ? [r.state, r.open.state, r.cost.state] : r.type === 'free' ? [] : [r.state])))
  check('estados: o plano só usa os quatro (e “ajustado”, quando a pessoa escolhe)', states.length > 20 && states.every(st => four.includes(st)), [...new Set(states)])
  check('estados: duração escolhida à mão é “ajustado”, não um estado do dado', (r => r.type === 'visit' && r.state === 'ajustado')(e.plan(e.patchStop(manual([['gracia']]), 's0', { min: 50 })).days[0].rows.find(r => r.type === 'visit')!))
  check('estados: preço só é “confirmado” quando o dado diz', [...e.places, ...e.museumPlaces].every(pl => e.ticket(pl.id).state !== 'confirmado' || pl.preco.est === 'confirmado'), [...e.places, ...e.museumPlaces].filter(pl => e.ticket(pl.id).state === 'confirmado' && pl.preco.est !== 'confirmado').map(pl => pl.id))
  check('estados: preço que o guia não tem é “desconhecido”', [...e.places, ...e.museumPlaces].filter(pl => !pl.preco.gratis && pl.preco.adulto === null).every(pl => e.ticket(pl.id).state === 'desconhecido'))
  check('estados: tempo de trecho nunca é “confirmado” sem fonte que o diga', p.days.flatMap(d => d.rows).filter((r): r is Leg => r.type === 'leg' && r.how !== 'transporte').every(r => r.state !== 'confirmado'))
  const text = x.tripText(t, p, url)
  check('estados: o texto compartilhado fecha com a legenda', text.trimEnd().endsWith(x.STATES))
  check('estados: no texto, o que não se sabe diz “desconhecid…”, e o calculado, “estimado”', !/não consta no guia/.test(text) && /, estimado/.test(text))
}

// ── compatibilidade: o que já existia continua igual ──
{
  const old = JSON.parse(readFileSync(new URL('./fixtures-antigos.json', import.meta.url), 'utf8')) as { links: { code: string; days: string[][] }[]; json1: { code: string }; saved: Trip }
  const fresh = (t: Trip) => t.kids === undefined && t.volante === undefined && t.de === undefined && t.ate === undefined && t.days.every(d => d.modo === undefined)
  for (const l of [...old.links, old.json1]) {
    const t = s.decodeTrip(l.code)
    check('antigos: o link abre sem nenhum campo novo', !!t && fresh(t), l.code.slice(0, 30))
    if (t) check('antigos: o plano do link não tem dia com outro transporte', e.plan(t).days.every(d => d.mode === t.mode) && e.otherModeDays(t).length === 0)
  }
  for (const l of old.links) check('antigos: o link volta a ser escrito igual, sem extras', s.encodeTrip(s.decodeTrip(l.code)!) === l.code, l.code.slice(0, 30))
  const saved = s.clean(old.saved)!
  check('antigos: a viagem salva abre sem nenhum campo novo', fresh(saved))
  const plain = manual([['sagrada-familia'], ['girona']])
  check('link sem campos novos: o mesmo formato de sempre', raw(plain).length === 10 && raw({ ...plain, ordem: 'rota' }).length === 11)
  check('link com extras e sem ordem: a ordem continua ausente', raw({ ...plain, kids: 1 }).length === 12 && raw({ ...plain, kids: 1 })[10] === '' && viaLink({ ...plain, kids: 1 }).ordem === undefined && viaLink({ ...plain, kids: 1, ordem: 'conflito' }).ordem === 'conflito')
  const full = e.patchDay(e.patchTrip({ ...plain, ordem: 'rota' as const }, { kids: 3, volante: 210, de: 'sitges', ate: 'tarragona', people: 2 }), 0, { modo: 'tp' }), back = viaLink(full)
  check('link com tudo: ida e volta', back.kids === 3 && back.volante === 210 && back.de === 'sitges' && back.ate === 'tarragona' && back.people === 2 && back.days[0].modo === 'tp' && back.ordem === 'rota' && J(keys(back)) === J(keys(full)), back)
  check('link com tudo: o plano é o mesmo dos dois lados', J(e.plan(back).days.map(d => d.rows.map(r => [r.type, r.start, r.end]))) === J(e.plan(full).days.map(d => d.rows.map(r => [r.type, r.start, r.end]))))
}

console.log(`${total - failed}/${total} verificações passaram`)
if (failed) process.exit(1)
