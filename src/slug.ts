/** Âncora a partir de um nome: minúsculas, sem acentos, e hífen no lugar do resto. */
export const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
/** Âncora de um item de "O que ver ou fazer". */
export const seeId = (name: string) => `ver-${slug(name)}`
