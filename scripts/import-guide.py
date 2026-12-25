"""One-off import: content/guia-original.md -> src/data/*.ts (verbatim text). WARNING: overwrites manual edits."""
import re, json
L=[l.rstrip() for l in open('content/guia-original.md',encoding='utf-8')]
M={ # n: id, category, themes, lat, lng, area?, price, nearby
1:('sagrada-familia','icones',['arquitetura','historia'],41.4036,2.1744,None,'≈ €26',['sant-pau','passeig-de-sant-joan','la-pedrera']),
2:('park-guell','icones',['arquitetura','parques','miradouros'],41.4136,2.1528,None,'≈ €18 · zonas gratuitas',['gracia','bunkers-del-carmel','sant-pau']),
3:('passeig-de-gracia','icones',['arquitetura','historia'],41.3926,2.1640,'Ponto representativo: a meio da avenida',"Gratuito",['casa-batllo','la-pedrera','gracia']),
4:('casa-batllo','icones',['arquitetura'],41.3917,2.1649,None,'≈ €30–35',['passeig-de-gracia','la-pedrera','la-rambla-boqueria']),
5:('la-pedrera','icones',['arquitetura','cultura'],41.3953,2.1619,None,'≈ €29 ou mais',['passeig-de-gracia','casa-batllo','gracia']),
6:('barri-gotic','centro',['historia','bairros'],41.3834,2.1769,'Ponto representativo: centro do bairro','Gratuito',['la-rambla-boqueria','el-born','santa-maria-del-mar']),
7:('el-born','centro',['bairros','historia','gastronomia'],41.3851,2.1830,'Ponto representativo: Passeig del Born','Gratuito',['santa-maria-del-mar','parc-de-la-ciutadella','barri-gotic']),
8:('santa-maria-del-mar','centro',['arquitetura','historia'],41.3838,2.1820,None,'Varia com a visita',['el-born','barri-gotic','parc-de-la-ciutadella']),
9:('la-rambla-boqueria','centro',['gastronomia','bairros','historia'],41.3817,2.1717,'Ponto representativo: Mercat de la Boqueria','Gratuito',['barri-gotic','palau-de-la-musica','casa-batllo']),
10:('palau-de-la-musica','centro',['arquitetura','cultura'],41.3876,2.1753,None,'≈ €24',['barri-gotic','el-born','arc-de-triomf']),
11:('parc-de-la-ciutadella','parques',['parques','historia'],41.3882,2.1870,'Ponto representativo: centro do parque','Gratuito',['arc-de-triomf','el-born','barceloneta']),
12:('arc-de-triomf','parques',['arquitetura','historia'],41.3911,2.1806,None,'Gratuito',['parc-de-la-ciutadella','passeig-de-sant-joan','palau-de-la-musica']),
13:('passeig-de-sant-joan','parques',['bairros','parques'],41.3985,2.1711,'Ponto representativo: a meio da avenida','Gratuito',['arc-de-triomf','sagrada-familia','gracia']),
14:('barceloneta','parques',['bairros','parques','gastronomia'],41.3793,2.1898,'Ponto representativo: centro do bairro','Gratuito',['parc-de-la-ciutadella','santa-maria-del-mar','el-born']),
15:('gracia','parques',['bairros','gastronomia'],41.4002,2.1576,'Ponto representativo: Plaça de la Vila de Gràcia','Gratuito',['park-guell','la-pedrera','passeig-de-gracia']),
16:('montjuic','montjuic',['parques','historia','miradouros','desporto'],41.3636,2.1580,'Ponto representativo: centro da colina','Gratuito · atrações pagas',['placa-espanya-mnac','mirador-de-lalcalde','la-rambla-boqueria']),
17:('placa-espanya-mnac','montjuic',['cultura','arquitetura','miradouros'],41.3685,2.1534,'Ponto representativo: MNAC','Praça gratuita · museu pago',['montjuic','mirador-de-lalcalde','camp-nou']),
18:('bunkers-del-carmel','montjuic',['miradouros','historia'],41.4193,2.1617,None,'Gratuito',['park-guell','sant-pau','gracia']),
19:('tibidabo','montjuic',['miradouros','parques'],41.4221,2.1189,None,'Exterior gratuito · parque pago',['park-guell','bunkers-del-carmel','gracia']),
20:('mirador-de-lalcalde','montjuic',['miradouros','parques'],41.3667,2.1695,None,'Gratuito',['montjuic','placa-espanya-mnac','barceloneta']),
21:('sant-pau','outros',['arquitetura','historia'],41.4116,2.1744,None,'≈ €17',['sagrada-familia','park-guell','bunkers-del-carmel']),
22:('camp-nou','outros',['desporto','cultura'],41.3809,2.1228,None,'Preço variável',['placa-espanya-mnac','montjuic','tibidabo'])}
S={'Descrição':'description','Custo':'cost','Reserva':'booking','O que ver ou fazer':'see','História e curiosidades':'history'}
starts=[]
for n in M:
    i=next(i for i,l in enumerate(L) if re.match(rf'{n}\. ',l) and L[i+1]=='Descrição'); starts.append(i)
end=next(i for i,l in enumerate(L) if l.startswith('6. COMO ORGANIZAR'))
def blocks(ls):
    out=[]
    for l in ls:
        if not l.strip(): continue
        if l.startswith('* '):
            if out and 'list' in out[-1]: out[-1]['list'].append(l[2:])
            else: out.append({'list':[l[2:]]})
        else: out.append({'p':l})
    return out
A=[]
for k,(n,m) in enumerate(M.items()):
    s=starts[k]; e=starts[k+1] if k+1<len(starts) else end
    body=[l for l in L[s+1:e] if not re.match(r'\d\. [A-ZÀ-Ú ,]+$',l)]
    r={'n':n,'id':m[0],'name':L[s].split('. ',1)[1],'category':m[1],'themes':m[2],'lat':m[3],'lng':m[4]}
    if m[5]: r['areaNote']=m[5]
    r['priceTag']=m[6]; r['nearby']=m[7]
    cur=None; sec={}
    for l in body:
        if l in S: cur=S[l]; sec[cur]=[]
        else: sec[cur].append(l)
    for key in S.values():
        b=blocks(sec[key])
        if key=='see': assert len(b)==1; r[key]=b[0]['list']
        elif key in('history','description'): r[key]=[x['p'] for x in b]
        else: r[key]=b
    u=re.search(r'\]\((http[^)]+)\)',' '.join(sec['booking']))
    if u: r['website']=u.group(1)
    A.append(r)
J=lambda x: json.dumps(x,ensure_ascii=False,indent=2)
open('src/data/attractions.ts','w').write("import type { Attraction } from './types'\n\n// Texto integral do guia original. Preços indicativos.\nexport const attractions: Attraction[] = "+J(A)+"\n")
# tips
t7=next(i for i,l in enumerate(L) if l.startswith('7. DICAS'))
def group(ls,heads):
    out=[];
    for l in ls:
        if l in heads: out.append({'title':l,'lines':[]})
        elif out: out[-1]['lines'].append(l)
    return [{'title':g['title'],'blocks':blocks(g['lines'])} for g in out]
org=L[end+1:t7]; hd=['Centro histórico','Eixample e Modernismo','Zona do Arc de Triomf e Gràcia','Montjuïc','Montanhas e vistas','Zona marítima']
intro=[l for l in org[:org.index(hd[0])] if l]
T={'organiseIntro':intro,'areas':group(org,hd),'tips':group(L[t7+1:],['Reservar antecipadamente','Transportes','Segurança','Gastronomia','Uma última recomendação'])}
i1=next(i for i,l in enumerate(L) if l.startswith('1. OS GRANDES'))
open('src/data/practical-tips.ts','w').write("import type { Block } from './types'\n\ntype Group = { title: string; blocks: Block[] }\n\nexport const intro: string[] = "+J([l for l in L[2:i1] if l])+"\n\nexport const organiseIntro: string[] = "+J(intro)+"\n\nexport const areas: Group[] = "+J(T['areas'])+"\n\nexport const tips: Group[] = "+J(T['tips'])+"\n")
for r in A: print(r['n'],r['id'],r['name'],len(r['see']),len(r['history']),r.get('website'))
