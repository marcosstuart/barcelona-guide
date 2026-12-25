import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/source-serif-4'
import './styles.css'
import { Icon, type IconName } from './components/ui'
import Home from './pages/Home'
import Explore from './pages/Explore'
import PlacePage from './pages/PlacePage'
import Days from './pages/Days'
import Beyond, { BeyondCategory, Calendar, RegionRoute, RegionRoutes } from './pages/Beyond'
import Food, { Dishes, FoodRegions, Pantry } from './pages/Food'
import Arrive from './pages/Arrive'
import DayTrips, { DayTripPage } from './pages/DayTrips'
import Trips, { TripPage } from './pages/Trips'
import { Credits, NotFound, Tips } from './pages/Extras'

const MapPage = lazy(() => import('./pages/MapPage'))

const nav: { to: string; label: string; icon: IconName }[] = [
  { to: '/lugares', label: 'Lugares', icon: 'grid' },
  { to: '/mapa', label: 'Mapa', icon: 'map' },
  { to: '/passeios', label: 'Passeios', icon: 'sun' },
  { to: '/roteiros', label: 'Roteiros', icon: 'days' },
  { to: '/catalunha', label: 'Catalunha', icon: 'peaks' },
  { to: '/comida', label: 'Comida', icon: 'cup' },
]

function Shell() {
  const { pathname, hash } = useLocation()
  const isDays = pathname.startsWith('/tres-dias')
  // Ao alternar entre dias não se salta para o topo.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [isDays ? 'days' : pathname, hash])
  const isMap = /^(\/catalunha)?\/mapa\/?$/.test(pathname)
  return (
    <div className={isMap ? 'shell shell-map' : 'shell'}>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="top">
        <Link to="/" className="brand">Barcelona</Link>
        <nav aria-label="Principal">
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive || (isDays && n.to === '/roteiros') ? 'active' : undefined)}><Icon name={n.icon} /><span>{n.label}</span></NavLink>
          ))}
        </nav>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Suspense fallback={<p className="loading">Abrindo o mapa…</p>}>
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
            <Route path="/comida" element={<Food />} />
            <Route path="/comida/pratos" element={<Dishes />} />
            <Route path="/comida/regioes" element={<FoodRegions />} />
            <Route path="/comida/despensa" element={<Pantry />} />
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
          <p className="foot-name">Barcelona</p>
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
