/** Verifica se os dados do site estão completos e fiéis a content/guia-original.md. Uso: npm run check */
import { routeStops } from './build-route-stops.ts'
import { guideRatings } from './build-ratings.ts'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { attractions } from '../src/data/attractions.ts'
import { beyond, regionCategories } from '../src/data/beyond.ts'
import { access, dayTrips, overnight } from '../src/data/day-trips.ts'
import { accessOf, separatePoints } from '../src/data/access.ts'
import { tripPlans } from '../src/data/trip-plans.ts'
import { trips, zones, lengths } from '../src/data/trips.ts'
import { dishes, foodRegions } from '../src/data/food.ts'
import { calendar } from '../src/data/calendar.ts'
import { festaOf } from '../src/data/festas.ts'
import { beyondRoutes } from '../src/data/beyond-routes.ts'
import { itineraries } from '../src/data/itineraries.ts'
import { nameWords, sameSight, seeId, slug } from '../src/slug.ts'
import { formatWalk, walkTotal } from '../src/walk-distance.ts'
import { areas, intro, organiseIntro, tips } from '../src/data/practical-tips.ts'
import { agenda } from '../src/agenda.ts'
import { basedOn } from '../src/agenda-view.ts'
import type { Block, Photo, Place, SightFile, Story, Trail, WalkFile } from '../src/data/types.ts'

const root = join(import.meta.dirname, '..')
const errors: string[] = []
const fail = (msg: string) => errors.push(msg)

// Os originais estão em português europeu; o site, em português do Brasil. Este mapa liga cada frase original à versão do site.
const br: Record<string, string> = JSON.parse(readFileSync(join(root, 'content/pt-br.json'), 'utf8'))
const tr = (s: string) => br[s] ?? s

// Linhas do original que não têm de existir nos dados: títulos do documento e das secções.
const HEADINGS = new Set([
  'BARCELONA',
  'Guia de lugares a visitar, história e curiosidades',
  '1. OS GRANDES ÍCONES DE BARCELONA',
  '2. O CENTRO HISTÓRICO E OS BAIRROS TRADICIONAIS',
  '3. PARQUES, PASSEIOS E ESPAÇOS AO AR LIVRE',
  '4. MONTJUÏC, MIRADOUROS E VISTAS DA CIDADE',
  '5. OUTROS LUGARES QUE VALEM MUITO A PENA',
  '6. COMO ORGANIZAR AS VISITAS',
  '7. DICAS PRÁTICAS',
])
// Rótulos estruturais de cada ficha -> campo correspondente nos dados.
const LABELS = {
  'Descrição': 'description',
  'Custo': 'cost',
  'Reserva': 'booking',
  'O que ver ou fazer': 'see',
  'História e curiosidades': 'history',
} as const
type Field = (typeof LABELS)[keyof typeof LABELS]

const clean = (line: string) => line.replace(/^\* /, '').replace(/^\d+\.\s+/, '')
const blockStrings = (blocks: Block[]) => blocks.flatMap((b) => [...(b.p ? [b.p] : []), ...(b.list ?? [])])

// 1. Número, ids e numeração das fichas
if (attractions.length !== 22) fail(`Deviam existir exatamente 22 atrações; existem ${attractions.length}.`)
const places: Place[] = [...attractions, ...beyond]
const ids = new Set<string>()
for (const p of places) {
  if (ids.has(p.id)) fail(`Id repetido: "${p.id}".`)
  ids.add(p.id)
}
const numbers = attractions.map((a) => a.n).sort((a, b) => a - b)
if (numbers.some((n, i) => n !== i + 1)) fail(`Os números (n) das atrações têm de ir de 1 a 22 sem repetições; encontrado: ${numbers.join(', ')}.`)

// 2. Texto do original presente nos dados
const lines = readFileSync(join(root, 'content/guia-original.md'), 'utf8').split('\n').map((l) => l.trim())
const general = new Set([
  ...intro,
  ...organiseIntro,
  ...[...areas, ...tips].flatMap((g) => [g.title, ...blockStrings(g.blocks)]),
])
let current: (typeof attractions)[number] | undefined
let field: Field | undefined
const counts = new Map<string, { see: number; history: number }>()

lines.forEach((line, i) => {
  if (!line) return
  const where = `linha ${i + 1} do original`
  if (HEADINGS.has(line)) {
    current = undefined
    field = undefined
    return
  }
  const number = /^(\d+)\.\s+/.exec(line)
  if (number && lines[i + 1] === 'Descrição') {
    current = attractions.find((a) => a.n === Number(number[1]))
    field = undefined
    if (!current) fail(`Falta a atração n.º ${number[1]} (${where}).`)
    else {
      counts.set(current.id, { see: 0, history: 0 })
      if (current.name !== tr(clean(line))) fail(`O nome de "${current.id}" é "${current.name}" mas o original diz "${clean(line)}".`)
    }
    return
  }
  if (Object.hasOwn(LABELS, line)) {
    field = LABELS[line as keyof typeof LABELS]
    return
  }
  const text = tr(clean(line))
  if (current && field) {
    const value = current[field]
    const strings = value.map((v) => (typeof v === 'string' ? [v] : blockStrings([v]))).flat()
    if (field === 'see' || field === 'history') counts.get(current.id)![field]++
    if (!strings.includes(text)) fail(`Texto ausente em "${current.id}", campo ${field} (${where}): "${text}"`)
  } else if (!general.has(text)) {
    fail(`Texto ausente nos dados (${where}): "${text}"`)
  }
})

for (const a of attractions) {
  const c = counts.get(a.id)
  if (!c) {
    fail(`A atração "${a.id}" não foi encontrada no original.`)
    continue
  }
  if (a.see.length !== c.see) fail(`"${a.id}": "O que ver ou fazer" tem ${a.see.length} pontos nos dados e ${c.see} no original.`)
  if (a.history.length !== c.history) fail(`"${a.id}": "História" tem ${a.history.length} parágrafos nos dados e ${c.history} no original.`)
}

// 2b. Parte II: cada linha publicável do original tem de existir na ficha ou rota certa.
// Ficam de fora as instruções editoriais (cabeçalho, introdução das partes F e G, parte H).
{
  const fixes: { de: string; para: string }[] = JSON.parse(readFileSync(join(root, 'content/correcoes-parte-2.json'), 'utf8'))
  const original = readFileSync(join(root, 'content/Barcelona_Catalunha_Parte_II_Guia.md'), 'utf8')
  const all = fixes.reduce((t, f) => t.replace(f.de, () => f.para), original).split('\n').map((l) => l.trim())
  const labels = Object.keys(LABELS)
  let place: (typeof beyond)[number] | undefined
  let route: (typeof beyondRoutes)[number] | undefined
  let label = ''
  let seen = 0
  const tally = new Map<string, number>()
  for (const [i, line] of all.entries()) {
    if (!line || line === '---') continue
    if (line.startsWith('# PARTE H')) break
    const head = /^## (\d+)\. (.+)$/.exec(line)
    const way = /^## Rota (\d+) — (.+)$/.exec(line)
    if (head) {
      place = beyond.find((b) => b.n === Number(head[1]))
      route = undefined
      label = ''
      if (place?.name !== tr(head[2])) fail(`Parte II, linha ${i + 1}: falta ou difere a ficha "${head[2]}".`)
    } else if (way) {
      place = undefined
      route = beyondRoutes.find((r) => r.n === Number(way[1]))
      if (route?.title !== tr(way[2])) fail(`Parte II, linha ${i + 1}: falta ou difere a rota "${way[2]}".`)
    } else if (line.startsWith('### ')) {
      label = line.slice(4)
      if (!labels.includes(label)) fail(`Parte II, linha ${i + 1}: secção desconhecida "${label}".`)
    } else if (line.startsWith('#')) {
      place = undefined
      route = undefined
    } else if (place || route) {
      const text = tr(line.replace(/^- /, '').replace(/^\*\*(.+)\*\*$/, '$1'))
      const strings = route
        ? [...route.steps, route.profile]
        : label === 'O que ver ou fazer'
          ? [...place!.see, ...(place!.seeGroups ?? []).map((g) => g.title)]
          : place![LABELS[label as keyof typeof LABELS]].flatMap((v) => (typeof v === 'string' ? [v] : blockStrings([v])))
      if (!strings.includes(text)) fail(`Parte II, texto ausente (linha ${i + 1}): "${text}"`)
      if (place && line.startsWith('- ') && label === 'O que ver ou fazer') tally.set(place.id, (tally.get(place.id) ?? 0) + 1)
      seen++
    }
  }
  if (beyond.length < 30 || beyondRoutes.length < 9) fail(`Parte II: esperava pelo menos 30 fichas e 9 rotas; há ${beyond.length} e ${beyondRoutes.length}.`)
  for (const b of beyond) {
    if (tally.has(b.id) && b.see.length !== tally.get(b.id)) fail(`"${b.id}": número de pontos em "O que ver" diferente do original.`)
    if (b.seeGroups && b.seeGroups.flatMap((g) => g.items).join() !== b.see.join()) fail(`"${b.id}": seeGroups e see não coincidem.`)
    if (!b.links.length) fail(`"${b.id}": falta a ligação oficial.`)
    if (b.lat < 40.5 || b.lat > 42.9 || b.lng < 0.1 || b.lng > 3.4) fail(`"${b.id}": coordenadas fora da Catalunha.`)
  }
  for (const r of beyondRoutes) for (const id of r.places) if (!beyond.some((b) => b.id === id)) fail(`Rota ${r.n}: lugar desconhecido "${id}".`)
  if (seen < 500) fail(`Parte II: só foram comparadas ${seen} linhas.`)
  else console.log(`Parte II: ${seen} linhas comparadas.`)
}

// 3. Ligações "perto" e coordenadas
for (const p of places) {
  for (const n of Object.keys((p as { nearbyNote?: Record<string, string> }).nearbyNote ?? {})) if (!p.nearby.includes(n)) fail(`"${p.id}": nearbyNote fala de "${n}", que não está em nearby.`)
  for (const n of p.nearby) {
    if (n === p.id) fail(`"${p.id}" aponta para si próprio em nearby.`)
    else if (!ids.has(n)) fail(`"${p.id}": nearby aponta para um id desconhecido "${n}".`)
  }
}
const inBarcelona = (lat: number, lng: number) => lat >= 41.34 && lat <= 41.44 && lng >= 2.08 && lng <= 2.23
for (const a of attractions)
  if (!inBarcelona(a.lat, a.lng)) fail(`"${a.id}": coordenadas fora de Barcelona (${a.lat}, ${a.lng}).`)

// 4. Fotografias
let photos: Photo[] = []
try {
  photos = ['photos.json', 'photos-beyond.json', 'photos-food.json', 'photos-daytrips.json', 'photos-traditions.json', 'photos-sights.json'].flatMap((f) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8')))
} catch (e) {
  fail(`Não foi possível ler src/data/photos.json: ${(e as Error).message}`)
}
const photoIds = new Set<string>()
for (const photo of photos) {
  if (photoIds.has(photo.id)) fail(`Fotografia com id repetido: "${photo.id}".`)
  photoIds.add(photo.id)
  for (const key of ['author', 'license', 'source', 'alt'] as const)
    if (!String(photo[key] ?? '').trim()) fail(`Fotografia "${photo.id}": o campo ${key} está vazio.`)
  for (const suffix of ['.jpg', '-400.jpg', ...(photo.role === 'sight' ? [] : ['-800.jpg'])])
    if (!photo.file || !existsSync(join(root, 'public', photo.file + suffix)))
      fail(`Fotografia "${photo.id}": falta o ficheiro public/${photo.file}${suffix}.`)
}
for (const p of places)
  if (!photos.some((f) => f.place === p.id && f.role === 'hero')) fail(`"${p.id}": falta a fotografia principal (role "hero") em photos.json.`)

// 4b. Fase 2: categorias, calendário e dados verificados
if (regionCategories.length !== 8) fail(`Deviam existir 8 categorias regionais; existem ${regionCategories.length}.`)
for (const c of regionCategories) if (!beyond.some((b) => b.categories.includes(c.id))) fail(`Categoria vazia: "${c.id}".`)
if (calendar.length !== 12) fail('O calendário tem de ter 12 meses.')
for (const m of calendar) for (const e of m.entries) if (!festaOf(e.id)) fail(`Calendário, ${m.month}: id desconhecido "${e.id}".`)
{
  const dir = join(root, 'src/data/verified')
  const verified = Object.assign({}, ...(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : []).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))))
  for (const b of beyond) {
    const v = verified[b.id]
    if (!v) { fail(`"${b.id}": faltam os dados verificados.`); continue }
    if (!['não', 'recomendado', 'sim'].includes(v.needsCar)) fail(`"${b.id}": needsCar inválido.`)
    if (!Array.isArray(v.pending)) fail(`"${b.id}": pending tem de ser uma lista.`)
    for (const k of ['transport', 'season', 'price', 'hours', 'booking'])
      if (v[k] && (!v[k].text || !/^https?:\/\//.test(v[k].source))) fail(`"${b.id}": ${k} sem texto ou sem fonte.`)
  }
}

// Nenhuma imagem pode servir duas fichas
{
  const used = new Map<string, string>()
  for (const f of ['photos.json', 'photos-beyond.json', 'photos-food.json', 'photos-daytrips.json', 'photos-traditions.json', 'photos-sights.json'])
    for (const p of JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8'))) {
      const other = used.get(p.source)
      // um detalhe de "O que ver" pode repetir a foto de outra ficha quando fala do mesmo lugar (Costa Brava cobre Begur, Tossa, Cadaqués...)
      if (other && !(p.role === 'sight' && !other.startsWith(`sight-${p.place}-`))) fail(`"${p.id}" e "${other}" usam a mesma fotografia.`)
      used.set(p.source, p.id)
    }
}

// 5. Itinerários
if (itineraries.length !== 3) fail(`Deviam existir 3 itinerários; existem ${itineraries.length}.`)
itineraries.forEach((it, i) => {
  if (it.day !== i + 1) fail(`O itinerário na posição ${i + 1} tem day = ${it.day}.`)
  if (!photoIds.has(it.photoId)) fail(`Dia ${it.day}: a fotografia "${it.photoId}" não existe.`)
  for (const stop of it.stops) {
    const where = `Dia ${it.day}, paragem "${stop.name}"`
    if (!ids.has(stop.placeId)) fail(`${where}: placeId desconhecido "${stop.placeId}".`)
    if (!photoIds.has(stop.photoId)) fail(`${where}: a fotografia "${stop.photoId}" não existe.`)
    if (!inBarcelona(stop.lat, stop.lng)) fail(`${where}: coordenadas fora de Barcelona (${stop.lat}, ${stop.lng}).`)
  }
})

// 6. Roteiros e comida
{
  const roads = JSON.parse(readFileSync(join(root, 'src/data/trips-lines.json'), 'utf8'))
  const all = new Set([...attractions, ...beyond].map((p) => p.id))
  const seen = new Set<string>()
  for (const t of trips) {
    if (seen.has(t.id)) fail(`Roteiro repetido: "${t.id}".`)
    seen.add(t.id)
    if (!lengths.some((l) => l.days === t.days.length)) fail(`Roteiro "${t.id}": ${t.days.length} dias não tem grupo.`)
    if (!photos.some((p) => p.id === t.cover || p.place === t.cover)) fail(`Roteiro "${t.id}": falta a fotografia "${t.cover}".`)
    if (t.days.at(-1)!.sleep) fail(`Roteiro "${t.id}": o último dia tem de acabar em casa.`)
    t.days.forEach((d, i) => {
      for (const s of d.stops) if (!all.has(s)) fail(`Roteiro "${t.id}": lugar desconhecido "${s}".`)
      if (d.sleep && !zones[d.sleep]) fail(`Roteiro "${t.id}": zona desconhecida.`)
      if (d.drive && !roads[`${t.id}-${i + 1}`]) fail(`Roteiro "${t.id}", dia ${i + 1}: falta a distância (npm run routes:trips).`)
    })
    if (/hotel|hotéis/i.test(JSON.stringify(t))) fail(`Roteiro "${t.id}": não indicar hotéis.`)
  }
  // Programas diários, passeios de um dia e dados práticos
  const dayIds = new Set(dayTrips.map((t) => t.id))
  for (const t of trips) {
    const plans = tripPlans[t.id]
    if (plans?.length !== t.days.length) { fail(`Roteiro "${t.id}": ${plans?.length ?? 0} programas para ${t.days.length} dias.`); continue }
    plans.forEach((p, i) => {
      if (typeof p === 'string') { if (!dayIds.has(p)) fail(`Roteiro "${t.id}", dia ${i + 1}: passeio desconhecido "${p}".`) }
      else if (p.steps.length < 2 || p.steps.some((s) => !s.at || !s.what)) fail(`Roteiro "${t.id}", dia ${i + 1}: programa incompleto.`)
    })
  }
  for (const id of Object.keys(tripPlans)) if (!seen.has(id)) fail(`Programa sem roteiro: "${id}".`)
  const transport = JSON.parse(readFileSync(join(root, 'src/data/practical/transport.json'), 'utf8'))
  const cityInfo = JSON.parse(readFileSync(join(root, 'src/data/practical/city.json'), 'utf8'))
  // Transporte público: de onde sai, linha e onde descer (null = não confirmada), cada um com fonte
  for (const [file, data, key] of [['transport.json', transport, 'options'], ['city.json', cityInfo, 'stops']] as const)
    for (const [id, v] of Object.entries<any>(data))
      for (const o of v[key] ?? []) {
        if (!o.line || o.to === undefined || (key === 'options' && !o.from)) fail(`${file}, "${id}": opção de transporte sem saída, linha ou descida.`)
        for (const f of key === 'options' ? ['from', 'line', 'via', 'to', 'lastLeg', 'back'] : ['line', 'to', 'lastLeg'])
          if (o[f] && !/^https?:/.test(o.source?.[f] ?? '')) fail(`${file}, "${id}": "${f}" sem fonte.`)
      }
  for (const t of dayTrips) {
    if (t.place && !all.has(t.place)) fail(`Passeio "${t.id}": lugar desconhecido.`)
    if (!access[t.access] || t.plan.steps.length < 4 || !t.book || !t.rain || !t.kids) fail(`Passeio "${t.id}": incompleto.`)
    if (!photos.some((p) => p.id === t.cover || p.place === t.cover)) fail(`Passeio "${t.id}": falta a fotografia "${t.cover}".`)
    if (!roads[`dia-${t.id}`]) fail(`Passeio "${t.id}": falta a distância (npm run routes:trips).`)
    for (const k of t.info ?? [t.place === 'la-molina-masella' ? 'la-molina' : t.id]) if (!transport[k]) fail(`Passeio "${t.id}": faltam dados de transporte "${k}".`)
    for (const s of t.stops) if (s.lat < 40.5 || s.lat > 42.9 || s.lng < 0.1 || s.lng > 3.4) fail(`Passeio "${t.id}": coordenadas fora da Catalunha.`)
  }
  for (const o of overnight) { if (!all.has(o.place)) fail(`Noite fora: lugar desconhecido "${o.place}".`); for (const id of o.trips) if (!seen.has(id)) fail(`Noite fora: roteiro desconhecido "${id}".`) }
  for (const b of beyond) if (!b.categories.includes('festas') && !accessOf[b.id]) fail(`"${b.id}": falta o nível de acesso.`)
  for (const [id, pts] of Object.entries(separatePoints)) for (const p of pts) if (!all.has(id) || (p.transport && !transport[p.transport])) fail(`Pontos separados "${id}": dados em falta.`)
  for (const a of attractions) {
    const c = cityInfo[a.id]
    if (!c?.visit) { fail(`"${a.id}": faltam os dados práticos.`); continue }
    for (const k of ['price', 'hours', 'metro', 'booking']) if (c[k] && (!c[k].text || !/^https?:/.test(c[k].source))) fail(`"${a.id}": ${k} sem texto ou sem fonte.`)
  }
  // O texto de gastronomia tem de aparecer inteiro
  const clean = (s: string) => s.replace(/^(- |\d+\. )|\*\*/g, '').replace(/^\s+|\s+$/g, '')
  const food = clean(JSON.stringify(await import('../src/data/food.ts')).replace(/\*\*/g, ''))
  for (const line of readFileSync(join(root, 'content/gastronomia-catala.md'), 'utf8').split('\n')) {
    if (!line.trim() || /^(#{1,2} |---|\|---|\| Época)/.test(line)) continue
    for (const part of clean(line.replace(/^### /, '')).split(/(?<=^[^:|]{1,60}:) |\|/).map((x) => x.trim().replace(/:$/, '')).filter(Boolean))
      if (![tr(part), ...Object.keys(br).filter((k) => k.replace(/\*\*/g, '').includes(part)).map((k) => br[k].replace(/\*\*/g, ''))].some((t) => food.includes(JSON.stringify(t).slice(1, -1)))) fail(`Gastronomia: falta "${part.slice(0, 80)}".`)
  }
  if (dishes.length !== 15 || foodRegions.length !== 6) fail('Gastronomia: número de pratos ou regiões inesperado.')
}

// 7. Português do Brasil: a conversão não altera números nem ligações, e não sobram termos europeus
{
  const numbers = (s: string) => (s.match(/\d+(?:[.,:]\d+)*/g) ?? []).sort().join(' ')
  const urls = (s: string) => (s.match(/https?:\/\/[^\s)]+/g) ?? []).sort().join(' ')
  for (const [from, to] of Object.entries(br)) if (numbers(from) !== numbers(to) || urls(from) !== urls(to)) fail(`Conversão alterou um número ou uma ligação: "${to.slice(0, 80)}".`)
  const european = /(?<![\p{L}])(autocarros?|comboios?|paragens|telemóve(l|is)|pequeno-almoço|gelados?|sumos?|miradouros?|factos?|secç(ão|ões)|quilómetros?|Pirenéus|bilhetes?|bilheteiras?|ecrãs?|alojamentos?|ementas?|regist(o|ar)|equipas?|planear|[\p{L}]*[óé](?:mic|nic)[oa]s?|património|autoestradas?|connosco|contigo|contactos?|estás|tens|podes|queres|encontrarás)(?![\p{L}])/iu
  const scan = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? scan(join(dir, e.name)) : /\.(tsx?|json)$/.test(e.name) ? [join(dir, e.name)] : []))
  for (const file of [...scan(join(root, 'src')), join(root, 'index.html')])
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      const m = european.exec(line.replace(/https?:\/\/\S+/g, '').replace(/"(title|author)": .*/, '').replace(/^\s*(\/\/|\/\*).*/, ''))
      if (m) fail(`Português europeu em ${file.slice(root.length + 1)}:${i + 1}: "${m[1]}".`)
    })
}

// 8. Tradições: fichas completas, com fontes, fotografia e ligações válidas
{
  const { traditions } = await import('../src/data/traditions.ts')
  const ids = new Set(traditions.map((t) => t.id))
  if (ids.size !== traditions.length) fail('Tradições: há ids repetidos.')
  for (const t of traditions) {
    if (!t.name || !t.resumo || t.resumo.length > 170) fail(`Tradição "${t.id}": nome ou resumo em falta, ou resumo longo demais.`)
    if (t.descricao.length < 1 || t.historia.length < 3 || t.comoFunciona.length < 1 || t.ver.length < 3 || t.onde.length < 1 || t.quando.length < 1 || t.visitante.length < 1)
      fail(`Tradição "${t.id}": ficha incompleta (a história precisa de pelo menos 3 parágrafos).`)
    if (t.fontes.length < 3 || t.fontes.some((f) => !f.titulo || !/^https:\/\//.test(f.url))) fail(`Tradição "${t.id}": precisa de pelo menos 3 fontes com endereço https.`)
    if (!photos.some((f) => f.id === `tradicao-${t.id}`)) fail(`Tradição "${t.id}": falta a fotografia principal.`)
    for (const id of [...t.festasDoGuia, ...t.lugaresDoGuia]) if (!places.some((p) => p.id === id)) fail(`Tradição "${t.id}": ligação para ficha inexistente "${id}".`)
    if (/[—]/.test(JSON.stringify({ ...t, name: '' }))) fail(`Tradição "${t.id}": travessão longo no texto.`)
  }
}

// 8b. A ficha conta a posição de cada item pela ordem dos grupos
for (const b of beyond) if (b.seeGroups && JSON.stringify(b.seeGroups.flatMap((g) => g.items)) !== JSON.stringify(b.see)) fail(`"${b.id}": seeGroups tem de ter os mesmos itens de see, na mesma ordem.`)

// 9. Detalhes de "O que ver" (src/data/sights/<ficha>.json)
{
  const dir = join(root, 'src/data/sights')
  for (const name of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const file = JSON.parse(readFileSync(join(dir, name), 'utf8')) as SightFile
    if (name !== `${file.place}.json`) fail(`sights/${name}: o nome do arquivo não corresponde à ficha "${file.place}".`)
    const place = places.find((p) => p.id === file.place)
    if (!place) { fail(`sights/${name}: ficha inexistente "${file.place}".`); continue }
    for (const e of file.extras ?? []) {
      const where = `sights/${name}, ponto extra "${e.name}"`
      if (!e.name || !e.line || !e.text?.length || !e.sources?.length) fail(`${where}: falta nome, linha, texto ou fonte.`)
      if (e.sources?.some((x) => !x.name || !/^https?:\/\//.test(x.url))) fail(`${where}: fonte sem nome ou sem endereço.`)
      if (e.photo && !photos.some((p) => p.id === e.photo && p.role === 'sight' && p.place === file.place)) fail(`${where}: a fotografia "${e.photo}" não existe em photos-sights.json.`)
      if ([...file.items, ...(file.extras ?? [])].some((o) => o !== e && seeId(o.name) === seeId(e.name))) fail(`${where}: outro item da ficha dá a mesma âncora.`)
    }
    const used = new Set<number>()
    for (const s of file.items) {
      const where = `sights/${name}, "${s.name}"`
      if (!Number.isInteger(s.see) || s.see < 0 || s.see >= place.see.length) fail(`${where}: índice see inválido (${s.see}).`)
      if (used.has(s.see)) fail(`${where}: índice see repetido (${s.see}).`)
      if (file.items.some((o) => o !== s && seeId(o.name) === seeId(s.name))) fail(`${where}: outro item da ficha dá a mesma âncora (${seeId(s.name)}).`)
      used.add(s.see)
      for (const h of s.highlights ?? []) { if (!h.name || !h.text?.length) fail(`${where}: imperdível sem nome ou sem texto.`); if (h.photo && !photos.some((p) => p.id === h.photo && p.role === 'sight' && p.place === file.place)) fail(`${where}: a fotografia "${h.photo}" do imperdível "${h.name}" não existe em photos-sights.json.`) }
      if (s.photo && !photos.some((p) => p.id === s.photo && p.role === 'sight' && p.place === file.place)) fail(`${where}: a fotografia "${s.photo}" não existe em photos-sights.json.`)
      if (!Array.isArray(s.text) || !Array.isArray(s.sources)) { fail(`${where}: text e sources têm de ser listas.`); continue }
      if (s.text.length && !s.sources.length) fail(`${where}: há texto sem fontes.`)
      if (s.sources.some((x) => !x.name || !/^https?:\/\//.test(x.url))) fail(`${where}: fonte sem nome ou sem endereço.`)
    }
  }
}

// 10. Trilhas (src/data/trails.json)
{
  const list = JSON.parse(readFileSync(join(root, 'src/data/trails.json'), 'utf8')) as Trail[]
  const seen = new Set<string>()
  for (const t of list) {
    const where = `trails.json, "${t.id}"`
    if (seen.has(t.id)) fail(`${where}: id repetido.`)
    seen.add(t.id)
    if (!places.some((p) => p.id === t.place)) fail(`${where}: ficha inexistente "${t.place}".`)
    if (t.photo && !photos.some((p) => p.id === t.photo)) fail(`${where}: a fotografia "${t.photo}" não existe.`)
    if (!t.sources?.length || t.sources.some((s) => !s.name || !/^https?:\/\//.test(s.url))) fail(`${where}: precisa de ao menos uma fonte com nome e endereço.`)
    if (!/^https?:\/\//.test(t.infoUrl ?? '')) fail(`${where}: falta infoUrl.`)
    if (!t.nome || !t.de || !t.ate || !t.resumo) fail(`${where}: nome, de, ate e resumo são obrigatórios.`)
  }
}

// 11. "Por que este roteiro", história e links (src/data/stories.json)
{
  const list = JSON.parse(readFileSync(join(root, 'src/data/stories.json'), 'utf8')) as Record<string, Story>
  const { traditions } = await import('../src/data/traditions.ts')
  const known: Record<string, string[]> = { passeio: dayTrips.map((t) => t.id), roteiro: trips.map((t) => t.id), dias: itineraries.map((d) => String(d.day)), rota: beyondRoutes.map((r) => String(r.n)) }
  const routes = new Set(['/', '/ver', '/fora', '/festas', '/roteiros', '/lugares', '/mapa', '/passeios', '/roteiros', '/tres-dias', '/catalunha', '/catalunha/mapa', '/catalunha/rotas', '/catalunha/calendario', '/comida', '/comida/pratos', '/comida/regioes', '/comida/despensa', '/tradicoes', '/dicas', '/buscar', '/minha-viagem',
    ...attractions.map((a) => `/lugar/${a.id}`), ...beyond.map((b) => `/catalunha/${b.id}`), ...regionCategories.map((c) => `/catalunha/categoria/${c.id}`), ...traditions.flatMap((t) => [`/tradicoes/${t.id}`, `/festas/${t.id}`]),
    ...known.passeio.map((x) => `/passeios/${x}`), ...known.roteiro.map((x) => `/roteiros/${x}`), ...known.dias.map((x) => `/tres-dias/${x}`), ...known.rota.map((x) => `/catalunha/rotas/${x}`)])
  const sections = ['por-que', 'historia', 'informacoes', 'o-que-ver', 'programacao', 'paradas', 'trilhas', 'fotos', 'como-chegar', 'dicas', 'mapa', 'o-que-provar', 'lugares', 'roteiros', 'fontes']
  const trails = JSON.parse(readFileSync(join(root, 'src/data/trails.json'), 'utf8')) as Trail[]
  const anchors = (path: string) => {
    if (path === '/comida/pratos') return [...dishes.map((d) => d.id)]
    if (path === '/comida/regioes') return foodRegions.map((r) => r.id)
    const id = path.match(/^\/(?:lugar|catalunha)\/([^/]+)$/)?.[1], file = join(root, `src/data/sights/${id}.json`)
    return [...sections, ...(id && existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as SightFile).items.map((s) => seeId(s.name)) : []), ...trails.filter((t) => t.place === id).map((t) => `trilha-${t.id}`)]
  }
  const blank = (x?: string[]) => !!x && (!Array.isArray(x) || x.some((t) => typeof t !== 'string' || !t.trim()))
  for (const [key, s] of Object.entries(list)) {
    const where = `stories.json, "${key}"`, [kind, id] = key.split(':')
    if (!known[kind]?.includes(id)) fail(`${where}: a chave não corresponde a nenhum passeio, roteiro, dia ou rota.`)
    if (!s.why?.length || blank(s.why) || blank(s.history) || blank(s.curiosities)) fail(`${where}: "why" é obrigatório e nenhum texto pode estar vazio.`)
    if (!Array.isArray(s.sources) || s.sources.some((x) => !x.name || !/^https?:\/\//.test(x.url))) fail(`${where}: fontes sem nome ou sem endereço.`)
    for (const l of s.links ?? []) {
      if (!l.label?.trim() || (!l.to && !l.href)) fail(`${where}: link sem nome ou sem destino.`)
      if (l.href && !/^https?:\/\//.test(l.href)) fail(`${where}, "${l.label}": endereço oficial inválido.`)
      if (!l.to) continue
      const [path, hash] = l.to.split('#')
      if (!routes.has(path)) fail(`${where}, "${l.label}": a página "${path}" não existe.`)
      else if (hash && !anchors(path).includes(hash)) fail(`${where}, "${l.label}": "${path}" não tem a âncora "#${hash}".`)
    }
  }
}

// Paradas dos links do Google Maps: iguais às da programação (gerado de planner.json)
if (JSON.stringify(routeStops()) !== readFileSync(join(root, 'src/data/route-stops.json'), 'utf8')) fail('route-stops.json está desatualizado: execute node scripts/build-route-stops.ts.')

// 12. Preços do planejador: modos de visita e atrações pagas dentro de lugares de acesso livre (src/data/paid-inside.json)
{
  type Paid = { nome?: string; lugar?: string; adulto?: number | null; fonte?: string; porData?: { de: string; ate?: string; adulto: number }[] }
  const read = <T>(f: string): T => JSON.parse(readFileSync(join(root, `src/data/${f}`), 'utf8'))
  const modes = read<Record<string, { modo: string; preco: Paid & { fonte?: string | null } }>>('visit-modes.json')
  const known = new Set(read<{ lugares: { id: string }[] }>('planner.json').lugares.map((p) => p.id))
  const price = (where: string, p: Paid) => {
    for (const n of [p.adulto, ...(p.porData ?? []).map((x) => x.adulto)]) if (n !== null && !(typeof n === 'number' && n > 0)) fail(`${where}: preço tem de ser maior que zero, ou null se não houver preço confirmado.`)
    if (typeof p.adulto === 'number' && !/^https:\/\//.test(p.fonte ?? '')) fail(`${where}: preço sem fonte.`)
  }
  for (const [id, m] of Object.entries(modes)) {
    if (!known.has(id)) fail(`visit-modes.json: "${id}" não existe no planejador.`)
    if (!(m.preco as { gratis?: boolean }).gratis) price(`visit-modes.json, ${id}`, { ...m.preco, fonte: m.preco.fonte ?? undefined })
  }
  for (const [id, list] of Object.entries(read<Record<string, Paid[]>>('paid-inside.json'))) {
    if (!known.has(id)) fail(`paid-inside.json: "${id}" não existe no planejador.`)
    if (modes[id]?.modo !== 'livre') fail(`paid-inside.json: "${id}" não é de acesso livre; o ingresso já está em visit-modes.json.`)
    if (new Set(list.map((x) => x.nome)).size !== list.length) fail(`paid-inside.json, ${id}: atração repetida.`)
    for (const x of list) {
      const where = `paid-inside.json, ${id}, "${x.nome}"`
      if (!x.nome) fail(`${where}: falta o nome.`)
      if (x.lugar ? !known.has(x.lugar) : false) fail(`${where}: "${x.lugar}" não existe no planejador.`)
      if (!x.lugar) price(where, x)
    }
  }
}

// 14. Mapa e percurso a pé das fichas (src/data/walks.json, gerado por scripts/build-walks.ts)
{
  const walks = (JSON.parse(readFileSync(join(root, 'src/data/walks.json'), 'utf8')) as WalkFile).fichas
  const guide = ['city.json', 'transport.json'].map((f) => readFileSync(join(root, 'src/data/practical', f), 'utf8')).join()
  const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.hypot((a.lat - b.lat) * 111.2, (a.lng - b.lng) * 111.2 * Math.cos((a.lat * Math.PI) / 180))
  for (const [id, w] of Object.entries(walks)) {
    const city = attractions.find((p) => p.id === id), place = city ?? beyond.find((p) => p.id === id), file = join(root, `src/data/sights/${id}.json`), where = `walks.json, ${id}`
    if (!place || !existsSync(file)) { fail(`${where}: a ficha não existe.`); continue }
    const sights = JSON.parse(readFileSync(file, 'utf8')) as SightFile, car = w.modo === 'carro', used = new Set<number>(), extra = new Set<number>(), spots = new Set<string>()
    const route = w.partes.flatMap((p) => p.pontos), points = [...route, ...(w.fora ?? [])]
    if (points.length < 4) fail(`${where}: menos de 4 pontos; pelo critério, não leva mapa próprio.`)
    for (const p of points) {
      const at = `${where}, "${p.nome}"`, far = w.fora?.includes(p), limit = car ? 60 : far ? 20 : city ? 1.6 : 5.5, spot = `${p.lat},${p.lng}`
      if (!p.nome?.trim() || (!p.ver?.length && p.extra === undefined)) fail(`${at}: ponto sem nome ou sem item da ficha.`)
      for (const n of p.ver ?? []) { if (!place.see[n]) fail(`${at}: o item ${n} de "O que ver" não existe.`); used.add(n) }
      // "Ver detalhes" tem de abrir um item que fala daquele ponto. Quando o título é outro, a página escreve "Ver em “título”".
      if (p.nome === 'Fossar de les Moreres' && !p.semDetalhes) fail(`${at}: o item "Pequenas praças" tem a foto de outro lugar; use semDetalhes.`)
      if (!p.semDetalhes) for (const n of p.ver ?? []) {
        const item = sights.items[n], all = `-${slug([item?.name, ...(item?.text ?? []), ...(item?.highlights ?? []).map((h) => h.name), place.see[n]].join(' '))}-`
        if (item && !sameSight(p.nome, item.name) && !nameWords(p.nome).some((w) => all.includes(`-${w.slice(0, 5)}`)) && !(p.ver!.length > 1 && slug(p.nome).split('-').some((w) => w.length > 4 && slug(item.name).split('-').includes(w)))) fail(`${at}: "Ver detalhes" abre "${item.name}", que não fala deste ponto (use semDetalhes).`)
      }
      if (p.extra !== undefined) { if (!sights.extras?.[p.extra]) fail(`${at}: o ponto acrescentado ${p.extra} não existe.`); extra.add(p.extra) }
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng) || km(p, place) > limit) fail(`${at}: coordenada longe demais da ficha (limite de ${limit} km).`)
      if (spots.has(spot)) fail(`${at}: ponto repetido.`)
      spots.add(spot)
      if (!p.fonte?.nome || !/^https:\/\/(www\.openstreetmap\.org\/(node|way|relation)\/\d+$|\w+\.wikipedia\.org\/wiki\/)/.test(p.fonte.url)) fail(`${at}: coordenada sem fonte.`)
    }
    for (const p of w.partes) {
      const legs = p.pontos.map((x) => x.trecho)
      if (car ? legs.some(Boolean) : legs[0] || legs.slice(1).some((t) => !t || !(t.m > 0) || !(t.min > 0) || t.linha.length < 2)) fail(`${where}: trechos em falta ou a mais.`)
      if (!car && (p.m !== legs.reduce((n, t) => n + (t?.m ?? 0), 0) || p.min !== legs.reduce((n, t) => n + (t?.min ?? 0), 0))) fail(`${where}: o total não é a soma dos trechos.`)
      if (!car) {
        // O total que a pessoa lê é a soma dos trechos que ela lê, e nenhum trecho é menor que a linha reta.
        const read = (s: string) => (s.endsWith('km') ? Math.round(Number(s.slice(0, -3).replace(',', '.')) * 1000) : Number(s.slice(0, -2)))
        const walked = legs.flatMap((t) => t ?? [])
        if (read(formatWalk(walkTotal(walked))) !== walked.reduce((n, t) => n + read(formatWalk(t.m)), 0)) fail(`${where}: o total mostrado não é a soma dos trechos mostrados.`)
        p.pontos.forEach((x, n) => { if (n && x.trecho && x.trecho.m < Math.floor(km(p.pontos[n - 1], x) * 1000)) fail(`${where}: o trecho até "${x.nome}" (${x.trecho.m} m) é menor que a linha reta.`) })
      }
      for (const s of [p.de, p.ate]) if (s && !guide.includes(s.estacao) && !sights.items.some((x) => x.text.join().includes(s.estacao))) fail(`${where}: a estação "${s.estacao}" não está no guia.`)
    }
    // Cada item da ficha está no mapa ou na lista dos que ficaram de fora, com o motivo; nunca nos dois.
    const out = w.semPonto.map((x) => x.ver)
    place.see.forEach((_, n) => { if (used.has(n) === out.includes(n)) fail(`${where}: o item ${n} ("${place.see[n].slice(0, 40)}…") ${used.has(n) ? 'está no mapa e também fora dele' : 'não está no mapa nem na lista do que ficou de fora'}.`) })
    sights.extras?.forEach((e, n) => { if (!extra.has(n)) fail(`${where}: o ponto acrescentado "${e.name}" não está no mapa.`) })
  }
}

// Museus de Barcelona (src/data/museums.json e photos-museums.json)
{
  const { museums, museumTypes, museumPhotos } = await (async () => {
    const read = (f: string) => JSON.parse(readFileSync(join(root, `src/data/${f}`), 'utf8'))
    return { museums: read('museums.json').museums as import('../src/data/museums.ts').Museum[], museumTypes: ['arte', 'historia', 'ciencia', 'mar', 'design', 'musica', 'cultura', 'esporte', 'sabores'], museumPhotos: read('photos-museums.json') as Photo[] }
  })()
  if (museums.length < 18 || museums.length > 24) fail(`museums.json: deviam ser de 18 a 24 museus; são ${museums.length}.`)
  if (new Set(museums.map((m) => m.id)).size !== museums.length) fail('museums.json: id repetido.')
  const link = (s?: { name?: string; url?: string }) => !!s?.name && /^https:\/\//.test(s.url ?? '')
  for (const m of museums) {
    const where = `museums.json, "${m.id}"`
    if (!m.name || !museumTypes.includes(m.type) || !m.area || !m.address || !m.visit || !m.booking || !m.metro) fail(`${where}: falta um campo obrigatório.`)
    if (m.text.length < 2 || m.text.length > 3 || m.look.length < 2 || m.look.length > 4) fail(`${where}: 2 a 3 parágrafos e 2 a 4 itens em "look".`)
    if (!m.price.text || !link(m.price.source) || !m.hours.text || !link(m.hours.source) || !m.free.text) fail(`${where}: preço, horário e gratuidade precisam de texto e fonte.`)
    if (!m.tip || !['centro', 'raval', 'montjuic', 'eixample', 'leste', 'alta'].includes(m.zone)) fail(`${where}: falta a recomendação ou a zona.`)
    for (const k of ['price', 'hours', 'free', 'booking'] as const) if (!['confirmado', 'estimado', 'desconhecido'].includes(m.states?.[k])) fail(`${where}: falta o estado de "${k}".`)
    const said = [...m.text, m.tip, ...m.look, m.price.text, m.hours.text, m.free.text, m.booking, m.note ?? '', m.closed ?? ''].join(' ')
    if (/fontes? consultad|na consulta|não abriu|não foi possível (abrir|consultar)/i.test(said)) fail(`${where}: texto de bastidor na ficha.`)
    if (/não precisa reservar/i.test(m.booking) && m.states.booking !== 'confirmado') fail(`${where}: "Não precisa reservar" sem confirmação.`)
    if (/Dia (Internacional )?dos Museus/.test(m.free.text) && !/por volta de/.test(m.free.text)) fail(`${where}: o Dia Internacional dos Museus muda de data; não fixe o dia.`)
    if (/65/.test(m.free.text) && !/União Europeia/.test(m.free.text)) fail(`${where}: gratuidade para maiores de 65 sem a condição de residência.`)
    if (/\d h[ –-]+\d+ h/.test(m.visit)) fail(`${where}: duração fora do padrão ("1–2 h", "60–90 min").`)
    if (!m.sources.length || !m.sources.every(link) || !/^https:\/\//.test(m.website) || !/^https:\/\/www\.openstreetmap\.org\//.test(m.coordSource)) fail(`${where}: fontes ou site sem endereço válido.`)
    if (!(m.lat > 41.33 && m.lat < 41.46 && m.lng > 2.08 && m.lng < 2.24)) fail(`${where}: coordenada fora de Barcelona.`)
    for (const g of m.guide ?? []) if (!places.some((p) => g.to === `/lugar/${p.id}` || g.to === `/catalunha/${p.id}`)) fail(`${where}: ficha inexistente "${g.to}".`)
  }
  if (museums.find((m) => m.id === 'born')?.free.firstSunday) fail('museums.json: o El Born é grátis todos os dias; não entra em "Grátis no 1.º domingo".')
  // Agenda da cidade: cada atividade com tipo conhecido, datas certas, lugar, texto e página oficial.
  {
    const ag = JSON.parse(readFileSync(join(root, 'src/data/agenda.json'), 'utf8')) as { updated: string; events: Record<string, unknown>[] }
    const iso = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
    const kinds = ['festas', 'feiras', 'musica', 'teatro', 'exposicoes', 'cinema', 'criancas', 'arlivre', 'comida']
    if (!iso(ag.updated)) fail('agenda.json: data de atualização inválida.')
    const chk = (ag as { checked?: unknown }).checked
    if (!iso(chk) || chk < ag.updated) fail('agenda.json: data de conferência ausente, inválida ou anterior à atualização.')
    const seenIds = new Set<string>()
    for (const e of ag.events) {
      const w = `agenda.json: "${e.id}"`
      if (typeof e.id !== 'string' || seenIds.has(e.id)) fail(`${w}: id ausente ou repetido.`)
      seenIds.add(e.id as string)
      if (!kinds.includes(e.type as string)) fail(`${w}: tipo desconhecido "${e.type}".`)
      if (!iso(e.from) || !iso(e.to) || (e.from as string) > (e.to as string)) fail(`${w}: período inválido.`)
      if (e.dates && !(Array.isArray(e.dates) && e.dates.length && e.dates.every((d) => iso(d) && d >= (e.from as string) && d <= (e.to as string)))) fail(`${w}: dias fora do período.`)
      if (e.except && !(Array.isArray(e.except) && e.except.every((d) => iso(d) && d >= (e.from as string) && d <= (e.to as string)))) fail(`${w}: dias de exceção fora do período.`)
      for (const k of ['time', 'price']) if (k in e && (typeof e[k] !== 'string' || !(e[k] as string).trim())) fail(`${w}: "${k}" vazio; sem o dado, tire o campo.`)
      if (/\b(vaga de emprego|patrocinad|cupom|desconto exclusivo)\b/i.test(`${e.title} ${e.text}`)) fail(`${w}: parece anúncio ou vaga.`)
      for (const k of ['title', 'place', 'text', 'source']) if (typeof e[k] !== 'string' || !(e[k] as string).trim()) fail(`${w}: falta "${k}".`)
      if (typeof e.url !== 'string' || !/^https:\/\//.test(e.url) || /instagram|facebook|tiktok|twitter|\/\/(www\.)?x\.com|fever\.pxf|[?&](utm_|aff|ref=|partner)/.test(e.url)) fail(`${w}: precisa de página oficial em https, sem rede social nem link de afiliado.`)
    }
    // Complemento e imagens, por id. Evento sem eles não trava: a página se vira com o registro.
    const read = (f: string) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8')) as { events: Record<string, Record<string, unknown>> }
    for (const [id, x] of Object.entries(read('agenda-extra.json').events)) {
      const w = `agenda-extra.json: "${id}"`, e = agenda.events.find((v) => v.id === id)
      // Atividade que já saiu de agenda.json (venceu): a sobra não trava a atualização automática, só avisa.
      if (!e) { console.warn(`Aviso: ${w}: a atividade saiu de agenda.json; a entrada pode ser apagada.`); continue }
      const now = basedOn(e), old = x.based as typeof now | undefined
      if (!old) fail(`${w}: falta "based" (os dias, o horário, o preço e o lugar do registro).`)
      else for (const k of ['days', 'time', 'price', 'place'] as const) if (old[k] !== now[k]) console.warn(`Aviso: ${w}: "${k}" mudou em agenda.json; o complemento que dependia dele não é usado até ser revisto.`)
      const { lat, lng, coordSource, guide } = x as { lat?: number; lng?: number; coordSource?: string; guide?: string }
      if (lat !== undefined || lng !== undefined) {
        if (!(lat! > 41.25 && lat! < 41.6 && lng! > 1.9 && lng! < 2.35)) fail(`${w}: coordenada fora da área metropolitana.`)
        if (!/^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/.test(coordSource ?? '')) fail(`${w}: coordenada sem "coordSource" do OpenStreetMap.`)
      }
      if (guide && !(guide.startsWith('museu/') ? museums.some((m) => `museu/${m.id}` === guide) : attractions.some((p) => p.id === guide))) fail(`${w}: ficha inexistente "${guide}".`)
      for (const h of [x.time, ...Object.values((x.week ?? {}) as object), ...Object.values((x.special ?? {}) as object)]) if (h !== undefined && h !== null && !/\d{1,2}h/.test(String(h))) fail(`${w}: horário fora do padrão "${h}".`)
      if (Object.keys((x.week ?? {}) as object).some((d) => !/^[0-6]$/.test(d)) || Object.keys((x.special ?? {}) as object).some((d) => !iso(d))) fail(`${w}: dia inválido em "week" ou "special".`)
    }
    // A imagem de divulgação, sem licença conferida, foi autorizada pelo dono só para a Agenda: fica na pasta própria, com organizador e origem.
    const bank = ['photos.json', 'photos-sights.json', 'photos-museums.json', 'photos-traditions.json', 'photos-beyond.json'].flatMap((f) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8')) as Photo[])
    const used = new Set<string>()
    for (const [id, p] of Object.entries(read('agenda-photos.json').events)) {
      const w = `agenda-photos.json: "${id}"`
      if (!agenda.events.some((v) => v.id === id)) { if (p.tipo === 'divulgacao') used.add(String(p.arquivo ?? '')); console.warn(`Aviso: ${w}: a atividade saiu de agenda.json; a entrada e a imagem podem ser apagadas.`); continue }
      if (p.tipo === 'sem-foto') continue
      if (p.tipo === 'divulgacao') {
        const file = String(p.arquivo ?? '')
        used.add(file)
        if (!/^images\/agenda\/[a-z0-9-]+\.jpg$/.test(file) || !existsSync(join(root, 'public', file))) fail(`${w}: imagem de divulgação só em public/images/agenda/, e o arquivo tem de existir.`)
        if (!p.organizador || !/^https:\/\//.test(String(p.origem ?? '')) || !p.licenca) fail(`${w}: imagem de divulgação sem organizador, origem em https ou licença registrada.`)
      } else if (p.tipo === 'lugar' || p.tipo === 'ilustrativa') {
        const from = bank.find((v) => v.id === p.foto)
        if (!from || !from.author || !from.license || !/^https:\/\//.test(from.source)) fail(`${w}: a foto "${p.foto}" não está no acervo com autor, licença e fonte.`)
        else if (p.autor !== from.author || p.licenca !== from.license || p.fonte !== from.source || p.arquivo !== `${from.file}-400.jpg` || ![`${from.file}-800.jpg`, `${from.file}.jpg`].includes(String(p.grande))) fail(`${w}: o crédito ou o arquivo não é o do acervo.`)
        for (const f of [p.arquivo, p.grande]) if (!existsSync(join(root, 'public', String(f)))) fail(`${w}: falta o arquivo ${f}.`)
      } else fail(`${w}: tipo de imagem desconhecido "${p.tipo}".`)
    }
    const folder = join(root, 'public/images/agenda')
    for (const f of existsSync(folder) ? readdirSync(folder) : []) if (!f.startsWith('.') && !used.has(`images/agenda/${f}`)) fail(`public/images/agenda/${f}: imagem sem registro em agenda-photos.json.`)
    // Fora da Agenda, a imagem de divulgação continua proibida.
    for (const f of readdirSync(join(root, 'src/data')).filter((f) => f.endsWith('.json') && f !== 'agenda-photos.json')) if (readFileSync(join(root, 'src/data', f), 'utf8').includes('images/agenda/')) fail(`${f}: usa imagem de divulgação da Agenda; ela só vale nas atividades.`)
  }
  // Nota do guia: calculada por critério fixo; o arquivo tem de ser o que o script produz hoje.
  if (JSON.stringify(guideRatings()) !== readFileSync(join(root, 'src/data/ratings.json'), 'utf8')) fail('ratings.json está desatualizado: execute node scripts/build-ratings.ts.')
  // O mesmo museu, o mesmo preço: museums.json e paid-inside.json.
  const inside = JSON.stringify(JSON.parse(readFileSync(join(root, 'src/data/paid-inside.json'), 'utf8')))
  for (const [id, name] of [['picasso', 'Museu Picasso'], ['miro', 'Fundació Joan Miró']]) {
    const paid = inside.match(new RegExp(`"nome":"${name}","adulto":(null|[\\d.]+)`))?.[1], said = museums.find((m) => m.id === id)?.price.text.match(/^(\d+) €/)?.[1]
    if (!paid || paid !== said) fail(`paid-inside.json: "${name}" custa ${paid}, mas museums.json diz ${said}.`)
  }
  for (const p of museumPhotos) {
    if (!museums.some((m) => m.id === p.place) || p.id !== `museum-${p.place}`) fail(`photos-museums.json, "${p.id}": museu inexistente.`)
    if (!p.author || !p.license || !/^https:\/\//.test(p.source) || !existsSync(join(root, `public/${p.file}.jpg`)) || !existsSync(join(root, `public/${p.file}-400.jpg`))) fail(`photos-museums.json, "${p.id}": crédito incompleto ou arquivo em falta.`)
  }
}

// Molde das fichas (src/data/molde/<ficha>.json): toda ficha de lugar e de festa tem o seu, completo e no mesmo padrão.
// É o que barra a publicação de uma ficha fora do molde. FICHAS_EM_OBRA=1 só perdoa o arquivo que ainda falta, enquanto o conteúdo é escrito.
{
  type Linha = { o?: string; v?: string; n?: string; ano?: string }
  type Ponto = { um?: string; g?: string; guia?: string; meta?: string; avisos?: string[]; antes?: string; ir?: string }
  type MoldeFile = { quadro?: { r?: string; b?: string; s?: string; para?: string }[]; dicas?: { r: string; t: string }[]; datas?: string[]; guia?: string; grupos?: { id: string; nome: string }[]; pontos?: Ponto[]; horarios?: Linha[]; precos?: Linha[]; abas?: string[] }
  const dir = join(root, 'src/data/molde'), data = join(root, 'src/data')
  const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '')
  const norm = (t: string) => t.replace(/\u00a0/g, ' ').replace(/[–—]/g, '-').replace(/\s+/g, ' ').toLowerCase()
  const rotulos = ['Antes de sair', 'Melhor hora', 'Ordem do dia', 'Se chover', 'Com crianças', 'Subidas', 'Trilhas', 'Reserva', 'Onde ficar para ver', 'Atenção']
  const lugar = ['Quanto tempo', 'Quanto custa', 'Sem carro', 'Reservar'], festa = ['Quando', 'Onde', 'Quanto custa', 'Reservar']
  const keyed = ['practical/city.json', 'practical/transport.json', 'car-times.json', ...readdirSync(join(data, 'verified')).map(f => `verified/${f}`)].map(f => JSON.parse(read(join(data, f))) as Record<string, unknown>)
  const trailsAll = JSON.parse(read(join(data, 'trails.json'))) as Trail[], storiesAll = JSON.parse(read(join(data, 'stories.json'))) as Record<string, Story>
  const { transitIds } = await import('../src/transit-ids.ts')
  const walksAll = JSON.parse(read(join(data, 'walks.json'))) as { fichas: Record<string, unknown> }, modesAll = JSON.parse(read(join(data, 'visit-modes.json'))) as Record<string, unknown>
  const obra = process.env.FICHAS_EM_OBRA === '1'
  let faltam = 0
  for (const place of [...attractions, ...beyond] as Place[]) {
    const id = place.id, file = join(dir, `${id}.json`), where = `molde/${id}.json`
    if (!existsSync(file)) { faltam++; if (!obra) fail(`${where}: a ficha não tem o arquivo do molde.`); continue }
    let m: MoldeFile
    try { m = JSON.parse(readFileSync(file, 'utf8')) } catch { fail(`${where}: JSON inválido.`); continue }
    const sights = existsSync(join(data, 'sights', `${id}.json`)) ? JSON.parse(read(join(data, 'sights', `${id}.json`))) as SightFile : undefined
    const total = place.see.length + (sights?.extras?.length ?? 0)
    const q = m.quadro ?? [], rs = q.map(x => x.r).join('|')
    if (q.length !== 4 || (rs !== lugar.join('|') && rs !== festa.join('|'))) fail(`${where}: o quadro precisa das quatro respostas do molde, na ordem.`)
    for (const x of q) if (!x.b || x.b.length > 24 || (x.s?.length ?? 0) > 62) fail(`${where}: resposta do quadro vazia ou longa ("${x.r}").`)
    const p = m.pontos ?? []
    if (p.length !== total) fail(`${where}: ${p.length} pontos no molde, ${total} na ficha.`)
    p.forEach((x, i) => {
      if (!x.um || x.um.length > 95 || !x.um.endsWith('.')) fail(`${where}, ponto ${i + 1}: falta a frase curta, ou é longa, ou não termina com ponto.`)
      if ((x.meta?.length ?? 0) > 70 || x.avisos?.some(a => a.length > 42)) fail(`${where}, ponto ${i + 1}: linha de dados ou aviso longo.`)
      if (x.ir && x.ir !== 'trilhas' && x.ir !== 'como-chegar') fail(`${where}, ponto ${i + 1}: "ir" inválido.`)
    })
    const groups = (place as { seeGroups?: unknown[] }).seeGroups
    if (m.grupos) {
      if (groups) fail(`${where}: a ficha já tem grupos na lista; o molde não leva outros.`)
      if (m.grupos.length < 2 || m.grupos.length > 4 || m.grupos.some(g => g.nome.length > 14)) fail(`${where}: de 2 a 4 grupos, de nome curto.`)
      if (p.some(x => !m.grupos!.some(g => g.id === x.g))) fail(`${where}: há ponto sem grupo.`)
    } else if (p.some(x => x.g)) fail(`${where}: ponto com grupo, sem a lista de grupos.`)
    if (!m.grupos && !groups && total >= 8) fail(`${where}: ficha com ${total} pontos precisa de grupos para o filtro.`)
    for (const d of m.dicas ?? []) if (!rotulos.includes(d.r) || d.t.length > 170) fail(`${where}: dica "${d.r}" fora dos rótulos do molde ou longa.`)
    if (new Set((m.dicas ?? []).map(d => d.r)).size !== (m.dicas ?? []).length) fail(`${where}: rótulo de dica repetido.`)
    for (const r of [...(m.horarios ?? []), ...(m.precos ?? [])]) if (!r.o || r.o.length > 38 || !r.v) fail(`${where}: linha de horário ou preço sem valor ou longa ("${r.o}").`)
    if (p.some(x => x.guia) && !m.guia) fail(`${where}: falta a frase que explica o filtro "Passeio do guia".`)
    // Nada inventado: todo número do molde tem de existir nos dados da própria ficha.
    const ids = [id, ...transitIds(id)], trips = dayTrips.filter(t => t.place === id || (id === 'besalu' && t.id === 'besalu-garrotxa'))
    const src = norm([JSON.stringify(place), JSON.stringify(sights ?? ''), ...keyed.flatMap(k => ids.map(i => JSON.stringify(k[i] ?? ''))), JSON.stringify(trailsAll.filter(t => t.place === id)),
      JSON.stringify(trips), ...trips.map(t => JSON.stringify(storiesAll[`passeio:${t.id}`] ?? '')), JSON.stringify(festaOf(id) ?? ''), JSON.stringify(separatePoints[id] ?? ''), JSON.stringify(walksAll.fichas[id] ?? ''), JSON.stringify(modesAll[id] ?? modesAll)].join(' '))
    const texts: string[] = []
    const walk = (o: unknown, k = '') => { if (typeof o === 'string') { if (!['id', 'g', 'para', 'ir'].includes(k)) texts.push(o) } else if (Array.isArray(o)) o.forEach(x => walk(x, k)); else if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => walk(v, kk)) }
    walk(m)
    const nums = new Set(texts.flatMap(t => norm(t).match(/\d+(?:[.,:h]\d+)*/g) ?? []))
    const miss = [...nums].filter(n => ![n, n.replace(/h$/, ''), n.replace('h', ':'), n.replace('h', 'h ')].some(v => src.includes(v)))
    if (miss.length) fail(`${where}: números que não estão nos dados da ficha: ${miss.join(', ')}.`)
    if (texts.some(t => t.includes('!'))) fail(`${where}: ponto de exclamação.`)
  }
  for (const f of readdirSync(dir)) if (f.endsWith('.json') && ![...attractions, ...beyond].some(x => `${x.id}.json` === f)) fail(`molde/${f}: não corresponde a nenhuma ficha.`)
  // Festas e tradições: o quadro de cada uma (src/data/molde-festas.json).
  const quadros = JSON.parse(read(join(data, 'molde-festas.json')) || '{}') as Record<string, { r?: string; b?: string; s?: string }[]>
  const { traditions } = await import('../src/data/traditions.ts')
  for (const t of traditions) {
    const q = quadros[t.id]
    if (!q) { faltam++; if (!obra) fail(`molde-festas.json: falta o quadro de "${t.id}".`); continue }
    if (q.length !== 4 || q.map(x => x.r).join('|') !== festa.join('|')) fail(`molde-festas.json, "${t.id}": o quadro precisa das quatro respostas das festas, na ordem.`)
    if (q.some(x => !x.b || x.b.length > 24 || (x.s?.length ?? 0) > 62)) fail(`molde-festas.json, "${t.id}": resposta vazia ou longa.`)
    const src = norm(JSON.stringify(t) + JSON.stringify(festaOf(t.id) ?? ''))
    const miss = [...new Set(q.flatMap(x => norm(`${x.b} ${x.s ?? ''}`).match(/\d+(?:[.,:h]\d+)*/g) ?? []))].filter(n => !src.includes(n))
    if (miss.length) fail(`molde-festas.json, "${t.id}": números que não estão nos dados da festa: ${miss.join(', ')}.`)
  }
  for (const k of Object.keys(quadros)) if (!traditions.some(t => t.id === k)) fail(`molde-festas.json: "${k}" não é uma festa do guia.`)
  if (faltam && obra) console.warn(`Molde das fichas: faltam ${faltam} arquivo(s). Com FICHAS_EM_OBRA=1 isto não barra; na publicação, barra.`)
}

if (errors.length) {
  console.error(`Verificação falhou com ${errors.length} problema(s):\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`OK: ${attractions.length} atrações, ${beyond.length} na Catalunha, ${itineraries.length} itinerários, ${trips.length} roteiros, ${dayTrips.length} passeios de um dia, ${dishes.length} pratos, ${(await import('../src/data/traditions.ts')).traditions.length} tradições, ${photos.length} fotografias.`)
