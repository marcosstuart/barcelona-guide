"""Junta as fichas de tradições revistas (JSON) em src/data/traditions.json e scripts/tradition-picks.json.
Uso: python3 scripts/build-traditions.py ficha1.json ficha2.json ..."""
import json, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
KEEP = ['id', 'name', 'alcance', 'alcanceNota', 'resumo', 'descricao', 'historia', 'comoFunciona', 'ver', 'onde', 'quando',
        'visitante', 'custo', 'reserva', 'curiosidades', 'festasDoGuia', 'lugaresDoGuia', 'fontes']
LISTS = ['descricao', 'historia', 'comoFunciona', 'ver', 'onde', 'quando', 'visitante', 'curiosidades', 'festasDoGuia', 'lugaresDoGuia', 'fontes']
fichas, picks = [], []
for path in sys.argv[1:]:
    for f in json.load(open(path))['fichas']:
        for k in LISTS:
            f[k] = f.get(k) or []
        fichas.append({k: f.get(k) for k in KEEP})
        for i, p in enumerate(f.get('fotos') or []):
            picks.append({'id': f"tradicao-{f['id']}" + (f'-{i + 1}' if i else ''), 'place': 'tradicao',
                          'role': 'gallery' if i else 'hero', 'title': p['title'], 'alt': p['alt'], 'caption': p['caption']})
json.dump(fichas, open(root / 'src/data/traditions.json', 'w'), ensure_ascii=False, indent=2)
# O bastante para um cartão: as fichas de lugares e o calendário não carregam os textos inteiros.
json.dump([{k: f[k] for k in ('id', 'name', 'alcance', 'resumo', 'custo')} for f in fichas], open(root / 'src/data/traditions-short.json', 'w'), ensure_ascii=False, indent=2)
json.dump(picks, open(root / 'scripts/tradition-picks.json', 'w'), ensure_ascii=False, indent=2)
print(len(fichas), 'fichas,', len(picks), 'fotografias pedidas')
