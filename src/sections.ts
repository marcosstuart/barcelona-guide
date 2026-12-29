import type { IconName } from './components/Icon'

export type Tab = { to: string; label: string }
export type Section = { to: string; label: string; icon: IconName; /** as páginas de dentro, que também acendem o botão */ has: RegExp; /** abas da seção, sempre na mesma ordem */ tabs?: Tab[] }

/** As seis seções da barra: embaixo no celular, no topo em telas largas. Sempre nesta ordem. */
export const sections: Section[] = [
  { to: '/lugares', label: 'Barcelona', icon: 'city', has: /^\/(lugares|lugar|mapa)(\/|$)/ },
  { to: '/catalunha', label: 'Catalunha', icon: 'hills', has: /^\/(catalunha|fora)(\/|$)/ },
  { to: '/passeios', label: 'Passeios', icon: 'rays', has: /^\/(passeios|roteiros|tres-dias)(\/|$)/, tabs: [{ to: '/passeios', label: 'De um dia' }, { to: '/roteiros', label: 'Roteiros' }] },
  { to: '/museus', label: 'Cultura', icon: 'temple', has: /^\/(museus|festas|tradicoes|comida|comer)(\/|$)/, tabs: [{ to: '/museus', label: 'Museus' }, { to: '/festas', label: 'Festas' }, { to: '/comida', label: 'Comida local' }] },
  { to: '/onde-comer', label: 'Onde comer', icon: 'fork', has: /^\/onde-comer$/ },
  { to: '/agenda', label: 'Agenda', icon: 'agenda', has: /^\/(hoje|agenda(\/[^/]+)?|perto|aberto-hoje|lugares-perto|catalunha\/calendario)$/, tabs: [{ to: '/agenda', label: 'Agenda' }, { to: '/aberto-hoje', label: 'Abertos hoje' }, { to: '/lugares-perto', label: 'Lugares perto' }, { to: '/catalunha/calendario', label: 'Festas do ano' }] },
]
/** Minha viagem fica no alto, ao lado da busca. */
export const mine: Section = {
  to: '/minha-viagem', label: 'Minha viagem', icon: 'bag', has: /^\/(minha-viagem|andamento|favoritos|ja-vi)(\/|$)/,
  tabs: [{ to: '/minha-viagem', label: 'Viagens' }, { to: '/favoritos', label: 'Favoritos' }, { to: '/ja-vi', label: 'Já vi' }],
}
const agenda = sections[5]
/** A seção de um endereço. A Agenda vem antes: o calendário de festas mora em /catalunha. */
export const sectionOf = (path: string): Section | undefined => [agenda, mine, ...sections].find(s => s.has.test(path))
/** /hoje e /perto são a Agenda já escolhida: a aba acesa é a dela. */
export const tabPath = (path: string) => (path === '/hoje' || path === '/perto' ? '/agenda' : path)
/** As abas a mostrar num endereço: só nas páginas que são, elas mesmas, uma aba. */
export const tabsOf = (path: string): Tab[] | undefined => [...sections, mine].find(s => s.tabs?.some(t => t.to === path))?.tabs
