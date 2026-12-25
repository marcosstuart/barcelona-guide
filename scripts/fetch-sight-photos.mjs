// Fotos dos itens de "O que ver". Lê scripts/sight-picks/<ficha>.json ([{slug,title,alt,caption}]),
// grava public/images/sights/<ficha>/<slug>.jpg e <slug>-400.jpg e junta os metadados em src/data/photos-sights.json.
// Uso: node scripts/fetch-sight-photos.mjs <ficha> [--force]
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
const [place] = process.argv.slice(2)
const force = process.argv.includes('--force')
if (!place) throw new Error('Uso: node scripts/fetch-sight-photos.mjs <ficha> [--force]')
const UA = { 'User-Agent': 'city-guide-photos/1.0' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const jsonPath = `${root}src/data/photos-sights.json`
const load = async () => (existsSync(jsonPath) ? JSON.parse(await fs.readFile(jsonPath, 'utf8')) : [])

async function get(url) {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(url, { headers: UA }).catch(() => null)
    if (r?.ok) return r
    if (r && r.status !== 429 && r.status < 500) throw new Error(`HTTP ${r.status}: ${url}`)
    await sleep(((Number(r?.headers.get('retry-after')) || 10) + i * 10) * 1000)
  }
  throw new Error(`Sem resposta: ${url}`)
}
const text = (html = '') =>
  html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim()

const picks = JSON.parse(await fs.readFile(`${root}scripts/sight-picks/${place}.json`, 'utf8'))
await fs.mkdir(`${root}public/images/sights/${place}`, { recursive: true })
const old = new Map((await load()).map((p) => [p.id, p]))
const done = []
for (const { slug, title, alt, caption } of picks) {
  const id = `sight-${place}-${slug}`
  const file = `images/sights/${place}/${slug}`
  const name = title.replace(/^File:/, '')
  if (!force && old.get(id)?.title === name && existsSync(`${root}public/${file}.jpg`) && existsSync(`${root}public/${file}-400.jpg`)) {
    done.push({ ...old.get(id), alt, caption })
    continue
  }
  const params = new URLSearchParams({ action: 'query', format: 'json', titles: `File:${name}`, prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '1000' })
  const json = await (await get(`https://commons.wikimedia.org/w/api.php?${params}`)).json()
  const ii = Object.values(json.query.pages)[0].imageinfo?.[0]
  const m = ii?.extmetadata
  const license = text(m?.LicenseShortName?.value)
  const author = text(m?.Artist?.value)
  if (!author || !/^(CC BY|CC BY-SA|CC0|Public domain)/i.test(license)) {
    console.log(`IGNORADA (sem autor ou licença livre): ${slug} ${name}`)
    continue
  }
  const source = Buffer.from(await (await get(ii.thumburl ?? ii.url)).arrayBuffer())
  const write = (path, width) => sharp(source).rotate().resize({ width, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(path)
  const large = await write(`${root}public/${file}.jpg`, 1000)
  await write(`${root}public/${file}-400.jpg`, 400)
  done.push({
    id, place, role: 'sight', file, width: large.width, height: large.height, alt, caption, title: name, author, license,
    licenseUrl: m.LicenseUrl?.value ?? (/public domain/i.test(license) ? 'https://creativecommons.org/publicdomain/mark/1.0/' : ii.descriptionurl),
    source: ii.descriptionurl,
  })
  console.log(`ok ${slug}`)
  await sleep(1500)
}

// Relê antes de gravar, com trinco, para várias fichas poderem correr ao mesmo tempo.
const lock = `${root}src/data/.photos-sights.lock`
while (!(await fs.mkdir(lock).then(() => true, () => false))) await sleep(500)
try {
  const all = [...(await load()).filter((p) => p.place !== place), ...done].sort((a, b) => a.place.localeCompare(b.place))
  await fs.writeFile(jsonPath, JSON.stringify(all, null, 2) + '\n')
  console.log(`${done.length} de ${picks.length} fotos de "${place}"`)
} finally {
  await fs.rmdir(lock)
}
