import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cityCard, dayCard, threeDaysCard } from '../city-cards'
import { Cards } from '../components/Card'
import LazyMap from '../components/LazyMap'
import { Paged } from '../components/Paged'
import { Credit, Icon, Picture, type IconName } from '../components/ui'
import { attractions } from '../data/attractions'
import { itineraries } from '../data/itineraries'
import { intro } from '../data/practical-tips'
import { trips } from '../data/trips'
import { asset, heroOf, photoById, useTitle } from '../lib'
import { savedTrip, type SavedTrip } from '../saved-trip'
import { tripCard } from '../trip-cards'
import './start.css'

const iconic = ['sagrada-familia', 'casa-batllo', 'palau-de-la-musica', 'park-guell', 'barri-gotic', 'santa-maria-del-mar']

const pins = attractions.map(a => ({ key: a.id, name: a.name, label: String(a.n), lat: a.lat, lng: a.lng }))

const ready = [threeDaysCard(), ...['sem-gastar-muito', 'com-criancas', 'barcelona-a-mesa'].map(id => tripCard(trips.find(t => t.id === id)!))]

/** As seções da página, para a barra lateral. */
const parts = [
  { id: 'prontos', title: 'Roteiros prontos' }, { id: 'ola', title: 'Sobre este guia' }, { id: 'dias', title: 'Em três dias' }, { id: 'viagem', title: 'Minha viagem' }, { id: 'icones', title: 'Para começar a sonhar' }, { id: 'no-mapa', title: 'No mapa' },
  { id: 'passeios', title: 'Passeios' }, { id: 'museus', title: 'Museus' }, { id: 'catalunha', title: 'Catalunha' }, { id: 'comida', title: 'Comer' }, { id: 'festas', title: 'Festas' }, { id: 'dicas', title: 'Dicas práticas' },
]

const Go = ({ to, icon, title, text }: { to: string; icon: IconName; title: string; text: string }) => (
  <li><Link to={to}><Icon name={icon} /><span><strong>{title}</strong><small>{text}</small></span></Link></li>
)

export default function Home() {
  useTitle('')
  const navigate = useNavigate()
  const cover = photoById('home')
  // A viagem salva só existe no aparelho de quem lê: entra depois de a página abrir.
  const [trip, setTrip] = useState<SavedTrip | null>(null)
  useEffect(() => {
    const read = () => setTrip(savedTrip())
    read()
    addEventListener('storage', read)
    return () => removeEventListener('storage', read)
  }, [])
  return (
    <>
      <section className="start">
        {/* No celular em pé, usa um recorte vertical da mesma foto, mais nítido. */}
        <picture>
          <source media="(max-aspect-ratio: 3/4)" srcSet={asset('images/home-retrato.jpg')} width={874} height={1121} />
          <Picture photo={cover} sizes="(min-width: 1024px) 55vw, 100vw" eager className="start-photo" />
        </picture>
        <div className="start-in">
          <h1>Oi, a casa é sua</h1>
          <p>O guia de Barcelona para os amigos que ficam aqui em casa.</p>
          <ul>
            <Go to="/chegar" icon="home" title="Chegar em casa" text="Do aeroporto até a porta" />
            <Go to="/hoje" icon="sun" title="O que fazer hoje" text="O que está aberto, grátis, perto e a agenda da cidade" />
            {trip ? <Go to={trip.to} icon="trip" title={`Sua viagem: ${trip.name}`} text={trip.note} /> : <Go to="/tres-dias" icon="days" title="Três dias prontos" text="É só seguir, ou mudar" />}
            <Go to="/comida" icon="cup" title="Onde comer" text="O que provar e onde" />
          </ul>
        </div>
      </section>
      {cover && <div className="wrap cover-credit"><Credit photo={cover} /></div>}

      <Paged parts={parts}>
      <section id="prontos" tabIndex={-1} className="wrap start-ready" aria-labelledby="h-prontos">
        <h2 id="h-prontos">Roteiros prontos</h2>
        <p>Já organizados, dia a dia. É só seguir.</p>
        <Cards items={ready} />
        <p className="actions"><Link className="btn btn-quiet" to="/roteiros">Ver todos os roteiros</Link></p>
      </section>

      <section id="ola" tabIndex={-1} className="wrap welcome" aria-labelledby="h-ola">
        <h2 id="h-ola">Sobre este guia</h2>
        <p>Este guia é para os amigos que vêm ficar aqui em casa. Tem o que vale a pena ver em Barcelona, três dias já organizados e ideias para sair da cidade. Use o que quiser, na ordem que quiser, e me pergunte o resto no café da manhã.</p>
        <p className="actions"><Link className="btn" to="/chegar">Do aeroporto a casa</Link></p>
      </section>

      <section className="wrap intro">
        <p className="lead">{intro[0]}</p>
        <div>
          {intro.slice(1).map(p => <p key={p}>{p}</p>)}
          <p className="actions">
            <Link className="btn" to="/lugares">Descobrir os 22 lugares</Link>
            <Link className="btn btn-quiet" to="/mapa"><Icon name="map" />Ver no mapa</Link>
          </p>
        </div>
      </section>

      <section id="dias" tabIndex={-1} className="wrap" aria-labelledby="h-dias">
        <h2 id="h-dias">Barcelona em três dias</h2>
        <Cards items={itineraries.map(dayCard)} big />
      </section>

      <section id="viagem" tabIndex={-1} className="wrap home-sec tips-teaser" aria-labelledby="h-viagem">
        <h2 id="h-viagem">Minha viagem</h2>
        <p>Nenhum roteiro pronto serve? Monte o seu: escolha os lugares, ou copie um roteiro e mude o que quiser. Fica guardado só neste aparelho.</p>
        <p className="actions"><Link className="btn" to="/minha-viagem">Montar a minha viagem</Link>
          <Link className="btn btn-quiet" to="/ja-vi"><Icon name="check" />Já vi: o que falta ver</Link></p>
      </section>

      <section id="icones" tabIndex={-1} className="wrap home-sec" aria-labelledby="h-icones">
        <h2 id="h-icones">Para começar a sonhar</h2>
        <Cards items={iconic.map(id => cityCard(attractions.find(a => a.id === id)!))} big />
        <p className="actions"><Link className="btn btn-quiet" to="/lugares">Ver todos os lugares</Link></p>
      </section>

      <section id="no-mapa" tabIndex={-1} className="sea">
        <div className="wrap sea-in">
          <div>
            <h2>A cidade em um mapa</h2>
            <p>Das ruelas do Gòtic ao alto do Tibidabo: veja o que fica perto do quê e abra cada lugar a partir do seu ponto.</p>
            <Link className="btn btn-light" to="/mapa"><Icon name="map" />Ver no mapa</Link>
          </div>
          <div className="home-map"><LazyMap label="Mapa de Barcelona com os 22 lugares do guia" pins={pins} cluster preview fitZoom={13} focusZoom={15} onSelect={id => navigate(`/mapa?lugar=${id}`)} /></div>
        </div>
      </section>

      <section id="passeios" tabIndex={-1} className="wrap away" aria-labelledby="h-passeios">
        <Picture photo={heroOf('girona')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-passeios">Passeios</h2>
          <p>Ir e voltar no mesmo dia: Montserrat, Girona, Sitges e outros passeios com programação hora a hora, transporte e plano para a chuva.</p>
          <Link className="btn btn-quiet" to="/passeios">Ver passeios</Link>
        </div>
      </section>

      <section id="museus" tabIndex={-1} className="wrap away" aria-labelledby="h-museus">
        <Picture photo={heroOf('placa-espanya-mnac')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-museus">Museus de Barcelona</h2>
          <p>De Picasso a Miró, da galera dos estaleiros reais ao museu do Barça: o que ver, quanto custa e quando a entrada é grátis.</p>
          <Link className="btn btn-quiet" to="/museus">Ver os museus</Link>
        </div>
      </section>

      <section id="catalunha" tabIndex={-1} className="wrap away" aria-labelledby="h-beyond">
        <Picture photo={heroOf('montserrat')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-beyond">Catalunha</h2>
          <p>Com mais dias, a Catalunha se abre: praias e vilas de pedra, neve nos Pireneus, mosteiros e festas que atravessaram séculos.</p>
          <Link className="btn btn-quiet" to="/catalunha">Ver a Catalunha</Link>
        </div>
      </section>

      <section id="comida" tabIndex={-1} className="wrap away" aria-labelledby="h-comida">
        <Picture photo={photoById('comida-suquet')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-comida">Comer</h2>
          <p>O que provar, onde e quando: da bomba da Barceloneta aos calçots de Valls, com as especialidades de cada região.</p>
          <Link className="btn btn-quiet" to="/comida">Ver o que provar</Link>
        </div>
      </section>

      <section id="festas" tabIndex={-1} className="wrap away" aria-labelledby="h-trad">
        <Picture photo={photoById('tradicao-castells')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-trad">Festas</h2>
          <p>Torres humanas, gigantes que dançam, diabos com fogo e um tronco que dá presentes: o que a Catalunha celebra, de onde vem e onde ver.</p>
          <Link className="btn btn-quiet" to="/festas">Ver as festas</Link>
        </div>
      </section>

      <section id="dicas" tabIndex={-1} className="wrap tips-teaser">
        <h2>Dicas práticas</h2>
        <p>Antes de sair de casa: o que reservar com antecedência, como circular, o que provar e que cuidados ter.</p>
        <p className="actions"><Link className="btn btn-quiet" to="/dicas">Dicas práticas</Link></p>
      </section>
      </Paged>
    </>
  )
}
