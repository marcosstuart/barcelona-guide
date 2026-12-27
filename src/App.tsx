import React, { Suspense, lazy } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { BackToTop } from './components/BackToTop'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Icon, type IconName } from './components/Icon'
import './components/shell.css'
import './components/layout.css'
import { useOpenForPrint, useScroll } from './scroll'

// Cada seção carrega só quando é aberta: a página inicial não traz os textos do guia inteiro.
const page = <M, K extends keyof M>(load: () => Promise<M>, name: K) => lazy(async () => ({ default: (await load())[name] as React.ComponentType<any> }))
const Home = lazy(() => import('./pages/Home'))
const Explore = lazy(() => import('./pages/Explore'))
const PlacePage = lazy(() => import('./pages/PlacePage'))
const Days = lazy(() => import('./pages/Days'))
const Arrive = lazy(() => import('./pages/Arrive'))
const beyondPage = () => import('./pages/Beyond')
const Beyond = lazy(beyondPage), BeyondCategory = page(beyondPage, 'BeyondCategory'), Calendar = page(beyondPage, 'Calendar'), RegionRoute = page(beyondPage, 'RegionRoute'), RegionRoutes = page(beyondPage, 'RegionRoutes')
const foodPage = () => import('./pages/Food')
const Food = lazy(foodPage), Dishes = page(foodPage, 'Dishes'), FoodRegions = page(foodPage, 'FoodRegions'), Pantry = page(foodPage, 'Pantry')
const dayTripsPage = () => import('./pages/DayTrips')
const DayTrips = lazy(dayTripsPage), DayTripPage = page(dayTripsPage, 'DayTripPage')
const tripsPage = () => import('./pages/Trips')
const Trips = lazy(tripsPage), TripPage = page(tripsPage, 'TripPage')
const traditionsPage = () => import('./pages/Traditions')
const Traditions = lazy(traditionsPage), TraditionPage = page(traditionsPage, 'TraditionPage')
const Credits = lazy(() => import('./pages/Credits')), Tips = lazy(() => import('./pages/Tips'))
const Search = lazy(() => import('./pages/Search'))
const Museums = lazy(() => import('./pages/Museums'))
const NotFound = page(() => import('./pages/NotFound'), 'NotFound')
const Seen = lazy(() => import('./pages/Seen'))
const Favorites = lazy(() => import('./pages/Favorites'))
const MapPage = lazy(() => import('./pages/MapPage'))
const MyTrips = lazy(() => import('./pages/MyTrips'))
const MyTrip = lazy(() => import('./pages/MyTrip'))

const nav: { to: string; label: React.ReactNode; icon: IconName; /** no celular vai no cabeçalho, para a barra de baixo não apertar */ wide?: true }[] = [
  { to: '/lugares', label: 'Lugares', icon: 'grid' },
  { to: '/mapa', label: 'Mapa', icon: 'map' },
  { to: '/passeios', label: 'Passeios', icon: 'sun' },
  { to: '/museus', label: 'Museus', icon: 'museum' },
  { to: '/roteiros', label: 'Roteiros', icon: 'days' },
  { to: '/catalunha', label: 'Catalunha', icon: 'peaks' },
  { to: '/comida', label: 'Comida', icon: 'cup' },
  { to: '/tradicoes', label: 'Tradições', icon: 'flame' },
  { to: '/minha-viagem', label: <><span className="nav-long">Minha </span><span className="nav-cap">viagem</span></>, icon: 'trip', wide: true },
]

/** Marca: um quarteirão do Eixample com as quatro barras da bandeira catalã. */
const Mark = ({ id }: { /** a marca aparece duas vezes na página: cada recorte com o seu id */ id: string }) => (
  <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
    <clipPath id={id}><path d="M9 0h14l9 9v14l-9 9H9l-9-9V9z" /></clipPath>
    <g clipPath={`url(#${id})`}><path fill="#f6c443" d="M0 0h32v32H0z" /><path stroke="#c8321e" strokeWidth="3.556" d="M0 5.333h32M0 12.444h32M0 19.556h32M0 26.667h32" /></g>
  </svg>
)

const Name = () => <span className="brand-name">Guia de Barcelona <small>e Catalunha</small></span>

export default function App() {
  const { pathname } = useLocation()
  const isDays = pathname.startsWith('/tres-dias')
  // Fichas de Barcelona e os três dias pertencem a Lugares e a Roteiros.
  const section = isDays ? '/roteiros' : pathname.startsWith('/lugar/') ? '/lugares' : `/${pathname.split('/')[1]}`
  // Ao alternar entre dias não se salta para o topo.
  useScroll(isDays ? 'days' : pathname.replace(/\/+$/, ''))
  useOpenForPrint()
  const isMap = /^(\/catalunha)?\/mapa\/?$/.test(pathname)
  return (
    <div className={isMap ? 'shell shell-map' : 'shell'}>
      <a className="skip" href="#conteudo" onClick={e => { e.preventDefault(); document.getElementById('conteudo')?.focus() }}>Pular para o conteúdo</a>
      <header className="top">
        <Link to="/" className="brand"><Mark id="mark-top" /><Name /></Link>
        <nav aria-label="Principal">
          {nav.map(n => (
            <Link key={n.to} to={n.to} className={[n.wide && 'nav-wide', n.to === section && 'active'].filter(Boolean).join(' ') || undefined} aria-current={n.to === section ? (pathname.replace(/\/+$/, '') === n.to ? 'page' : 'true') : undefined}><Icon name={n.icon} /><span>{n.label}</span></Link>
          ))}
        </nav>
        <div className="top-tools">
          <Link to="/ja-vi" className="find" aria-current={pathname.startsWith('/ja-vi') ? 'page' : undefined}><Icon name="check" /><span>Já vi</span></Link>
          <Link to="/minha-viagem" className="find top-trip" aria-current={section === '/minha-viagem' ? 'page' : undefined}><Icon name="trip" /><span>Viagem</span></Link>
          <Link to="/buscar" className="find" aria-current={pathname.startsWith('/buscar') ? 'page' : undefined}><Icon name="search" /><span>Buscar</span></Link>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <ErrorBoundary page={pathname}>
          <Suspense fallback={<p className="loading" role="status">Carregando…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/lugares" element={<Explore />} />
              <Route path="/mapa" element={<MapPage key="city" scope="city" />} />
              <Route path="/catalunha/mapa" element={<MapPage key="beyond" scope="beyond" />} />
              <Route path="/tres-dias/:day?" element={<Days />} />
              <Route path="/chegar" element={<Arrive />} />
              <Route path="/passeios" element={<DayTrips />} />
              <Route path="/passeios/:id" element={<DayTripPage />} />
              <Route path="/roteiros" element={<Trips />} />
              <Route path="/roteiros/:id" element={<TripPage />} />
              <Route path="/minha-viagem" element={<MyTrips />} />
              <Route path="/minha-viagem/viagem" element={<MyTrip />} />
              <Route path="/museus" element={<Museums />} />
              <Route path="/ja-vi" element={<Seen />} />
              <Route path="/favoritos" element={<Favorites />} />
              <Route path="/comida" element={<Food />} />
              <Route path="/comida/pratos" element={<Dishes />} />
              <Route path="/comida/regioes" element={<FoodRegions />} />
              <Route path="/comida/despensa" element={<Pantry />} />
              <Route path="/tradicoes" element={<Traditions />} />
              <Route path="/tradicoes/:id" element={<TraditionPage />} />
              <Route path="/lugar/:id" element={<PlacePage />} />
              <Route path="/buscar" element={<Search />} />
              <Route path="/dicas" element={<Tips />} />
              <Route path="/creditos" element={<Credits />} />
              <Route path="/catalunha" element={<Beyond />} />
              <Route path="/catalunha/categoria/:cat" element={<BeyondCategory />} />
              <Route path="/catalunha/calendario" element={<Calendar />} />
              <Route path="/catalunha/rotas" element={<RegionRoutes />} />
              <Route path="/catalunha/rotas/:n" element={<RegionRoute />} />
              <Route path="/catalunha/:id" element={<PlacePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isMap && pathname.replace(/\/+$/, '') !== '/minha-viagem' && <BackToTop path={pathname} />}
      {!isMap && (
        <footer className="foot">
          <p className="foot-name"><Mark id="mark-foot" /><Name /></p>
          <p>Um guia para os amigos que ficam aqui em casa.</p>
          <p className="foot-links"><Link to="/chegar">Do aeroporto a casa</Link><Link to="/museus">Museus</Link><Link to="/ja-vi">Já vi</Link><Link to="/dicas">Dicas práticas</Link><Link to="/creditos">Créditos</Link></p>
          <p className="fine">Preços indicativos. Confirme sempre valores e horários nos sites oficiais.</p>
        </footer>
      )}
    </div>
  )
}
