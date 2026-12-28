/**
 * Roteiros no Google Maps: links de rotas (Maps URLs) e arquivo KML para o Google My Maps.
 * Usado pelas páginas do guia (guide-days.ts) e pelo planejador (planner/export.ts). Funções puras, menos downloadKml.
 * Nada aqui sabe o endereço de casa: em Barcelona a ponta é um ponto do dia ou o centro da cidade, a não ser que quem chama passe `home` (só as páginas dos roteiros do guia, e só no navegador).
 */
import { slug } from './slug.ts'

export type MapPoint = { name: string; lat: number; lng: number }
export type MapStop = MapPoint & {
  /** Hora do plano, "HH:MM" */
  time?: string
  /** Duração, como o plano a escreve */
  stay?: string
  /** Página do lugar no guia (caminho interno, "/lugar/…") */
  url?: string
  /** Opcional ou alternativa: vai no arquivo, mas não na rota */
  extra?: string
  /** Só se chega de trem: a estação de baixo, até onde vai a estrada */
  station?: MapPoint
}
export type MapDay = {
  title: string
  /** Nome da pasta e dos marcadores no arquivo, quando não é um dia (duas vilas numa ficha) */
  label?: string
  /** Na ordem do plano; as que não têm coordenada são ignoradas */
  stops: (Omit<MapStop, 'lat' | 'lng'> & { lat?: number; lng?: number })[]
  /** Onde o dia começa e acaba, só como zona. Sem isto: a primeira e a última parada. */
  from?: MapPoint
  to?: MapPoint
  /** Como se fazem os trechos longos; `walking`: o dia inteiro a pé */
  by: 'driving' | 'transit' | 'walking'
  /** A casa. Com isto, o dia que sairia do centro de Barcelona (ou das próprias paradas) começa e acaba aqui. */
  home?: MapPoint
  /** Traçado real do percurso. Sem isto, o arquivo leva um traço reto entre as paradas. */
  line?: [lat: number, lng: number][]
}
export type MapLink = { href: string; mode: 'driving' | 'walking' | 'transit'; from?: string; to: string; stops: number }

/** O Google aceita até 9 paradas intermediárias num link (3 no navegador do celular). developers.google.com/maps/documentation/urls */
export const MAX_WAYPOINTS = 9
export const PHONE_WAYPOINTS = 3
/** Praça central, o mesmo ponto genérico da base "barcelona" do planejador. */
export const centre: MapPoint = { name: 'centro de Barcelona', lat: 41.387, lng: 2.17 }
export const dayColours = ['#a83f24', '#174a63', '#4c6b2f', '#7a3e78', '#8a5a00', '#1f6f6a', '#5a4a3a']
export const modeName = { driving: 'de carro', walking: 'a pé', transit: 'transporte público' }

const inTown = (p: MapPoint) => p.lat > 41.33 && p.lat < 41.46 && p.lng > 2.08 && p.lng < 2.24
/** Linha reta, em km. */
const air = (a: MapPoint, b: MapPoint) => Math.hypot((a.lat - b.lat) * 111.2, (a.lng - b.lng) * 111.2 * Math.cos((a.lat * Math.PI) / 180))
const located = (s: MapDay['stops'][number]): s is MapStop => Number.isFinite(s.lat) && Number.isFinite(s.lng)
/** As paradas que têm coordenada, na ordem do plano. */
export const mapStops = (d: MapDay): MapStop[] => d.stops.filter(located)

function url(points: MapPoint[], mode: MapLink['mode']) {
  const at = (p: MapPoint) => encodeURIComponent(`${p.lat},${p.lng}`), middle = points.slice(1, -1)
  return `https://www.google.com/maps/dir/?api=1${points.length > 1 ? `&origin=${at(points[0])}` : ''}&destination=${at(points.at(-1)!)}${middle.length ? `&waypoints=${middle.map(at).join('%7C')}` : ''}&travelmode=${mode}`
}

/**
 * Links de um dia. A pé e de carro, um link leva várias paradas; o transporte público não as aceita, por isso vai um link por trecho.
 * Dentro de Barcelona o dia é um só link a pé, mesmo com metrô pelo meio (ver dayNote).
 */
export function dayLinks(d: MapDay): MapLink[] {
  const all = mapStops(d), route = all.filter(s => !s.extra)
  // Dia à escolha: cada lugar é uma ida diferente, a partir de onde se dormiu
  if (!route.length) return all.map(s => dayLinks({ ...d, stops: [{ ...s, extra: undefined }], to: undefined })[0])
  const town = route.every(inTown)
  const points: MapPoint[] = route.flatMap(s => (s.station ? [s.station, s, s.station] : [s]))
  // Uma ponta entra quando fica longe da parada vizinha. Na cidade, o dia começa e acaba nas próprias paradas.
  const away = (end: MapPoint | undefined, near: MapPoint) => end && !(inTown(end) && inTown(near)) && air(end, near) > 1
  const first = points[0], last = points.at(-1)!
  // Com a casa, a ponta que seria o centro (ou nenhuma) passa a ser ela, sempre: o dia começa e acaba à porta.
  const generic = (p: MapPoint | undefined) => !p || p === centre
  if (d.home && generic(d.from)) points.unshift(d.home)
  else if (away(d.from, first)) points.unshift(d.from!)
  if (d.home && generic(d.to)) points.push(d.home)
  else if (away(d.to, last)) points.push(d.to!)
  if (points.length === 1 && town) points.unshift(centre)
  const path = points.filter((p, i) => !i || p.lat !== points[i - 1].lat || p.lng !== points[i - 1].lng)
  if (path.length === 1) return [{ href: url(path, 'walking'), mode: 'walking', to: path[0].name, stops: 1 }] // dorme-se ao lado

  const rail = new Set(route.flatMap(s => (s.station ? [`${s.lat},${s.lng}`] : []))), key = (p: MapPoint) => `${p.lat},${p.lng}`
  const modeOf = (a: MapPoint, b: MapPoint): MapLink['mode'] => {
    if (d.by === 'walking') return 'walking'
    if (rail.has(key(a)) || rail.has(key(b))) return 'transit'
    if (inTown(a) && inTown(b)) return route.length === 1 && air(a, b) > 2 ? 'transit' : 'walking'
    return d.by === 'transit' && air(a, b) < 1.5 ? 'walking' : d.by
  }
  const runs: { mode: MapLink['mode']; points: MapPoint[] }[] = []
  for (let i = 1; i < path.length; i++) {
    const mode = modeOf(path[i - 1], path[i]), run = runs.at(-1)
    if (run && run.mode === mode && mode !== 'transit' && run.points.length < MAX_WAYPOINTS + 2) run.points.push(path[i])
    else runs.push({ mode, points: [path[i - 1], path[i]] })
  }
  const real = new Set(route.map(key))
  return runs.map(r => ({ href: url(r.points, r.mode), mode: r.mode, from: r.points[0].name, to: r.points.at(-1)!.name, stops: r.points.filter(p => real.has(key(p))).length }))
}

/** O que o link não consegue mostrar, em uma ou duas frases; vazio quando não há nada a dizer. */
export function dayNote(d: MapDay, links = dayLinks(d)): string {
  const all = mapStops(d), route = all.filter(s => !s.extra), many = (l: MapLink) => (l.href.match(/%7C/g)?.length ?? -1) + 1
  return [
    d.by !== 'walking' && links.some(l => l.mode === 'walking') && route.some((s, i) => i && inTown(s) && inTown(route[i - 1]) && air(route[i - 1], s) > 2) && 'A rota abre a pé, porque o Google não aceita várias paradas no transporte público. Nos trechos longos, use metrô ou ônibus.',
    links.length > 1 && links.some(l => l.mode === 'transit') && route.length > 0 && 'No transporte público, o Google só aceita um trecho por link.',
    route.length > 0 && route.length < all.length && 'Opcionais e alternativas ficam fora da rota; estão no arquivo KML.',
    !route.length && all.length > 1 && 'Escolha um: cada link é uma ida diferente.',
    links.length > 1 && route.length > 0 && links.every(l => l.mode === links[0].mode && l.mode !== 'transit') && 'São paradas demais para um link só: abra a Parte 1 e, quando ela acabar, a seguinte.',
    links.some(l => many(l) > PHONE_WAYPOINTS) && `No celular, use o app do Google Maps. Sem o app, o navegador aceita no máximo ${PHONE_WAYPOINTS} paradas entre o começo e o fim, e as outras podem não aparecer.`,
  ].filter(Boolean).join(' ')
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
/** Nome curto para o rótulo: "Girona, junto ao Barri Vell" → "Girona". */
const brief = (s: string) => cap(s.split(/ — |, | \(| ou /)[0])
/** "Parte 1: de carro, Barcelona → Besalú". Com um link só, o rótulo do botão basta. */
export const linkText = (l: MapLink, i: number, d: MapDay) =>
  `${mapStops(d).every(s => s.extra) ? 'Opção' : 'Parte'} ${i + 1}: ${modeName[l.mode]}, ${l.from ? `${brief(l.from)} → ` : 'até '}${brief(l.to)}`
/** Linhas para o texto copiado e o e-mail. */
export const dayLines = (d: MapDay): string[] => {
  const links = dayLinks(d)
  return links.map((l, i) => (links.length > 1 ? `Google Maps, ${linkText(l, i, d).replace(/^./, c => c.toLowerCase())}: ${l.href}` : `Google Maps (${modeName[l.mode]}): ${l.href}`))
}

// ───────── KML 2.2 ─────────

/** Escapa para XML e tira o que o XML 1.0 não admite (controles, metades soltas de emoji). */
export const xml = (s: string) =>
  s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
/** #rrggbb → aabbggrr */
const kmlColour = (hex: string) => `ff${hex.slice(5, 7)}${hex.slice(3, 5)}${hex.slice(1, 3)}`

/** Uma pasta por dia, um marcador numerado por parada e um traço com a ordem. `site`: endereço público do guia, com barra no fim. */
export function kml(name: string, days: MapDay[], site: string): string {
  const root = site.replace(/\/*$/, '/'), used = days.map((d, i) => ({ d, i, stops: mapStops(d) })).filter(x => x.stops.length)
  const tag = (t: string, s: string) => `<${t}>${xml(s)}</${t}>`
  const styles = used.map(({ i }) => {
    const c = kmlColour(dayColours[i % dayColours.length])
    return `<Style id="dia-${i + 1}"><IconStyle><color>${c}</color><scale>1.1</scale><Icon><href>https://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon></IconStyle><LineStyle><color>${c}</color><width>3</width></LineStyle></Style>`
  })
  const folders = used.map(({ d, i, stops }) => {
    const line = stops.filter(s => !s.extra), at = (s: MapPoint) => `${s.lng},${s.lat},0`
    // O My Maps pode juntar as pastas numa camada só: o dia vai também no nome de cada marcador.
    const day = d.label ? `${d.label} · ` : days.length > 1 ? `Dia ${i + 1} · ` : ''
    return [
      '<Folder>', tag('name', !d.label && days.length > 1 ? `Dia ${i + 1}: ${d.title}` : d.title),
      ...stops.map((s, n) => [
        '<Placemark>', tag('name', `${day}${n + 1}. ${s.name.split(' — ')[0]}${s.extra ? ` (${s.extra})` : ''}`),
        tag('description', [s.time && `Horário do plano: ${s.time}`, s.stay && `Duração: ${s.stay}`, s.url && `No guia: ${root}${s.url.replace(/^\//, '')}`].filter(Boolean).join('\n')),
        `<styleUrl>#dia-${i + 1}</styleUrl><Point><coordinates>${at(s)}</coordinates></Point></Placemark>`,
      ].join('')),
      ...(line.length > 1 ? [
        `<Placemark>${tag('name', `${day}${d.line ? 'Percurso a pé' : 'Ordem das paradas'}`)}${tag('description', d.line ? 'Traçado calculado sobre o OpenStreetMap.' : 'Traço reto, só para mostrar a ordem: não segue ruas nem estradas.')}<styleUrl>#dia-${i + 1}</styleUrl><LineString><tessellate>1</tessellate><coordinates>${(d.line?.map(([lat, lng]) => ({ name: '', lat, lng })) ?? line).map(at).join(' ')}</coordinates></LineString></Placemark>`,
      ] : []),
      '</Folder>',
    ].join('\n')
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>', '<kml xmlns="http://www.opengis.net/kml/2.2">', '<Document>',
    tag('name', name), tag('description', 'Guia de Barcelona e Catalunha. Horários e durações são sugestões; confirme aberturas e transportes antes de ir.'),
    ...styles, ...folders, '</Document>', '</kml>', '',
  ].join('\n')
}
export const kmlName = (name: string) => `${slug(name).slice(0, 60).replace(/-+$/, '') || 'roteiro'}.kml`
export const hasStops = (days: MapDay[]) => days.some(d => mapStops(d).length > 0)

/** Um arquivo de texto em UTF-8, para baixar ou compartilhar. */
export const textFile = (name: string, type: string, text: string) => new File([text], name, { type: `${type};charset=utf-8` })
/** Entrega um arquivo ao navegador. */
export function saveBlob(file: File) {
  const href = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = href
  a.download = file.name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 60_000)
}
export const kmlFile = (name: string, days: MapDay[], site: string) => textFile(kmlName(name), 'application/vnd.google-earth.kml+xml', kml(name, days, site))
export const downloadKml = (name: string, days: MapDay[], site: string) => saveBlob(kmlFile(name, days, site))
