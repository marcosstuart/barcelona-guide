import { Suspense, lazy } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Blocks, Credit, Icon, Picture, PlaceCard, Rich, SaveButtons, ShareButton } from '../components/ui'
import { attractions } from '../data/attractions'
import { beyond } from '../data/beyond'
import cityJson from '../data/practical/city.json'
import { separatePoints } from '../data/access'
import { dayTripOf } from '../data/day-trips'
import { beyondRoutes } from '../data/beyond-routes'
import { categories } from '../data/categories'
import { itineraries } from '../data/itineraries'
import { sightsOf } from '../data/sights'
import { findPlace, galleryOf, heroOf, placeUrl, useTitle } from '../lib'
import { carLabel, categoryOf, isFestival, verifiedOf, type Fact } from '../region'
import { TransitSteps } from '../components/TransitSteps'
import type { TransitOption } from '../data/types'
import { TransportInfo } from './DayTrips'
import { TasteHere } from './Food'
import { SeeList } from '../components/SeeList'
import { TrailList } from '../components/TrailList'
import { tripsWith } from './Trips'
import { VerifiedInfo } from './Beyond'
import { NotFound } from './Extras'

const MapView = lazy(() => import('../components/MapView'))

type City = { price: Fact; hours: Fact; metro: Fact; booking: Fact; stops?: TransitOption[]; visit: string; notes: { text: string; source: string | null }[]; pending: string[] }
const city = cityJson as unknown as Record<string, City>

/** Dados práticos verificados, ao lado do texto original, que fica como está. */
function CityInfo({ id }: { id: string }) {
  const c = city[id]
  if (!c) return null
  const rows = ([['Preços', c.price], ['Horários', c.hours], ['Transportes', c.metro], ['Ingressos e reserva', c.booking]] as const).filter(([, f]) => f)
  return (
    <section className="wrap verified">
      <h2>Para planejar</h2>
      <p className="fine">Consultado em dezembro de 2026. Pode mudar: confirme antes de ir.</p>
      <dl>
        <div><dt>Tempo de visita</dt><dd>{c.visit} (sugestão do guia)</dd></div>
        {rows.map(([label, f]) => <div key={label}><dt>{label}</dt><dd>{f === c.metro && c.stops ? <TransitSteps options={c.stops} /> : <>{f!.text} <a href={f!.source} target="_blank" rel="noreferrer">Fonte</a></>}</dd></div>)}
        {c.notes.map(n => <div key={n.text}><dt>Nota</dt><dd>{n.text} {n.source && <a href={n.source} target="_blank" rel="noreferrer">Fonte</a>}</dd></div>)}
      </dl>
      {c.pending.length > 0 && <p className="pending"><strong>Por confirmar:</strong> {c.pending.map(p => p[0].toLowerCase() + p.slice(1).replace(/\.$/, '')).join('; ')}.</p>}
    </section>
  )
}

export default function PlacePage() {
  const { id = '' } = useParams()
  const place = findPlace(id)
  const navigate = useNavigate()
  const { key } = useLocation()
  useTitle(place?.name)
  if (!place) return <NotFound />

  const inCity = attractions.find(a => a.id === id)
  const away = beyond.find(b => b.id === id)
  const list = inCity ? attractions : beyond
  const i = list.findIndex(a => a.id === id)
  const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length]
  const hero = heroOf(id), gallery = galleryOf(id)
  const days = itineraries.filter(d => d.stops.some(s => s.placeId === id))
  const routes = beyondRoutes.filter(r => r.places.includes(id))
  const group = away && categoryOf(away)
  const cat = inCity && categories.find(c => c.id === inCity.category)
  const back = () => (key === 'default' ? navigate(inCity ? '/lugares' : '/catalunha') : navigate(-1))
  const q = `${place.lat},${place.lng}`
  const points = separatePoints[id]
  const outings = dayTripOf(id)
  const sights = sightsOf(id)

  return (
    <article className="place" key={id}>
      <div className="wrap place-bar">
        <button type="button" className="back" onClick={back}><Icon name="back" />Voltar</button>
        <nav aria-label="Localização no guia" className="crumbs">
          {cat ? <><Link to="/lugares">Lugares</Link><span aria-hidden="true">/</span><Link to={`/lugares?categoria=${cat.id}`}>{cat.short}</Link></> : <><Link to="/catalunha">Catalunha</Link><span aria-hidden="true">/</span><Link to={`/catalunha/categoria/${group?.id}`}>{group?.title}</Link></>}
        </nav>
      </div>
      <figure className="place-hero">
        <Picture photo={hero} sizes="100vw" eager />
      </figure>

      <div className="wrap place-head">
        <h1>{place.name}</h1>
        {hero && <Credit photo={hero} />}
      </div>

      <div className="wrap place-grid">
        <div className="place-desc">
          {place.description.map((p, n) => <p key={p} className={n ? undefined : 'lead'}>{p}</p>)}
          <div className="tools"><SaveButtons id={id} name={place.name} labels /><ShareButton title={place.name} /></div>
          {away && (
            <dl className="glance">
              <div><dt>Zona</dt><dd>{away.region}</dd></div>
              {away.km && <div><dt>Distância de Barcelona</dt><dd>Cerca de {away.km} km por estrada</dd></div>}
              {away.glance.stay && <div><dt>Quanto tempo</dt><dd>{away.glance.stay}</dd></div>}
              {away.glance.season && <div><dt>{isFestival(away) ? 'Quando costuma ser' : 'Época'}</dt><dd>{away.glance.season}</dd></div>}
              {away.glance.transport && !verifiedOf(id)?.transport && <div><dt>Como ir</dt><dd>{away.glance.transport}</dd></div>}
              {!isFestival(away) && (carLabel(away) || away.overnight) && <div><dt>Para levar em conta</dt><dd>{[carLabel(away), away.overnight && 'pernoita aconselhada'].filter(Boolean).join(', ')}</dd></div>}
              {away.glance.effort && <div className="glance-wide"><dt>Esforço e segurança</dt><dd>{away.glance.effort}</dd></div>}
            </dl>
          )}
          {away && isFestival(away) && <p className="fine">Período habitual. Confirme as datas e a programação oficial de cada edição.</p>}
          {routes.length > 0 && <p className="in-days">Incluído {routes.length > 1 ? 'nas rotas' : 'na rota'} {routes.map((r, n) => <span key={r.n}>{n > 0 && (n === routes.length - 1 ? ' e ' : ', ')}<Link to={`/catalunha/rotas/${r.n}`}>{r.title}</Link></span>)}</p>}
          {outings.length > 0 && <p className="in-days">Passeio de um dia: {outings.map((t, n) => <span key={t.id}>{n > 0 && ', '}<Link to={`/passeios/${t.id}`}>{t.title}</Link></span>)}</p>}
          {tripsWith(id).length > 0 && <p className="in-days">Nos roteiros {tripsWith(id).slice(0, 3).map((t, n) => <span key={t.id}>{n > 0 && ', '}<Link to={`/roteiros/${t.id}`}>{t.title}</Link></span>)}</p>}
          {days.length > 0 && (
            <p className="in-days">Incluído no {days.map((d, n) => <span key={d.day}>{n > 0 && ' e no '}<Link to={`/tres-dias/${d.day}`}>dia {d.day}: {d.title}</Link></span>)}</p>
          )}
        </div>
        <aside className="facts" aria-label="Informação prática">
          <section><h2>Custo</h2><Blocks blocks={place.cost} />{away ? <p className="fine">Consulte o preço atualizado no site oficial.</p> : /€|preço|tarifa|pag/i.test(JSON.stringify(place.cost)) && <p className="fine">Valores indicativos, sujeitos a alteração.</p>}</section>
          <section><h2>Reserva</h2><Blocks blocks={place.booking} /></section>
          {away && <section><h2>Sites oficiais</h2><ul>{away.links.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul></section>}
          {place.website && <a className="btn" href={place.website} target="_blank" rel="noreferrer">Site oficial<Icon name="out" /></a>}
        </aside>
      </div>

      <section className="wrap see">
        <h2>O que ver ou fazer</h2>
        {away?.seeGroups
          ? away.seeGroups.map(g => <section key={g.title} className="see-group"><h3>{g.title}</h3><SeeList items={g.items} see={place.see} sights={sights} /></section>)
          : <SeeList items={place.see} see={place.see} sights={sights} />}
      </section>

      <TrailList place={id} />

      {gallery.length > 0 && (
        <section className={`wrap gallery gallery-${Math.min(gallery.length, 5)}`} aria-label="Fotografias">
          {gallery.map(p => (
            <figure key={p.id}>
              <Picture photo={p} sizes="(min-width: 900px) 50vw, 100vw" />
              <figcaption>{p.caption}<Credit photo={p} /></figcaption>
            </figure>
          ))}
        </section>
      )}

      <section className="story">
        <div className="wrap story-in">
          <h2>História e curiosidades</h2>
          <div className="prose">{place.history.map(p => <p key={p}><Rich text={p} /></p>)}</div>
        </div>
      </section>

      <TasteHere id={id} />
      {away ? <VerifiedInfo id={id} /> : <CityInfo id={id} />}
      {points && (
        <section className="wrap verified">
          <h2>Um a um</h2>
          <p>Esta página reúne lugares que ficam longe uns dos outros. Escolha antes de sair.</p>
          {points.map((p, n) => (
            <div key={p.name} className="point">
              <h3>{n + 1}. {p.name}</h3>
              <p>{p.how} <a href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`} target="_blank" rel="noreferrer">Abrir no Google Maps</a></p>
              {p.transport && <TransportInfo id={p.transport} />}
            </div>
          ))}
        </section>
      )}

      <section className="wrap where">
        <div>
          <h2>Onde fica</h2>
          {place.areaNote && <p>{place.areaNote}.</p>}
          <p className="actions">
            <Link className="btn" to={`${inCity ? '/mapa' : '/catalunha/mapa'}?lugar=${id}`}><Icon name="map" />{inCity ? 'Ver no mapa da cidade' : 'Ver no mapa da Catalunha'}</Link>
            {!points && <><a className="btn btn-quiet" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">Google Maps</a>
            <a className="btn btn-quiet" href={`https://maps.apple.com/?ll=${q}&q=${encodeURIComponent(place.name)}`} target="_blank" rel="noreferrer">Apple Maps</a></>}
          </p>
        </div>
        <div className="where-map">
          <Suspense fallback={null}>
            <MapView label={`Mapa: ${place.name}`} fitZoom={inCity ? 15 : 11} pins={points ? points.map((p, n) => ({ key: p.name, name: p.name, label: String(n + 1), lat: p.lat, lng: p.lng })) : [{ key: id, name: place.name, label: String(inCity?.n ?? away!.n), lat: place.lat, lng: place.lng }]} />
          </Suspense>
        </div>
      </section>

      <section className="wrap">
        <h2>Aqui perto</h2>
        <div className="cards">{place.nearby.map(findPlace).map(p => p && <PlaceCard key={p.id} place={p} kicker={place.nearbyNote?.[p.id]} />)}</div>
      </section>

      {list.length > 1 && (
        <nav className="wrap pager" aria-label="Outros lugares">
          <Link to={placeUrl(prev.id)}><Icon name="back" /><span><small>Anterior</small>{prev.name}</span></Link>
          <Link to={placeUrl(next.id)}><span><small>Próximo</small>{next.name}</span><Icon name="arrow" /></Link>
        </nav>
      )}
    </article>
  )
}
