/** A data e a hora de Barcelona, à parte de today.ts para quem não precisa do motor do planejador. */

/** Data "AAAA-MM-DD" e minutos desde a meia-noite, em Barcelona */
export type Moment = { date: string; min: number }

/** A hora de Barcelona, seja qual for o fuso do aparelho. */
export const momentOf = (now: Date): Moment => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]))
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }
}
