/** “Enviar ou baixar”, no cabeçalho da viagem: link, e-mail com anexos, PDF, calendário, Google Maps e texto. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { KmlHelp, siteUrl } from '../components/GoogleMaps'
import { Notice } from '../components/Notice'
import { Icon } from '../components/ui'
import { hasStops, kmlFile, saveBlob } from '../gmaps'
import { icsFile, mailBody, mailDraft, mapDays, tripText } from './export'
import { tripPdf } from './pdf'
import { shareUrl } from './store'
import type { Plan, Trip } from './types'

/* Viagem só de leitura ganha um identificador novo a cada visita; este sai do link e mantém os eventos estáveis. */
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36) }

/** Copia pela área de transferência ou, onde ela não existe, pelo comando antigo do navegador. */
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true } catch { /* tenta do outro modo */ }
  const box = document.createElement('textarea'), focused = document.activeElement as HTMLElement | null
  box.value = text
  box.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  box.setAttribute('readonly', '')
  document.body.append(box)
  box.select()
  try { return document.execCommand('copy') } catch { return false } finally { box.remove(); focused?.focus() }
}

type Pack = { url: string; pdf: File; kml?: File; ics?: File }
type Job = { trip: Trip; files: Promise<Pack>; /** Preenchido quando os arquivos estão prontos */ done?: Pack }

/* O iPadOS se apresenta como Mac, mas tem tela de toque. */
const isIos = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
const canSend = (files: File[]) => { try { return !!navigator.canShare?.({ files }) } catch { return false } }
const wait = (ms: number) => new Promise(done => setTimeout(done, ms))

/** Dentro de outros apps, o iPhone não deixa baixar nem enviar; e a viagem salva aqui não existe no Safari, por isso é preciso levar o link. */
const INSIDE_APP = { title: 'Abra no Safari.', bad: true as const, text: 'Este navegador não deixa salvar nem enviar arquivos. Copie o link da viagem em “Compartilhar o link”, abra-o no Safari e tente de novo por lá.' }
const FAILED = { title: 'Não foi possível criar os arquivos.', bad: true as const, text: 'Confira a internet e tente de novo.' }

export default function ExportActions({ trip, plan, readOnly, say, share, quiet, children }: {
  trip: Trip; plan: Plan; readOnly: boolean; /** Mostra o resultado no aviso da página */ say: (text: string) => void; share: () => void; /** Botão secundário: na edição, o principal é "Concluir" */ quiet?: boolean
  /** Os outros botões da fileira */
  children?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)
  const running = useRef(false), noteBox = useRef<HTMLDivElement>(null)
  /** Instrução que precisa ficar à vista, com o link do e-mail quando houver */
  const [note, setNote] = useState<{ title: string; text: string; bad?: true; mail?: string } | null>(null)
  const toggle = useRef<HTMLButtonElement>(null), job = useRef<Job>(undefined)
  const days = mapDays(trip, plan), hasMap = hasStops(days)

  const make = async (): Promise<Pack> => {
    const url = shareUrl(trip), ics = calendarFile(url)
    return { url, pdf: await tripPdf(trip, plan, url), kml: hasMap ? kmlFile(trip.name, days, siteUrl()) : undefined, ics: (await ics.text()).includes('BEGIN:VEVENT') ? ics : undefined }
  }
  const calendarFile = (url: string) => icsFile(readOnly ? { ...trip, id: hash(url) } : trip, plan, url)
  const prepare = (): Job => {
    if (job.current?.trip === trip) return job.current
    const mine: Job = { trip, files: make() }
    job.current = mine
    mine.files.then(files => { mine.done = files }, e => { console.warn(e); if (job.current === mine) job.current = undefined })
    return mine
  }
  // O iPhone só abre a folha de compartilhamento logo após o toque: os arquivos têm de estar prontos antes dele.
  useEffect(() => {
    setNote(null)
    setManual('')
    if (!open) return
    const timer = setTimeout(prepare, 200)
    return () => clearTimeout(timer)
  }, [open, trip])

  useEffect(() => { if (note || busy) noteBox.current?.scrollIntoView({ block: 'nearest' }) }, [note, busy])

  /** 'depois': os arquivos ficaram prontos tarde demais para este toque; 'nao': o navegador recusa. */
  const send = async (data: ShareData, ready: boolean): Promise<'ok' | 'depois' | 'nao'> => {
    try { await navigator.share(data); return 'ok' } catch (e) {
      const name = (e as Error).name
      if (name === 'AbortError') return 'ok'
      console.warn(e)
      return name === 'NotAllowedError' && !ready ? 'depois' : 'nao'
    }
  }
  const run = async (task: (files: Pack, ready: boolean) => Promise<void>) => {
    if (running.current) return
    running.current = true
    setNote(null)
    const mine = prepare(), ready = !!mine.done
    setBusy(!ready)
    try {
      const files = mine.done ?? await mine.files
      setBusy(false)
      await task(files, ready)
    } catch (e) { console.warn(e); setNote(FAILED) } finally { running.current = false; setBusy(false) }
  }

  const email = () => run(async ({ url, pdf, kml, ics }, ready) => {
    const files = [pdf, kml, ics].filter(f => !!f), attached = { kml: !!kml, ics: !!ics }
    if (canSend(files)) {
      const sent = await send({ title: trip.name, text: mailBody(trip, plan, url, attached), files }, ready)
      if (sent === 'ok') return
      if (sent === 'depois') return setNote({ title: 'Os arquivos estão prontos.', text: 'Toque de novo em “Enviar por e-mail”.' })
    }
    if (isIos()) return setNote(INSIDE_APP)
    const draft = mailDraft(trip, plan, url, attached)
    // um de cada vez: downloads seguidos demais se cancelam em alguns navegadores
    for (const f of files) { saveBlob(f); await wait(400) }
    setNote({ title: 'Falta anexar os arquivos.', text: `${files.length === 1 ? 'O arquivo foi baixado' : `Os ${files.length} arquivos foram baixados`} (${files.map(f => f.name).join(', ')}). Este navegador não os põe no e-mail sozinho: anexe-os à mensagem antes de enviar.${draft.level === 'tudo' || draft.level === 'horas' ? '' : ' O texto do e-mail vai resumido; a programação completa está no PDF.'}`, mail: draft.href })
    window.location.href = draft.href
  })
  const savePdf = () => run(async ({ pdf }, ready) => {
    if (isIos()) {
      const sent = canSend([pdf]) ? await send({ files: [pdf] }, ready) : 'nao'
      if (sent !== 'ok') setNote(sent === 'depois' ? { title: 'O PDF está pronto.', text: 'Toque de novo em “Baixar PDF”.' } : INSIDE_APP)
      return
    }
    saveBlob(pdf)
    say('PDF baixado. Se mudar a viagem, baixe de novo.')
  })
  const copy = async () => {
    try {
      const text = tripText(trip, plan, shareUrl(trip))
      if (await copyText(text)) { setManual(''); say('Programação completa copiada. Cole num e-mail, mensagem ou nota.') }
      else { setManual(text); say('O navegador não deixou copiar. Selecione o texto na caixa e copie.') }
    } catch (e) {
      console.warn(e)
      say('Não foi possível preparar o texto.')
    }
  }
  const calendar = () => {
    try {
      saveBlob(calendarFile(shareUrl(trip)))
      say('Abra o arquivo para adicionar ao calendário. Se mudar a viagem, exporte de novo.')
    } catch (e) {
      console.warn(e)
      say('Não foi possível criar o arquivo de calendário.')
    }
  }
  const maps = () => {
    try {
      saveBlob(kmlFile(trip.name, days, siteUrl()))
      say('Arquivo KML baixado. Se mudar a viagem, baixe de novo.')
    } catch (e) {
      console.warn(e)
      say('Não foi possível criar o arquivo para o Google Maps.')
    }
  }
  const option = (icon: Parameters<typeof Icon>[0]['name'], label: string, help: string, act: () => void, extra: { className?: string; 'aria-describedby'?: string } = {}) => (
    <li className={extra.className}>
      <button type="button" onClick={act} aria-describedby={extra['aria-describedby']}><Icon name={icon} /><span><strong>{label}</strong> <small>{help}</small></span></button>
    </li>
  )
  return (
    <>
      <div className="mv-actions">
        <button ref={toggle} type="button" className={quiet ? 'btn btn-quiet' : 'btn'} aria-expanded={open} aria-controls="mv-send" onClick={() => setOpen(!open)}><Icon name="share" />Enviar ou baixar</button>
        {children}
      </div>
      <div id="mv-send" className="mv-send" role="group" aria-label="Enviar ou baixar a viagem" hidden={!open}
        onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }}>
        <ul>
          {option('share', 'Compartilhar o link', 'Quem abrir vê a viagem e pode salvar uma cópia', share)}
          {option('mail', 'Enviar por e-mail', hasMap ? 'Com o PDF, o mapa e o calendário' : 'Com o PDF da viagem', email)}
          {option('download', 'Baixar PDF', 'A programação completa, para ler ou imprimir', savePdf)}
          {option('calendar', 'Adicionar ao calendário', 'Um evento por parada (arquivo ICS)', calendar)}
          {option('copy', 'Copiar texto', 'Para colar numa mensagem ou nota', copy)}
          {option('print', 'Imprimir', 'Direto na impressora', () => window.print(), { className: 'mv-send-print' })}
          {hasMap && option('map', 'Arquivo para o computador', 'Todas as paradas no Google My Maps (KML). No celular, use “Abrir este dia no Google Maps”, no alto de cada dia', maps, { 'aria-describedby': 'mv-kml' })}
        </ul>
        <div role="status" ref={noteBox}>
          {busy && <p className="mv-sub">Preparando os arquivos…</p>}
          {note && <Notice kind={note.bad ? 'atencao' : 'dica'} title={note.title}>{note.text}{note.mail && <> Se o e-mail não abriu, <a href={note.mail}>abra-o por aqui</a>.</>}</Notice>}
        </div>
        {manual && <label className="mv-field mv-linkbox mv-manual"><span>Programação em texto</span><textarea readOnly rows={8} value={manual} onFocus={e => e.target.select()} /></label>}
        {hasMap && <details className="mv-more mv-kml-how"><summary>Como usar o arquivo para o computador</summary><KmlHelp id="mv-kml" /></details>}
      </div>
    </>
  )
}
