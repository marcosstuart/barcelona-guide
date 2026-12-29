import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import LazyMap from '../components/LazyMap'
import { PageHeader } from '../components/PageHeader'
import { Icon, Picture } from '../components/ui'
import { heroOf, useTitle } from '../lib'
import { findPlace } from '../places'
import { museumPhoto, museums } from '../data/museums'
import { endRun, pagesOf, startRun, updateRun, useRun, type Page, type Run as RunState, type RunStop } from '../run'
import './run.css'

// A ficha é a mesma página dos lugares, carregada como ela: a pedido.
const PlaceFicha = lazy(() => import('./PlacePage').then(m => ({ default: m.PlaceFicha })))
const PlacePonto = lazy(() => import('./PlacePage').then(m => ({ default: m.PlacePonto })))
const TraditionFicha = lazy(() => import('./Traditions').then(m => ({ default: m.TraditionFicha })))
const TraditionPonto = lazy(() => import('./Traditions').then(m => ({ default: m.TraditionPonto })))

const titleOf = (p: Page) => (p.home === 'ida' ? `Sair de ${p.away ?? 'casa'}` : p.home ? (p.away ? `Dormir em ${p.away}` : 'Voltar para casa') : p.pt !== undefined ? `${p.stop!.name} · ponto ${p.pt + 1} de ${p.pts}` : p.stop!.name)
const kindOf = (p: Page) => (p.home ? 'casa' : p.pt !== undefined ? 'ponto' : 'parada')
const nextLabel = (p?: Page) => (p?.home ? (p.away ? 'Fim do dia' : 'Voltar para casa') : `Próxima parada${p?.stop?.tag ? ` (${p.stop.tag})` : ''}: ${p?.stop?.name ?? ''}`)
const gmaps = (from: string, to: string) => `https://www.google.com/maps/dir/?api=1&origin=${from}&destination=${to}&travelmode=transit`

/** Sair de casa e voltar: o caminho abre no Google Maps. A casa só entra no navegador, no toque. */
function HomeLeg({ page, stop, plan, last, next, nextDay, end, rest }: { page: Page; stop?: RunStop; plan?: string[]; last: boolean; next: () => void; nextDay?: number; end: () => void; rest?: string }) {
  const found = stop?.id ? findPlace(stop.id) : undefined, place = found ?? (stop?.at ? { lat: stop.at[0], lng: stop.at[1] } : undefined), lat = place?.lat, lng = place?.lng
  // A casa só entra no navegador, depois de a página abrir; nunca no HTML publicado.
  const [href, setHref] = useState('')
  useEffect(() => {
    let on = true
    setHref('')
    if (lat !== undefined && !page.away) import('../data/home').then(({ home }) => { if (on) { const a = `${home.lat},${home.lng}`, b = `${lat},${lng}`; setHref(page.home === 'ida' ? gmaps(a, b) : gmaps(b, a)) } })
    return () => { on = false }
  }, [lat, lng, page.home, page.away])
  return (
    <div className="wrap">
      <div className="run-home">
        <p className="run-kicker">Dia {page.day + 1}</p>
        <h1>{titleOf(page)}</h1>
        <p>{page.home === 'ida' ? `De ${page.away ?? 'casa'} até a primeira parada${stop ? `: ${stop.name}` : ''}.` : page.away ? `Hoje a noite é fora de casa, na zona de ${page.away}.` : `Da última parada${stop ? `, ${stop.name},` : ''} até casa.`}</p>
        {last && rest && <p>{rest}</p>}
        <p className="actions">
          {last ? <button type="button" className="btn" onClick={end}><Icon name="check" />Encerrar o roteiro</button> : <button type="button" className="btn" onClick={next}>{page.home === 'ida' ? 'Estou a caminho' : `Seguir para o dia ${(nextDay ?? page.day + 1) + 1}`}<Icon name="arrow" /></button>}
          {href && <a className="btn btn-quiet" href={href} target="_blank" rel="noopener noreferrer"><Icon name="out" />Abrir o caminho no Google Maps</a>}
        </p>
        {page.home === 'ida' && !!plan?.length && <><p className="run-kicker run-plan-h">O dia, hora a hora</p><ol className="run-plan">{plan.map(l => { const k = l.indexOf(' · '); return <li key={l}><b>{l.slice(0, k)}</b><span>{l.slice(k + 3)}</span></li> })}</ol></>}
      </div>
    </div>
  )
}

/** Lista do roteiro inteiro, dia a dia. Com `go`, cada linha leva à sua ficha. */
function Overview({ run, pages, go }: { run: RunState; pages: Page[]; go?: (i: number) => void }) {
  return (
    <div className="wrap run-over">
      {run.days.map((d, day) => {
        const rows = pages.map((p, i) => ({ p, i })).filter(x => x.p.day === day && x.p.pt === undefined)
        return rows.length > 0 && (
          <section key={day}>
            <h2>Dia {day + 1}{d.title && ` · ${d.title}`}</h2>
            <ol>
              {rows.map(({ p, i }) => {
                const photo = p.stop?.id ? heroOf(p.stop.id) : p.stop?.museu ? museumPhoto(p.stop.museu) : undefined, end = i + (p.pts ?? 0), cur = run.pos >= i && run.pos <= end
                const body = <><span className="run-dot">{run.pos > end ? <Icon name="check" /> : p.home ? <Icon name="home" /> : p.n}</span>{photo ? <Picture photo={photo} sizes="56px" /> : <span className="run-noph" />}<strong>{titleOf(p)}{p.stop?.tag && <small>{p.stop.tag === 'alternativa' ? 'Alternativa: escolha uma' : 'Opcional'}</small>}{!!p.pts && <small>{cur && run.pos > i ? `ponto ${run.pos - i} de ${p.pts}` : `${p.pts} ${p.pts === 1 ? 'ponto' : 'pontos'} para ver`}</small>}</strong>{go && <Icon name="chevron" />}</>
                return <li key={i} className={cur ? 'run-cur' : undefined}>{go ? <button type="button" onClick={() => go(i)} aria-current={cur ? 'step' : undefined}>{body}</button> : <div aria-current={cur ? 'step' : undefined}>{body}</div>}</li>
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
  const run = useRun(), navigate = useNavigate()
  const [view, setView] = useState<'paradas' | 'geral' | 'mapa'>('paradas')
  const [slide, setSlide] = useState<'' | 'next' | 'prev'>('')
  const touch = useRef<{ x: number; y: number } | null>(null)
  useTitle(run ? run.name : 'Roteiro em andamento')
  // Roteiro de uma viagem sua: as paradas são as que a viagem tem agora, também para quem chega pelo atalho do Início.
  const src = run?.src
  useEffect(() => {
    if (!src?.startsWith('viagem/')) return
    let on = true
    Promise.all([import('../planner/store'), import('../planner/run-source')]).then(([store, source]) => {
      const trip = store.getTrip(src.slice(7)), now = trip && source.tripSource(trip)
      // A viagem foi apagada ou ficou sem paradas: não há roteiro para seguir.
      if (on && (!now || !now.days.some(d => d.stops.length))) { endRun(); navigate(trip ? run!.back : '/minha-viagem', { replace: true }); return }
      if (on && now && run && JSON.stringify(now.days) !== JSON.stringify(run.days)) { const paused = run.paused; startRun(now); if (paused) updateRun({ paused }) }
    })
    return () => { on = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])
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
  const where = `${days > 1 ? `Dia ${cur.day + 1}${days === run.days.length ? ` de ${run.days.length}` : ''} · ` : ''}${cur.home === 'ida' ? `saindo de ${cur.away ?? 'casa'}` : cur.home ? (cur.away ? 'fim do dia' : 'voltando para casa') : `parada ${cur.n} de ${cur.of}${cur.pt !== undefined ? ` · ponto ${cur.pt + 1} de ${cur.pts}` : ''}`}`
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
  // A tela seguinte que não é ponto desta parada: para quem quer pular os pontos.
  const after = pages.findIndex((p, i) => i > pos && (p.home || p.stop !== cur.stop)), stopAt = cur.pt === undefined ? pos : pos - cur.pt - 1
  const kicker = `${days > 1 ? `Dia ${cur.day + 1} · ` : ''}Parada ${cur.n} de ${cur.of}${cur.stop?.tag ? ` · ${cur.stop.tag}` : ''}`
  const note = cur.stop?.note && cur.pt === undefined ? <div className="wrap"><p className="run-note" role="note">{cur.stop.note}</p></div> : null
  const museum = cur.stop?.museu ? museums.find(m => m.id === cur.stop!.museu) : undefined, museumPic = museum && museumPhoto(museum.id)
  const onward = (
    <>
      {!!cur.pts && <button type="button" className="btn" onClick={() => go(pos + 1)}>Ver ponto a ponto ({cur.pts})<Icon name="arrow" /></button>}
      <button type="button" className={cur.pts ? 'btn btn-quiet' : 'btn'} onClick={() => go(after)}>{nextLabel(pages[after])}<Icon name="arrow" /></button>
    </>
  )
  const dayStops = run.days[cur.day].stops.flatMap(s => { const p = s.id ? findPlace(s.id) : undefined; return p ? [{ key: p.id, name: s.name, lat: p.lat, lng: p.lng }] : s.at ? [{ key: s.name, name: s.name, lat: s.at[0], lng: s.at[1] }] : [] })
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
            ? <><div className="run-map"><LazyMap key={cur.day} label={`Mapa do dia ${cur.day + 1}`} pins={dayStops.map((p, i) => ({ ...p, label: String(i + 1) }))} fitZoom={15} /></div><ol className="run-pins">{dayStops.map(p => <li key={p.key}>{p.name}</li>)}</ol></>
            : <p>As paradas deste dia não têm ponto no mapa do guia.</p>}
        </div>
      )}
      {view === 'paradas' && (
        <div className={`run-body${slide ? ` run-${slide}` : ''}`} key={pos} data-kind={kindOf(cur)} onTouchStart={onStart} onTouchEnd={onEnd}>
          {note}
          {cur.home
            ? <HomeLeg page={cur} stop={cur.home === 'ida' ? next?.stop : pages[pos - 1]?.stop} plan={run.days[cur.day].plan} last={pos === pages.length - 1} next={() => go(pos + 1)} nextDay={next?.day} rest={run.days.length - 1 > cur.day ? `Os dias ${cur.day + 2 === run.days.length ? run.days.length : `${cur.day + 2} a ${run.days.length}`} desta viagem ainda não têm paradas.` : undefined} end={() => { const back = run.back; endRun(); navigate(back) }} />
            : cur.pt !== undefined
              ? (
                <div className="wrap run-pt">
                  <p className="run-kicker">{cur.stop!.name} · ponto {cur.pt + 1} de {cur.pts}</p>
                  <Suspense fallback={<p role="status">Carregando o ponto…</p>}>{cur.stop!.festa ? <TraditionPonto id={cur.stop!.festa} i={cur.pt} /> : <PlacePonto id={cur.stop!.id!} i={cur.pt} />}</Suspense>
                  <p className="actions">
                    <button type="button" className="btn" onClick={() => go(pos + 1)}>{cur.pt + 1 < cur.pts! ? 'Próximo ponto' : nextLabel(next)}<Icon name="arrow" /></button>
                    <button type="button" className="btn btn-quiet" onClick={() => go(stopAt)}>Voltar à ficha</button>
                    {cur.pt + 1 < cur.pts! && <button type="button" className="btn btn-quiet" onClick={() => go(after)}>Pular os pontos</button>}
                  </p>
                </div>
              )
              : cur.stop!.festa
                ? <Suspense fallback={<p className="wrap" role="status">Carregando a ficha…</p>}><TraditionFicha id={cur.stop!.festa} embed={{ kicker, first: onward }} /></Suspense>
                : cur.stop!.id && findPlace(cur.stop!.id)
                  ? <Suspense fallback={<p className="wrap" role="status">Carregando a ficha…</p>}><PlaceFicha id={cur.stop!.id} embed={{ kicker, first: onward }} /></Suspense>
                  : museum ? (
                    <div className="wrap run-pt">
                      <p className="run-kicker">{kicker} · museu</p>
                      <div className="md-um">
                        <h1>{cur.stop!.name}</h1>
                        <p className="md-meta">{museum.area}{museum.closed && ` · ${museum.closed}`}</p>
                        {museumPic && <Picture photo={museumPic} sizes="(min-width: 900px) 46rem, 100vw" />}
                        {museum.text.map(t => <p key={t}>{t}</p>)}
                        <p>{museum.tip}</p>
                        <h2>Não perca</h2>
                        <ul>{museum.look.map(t => <li key={t}>{t}</li>)}</ul>
                        <h2>Prático</h2>
                        <ul><li>Tempo de visita: {museum.visit}</li><li>Preço do adulto: {museum.price.text}</li><li>Dias e horários: {museum.hours.text}</li><li>Entrada gratuita: {museum.free.text}</li><li>Metrô: {museum.metro}</li></ul>
                      </div>
                      <p className="actions"><button type="button" className="btn" onClick={() => go(pos + 1)}>{nextLabel(next)}<Icon name="arrow" /></button>{cur.stop!.url && <Link className="btn btn-quiet" to={cur.stop!.url}>Ver em Museus</Link>}</p>
                    </div>
                  ) : (
                    <div className="wrap"><div className="run-home">
                      <p className="run-kicker">{kicker}</p>
                      <h1>{cur.stop!.name}</h1>
                      <p>{cur.stop!.text ?? 'O guia não tem uma ficha só deste lugar.'}</p>
                      {!!cur.stop!.facts?.length && <ul className="run-facts">{cur.stop!.facts.map(f => <li key={f}>{f}</li>)}</ul>}
                      <p className="actions"><button type="button" className="btn" onClick={() => go(pos + 1)}>{nextLabel(next)}<Icon name="arrow" /></button>{cur.stop!.at && <a className="btn btn-quiet" href={`https://www.google.com/maps/search/?api=1&query=${cur.stop!.at[0]},${cur.stop!.at[1]}`} target="_blank" rel="noopener noreferrer"><Icon name="out" />Abrir no Google Maps</a>}{cur.stop!.url && <Link className="btn btn-quiet" to={cur.stop!.url}>{run.src.startsWith('viagem/') ? 'Ver no guia' : 'Ver no roteiro'}</Link>}</p>
                    </div></div>
                  )}
        </div>
      )}

      {view === 'paradas' && (
        <div className="run-foot">
          <button type="button" onClick={() => go(pos - 1)} disabled={pos === 0} aria-label="Tela anterior"><Icon name="back" /></button>
          <p><strong>{titleOf(cur)}</strong><span>{pos + 1} de {pages.length}</span></p>
          <button type="button" onClick={() => go(pos + 1)} disabled={pos === pages.length - 1} aria-label="Tela seguinte"><Icon name="arrow" /></button>
        </div>
      )}
    </div>
  )
}
