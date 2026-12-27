import { useParams } from 'react-router-dom'
import { placeCard, shortName } from '../cards'
import { Cards, type CardData } from '../components/Card'
import { Ficha, Prose, around } from '../components/Ficha'
import { FilterBar, noFavourites, useFilters } from '../components/FilterBar'
import { PageHeader } from '../components/PageHeader'
import { Group, Paged } from '../components/Paged'
import { SeeList } from '../components/SeeList'
import { Intro, Shortcuts } from '../components/Shortcuts'
import { beyond } from '../data/beyond'
import { traditionGroups, traditions, traditionsIntro, type Tradition } from '../data/traditions'
import { photoById, useSaved, useTitle } from '../lib'
import { findPlace } from '../places'
import { NotFound } from './NotFound'

const photoOf = (id: string, n = 1) => photoById(`tradicao-${id}${n > 1 ? `-${n}` : ''}`)
const byId = (id: string) => traditions.find(t => t.id === id)
const festivals = beyond.filter(b => b.categories.includes('festas') && b.id !== 'tradicoes')
/** "Castells (torres humanas)": o nome catalão e, à parte, a tradução. */
const parts = (name: string) => { const m = name.match(/^(.+?) \((.+)\)$/); return m ? { title: m[1], gloss: m[2][0].toUpperCase() + m[2].slice(1) } : { title: name, gloss: '' } }
const reach = (t: Tradition) => (t.alcance === 'toda a Catalunha' ? 'toda a Catalunha' : t.alcance)
const costTag = (t: Tradition) => (!t.custo ? undefined : /gr[aá]tu?i/i.test(t.custo) && !/^Em 20/.test(t.custo) ? 'Grátis na rua' : /€/.test(t.custo) ? 'Ingressos pagos' : 'Preço varia')
const card = (t: Tradition): CardData => ({
  to: `/festas/${t.id}`, title: parts(t.name).title, kicker: parts(t.name).gloss || undefined, text: t.resumo, photo: photoOf(t.id), id: `tradicao/${t.id}`,
  facts: [costTag(t), t.alcance === 'toda a Catalunha' ? 'Toda a Catalunha' : `Tradição ${t.alcance}`],
})

const ver = { to: '/ver', label: 'O que ver' }

export default function Traditions() {
  useTitle('Festas')
  const f = useFilters()
  const { fav } = useSaved()
  const favs = f.flag('favoritos'), group = f.get('grupo')
  const keep = (t: Tradition) => (!favs.on || fav.includes(`tradicao/${t.id}`)) && f.hit(`/tradicoes/${t.id}`, t.name, t.resumo, ...t.descricao, ...t.onde.map(o => o.lugar))
  const groups = traditionGroups.filter(g => !group || g.id === group).map(g => ({ ...g, list: g.ids.map(byId).filter((t): t is Tradition => !!t && keep(t)) }))
  const count = groups.reduce((n, g) => n + g.list.length, 0)
  return (
    <>
      <PageHeader cover title="Festas" sub="O que a Catalunha celebra, e onde e quando você pode ver" crumbs={[ver]} photo={photoOf('castells')}>
        <Intro text={traditionsIntro} />
        <Shortcuts links={[{ to: '/catalunha/calendario', icon: 'dates', label: 'Calendário de festas' }, { to: '/catalunha/categoria/festas', icon: 'peaks', label: 'Festas na Catalunha' }]} />
      </PageHeader>
      <Paged parts={[...groups.filter(g => g.list.length > 0).map(g => ({ id: g.id, title: g.title })), { id: 'festas', title: 'Onde ver tudo junto' }]}>
      <div className="wrap">
        <FilterBar q={f.q} onQ={f.onQ} fav={favs} categories={f.pick('grupo', traditionGroups.map(g => ({ value: g.id, label: g.title })))} count={count} noun={['festa ou tradição', 'festas e tradições']} clear={f.clear} empty={favs.on ? noFavourites : undefined} />
        {groups.map(g => g.list.length > 0 && (
          <Group key={g.id} id={g.id} title={g.title}>
            <p>{g.lead}</p>
            <Cards items={g.list.map(card)} />
          </Group>
        ))}
        <Group id="festas" title="Onde ver tudo junto">
          <p>As festas com ficha própria no guia. Em várias delas dá para ver castells, gegants ou correfocs; em outras, o centro é outro (livros e rosas, fogueiras, presépios).</p>
          <Cards items={festivals.map(p => placeCard(p))} row />
        </Group>
      </div>
      </Paged>
    </>
  )
}

export function TraditionPage() {
  const { id } = useParams()
  const t = byId(id ?? '')
  useTitle(t?.name)
  if (!t) return <NotFound />
  const { title, gloss } = parts(t.name)
  const second = photoOf(t.id, 2)
  const { prev, next } = around(traditions, traditions.indexOf(t))
  const places = [...new Set([...t.festasDoGuia, ...t.lugaresDoGuia])].map(findPlace).filter(p => !!p)
  return (
    <Ficha key={t.id}
      header={{
        title, sub: [gloss, `tradição ${t.alcance === 'toda a Catalunha' ? 'de toda a Catalunha' : reach(t)}`].filter(Boolean).join(' · ').replace(/^./, c => c.toUpperCase()), photo: photoOf(t.id),
        crumbs: [{ to: '/festas', label: 'Festas' }],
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
      prev={{ to: `/festas/${prev.id}`, name: shortName(parts(prev.name).title) }}
      next={{ to: `/festas/${next.id}`, name: shortName(parts(next.name).title) }}
    />
  )
}
