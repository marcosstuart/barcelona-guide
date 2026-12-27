/** Museus que já são um lugar do guia: não entram duas vezes na viagem. */
export const museumAlias: Record<string, string> = { mnac: 'placa-espanya-mnac', fcb: 'camp-nou' }
/** id no planejador do museu `id` da página Museus. Fica à parte para a página não carregar o planejador. */
export const museumPlaceId = (id: string) => museumAlias[id] ?? `museu-${id}`
