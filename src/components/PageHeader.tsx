import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { Photo } from '../data/types'
import { glue } from '../lib'
import { mine, tabPath, tabsOf } from '../sections'
import { useSaved } from '../lib'
import { Credit, Icon, Picture, SaveButtons, ShareButton } from './ui'

export type Crumb = { to: string; label: string }
export type ActionsProps = {
  /** Chave de favorito e visitado: id do lugar, ou "passeio/id", "roteiro/id", "rota/n", "tradicao/id", "prato/id" */
  id: string
  title: string
  /** "Acrescentar à minha viagem" (lugar) ou "Adaptar em Minha viagem" (itinerário) */
  trip?: { to: string; kind: 'lugar' | 'itinerario' }
  /** Endereço do lugar no Google Maps */
  maps?: string
  /** Âncora a compartilhar, quando o item não tem página própria */
  anchor?: string
  /** O botão principal, antes dos outros: "Começar o roteiro" ou "Próxima parada" */
  first?: ReactNode
}
export type PageHeaderProps = {
  title: ReactNode
  /** Linha curta acima do título: em que parada do roteiro se está */
  kicker?: ReactNode
  sub?: ReactNode
  /** Etiqueta curta sob o título: o preço */
  tag?: ReactNode
  /** Nota do guia */
  rating?: ReactNode
  /** Do nível mais alto ao mais próximo. Sem trilha: página de primeiro nível do menu. */
  crumbs?: Crumb[]
  /** Sempre voltar a este endereço, em vez de recuar no histórico */
  backTo?: string
  photo?: Photo
  /** Capa baixa, das páginas de lista */
  cover?: boolean
  /** Quantidade em cada aba da seção, pelo endereço da aba */
  counts?: Record<string, number>
  actions?: ActionsProps
  /** Fichas de lugar: o quadro das quatro respostas, antes das ações */
  facts?: ReactNode
  children?: ReactNode
}

/** Linha de ações, igual em todas as fichas. A principal vem primeiro, para caber na primeira tela do celular. */
export function Actions({ id, title, trip, maps, anchor, first }: ActionsProps) {
  return (
    <div className="acts">
      {first}
      {trip && !first && <Link className="btn" to={trip.to}><Icon name={trip.kind === 'lugar' ? 'plus' : 'trip'} />{trip.kind === 'lugar' ? 'Acrescentar à minha viagem' : 'Adaptar em Minha viagem'}</Link>}
      <div className="acts-round">
        <SaveButtons id={id} name={title} />
        <ShareButton title={title} anchor={anchor} />
        {maps && <a className="btn btn-quiet acts-maps" href={maps} target="_blank" rel="noreferrer" aria-label="Como ir: abrir no Google Maps"><Icon name="pin" />Como ir</a>}
        {trip && first && (trip.kind === 'lugar' ? <Link className="btn btn-quiet" to={trip.to} aria-label="Acrescentar à minha viagem"><Icon name="plus" />Acrescentar</Link> : <Link className="btn btn-quiet" to={trip.to} aria-label="Copiar e mudar em Minha viagem"><Icon name="lines" />Copiar e mudar</Link>)}
      </div>
    </div>
  )
}

/** Cabeçalho único: voltar e trilha, foto de capa, título, subtítulo, crédito e ações. */
export function PageHeader({ title, kicker, sub, tag, rating, crumbs, backTo, photo, cover, counts, actions, facts, children }: PageHeaderProps) {
  const navigate = useNavigate()
  const { key, pathname } = useLocation()
  const path = tabPath(pathname.replace(/\/+$/, '') || '/'), tabs = tabsOf(path)
  // Em Minha viagem, as abas dizem quanto já se guardou e se viu.
  const saved = useSaved(), [live, setLive] = useState(false)
  useEffect(() => setLive(true), [])
  const n = tabs === mine.tabs && live ? { '/favoritos': saved.fav.length, '/ja-vi': saved.seen.length } as Record<string, number> : counts
  const up = backTo ?? crumbs?.at(-1)?.to ?? '/'
  const back = () => (backTo || key === 'default' ? navigate(up) : navigate(-1))
  return (
    <header className={`ph${cover ? ' ph-cover' : ''}${photo ? '' : ' ph-plain'}`}>
      {crumbs && (
        <div className="wrap ph-bar">
          <button type="button" className="back" onClick={back} aria-label="Voltar"><Icon name="back" /></button>
          <nav aria-label="Localização no guia" className="crumbs">
            {crumbs.map((c, n) => <span key={c.to}>{n > 0 && <i aria-hidden="true">/</i>}<Link to={c.to}>{c.label}</Link></span>)}
            {typeof title === 'string' && <span className="crumb-here"><i aria-hidden="true">/</i>{title}</span>}
          </nav>
        </div>
      )}
      {photo && <figure className="ph-photo"><Picture photo={photo} sizes="100vw" eager /></figure>}
      <div className="wrap ph-head">
        {kicker && <p className="ph-kicker">{kicker}</p>}
        <h1>{title}</h1>
        {sub && <p className="ph-sub">{typeof sub === 'string' ? glue(sub) : sub}</p>}
        {tag && <p className="ph-tag">{tag}</p>}
        {rating && <p className="ph-rating">{rating}</p>}
        {photo && <Credit photo={photo} />}
        {tabs && <nav className="seg" aria-label="Abas da seção">{tabs.map(t => <Link key={t.to} to={t.to} aria-current={t.to === path ? 'page' : undefined}>{t.label}{n?.[t.to] != null && <small>{n[t.to]}</small>}</Link>)}</nav>}
        {facts}
        {actions && <Actions {...actions} />}
        {children}
      </div>
    </header>
  )
}
