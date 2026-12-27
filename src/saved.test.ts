/** Testes de favoritos e "Já vi": formato guardado, marcar e desmarcar, outra aba, progresso. Executar: node src/saved.test.ts */
import { registerHooks } from 'node:module'

/* O site importa sem extensão e lê JSON sem o dizer (resolvido pelo Vite); o Node precisa das duas coisas. */
registerHooks({
  resolve: (spec, ctx, next) => {
    if (spec.endsWith('.json')) return { ...next(spec, { ...ctx, importAttributes: { type: 'json' } }), importAttributes: { type: 'json' } }
    return next(/^\.\.?\//.test(spec) && !/\.(ts|js|json)$/.test(spec) ? `${spec}.ts` : spec, ctx)
  },
})

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name} ${detail}`) } }
const same = (name: string, a: unknown, b: unknown) => check(name, JSON.stringify(a) === JSON.stringify(b), `${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`)

// ───── navegador de mentira: armazenamento e avisos entre abas ─────
const box = new Map<string, string>()
let full = false, blocked = false
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  getItem: (k: string) => { if (blocked) throw new Error('bloqueado'); return box.get(k) ?? null },
  setItem: (k: string, v: string) => { if (full || blocked) throw new Error('cheio'); box.set(k, v) },
} })
const win = new EventTarget()
Object.defineProperty(globalThis, 'window', { configurable: true, value: win })
const tell = (type: string, props: object) => win.dispatchEvent(Object.assign(new Event(type), props))
const KEY = 'barcelona-guide'
const stored = () => JSON.parse(box.get(KEY)!)

// O que um visitante antigo tem no aparelho: passeio marcado só de um lado.
box.set(KEY, JSON.stringify({ fav: ['gracia', 'prato/fideua'], seen: ['gracia', 'passeio/girona'] }))
const s = await import('./saved.ts')
const g = await import('./guide-items.ts')
const { dayTrips } = await import('./data/day-trips.ts')
const { dishes } = await import('./data/food.ts')
const { itineraries } = await import('./data/itineraries.ts')

// ───── formato antigo ─────
same('chave', s.KEY, KEY)
same('favoritos antigos abrem', s.getSaved().fav, ['gracia', 'prato/fideua'])
check('"Já vi" antigo abre', s.getSaved().seen.includes('gracia'))
check('passeio marcado antes vale para o destino', s.getSaved().seen.includes('girona'))
same('ler não grava nada', stored().seen, ['gracia', 'passeio/girona'])
for (const [name, text] of Object.entries({ vazio: null, 'texto estragado': '{x', 'nulo': 'null', lista: '[1]', 'campos errados': '{"fav":1,"seen":{"a":1}}' })) same(`lê ${name}`, s.parseSaved(text), { fav: [], seen: [] })
same('só textos, sem repetir', s.parseSaved('{"fav":["a",1,null,"a"],"seen":["b"]}'), { fav: ['a'], seen: ['b'] })
same('formato com só favoritos', s.parseSaved('{"fav":["a"]}'), { fav: ['a'], seen: [] })
same('guarda o que não conhece', JSON.parse(s.formatSaved({ fav: [], seen: ['a'] }, '{"novo":7,"seen":[]}')), { novo: 7, seen: ['a'], fav: [] })

// ───── marcar e desmarcar ─────
s.setSeen(['sagrada-familia'], true)
check('marca e grava', stored().seen.includes('sagrada-familia'))
s.setSeen(['sagrada-familia'], true)
same('marcar duas vezes não repete', stored().seen.filter((x: string) => x === 'sagrada-familia').length, 1)
s.setSeen(['sagrada-familia'], false)
check('desfaz e grava', !stored().seen.includes('sagrada-familia') && !s.getSaved().seen.includes('sagrada-familia'))
same('desfazer não mexe nos outros', s.getSaved().seen.toSorted(), ['girona', 'gracia', 'passeio/girona'])
s.toggleSaved('seen', 'girona')
check('desmarcar na ficha do destino desmarca o passeio', !stored().seen.some((x: string) => x.includes('girona')))
s.toggleSaved('seen', 'passeio/sitges')
check('marcar o passeio marca o destino', stored().seen.includes('sitges') && stored().seen.includes('passeio/sitges'))
s.toggleSaved('seen', 'sitges')
s.toggleSaved('fav', 'gracia')
same('tira dos favoritos', stored().fav, ['prato/fideua'])
s.toggleSaved('fav', 'gracia')
same('põe nos favoritos, no fim', stored().fav, ['prato/fideua', 'gracia'])
s.setFav('gracia', true)
same('pôr de novo não muda a ordem', stored().fav, ['prato/fideua', 'gracia'])
s.setFav('passeio/girona', true)
check('favoritar o passeio não favorita o destino', !stored().fav.includes('girona'))
s.setFav('passeio/girona', false)

// ───── outra aba ─────
box.set(KEY, JSON.stringify({ fav: [], seen: ['montjuic'] }))
tell('storage', { key: 'outra-coisa' })
check('aviso de outra chave não conta', !s.getSaved().seen.includes('montjuic'))
tell('storage', { key: KEY })
same('aviso da outra aba atualiza', s.getSaved(), { fav: [], seen: ['montjuic'] })
box.set(KEY, JSON.stringify({ fav: ['gracia'], seen: ['montjuic', 'tibidabo'] }))
s.setSeen(['barceloneta'], true)
same('marcar não apaga o que a outra aba gravou antes do aviso', stored(), { fav: ['gracia'], seen: ['montjuic', 'tibidabo', 'barceloneta'] })
box.set(KEY, JSON.stringify({ fav: [], seen: ['gracia'] }))
tell('pageshow', { persisted: true })
same('página que volta da memória relê', s.getSaved().seen, ['gracia'])
box.clear()
tell('storage', { key: null })
same('outra aba apagou tudo', s.getSaved(), { fav: [], seen: [] })

// ───── sem onde guardar ─────
for (const kind of ['cheio', 'bloqueado']) {
  full = kind === 'cheio'; blocked = !full
  s.setSeen(['gracia'], true); s.setSeen(['tibidabo'], true); s.setSeen(['gracia'], false)
  same(`${kind}: continua valendo na página`, s.getSaved().seen, ['tibidabo'])
  full = blocked = false
  s.setSeen(['gracia'], true)
  same(`${kind}: grava tudo quando volta a dar`, stored().seen, ['tibidabo', 'gracia'])
  s.setSeen(['gracia', 'tibidabo'], false)
}

// ───── passeio e destino são o mesmo lugar ─────
same('pares conferem com os passeios', Object.entries(s.samePlace).toSorted(), dayTrips.filter(t => t.place && t.place !== 'mosteiros').map(t => [`passeio/${t.id}`, t.place]).toSorted())
same('cada destino tem um só passeio', new Set(Object.values(s.samePlace)).size, Object.keys(s.samePlace).length)

// ───── progresso por seção ─────
const items = g.seenGroups.flatMap(x => x.items), keys = items.map(i => i.id)
same('nenhum item em duas seções', new Set(keys).size, keys.length)
const sec = (id: string, seen: string[]) => g.progressOf(g.seenGroups.find(x => x.id === id)!.items.map(i => i.id), seen)
same('Barcelona vazia', sec('barcelona', []), { done: 0, total: 22 })
const seen = s.parseSaved('{"seen":["gracia","sagrada-familia","passeio/girona","museu/picasso","nao-existe-mais"]}').seen
same('Barcelona', sec('barcelona', seen).done, 2)
same('Museus', sec('museus', seen).done, 1)
same('Fora: o passeio conta como o destino, uma vez', sec('fora', seen).done, 1)
same('tudo visto', sec('fora', keys), { done: sec('fora', []).total, total: sec('fora', []).total })
check('cada passeio está em Fora de Barcelona, por si ou pelo destino', dayTrips.every(t => { const id = `passeio/${t.id}`; return g.seenGroups[2].items.some(i => i.id === id || i.id === s.samePlace[id]) }))

// ───── progresso por roteiro ─────
const three = g.guideRoutes[0], main = new Set(itineraries.flatMap(d => d.stops.filter(x => x.kind === 'principal').map(x => x.placeId)))
same('três dias: lugares principais, cada um uma vez', g.progressOf(three.places, []), { done: 0, total: main.size })
same('roteiros sem nenhuma ficha (só vilas e pratos)', g.guideRoutes.filter(r => !r.places.length).map(r => r.id), ['roteiro/calcots-e-cava', 'roteiro/delta-do-ebro'])
same('três dias: conta os vistos', g.progressOf(three.places, seen).done, 2)
for (const r of g.guideRoutes) {
  const lost = r.places.filter(p => !keys.includes(p))
  check(`${r.id}: todo lugar pode ser marcado nas listas`, !lost.length, lost.join())
}

// ───── o que ver a seguir ─────
const next = g.nextToSee([])
check('sugere primeiro os três dias', next.length === 6 && next.every(i => three.places.includes(i.id)))
check('não sugere o que já se viu', !g.nextToSee([next[0].id]).some(i => i.id === next[0].id))
same('nada a sugerir quando se viu tudo', g.nextToSee(keys), [])

// ───── favoritos por tipo ─────
const dish = `prato/${dishes[0].id}`
same('sem favoritos, sem grupos', g.favouritesOf([]), [])
same('chave que o guia já não tem não aparece', g.favouritesOf(['nao-existe-mais']), [])
const fav = g.favouritesOf([dish, 'gracia', 'girona', 'passeio/girona', 'tradicao/castells', 'roteiro/cidade-e-mar', 'rota/1', 'tres-dias/2'])
same('grupos na ordem do guia', fav.map(x => [x.id, x.items.length]), [['barcelona', 1], ['fora', 2], ['roteiros', 3], ['elementos', 1], ['pratos', 1]])
const find = (id: string) => g.favouritesOf([id])[0]?.items[0]
same('lugar entra na viagem', find('gracia')?.trip, { to: '/minha-viagem?lugar=gracia', kind: 'lugar' })
same('passeio vira viagem', find('passeio/girona')?.trip, { to: '/minha-viagem?roteiro=girona', kind: 'itinerario' })
check('prato não vai para a viagem', find(dish) && !find(dish)!.trip)
const { startRoutes, places } = await import('./planner/engine.ts')
for (const i of g.favouritesOf([...keys, ...dayTrips.map(t => `passeio/${t.id}`), ...g.guideRoutes.flatMap(r => r.marks)]).flatMap(x => x.items)) if (i.trip) {
  const q = new URL(i.trip.to, 'https://x').searchParams, r = q.get('roteiro')
  check(`${i.id}: o planejador conhece o pedido`, r ? startRoutes.some(x => x.id === r) : q.get('lugar')!.split(',').every(p => places.some(x => x.id === p)))
}

console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
