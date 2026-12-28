import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { ExtraSight, Sight, Walk, WalkPoint, WalkStation } from '../data/types'
import type { MapDay, MapStop } from '../gmaps'
import { formatWalk, walkTotal } from '../lib'
import { sameSight, seeId } from '../slug'
import { DayRoute, KmlDownload } from './GoogleMaps'
import LazyMap from './LazyMap'
import { appleMaps, googleMaps } from './MapBlock'
import type { Line, Pin } from './MapView'
import { QuietMark, StateMark } from './StateMark'
import { Block8, Icon } from './ui'
import './walk.css'

export const walkTitle = (w: Walk) => (w.modo === 'carro' ? 'Mapa dos lugares, de carro' : 'Mapa e percurso a pé')

type Part = Walk['partes'][number]
type Item = { id: string; name: string }
type Props = { /** Quantos itens tem a lista "O que ver" antes dos extras: os números do mapa são os da lista */ count: number; walk: Walk; place: string; url: string; sights: Sight[]; extras: ExtraSight[]; /** Página de mapa do guia, já no lugar certo */ seeOn: string }

const station = (s: WalkStation) => `${s.estacao}, ${s.linha}`
const time = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, '0')}` : ''}`)
const far = (s: WalkStation) => `cerca de ${formatWalk(s.m!)}, ${time(s.min!)} a pé`
const letter = (n: number) => String.fromCharCode(65 + n)

/** Um percurso: mapa com os pontos numerados, lista com o trecho desde o ponto anterior e rota no Google Maps. */
function PartMap({ part, fora = [], car, place, day, itemsOf, numOf }: { part: Part; fora?: WalkPoint[]; car: boolean; place: string; day: MapDay; itemsOf: (p: WalkPoint) => Item[]; numOf: (p: WalkPoint) => string }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [whole, setWhole] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const { search } = useLocation()
  const name = part.titulo ?? place
  // De carro não há ordem de percurso: a lista segue a numeração de «O que ver».
  const inOrder = car ? [...part.pontos].sort((a, b) => (Number(numOf(a)) || 999) - (Number(numOf(b)) || 999)) : part.pontos
  const list = [...inOrder.map((p, n) => ({ p, label: numOf(p), key: `p${n}`, out: false })), ...fora.map((p, n) => ({ p, label: letter(n), key: `f${n}`, out: true }))]
  const pins: Pin[] = list.map(x => ({ key: x.key, name: x.p.nome, label: x.label, lat: x.p.lat, lng: x.p.lng, tone: x.out ? 'option' : undefined }))
  const legs = part.pontos.flatMap(p => p.trecho ?? []), guess = legs.some(t => t.est)
  const lines: Line[] = legs.map(t => ({ points: t.linha, dashed: t.est }))
  const on = list.find(x => x.key === picked)
  const details = (p: WalkPoint) => {
    const items = itemsOf(p)
    return items.map(i => <Link key={i.id} to={{ search, hash: i.id }} aria-label={`Ver detalhes: ${i.name}`}>{items.length > 1 ? i.name : sameSight(p.nome, i.name) ? 'Ver detalhes' : `Ver em “${i.name}”`}</Link>)
  }
  // Numa lista longa, o mapa pode ter ficado fora da tela.
  const show = (key: string) => { setPicked(key); box.current?.scrollIntoView({ block: 'nearest' }) }
  const row = ({ p, label, key, out }: (typeof list)[number]) => (
    <li key={key} aria-current={picked === key || undefined}>
      <button type="button" onClick={() => show(key)} aria-label={`${label}. ${p.nome}: mostrar no mapa`}>
        <Block8 colour={out ? 'var(--sea)' : undefined}>{label}</Block8>
        <span>{p.nome}
          {p.trecho && <small>{formatWalk(p.trecho.m)}, {time(p.trecho.min)} a pé desde o ponto anterior{p.trecho.est && <> <StateMark state="estimado" /></>}</small>}
          {p.nota && <small>{p.nota}</small>}
        </span>
      </button>
      <span className="mb-links">{details(p)}</span>
    </li>
  )
  return (
    <div className="wk-part">
      {part.titulo && <h3>{part.titulo}</h3>}
      {!car && (
        <>
          <p className="wk-sum"><strong>{formatWalk(walkTotal(legs))}</strong> e <strong>cerca de {time(part.min!)}</strong> só de caminhada, do primeiro ao último ponto <StateMark state="estimado" /></p>
          <p className="wk-ends">
            Começo: {part.pontos[0].nome}{part.de && `; chegue por ${station(part.de)}${part.de.m ? ` (da estação até aqui, ${far(part.de)})` : ''}`}. Fim: {part.pontos.at(-1)!.nome}{part.ate && `; volte por ${station(part.ate)}${part.ate.m ? ` (daqui até a estação, ${far(part.ate)})` : ''}`}.
          </p>
        </>
      )}
      <div className="mb-map" ref={box}><LazyMap label={`Mapa: ${name}, ${part.pontos.length} pontos numerados`} pins={pins} lines={lines} selected={picked} onSelect={setPicked} recentre={whole} fitZoom={17} focusZoom={car ? 12 : 17} labelZoom={car ? 12 : 18} spread /></div>
      <p className="wk-pick" role="status">{on ? <><span><strong>{on.label}. {on.p.nome}</strong></span>{details(on.p)}</> : 'Toque num número para ver o nome do ponto.'}<button type="button" onClick={() => { setPicked(null); setWhole(n => n + 1) }}>{car ? 'Ver todos os pontos' : 'Ver o percurso inteiro'}</button></p>
      {(guess || fora.length > 0) && <p className="legend">{!car && <span className="lg-walk">Percurso a pé</span>}{guess && <span className="lg-ride">Linha reta: trecho estimado</span>}{fora.length > 0 && <span className="lg-opt">{car ? 'À parte' : 'Fora do percurso'}</span>}</p>}
      <ol className="mb-list wk-list">{list.filter(x => !x.out).map(row)}</ol>
      {!car && <p className="md-note">Os números são os da lista “O que ver”. Toque em “Ver detalhes” para abrir o ponto.</p>}
      <DayRoute day={day} of={car ? `lugares de ${name}` : `percurso a pé, ${name}`} />
      <details className="md-src">
        <summary>Abrir cada ponto no Google Maps ou no Apple Maps</summary>
        <ul>{list.map(x => <li key={x.key}>{x.label}. {x.p.nome}: <a href={googleMaps(x.p)} target="_blank" rel="noreferrer" aria-label={`${x.p.nome} no Google Maps`}>Google Maps</a> · <a href={appleMaps({ ...x.p, name: x.p.nome })} target="_blank" rel="noreferrer" aria-label={`${x.p.nome} no Apple Maps`}>Apple Maps</a></li>)}</ul>
        <p>No Google Maps, os pontos abrem sem os nomes do guia: compare a ordem com a lista acima.</p>
      </details>
      {fora.length > 0 && <><h3 className="wk-h">{car ? 'À parte' : 'Fora do percurso a pé'}</h3><ul className="mb-list wk-list">{list.filter(x => x.out).map(row)}</ul></>}
    </div>
  )
}

/** Mapa e percurso das fichas que se percorrem na rua. Os dados vêm com a ficha; o mapa só carrega a pedido. */
export function WalkMap({ count, walk, place, url, sights, extras, seeOn }: Props) {
  const car = walk.modo === 'carro', many = walk.partes.length > 1
  const itemsOf = (p: WalkPoint): Item[] => {
    const names = p.semDetalhes ? [] : p.ver ? p.ver.flatMap(see => sights.find(s => s.see === see)?.name ?? []) : [extras[p.extra!]?.name].filter(n => !!n)
    return names.map(name => ({ id: seeId(name), name }))
  }
  const numOf = (p: WalkPoint) => (p.semDetalhes ? '•' : p.ver?.length ? String(p.ver[0] + 1) : p.extra != null ? String(count + p.extra + 1) : '•')
  const stop = (p: WalkPoint, extra?: string): MapStop => ({ name: p.nome, lat: p.lat, lng: p.lng, url: `${url}#${itemsOf(p)[0]?.id ?? 'mapa'}`, ...(extra ? { extra } : {}) })
  const days = walk.partes.map((p): MapDay => ({
    title: p.titulo ?? place, by: car ? 'driving' : 'walking', stops: p.pontos.map(x => stop(x)),
    ...(many ? { label: p.titulo } : {}), ...(car ? {} : { line: p.pontos.flatMap(x => x.trecho?.linha ?? []) }),
  }))
  // Os de fora do percurso vão no arquivo, mas não na rota.
  const file = days.map((d, n) => (n || !walk.fora ? d : { ...d, stops: [...d.stops, ...walk.fora.map(p => stop(p, car ? 'à parte' : 'fora do percurso'))] }))
  const no = (motivo: Walk['semPonto'][number]['motivo']) => walk.semPonto.filter(x => x.motivo === motivo).map(x => x.nome).join('; ')
  const loose = no('sem-lugar'), missing = no('sem-coordenada')
  const guess = walk.partes.some(p => p.pontos.some(x => x.trecho?.est))
  return (
    <div className="wk">
      <p className="fine">Os números são os da lista «O que ver». Ponto sem número não está na lista.</p>
      {car ? <p>Estes lugares ficam a quilômetros uns dos outros: o mapa é para quem vai de carro, não é um percurso a pé.</p>
        : many && <p>São {walk.partes.length} vilas separadas, com um percurso a pé em cada uma. Entre elas, vá de carro.</p>}
      {walk.partes.map((p, n) => <PartMap key={p.titulo ?? n} part={p} fora={n ? undefined : walk.fora} car={car} place={place} day={days[n]} itemsOf={itemsOf} numOf={numOf} />)}
      <details className="md-src">
      <summary>Mais opções do mapa</summary>
      <KmlDownload name={car ? place : `${place}, a pé`} days={file} />
      {!car && <p className="fine">A ordem é uma sugestão do guia. As visitas não estão incluídas no tempo: conte à parte o que ficar em cada ponto. Distância e tempo são calculados pelos caminhos a pé do OpenStreetMap, de marcador a marcador, sem contar ladeiras, semáforos nem paradas{guess ? '; onde não há caminho mapeado entre portas vizinhas, vale a linha reta' : ''}.</p>}
      {/* A conferência é da posição no mapa, não de horários nem de acesso. */}
      <p className="fine">Posição dos pontos: OpenStreetMap{[...walk.partes.flatMap(p => p.pontos), ...(walk.fora ?? [])].some(p => p.fonte.nome === 'Wikipédia') && ' e Wikipédia'} <QuietMark state="confirmado" />.{loose && ` Fora do mapa, por não terem um ponto único: ${loose}.`}{missing && ` Sem posição confirmada: ${missing}.`}</p>
      <p className="actions"><Link className="btn btn-quiet" to={seeOn} aria-label={`Ver ${car ? 'a região' : place} no mapa geral`}><Icon name="map" />Ver no mapa geral</Link></p>
      </details>
    </div>
  )
}
