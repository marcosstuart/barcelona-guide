/** Testes da nota do guia. Executar: node src/ratings.test.ts */
import { readFileSync } from 'node:fs'
import { MIN_TEXT, guideRatings, withoutRating as unrated } from '../scripts/build-ratings.ts'
import { ratingFact, ratings } from './ratings.ts'
import { attractions } from './data/attractions.ts'
import { beyond } from './data/beyond.ts'

let n = 0, bad = 0
const ok = (cond: unknown, what: string, detail?: unknown) => { n++; if (!cond) { bad++; console.error(`✗ ${what}${detail === undefined ? '' : ': ' + JSON.stringify(detail)}`) } }
const file = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

// reprodutível: o arquivo publicado é exatamente o que o critério produz, duas vezes seguidas
const a = guideRatings(), b = guideRatings()
ok(JSON.stringify(a) === JSON.stringify(b), 'o cálculo dá sempre o mesmo resultado')
ok(JSON.stringify(a) === file('./data/ratings.json'), 'ratings.json é o que o critério produz hoje')
ok(JSON.stringify(ratings) === JSON.stringify(a), 'o site usa as notas calculadas')
// metodologia: de 3 a 5, em meios pontos, só um número por lugar
for (const [id, r] of Object.entries(a)) {
  ok(r.stars >= 3 && r.stars <= 5 && Number.isInteger(r.stars * 2), `nota de 3 a 5 em meios pontos: ${id}`, r)
  ok(JSON.stringify(Object.keys(r)) === '["stars"]', `só a nota, sem contagem de avaliações: ${id}`, r)
}
ok(file('../scripts/build-ratings.ts').includes('Critério fixo, sem fonte externa'), 'a metodologia está escrita junto do cálculo')
ok(!/fetch\(|https?:\/\//.test(file('../scripts/build-ratings.ts')), 'o cálculo não consulta nenhuma fonte externa')
// cada nota pertence a um lugar que existe e tem texto suficiente
const known = new Set([...attractions.map(x => x.id), ...beyond.map(x => x.id), ...(JSON.parse(file('./data/museums.json')).museums as { id: string }[]).map(m => `museu/${m.id}`)])
ok(Object.keys(a).every(id => known.has(id)), 'toda nota é de um lugar do guia')
ok([...attractions, ...beyond].filter(p => a[p.id]).every(p => p.description.join(' ').length >= MIN_TEXT), 'toda nota tem texto do guia que a sustenta')
// registros sem nota: festas e textos curtos; nada preenchido à mão
const none = unrated()
ok(beyond.filter(x => x.categories.includes('festas')).every(x => !a[x.id] && none.some(u => u.id === x.id)), 'festas ficam sem nota, com o motivo registrado')
ok(none.every(u => !a[u.id] && u.why.length > 5), 'quem fica sem nota tem motivo e não aparece nas notas')
ok(Object.keys(a).length + none.length === known.size, 'todo lugar ou tem nota calculada ou tem motivo para não ter', [Object.keys(a).length, none.length, known.size])
ok(ratingFact('nao-existe') === undefined, 'lugar sem nota não mostra nada')
// nenhum critério acionado = nenhuma estrela
const plain = none.filter(u => u.why === 'nenhum critério foi acionado')
ok(plain.every(u => !a[u.id] && !ratings[u.id] && ratingFact(u.id) === undefined), 'lugar sem critério acionado não tem estrela')
ok(['museu/mnac', 'museu/macba'].every(id => !ratings[id]), 'museu só com o ponto de partida não tem estrela', ['museu/mnac', 'museu/macba'].filter(id => ratings[id]))
ok(ratings['museu/muhba']?.stars === 5 && ratings['museu/picasso']?.stars === 4, 'quem tem critério mantém a mesma nota', [ratings['museu/muhba'], ratings['museu/picasso']])
ok(file('./components/Stars.tsx').includes('Não é avaliação de visitantes'), 'há explicação visível do que é a nota')
const kinds = (l: string[]) => ({ atracoes: l.filter(id => attractions.some(x => x.id === id)).length, fora: l.filter(id => beyond.some(x => x.id === id && !x.categories.includes('festas'))).length, museus: l.filter(id => id.startsWith('museu/')).length })
console.log('com estrela', kinds(Object.keys(a)), 'sem estrela', kinds(none.map(u => u.id)), 'por falta de critério', kinds(plain.map(u => u.id)))
// identificação: sempre "nota do guia", nunca aparência de avaliação pública
ok(/^Nota do guia ★ \d,\d$/.test(ratingFact('sagrada-familia') ?? ''), 'nos cartões a nota vem com o nome "Nota do guia"', ratingFact('sagrada-familia'))
const stars = file('./components/Stars.tsx')
ok(stars.includes('· nota do guia') && stars.includes('Nota do guia:'), 'nas fichas a nota vem escrita como "nota do guia", também para leitores de tela')
for (const f of ['./components/Stars.tsx', './ratings.ts', './cards.ts', './city-cards.ts']) ok(!/avaliaç(ão|ões) de|\bvisitantes deram|\breviews?\b|\(\d+ (avalia|opini|votos)|Google|Tripadvisor/i.test(file(f).replace(/Não é nota de visitantes\.|Não é avaliação de visitantes\.|para não parecer nota de visitantes\./g, '')), `sem número de avaliações nem menção a avaliações públicas: ${f}`)

console.log(`${n - bad}/${n} verificações passaram`)
if (bad) process.exit(1)
