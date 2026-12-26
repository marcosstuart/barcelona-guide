/**
 * Mapa e percurso a pé das fichas que se percorrem na rua (bairros, cidades, vilas, parques): gera src/data/walks.json.
 * Aqui ficam a escolha dos pontos e a ordem da visita. Coordenadas: OpenStreetMap, pelo número do objeto (Nominatim, "lookup"); num
 * caso, Wikipédia. Distância, tempo e traçado de cada trecho: o mesmo serviço de rotas a pé de build-routes.ts e planejamento/a-pe.ts.
 * Uso: node scripts/build-walks.ts [pasta de cache]
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { attractions } from '../src/data/attractions.ts'
import { beyond } from '../src/data/beyond.ts'
import type { SightFile, Walk, WalkFile, WalkPoint, WalkStation } from '../src/data/types.ts'

const criterio = 'Entram as fichas com pelo menos 4 pontos localizáveis e espalhados, em ruas ou caminhos abertos. Ficam de fora edifícios únicos e recintos de uma só visita (Sagrada Família, Casa Batlló, La Pedrera, Palau de la Música, Sant Pau, Santa Maria del Mar, Camp Nou, Arc de Triomf, Tibidabo, PortAventura, Vall de Núria), mirantes com menos de 4 pontos (Bunkers, Mirador de l’Alcalde), estações de esqui, festas e tradições, e as fichas que já têm no mapa os seus dois ou três lugares separados (mosteiros, Vallter e Port del Comte, Cap de Creus e Aiguamolls). Onde os pontos ficam a quilômetros uns dos outros, o mapa é de carro e não traz percurso.'

/** Item de "O que ver" (índice), pátio ou ponto acrescentado ("E0"), ou vários itens no mesmo ponto. */
type Ref = number | 'E0' | number[]
/** [itens, objeto do OpenStreetMap ou artigo da Wikipédia, nome quando não é o do item, nota, false: não abre detalhes, porque o item trata sobretudo de outro lugar] */
type P = [Ref, string, string?, string?, false?]
type Spec = {
  carro?: true
  partes: { titulo?: string; de?: WalkStation; ate?: WalkStation; pontos: P[] }[]
  /** Longe do percurso: aparecem no mapa com outra cor e na lista à parte */
  fora?: P[]
  /** Itens sem ponto no mapa: atividade ou "vários lugares" (sem-lugar), ou lugar sem coordenada em fonte aberta (sem-coordenada) */
  sem?: { lugar?: number[]; coordenada?: number[] }
}
const rua = 'O marcador fica no meio da rua.'
const metro = (linha: string, estacao: string): WalkStation => ({ linha: `Metrô ${linha}`, estacao })
/** Estações com posição própria: destas se calcula também o trecho a pé até o começo, ou desde o fim. */
const estacoes: Record<string, string> = { Sitges: 'N7201964187', Girona: 'N7490586752', Figueres: 'N7512362062', Tarragona: 'N13894696022', 'Arc de Triomf': 'N5264057227' }

const spec: Record<string, Spec> = {
  'barri-gotic': { partes: [{ de: metro('L4', 'Jaume I'), ate: metro('L3', 'Liceu'), pontos: [
    [2, 'N1643199193'], [1, 'R18708616'], ['E0', 'W454488169', undefined, 'O pátio é grátis; o museu é pago.'], [0, 'R3298476'], [6, 'N209135160', 'Muralhas romanas: as torres da Plaça Nova', 'Outro trecho da muralha fica na Plaça de Ramon Berenguer el Gran, perto do metrô Jaume I.'], [5, 'W643140494'], [7, 'N2456223233'], [3, 'W336830730'], [4, 'R18708613'],
  ] }], sem: { lugar: [8] } },
  'el-born': { partes: [{ de: metro('L4', 'Jaume I'), ate: metro('L1', 'Arc de Triomf'), pontos: [
    [3, 'W188938001'], [4, 'W4745032', undefined, rua], [0, 'W51260215'], [7, 'W235744929', 'Fossar de les Moreres', 'Praça encostada à basílica, com uma chama em memória dos mortos de 1714.', false], [1, 'W22430203'], [2, 'W136060835'], [5, 'R271463', undefined, 'O marcador fica no meio do parque.'],
  ] }], sem: { lugar: [6] } },
  'la-rambla-boqueria': { partes: [{ pontos: [[4, 'N430607924'], [[0, 1], 'R6288735', 'Mercat de la Boqueria'], [3, 'W530526739'], [2, 'W10426929'], [6, 'W126451774'], [7, 'W231284639', 'Port Vell, pela Rambla de Mar']] }], sem: { lugar: [5] } },
  'passeig-de-gracia': { partes: [{ ate: metro('L3 ou L5', 'Diagonal'), pontos: [[7, 'W126299773', 'Plaça de Catalunya'], [4, 'W679019157'], [[3, 2], 'R9427552', 'Casa Amatller e Illa de la Discòrdia'], [0, 'R9427554'], [1, 'R8974896']] }], sem: { lugar: [5, 6] } },
  'park-guell': { partes: [{ de: metro('L3', 'Lesseps ou Vallcarca'), ate: metro('L3', 'Lesseps ou Vallcarca'), pontos: [[[0, 1], 'W295826465', 'Escadaria principal e El Drac'], [2, 'R14718228'], [[3, 4], 'W1105836970', 'Plaça de la Natura e banco de trencadís'], [6, 'W126856515'], [5, 'W61942853', 'Viadutos de pedra: o do Meio', rua.replace('da rua', 'do caminho')], [7, 'N6286148116', 'Turó de les Tres Creus, o mirante mais alto']] }] },
  'parc-de-la-ciutadella': { partes: [{ de: metro('L1', 'Arc de Triomf'), ate: metro('L4', 'Ciutadella | Vila Olímpica'), pontos: [[4, 'W33570474'], [0, 'W135115868'], [5, 'N1497569358', 'O mamute, entre as esculturas do parque'], [1, 'R169820'], [2, 'W1027666429', 'Jardim da antiga praça de armas'], [3, 'R118402']] }], sem: { lugar: [6] } },
  'passeig-de-sant-joan': { partes: [{ de: metro('L1', 'Arc de Triomf'), ate: metro('L4 ou L5', 'Verdaguer'), pontos: [[4, 'W377875377', 'Arc de Triomf, o começo da avenida'], [2, 'N1962716248', 'Biblioteca Pública Arús'], [3, 'N14080861552', 'Plaça de Tetuan'], [2, 'W262600454', 'Convento das Salesas'], [4, 'W642767410', 'Monumento a Verdaguer'], [2, 'R9342908', 'Palau Macaya'], [4, 'W271470036', 'Font d’Hèrcules']] }], sem: { lugar: [0, 1, 5] } },
  barceloneta: { partes: [{ de: metro('L4', 'Barceloneta'), ate: metro('L4', 'Ciutadella | Vila Olímpica'), pontos: [[4, 'W359739474', 'Port Vell, no Moll de la Barceloneta'], [2, 'N8528172917', 'Casa de la Barceloneta, no bairro antigo'], [6, 'R21282017'], [0, 'R7333373'], [1, 'W887811086', undefined, 'O marcador fica num ponto do calçadão.'], [5, 'W1219078280']] }], sem: { lugar: [3] } },
  gracia: { partes: [{ de: metro('L3', 'Fontana'), ate: metro('L3', 'Fontana'), pontos: [[3, 'W132535603', 'Mercat de la Llibertat'], [1, 'W86681381'], [0, 'W1330931571'], [2, 'W9984160'], [3, 'W129725366', 'Carrer de Verdi', rua]] }], sem: { lugar: [4, 5] } },
  montjuic: { partes: [{ de: metro('L1 ou L3', 'Espanya'), pontos: [[8, 'N14075577293'], [9, 'W40547571'], [1, 'W207380871', 'Anel Olímpico, na Plaça d’Europa'], [3, 'W35793637'], [2, 'N4554491957', undefined, 'O marcador fica num dos acessos do estádio.'], [5, 'W216954179', 'Jardins de Laribal'], [4, 'R3347844'], [6, 'N8665832186', 'Teleférico: estação Parc de Montjuïc'], [7, 'N2509826686'], [0, 'R19658818']] }] },
  'placa-espanya-mnac': { partes: [{ de: metro('L1 ou L3', 'Espanya'), pontos: [[0, 'R14695586'], [1, 'R21193576'], [3, 'R14721229', undefined, 'O marcador fica no meio da avenida.'], [2, 'W35816134'], [[4, 5], 'N14075577293', 'MNAC e o seu terraço'], [6, 'W40547571']] }] },
  sitges: { partes: [{ de: { linha: 'Rodalies R2 Sud', estacao: 'Sitges' }, ate: { linha: 'Rodalies R2 Sud', estacao: 'Sitges' }, pontos: [
    [9, 'W309966076', 'Mercado Municipal'], [4, 'R10225105', 'Praia de Sant Sebastià'], [5, 'W366096851'], [6, 'N420182174'], [7, 'R5444887'], [8, 'N3779165120'], [0, 'W231810613'], [1, 'W366096901'], [4, 'R10225083', 'Praia da Fragata'], [3, 'W214687794', undefined, 'O marcador fica num ponto do passeio, que tem 2,5 km.'],
  ] }], sem: { lugar: [2, 10, 11] } },
  montserrat: { partes: [{ de: { linha: 'Trem de cremalheira', estacao: 'Montserrat' }, ate: { linha: 'Trem de cremalheira', estacao: 'Montserrat' }, pontos: [[10, 'N5420212742', 'Estação da cremalheira'], [5, 'N367715785', 'Funicular de Sant Joan: estação de baixo'], [2, 'W1043758936'], [1, 'N7114090488'], [0, 'W77162089'], [6, 'N373377538', 'Funicular de la Santa Cova: estação de cima']] }],
    fora: [[4, 'W182464453', undefined, 'A pé pelo caminho da Santa Cova; a volta é em subida.'], [8, 'N4160825152', 'Creu de Sant Miquel, mirante de uma trilha curta'], [7, 'N3451961521', 'Cume de Sant Jeroni', 'É uma trilha de montanha: veja a seção Trilhas.']], sem: { lugar: [9, 11], coordenada: [3] } },
  girona: { partes: [{ de: { linha: 'AVE, AVANT ou Rodalies R11', estacao: 'Girona' }, ate: { linha: 'AVE, AVANT ou Rodalies R11', estacao: 'Girona' }, pontos: [
    [12, 'W469216156', undefined, 'O marcador fica no meio do parque.'], [10, 'R8158364', 'Plaça de la Independència'], [7, 'R1009233'], [8, 'W63912713'], [9, 'R1012911'], [[0, 1], 'R1012115', 'Catedral, escadaria e nave gótica'], [4, 'W62745635', undefined, 'O marcador fica num ponto do passeio sobre a muralha.'], [11, 'W61947329', 'Pujada de Sant Domènec'], [3, 'R1012015'], [2, 'N795784240'], [5, 'N4847796705', 'Casas do rio Onyar: a Casa Masó'], [10, 'W61943647', 'Rambla de la Llibertat', rua], [6, 'W574250166'],
  ] }], sem: { lugar: [13, 14] } },
  figueres: { partes: [{ de: { linha: 'Rodalies R11', estacao: 'Figueres' }, pontos: [[9, 'W340690778'], [2, 'N5268222212'], [4, 'W276061623'], [6, 'W276188468', 'La Rambla'], [3, 'W272860157'], [7, 'W233182179'], [0, 'R3632680'], [1, 'W660930084', 'Torre Galatea'], [5, 'W232798308']] }], sem: { lugar: [8, 10] } },
  tarragona: { partes: [{ de: { linha: 'Regionais R14, R15, R16 ou R17', estacao: 'Tarragona' }, ate: { linha: 'Regionais R14, R15, R16 ou R17', estacao: 'Tarragona' }, pontos: [
    [6, 'N1512085710'], [0, 'W77502859'], [1, 'W106474110', 'Circo romano'], [5, 'W78239198', undefined, 'O marcador fica na Plaça del Rei, onde está a sede do museu.'], [4, 'R20270010'], [2, 'N11759007070'], [3, 'N14068977107', 'Fórum Provincial, na Plaça del Pallol'], [8, 'W86851112', 'Plaça de la Font, na Part Alta'], [7, 'W704192576', undefined, rua], [3, 'R17304045', 'Fórum da Colônia'],
  ] }], fora: [[9, 'N2380227828'], [11, 'R2172792', 'Platja del Miracle'], [11, 'R7331172', 'Platja de l’Arrabassada'], [10, 'W87292930', undefined, 'Nos arredores: não dá para emendar a pé.']], sem: { lugar: [12] } },
  'tossa-de-mar': { partes: [{ de: { linha: 'Moventis Sarfa, linha 2', estacao: 'Tossa de Mar (Estació)' }, pontos: [
    [9, 'W174170780', 'Igreja de Sant Vicenç, no centro histórico'], [9, 'W80911196', 'Sa Roqueta', rua], [4, 'R8283422'], [1, 'N412839266', 'Torre do Codolar'], [7, 'W387032822'], [2, 'W80909784'], [1, 'N412839261', 'Torre d’en Joanàs'], [0, 'N3903763422', 'Vila Vella: Torre de les Hores, na entrada das muralhas'], [3, 'R8283428'], [5, 'R8283679'],
  ] }], sem: { lugar: [6, 8] } },
  cadaques: { partes: [{ de: { linha: 'Moventis Sarfa, linha 3', estacao: 'Cadaqués (Estació autobusos)' }, pontos: [[1, 'W263532056', 'Casino l’Amistat, no passeio marítimo'], [2, 'R8308295', 'Platja Gran'], [0, 'W128606866'], [1, 'R8308296', 'Port Alguer'], [3, 'N915674609'], [6, 'R8308605', 'Praia de Portlligat']] }], fora: [[[5, 4], 'N365040912', undefined, 'Longe da vila: veja a ficha do Cap de Creus para o acesso.']], sem: { lugar: [7, 8, 9] } },
  besalu: { partes: [{ de: { linha: 'TEISA Barcelona–Olot', estacao: 'Besalú' }, pontos: [[0, 'W457496475'], [1, 'N9228644938'], [4, 'N11544197069'], [3, 'W355533599', 'Plaça dels Jueus, no antigo bairro judaico'], [2, 'W184549883', 'Plaça de la Llibertat, a praça principal'], [5, 'W184549896'], [6, 'W252054495'], [7, 'W355533583', 'Santa Maria, no morro do castelo']] }], sem: { lugar: [8, 9] } },
  montblanc: { partes: [{ de: { linha: 'R13 ou R14, com ônibus de substituição', estacao: 'Montblanc' }, pontos: [
    [1, 'W1496770328', 'Portal de Sant Francesc'], [1, 'W210938319', 'Portal de Sant Jordi'], [3, 'W554670450', 'Plaça Major'], [5, 'W363581662'], [2, 'W210938151'], [4, 'W352253297', 'Carrer dels Jueus, no antigo bairro judeu'], [1, 'W210938298', 'Portal de Bové'], [0, 'W210938318', 'Torre dels Cinc Cantons, na muralha'], [1, 'W274840990', 'Portal de Sant Antoni'], [6, 'W300648001'],
  ] }], fora: [[8, 'W174179237', undefined, 'Só de carro ou de ônibus.'], [9, 'R3628735', undefined, 'Só de carro ou de ônibus.']], sem: { lugar: [7] } },
  rupit: { partes: [{ pontos: [[0, 'W419163102'], [2, 'W419162090'], [1, 'W144454148', 'Carrer del Fossar', rua], [3, 'wiki:ca:Castell de Rupit', 'Restos do castelo, vistos de baixo'], [5, 'W378354107', 'Santa Magdalena, o mirante sobre a vila']] }], fora: [[4, 'N4411355572', 'Mirador do Salt de Sallent', 'É uma caminhada de 3 km: veja a seção Trilhas.'], [7, 'W817515669', 'Pruit: igreja de Sant Andreu']], sem: { lugar: [6] } },
  'peratallada-pals': { partes: [
    { titulo: 'Peratallada', pontos: [[1, 'W846204647'], [[2, 3], 'R15987811', 'Castelo e Torre de l’Homenatge'], [4, 'N11597678169', 'Torre de les Hores de Peratallada, na muralha']] },
    { titulo: 'Pals', pontos: [[7, 'W65244059', 'Plaça Major, na entrada do recinto'], [6, 'W176495977'], [8, 'W176495974'], [10, 'N3682550869', 'Torre d’en Ramonet, na muralha'], [9, 'N4425403424']] },
  ], sem: { lugar: [0, 5, 11] } },
  begur: { carro: true, partes: [{ pontos: [[1, 'W353431880', 'Begur: o Casino, no centro histórico'], [0, 'W353204929'], [2, 'R8266233', 'Sa Riera'], [2, 'R8266648', 'Sa Tuna'], [2, 'R8269151', 'Aiguablava'], [7, 'R8269142', 'Tamariu'], [6, 'W174963085'], [5, 'R8278415', 'Llafranc'], [4, 'N5596188993', 'Port Bo'], [3, 'N523413188', 'Calella de Palafrugell'], [10, 'N4972363882', 'Peratallada'], [10, 'R340871', 'Pals']] }], sem: { lugar: [8, 9] } },
  garrotxa: { carro: true, partes: [{ pontos: [[5, 'R348970', 'Olot'], [3, 'N1241591289', 'Vulcão Montsacopa'], [0, 'N14017902847'], [1, 'N1249956537'], [2, 'W239796450', 'Vulcão de Santa Margarida: a ermida na cratera'], [6, 'N278695155'], [7, 'R347512']] }], sem: { lugar: [4, 8, 9] } },
  'costa-brava': { carro: true, partes: [{ pontos: [[0, 'N3903763422'], [8, 'N495571761', 'Palamós: Museu da Pesca'], [4, 'N523413188', 'Calella de Palafrugell'], [5, 'R8278415', 'Llafranc'], [6, 'R8269142', 'Tamariu'], [3, 'R343837', 'Begur'], [7, 'R340871', 'Pals'], [7, 'N4972363882', 'Peratallada'], [9, 'R8303181', 'Ruínas de Empúries, em L’Escala'], [1, 'R344128', 'Cadaqués'], [2, 'N365040912', 'Farol do Cap de Creus']] }], fora: [[10, 'R4232917', 'Ilhas Medes', 'Só de barco, a partir de l’Estartit.']], sem: { lugar: [11, 12] } },
}

// ───────── Pedidos, com cache e no máximo um por segundo ─────────
const cache = process.argv[2] ?? join(tmpdir(), 'walks-cache')
mkdirSync(cache, { recursive: true })
async function get<T>(url: string): Promise<T> {
  const file = join(cache, `${createHash('md5').update(url).digest('hex')}.json`)
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'))
  for (let n = 0; ; n++) {
    await new Promise((r) => setTimeout(r, 1100 * (n * 5 + 1)))
    const r = await fetch(url, { headers: { 'User-Agent': 'city-guide-routes/1.0' } }).catch(() => undefined)
    if (r?.ok) { const data = await r.json(); writeFileSync(file, JSON.stringify(data)); return data }
    if (n === 3) throw new Error(`${r?.status ?? 'sem resposta'} ${url}`)
  }
}

type Found = { lat: number; lng: number; osm: string; fonte: { nome: string; url: string } }
const types = { N: 'node', W: 'way', R: 'relation' } as const
const found = new Map<string, Found>()
const all = Object.values(spec).flatMap((s) => [...s.partes.flatMap((p) => p.pontos), ...(s.fora ?? [])]).map((p) => p[1])
const ids = [...new Set(all.filter((x) => !x.startsWith('wiki:')))].sort().concat(Object.values(estacoes))
for (let i = 0; i < ids.length; i += 40) {
  const list = await get<{ osm_type: string; osm_id: number; lat: string; lon: string; display_name: string }[]>(`https://nominatim.openstreetmap.org/lookup?format=jsonv2&accept-language=ca&osm_ids=${ids.slice(i, i + 40).join(',')}`)
  for (const x of list) found.set(`${x.osm_type[0].toUpperCase()}${x.osm_id}`, { lat: +(+x.lat).toFixed(5), lng: +(+x.lon).toFixed(5), osm: x.display_name, fonte: { nome: 'OpenStreetMap', url: `https://www.openstreetmap.org/${x.osm_type}/${x.osm_id}` } })
}
// O Nominatim não guarda todos os objetos (portais, placas): esses saem da própria base do OpenStreetMap.
for (const id of ids.filter((x) => !found.has(x))) {
  const kind = types[id[0] as 'N'], r = await get<{ elements: { type: string; lat?: number; lon?: number; tags?: { name?: string } }[] }>(`https://api.openstreetmap.org/api/0.6/${kind}/${id.slice(1)}${kind === 'node' ? '' : '/full'}.json`)
  const pts = r.elements.filter((e) => e.type === 'node'), mid = (k: 'lat' | 'lon') => { const v = pts.map((p) => p[k]!); return +((Math.min(...v) + Math.max(...v)) / 2).toFixed(5) }
  found.set(id, { lat: mid('lat'), lng: mid('lon'), osm: r.elements.find((e) => e.type === kind && e.tags?.name)?.tags?.name ?? '?', fonte: { nome: 'OpenStreetMap', url: `https://www.openstreetmap.org/${kind}/${id.slice(1)}` } })
}
for (const id of new Set(all.filter((x) => x.startsWith('wiki:')))) {
  const [, lang, title] = id.split(':'), r = await get<{ query: { pages: Record<string, { coordinates?: { lat: number; lon: number }[] }> } }>(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&prop=coordinates&titles=${encodeURIComponent(title)}`)
  const c = Object.values(r.query.pages)[0].coordinates![0]
  found.set(id, { lat: +c.lat.toFixed(5), lng: +c.lon.toFixed(5), osm: title, fonte: { nome: 'Wikipédia', url: `https://${lang}.wikipedia.org/wiki/${title.replace(/ /g, '_')}` } })
}

const metres = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => Math.round(Math.hypot((b.lat - a.lat) * 111320, (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180)))
/**
 * Trecho a pé. Portas vizinhas: se a volta passar do triplo, vale a reta. Sem resposta do serviço: reta, marcada como estimada.
 * O serviço mede entre os pontos do caminho mais próximos; quando isso dá menos que a linha reta, soma-se o que falta até os marcadores.
 */
async function leg(a: { nome: string; lat: number; lng: number }, b: { nome: string; lat: number; lng: number }): Promise<NonNullable<WalkPoint['trecho']>> {
  const direct = metres(a, b), straight = { m: direct, min: Math.max(1, Math.round(direct / 75)), est: true as const, linha: [[a.lat, a.lng], [b.lat, b.lng]] as [number, number][] }
  try {
    const r = await get<{ routes: { distance: number; duration: number; geometry: { coordinates: number[][] } }[]; waypoints: { distance: number }[] }>(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a.lng},${a.lat};${b.lng},${b.lat}?overview=simplified&geometries=geojson`)
    const x = r.routes[0], far = r.waypoints.map((w) => Math.round(w.distance)), m = Math.round(x.distance)
    const linha = x.geometry.coordinates.map(([lng, lat]) => [+lat.toFixed(5), +lng.toFixed(5)] as [number, number])
    if (direct < 100 && m > direct * 3) return straight
    if (Math.max(...far) > 60) console.log(`    longe do caminho (${far.join(', ')} m): ${a.nome} → ${b.nome}`)
    if (m < direct) {
      const gap = far.reduce((n, d) => n + d, 0), all = Math.max(direct, m + gap)
      return { m: all, min: Math.max(1, Math.round(x.duration / 60 + (all - m) / 75)), linha: [[a.lat, a.lng], ...linha, [b.lat, b.lng]] }
    }
    return { m, min: Math.max(1, Math.round(x.duration / 60)), linha }
  } catch (e) { console.log(`    SEM ROTA: ${(e as Error).message}`); return straight }
}

const fichas: Record<string, Walk> = {}
for (const [id, s] of Object.entries(spec)) {
  const place = [...attractions, ...beyond].find((p) => p.id === id)!, file = JSON.parse(readFileSync(`src/data/sights/${id}.json`, 'utf8')) as SightFile
  const nameOf = (see: number) => file.items.find((x) => x.see === see)?.name ?? place.see[see].replace(/[:.].*$/, '')
  const point = ([ref, key, nome, nota, abre]: P): WalkPoint => {
    const f = found.get(key)!, ver = ref === 'E0' ? undefined : [ref].flat()
    console.log(`  ${(nome ?? (ver ? nameOf(ver[0]) : file.extras![0].name)).padEnd(52)} ${String(metres(f, place)).padStart(6)} m do ponto da ficha  «${f.osm.split(', ').slice(0, 4).join(', ')}»`)
    return { ...(ver ? { ver } : { extra: 0 }), nome: nome ?? (ver ? nameOf(ver[0]) : file.extras![0].name), lat: f.lat, lng: f.lng, fonte: f.fonte, ...(nota ? { nota } : {}), ...(abre === false ? { semDetalhes: true as const } : {}) }
  }
  console.log(`\n${id}`)
  const partes: Walk['partes'] = []
  for (const p of s.partes) {
    const pontos = p.pontos.map(point)
    if (!s.carro) for (let i = 1; i < pontos.length; i++) pontos[i].trecho = await leg(pontos[i - 1], pontos[i])
    // Da estação ao começo e do fim à estação: à parte, fora do total.
    const walkTo = async (st: WalkStation | undefined, end: WalkPoint, back: boolean) => {
      const at = st && { nome: st.estacao, ...found.get(estacoes[st.estacao])! }
      if (!at?.lat) return st
      const { m, min } = await leg(back ? end : at, back ? at : end)
      return { ...st!, m, min }
    }
    const de = await walkTo(p.de, pontos[0], false), ate = await walkTo(p.ate, pontos.at(-1)!, true)
    const legs = pontos.flatMap((x) => x.trecho ?? []), sum = (k: 'm' | 'min') => legs.reduce((n, x) => n + x[k], 0)
    partes.push({ ...(p.titulo ? { titulo: p.titulo } : {}), ...(de ? { de } : {}), ...(ate ? { ate } : {}), ...(s.carro ? {} : { m: sum('m'), min: sum('min') }), pontos })
    if (!s.carro) console.log(`  = ${p.titulo ?? ''} ${sum('m')} m, ${sum('min')} min; ${de?.m ? `desde a estação ${de.m} m; ` : ''}${ate?.m ? `até a estação ${ate.m} m; ` : ''}trechos: ${legs.map((x) => `${x.m}${x.est ? '*' : ''}`).join(' ')}`)
  }
  fichas[id] = {
    modo: s.carro ? 'carro' : 'a-pe', partes, ...(s.fora ? { fora: s.fora.map(point) } : {}),
    semPonto: [...(s.sem?.lugar ?? []).map((ver) => ({ ver, nome: nameOf(ver), motivo: 'sem-lugar' as const })), ...(s.sem?.coordenada ?? []).map((ver) => ({ ver, nome: nameOf(ver), motivo: 'sem-coordenada' as const }))],
  }
}
const out: WalkFile = { criterio, rotas: { nome: 'routing.openstreetmap.de (OSRM, perfil a pé, dados do OpenStreetMap)', calculadoEm: new Date().toISOString().slice(0, 10) }, fichas }
// Uma linha por ponto: o arquivo continua legível e as diferenças, pequenas.
writeFileSync('src/data/walks.json', JSON.stringify(out, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1,$2]').replace(/\],\s+\[/g, '],[').replace(/"linha": \[\s+\[/g, '"linha": [[').replace(/\]\s+\]/g, ']]') + '\n')
const v = Object.values(fichas), pts = v.flatMap((w) => [...w.partes.flatMap((p) => p.pontos), ...(w.fora ?? [])])
console.log(`\n${v.length} fichas (${v.filter((w) => w.modo === 'carro').length} de carro), ${pts.length} pontos, ${v.flatMap((w) => w.semPonto).filter((x) => x.motivo === 'sem-lugar').length} itens que não são um lugar, ${v.flatMap((w) => w.semPonto).filter((x) => x.motivo === 'sem-coordenada').length} sem coordenada; trechos estimados: ${pts.filter((p) => p.trecho?.est).length}`)
