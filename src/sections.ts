import type { IconName } from './components/Icon'

export type Tab = { to: string; label: string }
export type Section = { to: string; label: string; icon: IconName; /** as páginas de dentro, que também acendem o botão */ has: RegExp; /** abas da seção, sempre na mesma ordem */ tabs?: Tab[] }

/** As seis seções da barra: embaixo no celular, no topo em telas largas. Sempre nesta ordem. */
export const sections: Section[] = [
  { to: '/lugares', label: 'Barcelona', icon: 'grid', has: /^\/(lugares|lugar|mapa)(\/|$)/ },
  { to: '/catalunha', label: 'Catalunha', icon: 'peaks', has: /^\/(catalunha|fora)(\/|$)/ },
  { to: '/passeios', label: 'Passeios', icon: 'sun', has: /^\/(passeios|roteiros|tres-dias)(\/|$)/, tabs: [{ to: '/passeios', label: 'De um dia' }, { to: '/roteiros', label: 'Roteiros' }] },
  { to: '/museus', label: 'Cultura', icon: 'museum', has: /^\/(museus|festas|tradicoes|comida|comer)(\/|$)/, tabs: [{ to: '/museus', label: 'Museus' }, { to: '/festas', label: 'Festas' }, { to: '/comida', label: 'Comida local' }] },
  { to: '/onde-comer', label: 'Onde comer', icon: 'cup', has: /^\/onde-comer$/ },
  { to: '/hoje', label: 'Agenda', icon: 'dates', has: /^\/(hoje|agenda|perto|catalunha\/calendario)$/, tabs: [{ to: '/hoje', label: 'Hoje' }, { to: '/agenda', label: 'Agenda da cidade' }, { to: '/perto', label: 'Perto' }, { to: '/catalunha/calendario', label: 'Festas do ano' }] },
]
/** Minha viagem fica no alto, ao lado da busca. */
export const mine: Section = {
  to: '/minha-viagem', label: 'Minha viagem', icon: 'trip', has: /^\/(minha-viagem|andamento|favoritos|ja-vi)(\/|$)/,
  tabs: [{ to: '/andamento', label: 'Em andamento' }, { to: '/minha-viagem', label: 'Meus roteiros' }, { to: '/favoritos', label: 'Favoritos' }, { to: '/ja-vi', label: 'Já vi' }],
}
const agenda = sections[5]
/** A seção de um endereço. A Agenda vem antes: o calendário de festas mora em /catalunha. */
export const sectionOf = (path: string): Section | undefined => [agenda, mine, ...sections].find(s => s.has.test(path))
/** As abas a mostrar num endereço: só nas páginas que são, elas mesmas, uma aba. */
export const tabsOf = (path: string): Tab[] | undefined => [...sections, mine].find(s => s.tabs?.some(t => t.to === path))?.tabs
