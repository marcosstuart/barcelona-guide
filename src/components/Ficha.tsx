import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Photo, Story } from '../data/types'
import type { tasteAt } from '../food'
import { Cards, type CardData } from './Card'
import { MapBlock, type MapBlockProps } from './MapBlock'
import { PageHeader, type PageHeaderProps } from './PageHeader'
import { PracticalInfo, type Info } from './PracticalInfo'
import { useHappening } from './AgendaHere'
import { linksByDay, uniqueLinks } from '../links'
import { PlaceLinks } from './Linked'
import { Paged } from './Paged'
import { Section } from './Section'
import { Sources } from './SeeList'
import { Fontes } from './Molde'
import { Taste } from './Taste'
import { Credit, Icon, Picture, Rich } from './ui'

type Near = { to: string; name: string }

export type FichaProps = {
  header: PageHeaderProps
  /** Entre o cabeçalho e o resumo: escolha do dia, em "Três dias" */
  tabs?: ReactNode
  /** Festas e elementos das festas: o que liga uns aos outros, antes de "O que ver ou fazer" */
  linked?: { id: string; title: string; cards: CardData[] }[]
  /** O primeiro parágrafo sai em destaque */
  summary: string[]
  /** Texto longo de apresentação: abre a ficha, depois do resumo */
  about?: { title: string; text: string[] }
  /** Festas e lugares */
  history?: ReactNode
  /** Passeios, roteiros e dias: por que fazer, história e links dos lugares */
  story?: Story
  /** Só nos roteiros de vários dias: agrupa a lista de lugares */
  days?: { title: string; texts: string[] }[]
  kind?: 'passeio' | 'roteiro'
  info: Info
  /** Fichas de lugar e de festa: o prático no molde novo, em cartões */
  practical?: ReactNode
  /** `count`: quantos itens a seção tem */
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
  /** Id do lugar, para mostrar o que a Agenda tem nele */
  happens?: string
  /** Sem eles (ficha dentro de um roteiro em andamento) não há "Anterior e próximo" */
  prev?: Near
  next?: Near
}
type Part = { id: string; title: string; /** nome curto no índice */ short?: string; count?: number; band?: boolean; content?: ReactNode; /** traz a própria seção */ whole?: ReactNode }

export const Prose = ({ text }: { text: string[] }) => <div className="prose">{text.map(p => <p key={p}><Rich text={p} /></p>)}</div>

const hasPast = (s: Story) => !!(s.history?.length || s.curiosities?.length)

/** Modelo único de ficha. A ordem das seções vive só aqui: nome e foto, história e contexto, o que ver, e então o prático (preço, horário, como chegar). O que não tem dado não aparece, e nenhuma seção muda de nome. */
export function Ficha({ header, tabs, linked = [], summary, about, history, story, days, kind = 'roteiro', info, practical, body, trails, gallery, arrive, tips, map, walk, taste, places, routes: allRoutes, sources, happens, prev, next }: FichaProps) {
  const now = useHappening(happens)
  // Um passeio e uma ideia de roteiro podem ter o mesmo nome ("Figueres e Dalí"): fica o primeiro, mais completo.
  const routes = allRoutes?.filter((r, n) => allRoutes.findIndex(x => x.title === r.title) === n)
  const stops = story?.links?.length ? days ? linksByDay(story.links, days) : [{ title: '', links: uniqueLinks(story.links) }] : []
  const parts = ([
    // 1. Contexto: por que o lugar importa. Nas fichas de lugar e de festa, a história vem logo depois do resumo, e as dicas depois dela; nos passeios e roteiros, o porquê abre e a programação vem em seguida.
    story && { id: 'por-que', title: `Por que este ${kind}`, short: 'Por quê', content: <><Prose text={story.why} />{!hasPast(story) && <Sources list={story.sources} />}</> },
    about?.text.length && { id: 'sobre', title: about.title, content: <Prose text={about.text} /> },
    history && { id: 'historia', title: 'História e curiosidades', short: 'História', content: history },
    tips && { id: 'dicas', title: 'Dicas', content: tips },
    ...linked.filter(l => l.cards.length > 0).map(l => ({ id: l.id, title: l.title, count: l.cards.length, content: <Cards items={l.cards} row /> })),
    { id: body.title === 'Programação' ? 'programacao' : 'o-que-ver', title: body.title, short: body.title === 'Programação' ? 'Dia a dia' : 'O que ver', count: body.count, content: body.content },
    now && { id: 'agenda', title: 'Acontece aqui nestes dias', short: 'Agenda', content: now.content },
    // 2. O prático: preço, horário, como chegar, mapa.
    { id: 'informacoes', title: 'Informações práticas', short: 'Prático', whole: practical ?? <PracticalInfo info={info} /> },
    arrive && { id: 'como-chegar', title: 'Como chegar', content: arrive },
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
    taste && taste.dishes.length + taste.regions.length > 0 && { id: 'o-que-provar', title: 'O que provar', content: <Taste {...taste} /> },
    // 3. Complementos. A história longa de um passeio ou roteiro fica aqui: a de cada lugar está na ficha dele.
    story && hasPast(story) && {
      id: 'historia', title: 'História e curiosidades', short: 'História', content: (
        <>
          {!!story.history?.length && <Prose text={story.history} />}
          {!!story.curiosities?.length && <>{!!story.history?.length && <h3>Curiosidades</h3>}<ul className="items">{story.curiosities.map(c => <li key={c}>{c}</li>)}</ul></>}
          <Sources list={story.sources} />
        </>
      ),
    },
    places?.length && { id: 'lugares', title: 'Lugares relacionados', count: places.length, content: <Cards items={places} row /> },
    routes?.length && { id: 'roteiros', title: 'Passeios e roteiros relacionados', short: 'Passeios e roteiros', count: routes.length, content: <Cards items={routes} row /> },
    sources?.length && { id: 'fontes', title: 'Fontes', content: <Fontes list={sources} /> },
  ] as (Part | false | 0 | '' | null | undefined)[]).filter((p): p is Part => !!p)
  return (
    <article className="ficha">
      <PageHeader {...header} />
      {tabs}
      <Paged parts={[{ id: 'resumo', title: 'Resumo' }, ...parts.map(p => ({ id: p.id, title: p.short ?? p.title }))]}>
      <Section id="resumo" title="Resumo">{summary.map((p, n) => <p key={p} className={n ? undefined : 'lead'}>{p}</p>)}</Section>
      {parts.map(s => <SectionOf key={s.id} part={s} />)}
      {prev && next && (
        <nav className="wrap pager" aria-label="Anterior e próximo">
          <Link to={prev.to}><Icon name="back" /><span><small>Anterior</small>{prev.name}</span></Link>
          <Link to={next.to}><span><small>Próximo</small>{next.name}</span><Icon name="arrow" /></Link>
        </nav>
      )}
      </Paged>
    </article>
  )
}
const SectionOf = ({ part: { id, title, count, band, content, whole } }: { part: Part }) => (whole ? <>{whole}</> : <Section id={id} title={count ? `${title} (${count})` : title} band={band}>{content}</Section>)

export const around = <T,>(list: readonly T[], i: number) => ({ prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] })
