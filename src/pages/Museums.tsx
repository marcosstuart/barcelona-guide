import { useEffect, useState, type ReactNode } from 'react'
import { Stars } from '../components/Stars'
import { ratings } from '../ratings'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDataFilters } from '../components/data-filters'
import { FilterBar, useFilters } from '../components/FilterBar'
import { MapBlock, googleMaps } from '../components/MapBlock'
import { HappeningAt } from '../components/AgendaHere'
import { PageHeader } from '../components/PageHeader'
import { Section } from '../components/Section'
import { Figure, Fold, FoldList, Sources } from '../components/SeeList'
import { QuietMark, StateLegend, StateMark } from '../components/StateMark'
import { Icon } from '../components/ui'
import { museumPlaceId } from '../data/museum-place'
import { consulted, museumPhoto, museumTypes, museumZones, museums, type Museum } from '../data/museums'
import { found, heroOf, setSeen, useSaved, useTitle } from '../lib'
import { nearOrder } from '../near-order'
import { cultureCount } from '../tab-counts'

const text = (m: Museum) => [m.name, m.area, museumTypes[m.type], ...m.text, m.tip, ...m.look].join(' ')

/** Links do quadro "Quando é grátis": sem os filtros, para o museu estar na lista. */
const Name = ({ id, children }: { id: string; children?: ReactNode }) => <Link to={{ search: '', hash: id }}>{children ?? museums.find(m => m.id === id)!.name.split(' — ')[0]}</Link>
const Names = ({ list }: { list: Museum[] }) => <ul className="free-names">{list.map(m => <li key={m.id}><Name id={m.id} /></li>)}</ul>

function Free() {
  const by = (id: string) => museums.filter(m => m.id === id)
  return (
    <Section id="gratis" title="Quando é grátis" band>
      <p>As regras mudam de museu para museu. Estas são as que as fontes oficiais confirmavam em {consulted}; a ficha de cada um tem o detalhe.</p>
      <dl className="info">
        <div><dt>1.º domingo do mês</dt><dd><Names list={museums.filter(m => m.free.firstSunday)} /></dd></div>
        <div><dt>Domingo à tarde, a partir das 15h</dt><dd><Names list={museums.filter(m => m.free.sunday15)} /></dd></div>
        <div><dt>Sábado a partir das 15h</dt><dd><Names list={by('mnac')} /></dd></div>
        <div><dt>Quinta à tarde</dt><dd><ul className="free-names"><li><Name id="picasso">Museu Picasso, das 16h às 19h (no inverno)</Name></li><li><Name id="musica">Museu de la Música, das 18h às 21h</Name></li></ul></dd></div>
        <div><dt>Quinta, sexta e sábado a partir das 18h</dt><dd><Names list={by('macba')} /></dd></div>
        <div><dt>Sempre</dt><dd><ul className="free-names"><li><Name id="born">O edifício do El Born (o sítio arqueológico é pago)</Name></li><li><Name id="mares">O pátio do Museu Frederic Marès</Name></li></ul></dd></div>
        <div><dt>Dias de festa</dt><dd>Muitos museus abrem de graça na Santa Eulàlia (12/2; CaixaForum e CosmoCaixa indicam 15/2), na Mercè (24/9) e no Dia Internacional dos Museus, por volta de 18/5: a data das portas abertas muda de ano para ano e de museu para museu. Confira no site de cada um.</dd></div>
      </dl>
      <p className="fine">No MNAC e no Museu Picasso, a entrada gratuita exige reserva antecipada; no CCCB, convém reservar. Várias idades entram de graça o ano todo: veja o preço de cada museu.</p>
    </Section>
  )
}

function Item({ m, n, onMap, level = 3, far }: { m: Museum; n: number; onMap: () => void; level?: 3 | 4; far?: string }) {
  const H = `h${level}` as 'h3' | 'h4'
  const photo = museumPhoto(m.id)
  const seen = useSaved().seen.includes(`museu/${m.id}`)
  return (
    <Fold id={m.id} photo={photo} line={<><strong>{n}. {m.name}</strong><span className="fine">{far && `${far} · `}{museumTypes[m.type]} · {m.area}{m.closed && ` · ${m.closed}`}{seen && ' · Já vi'}</span></>}>
      {photo && <Figure photo={photo} sizes="(min-width: 900px) 56rem, 100vw" />}
      {ratings[`museu/${m.id}`] && <p><Stars id={`museu/${m.id}`} explain /></p>}
      {m.text.map(p => <p key={p}>{p}</p>)}
      <p className="museum-tip">{m.tip} <StateMark state="recomendacao" /></p>
      <H>Não perca</H>
      <ul className="sight-look">{m.look.map(t => <li key={t}>{t}</li>)}</ul>
      <dl className="info">
        <div><dt>Tempo de visita</dt><dd>{m.visit} <QuietMark state="recomendacao" /></dd></div>
        <div><dt>Preço do adulto</dt><dd>{m.price.text} <QuietMark state={m.states.price} /></dd></div>
        <div><dt>Dias e horários</dt><dd>{m.hours.text} <QuietMark state={m.states.hours} /></dd></div>
        <div><dt>Entrada gratuita</dt><dd>{m.free.text} <QuietMark state={m.states.free} /></dd></div>
        <div><dt>Reserva</dt><dd>{m.booking} <QuietMark state={m.states.booking} /></dd></div>
        <div><dt>Metrô</dt><dd>{m.metro}</dd></div>
        <div><dt>Endereço</dt><dd>{m.address}</dd></div>
      </dl>
      <StateLegend states={['recomendacao', ...Object.values(m.states)]} />
      {m.note && <p className="fine">{m.note}</p>}
      {m.guide?.map(g => <p key={g.to}>Veja também o que há em volta: <Link to={g.to}>{g.label}</Link>.</p>)}
      <HappeningAt id={`museu/${m.id}`} />
      <p className="actions">
        <button type="button" className="btn btn-quiet" aria-pressed={seen} onClick={() => setSeen([`museu/${m.id}`], !seen)}><Icon name="check" />Já vi</button>
        <Link className="btn btn-quiet" to={`/minha-viagem?lugar=${museumPlaceId(m.id)}`} aria-label={`Pôr ${m.name} na minha viagem`}><Icon name="plus" />Pôr na minha viagem</Link>
        <a className="btn btn-quiet" href={googleMaps(m)} target="_blank" rel="noreferrer" aria-label={`Abrir ${m.name} no Google Maps`}><Icon name="out" />Abrir no Google Maps</a>
        <a className="btn btn-quiet" href={m.website} target="_blank" rel="noreferrer" aria-label={`Site oficial: ${m.name}`}><Icon name="out" />Site oficial</a>
        <button type="button" className="btn btn-quiet" onClick={onMap}><Icon name="pin" />Ver no mapa abaixo</button>
      </p>
      <Sources list={[...m.sources, { name: 'Localização: OpenStreetMap', url: m.coordSource }]} />
      <p className="sight-sources">Preço e horário consultados em {consulted}.</p>
    </Fold>
  )
}

export default function Museums() {
  useTitle('Museus de Barcelona')
  const f = useFilters()
  const { search } = useLocation()
  const navigate = useNavigate()
  const [ask, setAsk] = useState<{ key: string } | null>(null)
  // Mapa, dias grátis e monumentos abrem pelos botões do alto, acima da lista: nada fica solto depois dela.
  const { hash } = useLocation()
  const [panel, setPanel] = useState(() => ['mapa', 'gratis', 'monumentos'].find(p => `#${p}` === hash) ?? '')
  useEffect(() => { const p = ['mapa', 'gratis', 'monumentos'].find(p => `#${p}` === hash); if (p) setPanel(p) }, [hash])
  const type = f.get('tipo'), sunday = f.flag('domingo'), left = f.flag('falta'), byZone = f.flag('bairro'), zone = f.get('zona')
  const near = f.get('ordem') === 'perto' ? nearOrder(museums) : null
  const { seen } = useSaved()
  const data = useDataFilters(f, ['gratis', 'ate15', 'criancas'], true, { gratis: 'Sempre grátis' })
  const { list, missing } = data.apply(museums, m => `museu/${m.id}`, m => (!type || m.type === type) && (!zone || m.zone === zone) && (!sunday.on || m.free.firstSunday) && (!left.on || !seen.includes(`museu/${m.id}`)) && found(f.q, text(m)))
  const n = (m: Museum) => museums.indexOf(m) + 1
  const toMap = (key: string) => { setAsk({ key }); setPanel('mapa'); navigate({ search, hash: 'mapa' }) }
  // Limpar tira os filtros e a busca, mas mantém a ordem escolhida.
  const clear = () => f.clear('bairro', 'ordem')
  const sortBy = (v: string) => { f.set('ordem', v === 'perto' ? 'perto' : ''); f.set('bairro', v === 'bairro' ? '1' : '') }
  const items = (some: Museum[], level?: 4) => <FoldList count={some.length}>{some.map(m => <Item key={m.id} m={m} n={n(m)} level={level} far={near?.far(m)} onMap={() => toMap(m.id)} />)}</FoldList>
  return (
    <article className="ficha">
      <PageHeader cover title="Cultura" sub="O que há lá dentro, quanto custa e quando é grátis" photo={heroOf('placa-espanya-mnac')} counts={cultureCount} />
      <div className="wrap lp lp-side lp-folds" id="museus">
      <FilterBar q={f.q} onQ={f.onQ} place="Museus" cats={{ label: 'Que museu você quer ver?', total: museums.length, value: type, onChange: v => f.set('tipo', v), items: Object.entries(museumTypes).map(([value, label]) => ({ value, label, count: museums.filter(m => m.type === value).length })).filter(c => c.count > 0) }}
          duration={data.duration} durationLabel="Tempo de visita" dims={[{ label: 'Bairro', chips: museumZones.map(z => ({ label: z.title, on: zone === z.id, toggle: () => f.set('zona', zone === z.id ? '' : z.id) })) }]}
          extra={<>{([['mapa', 'Ver no mapa'], ['gratis', 'Quando é grátis'], ['monumentos', 'Gaudí e monumentos']] as const).map(([id, label]) => <button type="button" key={id} className="chip" aria-expanded={panel === id} onClick={() => setPanel(panel === id ? '' : id)}>{id === 'mapa' && <Icon name="map" />}{label}</button>)}</>}
          note={[near && `do mais perto ao mais longe ${near.from}, em linha reta`, missing].filter(Boolean).join(' · ') || undefined}
          toggles={[data.toggles[0], { label: 'Grátis no 1.º domingo', ...sunday }, ...data.toggles.slice(1), { label: 'Ainda não vi', group: 'Seus', ...left }]}
          order={{ value: near ? 'perto' : byZone.on ? 'bairro' : 'tema', onChange: sortBy, options: [{ value: 'tema', label: 'Por tema' }, { value: 'bairro', label: 'Por bairro' }, { value: 'perto', label: 'Mais perto primeiro' }] }}
          count={list.length} noun={['museu', 'museus']} clear={clear} />
      {panel === 'mapa' && list.length > 0 && (
        <MapBlock key={list.map(m => m.id).join()} label="Mapa dos museus de Barcelona" ask={ask} fitZoom={14} focusZoom={17} cluster="page"
          pins={list.map(m => ({ key: m.id, name: m.name.split(' — ')[0], label: String(n(m)), lat: m.lat, lng: m.lng }))}
          note="Os números são os mesmos da lista. Onde os museus ficam juntos, o mapa mostra quantos são: toque no grupo para aproximar. Coordenadas do OpenStreetMap." />
      )}
      {panel === 'gratis' && <Free />}
      {panel === 'monumentos' && <Section id="monumentos" title="Gaudí e monumentos">
        <p>Casas de Gaudí e grandes monumentos também têm exposições, mas já contam com ficha própria no guia e por isso não entram nesta lista: <Link to="/lugar/sagrada-familia">Sagrada Família</Link>, <Link to="/lugar/casa-batllo">Casa Batlló</Link>, <Link to="/lugar/la-pedrera">La Pedrera</Link>, <Link to="/lugar/park-guell">Park Güell</Link>, <Link to="/lugar/palau-de-la-musica">Palau de la Música</Link> e <Link to="/lugar/santa-maria-del-mar">Santa Maria del Mar</Link>.</p>
      </Section>}
        {near ? list.length > 0 && items(near.sort(list)) : byZone.on ? museumZones.map(z => ({ z, some: list.filter(m => m.zone === z.id) })).filter(g => g.some.length > 0).map(({ z, some }) => (
          <section key={z.id} className="museum-zone"><h3>{z.title}</h3><p className="fine">{z.note} <QuietMark state="recomendacao" /></p>{items(some, 4)}</section>
        )) : list.length > 0 && items(list)}
      </div>
    </article>
  )
}
