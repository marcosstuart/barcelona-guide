"""Extrai content/gastronomia-catala.md para src/data/food.ts, sem alterar o texto."""
import json, re, unicodedata
L = open('content/gastronomia-catala.md', encoding='utf-8').read().split('\n')
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.replace('’', '')).encode('ascii', 'ignore').decode().lower()).strip('-')
secs, cur = {}, 'intro'
for l in L:
    m = re.match(r'## (\d)\. (.+)', l)
    if m: cur = int(m[1]); secs[cur] = {'title': m[2], 'lines': []}; continue
    secs.setdefault(cur, {'title': '', 'lines': []})['lines'].append(l)
text = lambda ls: [l for l in ls if l.strip() and l != '---' and not l.startswith('#')]
def subs(n):
    out = []
    for l in secs[n]['lines']:
        if l.startswith('### '): out.append([l[4:], []])
        elif out and l.strip() and l != '---': out[-1][1].append(l)
    return out
def pair(l):
    m = re.match(r'(?:- |\d+\. )\*\*(.+?):\*\*\s*(.*)', l)
    return {'name': m[1], 'text': m[2]} if m else {'name': '', 'text': re.sub(r'^(?:- |\d+\. )', '', l)}
def entry(name, ls):
    e, last = {'id': slug(name.split(' — ')[0]), 'name': name, 'facts': [], 'notes': []}, None
    for l in ls:
        m = re.match(r'\*\*(.+?):\*\*\s*(.*)', l)
        if m: last = {'label': m[1], 'text': m[2], 'list': []}; e['facts'].append(last)
        elif l.startswith('- ') and last: last['list'].append(pair(l))
        elif l.startswith('- '): e['notes'].append(l)
        else: e['notes'].append(l)
    return e
bold = lambda ls: [pair(l) for l in ls if re.match(r'(- |\d+\. )', l)]
lead = lambda ls: [l for l in text(ls) if not re.match(r'(- |\d+\. |\|)', l)]
data = {
    'foodIntro': text(secs['intro']['lines']),
    'dishes': [dict(entry(*s), group=g) for g, n in (('barcelona', 1), ('epoca', 2)) for s in subs(n)],
    'foodRegions': [entry(*s) for s in subs(3)],
    'products': {'intro': lead(secs[4]['lines']), 'items': bold(secs[4]['lines'])},
    'drinks': [entry(*s) for s in subs(5)],
    'sweets': {'intro': lead(secs[6]['lines']), 'items': bold(secs[6]['lines'])},
    'foodCalendar': {'intro': lead(secs[7]['lines']), 'months': [dict(zip(('month', 'text'), [c.strip() for c in l.strip('|').split('|')])) for l in secs[7]['lines'] if l.startswith('| ') and 'Época' not in l]},
    'experiences': bold(secs[8]['lines']),
    'firstTastes': {'intro': lead(secs[9]['lines'])[:1], 'items': [p['text'] for p in bold(secs[9]['lines'])], 'closing': lead(secs[9]['lines'])[1:]},
}
types = {'dishes': "(FoodEntry & { group: 'barcelona' | 'epoca' })[]", 'foodRegions': 'FoodEntry[]', 'drinks': 'FoodEntry[]'}
with open('src/data/food.ts', 'w', encoding='utf-8') as f:
    f.write('// Gerado por scripts/import-comida.py a partir de content/gastronomia-catala.md. Não editar à mão.\n')
    f.write("export type FoodItem = { name: string; text: string }\nexport type FoodEntry = { id: string; name: string; facts: { label: string; text: string; list: FoodItem[] }[]; notes: string[] }\n\n")
    for k, v in data.items():
        t = types.get(k); f.write(f"export const {k}{': ' + t if t else ''} = {json.dumps(v, ensure_ascii=False, indent=2)}\n\n")
# Nada pode ficar pelo caminho
norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'^(- |\d+\. |### )|\*\*|\|', '', s)).strip(' :')
def flat(o):
    if isinstance(o, str): yield o
    elif isinstance(o, dict):
        if 'name' in o and 'text' in o: yield f"{o['name']}: {o['text']}" if o['name'] else o['text']
        if 'label' in o: yield f"{o['label']}: {o['text']}"
        if 'month' in o: yield f"{o['month']} {o['text']}"
        for x in o.values(): yield from flat(x)
    elif isinstance(o, list):
        for x in o: yield from flat(x)
have = {re.sub(r'\s+', ' ', x).strip(' :') for x in flat(data)} | {norm(x) for x in flat(data)}
miss = [l for l in L if l.strip() and l != '---' and not re.match(r'(#{1,2} |\|---|\| Época)', l) and norm(l) not in have]
print(len(L), 'linhas;', 'em falta:', miss)
print([d['id'] for d in data['dishes']], [d['id'] for d in data['foodRegions']], [d['id'] for d in data['drinks']])
