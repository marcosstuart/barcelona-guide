/** node src/planner/use.test.ts */
import * as e from './engine.ts'
import { noPending, parsePending, seenId, todayFor, withAsked } from './use.ts'
import { readFileSync } from 'node:fs'

let n = 0, bad = 0
const check = (name: string, ok: unknown, info?: unknown) => { n++; if (!ok) { bad++; console.log('FALHOU', name, info ?? '') } }
const J = JSON.stringify

check('Já vi: museu usa a chave da página Museus', seenId('museu-picasso') === 'museu/picasso')
check('Já vi: lugar com ficha própria usa a da ficha', e.places.filter(p => /^\/(lugar|catalunha)\//.test(p.url) && p.url.endsWith(`/${p.id}`)).every(p => seenId(p.id) === p.url.split('/').pop()))
check('Já vi: Poblet não marca os três mosteiros', seenId('poblet') === 'poblet')
const museums = JSON.parse(readFileSync(new URL('../data/museums.json', import.meta.url), 'utf8')).museums as { id: string }[]
check('Já vi: todos os museus da viagem existem na página', e.museumPlaces.every(p => museums.some(m => `museu/${m.id}` === seenId(p.id))))

const t = e.fromRoute('barcelona-em-tres-dias', { date: '2026-12-28' }), before = J(t), at = new Date(2026, 11, 28, 9, 30)
const first = todayFor(t, [], at)!, after = todayFor(t, ['sagrada-familia'], at)!
check('hoje: sem marcas, é o mesmo do planejador', J(first) === J(e.today(t, at)) && first.next!.stop.p === 'sagrada-familia')
check('hoje: o que já se viu passa à seguinte', after.next!.stop.p === 'sant-pau', after.next?.stop.p)
check('hoje: a viagem não muda', J(t) === before)
check('hoje: fora das datas, nada', todayFor(t, [], new Date(2027, 0, 5)) === null)
check('hoje: tudo visto, não falta parada', !todayFor(t, t.days[0].stops.map(s => seenId(s.p)), at)!.next)

const one = withAsked(noPending, 'museu-picasso', null)
check('escolha: entra pelo endereço', J(one) === J({ ids: ['museu-picasso'], days: 0 }))
check('escolha: outra junta-se à primeira, sem repetir', withAsked(withAsked(one, 'gracia', null), 'gracia', null).ids.join() === 'museu-picasso,gracia')
check('escolha: roteiro com dias substitui', J(withAsked(one, 'girona,figueres', '2')) === J({ ids: ['girona', 'figueres'], days: 2 }))
check('escolha: sem pedido ou com lugar que não existe, fica a de antes', withAsked(one, null, null) === one && withAsked(one, 'nada', null) === one)
check('escolha: sobrevive a guardar e ler', J(parsePending(J(one))) === J(one))
for (const x of [null, '', '{', '[]', '3', '{"ids":"x"}', '{"ids":[1,"nada"]}', '{"ids":[],"days":4}']) check('escolha: guardado estragado não derruba', parsePending(x) === noPending, x)
check('escolha: dias fora do limite não valem', parsePending('{"ids":["gracia"],"days":99}').days === 0)

// almoço onde a pessoa parou
const rowsOf = (x: typeof t) => e.plan(x).days[0].rows, lunchIdx = (x: typeof t) => rowsOf(x).findIndex(r => r.type === 'lunch')
const k0 = t.days[0].stops[0].k, k1 = t.days[0].stops[1].k
const antes = e.lunchAt(t, 0, k1), em = e.lunchAt(t, 0, k0, true)
const visitIdx = (x: typeof t, k: string) => rowsOf(x).findIndex(r => r.type === 'visit' && r.stop.k === k)
check('almoço: um só por dia, onde a pessoa parou', rowsOf(antes).filter(r => r.type === 'lunch').length === 1 && rowsOf(em).filter(r => r.type === 'lunch').length === 1)
check('almoço a caminho: fica entre as duas paradas', lunchIdx(antes) > visitIdx(antes, k0) && lunchIdx(antes) < visitIdx(antes, k1), lunchIdx(antes))
check('almoço na parada: vem logo depois da visita', lunchIdx(em) === visitIdx(em, k0) + 1, lunchIdx(em))
check('almoço: a viagem de antes não muda', J(t) === before)
check('almoço: tirar volta ao plano do guia', J(rowsOf(e.lunchAt(antes, 0))) === J(rowsOf(t)))
check('almoço: parada pulada devolve a hora ao guia', J(rowsOf(e.mark(antes, k1, 'pulado')).filter(r => r.type === 'lunch')) === J(rowsOf(e.mark(t, k1, 'pulado')).filter(r => r.type === 'lunch')))

console.log(`${n - bad}/${n} verificações passaram`)
if (bad) process.exit(1)
