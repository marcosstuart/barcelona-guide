import React, { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/source-serif-4'
import './styles.css'
import { Icon, type IconName } from './components/ui'
import Home from './pages/Home'
import { NotFound } from './pages/Extras'

// Cada seção carrega só quando é aberta: a página inicial não traz os textos do guia inteiro.
const page = <M, K extends keyof M>(load: () => Promise<M>, name: K) => lazy(async () => ({ default: (await load())[name] as React.ComponentType<any> }))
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
const extrasPage = () => import('./pages/Extras')
const Credits = page(extrasPage, 'Credits'), Tips = page(extrasPage, 'Tips')
const MapPage = lazy(() => import('./pages/MapPage'))
const MyTrips = lazy(() => import('./pages/MyTrips'))
const MyTrip = lazy(() => import('./pages/MyTrip'))

const nav: { to: string; label: React.ReactNode; icon: IconName }[] = [
  { to: '/lugares', label: 'Lugares', icon: 'grid' },
  { to: '/mapa', label: 'Mapa', icon: 'map' },
  { to: '/passeios', label: 'Passeios', icon: 'sun' },
  { to: '/roteiros', label: 'Roteiros', icon: 'days' },
  { to: '/catalunha', label: 'Catalunha', icon: 'peaks' },
  { to: '/comida', label: 'Comida', icon: 'cup' },
  { to: '/tradicoes', label: 'Tradições', icon: 'flame' },
  { to: '/minha-viagem', label: <><span className="nav-long">Minha </span><span className="nav-cap">viagem</span></>, icon: 'trip' },
]

/** Marca: um quarteirão do Eixample com as quatro barras da bandeira catalã. */
const Mark = () => (
  <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
    <clipPath id="mark-clip"><path d="M9 0h14l9 9v14l-9 9H9l-9-9V9z" /></clipPath>
    <g clipPath="url(#mark-clip)"><path fill="#f6c443" d="M0 0h32v32H0z" /><path stroke="#c8321e" strokeWidth="3.556" d="M0 5.333h32M0 12.444h32M0 19.556h32M0 26.667h32" /></g>
  </svg>
)

function Shell() {
  const { pathname, hash } = useLocation()
  const isDays = pathname.startsWith('/tres-dias')
  // Ao alternar entre dias não se salta para o topo.
  useEffect(() => {
    const now = hash && document.getElementById(hash.slice(1))
    if (now) return now.scrollIntoView()
    window.scrollTo(0, 0)
    if (!hash) return
    // A seção pode ainda estar carregando: tenta de novo por até 3 s.
    let tries = 0
    const timer = setInterval(() => {
      const target = document.getElementById(hash.slice(1))
      if (target) target.scrollIntoView()
      if (target || ++tries > 30) clearInterval(timer)
    }, 100)
    return () => clearInterval(timer)
  }, [isDays ? 'days' : pathname, hash])
  const isMap = /^(\/catalunha)?\/mapa\/?$/.test(pathname)
  return (
    <div className={isMap ? 'shell shell-map' : 'shell'}>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="top">
        <Link to="/" className="brand"><Mark />Barcelona</Link>
        <nav aria-label="Principal">
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive || (isDays && n.to === '/roteiros') ? 'active' : undefined)}><Icon name={n.icon} /><span>{n.label}</span></NavLink>
          ))}
        </nav>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Suspense fallback={<p className="loading">Carregando…</p>}>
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
            <Route path="/comida" element={<Food />} />
            <Route path="/comida/pratos" element={<Dishes />} />
            <Route path="/comida/regioes" element={<FoodRegions />} />
            <Route path="/comida/despensa" element={<Pantry />} />
            <Route path="/tradicoes" element={<Traditions />} />
            <Route path="/tradicoes/:id" element={<TraditionPage />} />
            <Route path="/lugar/:id" element={<PlacePage />} />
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
      </main>
      {!isMap && (
        <footer className="foot">
          <p className="foot-name"><Mark />Barcelona</p>
          <p>Um guia para os amigos que ficam aqui em casa.</p>
          <p className="foot-links"><Link to="/chegar">Do aeroporto a casa</Link><Link to="/dicas">Dicas práticas</Link><Link to="/creditos">Créditos</Link></p>
          <p className="fine">Preços indicativos. Confirme sempre valores e horários nos sites oficiais.</p>
        </footer>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}><Shell /></BrowserRouter>
  </StrictMode>,
)
