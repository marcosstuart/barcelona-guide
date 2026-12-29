import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import type { ExtraSight, Molde, MoldeLinha, MoldePonto, Photo, Sight } from '../data/types'
import { asset } from '../lib'
import { seeId } from '../slug'
import { Notice } from './Notice'
import { checkedNote, pendingText, type Info, type InfoFact, type InfoKey } from './PracticalInfo'
import { Section } from './Section'
import { Figure } from './SeeList'
import { QuietMark, StateLegend } from './StateMark'
import { Icon, Rich } from './ui'
import './molde.css'

/** Molde das fichas de lugar e de festa, igual em todas: quadro do alto, dicas em linhas, lista de pontos que abre no toque,
 *  prático em cartões e fontes sempre recolhidas. O desenho é o do mock aprovado em 28/12/2026 (relatorio/ux-fichas). */

/** As quatro respostas do alto da ficha; cada uma leva à seção com o detalhe. */
const curto = (t: string, alt: string) => { const v = t.replace(/\.$/, ''); return v.length <= 26 ? { b: v } : v.length <= 70 ? { b: alt, s: v } : { b: alt } }
/** A resposta curta sai do começo do próprio texto: a primeira oração, ou o que vem antes da primeira preposição. */
const cabeca = (t: string, alt: string) => {
  const v = t.replace(/\.$/, '')
  if (v.length <= 26) return { b: v }
  const w = v.replace(/^(Compre|Reserve|Garanta)( a| o| as| os)? /, '').replace(/^./, x => x.toUpperCase())
  const a = w.split(/[,;.:(]/)[0].trim(), c = w.split(/[,;.:(]| (?:com|em|no|na|nos|nas|para|se|pela|pelo|durante|sobretudo|antes|depois)\b/)[0].trim()
  const ok = (x: string) => x.length >= 4 && x.length <= 36 && !/ (e|de|do|da|a|o|ou)$/.test(x) && !/^(Em|Convém|Se|Só)\b/.test(x)
  const b = ok(a) ? a : ok(c) ? c : alt
  // O complemento não repete a resposta: fica só o que vem depois dela.
  const resto = w.startsWith(b) ? w.slice(b.length).replace(/^[\s,;.:]+/, '').replace(/^./, x => x.toUpperCase()) : v
  return resto && resto.length <= 120 ? { b, s: resto } : { b }
}
const preco = (t: string) => { const m = t.match(/^(A partir de [\d.,]+ €|Grátis|Entrada livre|Ingressos pagos|Sem ingresso[^.;,]*)/i) ?? t.split('. ')[0].match(/(a partir de [\d.,]+ €)/i); const b = m?.[1].replace(/^a/, 'A').replace(/ €/, '\u00a0€'); return m && b ? { b, s: /^A partir/.test(b) ? 'Só ingressos, por adulto; transporte à parte' : t.includes('Opcionais pagos') ? 'Há opcionais pagos; transporte à parte' : 'Transporte à parte' } : curto(t, 'Veja os preços') }
/** Quadro de passeio e de roteiro: as mesmas quatro respostas das fichas, tiradas dos dados que a página já mostra. */
export const quadroDe = (x: { tempo: string; tempoMais?: string; custo: string; carro: string; reserva: string }): Molde['quadro'] => [
  { r: 'Quanto tempo', b: x.tempo, s: x.tempoMais?.replace(/^Pernoite: Não.*$/i, 'Sem pernoite') },
  { r: 'Quanto custa', ...preco(x.custo) },
  { r: 'Sem carro', b: x.carro.replace(', com menos conforto', '').replace('quase indispensável', 'quase obrigatório'), s: x.carro.includes(',') ? x.carro : undefined },
  { r: 'Reservar', ...(/^Nada\b/.test(x.reserva) ? { b: 'Nada a reservar', s: x.reserva.replace(/^Nada[.,]?\s*/, '').replace(/^./, c => c.toUpperCase()) || undefined } : cabeca(x.reserva, 'Confira antes de ir')) },
]
/** Dicas de passeio e de roteiro, no mesmo formato de linhas das fichas. */
export const DicasDe = ({ rows }: { rows: ([string, ReactNode] | false | null | undefined | '')[] }) => (
  <ul className="md-tips">{rows.filter((r): r is [string, ReactNode] => !!r && !!r[1]).map(([r, t]) => <li key={r}><b>{r}</b><span>{t}</span></li>)}</ul>
)
export const Quadro = ({ items }: { items: Molde['quadro'] }) => (
  <div className="md-quadro">
    {items.map(q => <a key={q.r} href={`#${q.para ?? 'informacoes'}`}><small>{q.r}</small><b>{q.b}</b>{q.s && <span>{q.s}</span>}</a>)}
  </div>
)

const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url } }
/** Fontes: sempre recolhidas, no fim do bloco. */
export const Fontes = ({ list }: { list: { name: string; url: string }[] }) => {
  const uniq = list.filter((s, n) => list.findIndex(x => x.url === s.url) === n)
  return uniq.length > 0 && (
    <details className="md-src">
      <summary>{uniq.length > 1 ? 'Fontes' : 'Fonte'} ({uniq.length})</summary>
      <ul>{uniq.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></li>)}</ul>
    </details>
  )
}
export const fontesDe = (urls: (string | null | undefined)[]) => [...new Set(urls.filter((u): u is string => !!u))].map(url => ({ url, name: host(url) }))

/** Texto longo: os primeiros parágrafos à vista, o resto a um toque. Nada é cortado. */
export function Mais({ text, keep = 1, prose }: { text: string[]; keep?: number; prose?: boolean }) {
  const [all, setAll] = useState(false)
  const rest = text.length - keep
  return (
    <div className={prose ? 'prose' : 'md-text'}>
      {text.map((p, n) => <p key={p} hidden={!all && n >= keep}><Rich text={p} /></p>)}
      {rest > 0 && <button type="button" className="md-more" aria-expanded={all} onClick={() => setAll(a => !a)}>{all ? 'Mostrar menos' : `Continuar lendo (mais ${rest} ${rest > 1 ? 'parágrafos' : 'parágrafo'})`}</button>}
    </div>
  )
}

/** Linhas "Rótulo: texto" no formato das dicas; as que não têm rótulo seguem inteiras. */
export const Linhas = ({ items }: { items: string[] }) => (
  <ul className="md-tips">{items.map(v => { const m = v.match(/^([^:]{2,60}): (.+)$/s); return <li key={v}>{m ? <><b>{m[1]}</b><span>{m[2][0].toUpperCase() + m[2].slice(1)}</span></> : <span>{v}</span>}</li> })}</ul>
)

/** Dicas em linhas com rótulo e um só aviso de datas; os avisos que a ficha já tinha seguem abaixo. */
export const Dicas = ({ molde, children }: { molde?: Molde; children?: ReactNode }) => (
  <>
    {!!molde?.dicas?.length && <ul className="md-tips">{molde.dicas.map(d => <li key={d.r}><b>{d.r}</b><span>{d.t}</span></li>)}</ul>}
    {!!molde?.datas?.length && <div className="md-warn"><b>Atenção às datas</b><ul>{molde.datas.map(d => <li key={d}>{d}</li>)}</ul></div>}
    {children}
  </>
)

const Tabela = ({ rows }: { rows: MoldeLinha[] }) => (
  <table className="md-kv"><tbody>{rows.map(r => <tr key={r.o}><td>{r.o}{r.n && <small>{r.n}</small>}</td><td>{r.v.replace(/\s*–\s*/g, '\u2060–\u2060')}{r.ano && <em> {r.ano}</em>}</td></tr>)}</tbody></table>
)
const Fatos = ({ facts }: { facts: InfoFact[] }) => (
  <>{facts.map((f, i) => <p key={i} className="md-fact">{f.label && <b>{f.label}: </b>}{f.text} {(f.state || f.source) && <QuietMark state={f.state ?? 'confirmado'} />}</p>)}</>
)

/** Informações práticas em cartões: horários, preços (um por linha) e reserva. Sem tabela escrita, o cartão mostra o texto que a ficha já tinha. */
export function Pratico({ info, molde }: { info: Info; molde?: Molde }) {
  const of = (k: InfoKey) => (info[k] ?? []).filter((f): f is InfoFact => !!f)
  const quando = of('quando'), horas = quando.filter(f => f.label === 'Horários'), epoca = quando.filter(f => f.label !== 'Horários')
  const custo = of('custo'), reserva = of('reserva'), duracao = of('duracao'), carro = of('carro')
  const all = [...quando, ...custo, ...reserva, ...duracao, ...carro]
  const states = [...new Set(all.flatMap(f => (f.state || f.source ? [f.state ?? 'confirmado' as const] : [])))]
  const q = (r: string) => molde?.quadro.find(x => x.r === r), qr = q('Reservar'), qc = q('Sem carro')
  const linha = (label: string, facts: InfoFact[]) => facts.length > 0 && <tr><td>{label}</td><td>{facts.map((f, i) => <span key={i}>{i > 0 && ' '}{f.label && `${f.label}: `}{f.text}</span>)}</td></tr>
  return (
    <Section id="informacoes" title="Informações práticas">
      {(molde?.horarios?.length || horas.length > 0) && (
        <div className="md-card"><p className="md-label">Horários</p>{molde?.horarios?.length ? <Tabela rows={molde.horarios} /> : <Fatos facts={horas.map(f => ({ ...f, label: undefined }))} />}</div>
      )}
      {(molde?.precos?.length || custo.length > 0 || info.more?.custo) && (
        <div className="md-card"><p className="md-label">Preços</p>
          {molde?.precos?.length ? <Tabela rows={molde.precos} /> : <Fatos facts={custo} />}
          {info.more?.custo && <details className="md-src"><summary>Mais sobre custo</summary><div>{info.more.custo}</div></details>}
        </div>
      )}
      {(reserva.length > 0 || info.more?.reserva || !!info.site?.length) && (
        <div className="md-card"><p className="md-label">Reserva</p>
          {qr && qr.b !== 'Não informado' && <p><b>{qr.b}</b>{!reserva.length && qr.s && <><br />{qr.s}</>}</p>}
          <Fatos facts={reserva} />
          {info.more?.reserva && <details className="md-src"><summary>Mais sobre reserva</summary><div>{info.more.reserva}</div></details>}
          {!!info.site?.length && <p className="md-row">{info.site.map(s => <a key={s.url + s.label} className="btn btn-quiet md-sm" href={s.url} target="_blank" rel="noreferrer">{s.label ?? host(s.url)}<Icon name="out" /></a>)}</p>}
        </div>
      )}
      <table className="md-kv md-l"><tbody>
        {linha('Duração', duracao)}
        {linha(info.festival ? 'Quando acontece' : 'Quando ir', epoca)}
        {qc ? <tr><td>Sem carro?</td><td>{qc.b}{qc.s && `. ${qc.s}`}</td></tr> : linha('Sem carro?', carro)}
      </tbody></table>
      <StateLegend states={states} />
      {!!info.pending?.length && <Notice kind="confirmar"><Rich text={pendingText(info.pending)} /></Notice>}
      <Fontes list={fontesDe(all.map(f => f.source))} />
      {all.some(f => f.source) && <p className="fine">{checkedNote}</p>}
    </Section>
  )
}

type Row = { id: string; num: number; name: string; rest: string; /** linha solta, sem nome próprio nem detalhe */ plain?: boolean; sight?: Sight | ExtraSight; p?: MoldePonto; g?: string }
const top = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }))

/** O miolo de um ponto aberto: foto, o que saber antes, o que reparar, o texto inteiro, o que há dentro e as fontes. */
function Corpo({ row, photoOf, about, solo }: { row: Row; photoOf: (id?: string | null) => Photo | undefined; about: string; /** numa tela só, fora da ficha: sem links para outras seções */ solo?: boolean }) {
  const [pick, setPick] = useState<number | null>(null)
  const s = row.sight!, photo = photoOf(s.photo), inside = s.highlights ?? [], on = pick === null ? undefined : inside[pick]
  return (
    <>
      {photo && <Figure photo={photo} sizes="(min-width: 900px) 56rem, 100vw" />}
      {row.rest && row.rest !== row.p?.um && <p className="md-line"><Rich text={row.rest} /></p>}
      {row.p?.antes && <div className="md-pick"><b>Antes de ir:</b> {row.p.antes}</div>}
      {!!s.look?.length && <><p className="md-label">Repare em</p><ul className="md-look">{s.look.map(t => <li key={t}>{t}</li>)}</ul></>}
      {s.text.length > 0 && <><p className="md-label">{about}</p><Mais text={s.text} keep={2} /></>}
      {inside.length > 0 && (
        <>
          <p className="md-label">Aqui dentro, veja de perto ({inside.length})</p>
          <div className="md-inside">
            {inside.map((h, k) => {
              const hp = photoOf(h.photo)
              return <button key={h.name} type="button" aria-pressed={pick === k} onClick={() => setPick(pick === k ? null : k)}>{hp ? <img src={asset(`${hp.file}-400.jpg`)} alt="" loading="lazy" decoding="async" /> : <i aria-hidden="true" />}<span>{h.name}</span></button>
            })}
          </div>
          {on ? <div className="md-pick" role="status"><p><b>{on.name}</b></p>{on.text.map(t => <p key={t}>{t}</p>)}</div> : <p className="md-note">Toque numa foto para ler sobre ela.</p>}
          {/* O texto de todos fica na página, para a busca do navegador e para quem lê sem tocar. */}
          <div hidden>{inside.map(h => <div key={h.name}><h4>{h.name}</h4>{h.text.map(t => <p key={t}>{t}</p>)}</div>)}</div>
        </>
      )}
      {row.p?.ir && !solo && <p className="md-row"><a className="btn btn-quiet md-sm" href={`#${row.p.ir}`}>{row.p.ir === 'trilhas' ? 'Ver em Trilhas' : 'Ver como chegar, preços e última volta'}</a></p>}
      <Fontes list={s.sources} />
    </>
  )
}

type PontosData = { items: string[]; sights?: Sight[]; extras?: ExtraSight[]; photos?: Photo[]; molde?: Molde; seeGroups?: { title: string; items: string[] }[] }
/** Os pontos de «O que ver» de uma ficha, na ordem: os da lista do lugar e depois os extras. */
function rowsOf({ items, sights = [], extras = [], molde, seeGroups }: PontosData): Row[] {
  const groupOf = (i: number) => { let n = 0; for (const g of seeGroups ?? []) { n += g.items.length; if (i < n) return g.title } return undefined }
  const lines = [...items.map((line, i) => ({ line, sight: sights.find(s => s.see === i) as Sight | ExtraSight | undefined })), ...extras.map(e => ({ line: e.line, sight: e as Sight | ExtraSight | undefined }))]
  return lines.map(({ line, sight }, i) => {
    const k = line.indexOf(': '), named = k > 0 && k < 80, bare = line.replace(/\.$/, '')
    const name = named ? line.slice(0, k) : sight?.name ?? bare
    // Só a frase de "Nome: frase" segue para dentro; uma linha que apenas repete o nome não volta a aparecer.
    const rest = named ? line.slice(k + 2, k + 3).toUpperCase() + line.slice(k + 3) : sight ? '' : bare === name ? '' : line
    const p = molde?.pontos[i]
    return { id: seeId(sight?.name ?? name), num: i + 1, name, rest, plain: !sight && !named && bare.length > 60, sight, p, g: seeGroups ? groupOf(i) ?? 'Mais para ver por perto' : p?.g }
  })
}

/** "O que ver ou fazer": a lista inteira primeiro, curta; cada ponto abre no toque. Fechar e Próximo deixam o título do ponto no alto da tela. */
export function Pontos({ items, sights = [], extras = [], photos = [], molde, seeGroups, about = 'A história' }: {
  items: string[]; sights?: Sight[]; extras?: ExtraSight[]; photos?: Photo[]; molde?: Molde
  /** Grupos que a ficha já tem na lista (viram filtros) */
  seeGroups?: { title: string; items: string[] }[]
  /** Rótulo do texto de cada ponto */
  about?: string
}) {
  const [open, setOpen] = useState<string | null>(null)
  const [filter, setFilter] = useState('todos')
  const { hash } = useLocation()
  const photoOf = (id?: string | null) => (id ? photos.find(p => p.id === id) : undefined)
  const rows = rowsOf({ items, sights, extras, molde, seeGroups })
  const groups = seeGroups ? [...seeGroups.map(g => ({ id: g.title, nome: g.title })), ...(extras.length ? [{ id: 'Mais para ver por perto', nome: 'Mais por perto' }] : [])] : molde?.grupos ?? []
  const guia = rows.filter(r => r.p?.guia).length
  const filters = [{ id: 'todos', nome: 'Tudo', n: rows.length }, ...(guia ? [{ id: 'guia', nome: 'Passeio do guia', n: guia }] : []), ...groups.map(g => ({ ...g, n: rows.filter(r => r.g === g.id).length }))]
  const shown = rows.filter(r => filter === 'todos' || (filter === 'guia' ? !!r.p?.guia : r.g === filter))
  // Um endereço com o ponto (do mapa, de um roteiro) abre o ponto.
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1))
    if (id && rows.some(r => r.id === id && r.sight)) { setFilter('todos'); setOpen(id); top(id) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash])
  const toggle = (id: string) => { setOpen(o => (o === id ? null : id)); top(id) }
  return (
    <>
      {rows.some(r => r.sight) && <p className="md-sub">A lista inteira primeiro. Toque num ponto para abrir as fotos, o que reparar e o texto.</p>}
      {filters.length > 1 && rows.length > 5 && (
        <div className="md-filters" role="group" aria-label="Filtrar os pontos">
          {filters.map(f => <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setOpen(null) }}>{f.nome} ({f.n})</button>)}
        </div>
      )}
      {filter === 'guia' && molde?.guia && <p className="md-note">★ {molde.guia}</p>}
      <ul className="md-see">
        {shown.map((r, n) => {
          const o = open === r.id, next = shown.slice(n + 1).find(x => x.sight), photo = photoOf(r.sight?.photo)
          const head = (
            <>
              {photo ? <img className="md-thumb" src={asset(`${photo.file}-400.jpg`)} alt="" loading="lazy" decoding="async" /> : r.sight && <span className="md-thumb md-noph" aria-hidden="true" />}
              <span className="md-txt">
                {r.plain ? <span className="md-plain">{r.num}. <Rich text={r.name} /></span> : <strong>{r.num}. {r.name}</strong>}
                {(r.p?.um ?? r.rest) && <span><Rich text={r.p?.um ?? r.rest} /></span>}
                {r.p?.guia && <span className="md-star">★ {r.p.guia}</span>}
                {r.p?.meta && <span className="md-meta">{r.p.meta}</span>}
                {!!r.p?.avisos?.length && <span className="md-tags">{r.p.avisos.map(a => <i key={a}>{a}</i>)}</span>}
              </span>
            </>
          )
          return (
            <li key={r.id + r.num} id={r.id} className={o ? 'open' : undefined}>
              <h3>{r.sight ? <button type="button" className="md-head" aria-expanded={o} onClick={() => toggle(r.id)}>{head}<b aria-hidden="true">›</b></button> : <span className="md-head">{head}</span>}</h3>
              {r.sight && (
                <div className="md-body" hidden={!o}>
                  <Corpo row={r} photoOf={photoOf} about={about} />
                  <p className="md-row">
                    <button type="button" className="chip" onClick={() => toggle(r.id)}>Fechar</button>
                    {next && <button type="button" className="chip" onClick={() => { setOpen(next.id); top(next.id) }}>Próximo: {next.name} ›</button>}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** Lista que abre no toque, para os dias de um roteiro: a mesma das fichas (foto, título, frase, Fechar e Próximo). */
export function Abre({ items, next = 'Próximo' }: { items: { id: string; title: string; line?: string; meta?: string; photo?: Photo; body: ReactNode }[]; next?: string }) {
  const [open, setOpen] = useState<string | null>(null)
  const { hash } = useLocation()
  useEffect(() => { const id = decodeURIComponent(hash.slice(1)); if (items.some(x => x.id === id)) { setOpen(id); top(id) } }, [hash]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id: string) => { setOpen(o => (o === id ? null : id)); top(id) }
  return (
    <ul className="md-see">
      {items.map((x, n) => {
        const o = open === x.id, nx = items[n + 1]
        return (
          <li key={x.id} id={x.id} className={o ? 'open' : undefined}>
            <h3><button type="button" className="md-head" aria-expanded={o} onClick={() => toggle(x.id)}>
              {x.photo ? <img className="md-thumb" src={asset(`${x.photo.file}-400.jpg`)} alt="" loading="lazy" decoding="async" /> : <span className="md-thumb md-noph" aria-hidden="true" />}
              <span className="md-txt"><strong>{x.title}</strong>{x.line && <span>{x.line}</span>}{x.meta && <span className="md-meta">{x.meta}</span>}</span>
              <b aria-hidden="true">›</b>
            </button></h3>
            <div className="md-body" hidden={!o}>
              {x.body}
              <p className="md-row">
                <button type="button" className="chip" onClick={() => toggle(x.id)}>Fechar</button>
                {nx && <button type="button" className="chip" onClick={() => { setOpen(nx.id); top(nx.id) }}>{next}: {nx.title} ›</button>}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Um ponto de «O que ver» numa tela só, para o roteiro em andamento: o mesmo conteúdo que a lista abre no toque. */
export function Ponto({ i, about = 'A história', ...data }: PontosData & { i: number; about?: string }) {
  const r = rowsOf(data)[i], photoOf = (id?: string | null) => (id ? data.photos?.find(p => p.id === id) : undefined)
  if (!r) return <p>Este ponto saiu da ficha.</p>
  return (
    <div className="md-um">
      {r.plain ? <h1 className="md-um-plain"><Rich text={r.name} /></h1> : <h1>{r.name}</h1>}
      {r.plain ? null : (r.p?.um ?? (!r.sight && r.rest)) ? <p className="md-line"><Rich text={r.p?.um ?? r.rest} /></p> : null}
      {r.p?.guia && <p className="md-star">★ {r.p.guia}</p>}
      {r.p?.meta && <p className="md-meta">{r.p.meta}</p>}
      {!!r.p?.avisos?.length && <p className="md-tags">{r.p.avisos.map(a => <i key={a}>{a}</i>)}</p>}
      {r.sight && <Corpo row={r} photoOf={photoOf} about={about} solo />}
    </div>
  )
}
