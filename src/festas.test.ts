/** Festas e elementos das festas: node src/festas.test.ts */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calendar } from './data/calendar.ts'
import { elementWord, elements, festaKey, festaOf, festaUrl, festas, festasWith, isElement, sameSeason, seesText, shortTraditions } from './data/festas.ts'
import { beyond } from './data/beyond.ts'
import { traditions } from './data/traditions.ts'

let n = 0
const check = (name: string, ok: unknown) => { n++; assert.ok(ok, name) }
const festaIds = festas.map(f => f.id)
const places = beyond.filter(b => b.categories.includes('festas'))

// Cada item numa parte só, e nenhum de fora.
check('sem festa repetida', new Set(festaIds).size === festas.length)
check('sem elemento repetido', new Set(elements).size === elements.length)
check('ninguém nas duas partes', !elements.some(e => festaIds.includes(e)))
for (const t of traditions) check(`${t.id}: tradição em exatamente uma parte`, +isElement(t.id) + +(festaOf(t.id)?.kind === 'tradicao') === 1)
for (const e of elements) check(`${e}: elemento com ficha`, traditions.some(t => t.id === e) && elementWord[e])
for (const f of festas) check(`${f.id}: festa com ficha`, f.kind === 'lugar' ? places.some(b => b.id === f.id) : traditions.some(t => t.id === f.id))
// A ficha "tradicoes" reúne os elementos: não é festa.
for (const b of places) check(`${b.id}: festa do guia está na lista`, b.id === 'tradicoes' ? !festaOf(b.id) : festaOf(b.id)?.kind === 'lugar')
for (const f of festas) check(`${f.id}: tem quando e onde`, f.when && f.where)

// Ligações só entre itens que existem, nos dois sentidos, e só onde os textos do guia dizem.
for (const f of festas) for (const e of f.sees) check(`${f.id} → ${e}`, isElement(e) && festasWith(e).includes(f))
for (const f of festas) check(`${f.id}: elementos sem repetir`, new Set(f.sees).size === f.sees.length)
for (const e of elements) check(`${e}: aparece em alguma festa`, festasWith(e).length > 0)
const text = (f: typeof festas[number]) => {
  const own = f.kind === 'lugar' ? JSON.stringify(places.find(b => b.id === f.id)) + readFileSync(new URL(`./data/sights/${f.id}.json`, import.meta.url), 'utf8') : JSON.stringify(traditions.find(t => t.id === f.id))
  return own.toLowerCase()
}
const words: Record<string, RegExp> = {
  castells: /castell|torres humanas/, falcons: /falcons/, 'gegants-i-capgrossos': /gegants|gigantes/, 'bestiari-festiu': /bestiari|dracs?|drag[ãõ]|àliga|águia|guita|mulassa|bestas/, 'correfocs-i-diables': /correfoc|diab|fogo/,
  'ball-de-bastons': /baston/, sardana: /sardana/, havaneres: /havaner/, caramelles: /caramelles/, 'focs-de-sant-joan': /fogueira/, 'tio-de-nadal': /ti[óo]/, 'caganer-e-pessebre': /pessebre|presépio|caganer/, 'pessebres-vivents-e-pastorets': /pastorets|vivent|presépios? vivo/,
}
for (const f of festas) for (const e of f.sees) check(`${f.id} → ${e}: os textos do guia sustentam`, words[e].test(text(f)) || traditions.find(t => t.id === e)!.festasDoGuia.includes(f.id))
for (const f of festas) for (const s of sameSeason(f.id)) check(`${f.id}: mesma época existe`, s && s.id !== f.id && sameSeason(s.id).includes(f))
check('frase do que se vê', seesText(festaOf('sant-joan')!) === 'fogueiras, correfocs e bestiari')

// Endereços e chaves de sempre.
check('endereço de lugar', festaUrl(festaOf('la-merce')!) === '/catalunha/la-merce' && festaKey(festaOf('la-merce')!) === 'la-merce')
check('endereço de tradição', festaUrl(festaOf('pasqua')!) === '/festas/pasqua' && festaKey(festaOf('pasqua')!) === 'tradicao/pasqua')

// Ordem de calendário: a do calendário do guia, e nenhuma festa fora dele.
const firstMonth = (id: string) => calendar.findIndex(m => m.entries.some(e => e.id === id))
for (const f of festas) check(`${f.id}: está no calendário`, firstMonth(f.id) >= 0)
for (const m of calendar) for (const e of m.entries) check(`${m.month}: ${e.id} é festa`, festaOf(e.id))
check('meses em ordem', festas.every((f, i) => !i || firstMonth(festas[i - 1].id) <= firstMonth(f.id) || f.id === 'natal'))

// O resumo leve dos cartões é igual ao das fichas.
check('resumos iguais', traditions.length === shortTraditions.length && traditions.every((t, i) => (['id', 'name', 'alcance', 'resumo', 'custo'] as const).every(k => t[k] === shortTraditions[i][k])))

console.log(`festas: ${n} verificações, 0 falhas`)
