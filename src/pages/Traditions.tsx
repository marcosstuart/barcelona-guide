import { Link, useParams } from 'react-router-dom'
import { Icon } from '../components/ui'
import { placeCard } from '../cards'
import { Cards } from '../components/Card'
import { Ficha, Prose } from '../components/Ficha'
import { FilterBar, noFavourites, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { cultureCount } from '../tab-counts'
import { SeeList } from '../components/SeeList'
import { elements, elementWord, festaKey, festaOf, festaUrl, festas, festasText, seesText } from '../data/festas'
import { traditions, traditionsIntro } from '../data/traditions'
import { elementCard, festaCard, linkedOf, nameParts, neighbours, traditionPhoto } from '../festa-cards'
import { useSaved, useTitle } from '../lib'
import { findPlace } from '../places'
import { NotFound } from './NotFound'

const byId = (id: string) => traditions.find(t => t.id === id)
const ver = { to: '/museus', label: 'Cultura' }

/** Duas partes: as festas, que têm data e lugar, e os elementos que se veem dentro delas. Cada ficha aparece numa só. */
export default function Traditions() {
  useTitle('Festas')
  const f = useFilters()
  const { fav } = useSaved()
  const favs = f.flag('favoritos')
  const keep = (key: string, to: string, ...texts: string[]) => (!favs.on || fav.includes(key)) && f.hit(to, ...texts)
  // Buscar "castells" acha o elemento e as festas em que se vê; buscar "Mercè", a festa e o que há nela.
  const feasts = festas.filter(x => keep(festaKey(x), festaUrl(x), `${x.name} ${seesText(x)}`, x.where)).map(festaCard)
  const parts = elements.filter(e => { const t = byId(e)!; return keep(`tradicao/${e}`, `/festas/${e}`, `${t.name} ${elementWord[e]} ${festasText(e)}`, t.resumo) }).map(elementCard)
  return (
    <>
      <PageHeader cover title="Cultura" sub="As festas do ano, com data e lugar" photo={traditionPhoto('castells')} counts={cultureCount} />
      <div className="wrap lp">
        <FilterBar q={f.q} onQ={f.onQ} place="Festas" fav={favs} count={feasts.length + parts.length} noun={['resultado', 'festas e elementos']} clear={f.clear} empty={favs.on ? noFavourites : undefined}
          extra={<><Link className="chip" to="/catalunha/calendario"><Icon name="agenda" />Calendário</Link><Link className="chip" to="/agenda">Agenda da cidade</Link></>} />
        {feasts.length > 0 && (
          <section id="festas" aria-label="As festas">
            <p className="label">As festas</p>
            <Cards items={feasts} />
          </section>
        )}
        {parts.length > 0 && (
          <section id="elementos" aria-label="O que você vê nas festas">
            <p className="label">O que você vê nas festas</p>
            <p className="lp-note">Uma <strong>festa</strong> tem data e lugar, como La Mercè, em setembro. Um <strong>elemento</strong> é o que aparece dentro dela, como os castells, e o mesmo elemento sai em várias festas.</p>
            <details className="intro-more"><summary>Quem faz tudo isto</summary>{traditionsIntro.map(p => <p key={p} className="read">{p}</p>)}</details>
            <Cards items={parts} />
          </section>
        )}
      </div>
    </>
  )
}

export function TraditionPage() {
  const { id } = useParams()
  const t = byId(id ?? '')
  useTitle(t?.name)
  if (!t) return <NotFound />
  const { title, gloss } = nameParts(t.name)
  const second = traditionPhoto(t.id, 2)
  const feast = festaOf(t.id)
  const { prev, next } = neighbours(t.id)
  // As festas têm a sua própria seção: aqui ficam só os lugares.
  const places = t.lugaresDoGuia.map(findPlace).filter(p => !!p)
  return (
    <Ficha key={t.id}
      header={{
        title, sub: [gloss, `${feast ? 'festa' : 'tradição'} ${t.alcance === 'toda a Catalunha' ? 'de toda a Catalunha' : t.alcance}`].filter(Boolean).join(' · ').replace(/^./, c => c.toUpperCase()), photo: traditionPhoto(t.id),
        crumbs: [ver, { to: '/festas', label: 'Festas' }],
        actions: { id: `tradicao/${t.id}`, title },
      }}
      summary={[t.resumo, ...(t.alcanceNota ? [/[.!?]$/.test(t.alcanceNota) ? t.alcanceNota : `${t.alcanceNota}.`] : [])]}
      about={{ title: 'Como é', text: t.descricao }}
      info={{
        festival: true,
        custo: [t.custo && { text: t.custo }],
        quando: t.quando.map(q => ({ text: q })),
        reserva: [t.reserva && { text: t.reserva }],
      }}
      linked={linkedOf(t.id)}
      body={{
        title: 'O que ver ou fazer', count: t.ver.length,
        content: (
          <>
            <SeeList items={t.ver} />
            {t.onde.length > 0 && <><h3>Onde ver</h3><SeeList items={t.onde.map(o => (o.nota ? `${o.lugar}: ${o.nota}` : o.lugar))} /></>}
            {t.comoFunciona.length > 0 && <><h3>Como funciona</h3><Prose text={t.comoFunciona} /></>}
          </>
        ),
      }}
      gallery={second && [second]}
      tips={t.visitante.length > 0 && <ul className="items">{t.visitante.map(v => { const m = v.match(/^([^:]{2,60}): (.+)$/s); return <li key={v}>{m ? <><strong>{m[1]}</strong>{m[2][0].toUpperCase() + m[2].slice(1)}</> : v}</li> })}</ul>}
      history={(t.historia.length > 0 || t.curiosidades.length > 0) && (
        <>
          <Prose text={t.historia} />
          {t.curiosidades.length > 0 && <><h3>Curiosidades</h3><Prose text={t.curiosidades} /></>}
        </>
      )}
      places={places.map(p => placeCard(p))}
      sources={t.fontes.map(f => ({ url: f.url, name: f.titulo }))}
      prev={prev}
      next={next}
    />
  )
}
