import { useEffect, useMemo, useState } from 'react'
import { momentOf, type Moment } from './moment'

/** A hora de Barcelona, de minuto em minuto e ao voltar para a página. */
export function useMoment(): Moment {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const again = () => setNow(new Date()), timer = setInterval(again, 30_000)
    document.addEventListener('visibilitychange', again)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', again) }
  }, [])
  const { date, min } = momentOf(now)
  return useMemo(() => ({ date, min }), [date, min])
}
