/**
 * Minha viagem em PDF, gerado no próprio aparelho. O jspdf só é carregado quando alguém pede o arquivo.
 * `url` é o link compartilhável da viagem (shareUrl em store.ts).
 */
import { dayLinks, linkText, modeName } from '../gmaps.ts'
import { costText, placeOf } from './engine.ts'
import { ESTIMATE, STATES, dayModeLine, kidLine, actLine, adviceLine, clock, costLine, costLines, dur, fileName, important, legName, legTime, liveVisits, lunchLine, mapDay, optionLine, sleepLine, tripHead, visitTime } from './export.ts'
import type { Plan, PlanDay, Row, Trip } from './types'

/* Medidas em pontos, numa folha A4 */
const PAGE = { w: 595.28, h: 841.89 }, SIDE = 56, TOP = 58, BOTTOM = 72
const WIDTH = PAGE.w - 2 * SIDE, TIMES = 78, X = SIDE + TIMES
const INK = '#20242a', SOFT = '#5f5a52', CLAY = '#87301a', SEA = '#174a63', LINE = '#ddd0ba'

type Style = { size: number; font?: 'times'; bold?: true; color?: string }
const styles = {
  title: { size: 28, font: 'times' }, day: { size: 19, font: 'times' }, lead: { size: 11.5 }, label: { size: 9, bold: true, color: CLAY },
  name: { size: 11.5, bold: true }, body: { size: 10 }, soft: { size: 9.5, color: SOFT }, link: { size: 10, color: SEA }, alert: { size: 9.5, color: CLAY },
} satisfies Record<string, Style>

type Line = { text: string; x: number; h: number; style: Style; /** Hora, na coluna da esquerda */ time?: string; href?: string; /** Traço ao lado, nos avisos */ bar?: true }

/* As fontes padrão do PDF só têm os caracteres do WinAnsi. */
const EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'
const SWAP: Record<string, string> = { '→': '›', '←': '‹', '↔': '–', '−': '-', '‑': '-', '‐': '-', '≈': 'cerca de ', '′': '’', '″': '”', 'ŀ': 'l·', 'Ŀ': 'L·', '\u202f': '\u00a0', '\u2009': ' ' }
const fits = (c: string) => /[\n\u0020-\u007e\u00a0-\u00ff]/.test(c) || EXTRA.includes(c)
/** Troca o que a fonte não tem por um equivalente; o que não tem equivalente (emoji, por exemplo) sai. */
export const winAnsi = (text: string) =>
  [...text.normalize('NFC')].map(c => (c.length === 1 && fits(c) ? c : SWAP[c] ?? [...c.normalize('NFD')].filter(x => x.length === 1 && fits(x)).join(''))).join('')
/** Texto pronto para a folha: horas do guia e preço sem se separar do símbolo. O espaço inseparável só serve para quebrar as linhas: alguns leitores (o do iPhone e o do Mac) o desenham largo demais. */
const clean = (text: string) => winAnsi(clock(text)).replace(/(\d) €/g, '$1\u00a0€').replace(/ {2,}/g, ' ').trim()

export async function tripPdf(trip: Trip, plan: Plan, url: string): Promise<File> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true, putOnlyUsedFonts: true })
  const name = clean(trip.name) || 'Minha viagem', head = tripHead(trip)
  doc.setProperties({ title: name, subject: clean(head.dates) })
  doc.setLanguage('pt-BR')

  const use = ({ size, font, bold, color }: Style) => { doc.setFont(font ?? 'helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(color ?? INK) }
  const EURO = 0.6 // largura de qualquer letra em Courier
  /** Largura na fonte em uso. A tabela do jspdf arredonda para baixo; a pequena margem compensa. */
  const measure = (text: string) => {
    const plain = text.replace(/\u00a0/g, ' '), euros = plain.split('€').length - 1
    return (doc.getStringUnitWidth(plain.replaceAll('€', ''), { doKerning: false }) * 1.008 + euros * EURO) * doc.getFontSize()
  }
  const wrap = (text: string, width: number): string[] => {
    const out = ['']
    for (const word of text.split(/[ \n]/)) {
      const next = out.at(-1) ? `${out.at(-1)} ${word}` : word
      if (measure(next) <= width) { out[out.length - 1] = next; continue }
      if (out.at(-1)) out.push('')
      // palavra maior do que a linha: parte-se onde couber
      for (const c of word) measure(out.at(-1) + c) <= width ? out[out.length - 1] += c : out.push(c)
    }
    return out
  }
  /** O euro vai em Courier: nas outras fontes padrão, o iPhone e o Mac desenham um símbolo mais largo do que o espaço dele, por cima da letra seguinte. */
  const write = (text: string, x: number, base: number, style: Style) => {
    let at = x
    for (const part of text.split(/(€)/)) {
      if (part === '€') doc.setFont('courier', 'normal'); else use(style)
      if (part) doc.text(part, at, base)
      at += measure(part)
    }
  }
  const para = (text: string, style: Style, { x = SIDE, time, href, bar }: Partial<Pick<Line, 'x' | 'time' | 'href' | 'bar'>> = {}): Line[] => {
    use(style)
    const inner = bar ? x + 9 : x
    return wrap(clean(text), PAGE.w - SIDE - inner).map((t, i) => ({ text: t.replace(/\u00a0/g, ' '), x: inner, h: style.size * (style.font ? 1.15 : 1.42), style, href, bar, ...(i ? {} : { time }) }))
  }
  const gap = (h: number): Line => ({ text: '', x: SIDE, h, style: styles.body })
  const alerts = (list: string[], x = SIDE) => list.flatMap(w => [gap(3), ...para(`Atenção: ${w}`, styles.alert, { x, bar: true })])
  const height = (lines: Line[]) => lines.reduce((n, l) => n + l.h, 0)

  let y = TOP
  const room = () => PAGE.h - BOTTOM - y
  const newPage = () => { doc.addPage(); y = TOP }
  /** Um bloco nunca se parte entre folhas, a não ser que seja maior do que uma folha inteira. */
  const put = (lines: Line[], keep = height(lines)) => {
    if (keep > room() && y > TOP) newPage()
    for (const l of lines) {
      if (l.h > room()) newPage()
      const base = y + l.h * 0.76
      if (l.time) { use({ size: styles.body.size, bold: l.style.bold, color: l.style.color }); doc.text(l.time, SIDE, base) }
      if (l.bar) { doc.setFillColor(CLAY); doc.rect(l.x - 9, y, 1.6, l.h, 'F') }
      if (l.text) {
        use(l.style)
        write(l.text, l.x, base, l.style)
        if (l.href) {
          const w = measure(l.text)
          doc.setDrawColor(SEA); doc.setLineWidth(0.5); doc.line(l.x, base + 2, l.x + w, base + 2)
          doc.link(l.x, y, w, l.h, { url: l.href })
        }
      }
      y += l.h
    }
  }
  const rule = (color = LINE, x = SIDE) => { doc.setDrawColor(color); doc.setLineWidth(0.7); doc.line(x, y, PAGE.w - SIDE, y) }

  // ───── abertura ─────
  put([
    ...para(name, styles.title), gap(8),
    ...para(head.dates, styles.lead), ...para(head.summary, { ...styles.lead, color: SOFT }), gap(8),
    ...para(costLine(trip, plan), styles.body),
    ...alerts(important(plan.warns).map(w => w.text)),
  ])

  // ───── dias ─────
  const row = (d: PlanDay, r: Row): Line[] => {
    const time = clock(r.start), at = { x: X, time }
    if (r.type === 'leg') return [
      ...para(`${legName(r)}: ${r.from} → ${r.to}, ${legTime(r)}`, styles.soft, at),
      ...(r.how === 'transporte' ? para(r.text, styles.soft, { x: X }) : []), gap(3),
    ]
    if (r.type === 'lunch') return para(lunchLine(r.text, dur(r.min)), styles.body, at)
    if (r.type === 'act') return para(actLine(r.text, r.min), styles.body, at)
    // o "Tempo livre" sem mais nada é só o intervalo entre duas horas
    if (r.type === 'free') return r.text === 'Tempo livre' ? [] : para(`${r.text.replace(/\.$/, '')} (${dur(r.min)})`, styles.soft, at)
    if (r.status === 'pulado') return para(`${r.place.nome} (pulada)`, styles.soft, { x: X })
    return [
      ...para(r.place.nome, styles.name, { x: X, time: `${time}–${clock(r.end)}` }),
      ...para([r.state === 'desconhecido' ? visitTime(r).replace(/^./, c => c.toUpperCase()) : `Duração: ${visitTime(r)}`, r.fora && 'só por fora', r.fixed && 'hora marcada', r.status === 'feito' && 'feito'].filter(Boolean).join(' · '), styles.body, { x: X }),
      ...para(r.open.text, styles.body, { x: X }),
      ...(r.fora ? [] : para(`Ingresso: ${r.cost.text}`, styles.body, { x: X })),
      ...(kidLine(trip, r) ? para(kidLine(trip, r), styles.soft, { x: X }) : []),
      ...(optionLine(r) ? para(optionLine(r), styles.soft, { x: X }) : []),
      ...(r.booking && !r.fixed ? para(r.booking.startsWith('Reserva') ? r.booking : `Reserva: ${r.booking}`, styles.body, { x: X }) : []),
      ...alerts(important(d.warns.filter(w => w.stop === r.stop.k)).map(w => w.text), X),
    ]
  }
  for (const d of plan.days) {
    const route = mapDay(trip, d), links = dayLinks(route)
    const top = [
      ...para(`DIA ${d.i + 1}`, styles.label), ...para(d.label.replace(/^./, c => c.toUpperCase()), styles.day), gap(4),
      ...para(sleepLine(plan, d), styles.body),
      ...(dayModeLine(trip, d) ? para(dayModeLine(trip, d), styles.body) : []),
      ...(d.cost.eur || d.cost.unknown || d.cost.options ? para(`Ingressos do dia: ${costText(d.cost)}`, styles.body) : []),
      ...links.flatMap((l, i) => para(links.length > 1 ? `Google Maps, ${linkText(l, i, route).replace(/^./, c => c.toLowerCase())}` : `Rota do dia no Google Maps (${modeName[l.mode]})`, styles.link, { href: l.href })),
      ...(adviceLine(trip, d) ? [gap(3), ...para(adviceLine(trip, d), styles.body)] : []),
      ...alerts(important(d.warns.filter(w => !w.stop)).map(w => w.text)),
      ...(liveVisits(d).length ? [] : para('Sem paradas marcadas.', styles.body)),
      gap(10),
    ]
    // cada parada leva consigo o deslocamento que chega a ela
    const blocks: Line[][] = []
    let open = false
    for (const r of d.rows) {
      const lines = row(d, r)
      if (!lines.length) continue
      if (open) blocks.at(-1)!.push(...lines); else blocks.push(lines)
      open = r.type === 'leg'
    }
    if (y > TOP) y += 26
    // o cabeçalho do dia não fica sozinho no pé da folha
    const first = height(top) + 16 + (blocks[0] ? height(blocks[0]) : 0)
    if (first > room() && y > TOP) newPage()
    rule(CLAY)
    y += 12
    put(top)
    blocks.forEach((b, i) => {
      if (height(b) + 8 > room() && y > TOP) newPage()
      else if (i) { rule(); y += 8 }
      put(b)
      y += 8
    })
  }

  // ───── fim ─────
  const section = (title: string, items: string[][]) => {
    if (!items.length) return
    const [first, ...rest] = items.map(([strong, text]) => [...para(strong, { ...styles.body, bold: true }), ...para(text, styles.body), gap(5)])
    const header = [...para(title, styles.day), gap(6)]
    y += 26
    if (height(header) + height(first) + 12 > room()) newPage()
    rule(CLAY)
    y += 12
    put(header)
    for (const b of [first, ...rest]) put(b)
  }
  const cut = (s: string) => { const i = s.indexOf(': '); return [s.slice(0, i), s.slice(i + 2)] }
  section('Custo dos ingressos', costLines(plan).length ? [['Total', costLine(trip, plan)], ...costLines(plan).map(cut)] : [])
  section('Ficou de fora', trip.out.map(o => [placeOf(o.p).nome, o.why]))
  y += 18
  put([...para('Abrir a viagem no guia', { ...styles.link, bold: true }, { href: url }), gap(6), ...para(ESTIMATE, styles.soft), ...para(STATES, styles.soft)])

  const pages = doc.getNumberOfPages()
  use({ size: 8.5, color: SOFT })
  const [short, more] = wrap(name, WIDTH - 110)
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    use({ size: 8.5, color: SOFT })
    doc.text(more ? `${short}…` : short, SIDE, PAGE.h - 36)
    doc.text(`Página ${i} de ${pages}`, PAGE.w - SIDE, PAGE.h - 36, { align: 'right' })
  }
  return new File([doc.output('arraybuffer')], fileName(trip, 'pdf'), { type: 'application/pdf' })
}
