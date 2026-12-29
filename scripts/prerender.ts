/**
 * Depois de "vite build": cria um HTML por rota, já com o texto da página, para o GitHub Pages responder 200 a ligações
 * diretas e o conteúdo aparecer antes de o JavaScript carregar.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { attractions } from '../src/data/attractions.ts'
import { beyond, regionCategories } from '../src/data/beyond.ts'
import { traditions } from '../src/data/traditions.ts'
import { beyondRoutes } from '../src/data/beyond-routes.ts'
import { itineraries } from '../src/data/itineraries.ts'
import { dayTrips } from '../src/data/day-trips.ts'
import { trips } from '../src/data/trips.ts'
import { agenda } from '../src/agenda.ts'
import { agendaPhotos } from '../src/agenda-view.ts'
import { inventario } from './inventario-comecar.ts'
import type { Photo, Place } from '../src/data/types.ts'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const site = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '')
const BRAND = 'Guia de Barcelona e Catalunha'

const shell = readFileSync(join(dist, 'index.html'), 'utf8')
const META = /<!--meta-->[\s\S]*?<!--\/meta-->/
if (!META.test(shell)) throw new Error('dist/index.html não tem os marcadores <!--meta--> e <!--/meta-->.')
const photos: Photo[] = ['photos.json', 'photos-beyond.json', 'photos-food.json', 'photos-daytrips.json', 'photos-traditions.json'].flatMap((f) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8')))

type Page = { route: string; title: string; description: string; image?: string; alt?: string; hidden?: true }

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** Texto simples (sem ligações markdown), cortado numa palavra. */
function summary(text: string, max = 160) {
  const plain = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  if (plain.length <= max) return plain
  return plain.slice(0, plain.lastIndexOf(' ', max - 1)).replace(/[\s,;:.]+$/, '') + '…'
}

function placePage(base: string, p: Place): Page {
  const hero = photos.find((f) => f.place === p.id && f.role === 'hero')
  return {
    route: `${base}/${p.id}`,
    title: `${p.name} — ${BRAND}`,
    description: summary(p.description[0] ?? p.name),
    image: hero && `${hero.file}.jpg`,
    alt: hero?.alt,
  }
}

const page = (route: string, name: string, description: string): Page => ({ route, title: `${name} — ${BRAND}`, description })

const pages: Page[] = [
  {
    route: '',
    title: BRAND,
    description: 'Um guia para os amigos que nos visitam: 22 lugares em Barcelona, três dias organizados e a Catalunha em volta.',
  },
  page('ver', 'O que ver', 'Por onde começar: Barcelona, museus, passeios e destinos fora da cidade, e festas.'),
  page('fora', 'Fora de Barcelona', 'Passeios de um dia e destinos na Catalunha, com ou sem carro.'),
  { ...page('agenda', 'Agenda', 'O que acontece em Barcelona, dia a dia: feiras, festas, música, teatro e exposições, hoje, no fim de semana ou no dia que você escolher.'), hidden: true },
  // Uma página por atividade da lista, para o link enviado abrir com o nome e a imagem. Saem da lista, saem daqui: o aplicativo diz que já terminou (404.html).
  ...agenda.events.map((e) => {
    const p = agendaPhotos[e.id]
    return { ...page(`agenda/${e.id}`, `${e.title}, na Agenda`, summary(e.text)), hidden: true as const, ...(p && p.tipo !== 'sem-foto' && { image: p.tipo === 'divulgacao' ? p.arquivo : p.grande, alt: p.tipo === 'divulgacao' ? `Imagem de divulgação de ${e.title}` : undefined }) }
  }),
  // Endereços de antes: a Agenda em hoje e por distância.
  { ...page('hoje', 'Agenda de hoje', 'O que acontece hoje em Barcelona.'), hidden: true },
  { ...page('perto', 'Agenda perto de você', 'O que acontece em Barcelona, do mais perto ao mais longe.'), hidden: true },
  { ...page('aberto-hoje', 'Abertos hoje', 'O que está aberto, o que é grátis e o que acontece hoje em Barcelona.'), hidden: true },
  { ...page('lugares-perto', 'Lugares perto', 'Os lugares do guia, do mais perto ao mais longe.'), hidden: true },
  page('lugares', 'Barcelona, 22 lugares', 'Os 22 lugares do guia de Barcelona, por categoria e por tema.'),
  page('mapa', 'Mapa', 'Os lugares do guia no mapa de Barcelona.'),
  page('tres-dias', 'Barcelona em três dias', 'Três dias prontos para conhecer o centro histórico, o Modernismo e Montjuïc.'),
  ...itineraries.map((it) => page(`tres-dias/${it.day}`, `Dia ${it.day}: ${it.title}`, summary(it.description))),
  ...attractions.map((a) => placePage('lugar', a)),
  { ...page('chegar', 'Do aeroporto a casa', 'Como chegar de ônibus, táxi ou Uber.'), hidden: true },
  page('passeios', 'Passeios', 'Passeios de ida e volta a partir de Barcelona, com programação, transporte e alternativa para a chuva.'),
  ...dayTrips.map((t) => {
    const hero = photos.find((f) => f.id === t.cover || (f.place === t.cover && f.role === 'hero'))
    return { ...page(`passeios/${t.id}`, `${t.title}, passeio de um dia`, summary(t.summary)), image: hero && `${hero.file}.jpg`, alt: hero?.alt }
  }),
  page('roteiros', 'Roteiros prontos', 'De um fim de semana a sete dias: Barcelona, mar, montanha, festas e comida, com partida e chegada a casa.'),
  ...trips.map((t) => {
    const hero = photos.find((f) => f.id === t.cover || (f.place === t.cover && f.role === 'hero'))
    return { ...page(`roteiros/${t.id}`, t.title, summary(`${t.days.length} dias. ${t.summary}`)), image: hero && `${hero.file}.jpg`, alt: hero?.alt }
  }),
  page('minha-viagem', 'Minha viagem', 'Monte a sua viagem com os lugares do guia, guarde no seu aparelho e compartilhe por link.'),
  { ...page('minha-viagem/viagem', 'Sua viagem', 'Uma viagem montada com os lugares do guia, dia a dia.'), hidden: true },
  page('museus', 'Museus de Barcelona', 'Os museus de Barcelona: o que ver, preços, horários, dias de entrada gratuita e mapa.'),
  // A página de favoritos entra aqui assim que existir.
  ...(existsSync(join(root, 'src/pages/Favorites.tsx')) ? [page('favoritos', 'Favoritos', 'Os lugares, passeios, roteiros e pratos que você marcou neste aparelho.')] : []),
  page('ja-vi', 'Já vi', 'Tudo o que o guia tem para ver e provar, para marcar no aparelho e saber o que falta.'),
  { ...page('andamento', 'Roteiro em andamento', 'O roteiro que você começou, parada a parada.'), hidden: true },
  { ...page('onde-comer', 'Onde comer', 'Os restaurantes escolhidos pelo guia. Em preparação.'), hidden: true },
  page('comida', 'Comida local', 'O que comer, beber e provar na Catalunha, por época e por região.'),
  page('comida/pratos', 'Pratos e doces', 'Do pa amb tomàquet aos calçots, mais os doces tradicionais: o que é, onde provar e quando.'),
  page('comida/regioes', 'Especialidades por região', 'O que provar na Costa Brava, em Girona, Tarragona, no Delta do Ebro, em Lleida e nos Pireneus.'),
  page('comida/despensa', 'Produtos e bebidas', 'Produtos locais, cava, vinhos, vermute e ratafia.'),
  page('festas', 'Festas', 'Castells, gegants, correfocs, sardana, Tió de Nadal: o que a Catalunha celebra, de onde vem e onde ver.'),
  ...traditions.map((t) => {
    const hero = photos.find((f) => f.id === `tradicao-${t.id}`)
    return { ...page(`festas/${t.id}`, t.name, t.resumo), image: hero && `${hero.file}.jpg`, alt: hero?.alt }
  }),
  { ...page('buscar', 'Buscar', 'Busca em lugares, passeios, roteiros, trilhas, festas, comida e tradições do guia.'), hidden: true },
  page('dicas', 'Dicas práticas', 'Como organizar as visitas, reservas, transportes, segurança e gastronomia em Barcelona.'),
  page('creditos', 'Créditos', 'Créditos das fotografias, dos mapas e dos percursos usados no guia.'),
  ...(beyond.length
    ? [page('catalunha', 'Catalunha', 'Vinte destinos, dez festas e tradições e nove roteiros na Catalunha.'), page('catalunha/mapa', 'Mapa da Catalunha', 'Destinos e festas da Catalunha no mapa.'), page('catalunha/calendario', 'Calendário de festas', 'As festas da Catalunha, de janeiro a dezembro, com datas habituais.'), page('catalunha/rotas', 'Roteiros na Catalunha', 'Nove propostas de roteiros a partir de Barcelona, com mapa, duração e transporte.'),
        ...regionCategories.map((c) => page(`catalunha/categoria/${c.id}`, c.title, `${c.title}: ${beyond.filter((b) => b.categories.includes(c.id)).map((b) => b.name.split(' — ')[0]).join(', ')}.`)),
        ...beyondRoutes.map((r) => page(`catalunha/rotas/${r.n}`, `${r.title}, roteiro na Catalunha`, `${r.duration}. ${r.transport}. ${r.steps[0]}`)),
        ...beyond.map((b) => placePage('catalunha', b))]
    : []),
]

/** Endereços antigos ou alternativos: [de, para]. O aplicativo leva os filtros e a âncora (Moved, em App.tsx); sem JavaScript, a própria página redireciona. */
const moved: [string, string][] = [
  ['comer', 'comida'], ...['pratos', 'regioes', 'despensa'].map((x): [string, string] => [`comer/${x}`, `comida/${x}`]),
  ['tradicoes', 'festas'], ...traditions.map((t): [string, string] => [`tradicoes/${t.id}`, `festas/${t.id}`]),
]

if (!existsSync(join(dist, 'images/og.jpg'))) console.warn('Aviso: falta public/images/og.jpg (imagem de partilha).')

/** Endereço público de uma rota; com barra final, como o GitHub Pages a serve. */
const url = (route: string) => `${site}/${route ? route + '/' : ''}`

/* O mesmo aplicativo, compilado para correr aqui. */
const serverDir = join(root, 'node_modules/.prerender')
await build({ root, logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: serverDir, emptyOutDir: true, manifest: false, copyPublicDir: false } })
const app = (await import(`${pathToFileURL(join(serverDir, 'entry-server.js')).href}?${Date.now()}`)) as { render: (path: string) => Promise<string> }

/* Arquivos de que cada página precisa, segundo o manifesto do Vite. */
type Chunk = { file: string; css?: string[]; imports?: string[]; assets?: string[] }
const manifestFile = join(dist, '.vite/manifest.json')
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8')) as Record<string, Chunk>
const base = /<script type="module"[^>]* src="(.*?)assets\//.exec(shell)?.[1] ?? '/'
const sources: [RegExp, string][] = [
  [/^$/, 'Home'], [/^(ver|fora)$/, 'Ver'], [/^(hoje|agenda|perto)$/, 'AgendaPage'], [/^agenda\//, 'AgendaEvent'], [/^(aberto-hoje|lugares-perto)$/, 'Today'], [/^favoritos$/, 'Favorites'], [/^lugares$/, 'Explore'], [/^(catalunha\/)?mapa$/, 'MapPage'], [/^tres-dias/, 'Days'], [/^lugar\//, 'PlacePage'], [/^chegar$/, 'Arrive'], [/^passeios/, 'DayTrips'], [/^roteiros/, 'Trips'],
  [/^minha-viagem$/, 'MyTrips'], [/^minha-viagem\//, 'MyTrip'], [/^comida/, 'Food'], [/^onde-comer$/, 'OndeComer'], [/^andamento$/, 'Run'], [/^museus$/, 'Museums'], [/^ja-vi$/, 'Seen'], [/^festas/, 'Traditions'], [/^dicas$/, 'Tips'], [/^buscar$/, 'Search'], [/^creditos$/, 'Credits'], [/^catalunha($|\/(categoria|rotas|calendario))/, 'Beyond'], [/^catalunha\//, 'PlacePage'],
]
function links(route: string) {
  const js = new Set<string>(), css = new Set<string>()
  const walk = (key: string) => {
    const c = manifest[key]
    if (!c) throw new Error(`Prerender: "${key}" não está no manifesto do Vite.`)
    if (js.has(c.file)) return
    js.add(c.file)
    c.css?.forEach((f) => css.add(f))
    c.imports?.forEach(walk)
  }
  const source = sources.find(([re]) => re.test(route))
  if (!source) throw new Error(`Prerender: falta dizer que página atende "${route}".`)
  walk(`src/pages/${source[1]}.tsx`)
  if (source[1] === 'PlacePage') {
    const key = Object.keys(manifest).find((k) => k.endsWith(`virtual:ficha/${route.split('/')[1]}`))
    if (key) walk(key)
  }
  const [area, id, sub] = route.split('/')
  const story = area === 'passeios' ? `passeio-${id}` : area === 'roteiros' ? `roteiro-${id}` : area === 'tres-dias' ? `dias-${id ?? 1}` : id === 'rotas' && sub ? `rota-${sub}` : ''
  const key = story && Object.keys(manifest).find((k) => k.endsWith(`virtual:historia/${story}`))
  if (key) walk(key)
  const fonts = Object.values(manifest).flatMap((c) => c.assets ?? []).concat(Object.values(manifest).map((c) => c.file)).filter((f) => /(bodoni-moda-latin-opsz|instrument-sans-latin-wght)-normal-/.test(f))
  return [
    ...[...new Set(fonts)].map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${f}" />`),
    ...[...css].filter((f) => !shell.includes(f)).map((f) => `<link rel="stylesheet" crossorigin href="${base}${f}" />`),
    ...[...js].filter((f) => !shell.includes(f)).map((f) => `<link rel="modulepreload" fetchpriority="low" crossorigin href="${base}${f}" />`),
  ]
}
/** Páginas que dependem do que está no aparelho (o planejador) ou que não devem ter o texto no HTML (o endereço de casa e as distâncias a partir dela). */
const clientOnly = /^(minha-viagem|andamento|chegar|hoje|agenda|perto|aberto-hoje|lugares-perto)/

async function render(p: Page) {
  const image = site ? `${site}/${p.image ?? 'images/og.jpg'}` : ''
  const meta = (attr: 'name' | 'property', key: string, value: string) => `<meta ${attr}="${key}" content="${escape(value)}" />`
  const head = [
    `<title>${escape(p.title)}</title>`,
    meta('name', 'description', p.description),
    p.hidden && meta('name', 'robots', 'noindex, nofollow'),
    // Política de conteúdo: só o próprio site, mais os mosaicos do OpenStreetMap nos mapas.
    `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: https://tile.openstreetmap.org; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'" />`,
    meta('name', 'referrer', 'strict-origin-when-cross-origin'),
    site && `<link rel="canonical" href="${escape(url(p.route))}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:locale', 'pt_BR'),
    meta('property', 'og:site_name', BRAND),
    meta('property', 'og:title', p.title),
    meta('property', 'og:description', p.description),
    site && meta('property', 'og:url', url(p.route)),
    image && meta('property', 'og:image', image),
    image && p.alt && meta('property', 'og:image:alt', p.alt),
    meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary'),
    meta('name', 'twitter:title', p.title),
    meta('name', 'twitter:description', p.description),
    image && meta('name', 'twitter:image', image),
  ].filter(Boolean)
  let body = clientOnly.test(p.route) ? '' : await app.render(p.route)
  // O React põe os pedidos antecipados de imagem no começo do texto; o lugar deles é o <head>.
  const early = body.match(/^(?:<link [^>]*>)+/)?.[0] ?? ''
  body = body.slice(early.length)
  const extra = [early, ...links(p.route)].filter(Boolean).join('\n    ')
  const noscript = body ? '<noscript><p>Os mapas, os filtros e o planejador precisam de JavaScript.</p></noscript>' : `<noscript><h1>${escape(p.title)}</h1><p>${escape(p.description)}</p><p>Esta página precisa de JavaScript.</p></noscript>`
  // Funções em replace: o texto pode conter "$". A foto de capa vem antes do JavaScript, que só torna a página interativa.
  return (body ? shell.replace('<script type="module"', '<script type="module" fetchpriority="low"') : shell)
    .replace(META, () => `<!--meta-->\n    ${head.join('\n    ')}\n    <!--/meta-->`)
    .replace('</head>', () => `  ${extra}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>\n    ${noscript}`)
}

function write(file: string, content: string) {
  const path = join(dist, file)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

for (const p of pages) write(join(p.route, 'index.html'), await render(p))
for (const [from, to] of moved) {
  const head = `<title>${BRAND}</title>\n    <meta name="robots" content="noindex" />${site ? `\n    <link rel="canonical" href="${escape(url(to))}" />` : ''}\n    <noscript><meta http-equiv="refresh" content="0; url=${base}${to}/" /></noscript>`
  write(join(from, 'index.html'), shell.replace(META, () => `<!--meta-->\n    ${head}\n    <!--/meta-->`))
}
write('404.html', shell)
write('.nojekyll', '')
write('robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`)
if (site)
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .filter((p) => !p.hidden)
      .map((p) => `  <url><loc>${escape(url(p.route))}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
  )
// Molde das fichas, conferido no que o visitante recebe: toda página com «Informações práticas» (ficha, passeio ou roteiro)
// abre com o quadro de quatro respostas e não traz o bloco prático antigo. Sem isso, a publicação para.
{
  const fora: string[] = []
  for (const p of pages) {
    const html = readFileSync(join(dist, p.route, 'index.html'), 'utf8')
    if (!html.includes('<section id="informacoes"')) continue
    const quadro = html.match(/<div class="md-quadro">.*?<\/div>/s)?.[0] ?? ''
    if ((quadro.match(/<a href="#/g) ?? []).length !== 4 || html.includes('class="info"')) fora.push(p.route || '/')
  }
  if (fora.length) { console.error(`Fora do molde das fichas (${fora.length}): ${fora.join(', ')}`); process.exit(1) }
}
// Trava do «Começar o roteiro»: toda página do inventário sai com o botão, o primeiro da linha de ações do cabeçalho.
{
  const fora = inventario.filter(x => !/<div class="acts"><button type="button" class="btn">(?:<svg.*?<\/svg>)?Começar o roteiro<\/button>/s.test(existsSync(join(dist, x.url, 'index.html')) ? readFileSync(join(dist, x.url, 'index.html'), 'utf8') : '')).map(x => x.url)
  if (fora.length) { console.error(`Sem o botão «Começar o roteiro» no lugar certo (${fora.length}): ${fora.join(', ')}`); process.exit(1) }
}
rmSync(join(dist, '.vite'), { recursive: true, force: true })
console.log(`Prerender: ${pages.length} páginas e ${moved.length} endereços antigos${site ? '' : ' (sem SITE_URL: sem canonical, og:image nem sitemap)'}.`)
