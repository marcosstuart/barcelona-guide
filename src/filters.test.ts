/** Testes dos filtros (grátis, até 15 €, com crianças, duração, coberto) contra os dados do guia. Executar: node src/filters.test.ts */
import { durationBucket, filters, goodWithKids, isFree, isIndoor, keysOf, lasts, maxPrice, reason, upTo, type Answer, type FilterId } from './filters.ts'

let total = 0, failed = 0
const check = (name: string, cond: unknown, detail: unknown = '') => { total++; if (!cond) { failed++; console.log(`FALHOU ${name}`, detail) } }
const eq = (name: string, got: unknown, want: unknown) => check(name, got === want, `${got} em vez de ${want}`)
const yes = (test: (k: string) => Answer, keys: string[]) => keys.filter(k => test(k) === true).map(k => k.split('/').at(-1)).sort().join()

// ───── grátis ─────
for (const id of ['sagrada-familia', 'park-guell', 'casa-batllo', 'la-pedrera', 'palau-de-la-musica', 'sant-pau', 'camp-nou', 'tibidabo', 'placa-espanya-mnac', 'santa-maria-del-mar']) eq(`pago: ${id}`, isFree(id), false)
for (const id of ['passeig-de-gracia', 'barri-gotic', 'el-born', 'montjuic', 'gracia', 'barceloneta', 'bunkers-del-carmel', 'sitges', 'begur', 'sant-jordi', 'costa-brava']) eq(`grátis: ${id}`, isFree(id), true)
for (const id of ['figueres', 'girona', 'cadaques', 'tarragona', 'montserrat']) eq(`o principal é pago: ${id}`, isFree(id), false)
for (const id of ['la-merce', 'tradicoes']) eq(`"majoritariamente gratuito" não garante: ${id}`, isFree(id), null)
eq('museu grátis', isFree('museu/born'), true); eq('museu pago', isFree('museu/picasso'), false)
eq('passeio livre', isFree('passeio/rupit'), true); eq('passeio pago', isFree('passeio/figueres'), false); eq('passeio sem preço não é grátis', isFree('passeio/penedes'), false)

// ───── preço ─────
eq('preço: Santa Maria del Mar', maxPrice('santa-maria-del-mar'), 8); eq('preço: Girona, o principal', maxPrice('girona'), 7.5); eq('preço: mosteiros, o mais caro', maxPrice('mosteiros'), 10.5)
eq('sem preço', maxPrice('la-molina-masella'), null)
eq('até 15: MNAC', upTo('placa-espanya-mnac'), true); eq('até 15: Cadaqués, 15,50 €', upTo('cadaques'), false); eq('até 15: Figueres', upTo('figueres'), false)
eq('até 15: sem preço', upTo('la-molina-masella'), null); eq('até 15: já passa, mesmo faltando um preço', upTo('vallter-port-del-comte'), false)
eq('até 15: passeio soma o dia', upTo('passeio/cardona'), false); eq('teto', upTo('museu/picasso'), true); eq('acima do teto', upTo('museu/miro'), false)

// ───── crianças ─────
eq('crianças: lugares de Barcelona', yes(goodWithKids, keysOf('barcelona')), 'arc-de-triomf,barceloneta,camp-nou,gracia,parc-de-la-ciutadella,park-guell,tibidabo')
eq('crianças: passeios', yes(goodWithKids, keysOf('passeios')), 'besalu-garrotxa,cardona,colonia-guell,emporda,girona,la-molina,montserrat,portaventura,sitges,tarragona,tossa-de-mar,vall-de-nuria')
eq('crianças: Penedès não', goodWithKids('passeio/penedes'), false); eq('crianças: resposta com ressalva fica em aberto', goodWithKids('passeio/figueres'), null)
eq('crianças: o guia não diz', goodWithKids('sagrada-familia'), null); eq('crianças: museu', goodWithKids('museu/cosmocaixa'), true); eq('crianças: roteiro', goodWithKids('roteiro/com-criancas'), true)

// ───── duração ─────
for (const [id, want] of Object.entries({ 'arc-de-triomf': 'ate-1h', 'sagrada-familia': 'ate-2h', 'casa-batllo': 'ate-2h', 'palau-de-la-musica': 'ate-1h', 'passeig-de-sant-joan': 'ate-1h', 'barri-gotic': 'meio-dia', montjuic: 'meio-dia', 'bunkers-del-carmel': 'ate-2h', barceloneta: 'ate-2h', 'museu/xocolata': 'ate-1h', 'museu/tapies': 'ate-2h', 'museu/cosmocaixa': 'meio-dia', 'museu/born': 'ate-1h', 'passeio/colonia-guell': 'meio-dia', 'passeio/rupit': 'dia', sitges: 'meio-dia', girona: 'dia', 'costa-brava': 'mais-de-um-dia' })) eq(`duração: ${id}`, durationBucket(id), want)
eq('duração: festa não tem', durationBucket('la-merce'), null)
eq('até 2 h inclui até 1 h', lasts('arc-de-triomf', '2h'), true); eq('até 1 h não inclui 2 h', lasts('barceloneta', '1h'), false)

// ───── chuva ─────
eq('chuva: Barcelona', yes(isIndoor, keysOf('barcelona')), 'casa-batllo,la-pedrera,palau-de-la-musica,placa-espanya-mnac,sagrada-familia,sant-pau,santa-maria-del-mar')
eq('chuva: passeios', yes(isIndoor, keysOf('passeios')), 'cardona,colonia-guell,figueres,penedes,santes-creus')
eq('chuva: ao ar livre', isIndoor('barceloneta'), false); eq('chuva: Rupit não', isIndoor('passeio/rupit'), false); eq('chuva: Núria não', isIndoor('passeio/vall-de-nuria'), false); eq('chuva: o guia não diz', isIndoor('gracia'), false); eq('chuva: Girona fica em aberto', isIndoor('girona'), null)

// ───── tudo o que passa num filtro tem uma frase que o justifica; grátis cabe sempre em "até 15 €"; chave estranha não quebra ─────
const lists = ['barcelona', 'catalunha', 'museus', 'passeios'] as const
for (const list of lists) for (const key of keysOf(list)) {
  for (const id of Object.keys(filters) as FilterId[]) if (filters[id].test(key)) check(`motivo: ${id} ${key}`, reason(id, key).length > 5 && !/undefined|null/.test(reason(id, key)), reason(id, key))
  if (isFree(key)) check(`grátis é até 15: ${key}`, upTo(key) === true && maxPrice(key) === 0)
}
for (const t of [isFree, goodWithKids, durationBucket, isIndoor, maxPrice, upTo]) { eq('chave que não existe', t('nada'), null); eq('tipo que não existe', t('prato/paella'), null); eq('museu que não existe', t('museu/nada'), null); eq('passeio que não existe', t('passeio/nada'), null) }

console.log('Sim / não / o guia não diz:')
for (const list of lists) {
  const keys = keysOf(list), n = (f: (k: string) => Answer) => [true, false, null].map(v => keys.filter(k => f(k) === v).length).join('/')
  console.log(`  ${list} (${keys.length}): ${(Object.keys(filters) as FilterId[]).map(id => `${id} ${n(filters[id].test)}`).join(' · ')} · duração ${keys.filter(k => durationBucket(k)).length} sabem, ${keys.filter(k => !durationBucket(k)).length} não`)
}
console.log(`${total - failed}/${total} verificações passaram`)
process.exit(failed ? 1 : 0)
