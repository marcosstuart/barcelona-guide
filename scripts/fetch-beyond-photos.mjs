// Fotos de capa e galeria das fichas da Catalunha. Lê scripts/beyond-picks.json ([{id,place,role,title,alt,caption}]),
// grava public/images/beyond/<id>.jpg, -800.jpg e -400.jpg e junta os metadados (autor, licença, fonte) em src/data/photos-beyond.json.
// Só aceita licença livre do Wikimedia Commons. Uso: node scripts/fetch-beyond-photos.mjs [--force]
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url)), force = process.argv.includes('--force')
const UA = { 'User-Agent': 'city-guide-photos/1.0' }, sleep = ms => new Promise(r => setTimeout(r, ms))
const jsonPath = `${root}src/data/photos-beyond.json`
async function get(url) {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(url, { headers: UA }).catch(() => null)
    if (r?.ok) return r
    if (r && r.status !== 429 && r.status < 500) throw new Error(`HTTP ${r.status}: ${url}`)
    await sleep(((Number(r?.headers.get('retry-after')) || 10) + i * 10) * 1000)
  }
  throw new Error(`Sem resposta: ${url}`)
}
const text = (html = '') => html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()

const picks = JSON.parse(await fs.readFile(`${root}scripts/beyond-picks.json`, 'utf8'))
const photos = JSON.parse(await fs.readFile(jsonPath, 'utf8'))
for (const { id, place, role, title, alt, caption } of picks) {
  const name = title.replace(/^File:/, ''), file = `images/beyond/${id}`, at = photos.findIndex(p => p.id === id)
  if (!force && photos[at]?.title === name && ['', '-800', '-400'].every(s => existsSync(`${root}public/${file}${s}.jpg`))) { photos[at] = { ...photos[at], role, alt, caption }; continue }
  const q = new URLSearchParams({ action: 'query', format: 'json', titles: `File:${name}`, prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '1920' })
  const ii = Object.values((await (await get(`https://commons.wikimedia.org/w/api.php?${q}`)).json()).query.pages)[0].imageinfo?.[0], m = ii?.extmetadata
  const license = text(m?.LicenseShortName?.value), author = text(m?.Artist?.value)
  if (!author || !/^(CC BY|CC BY-SA|CC0|Public domain)/i.test(license) || /NC|ND/.test(license)) { console.log(`IGNORADA (sem autor ou licença livre): ${id} ${name}`); continue }
  const source = Buffer.from(await (await get(ii.thumburl ?? ii.url)).arrayBuffer())
  const write = (suffix, width, quality) => sharp(source).rotate().resize({ width, withoutEnlargement: true }).jpeg({ quality, mozjpeg: true }).toFile(`${root}public/${file}${suffix}.jpg`)
  const large = await write('', 1600, 74)
  await write('-800', 800, 70)
  await write('-400', 400, 74)
  const photo = { id, place, role, file, width: large.width, height: large.height, alt, caption, title: name, author, license, licenseUrl: m.LicenseUrl?.value ?? (/public domain/i.test(license) ? 'https://creativecommons.org/publicdomain/mark/1.0/' : ii.descriptionurl), source: ii.descriptionurl }
  if (at < 0) photos.push(photo); else photos[at] = photo
  await fs.writeFile(jsonPath, JSON.stringify(photos, null, 2))
  console.log(`ok ${id}`)
  await sleep(1500)
}
await fs.writeFile(jsonPath, JSON.stringify(photos, null, 2))
console.log(`${photos.length} fotografias em photos-beyond.json`)
