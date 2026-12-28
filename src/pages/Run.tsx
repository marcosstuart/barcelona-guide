import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LazyMap from '../components/LazyMap'
import { PageHeader } from '../components/PageHeader'
import { Icon, Picture } from '../components/ui'
import { heroOf, useTitle } from '../lib'
import { findPlace } from '../places'
import { endRun, updateRun, useRun, type Run as RunState, type RunStop } from '../run'
import './run.css'

// A ficha é a mesma página dos lugares, carregada como ela: a pedido.
const PlaceFicha = lazy(() => import('./PlacePage').then(m => ({ default: m.PlaceFicha })))

type Page = { day: number; home?: 'ida' | 'volta'; /** de onde se sai ou onde se dorme, quando não é em casa */ away?: string; stop?: RunStop; n?: number; of?: number }
/** A progressão do roteiro: em cada dia, sair de casa, as paradas na ordem e voltar para casa. */
const pagesOf = (run: RunState): Page[] => run.days.flatMap((d, day) => (d.stops.length ? [{ day, home: 'ida' as const, away: run.days[day - 1]?.sleep }, ...d.stops.map((stop, i) => ({ day, stop, n: i + 1, of: d.stops.length })), { day, home: 'volta' as const, away: d.sleep }] : []))
const titleOf = (p: Page) => (p.home === 'ida' ? `Sair de ${p.away ?? 'casa'}` : p.home ? (p.away ? `Dormir em ${p.away}` : 'Voltar para casa') : p.stop!.name)
const nextLabel = (p?: Page) => (p?.home ? (p.away ? 'Fim do dia' : 'Voltar para casa') : 'Próxima parada')
const gmaps = (from: string, to: string) => `https://www.google.com/maps/dir/?api=1&origin=${from}&destination=${to}&travelmode=transit`

/** Sair de casa e voltar: o caminho abre no Google Maps. A casa só entra no navegador, no toque. */
function HomeLeg({ page, stop, last, next }: { page: Page; stop?: RunStop; last: boolean; next: () => void }) {
  const place = stop?.id ? findPlace(stop.id) : undefined
  // A casa só entra no navegador, depois de a página abrir; nunca no HTML publicado.
  const [href, setHref] = useState('')
  useEffect(() => {
    let on = true
    setHref('')
    if (place && !page.away) import('../data/home').then(({ home }) => { if (on) { const a = `${home.lat},${home.lng}`, b = `${place.lat},${place.lng}`; setHref(page.home === 'ida' ? gmaps(a, b) : gmaps(b, a)) } })
    return () => { on = false }
  }, [place, page.home, page.away])
  return (
    <div className="wrap">
      <div className="run-home">
        <p className="run-kicker">Dia {page.day + 1}</p>
        <h1>{titleOf(page)}</h1>
        <p>{page.home === 'ida' ? `De ${page.away ?? 'casa'} até a primeira parada${stop ? `: ${stop.name}` : ''}.` : page.away ? `Hoje a noite é fora de casa, na zona de ${page.away}.` : `Da última parada${stop ? `, ${stop.name},` : ''} até casa.`}</p>
        <p className="actions">
          {last ? <button type="button" className="btn" onClick={() => endRun()}><Icon name="check" />Encerrar o roteiro</button> : <button type="button" className="btn" onClick={next}>{page.home === 'ida' ? 'Estou a caminho' : `Seguir para o dia ${page.day + 2}`}<Icon name="arrow" /></button>}
          {href && <a className="btn btn-quiet" href={href} target="_blank" rel="noopener noreferrer"><Icon name="out" />Abrir o caminho no Google Maps</a>}
        </p>
      </div>
    </div>
  )
}

/** Lista do roteiro inteiro, dia a dia. Com `go`, cada linha leva à sua ficha. */
function Overview({ run, pages, go }: { run: RunState; pages: Page[]; go?: (i: number) => void }) {
  return (
    <div className="wrap run-over">
      {run.days.map((d, day) => {
        const rows = pages.map((p, i) => ({ p, i })).filter(x => x.p.day === day)
        return rows.length > 0 && (
          <section key={day}>
            <h2>Dia {day + 1}{d.title && ` · ${d.title}`}</h2>
            <ol>
              {rows.map(({ p, i }) => {
                const photo = p.stop?.id ? heroOf(p.stop.id) : undefined
                const body = <><span className="run-dot">{i < run.pos ? <Icon name="check" /> : p.home ? <Icon name="home" /> : p.n}</span>{photo ? <Picture photo={photo} sizes="56px" /> : <span className="run-noph" />}<strong>{titleOf(p)}</strong>{go && <Icon name="chevron" />}</>
                return <li key={i} className={i === run.pos ? 'run-cur' : undefined}>{go ? <button type="button" onClick={() => go(i)} aria-current={i === run.pos ? 'step' : undefined}>{body}</button> : <div>{body}</div>}</li>
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}

/** Roteiro em andamento: vale igual para um roteiro pronto e para um feito por você. */
export default function Run() {
  const run = useRun()
  const [view, setView] = useState<'paradas' | 'geral' | 'mapa'>('paradas')
  const [slide, setSlide] = useState<'' | 'next' | 'prev'>('')
  const touch = useRef<{ x: number; y: number } | null>(null)
  useTitle(run ? run.name : 'Roteiro em andamento')
  const pages = run ? pagesOf(run) : []
  const pos = run ? Math.max(0, Math.min(run.pos, pages.length - 1)) : 0
  useEffect(() => { if (slide) { const t = setTimeout(() => setSlide(''), 260); return () => clearTimeout(t) } }, [slide, pos])

  if (!run || !pages.length) return (
    <>
      <PageHeader title="Nenhum roteiro em andamento" sub="Escolha um roteiro pronto ou monte o seu, e toque em «Começar o roteiro»." />
      <div className="wrap"><p className="actions"><Link className="btn" to="/roteiros">Ver os roteiros prontos</Link><Link className="btn btn-quiet" to="/minha-viagem">Minhas viagens</Link></p></div>
    </>
  )

  const cur = pages[pos], days = run.days.filter(d => d.stops.length).length
  const where = `${days > 1 ? `Dia ${cur.day + 1} de ${run.days.length} · ` : ''}${cur.home === 'ida' ? `saindo de ${cur.away ?? 'casa'}` : cur.home ? (cur.away ? 'fim do dia' : 'voltando para casa') : `parada ${cur.n} de ${cur.of}`}`
  const go = (i: number) => {
    const to = Math.max(0, Math.min(i, pages.length - 1))
    if (to === pos && view === 'paradas') return
    setSlide(to >= pos ? 'next' : 'prev'); setView('paradas'); updateRun({ pos: to }); scrollTo(0, 0)
  }

  if (run.paused) return (
    <>
      <PageHeader title={run.name} sub={`Em pausa. Você parou aqui: ${where}.`}>
        <p className="actions">
          <button type="button" className="btn" onClick={() => updateRun({ paused: false })}><Icon name="arrow" />Retomar o roteiro</button>
          <button type="button" className="btn btn-quiet" onClick={() => updateRun({ pos: 0, paused: false })}>Recomeçar do início</button>
          <Link className="btn btn-quiet" to={run.back}>Ver o roteiro</Link>
        </p>
      </PageHeader>
      <Overview run={{ ...run, pos }} pages={pages} />
    </>
  )

  const next = pages[pos + 1]
  const dayStops = run.days[cur.day].stops.map(s => (s.id ? findPlace(s.id) : undefined)).filter(p => !!p)
  const onStart = (e: React.TouchEvent) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null }
  const onEnd = (e: React.TouchEvent) => {
    const t = touch.current; touch.current = null
    if (!t || (e.target as HTMLElement).closest('.leaflet-container, .rail-list, .seg, [data-noswipe]')) return
    const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y
    // Só o gesto claramente de lado conta: rolar a ficha para baixo nunca troca de parada.
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) go(pos + (dx < 0 ? 1 : -1))
  }
  return (
    <div className="run">
      <div className="run-bar">
        <div className="run-top">
          <p><strong>{run.name}</strong><span>{where}</span></p>
          <button type="button" className="run-pause" onClick={() => { updateRun({ paused: true }); scrollTo(0, 0) }}>Pausar</button>
        </div>
        <div className="run-prog" role="progressbar" aria-label="Progresso do roteiro" aria-valuemin={0} aria-valuemax={pages.length - 1} aria-valuenow={pos}><i style={{ width: `${pages.length > 1 ? (pos / (pages.length - 1)) * 100 : 100}%` }} /></div>
        <div className="run-nav" role="tablist" aria-label="Roteiro em andamento">
          {([['paradas', 'Paradas'], ['geral', 'Visão geral'], ['mapa', 'Mapa']] as const).map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => { setView(k); scrollTo(0, 0) }}>{t}</button>)}
          <Link to={run.back}>Roteiro</Link>
        </div>
      </div>

      {view === 'geral' && <Overview run={{ ...run, pos }} pages={pages} go={go} />}
      {view === 'mapa' && (
        <div className="wrap run-over">
          <h2>Dia {cur.day + 1}{run.days[cur.day].title && ` · ${run.days[cur.day].title}`}</h2>
          {dayStops.length > 0
            ? <><div className="run-map"><LazyMap key={cur.day} label={`Mapa do dia ${cur.day + 1}`} pins={dayStops.map((p, i) => ({ key: p.id, name: p.name.split(' — ')[0], label: String(i + 1), lat: p.lat, lng: p.lng }))} fitZoom={15} /></div><ol className="run-pins">{dayStops.map(p => <li key={p.id}>{p.name.split(' — ')[0]}</li>)}</ol></>
            : <p>As paradas deste dia não têm ponto no mapa do guia.</p>}
        </div>
      )}
      {view === 'paradas' && (
        <div className={`run-body${slide ? ` run-${slide}` : ''}`} key={pos} onTouchStart={onStart} onTouchEnd={onEnd}>
          {cur.home
            ? <HomeLeg page={cur} stop={cur.home === 'ida' ? next?.stop : pages[pos - 1]?.stop} last={pos === pages.length - 1} next={() => go(pos + 1)} />
            : cur.stop!.id && findPlace(cur.stop!.id)
              ? <Suspense fallback={<p className="wrap" role="status">Carregando a ficha…</p>}><PlaceFicha id={cur.stop!.id} embed={{ kicker: `${days > 1 ? `Dia ${cur.day + 1} · ` : ''}Parada ${cur.n} de ${cur.of}`, first: <button type="button" className="btn" onClick={() => go(pos + 1)}>{nextLabel(next)}<Icon name="arrow" /></button> }} /></Suspense>
              : (
                <div className="wrap"><div className="run-home">
                  <p className="run-kicker">{days > 1 ? `Dia ${cur.day + 1} · ` : ''}Parada {cur.n} de {cur.of}</p>
                  <h1>{cur.stop!.name}</h1>
                  <p>Esta parada não tem ficha própria no guia.</p>
                  <p className="actions"><button type="button" className="btn" onClick={() => go(pos + 1)}>{nextLabel(next)}<Icon name="arrow" /></button>{cur.stop!.url && <Link className="btn btn-quiet" to={cur.stop!.url}>Ver no guia</Link>}</p>
                </div></div>
              )}
        </div>
      )}

      {view === 'paradas' && (
        <div className="run-foot">
          <button type="button" onClick={() => go(pos - 1)} disabled={pos === 0} aria-label="Parada anterior"><Icon name="back" /></button>
          <p><strong>{titleOf(cur)}</strong><span>{pos + 1} de {pages.length}</span></p>
          <button type="button" onClick={() => go(pos + 1)} disabled={pos === pages.length - 1} aria-label="Parada seguinte"><Icon name="arrow" /></button>
        </div>
      )}
    </div>
  )
}
