import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/ui'
import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { Ficha, Prose } from '../components/Ficha'
import { FilterBar, noFavourites, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { cultureCount } from '../tab-counts'
import type { ReactNode } from 'react'
import { Fontes, Linhas, Mais, Ponto, Pontos, Pratico, Quadro } from '../components/Molde'
import { StartButton } from '../run'
import quadros from '../data/molde-festas.json'
import type { Molde } from '../data/types'
import { calendar } from '../data/calendar'
import { elements, festaKey, festaOf, festaUrl, festas, festasWith, seesText } from '../data/festas'
import { seasons, type SeasonId } from '../data/trips'
import { traditions, traditionsIntro } from '../data/traditions'
import { festaCard, linkedOf, nameParts, neighbours, traditionPhoto } from '../festa-cards'
import { useSaved, useTitle } from '../lib'
import { findPlace } from '../places'
import { NotFound } from './NotFound'

const byId = (id: string) => traditions.find(t => t.id === id)
const ver = { to: '/museus', label: 'Cultura' }

/** Estação de cada festa, pelos meses em que o calendário do guia a põe. */
const monthSeason: SeasonId[] = ['inverno', 'inverno', 'primavera', 'primavera', 'primavera', 'verao', 'verao', 'verao', 'outono', 'outono', 'outono', 'inverno']
const seasonsOf = (id: string) => [...new Set(calendar.flatMap((m, i) => (m.entries.some(e => e.id === id) ? [monthSeason[i]] : [])))]

/** As festas, que têm data e lugar. Os elementos que se veem nelas (castells, gegants, correfocs) ficam dentro da ficha de cada festa
 *  e, aqui, servem de filtro: "O que se vê". */
export default function Traditions() {
  useTitle('Festas')
  const f = useFilters()
  const { fav } = useSaved()
  const favs = f.flag('favoritos'), when = f.get('epoca'), sees = f.get('ve')
  // Buscar "castells" acha as festas em que se veem; buscar "Mercè", a festa.
  const feasts = festas.filter(x => (!favs.on || fav.includes(festaKey(x))) && (!when || seasonsOf(x.id).some(s => s === when)) && (!sees || x.sees.some(e => e === sees)) && f.hit(festaUrl(x), `${x.name} ${seesText(x)}`, x.where))
  return (
    <>
      <PageHeader cover title="Cultura" sub="As festas do ano, com data e lugar" photo={traditionPhoto('castells')} counts={cultureCount} />
      <div className="wrap lp lp-side">
        <FilterBar q={f.q} onQ={f.onQ} place="Festas" fav={favs} count={feasts.length} noun={['festa', 'festas']} clear={f.clear} empty={favs.on ? noFavourites : undefined}
          cats={{ label: 'Quando você vem?', total: festas.length, value: when, onChange: v => f.set('epoca', v), items: Object.entries(seasons).map(([value, label]) => ({ value, label, count: festas.filter(x => seasonsOf(x.id).some(s => s === value)).length })) }}
          dims={[{ label: 'O que se vê', chips: elements.filter(e => festasWith(e).length > 0).map(e => ({ label: nameParts(byId(e)!.name).title, on: sees === e, toggle: () => f.set('ve', sees === e ? '' : e) })) }]}
          extra={<><Link className="chip" to="/catalunha/calendario"><Icon name="agenda" />Calendário</Link><Link className="chip" to="/agenda">Agenda da cidade</Link></>} />
        <Cards items={feasts.map(festaCard)} />
      </div>
      <div className="wrap lp">
        <section className="grp" id="quem-faz" tabIndex={-1} aria-labelledby="h-quem-faz">
          <h2 id="h-quem-faz">Quem faz tudo isto</h2>
          {traditionsIntro.map(p => <p key={p} className="read">{p}</p>)}
          <p className="lp-note">Castells, gegants, correfocs e os outros elementos aparecem em várias festas: a ficha de cada festa mostra o que se vê nela.</p>
        </section>
      </div>
    </>
  )
}

export function TraditionPage() {
  const { id } = useParams()
  return <TraditionFicha id={id ?? ''} />
}

/** Um ponto de «O que ver ou fazer» da festa, numa tela só: para o roteiro em andamento. */
export function TraditionPonto({ id, i }: { id: string; i: number }) {
  const t = byId(id)
  return t ? <Ponto i={i} items={t.ver} /> : null
}

/** A ficha de uma festa. `embed`: dentro de um roteiro em andamento, sem trilha nem "anterior e próximo", e com o botão de seguir. */
export function TraditionFicha({ id, embed }: { id: string; embed?: { kicker: string; first: ReactNode } }) {
  const t = byId(id)
  useTitle(embed ? undefined : t?.name)
  if (!t) return <NotFound />
  const { title, gloss } = nameParts(t.name)
  const second = traditionPhoto(t.id, 2)
  const feast = festaOf(t.id)
  const { prev, next } = neighbours(t.id)
  // As festas têm a sua própria seção: aqui ficam só os lugares.
  const places = t.lugaresDoGuia.map(findPlace).filter(p => !!p)
  const quadro = (quadros as Record<string, Molde['quadro']>)[t.id]
  const info = { festival: true, custo: [t.custo && { text: t.custo }], quando: t.quando.map(q => ({ text: q })), reserva: [t.reserva && { text: t.reserva }] }
  return (
    <Ficha key={t.id}
      header={{
        title, sub: [gloss, `${feast ? 'festa' : 'tradição'} ${t.alcance === 'toda a Catalunha' ? 'de toda a Catalunha' : t.alcance}`].filter(Boolean).join(' · ').replace(/^./, c => c.toUpperCase()), photo: traditionPhoto(t.id),
        kicker: embed?.kicker,
        crumbs: embed ? undefined : [ver, { to: '/festas', label: 'Festas' }],
        facts: quadro && <Quadro items={quadro} />,
        actions: { id: `tradicao/${t.id}`, title, first: embed?.first ?? <StartButton source={{ src: `festa/${t.id}`, name: title, back: `/festas/${t.id}`, days: [{ title: '', stops: [{ festa: t.id, name: title, pts: t.ver.length }] }] }} /> },
      }}
      summary={[t.resumo, ...(t.alcanceNota ? [/[.!?]$/.test(t.alcanceNota) ? t.alcanceNota : `${t.alcanceNota}.`] : [])]}
      about={{ title: 'Como é', text: t.descricao }}
      info={info}
      practical={<Pratico info={info} />}
      linked={linkedOf(t.id)}
      body={{
        title: 'O que ver ou fazer', count: t.ver.length,
        content: (
          <>
            <Pontos items={t.ver} />
            {t.onde.length > 0 && <><h3>Onde ver</h3><Pontos items={t.onde.map(o => (o.nota ? `${o.lugar}: ${o.nota}` : o.lugar))} /></>}
            {t.comoFunciona.length > 0 && <><h3>Como funciona</h3><Prose text={t.comoFunciona} /></>}
          </>
        ),
      }}
      gallery={second && [second]}
      tips={t.visitante.length > 0 && <Linhas items={t.visitante} />}
      history={(t.historia.length > 0 || t.curiosidades.length > 0) && (
        <>
          <Mais text={t.historia} prose />
          {t.curiosidades.length > 0 && <><h3>Curiosidades</h3><Prose text={t.curiosidades} /></>}
        </>
      )}
      places={places.map(p => placeCard(p))}
      sources={t.fontes.map(f => ({ url: f.url, name: f.titulo }))}
      prev={embed ? undefined : prev}
      next={embed ? undefined : next}
    />
  )
}
