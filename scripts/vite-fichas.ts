/**
 * Junta, por ficha, os detalhes de "O que ver" (src/data/sights/<ficha>.json), o percurso a pé (walks.json), as trilhas e só as fotos que usam.
 * Cada ficha vira um arquivo próprio, carregado quando se abre a página: `virtual:fichas` dá as funções de carga
 * O mesmo com `virtual:historias`, para os textos de stories.json. `virtual:trilhas` traz todas as trilhas, para os passeios e roteiros.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import type { Photo, SightFile, Story, Trail, WalkFile } from '../src/data/types'

const data = join(import.meta.dirname, '../src/data')
const dir = join(data, 'sights'), moldeDir = join(data, 'molde'), photoFile = join(data, 'photos-sights.json'), trailFile = join(data, 'trails.json'), storyFile = join(data, 'stories.json'), walkFile = join(data, 'walks.json')
const json = <T>(file: string) => JSON.parse(readFileSync(file, 'utf8')) as T
const pick = (ids: (string | null | undefined)[]) => { const want = new Set(ids); return json<Photo[]>(photoFile).filter(p => want.has(p.id)) }
const code = (value: unknown) => `export default JSON.parse(${JSON.stringify(JSON.stringify(value))})`
const PRE = '\0virtual:'

export function fichas(): Plugin {
  return {
    name: 'fichas',
    resolveId: id => (id === 'virtual:fichas' || id === 'virtual:pontos' || id === 'virtual:trilhas' || id === 'virtual:historias' || id.startsWith('virtual:historia/') || id.startsWith('virtual:ficha/') ? `\0${id}` : undefined),
    load(id) {
      if (!id.startsWith(PRE)) return
      const name = id.slice(PRE.length)
      if (name === 'historias') return `export default {${Object.keys(json<Record<string, Story>>(storyFile)).map(k => `${JSON.stringify(k)}: () => import(${JSON.stringify(`virtual:historia/${k.replace(':', '-')}`)})`).join(',')}}`
      if (name.startsWith('historia/')) return code(json<Record<string, Story>>(storyFile)[name.slice(9).replace('-', ':')])
      const trails = json<Trail[]>(trailFile)
      if (name === 'fichas') {
        const places = new Set([...readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)), ...readdirSync(moldeDir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)), ...trails.map(t => t.place)])
        return `export default {${[...places].sort().map(p => `${JSON.stringify(p)}: () => import(${JSON.stringify(`virtual:ficha/${p}`)})`).join(',')}}`
      }
      // Quantos pontos de «O que ver» cada ficha tem além da lista do lugar: o roteiro em andamento conta as telas sem pedir a ficha.
      if (name === 'pontos') return code(Object.fromEntries(readdirSync(dir).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), json<SightFile>(join(dir, f)).extras?.length ?? 0]).filter(([, n]) => n)))
      if (name === 'trilhas') return code({ trails, photos: pick(trails.map(t => t.photo)) })
      if (name.startsWith('ficha/')) {
        const place = name.slice(6), file = join(dir, `${place}.json`), moldeFile = join(moldeDir, `${place}.json`)
        const data = existsSync(file) ? json<SightFile>(file) : undefined, sights = data?.items ?? [], extras = data?.extras ?? [], here = trails.filter(t => t.place === place)
        return code({ sights, extras, molde: existsSync(moldeFile) ? json(moldeFile) : undefined, walk: json<WalkFile>(walkFile).fichas[place], trails: here, photos: pick([...extras.map(e => e.photo), ...sights.flatMap(s => [s.photo, ...(s.highlights ?? []).map(h => h.photo)]), ...here.map(t => t.photo)]) })
      }
    },
    configureServer(server) {
      const refresh = (file: string) => {
        if (file !== photoFile && file !== trailFile && file !== storyFile && file !== walkFile && !file.startsWith(dir) && !file.startsWith(moldeDir)) return
        for (const m of server.moduleGraph.idToModuleMap.values()) if (m.id?.startsWith(PRE)) server.moduleGraph.invalidateModule(m)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.add([dir, moldeDir, photoFile, trailFile, storyFile, walkFile])
      for (const e of ['change', 'add', 'unlink'] as const) server.watcher.on(e, refresh)
    },
  }
}
