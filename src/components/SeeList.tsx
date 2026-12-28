import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Credit, Icon, Rich } from './ui'
import type { Photo, Sight } from '../data/types'
import { asset } from '../lib'
import { seeId } from '../slug'

/** Nome em destaque: o de "Nome: frase", o do detalhe, ou o próprio item quando é curto. */
const Line = ({ text, name }: { text: string; name?: string }) => {
  const k = text.indexOf(': ')
  if (k > 0 && k < 80) return <><strong>{text.slice(0, k)}</strong><Rich text={text.slice(k + 2, k + 3).toUpperCase() + text.slice(k + 3)} /></>
  const bare = text.replace(/\.$/, '')
  if (name && name !== bare) return <><strong>{name}</strong><Rich text={text} /></>
  return bare.length <= 90 ? <strong><Rich text={bare} /></strong> : <Rich text={text} />
}
const NoPhoto = () => <span className="sight-thumb sight-nophoto" aria-hidden="true"><Icon name="pin" /></span>
const dot = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`)

const Thumb = ({ photo }: { photo: Photo }) => (
  <img className="sight-thumb" src={asset(`${photo.file}-400.jpg`)} width={400} height={Math.round(photo.height * 400 / photo.width)} alt="" loading="lazy" decoding="async" />
)
export const Figure = ({ photo, sizes }: { photo: Photo; sizes: string }) => (
  <figure>
    <img className="sight-photo" src={asset(`${photo.file}.jpg`)} srcSet={photo.width > 400 ? `${asset(`${photo.file}-400.jpg`)} 400w, ${asset(`${photo.file}.jpg`)} ${photo.width}w` : undefined} sizes={sizes}
      width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
    <figcaption>{dot(photo.caption)} <Credit photo={photo} /></figcaption>
  </figure>
)
export const Sources = ({ list }: { list: { name: string; url: string }[] }) => list.length > 0 && (
  <p className="sight-sources">{list.length > 1 ? 'Fontes' : 'Fonte'}: {list.map((s, n) => <span key={n}>{n > 0 && '; '}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}</p>
)

/** Item recolhido, que abre no clique, no toque ou no teclado: atrações e trilhas. */
export const Fold = ({ id, photo, line, more = 'Ver detalhes', children }: { id?: string; photo?: Photo; line: ReactNode; more?: string; children: ReactNode }) => (
  <li className="sight" id={id}>
    <details>
      <summary>
        {photo ? <Thumb photo={photo} /> : <NoPhoto />}
        <span>{line}<span className="sight-more"><span className="when-closed">{more}</span><span className="when-open">Fechar</span></span></span>
      </summary>
      <div className="sight-body">{children}</div>
    </details>
  </li>
)

const items = ':scope > li > details'
/** Abre ou recolhe todos os itens de uma lista. */
export function OpenAll({ list }: { list: RefObject<HTMLElement | null> }) {
  const [all, setAll] = useState(false)
  // O botão acompanha o que está aberto, também quando a página volta como estava.
  useEffect(() => {
    const el = list.current
    const check = () => setAll(!el!.querySelector(`${items}:not([open])`))
    el?.addEventListener('toggle', check, true)
    return () => el?.removeEventListener('toggle', check, true)
  }, [list])
  const toggle = () => list.current?.querySelectorAll<HTMLDetailsElement>(items).forEach(d => { d.open = !all })
  return <p className="fold-all"><button type="button" onClick={toggle}>{all ? 'Recolher todos' : 'Abrir todos'}</button></p>
}

/** Lista de itens recolhidos; a partir de quatro, com um botão para abrir ou recolher todos. */
export function FoldList({ count, children }: { count: number; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null)
  return (
    <>
      {count > 3 && <OpenAll list={list} />}
      <ul className="see-list" ref={list}>{children}</ul>
    </>
  )
}

/** Num texto comprido, a primeira frase vem em destaque, como resumo; o resto segue abaixo, inteiro. */
function Text({ list }: { list: string[] }) {
  const [first = '', ...rest] = list
  // Fim de frase: ponto seguido de maiúscula, longe de abreviações e de iniciais.
  const cut = [...first.matchAll(/(?<=[\p{Ll}\d)»"”]{2})[.!?]["”»]?\s+(?=[\p{Lu}"“«])/gu)].map(m => m.index + m[0].trimEnd().length).find(i => i >= 40)
  if (list.join(' ').length < 320 || (!cut && !rest.length)) return <>{list.map(p => <p key={p}>{p}</p>)}</>
  const head = cut ? first.slice(0, cut) : first, tail = cut ? first.slice(cut).trim() : ''
  return <><p className="sight-key">{head}</p>{tail && <p>{tail}</p>}{rest.map(p => <p key={p}>{p}</p>)}</>
}

function SightItem({ line, sight, photoOf, level, num }: { line: string; sight: Sight; photoOf: (id?: string | null) => Photo | undefined; level: 3 | 4; num: number }) {
  const photo = photoOf(sight.photo), n = sight.highlights?.length ?? 0
  const H = `h${level}` as 'h3' | 'h4', Sub = `h${level + 1}` as 'h4' | 'h5'
  // O nome vira título; a frase que o acompanha na lista segue logo abaixo, inteira.
  const k = line.indexOf(': '), named = k > 0 && k < 80, bare = line.replace(/\.$/, '')
  const head = named ? line.slice(0, k) : sight.name
  const rest = named ? line.slice(k + 2, k + 3).toUpperCase() + line.slice(k + 3) : bare === sight.name ? '' : line
  return (
    <li className="sight sight-open" id={seeId(sight.name)}>
      <div className="sight-fig"><b aria-hidden="true">{num}</b>{photo && <Figure photo={photo} sizes="(min-width: 900px) 56rem, 100vw" />}</div>
      <H className="sight-name">{head}</H>
      {rest && <p className="sight-line"><Rich text={rest} /></p>}
      <div className="sight-body">
      <Text list={sight.text} />
      {!!sight.look?.length && <><p className="label">Repare em</p><ul className="sight-look">{sight.look.map(t => <li key={t}>{t}</li>)}</ul></>}
      {n > 0 && <details className="fold sight-extra"><summary>{n === 1 ? 'Ver 1 imperdível' : `Ver ${n} imperdíveis`}</summary><ul className="sight-highlights">{sight.highlights!.map(h => {
        const hp = photoOf(h.photo)
        return (
          <li key={h.name} className={hp ? 'has-photo' : undefined}>
            {hp && <Figure photo={hp} sizes="(min-width: 600px) 260px, 100vw" />}
            <div><Sub>{h.name}</Sub>{h.text.map(p => <p key={p}>{p}</p>)}</div>
          </li>
        )
      })}</ul></details>}
      <Sources list={sight.sources} />
      </div>
    </li>
  )
}

/** `items` pode ser só um grupo da lista da ficha; `from` diz em que posição da lista inteira ele começa. */
export function SeeList({ items, from = 0, sights = [], photos = [], level = 3 }: { items: string[]; from?: number; sights?: Sight[]; photos?: Photo[]; /** nível dos títulos dentro de cada item */ level?: 3 | 4 }) {
  const photoOf = (id?: string | null) => (id ? photos.find(p => p.id === id) : undefined)
  const rows = items.map((s, i) => ({ s, sight: sights.find(x => x.see === from + i) }))
  return (
    <ul className="see-list see-open">
      {rows.map(({ s, sight }, i) => (sight
        ? <SightItem key={s} line={s} sight={sight} photoOf={photoOf} level={level} num={from + i + 1} />
        : <li key={s} className="sight sight-plain"><span><Line text={s} /></span></li>))}
    </ul>
  )
}
