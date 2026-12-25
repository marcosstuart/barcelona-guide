/** Depois de "vite build": cria um HTML por rota para o GitHub Pages responder 200 a ligações diretas. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { attractions } from '../src/data/attractions.ts'
import { beyond, regionCategories } from '../src/data/beyond.ts'
import { traditions } from '../src/data/traditions.ts'
import { beyondRoutes } from '../src/data/beyond-routes.ts'
import { itineraries } from '../src/data/itineraries.ts'
import { dayTrips } from '../src/data/day-trips.ts'
import { trips } from '../src/data/trips.ts'
import type { Photo, Place } from '../src/data/types.ts'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const site = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '')
const BRAND = 'Barcelona, The City Guide'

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
    title: 'Barcelona — The City Guide',
    description: 'Um guia para os amigos que nos visitam: 22 lugares em Barcelona, três dias organizados e a Catalunha em volta.',
  },
  page('lugares', 'Lugares', 'Os 22 lugares do guia de Barcelona, por categoria e por tema.'),
  page('mapa', 'Mapa', 'Os lugares do guia no mapa de Barcelona.'),
  page('tres-dias', '3 dias em Barcelona', 'Três itinerários para conhecer o centro histórico, o Modernismo e Montjuïc.'),
  ...itineraries.map((it) => page(`tres-dias/${it.day}`, `Dia ${it.day}: ${it.title}`, summary(it.description))),
  ...attractions.map((a) => placePage('lugar', a)),
  { ...page('chegar', 'Do aeroporto a casa', 'Como chegar de ônibus, táxi ou Uber.'), hidden: true },
  page('passeios', 'Passeios de um dia', 'Passeios de ida e volta a partir de Barcelona, com programação, transporte e alternativa para a chuva.'),
  ...dayTrips.map((t) => {
    const hero = photos.find((f) => f.id === t.cover || (f.place === t.cover && f.role === 'hero'))
    return { ...page(`passeios/${t.id}`, t.title, summary(t.summary)), image: hero && `${hero.file}.jpg`, alt: hero?.alt }
  }),
  page('roteiros', 'Roteiros', 'De um fim de semana a sete dias: Barcelona, mar, montanha, festas e comida, com partida e chegada a casa.'),
  ...trips.map((t) => {
    const hero = photos.find((f) => f.id === t.cover || (f.place === t.cover && f.role === 'hero'))
    return { ...page(`roteiros/${t.id}`, t.title, summary(`${t.days.length} dias. ${t.summary}`)), image: hero && `${hero.file}.jpg`, alt: hero?.alt }
  }),
  page('minha-viagem', 'Minha viagem', 'Monte a sua viagem com os lugares do guia, guarde no seu aparelho e compartilhe por link.'),
  { ...page('minha-viagem/viagem', 'Sua viagem', 'Uma viagem montada com os lugares do guia, dia a dia.'), hidden: true },
  page('comida', 'Gastronomia catalã', 'O que comer, beber e provar na Catalunha, por época e por região.'),
  page('comida/pratos', 'Pratos e tradições', 'Do pa amb tomàquet aos calçots: o que é, onde provar e quando.'),
  page('comida/regioes', 'Especialidades por região', 'O que provar na Costa Brava, em Girona, Tarragona, no Delta do Ebro, em Lleida e nos Pireneus.'),
  page('comida/despensa', 'Produtos, bebidas e doces', 'Produtos locais, cava, vinhos, vermute, ratafia e doces tradicionais.'),
  page('tradicoes', 'Tradições e cultura popular', 'Castells, gegants, correfocs, sardana, Tió de Nadal: o que a Catalunha celebra, de onde vem e onde ver.'),
  ...traditions.map((t) => {
    const hero = photos.find((f) => f.id === `tradicao-${t.id}`)
    return { ...page(`tradicoes/${t.id}`, t.name, t.resumo), image: hero && `${hero.file}.jpg`, alt: hero?.alt }
  }),
  page('dicas', 'Dicas práticas', 'Como organizar as visitas, reservas, transportes, segurança e gastronomia em Barcelona.'),
  page('creditos', 'Créditos', 'Créditos das fotografias, dos mapas e dos percursos usados no guia.'),
  ...(beyond.length
    ? [page('catalunha', 'Além de Barcelona', 'Vinte destinos, dez festas e tradições e nove rotas na Catalunha.'), page('catalunha/mapa', 'Mapa da Catalunha', 'Destinos e festas da Catalunha no mapa.'), page('catalunha/calendario', 'Calendário de festas', 'As festas da Catalunha, de janeiro a dezembro, com datas habituais.'), page('catalunha/rotas', 'Rotas na Catalunha', 'Nove propostas de rotas a partir de Barcelona, com mapa, duração e transporte.'),
        ...regionCategories.map((c) => page(`catalunha/categoria/${c.id}`, c.title, `${c.title}: ${beyond.filter((b) => b.categories.includes(c.id)).map((b) => b.name.split(' — ')[0]).join(', ')}.`)),
        ...beyondRoutes.map((r) => page(`catalunha/rotas/${r.n}`, r.title, `${r.duration}. ${r.transport}. ${r.steps[0]}`)),
        ...beyond.map((b) => placePage('catalunha', b))]
    : []),
]

if (!existsSync(join(dist, 'images/og.jpg'))) console.warn('Aviso: falta public/images/og.jpg (imagem de partilha).')

/** Endereço público de uma rota; com barra final, como o GitHub Pages a serve. */
const url = (route: string) => `${site}/${route ? route + '/' : ''}`

function render(p: Page) {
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
  const noscript = `<noscript><h1>${escape(p.title)}</h1><p>${escape(p.description)}</p></noscript>`
  // Funções em replace: o texto pode conter "$".
  return shell
    .replace(META, () => `<!--meta-->\n    ${head.join('\n    ')}\n    <!--/meta-->`)
    .replace('</body>', () => `${noscript}\n  </body>`)
}

function write(file: string, content: string) {
  const path = join(dist, file)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

for (const p of pages) write(join(p.route, 'index.html'), render(p))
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
console.log(`Prerender: ${pages.length} páginas${site ? '' : ' (sem SITE_URL: sem canonical, og:image nem sitemap)'}.`)
