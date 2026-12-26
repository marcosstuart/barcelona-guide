import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { Photo, Story } from '../data/types'
import type { tasteAt } from '../food'
import { Cards, type CardData } from './Card'
import { MapBlock, type MapBlockProps } from './MapBlock'
import { PageHeader, type PageHeaderProps } from './PageHeader'
import { PracticalInfo, type Info } from './PracticalInfo'
import { linksByDay, uniqueLinks } from '../links'
import { PlaceLinks } from './Linked'
import { Paged } from './Paged'
import { Section } from './Section'
import { Sources } from './SeeList'
import { Taste } from './Taste'
import { Credit, Icon, Picture, Rich } from './ui'

type Near = { to: string; name: string }

export type FichaProps = {
  header: PageHeaderProps
  /** Entre o cabeçalho e o resumo: escolha do dia, em "Três dias" */
  tabs?: ReactNode
  /** O primeiro parágrafo sai em destaque */
  summary: string[]
  /** Festas e lugares */
  history?: ReactNode
  /** Passeios, roteiros e dias: por que fazer, história e links dos lugares */
  story?: Story
  /** Só nos roteiros de vários dias: agrupa a lista de lugares */
  days?: { title: string; texts: string[] }[]
  kind?: 'passeio' | 'roteiro'
  info: Info
  /** `count`: quantos itens a seção tem, para o índice */
  body: { title: 'O que ver ou fazer' | 'Programação'; content: ReactNode; count?: number }
  trails?: { count: number; content: ReactNode } | false
  gallery?: Photo[]
  arrive?: ReactNode
  tips?: ReactNode
  map?: MapBlockProps
  /** Bairros, cidades, vilas e parques: mapa com todos os pontos, no lugar do mapa de um ponto só */
  walk?: { title: string; content: ReactNode }
  taste?: ReturnType<typeof tasteAt>
  places?: CardData[]
  routes?: CardData[]
  sources?: { url: string; name: string }[]
  prev: Near
  next: Near
}
type Part = { id: string; title: string; /** nome curto no índice */ short?: string; count?: number; band?: boolean; content?: ReactNode; /** traz a própria seção */ whole?: ReactNode }

export const Prose = ({ text }: { text: string[] }) => <div className="prose">{text.map(p => <p key={p}><Rich text={p} /></p>)}</div>

/** O que há na página: um link por seção. No celular, em duas colunas. */
function Index({ parts }: { parts: Part[] }) {
  const { search } = useLocation()
  return (
    <nav id="indice" className="wrap ficha-index" aria-label="Nesta página" tabIndex={-1}>
      <p aria-hidden="true">Nesta página</p>
      <ul>{parts.map(s => <li key={s.id}><Link to={{ search, hash: s.id }}>{s.short ?? s.title}{!!s.count && ` (${s.count})`}</Link></li>)}</ul>
    </nav>
  )
}

const hasPast = (s: Story) => !!(s.history?.length || s.curiosities?.length)

/** Modelo único de ficha. A ordem das seções vive só aqui: o que não tem dado não aparece, e nenhuma seção muda de nome. */
export function Ficha({ header, tabs, summary, history, story, days, kind = 'roteiro', info, body, trails, gallery, arrive, tips, map, walk, taste, places, routes: allRoutes, sources, prev, next }: FichaProps) {
  // Um passeio e uma ideia de roteiro podem ter o mesmo nome ("Figueres e Dalí"): fica o primeiro, mais completo.
  const routes = allRoutes?.filter((r, n) => allRoutes.findIndex(x => x.title === r.title) === n)
  const stops = story?.links?.length ? days ? linksByDay(story.links, days) : [{ title: '', links: uniqueLinks(story.links) }] : []
  const parts = ([
    story && { id: 'por-que', title: `Por que este ${kind}`, content: <><Prose text={story.why} />{!hasPast(story) && <Sources list={story.sources} />}</> },
    story && hasPast(story) && {
      id: 'historia', title: 'História e curiosidades', band: true, content: (
        <>
          {!!story.history?.length && <Prose text={story.history} />}
          {!!story.curiosities?.length && <>{!!story.history?.length && <h3>Curiosidades</h3>}<ul className="items">{story.curiosities.map(c => <li key={c}>{c}</li>)}</ul></>}
          <Sources list={story.sources} />
        </>
      ),
    },
    history && { id: 'historia', title: 'História e curiosidades', band: true, content: history },
    { id: 'informacoes', title: 'Informações práticas', whole: <PracticalInfo info={info} /> },
    { id: body.title === 'Programação' ? 'programacao' : 'o-que-ver', title: body.title, count: body.count, content: body.content },
    walk && { id: 'mapa', title: walk.title, content: walk.content },
    map && !walk && { id: 'mapa', title: 'Mapa', whole: <MapBlock {...map} /> },
    stops.length > 0 && { id: 'paradas', title: `Lugares deste ${kind}`, count: stops.reduce((n, g) => n + g.links.length, 0), content: <PlaceLinks groups={stops} /> },
    trails && { id: 'trilhas', title: 'Trilhas', count: trails.count, content: trails.content },
    gallery?.length && {
      id: 'fotos', title: 'Fotos', count: gallery.length, content: (
        <div className="gallery">
          {gallery.map(p => <figure key={p.id}><Picture photo={p} sizes="(min-width: 900px) 34vw, 100vw" /><figcaption>{p.caption}<Credit photo={p} /></figcaption></figure>)}
        </div>
      ),
    },
    arrive && { id: 'como-chegar', title: 'Como chegar', content: arrive },
    tips && { id: 'dicas', title: 'Dicas', content: tips },
    taste && taste.dishes.length + taste.regions.length > 0 && { id: 'o-que-provar', title: 'O que provar', content: <Taste {...taste} /> },
    places?.length && { id: 'lugares', title: 'Lugares relacionados', count: places.length, content: <Cards items={places} row /> },
    routes?.length && { id: 'roteiros', title: 'Passeios e roteiros relacionados', short: 'Passeios e roteiros', count: routes.length, content: <Cards items={routes} row /> },
    sources?.length && { id: 'fontes', title: 'Fontes', content: <ul className="sources">{sources.map(f => <li key={f.url + f.name}><a href={f.url} target="_blank" rel="noreferrer">{f.name}</a></li>)}</ul> },
  ] as (Part | false | 0 | '' | null | undefined)[]).filter((p): p is Part => !!p)
  return (
    <article className="ficha">
      <PageHeader {...header} />
      {tabs}
      <Paged parts={[{ id: 'resumo', title: 'Resumo' }, ...parts.map(p => ({ id: p.id, title: p.short ?? p.title }))]}>
      <Section id="resumo" title="Resumo">{summary.map((p, n) => <p key={p} className={n ? undefined : 'lead'}>{p}</p>)}</Section>
      <Index parts={parts} />
      {parts.map(s => <SectionOf key={s.id} part={s} />)}
      <nav className="wrap pager" aria-label="Anterior e próximo">
        <Link to={prev.to}><Icon name="back" /><span><small>Anterior</small>{prev.name}</span></Link>
        <Link to={next.to}><span><small>Próximo</small>{next.name}</span><Icon name="arrow" /></Link>
      </nav>
      </Paged>
    </article>
  )
}
const SectionOf = ({ part: { id, title, band, content, whole } }: { part: Part }) => (whole ? <>{whole}</> : <Section id={id} title={title} band={band}>{content}</Section>)

export const around = <T,>(list: readonly T[], i: number) => ({ prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] })
