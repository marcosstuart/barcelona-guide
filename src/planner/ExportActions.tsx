/** Botões de exportar do cabeçalho da viagem: e-mail, texto, calendário e Google Maps. */
import { useState } from 'react'
import { KmlHelp, siteUrl } from '../components/GoogleMaps'
import { Icon } from '../components/ui'
import { downloadKml, hasStops } from '../gmaps'
import { downloadIcs, mailDraft, mapDays, tripText } from './export'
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

const OPENING = 'Abrindo o seu app de e-mail… Se nada abrir, use “Copiar texto”.'

export default function ExportActions({ trip, plan, readOnly, say }: { trip: Trip; plan: Plan; readOnly: boolean; /** Mostra o resultado no aviso da página */ say: (text: string) => void }) {
  const [manual, setManual] = useState('')
  const email = async () => {
    try {
      const url = shareUrl(trip)
      // Nos celulares os apps de e-mail aceitam o corpo inteiro; no computador alguns programas cortam links longos
      const whole = (maps: boolean) => `mailto:?subject=${encodeURIComponent(trip.name)}&body=${encodeURIComponent(tripText(trip, plan, url, maps).replace(/\n/g, '\r\n'))}`
      const full = whole(true).length < 15000 ? whole(true) : whole(false)
      if (window.matchMedia?.('(pointer: coarse)').matches && full.length < 15000) { window.location.href = full; say(OPENING); return }
      const draft = mailDraft(trip, plan, url)
      let note = OPENING
      if (draft.level !== 'completa') {
        note += ' Para caber no e-mail, a programação vai resumida.'
        note += await copyText(tripText(trip, plan, url)) ? ' A versão completa foi copiada: cole no corpo se quiser.' : ' Para a versão completa, use “Copiar texto”.'
      }
      window.location.href = draft.href
      say(note)
    } catch (e) {
      console.warn(e)
      say('Não foi possível preparar o e-mail.')
    }
  }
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
      const url = shareUrl(trip)
      downloadIcs(readOnly ? { ...trip, id: hash(url) } : trip, plan, url)
      say('Abra o arquivo para adicionar ao calendário. Se mudar a viagem, exporte de novo.')
    } catch (e) {
      console.warn(e)
      say('Não foi possível criar o arquivo de calendário.')
    }
  }
  const days = mapDays(trip, plan)
  const maps = () => {
    try {
      downloadKml(trip.name, days, siteUrl())
      say('Arquivo KML baixado. Se mudar a viagem, baixe de novo.')
    } catch (e) {
      console.warn(e)
      say('Não foi possível criar o arquivo para o Google Maps.')
    }
  }
  return (
    <>
      <button type="button" className="btn btn-quiet" onClick={email}><Icon name="mail" />Enviar por e-mail</button>
      <button type="button" className="btn btn-quiet" onClick={copy}>Copiar texto</button>
      <button type="button" className="btn btn-quiet" onClick={calendar}><Icon name="calendar" />Adicionar ao calendário</button>
      {hasStops(days) && <button type="button" className="btn btn-quiet" aria-describedby="mv-kml" onClick={maps}><Icon name="down" />Baixar para o Google Maps (KML)</button>}
      {manual && <label className="mv-field mv-linkbox mv-manual"><span>Programação em texto</span><textarea readOnly rows={8} value={manual} onFocus={e => e.target.select()} /></label>}
    </>
  )
}
