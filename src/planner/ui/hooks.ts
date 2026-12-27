/** O que o modo de uso e o de edição da viagem têm em comum. */
import { useEffect, useState } from 'react'
import { copyText } from '../ExportActions'
import { shareUrl } from '../store'
import type { Trip } from '../types'

export const safe = <T,>(fn: () => T, fallback: T) => { try { return fn() } catch (e) { console.warn(e); return fallback } }
/** O último dia aberto de cada viagem, nesta aba */
export const sessionKey = (id: string) => `mv-dia-${id}`

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on) }
  }, [])
  return online
}

export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  return now
}

/** Compartilhar o link: pela folha do aparelho, copiando ou, em último caso, mostrando-o para copiar à mão (`link`). */
export function useShare(trip: () => Trip, say: (text: string) => void, fail: (text: string) => void) {
  const [link, setLink] = useState('')
  const share = async () => {
    setLink('')
    let url = ''
    try {
      const t = trip()
      url = shareUrl(t)
      if (navigator.share) {
        try { await navigator.share({ title: t.name, url }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
      }
      if (!await copyText(url)) throw new Error('sem cópia')
      say('Link copiado. Leva a viagem toda, menos o que você marcou como feito ou pulado. Quem abrir pode salvar uma cópia.')
    } catch {
      if (url) { setLink(url); say('Copie o link abaixo.') } else fail('Não foi possível criar o link.')
    }
  }
  return { link, share }
}
