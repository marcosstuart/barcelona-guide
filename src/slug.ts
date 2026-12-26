/** Âncora a partir de um nome: minúsculas, sem acentos, e hífen no lugar do resto. */
export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
/** Âncora de um item de "O que ver ou fazer". */
export const seeId = (name: string) => `ver-${slug(name)}`

const generic = new Set('com das del dels dos les los museu museus placa placas praca pracas carrer rua ruas torre torres portal portais praia praias platja igreja castelo casa casas parc parque centro historico antigo antiga velha estacao cima baixo mirante mirantes sant santa'.split(' '))
/** Palavras que distinguem um nome; as genéricas ("praça", "torre") só contam quando não há outras. */
export const nameWords = (s: string) => { const all = slug(s).split('-').filter(w => w.length > 2), own = all.filter(w => !generic.has(w)); return own.length ? own : all }
/** O ponto do percurso e o item da ficha têm o mesmo nome, ou partes dele ("Jardim…" e "Jardins"). */
export const sameSight = (point: string, item: string) => { const b = nameWords(item); return nameWords(point).some(w => b.some(x => x === w || (w.length > 4 && x.length > 4 && x.slice(0, 5) === w.slice(0, 5)))) }
