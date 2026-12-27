import React, { Suspense, lazy } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BackToTop } from './components/BackToTop'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Icon, type IconName } from './components/Icon'
import { MoreMenu } from './components/MoreMenu'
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
const verPage = () => import('./pages/Ver')
const Ver = lazy(verPage), Away = page(verPage, 'Away')
const todayPage = () => import('./pages/Today')
const Today = lazy(todayPage), Near = page(todayPage, 'Near'), AgendaPage = page(todayPage, 'AgendaPage')
const Favorites = lazy(() => import('./pages/Favorites'))
const MapPage = lazy(() => import('./pages/MapPage'))
const MyTrips = lazy(() => import('./pages/MyTrips'))
const MyTrip = lazy(() => import('./pages/MyTrip'))

/** A barra: embaixo no celular, no topo em telas largas. `has`: as páginas de dentro, que também a acendem. */
const nav: { to: string; label: string; icon: IconName; has: RegExp }[] = [
  { to: '/', label: 'Início', icon: 'home', has: /^\/(chegar|dicas|creditos)?$/ },
  { to: '/ver', label: 'O que ver', icon: 'grid', has: /^\/(ver|hoje|agenda|perto|lugares|lugar|museus|fora|passeios|catalunha|festas|tradicoes)(\/|$)/ },
  { to: '/mapa', label: 'Mapa', icon: 'map', has: /^\/(catalunha\/)?mapa$/ },
  { to: '/comida', label: 'Comer', icon: 'cup', has: /^\/(comida|comer)(\/|$)/ },
  { to: '/minha-viagem', label: 'Minha viagem', icon: 'trip', has: /^\/(minha-viagem|roteiros|tres-dias|favoritos|ja-vi)(\/|$)/ },
]

/** Endereço antigo: leva ao novo com os filtros e a âncora. scripts/prerender.ts gera uma página para cada um. */
function Moved({ from, to }: { from: string; to: string }) {
  const { pathname, search, hash } = useLocation()
  return <Navigate replace to={{ pathname: to + pathname.slice(from.length).replace(/\/+$/, ''), search, hash }} />
}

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
  const path = pathname.replace(/\/+$/, '') || '/'
  // O mapa da Catalunha é do Mapa, não de O que ver.
  // A busca acende a lupa; um endereço que não existe acende Início, que é para onde o "Voltar" leva.
  const section = path === '/buscar' ? undefined : ((/\/mapa$/.test(path) ? nav.find(n => n.icon === 'map') : nav.find(n => n.has.test(path))) ?? nav[0]).to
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
            <Link key={n.to} to={n.to} className={n.to === section ? 'active' : undefined} aria-current={n.to === section ? (path === n.to ? 'page' : 'true') : undefined}><Icon name={n.icon} /><span>{n.label}</span></Link>
          ))}
        </nav>
        <Link to="/buscar" className="find" aria-current={path === '/buscar' ? 'page' : undefined}><Icon name="search" /><span>Buscar</span></Link>
        <MoreMenu />
      </header>
      <main id="conteudo" tabIndex={-1}>
        <ErrorBoundary page={pathname}>
          <Suspense fallback={<p className="loading" role="status">Carregando…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/ver" element={<Ver />} />
              <Route path="/fora" element={<Away />} />
              <Route path="/hoje" element={<Today />} />
              <Route path="/agenda" element={<AgendaPage />} />
              <Route path="/perto" element={<Near />} />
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
              <Route path="/comer/*" element={<Moved from="/comer" to="/comida" />} />
              <Route path="/festas" element={<Traditions />} />
              <Route path="/festas/:id" element={<TraditionPage />} />
              <Route path="/tradicoes/*" element={<Moved from="/tradicoes" to="/festas" />} />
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
      {!isMap && path !== '/minha-viagem' && <BackToTop path={pathname} />}
      {!isMap && (
        <footer className="foot">
          <p className="foot-name"><Mark id="mark-foot" /><Name /></p>
          <p>Um guia para os amigos que ficam aqui em casa.</p>
          <p className="foot-links"><Link to="/chegar">Do aeroporto a casa</Link><Link to="/roteiros">Roteiros prontos</Link><Link to="/ja-vi">Já vi</Link><Link to="/dicas">Dicas práticas</Link><Link to="/creditos">Créditos</Link></p>
          <p className="fine">Preços indicativos. Confirme sempre valores e horários nos sites oficiais.</p>
        </footer>
      )}
    </div>
  )
}
