/** Testes da busca, com os textos do guia. O índice usa os módulos do Vite, por isso é ele que o carrega. Executar: node src/search.test.ts */
import { createServer } from 'vite'

const server = await createServer({ configFile: new URL('../vite.config.ts', import.meta.url).pathname.replaceAll('%20', ' '), appType: 'custom', logLevel: 'error', server: { middlewareMode: true, watch: null, ws: false } })
const { find, search, inPage } = await server.ssrLoadModule('/src/search-index.ts') as typeof import('./search-index')
const { filters } = await server.ssrLoadModule('/src/filters.ts') as typeof import('./filters')

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail: unknown = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name}`, detail) } }
type Hit = ReturnType<typeof search>[number]
const titles = (list: Hit[], n = 8) => list.slice(0, n).map(h => h.title)
const marked = (h: Hit) => h.excerpt.filter(p => p.mark).map(p => p.text)
const show = (q: string) => { const r = find(q); console.log(`  “${q}”: ${r.main.length} resultados, ${r.cited.length} só citam, ${r.shortcuts.length} atalhos. Primeiros: ${titles(r.main, 6).join(' | ')}`); return r }

// ───── grátis: só o que o dado diz ─────
for (const q of ['Grátis', 'gratis', 'de graça', 'entrada gratuita']) {
  const r = show(q)
  check(`${q}: tem resultados`, r.main.length > 20, r.main.length)
  check(`${q}: todos grátis pelo dado`, r.main.every(h => h.key && filters.gratis.test(h.key) === true), r.main.filter(h => !filters.gratis.test(h.key!)).map(h => h.title))
  check(`${q}: nenhum pago`, !r.main.some(h => /Sagrada|Park Güell|Batlló|Pedrera|Camp Nou|Figueres/.test(h.title)))
  check(`${q}: atalho para a lista filtrada`, r.shortcuts[0].to === '/lugares?gratis=1', r.shortcuts)
  check(`${q}: sem citações soltas`, r.cited.length === 0)
}

// ───── Dalí ─────
const alike = JSON.stringify(titles(find('Dalí').main, 50))
for (const q of ['Dalí', 'dali', 'Dali', 'DALÍ', 'dalí']) {
  const r = show(q), all = [...r.main, ...r.cited]
  check(`${q}: Figueres primeiro`, /^Figueres/.test(r.main[0].title), titles(r.main))
  check(`${q}: Cadaqués e Portlligat no alto`, titles(r.main, 6).some(t => /^Cadaqués, Portlligat/.test(t)), titles(r.main))
  check(`${q}: nunca a palavra "dali"`, all.every(h => marked(h).every(m => /^dalí/i.test(m))), all.flatMap(marked).filter(m => !/^dalí/i.test(m)))
  check(`${q}: todos falam de Dalí`, all.every(h => /dalí/i.test([h.title, h.sub, ...h.tags ?? [], ...h.lines].join(' '))))
  check(`${q}: a mesma lista`, JSON.stringify(titles(r.main, 50)) === alike)
}
check('Púbol acha o castelo', [...find('pubol').main, ...find('pubol').cited].length > 0)
check('mares: o Museu Marès, não os mares', /Marès/.test(find('mares').main[0]?.title), titles(find('mares').main))

// ───── gaudi ─────
{
  const r = show('gaudi')
  check('gaudi: igual com acento', JSON.stringify(titles(r.main, 99)) === JSON.stringify(titles(find('Gaudí').main, 99)))
  for (const t of ['Sagrada Família', 'Park Güell', 'Casa Batlló', 'La Pedrera (Casa Milà)']) check(`gaudi: ${t} nos resultados`, titles(r.main, 10).includes(t), titles(r.main, 10))
  const item = r.main.findIndex(h => h.part), page = r.main.findLastIndex(h => !h.part)
  check('gaudi: páginas antes dos itens', item < 0 || item > page, [item, page])
  check('gaudi: o que só cita vai à parte', r.cited.length > 0 && r.cited.every(h => !/gaud[ií]/i.test(h.title) || h.part))
}

// ───── crianças ─────
for (const q of ['criancas', 'com crianças', 'família']) {
  const r = show(q)
  check(`${q}: só o que o dado diz`, r.main.filter(h => h.title !== 'Sagrada Família').every(h => filters.criancas.test(h.key!) === true))
  check(`${q}: atalho`, r.shortcuts[0].to === '/lugares?criancas=1')
  check(`${q}: a frase do guia aparece`, r.main.every(h => h.excerpt.length > 0 && h.excerpt[0].text.length > 5))
}
check('família: a Sagrada Família também', find('família').main[0].title === 'Sagrada Família')
check('sagrada familia: é o lugar, não o filtro', find('sagrada familia').main[0].title === 'Sagrada Família' && !find('sagrada familia').meaning)

// ───── chuva, barato, perto, vista, museu, praia ─────
{
  const rain = show('chuva'), cheap = show('barato'), near = show('perto'), view = show('vista'), museum = show('museu'), beach = show('praia')
  check('chuva: pelo dado', rain.main.every(h => filters.coberto.test(h.key!) === true) && rain.shortcuts[0].to === '/lugares?coberto=1')
  check('barato: pelo dado', cheap.main.every(h => filters.ate15.test(h.key!) === true) && cheap.shortcuts[0].to === '/lugares?ate15=1')
  check('perto: por distância, sem endereço', near.main.length > 5 && near.main.every(h => /^A cerca de .+ de casa, em linha reta\.$/.test(h.excerpt[0].text)))
  check('vista: mirantes', titles(view.main, 20).includes('Bunkers del Carmel (Turó de la Rovira)') && view.shortcuts[0].to === '/lugares?tema=mirantes')
  check('museu: atalho e museus no alto', museum.shortcuts[0].to === '/museus' && titles(museum.main, 5).every(t => /museu|mnac/i.test(t)), titles(museum.main))
  check('praia: atalhos', beach.shortcuts.length === 2 && beach.main.length > 3)
  const both = show('museu grátis'), kidsRain = show('chuva com crianças')
  check('museu grátis: cruza a palavra e o dado', both.main.length > 0 && both.main.every(h => filters.gratis.test(h.key!)), titles(both.main))
  check('chuva com crianças: os dois dados', kidsRain.main.length > 0 && kidsRain.main.every(h => filters.coberto.test(h.key!) && filters.criancas.test(h.key!)))
  check('perto de girona: não é perto de casa', !find('perto de girona').meaning && find('perto de girona').main[0]?.title === 'Girona', titles(find('perto de girona').main))
}

// ───── palavras curtas e pedaços ─────
{
  const two = show('ba'), el = show('el'), mar = show('mar')
  check('ba: pedaço de palavra não acha nada', !two.main.length && !two.cited.length, titles(two.main))
  check('el: só nomes', el.cited.length === 0 && el.main.every(h => /(^|[^\p{L}])el([^\p{L}]|$)/iu.test(h.title)), titles(el.main, 30))
  check('mar: palavra inteira', [...mar.main, ...mar.cited].every(h => marked(h).every(m => /^mar(es|s)?$/i.test(m))), [...mar.main, ...mar.cited].flatMap(marked).filter(m => !/^mar(es|s)?$/i.test(m)))
  check('barcel: começo do nome serve enquanto se digita', find('barcel').main.length > 0)
  check('igreja ≠ meio de palavra', [...find('rambla').main, ...find('rambla').cited].every(h => marked(h).every(m => /^ramblas?$/i.test(m))))
  for (const [q, first] of [['sitges', 'Sitges'], ['montjuic', 'Montjuïc'], ['park guell', 'Park Güell'], ['Teatro-Museu Dalí', 'Teatro-Museu Dalí'], ['praia de sitges', 'Sitges'], ['picasso', 'Museu Picasso'], ['história da catalunha', undefined]] as const) check(`${q}: primeiro resultado`, first ? find(q).main[0]?.title.startsWith(first) : find(q).main.length + find(q).cited.length > 0, titles(find(q).main, 4))
  check('paella: o guia só a cita, e diz onde', !find('paella').main.length && find('paella').cited.length > 0)
  check('vazio', !find('').main.length && !find('   ').main.length && !find('!?').main.length)
}

// ───── listas de cada seção ─────
check('lista: Dalí em Figueres e não em qualquer "dali"', inPage('/catalunha/figueres', 'dali') && inPage('/catalunha/cadaques', 'Dalí'))
check('nenhum resultado traz o número da rua de casa', ['perto', 'casa', 'diputacio'].every(q => [...find(q).main, ...find(q).cited].every(h => !h.lines.join().includes('218,'))))

await server.close()
console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
