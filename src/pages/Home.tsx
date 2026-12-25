import { Suspense, lazy } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Block8, Credit, Icon, Picture } from '../components/ui'
import { attractions } from '../data/attractions'
import { itineraries } from '../data/itineraries'
import { intro } from '../data/practical-tips'
import { findPlace, heroOf, photoById, placeUrl, useTitle } from '../lib'

const iconic = ['sagrada-familia', 'casa-batllo', 'palau-de-la-musica', 'park-guell', 'barri-gotic']

const MapView = lazy(() => import('../components/MapView'))
const pins = attractions.map(a => ({ key: a.id, name: a.name, label: String(a.n), lat: a.lat, lng: a.lng }))

export default function Home() {
  useTitle()
  const navigate = useNavigate()
  const cover = photoById('home')
  return (
    <>
      <section className="cover">
        <Picture photo={cover} sizes="100vw" eager className="cover-photo" />
        <div className="cover-text">
          <h1>Barcelona</h1>
          <p className="cover-sub">Um guia ilustrado da cidade</p>
          <p className="cover-facts">22 lugares · 3 dias · 2000 anos de história</p>
        </div>
      </section>
      {cover && <div className="wrap cover-credit"><Credit photo={cover} /></div>}

      <section className="wrap welcome" aria-labelledby="h-ola">
        <h2 id="h-ola">Oi, a casa é sua</h2>
        <p>Este guia é para os amigos que vêm ficar aqui em casa. Tem o que vale a pena ver em Barcelona, três dias já organizados e ideias para sair da cidade. Use o que quiser, na ordem que quiser, e me pergunte o resto no café da manhã.</p>
        <p className="actions"><Link className="btn" to="/chegar">Do aeroporto a casa</Link></p>
      </section>

      <section className="wrap intro">
        <p className="lead">{intro[0]}</p>
        <div>
          {intro.slice(1).map(p => <p key={p}>{p}</p>)}
          <p className="actions">
            <Link className="btn" to="/lugares">Descobrir os 22 lugares</Link>
            <Link className="btn btn-quiet" to="/mapa"><Icon name="map" />Abrir o mapa</Link>
          </p>
        </div>
      </section>

      <section className="wrap" aria-labelledby="h-dias">
        <h2 id="h-dias">Três dias, três cidades</h2>
        <ol className="routes">
          {itineraries.map(d => (
            <li key={d.day}>
              <Picture photo={photoById(d.photoId)} sizes="(min-width: 900px) 33vw, 100vw" />
              <div>
                <Block8>{d.day}</Block8>
                <h3><Link to={`/tres-dias/${d.day}`}>{d.title}</Link></h3>
                <p>{d.theme}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="actions"><Link className="btn" to="/roteiros">Mais roteiros, de um fim de semana a sete dias</Link></p>
      </section>

      <section className="wrap tips-teaser" style={{ paddingTop: 'var(--gap)' }} aria-labelledby="h-viagem">
        <h2 id="h-viagem">Minha viagem</h2>
        <p>Escolha os lugares ou parta de um roteiro pronto, ajuste dia a dia e compartilhe por link. Fica guardado só neste aparelho.</p>
        <p className="actions"><Link className="btn" to="/minha-viagem">Montar a minha viagem</Link></p>
      </section>

      <section className="wrap iconic" aria-labelledby="h-icones">
        <h2 id="h-icones">Para começar a sonhar</h2>
        <ul>
          {iconic.map((id, i) => {
            const p = findPlace(id)!
            return (
              <li key={id}>
                <Link to={placeUrl(id)}>
                  <Picture photo={heroOf(id)} sizes={i === 0 ? '(min-width: 900px) 60vw, 100vw' : '(min-width: 900px) 40vw, 100vw'} />
                  <span>{p.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <Link className="more" to="/lugares">Ver todos os lugares<Icon name="arrow" /></Link>
      </section>

      <section className="sea">
        <div className="wrap sea-in">
          <div>
            <h2>A cidade em um mapa</h2>
            <p>Das ruelas do Gòtic ao alto do Tibidabo: veja o que fica perto do quê e abra cada lugar a partir do seu ponto.</p>
            <Link className="btn btn-light" to="/mapa"><Icon name="map" />Explorar o mapa</Link>
          </div>
          <div className="home-map"><Suspense fallback={null}><MapView label="Mapa de Barcelona com os 22 lugares do guia" pins={pins} cluster preview fitZoom={13} focusZoom={15} onSelect={id => navigate(`/mapa?lugar=${id}`)} /></Suspense></div>
        </div>
      </section>

      <section className="wrap away" aria-labelledby="h-passeios">
        <Picture photo={heroOf('girona')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-passeios">Ir e voltar no mesmo dia</h2>
          <p>Montserrat, Girona, Sitges e outros passeios com programação hora a hora, transporte e plano para a chuva.</p>
          <Link className="btn" to="/passeios">Ver passeios de um dia</Link>
        </div>
      </section>

      <section className="wrap away" aria-labelledby="h-beyond">
        <Picture photo={heroOf('montserrat')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-beyond">Além de Barcelona</h2>
          <p>Com mais dias, a Catalunha se abre: praias e vilas de pedra, neve nos Pireneus, mosteiros e festas que atravessaram séculos.</p>
          <Link className="btn" to="/catalunha">Ver escapadas e festas</Link>
        </div>
      </section>

      <section className="wrap away" aria-labelledby="h-comida">
        <Picture photo={photoById('comida-suquet')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-comida">À mesa</h2>
          <p>O que provar, onde e quando: da bomba da Barceloneta aos calçots de Valls, com as especialidades de cada região.</p>
          <Link className="btn" to="/comida">Ver a gastronomia catalã</Link>
        </div>
      </section>

      <section className="wrap away" aria-labelledby="h-trad">
        <Picture photo={photoById('tradicao-castells')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-trad">Na praça</h2>
          <p>Torres humanas, gigantes que dançam, diabos com fogo e um tronco que dá presentes: o que a Catalunha celebra, de onde vem e onde ver.</p>
          <Link className="btn" to="/tradicoes">Ver tradições e cultura popular</Link>
        </div>
      </section>

      <section className="wrap tips-teaser">
        <h2>Antes de sair de casa</h2>
        <p>O que reservar com antecedência, como circular, o que provar e que cuidados ter.</p>
        <Link className="more" to="/dicas">Dicas práticas e gastronomia<Icon name="arrow" /></Link>
      </section>
    </>
  )
}
