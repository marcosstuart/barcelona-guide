import type { ReactNode } from 'react'

export type NoticeKind = 'dica' | 'atencao' | 'confirmar'
const names: Record<NoticeKind, string> = { dica: 'Dica', atencao: 'Atenção', confirmar: 'Por confirmar' }

/** Aviso único do guia. `title` troca a palavra inicial quando o aviso tem um assunto próprio. */
export const Notice = ({ kind = 'dica', title, children }: { kind?: NoticeKind; title?: string; children: ReactNode }) => {
  const t = title ?? names[kind]
  return <div className={`notice notice-${kind}`}><strong>{t}{/[.?!:]$/.test(t) ? '' : ':'}</strong> {children}</div>
}
