/**
 * Paradas de cada dia dos roteiros e passeios, na ordem da programação, para os links e o arquivo do Google Maps.
 * Lê src/data/planner.json (que as páginas do guia não carregam, por ser grande) e escreve src/data/route-stops.json.
 * Executar depois de mudar roteiros: node scripts/build-route-stops.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { attractions } from '../src/data/attractions.ts'
import { beyond } from '../src/data/beyond.ts'

type Stop = { p: string; n: number }
type Planner = { lugares: { id: string; nome: string; lat: number; lng: number; url: string }[]; roteiros: { id: string; tipo: string; dias: { escolha?: boolean; sugestoes?: string[]; paradas: Stop[] }[] }[] }

/** O que a página do roteiro mostra e o planejador não copia como visita (almoço no bairro, festa, a outra opção). [lugar, passo, alternativa?] */
const added: Record<string, [string, number, true?][]> = {
  'dias-de-chuva/2': [['casa-batllo', 2, true]],
  'carnaval/1': [['el-born', 1]],
  'noite-de-sant-joan/1': [['barceloneta', 4]],
  'patum-e-corpus/1': [['el-born', 2]],
  'natal/1': [['natal', 0]],
  'cidade-e-arredores/1': [['el-born', 2]],
  'sant-jordi-e-primavera/1': [['el-born', 1]],
  'setembro-em-festa/2': [['santa-tecla', 3]],
  'uma-semana-sem-carro/1': [['el-born', 2]],
  'uma-semana-sem-carro/4': [['gracia', 1]],
}
/** Festas: o lugar da parada, não o nome da ficha. */
const names: Record<string, string> = { natal: 'Fira de Santa Llúcia', 'santa-tecla': 'Seguici Popular de Santa Tecla' }
/** Passo da programação de cada parada dos passeios (day-trips.ts → stops); null: ponto de chegada, sem hora própria. */
const passeios: Record<string, (number | null)[]> = {
  sitges: [null, 1], montserrat: [1], girona: [null, 2], figueres: [1, 3], tarragona: [1, 2], portaventura: [1], 'tossa-de-mar': [1],
  montblanc: [1, 2], 'santes-creus': [1, 2], 'besalu-garrotxa': [1, 2, 4], emporda: [1, 2, 4], rupit: [1], 'vall-de-nuria': [1, 2],
  'la-molina': [1], 'colonia-guell': [1], penedes: [1], vic: [1], cardona: [1, 2],
}

export function routeStops() {
  const planner: Planner = JSON.parse(readFileSync(new URL('../src/data/planner.json', import.meta.url), 'utf8'))
  const known = new Map(planner.lugares.map((l) => [l.id, [l.nome, l.lat, l.lng, l.url] as const]))
  const lugares: Record<string, readonly [string, number, number, string]> = {}
  const use = (id: string) => {
    const b = beyond.find((x) => x.id === id), a = attractions.find((x) => x.id === id)
    lugares[id] = known.get(id) ?? (b ? [names[id] ?? b.name, b.lat, b.lng, `/catalunha/${id}`] : [a!.name, a!.lat, a!.lng, `/lugar/${id}`])
    return id
  }
  /** "lugar@passo"; com "?" no fim, alternativa. */
  const roteiros = Object.fromEntries(planner.roteiros.filter((r) => r.tipo === 'roteiro').map((r) => [r.id, r.dias.map((d, i) => {
    if (d.escolha) return (d.sugestoes ?? []).map((p) => `${use(p)}@?`)
    const list: [string, number, true?][] = d.paradas.map((s) => [s.p, s.n])
    for (const x of added[`${r.id}/${i + 1}`] ?? []) {
      const at = list.findIndex((s) => s[1] > x[1])
      list.splice(at < 0 ? list.length : at, 0, x)
    }
    return list.map(([p, n, alt]) => `${use(p)}@${n}${alt ? '?' : ''}`)
  })]))
  return { lugares, roteiros, passeios }
}

if (import.meta.main) {
  writeFileSync(new URL('../src/data/route-stops.json', import.meta.url), JSON.stringify(routeStops()))
  console.log('src/data/route-stops.json escrito.')
}
