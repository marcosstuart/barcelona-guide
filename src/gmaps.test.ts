/** Testes dos links e do arquivo KML do Google Maps. Executar: node src/gmaps.test.ts */
import type { WalkFile } from './data/types.ts'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import type { MapDay } from './gmaps.ts'
import type { Trip } from './planner/types'

/* O planejador importa sem extensão (resolvido pelo Vite); o Node precisa dela. */
registerHooks({ resolve: (spec, ctx, next) => (/^\.\/(engine|store)$/.test(spec) ? next(`${spec}.ts`, ctx) : next(spec, ctx)) })
const g = await import('./gmaps.ts')
const guide = await import('./guide-days.ts')
const { trips } = await import('./data/trips.ts')
const { dayTrips } = await import('./data/day-trips.ts')
const { tripPlans } = await import('./data/trip-plans.ts')
const { home } = await import('./data/home.ts')
const e = await import('./planner/engine.ts')
const x = await import('./planner/export.ts')
const s = await import('./planner/store.ts')

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name} ${detail}`) } }
const SITE = 'https://exemplo.github.io/guia/'
const street = home.address.split(',')[0].replace(/^Carrer de la /, '')
const nearHome = (lat: number, lng: number) => Math.hypot(lat - home.lat, lng - home.lng) < 0.0003
const inCatalonia = (lat: number, lng: number) => lat > 40.5 && lat < 42.9 && lng > 0.15 && lng < 3.35

// ───── leitor de XML mínimo: falha se algo não casar ─────
type Node = { tag: string; attrs: string; kids: Node[]; text: string }
function parse(src: string): Node {
  const top: Node = { tag: '', attrs: '', kids: [], text: '' }, stack = [top]
  const unescape = (t: string) => {
    if (/&(?!(amp|lt|gt|quot|apos);)/.test(t) || /[<>]/.test(t)) throw new Error(`texto mal escapado: ${t}`)
    return t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
  }
  let at = 0
  const body = src.replace(/^<\?xml version="1.0" encoding="UTF-8"\?>\n/, '')
  if (body === src) throw new Error('sem declaração XML')
  for (const m of body.matchAll(/<(\/?)([A-Za-z]+)((?: [a-z]+="[^"<&]*")*)>/g)) {
    stack.at(-1)!.text += unescape(body.slice(at, m.index))
    at = m.index + m[0].length
    if (m[1]) { if (stack.pop()!.tag !== m[2]) throw new Error(`</${m[2]}> não casa`) }
    else { const n: Node = { tag: m[2], attrs: m[3], kids: [], text: '' }; stack.at(-1)!.kids.push(n); stack.push(n) }
  }
  unescape(body.slice(at))
  if (stack.length !== 1 || top.kids.length !== 1) throw new Error('elementos abertos')
  return top.kids[0]
}
const all = (n: Node, tag: string): Node[] => n.kids.flatMap(k => [...(k.tag === tag ? [k] : []), ...all(k, tag)])
const one = (n: Node, tag: string) => n.kids.find(k => k.tag === tag)?.text ?? ''

let links = 0, most = 0, longest = 0
function checkDays(tag: string, name: string, days: MapDay[]) {
  days.forEach((d, i) => {
    const where = `${tag}, dia ${i + 1}`, stops = g.mapStops(d), route = stops.filter(p => !p.extra), list = g.dayLinks(d)
    check(`${where}: há link se, e só se, há parada com coordenada`, list.length > 0 === stops.length > 0)
    const path: string[] = []
    for (const l of list) {
      links++
      longest = Math.max(longest, l.href.length)
      const u = new URL(l.href), q = u.searchParams, mid = q.get('waypoints')?.split('|') ?? []
      most = Math.max(most, mid.length)
      check(`${where}: endereço oficial`, u.origin + u.pathname === 'https://www.google.com/maps/dir/' && q.get('api') === '1' && l.href.length <= 2048, l.href)
      check(`${where}: só parâmetros conhecidos`, [...q.keys()].every(k => ['api', 'origin', 'destination', 'waypoints', 'travelmode'].includes(k)) && !/[|, ]/.test(l.href), l.href)
      check(`${where}: modo`, ['driving', 'walking', 'transit'].includes(q.get('travelmode')!) && q.get('travelmode') === l.mode)
      check(`${where}: até ${g.MAX_WAYPOINTS} paradas intermediárias`, mid.length <= g.MAX_WAYPOINTS, String(mid.length))
      check(`${where}: transporte público sem paradas intermediárias`, l.mode !== 'transit' || !mid.length)
      check(`${where}: tem destino, e origem salvo se é ali ao lado`, q.get('destination') && (q.get('origin') || list.length === 1))
      const points = [q.get('origin'), ...mid, q.get('destination')].filter(p => p !== null)
      for (const p of points) {
        const [lat, lng] = p.split(',').map(Number)
        check(`${where}: ponto na Catalunha`, /^-?[\d.]+,-?[\d.]+$/.test(p) && inCatalonia(lat, lng), p)
        check(`${where}: nunca a casa`, !nearHome(lat, lng), p)
      }
      if (route.length && path.length) check(`${where}: um link começa onde o anterior acaba`, path.at(-1) === points[0])
      path.push(...points)
    }
    // as paradas aparecem todas, na ordem do plano
    let at = -1
    const wanted = (route.length ? route : stops).map(p => `${p.lat},${p.lng}`)
    check(`${where}: todas as paradas, na ordem do plano`, wanted.every((p, n) => { const k = p === wanted[n - 1] ? at : path.indexOf(p, at + 1); if (k < 0) return false; at = k; return true }), `${wanted} × ${path}`)
    check(`${where}: rótulos`, list.every((l, n) => !/undefined|NaN/.test(g.linkText(l, n, d))) && !/undefined/.test(g.dayNote(d)))
    check(`${where}: nada de rua de casa`, !JSON.stringify(list).includes(street))
  })

  const text = g.kml(name, days, SITE)
  let root: Node
  try { root = parse(text) } catch (err) { check(`${tag}: KML bem formado`, false, String(err)); return }
  const doc = root.kids[0], folders = all(root, 'Folder'), used = days.filter(d => g.mapStops(d).length)
  check(`${tag}: KML 2.2`, root.tag === 'kml' && root.attrs.includes('xmlns="http://www.opengis.net/kml/2.2"') && doc.tag === 'Document')
  check(`${tag}: nome do documento`, one(doc, 'name') === name)
  check(`${tag}: uma pasta por dia com paradas`, folders.length === used.length)
  check(`${tag}: KML sem a casa nem buracos`, !text.includes(street) && !/undefined|NaN|\[object/.test(text))
  const styles = all(root, 'Style').map(n => n.attrs.match(/id="([^"]+)"/)![1])
  folders.forEach((f, i) => {
    const stops = g.mapStops(used[i]), marks = f.kids.filter(k => k.tag === 'Placemark'), points = marks.filter(m => all(m, 'Point').length), lines = marks.filter(m => all(m, 'LineString').length)
    check(`${tag}: um marcador por parada com coordenada`, points.length === stops.length, `${points.length} × ${stops.length}`)
    points.forEach((m, n) => {
      const c = all(m, 'coordinates')[0].text, [lng, lat] = c.split(',').map(Number)
      check(`${tag}: coordenada em lng,lat,0`, c === `${stops[n].lng},${stops[n].lat},0` && inCatalonia(lat, lng), c)
      check(`${tag}: marcador não é a casa`, !nearHome(lat, lng))
      check(`${tag}: nome numerado na ordem`, one(m, 'name').includes(`${n + 1}. ${stops[n].name.split(' — ')[0]}`), one(m, 'name'))
      check(`${tag}: link da ficha`, !stops[n].url || one(m, 'description').includes(`${SITE}${stops[n].url!.slice(1)}`))
    })
    const route = stops.filter(p => !p.extra)
    check(`${tag}: um traço por dia com mais de uma parada`, lines.length === (route.length > 1 ? 1 : 0))
    if (lines[0]) check(`${tag}: o traço segue a ordem`, all(lines[0], 'coordinates')[0].text === route.map(p => `${p.lng},${p.lat},0`).join(' ') && /não segue/.test(one(lines[0], 'description')))
    check(`${tag}: estilos existem`, marks.every(m => styles.includes(one(m, 'styleUrl').slice(1))))
  })
}

// ───── guia ─────
check('29 roteiros e 18 passeios', trips.length === 29 && dayTrips.length === 18, `${trips.length}, ${dayTrips.length}`)
const planner = JSON.parse(readFileSync(new URL('./data/planner.json', import.meta.url), 'utf8')) as { roteiros: { id: string; dias: { paradas: { p: string; hora: string }[] }[] }[] }
for (const t of trips) {
  const days = guide.tripDays(t), r = planner.roteiros.find(v => v.id === t.id)!
  checkDays(`roteiro ${t.id}`, t.title, days)
  days.forEach((d, i) => {
    const plan = r.dias[i].paradas.map(v => e.placeOf(v.p)), got = g.mapStops(d)
    let at = -1
    check(`roteiro ${t.id}, dia ${i + 1}: contém as paradas do planejador, na mesma ordem`, plan.every(p => (at = got.findIndex((v, n) => n > at && v.lat === p.lat && v.lng === p.lng)) >= 0))
    const times = got.flatMap(v => (v.time ? [v.time] : []))
    check(`roteiro ${t.id}, dia ${i + 1}: horas da programação, em ordem`, times.every((v, n) => /^\d\d:\d\d$/.test(v) && (!n || v >= times[n - 1])), String(times))
  })
}
for (const t of dayTrips) {
  const [d] = guide.outingDays(t), times = d.stops.flatMap(v => (v.time ? [v.time] : []))
  checkDays(`passeio ${t.id}`, t.title, [d])
  check(`passeio ${t.id}: horas da programação, em ordem`, times.length && times.every((v, n) => t.plan.steps.some(p => p.at === v) && (!n || v >= times[n - 1])), String(times))
}
const city = guide.cityDays()
check('3 dias em Barcelona', city.length === 3)
checkDays('três dias', guide.threeDays, city)
check('três dias: opcionais fora da rota e dentro do arquivo', !g.dayLinks(city[2]).some(l => l.href.includes('41.4221')) && g.kml('x', city, SITE).includes('Tibidabo (alternativa B)'))
// modos
const modes = (d: MapDay) => g.dayLinks(d).map(l => l.mode).join()
const tripOf = (id: string) => guide.tripDays(trips.find(t => t.id === id)!), outing = (id: string) => guide.outingDays(dayTrips.find(t => t.id === id)!)[0]
check('modo: cidade a pé', modes(tripOf('primeiro-fim-de-semana')[0]) === 'walking')
check('modo: carro num link só, de Barcelona a Barcelona', modes(outing('emporda')) === 'driving')
check('modo: trem por trecho', modes(outing('girona')) === 'transit,walking,transit')
check('modo: ao Vall de Núria só de trem', modes(tripOf('vulcoes-e-pirineus')[3]) === 'transit,transit')
check('dia à escolha: um link por opção', g.dayLinks(tripOf('uma-semana-sem-carro')[5]).length === 2 && tripPlans['uma-semana-sem-carro'].length === 7)

// ───── planejador ─────
const fullUrl = (t: Trip) => `${SITE}minha-viagem/viagem#d=${s.encodeTrip(t)}`
function checkTrip(tag: string, t: Trip) {
  const p = e.plan(t), days = x.mapDays(t, p)
  checkDays(tag, t.name, days)
  p.days.forEach((d, i) => {
    const live = d.rows.filter(r => r.type === 'visit').filter(r => r.status !== 'pulado').map(r => `${r.place.lat},${r.place.lng}`)
    check(`${tag}, dia ${i + 1}: as paradas do plano, na ordem`, g.mapStops(days[i]).map(v => `${v.lat},${v.lng}`).join() === live.join())
  })
  const text = x.tripText(t, p, fullUrl(t)), plain = x.tripText(t, p, fullUrl(t), false)
  check(`${tag}: texto completo traz todos os links`, days.flatMap(d => g.dayLinks(d)).every(l => text.includes(l.href)) && !plain.includes('google.com/maps'))
  // só de leitura: a viagem aberta pelo link exporta o mesmo
  const back = s.decodeTrip(s.encodeTrip(t))!
  if (!Object.keys(t.done).length) check(`${tag}: a viagem compartilhada dá o mesmo arquivo`, g.kml(back.name, x.mapDays(back, e.plan(back)), SITE) === g.kml(t.name, days, SITE))
}
for (const mode of ['carro', 'tp'] as const) {
  for (const r of e.routes) checkTrip(`viagem ${mode} ${r.id}`, e.fromRoute(r.id, { date: '2027-05-11', mode }))
  for (const n of [1, 4, 10]) checkTrip(`viagem ${mode} ${n}d`, e.createTrip({ name: `Família & <amigos> "${n}" d'água, Ñ ç`, date: '2027-03-27', days: n, from: 'barcelona', to: 'barcelona', mode, pace: 'rapido', places: [...e.places.filter(p => p.bcn).slice(0, n * 3), ...e.places.filter(p => !p.bcn).slice(0, n)].map(p => p.id) }))
}
{
  const t = e.createTrip({ date: '2027-05-01', days: 2, from: 'barcelona', to: 'girona', mode: 'tp', pace: 'rapido', places: [] }), days = x.mapDays(t, e.plan(t))
  check('viagem vazia: sem link e sem arquivo', days.every(d => !g.dayLinks(d).length) && !g.hasStops(days))
  const many = e.createTrip({ date: '2027-05-01', days: 1, from: 'barcelona', to: 'barcelona', mode: 'tp', pace: 'rapido', places: [] })
  many.days[0].stops = e.places.filter(p => p.bcn).map((p, i) => ({ k: `k${i}`, p: p.id, min: 5 }))
  checkTrip('dia com 22 paradas', many)
  const parts = g.dayLinks(x.mapDays(many, e.plan(many))[0])
  check('dia com muitas paradas: dividido em partes, não cortado', parts.length === 3 && g.linkText(parts[1], 1, x.mapDays(many, e.plan(many))[0]).startsWith('Parte 2: a pé'), String(parts.length))
  const skipped = e.mark(many, 'k1', 'pulado')
  check('parada pulada fica fora', g.mapStops(x.mapDays(skipped, e.plan(skipped))[0]).length === many.days[0].stops.length - 1)
}
// paradas sem coordenada
{
  const day: MapDay = { title: 'Teste', by: 'transit', stops: [{ name: 'Só texto' }, { name: 'A', lat: 41.38, lng: 2.17 }, { name: 'Quebrada', lat: NaN, lng: 2.1 }, { name: 'B', lat: 41.39, lng: 2.18 }] }
  check('sem coordenada: fora do link e do arquivo', g.mapStops(day).length === 2 && g.dayLinks(day).length === 1 && (g.kml('x', [day], SITE).match(/<Point>/g) ?? []).length === 2)
  check('dia só de texto: sem link', !g.dayLinks({ ...day, stops: [{ name: 'Almoço' }] }).length)
  check('XML: controles e metades de emoji saem', g.xml('a\u0000\ud83d<&>"\'😀') === 'a&lt;&amp;&gt;&quot;&apos;😀')
  check('nome do arquivo', g.kmlName('Girona e as vilas de pedra') === 'girona-e-as-vilas-de-pedra.kml' && g.kmlName('旅行') === 'roteiro.kml')
}

// percursos a pé das fichas (walks.json): tudo a pé também fora de Barcelona, em partes quando não cabe num link
{
  const { fichas } = JSON.parse((await import('node:fs')).readFileSync(new URL('./data/walks.json', import.meta.url), 'utf8')) as WalkFile
  for (const [id, w] of Object.entries(fichas)) for (const p of w.partes) {
    const day: MapDay = { title: id, by: w.modo === 'carro' ? 'driving' : 'walking', stops: p.pontos.map(x => ({ name: x.nome, lat: x.lat, lng: x.lng })), line: w.modo === 'carro' ? undefined : p.pontos.flatMap(x => x.trecho?.linha ?? []) }
    const parts = g.dayLinks(day), n = p.pontos.length
    check(`percurso ${id}: modo e número de partes`, parts.every(l => l.mode === day.by) && parts.length === Math.ceil((n - 1) / 10) && parts[0].from === p.pontos[0].nome && parts.at(-1)!.to === p.pontos.at(-1)!.nome, String(parts.length))
    check(`percurso ${id}: no máximo ${g.MAX_WAYPOINTS} paradas intermediárias`, parts.every(l => (l.href.match(/%7C/g)?.length ?? -1) + 1 <= g.MAX_WAYPOINTS))
    check(`percurso ${id}: a nota não fala de transporte público`, !/transporte público|Opcionais/.test(g.dayNote(day)), g.dayNote(day))
    check(`percurso ${id}: a nota explica as partes e o celular sem o app`, (parts.length < 2 || /Parte 1/.test(g.dayNote(day))) && (n - 2 <= 3 || /Sem o app/.test(g.dayNote(day))), g.dayNote(day))
    check(`percurso ${id}: arquivo com um marcador por ponto e um traçado`, (g.kml(id, [day], SITE).match(/<Point>/g) ?? []).length === n && (g.kml(id, [day], SITE).match(/<LineString>/g) ?? []).length === 1)
  }
}

console.log(`${links} links; no máximo ${most} paradas intermediárias e ${longest} caracteres`)
console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
