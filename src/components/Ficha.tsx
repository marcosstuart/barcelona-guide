import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Photo } from '../data/types'
import { Cards, type CardData } from './Card'
import { MapBlock, type MapBlockProps } from './MapBlock'
import { PageHeader, type PageHeaderProps } from './PageHeader'
import { PracticalInfo, type Info } from './PracticalInfo'
import { Section } from './Section'
import { Credit, Icon, Picture, Rich } from './ui'

type Near = { to: string; name: string }

export type FichaProps = {
  header: PageHeaderProps
  /** Entre o cabeçalho e o resumo: escolha do dia, em "Três dias" */
  tabs?: ReactNode
  /** O primeiro parágrafo sai em destaque */
  summary: string[]
  info: Info
  body: { title: 'O que ver ou fazer' | 'Programação'; content: ReactNode }
  trails?: ReactNode
  gallery?: Photo[]
  arrive?: ReactNode
  tips?: ReactNode
  map?: MapBlockProps
  history?: ReactNode
  taste?: ReactNode
  places?: CardData[]
  routes?: CardData[]
  sources?: { url: string; name: string }[]
  prev: Near
  next: Near
}

export const Prose = ({ text }: { text: string[] }) => <div className="prose">{text.map(p => <p key={p}><Rich text={p} /></p>)}</div>

/** Modelo único de ficha. A ordem das seções vive só aqui: o que não tem dado não aparece, e nenhuma seção muda de nome. */
export function Ficha({ header, tabs, summary, info, body, trails, gallery, arrive, tips, map, history, taste, places, routes, sources, prev, next }: FichaProps) {
  return (
    <article className="ficha">
      <PageHeader {...header} />
      {tabs}
      <Section id="resumo" title="Resumo">{summary.map((p, n) => <p key={p} className={n ? undefined : 'lead'}>{p}</p>)}</Section>
      <PracticalInfo info={info} />
      <Section id={body.title === 'Programação' ? 'programacao' : 'o-que-ver'} title={body.title}>{body.content}</Section>
      {trails}
      {!!gallery?.length && (
        <Section id="fotos" title="Fotos">
          <div className="gallery">
            {gallery.map(p => <figure key={p.id}><Picture photo={p} sizes="(min-width: 900px) 34vw, 100vw" /><figcaption>{p.caption}<Credit photo={p} /></figcaption></figure>)}
          </div>
        </Section>
      )}
      {arrive && <Section id="como-chegar" title="Como chegar">{arrive}</Section>}
      {tips && <Section id="dicas" title="Dicas">{tips}</Section>}
      {map && <MapBlock {...map} />}
      {history && <Section id="historia" title="História e curiosidades" band>{history}</Section>}
      {taste}
      {!!places?.length && <Section id="lugares" title="Lugares relacionados"><Cards items={places} row /></Section>}
      {!!routes?.length && <Section id="roteiros" title="Passeios e roteiros relacionados"><Cards items={routes} row /></Section>}
      {!!sources?.length && <Section id="fontes" title="Fontes"><ul className="sources">{sources.map(f => <li key={f.url + f.name}><a href={f.url} target="_blank" rel="noreferrer">{f.name}</a></li>)}</ul></Section>}
      <nav className="wrap pager" aria-label="Anterior e próximo">
        <Link to={prev.to}><Icon name="back" /><span><small>Anterior</small>{prev.name}</span></Link>
        <Link to={next.to}><span><small>Próximo</small>{next.name}</span><Icon name="arrow" /></Link>
      </nav>
    </article>
  )
}

export const around = <T,>(list: readonly T[], i: number) => ({ prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] })
