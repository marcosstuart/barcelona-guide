/// <reference types="vite/client" />
declare module '@fontsource-variable/*'

/** Geradas por scripts/vite-fichas.ts */
declare module 'virtual:fichas' {
  type Data = import('./data/ficha').FichaData
  const load: Record<string, (() => Promise<{ default: Data }>) | undefined>
  export default load
}
declare module 'virtual:historias' {
  const load: Record<string, (() => Promise<{ default: import('./data/types').Story }>) | undefined>
  export default load
}
declare module 'virtual:trilhas' {
  const data: { trails: import('./data/types').Trail[]; photos: import('./data/types').Photo[] }
  export default data
}
declare module 'virtual:pontos' {
  const data: Record<string, number>
  export default data
}
