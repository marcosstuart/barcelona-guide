import { Link, useParams } from 'react-router-dom'
import { Credit, Icon, Picture } from '../components/ui'
import { beyond } from '../data/beyond'
import { traditionGroups, traditions, traditionsIntro, type Tradition } from '../data/traditions'
import { findPlace, photoById, placeUrl, useTitle } from '../lib'
import { NotFound } from './Extras'

const photoOf = (id: string, n = 1) => photoById(`tradicao-${id}${n > 1 ? `-${n}` : ''}`)
const byId = (id: string) => traditions.find(t => t.id === id)
const festivals = beyond.filter(b => b.categories.includes('festas') && b.id !== 'tradicoes')
const short = (name: string) => name.split(' — ')[0]
/** "Castells (torres humanas)": o nome catalão e, à parte, a tradução. */
const parts = (name: string) => { const m = name.match(/^(.+?) \((.+)\)$/); return m ? { title: m[1], gloss: m[2] } : { title: name, gloss: '' } }

/** "Título: explicação" com o título em destaque. */
const Item = ({ text }: { text: string }) => {
  const m = text.match(/^([^:]{2,60}): (.+)$/s)
  return m ? <><strong>{m[1]}: </strong>{m[2]}</> : <>{text}</>
}

const Card = ({ t }: { t: Tradition }) => (
  <article className="card">
    <div className="card-photo"><Picture photo={photoOf(t.id)} sizes="(min-width: 900px) 33vw, 100vw" /></div>
    <div className="card-text">
      <h3><Link to={`/tradicoes/${t.id}`}>{parts(t.name).title}</Link></h3>
      {parts(t.name).gloss && <p className="trad-gloss">{parts(t.name).gloss}</p>}
      <p>{t.resumo}</p>
      <p className="card-meta"><span>{t.alcance === 'toda a Catalunha' ? 'Toda a Catalunha' : t.alcanceNota ?? t.alcance}</span></p>
    </div>
  </article>
)

export default function Traditions() {
  useTitle('Tradições e cultura popular')
  const cover = photoOf('castells')
  return (
    <>
      <header className="away-head">
        <Picture photo={cover} sizes="100vw" eager />
        <div className="wrap away-title">
          <h1>Tradições e cultura popular</h1>
          <div>
            <p className="lead">O que a Catalunha celebra, e onde e quando você pode ver</p>
            <p className="actions">
              <Link className="btn" to="/catalunha/calendario"><Icon name="days" />Calendário de festas</Link>
              <Link className="btn btn-quiet" to="/catalunha/categoria/festas">As festas do guia</Link>
            </p>
          </div>
          {cover && <Credit photo={cover} />}
        </div>
      </header>
      <section className="wrap food-intro">{traditionsIntro.map(p => <p key={p}>{p}</p>)}</section>
      {traditionGroups.map(g => {
        const list = g.ids.map(byId).filter((t): t is Tradition => !!t)
        return list.length > 0 && (
          <section key={g.id} className="wrap trad-group" aria-labelledby={`h-${g.id}`}>
            <h2 id={`h-${g.id}`}>{g.title}</h2>
            <p className="lead">{g.lead}</p>
            <div className="cards">{list.map(t => <Card key={t.id} t={t} />)}</div>
          </section>
        )
      })}
      <section className="wrap trad-group" aria-labelledby="h-festas">
        <h2 id="h-festas">Onde ver tudo junto</h2>
        <p className="lead">As festas com ficha própria no guia. Em quase todas há castells, gegants e correfoc no mesmo fim de semana.</p>
        <ul className="trad-fests">{festivals.map(f => <li key={f.id}><Link to={placeUrl(f.id)}>{f.name}</Link></li>)}</ul>
      </section>
    </>
  )
}

const Prose = ({ id, title, text }: { id: string; title: string; text: string[] }) => text.length > 0 && (
  <section aria-labelledby={id}><h2 id={id}>{title}</h2>{text.map(p => <p key={p}>{p}</p>)}</section>
)
const List = ({ id, title, items }: { id: string; title: string; items: string[] }) => items.length > 0 && (
  <section aria-labelledby={id}><h2 id={id}>{title}</h2><ul className="trad-list">{items.map(i => <li key={i}><Item text={i} /></li>)}</ul></section>
)

export function TraditionPage() {
  const { id } = useParams()
  const t = byId(id ?? '')
  useTitle(t?.name)
  if (!t) return <NotFound />
  const hero = photoOf(t.id)
  const second = photoOf(t.id, 2)
  const fests = t.festasDoGuia.map(findPlace).filter(p => !!p)
  const places = t.lugaresDoGuia.map(findPlace).filter(p => !!p)
  const at = traditions.indexOf(t)
  const next = traditions[(at + 1) % traditions.length]
  return (
    <article className="trad">
      <header className="away-head">
        <Picture photo={hero} sizes="100vw" eager />
        <div className="wrap away-title">
          <div>
            <nav className="crumbs" aria-label="Localização no guia"><Link to="/tradicoes">Tradições</Link></nav>
            <h1>{parts(t.name).title}</h1>
            {parts(t.name).gloss && <p className="trad-gloss">{parts(t.name).gloss}</p>}
          </div>
          <div>
            <p className="lead">{t.resumo}</p>
            <p className="trad-reach">{t.alcance === 'toda a Catalunha' ? 'Tradição de toda a Catalunha' : `Tradição ${t.alcance}`}{t.alcanceNota ? `: ${t.alcanceNota}` : ''}</p>
          </div>
          {hero && <Credit photo={hero} />}
        </div>
      </header>
      <div className="wrap trad-body">
        <div className="trad-main">
          <Prose id="h-desc" title="O que é" text={t.descricao} />
          <Prose id="h-hist" title="História e origem" text={t.historia} />
          {second && <figure className="trad-photo"><Picture photo={second} sizes="(min-width: 900px) 60vw, 100vw" /><figcaption>{second.caption} <Credit photo={second} /></figcaption></figure>}
          <Prose id="h-como" title="Como funciona" text={t.comoFunciona} />
          <List id="h-ver" title="O que ver ou fazer" items={t.ver} />
          <List id="h-visit" title="Para quem visita" items={t.visitante} />
          <List id="h-cur" title="Curiosidades" items={t.curiosidades} />
        </div>
        <aside className="facts trad-facts">
          {t.quando.length > 0 && <section><h2>Quando acontece</h2><ul>{t.quando.map(q => <li key={q}>{q}</li>)}</ul></section>}
          {t.onde.length > 0 && <section><h2>Onde viver esta tradição</h2><ul>{t.onde.map(o => <li key={o.lugar + o.nota}><strong>{o.lugar}</strong>{o.nota ? `: ${o.nota}` : ''}</li>)}</ul></section>}
          {t.custo && <section><h2>Custo</h2><p>{t.custo}</p></section>}
          {t.reserva && <section><h2>Reserva</h2><p>{t.reserva}</p></section>}
          {fests.length > 0 && <section><h2>Festas no guia</h2><ul>{fests.map(f => <li key={f.id}><Link to={placeUrl(f.id)}>{short(f.name)}</Link></li>)}</ul></section>}
          {places.length > 0 && <section><h2>Lugares no guia</h2><ul>{places.map(p => <li key={p.id}><Link to={placeUrl(p.id)}>{short(p.name)}</Link></li>)}</ul></section>}
        </aside>
      </div>
      <section className="wrap trad-sources" aria-labelledby="h-fontes">
        <h2 id="h-fontes">Fontes</h2>
        <ul>{t.fontes.map(f => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a></li>)}</ul>
      </section>
      <nav className="wrap pager" aria-label="Outras tradições">
        <Link to="/tradicoes"><Icon name="back" />Todas as tradições</Link>
        <Link to={`/tradicoes/${next.id}`}>{parts(next.name).title}<Icon name="arrow" /></Link>
      </nav>
    </article>
  )
}
