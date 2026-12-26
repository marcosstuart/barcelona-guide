// Descarrega do Wikimedia Commons as fotografias listadas em photo-picks.json,
// gera as versões em public/images/ e escreve src/data/photos.json.
// Uso: node scripts/fetch-photos.mjs [--force]
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
const force = process.argv.includes('--force')
// --tradicoes: lê scripts/tradition-picks.json e escreve src/data/photos-traditions.json
const trad = process.argv.includes('--tradicoes')
const UA = { 'User-Agent': 'city-guide-photo-fetcher/1.0' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(url) {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(url, { headers: UA }).catch(() => null)
    if (r?.ok) return r
    if (r && r.status !== 429 && r.status < 500) throw new Error(`HTTP ${r.status}: ${url}`)
    const wait = (Number(r?.headers.get('retry-after')) || 20) + 5 + i * 10
    console.log(`HTTP ${r?.status ?? '?'}: nova tentativa em ${wait}s`)
    await sleep(wait * 1000)
  }
  throw new Error(`Sem resposta: ${url}`)
}

const text = (html = '') =>
  html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim()

// Metadados em lotes de 50 títulos; `width` é a largura da versão pedida.
async function info(titles, width) {
  const out = new Map()
  for (let i = 0; i < titles.length; i += 50) {
    const params = new URLSearchParams({
      action: 'query', format: 'json', titles: titles.slice(i, i + 50).join('|'),
      prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: String(width),
      iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist',
    })
    const json = await (await get(`https://commons.wikimedia.org/w/api.php?${params}`)).json()
    const alias = new Map((json.query.normalized ?? []).map((n) => [n.to, n.from]))
    for (const page of Object.values(json.query.pages)) {
      if (page.imageinfo) out.set(alias.get(page.title) ?? page.title, page.imageinfo[0])
    }
    await sleep(3000)
  }
  return out
}

async function write(input, path, width, quality) {
  return sharp(input).rotate().resize({ width, withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true }).toFile(path)
}

const picks = JSON.parse(await fs.readFile(`${root}scripts/${trad ? 'tradition-picks' : 'photo-picks'}.json`, 'utf8'))
const jsonPath = `${root}src/data/${trad ? 'photos-traditions' : 'photos'}.json`
const previous = new Map(
  (existsSync(jsonPath) ? JSON.parse(await fs.readFile(jsonPath, 'utf8')) : []).map((p) => [p.id, p]),
)
await fs.mkdir(`${root}public/images/${trad ? 'traditions' : 'attractions'}`, { recursive: true })

const fileOf = (p) => (p.id === 'home' ? 'images/home' : trad ? `images/traditions/${p.id.replace('tradicao-', '')}` : `images/attractions/${p.id}`)
const done = (p) => !force && previous.get(p.id)?.title === p.title.replace(/^File:/, '') &&
  existsSync(`${root}public/${fileOf(p)}.jpg`) && existsSync(`${root}public/${fileOf(p)}-800.jpg`) && existsSync(`${root}public/${fileOf(p)}-400.jpg`)
const todo = picks.filter((p) => !done(p))
const meta = new Map([
  ...(await info(todo.filter((p) => p.id !== 'home').map((p) => p.title), 1920)),
  ...(await info(todo.filter((p) => p.id === 'home').map((p) => p.title), 3840)),
])

const photos = []
for (const pick of picks) {
  const { id, place, role, title, alt, caption } = pick
  const file = fileOf(pick)
  if (done(pick)) {
    photos.push({ ...previous.get(id), place, role, alt, caption })
    continue
  }
  const ii = meta.get(title)
  const m = ii?.extmetadata
  if (!m?.LicenseShortName || !m.Artist) {
    console.log(`IGNORADA (sem dados): ${id} ${title}`)
    continue
  }
  const source = Buffer.from(await (await get(ii.thumburl ?? ii.url)).arrayBuffer())
  const home = id === 'home'
  const large = await write(source, `${root}public/${file}.jpg`, home ? 2400 : 1600, 74)
  await write(source, `${root}public/${file}-800.jpg`, 800, 70)
  await write(source, `${root}public/${file}-400.jpg`, 400, 74)
  if (home) {
    await sharp(source).rotate().resize(1200, 630, { fit: 'cover' })
      .jpeg({ quality: 76, mozjpeg: true }).toFile(`${root}public/images/og.jpg`)
  }
  const license = text(m.LicenseShortName.value)
  photos.push({
    id, place, role, file, width: large.width, height: large.height, alt, caption,
    title: title.replace(/^File:/, ''), author: text(m.Artist.value), license,
    licenseUrl: m.LicenseUrl?.value ?? (/public domain/i.test(license)
      ? 'https://creativecommons.org/publicdomain/mark/1.0/' : ii.descriptionurl),
    source: ii.descriptionurl,
  })
  await fs.writeFile(jsonPath, JSON.stringify([...photos, ...[...previous.values()].filter((p) => !photos.some((q) => q.id === p.id))], null, 2) + '\n')
  console.log(`ok ${id}`)
  await sleep(1500)
}

// Ordem final: home, depois os locais pela ordem do guia, com o hero primeiro.
const { attractions } = await import(`${root}src/data/attractions.ts`)
const order = ['home', ...attractions.map((a) => a.id)]
if (!trad) photos.sort((a, b) => order.indexOf(a.place) - order.indexOf(b.place) || (b.role === 'hero') - (a.role === 'hero'))
await fs.writeFile(jsonPath, JSON.stringify(photos, null, 2) + '\n')
console.log(`${photos.length} fotografias em ${jsonPath.replace(root, '')}`)
