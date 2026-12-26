import { Suspense, lazy, useEffect, useState, type ComponentType } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cityCard, dayCard } from '../city-cards'
import { Cards } from '../components/Card'
import LazyMap from '../components/LazyMap'
import { Paged } from '../components/Paged'
import { Credit, Icon, Picture } from '../components/ui'
import { attractions } from '../data/attractions'
import { itineraries } from '../data/itineraries'
import { intro } from '../data/practical-tips'
import { asset, heroOf, photoById, useTitle } from '../lib'

const iconic = ['sagrada-familia', 'casa-batllo', 'palau-de-la-musica', 'park-guell', 'barri-gotic', 'santa-maria-del-mar']

const pins = attractions.map(a => ({ key: a.id, name: a.name, label: String(a.n), lat: a.lat, lng: a.lng }))

/* "Continuar a sua viagem" é do planejador e só faz sentido no aparelho de quem lê: vem à parte, depois da página. */
const [trip] = Object.values(import.meta.glob<Record<string, ComponentType>>('../planner/**/ActiveTripBanner.tsx'))
const ActiveTrip = trip && lazy(async () => { const m = await trip(); return { default: m.ActiveTripBanner ?? m.default } })

/** As seções da página, para a barra lateral. */
const parts = [
  { id: 'ola', title: 'Oi, a casa é sua' }, { id: 'dias', title: 'Em três dias' }, { id: 'viagem', title: 'Minha viagem' }, { id: 'icones', title: 'Para começar a sonhar' }, { id: 'no-mapa', title: 'No mapa' },
  { id: 'passeios', title: 'Passeios' }, { id: 'museus', title: 'Museus' }, { id: 'catalunha', title: 'Catalunha' }, { id: 'comida', title: 'Comida' }, { id: 'tradicoes', title: 'Tradições' }, { id: 'dicas', title: 'Dicas práticas' },
]

export default function Home() {
  useTitle('')
  const navigate = useNavigate()
  const cover = photoById('home')
  const [here, setHere] = useState(false)
  useEffect(() => setHere(true), [])
  return (
    <>
      {here && ActiveTrip && <Suspense fallback={null}><ActiveTrip /></Suspense>}
      <section className="cover">
        {/* No celular em pé, a capa inteira ficaria ampliada e sem nitidez: usa um recorte vertical da mesma foto. */}
        <picture>
          <source media="(max-aspect-ratio: 3/4)" srcSet={asset('images/home-retrato.jpg')} width={874} height={1121} />
          <Picture photo={cover} sizes="100vw" eager className="cover-photo" />
        </picture>
        <div className="cover-text">
          <h1>Barcelona</h1>
          <p className="cover-sub">Um guia ilustrado da cidade</p>
          <p className="cover-facts">22 lugares · 3 dias · 2000 anos de história</p>
        </div>
      </section>
      {cover && <div className="wrap cover-credit"><Credit photo={cover} /></div>}

      <Paged parts={parts}>
      <section id="ola" tabIndex={-1} className="wrap welcome" aria-labelledby="h-ola">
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
            <Link className="btn btn-quiet" to="/mapa"><Icon name="map" />Ver no mapa</Link>
          </p>
        </div>
      </section>

      <section id="dias" tabIndex={-1} className="wrap" aria-labelledby="h-dias">
        <h2 id="h-dias">Barcelona em três dias</h2>
        <Cards items={itineraries.map(dayCard)} big />
        <p className="actions"><Link className="btn btn-quiet" to="/roteiros">Mais roteiros, de um fim de semana a sete dias</Link></p>
      </section>

      <section id="viagem" tabIndex={-1} className="wrap home-sec tips-teaser" aria-labelledby="h-viagem">
        <h2 id="h-viagem">Minha viagem</h2>
        <p>Escolha os lugares ou parta de um roteiro pronto, ajuste dia a dia e compartilhe por link. Fica guardado só neste aparelho.</p>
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
          <h2 id="h-comida">Comida</h2>
          <p>O que provar, onde e quando: da bomba da Barceloneta aos calçots de Valls, com as especialidades de cada região.</p>
          <Link className="btn btn-quiet" to="/comida">Ver a comida</Link>
        </div>
      </section>

      <section id="tradicoes" tabIndex={-1} className="wrap away" aria-labelledby="h-trad">
        <Picture photo={photoById('tradicao-castells')} sizes="(min-width: 900px) 60vw, 100vw" />
        <div>
          <h2 id="h-trad">Tradições</h2>
          <p>Torres humanas, gigantes que dançam, diabos com fogo e um tronco que dá presentes: o que a Catalunha celebra, de onde vem e onde ver.</p>
          <Link className="btn btn-quiet" to="/tradicoes">Ver as tradições</Link>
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
