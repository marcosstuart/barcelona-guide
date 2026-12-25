"""Importação única: content/Barcelona_Catalunha_Parte_II_Guia.md -> src/data/beyond.ts e beyond-routes.ts (texto integral). ATENÇÃO: substitui edições manuais."""
import re, json
L=[l.rstrip() for l in open('content/Barcelona_Catalunha_Parte_II_Guia.md',encoding='utf-8')]
# Correções factuais com fonte; o original em content/ fica intacto.
for c in json.load(open('content/correcoes-parte-2.json',encoding='utf-8')):
    assert sum(c['de'] in l for l in L)==1,c
    L=[l.replace(c['de'],c['para']) for l in L]
CAR='Carro recomendado'; Y='Todo o ano'
BCN='Transporte público'; g='https://parcsnaturals.gencat.cat/ca/xarxa-de-parcs/'
W='https://www.'
# id, grupo, região, lat, lng, nota do ponto, etiqueta de custo, (duração, transporte, época, esforço), links, perto
M=[
('sitges','escapadas','Garraf',41.2354,1.8114,'Ponto representativo: centro da vila','Gratuito · museus pagos',('Meio dia ou dia inteiro','Comboio prático',Y,None),[('Turismo de Sitges',W+'sitgesanytime.com/')],['carnaval-sitges','tarragona','montserrat']),
('montserrat','escapadas','Bages',41.5934,1.8375,'Ponto representativo: mosteiro','Recinto gratuito · transportes pagos',('Dia inteiro','Comboio, com cremalheira ou teleférico',Y,'Trilhos de esforço variável. Confirma o estado dos caminhos e a meteorologia.'),[('Montserrat',W+'montserratvisita.com/')],['sitges','mosteiros','la-patum']),
('girona','escapadas','Gironès',41.9875,2.8263,'Ponto representativo: Catedral de Girona','Centro gratuito · monumentos pagos',('Dia inteiro','Comboio prático',Y,None),[('Ajuntament de Girona','https://web.girona.cat/')],['besalu','figueres','garrotxa']),
('figueres','escapadas','Alt Empordà',42.2680,2.9597,'Ponto representativo: Teatro-Museu Dalí','Centro gratuito · museus pagos',('Dia inteiro','Comboio prático',Y,None),[('Visit Figueres','https://visitfigueres.cat/'),('Museus Dalí',W+'salvador-dali.org/')],['cadaques','cap-de-creus-aiguamolls','besalu']),
('tarragona','escapadas','Tarragonès',41.1144,1.2588,'Ponto representativo: anfiteatro romano','Passeio gratuito · monumentos pagos',('Dia inteiro','Comboio prático',Y,None),[('Tarragona Turisme',W+'tarragonaturisme.cat/')],['santa-tecla','portaventura','mosteiros']),
('portaventura','escapadas','Tarragonès',41.0870,1.1586,None,'Entrada paga',('Dia inteiro','Transporte público possível; confirma a ligação','Calendário próprio; parque aquático sazonal',None),[('PortAventura World',W+'portaventuraworld.com/')],['tarragona','montblanc','sitges']),
('costa-brava','costa','Costa Brava',41.8495,3.1279,'Ponto representativo da região: Palamós','Praias gratuitas',('Dois ou mais dias, por zonas','Carro fortemente recomendado','Todo o ano; praias e barcos no verão','Caminhos de costa de esforço variável. Verifica o troço, o vento e o calor.'),[('Costa Brava Girona','https://costabrava.org/'),('Turismo de Espanha: Costa Brava',W+'spain.info/en/region/costa-brava/')],['tossa-de-mar','begur','cadaques']),
('tossa-de-mar','costa','Costa Brava sul',41.7168,2.9340,'Ponto representativo: Vila Vella','Gratuito · museu pago',('Dia inteiro','Autocarro ou carro; não há comboio','Todo o ano; praia no verão',None),[('Costa Brava Girona','https://costabrava.org/')],['costa-brava','begur','girona']),
('cadaques','costa','Alt Empordà',42.2893,3.2752,'Ponto representativo: centro de Cadaqués','Passeio gratuito · Casa Dalí paga',('Dia inteiro, idealmente com uma noite',CAR,'Todo o ano; acessos condicionados na época alta','Percursos expostos ao vento e ao sol no Cap de Creus.'),[('Visit Cadaqués',W+'visitcadaques.org/'),('Museus Dalí',W+'salvador-dali.org/')],['cap-de-creus-aiguamolls','figueres','mosteiros']),
('begur','costa','Baix Empordà',41.9542,3.2088,'Ponto representativo: Begur','Gratuito',('Fim de semana','Carro fortemente recomendado','Todo o ano; praias no verão','Caminhos de ronda com desníveis e escadas.'),[('Visit Begur','https://visitbegur.cat/'),('Palafrugell Turisme','https://visitpalafrugell.cat/')],['peratallada-pals','costa-brava','tossa-de-mar']),
('besalu','vilas','Garrotxa',42.1993,2.7012,'Ponto representativo: ponte medieval','Passeio gratuito',('Meio dia',CAR,Y,None),[('Ajuntament de Besalú','https://besalu.cat/')],['garrotxa','girona','figueres']),
('peratallada-pals','vilas','Baix Empordà',41.9778,3.0899,'Ponto representativo: Peratallada','Passeio gratuito',('Meio dia ou dia inteiro',CAR,Y,None),[('Visit Pals',W+'visitpals.com/'),('Ajuntament de Forallac (Peratallada)','https://forallac.cat/')],['begur','costa-brava','girona']),
('rupit','vilas','Osona',42.0243,2.4654,'Ponto representativo: Rupit','Passeio gratuito',('Dia inteiro','Carro fortemente recomendado',Y,'Trilho até à cascata junto a escarpas. Verifica condições e caudal antes de sair.'),[('Ajuntament de Rupit i Pruit',W+'rupitpruit.cat/')],['garrotxa','besalu','girona']),
('montblanc','vilas','Conca de Barberà',41.3762,1.1621,'Ponto representativo: centro de Montblanc','Passeio gratuito · monumentos pagos',('Meio dia; dia inteiro com Poblet','Carro recomendado para combinar com os mosteiros',Y,None),[('Montblanc Medieval',W+'montblancmedieval.cat/'),('La Ruta del Cister',W+'larutadelcister.info/')],['mosteiros','tarragona','tradicoes']),
('la-molina-masella','inverno','Cerdanya',42.3445,1.9558,'Ponto representativo: La Molina','Forfait e aluguer pagos',('Dia inteiro ou fim de semana',CAR,'Neve no inverno; montanha no resto do ano','Desporto de montanha. Verifica neve, meteorologia e estradas.'),[('La Molina',W+'lamolina.cat/'),('Masella',W+'masella.com/')],['vall-de-nuria','vallter-port-del-comte','la-patum']),
('vall-de-nuria','inverno','Ripollès',42.3972,2.1534,'Ponto representativo: santuário','Cremalheira paga',('Dia inteiro','Comboio até Ribes de Freser e cremalheira','Todo o ano, com atividades sazonais','Alta montanha. Verifica meteorologia, abertura e equipamento.'),[('Vall de Núria',W+'valldenuria.cat/')],['la-molina-masella','vallter-port-del-comte','garrotxa']),
('vallter-port-del-comte','inverno','Ripollès e Solsonès',42.4246,2.2561,'Ponto representativo: Vallter 2000. Port del Comte fica no Solsonès, noutra zona','Forfait pago',('Fim de semana','Carro fortemente recomendado','Neve no inverno, conforme as condições','Desporto de montanha. Verifica neve, meteorologia e estradas.'),[('Vallter',W+'vallter.cat/'),('Port del Comte','https://portdelcomte.net/')],['vall-de-nuria','la-molina-masella','garrotxa']),
('garrotxa','natureza','Garrotxa',42.1506,2.5109,"Ponto representativo: Fageda d'en Jordà",'Percursos gratuitos',('Dia inteiro ou fim de semana',CAR,Y,'Percursos de esforço variável. Segue os itinerários sinalizados.'),[('Parque Natural da Garrotxa',g+'garrotxa/')],['besalu','rupit','girona']),
('cap-de-creus-aiguamolls','natureza','Alt Empordà',42.3189,3.3159,"Ponto representativo: farol do Cap de Creus. Os Aiguamolls ficam na baía de Roses",'Maioritariamente gratuito',('Dia inteiro',CAR,'Todo o ano; acessos condicionados na época alta','Terreno exposto. Atenção ao vento, ao calor e à água.'),[('Parque Natural do Cap de Creus',g+'cap-creus/'),("Parque Natural dels Aiguamolls de l'Empordà",g+'aiguamolls-emporda/')],['cadaques','figueres','mosteiros']),
('mosteiros','natureza','Rota do Cister e Alt Empordà',41.3811,1.0825,'Ponto representativo: Poblet. Sant Pere de Rodes fica no Alt Empordà, no extremo oposto','Entradas pagas',('Dia inteiro, por zona',CAR,Y,None),[('Mosteiro de Poblet',W+'poblet.cat/'),('La Ruta del Cister',W+'larutadelcister.info/'),('Patrimoni Cultural','https://patrimoni.gencat.cat/')],['montblanc','tarragona','cadaques']),
('la-merce','festas','Barcelona',41.3828,2.1770,'Ponto representativo: Plaça Sant Jaume','Maioritariamente gratuito',(None,BCN,'Setembro, em torno do dia 24',None),[('La Mercè, programa oficial',W+'barcelona.cat/lamerce/')],['festa-major-gracia','tradicoes','santa-tecla']),
('festa-major-gracia','festas','Barcelona',41.4002,2.1576,'Ponto representativo: Plaça de la Vila de Gràcia','Maioritariamente gratuito',(None,BCN,'Agosto',None),[('Festa Major de Gràcia','https://festamajordegracia.cat/')],['la-merce','sant-joan','tradicoes']),
('sant-jordi','festas','Toda a Catalunha',41.3917,2.1649,'Ponto representativo: Passeig de Gràcia, Barcelona','Gratuito',(None,BCN,'23 de abril',None),[('Sant Jordi em Barcelona',W+'barcelona.cat/santjordi')],['montblanc','corpus-christi','la-merce']),
('sant-joan','festas','Toda a Catalunha',41.3785,2.1925,'Ponto representativo: praia da Barceloneta','Maioritariamente gratuito',(None,BCN,'Noite de 23 para 24 de junho',None),[('Cultura Popular de Barcelona',W+'barcelona.cat/culturapopular/')],['la-patum','corpus-christi','festa-major-gracia']),
('la-patum','festas','Berguedà',42.1043,1.8462,'Ponto representativo: Plaça de Sant Pere, Berga','Atos de rua gratuitos',(None,CAR,'Semana de Corpus Christi, maio ou junho',None),[('La Patum de Berga',W+'lapatum.cat/')],['corpus-christi','montserrat','la-molina-masella']),
('santa-tecla','festas','Tarragonès',41.1194,1.2581,'Ponto representativo: Catedral de Tarragona','Maioritariamente gratuito',(None,'Comboio prático','Setembro, em torno do dia 23',None),[('Tarragona Turisme',W+'tarragonaturisme.cat/')],['tarragona','la-merce','tradicoes']),
('carnaval-sitges','festas','Garraf',41.2370,1.8060,'Ponto representativo: centro de Sitges','Desfiles gratuitos',(None,'Comboio prático','Antes da Quaresma, fevereiro ou março',None),[('Turismo de Sitges',W+'sitgesanytime.com/')],['sitges','sant-jordi','tarragona']),
('corpus-christi','festas','Barcelona e Sitges',41.3839,2.1766,'Ponto representativo: Catedral de Barcelona','Maioritariamente gratuito',(None,BCN,'Data móvel, maio ou junho',None),[('Cultura Popular de Barcelona',W+'barcelona.cat/culturapopular/')],['la-patum','sant-joan','sant-jordi']),
('natal','festas','Barcelona',41.3845,2.1758,'Ponto representativo: Avinguda de la Catedral','Mercados gratuitos',(None,BCN,'Dezembro até 5 de janeiro',None),[('Natal em Barcelona',W+'barcelona.cat/nadal')],['la-merce','sant-jordi','tradicoes']),
('tradicoes','festas','Toda a Catalunha',41.2835,1.2474,'Ponto representativo: Valls, terra de castells','Maioritariamente gratuito',(None,None,'Várias épocas, conforme a festa',None),[('Cultura Popular de Barcelona',W+'barcelona.cat/culturapopular/'),('Turisme de Catalunya',W+'catalunya.com/')],['la-merce','santa-tecla','la-patum']),
]
S={'Descrição':'description','Custo':'cost','Reserva':'booking','O que ver ou fazer':'see','História e curiosidades':'history'}
end=L.index('# PARTE G — ROTAS SUGERIDAS A PARTIR DE BARCELONA')
CATS={'sitges': ['cidades', 'costa'], 'montserrat': ['mosteiros', 'natureza'], 'girona': ['cidades'], 'figueres': ['cidades'], 'tarragona': ['cidades'], 'portaventura': ['parques'], 'costa-brava': ['costa'], 'tossa-de-mar': ['costa', 'vilas'], 'cadaques': ['costa', 'cidades'], 'begur': ['costa', 'vilas'], 'besalu': ['vilas'], 'peratallada-pals': ['vilas'], 'rupit': ['vilas', 'natureza'], 'montblanc': ['vilas', 'mosteiros'], 'la-molina-masella': ['inverno', 'natureza'], 'vall-de-nuria': ['inverno', 'natureza'], 'vallter-port-del-comte': ['inverno', 'natureza'], 'garrotxa': ['natureza'], 'cap-de-creus-aiguamolls': ['natureza', 'costa'], 'mosteiros': ['mosteiros']}
KM={'sitges':39,'montserrat':60,'girona':102,'figueres':139,'tarragona':96,'portaventura':107,'costa-brava':115,'tossa-de-mar':87,'cadaques':170,'begur':131,'besalu':132,'peratallada-pals':135,'rupit':106,'montblanc':114,'la-molina-masella':148,'vall-de-nuria':None,'vallter-port-del-comte':151,'garrotxa':116,'cap-de-creus-aiguamolls':178,'mosteiros':122,'la-patum':102,'santa-tecla':95,'carnaval-sitges':39}
# quanto tempo pede cada destino (filtro) e se convém dormir lá
STAY={'sitges':['meio-dia','dia'],'besalu':['meio-dia'],'peratallada-pals':['meio-dia','dia'],'montblanc':['meio-dia','dia'],'costa-brava':['fim-de-semana'],'begur':['fim-de-semana'],'cadaques':['dia','fim-de-semana'],'la-molina-masella':['dia','fim-de-semana'],'vallter-port-del-comte':['fim-de-semana'],'garrotxa':['dia','fim-de-semana']}
NIGHT={'costa-brava','begur','cadaques','vallter-port-del-comte'}
def blocks(ls):
    out=[]
    for l in ls:
        if not l.strip() or l=='---': continue
        if l.startswith('- '):
            if out and 'list' in out[-1]: out[-1]['list'].append(l[2:])
            else: out.append({'list':[l[2:]]})
        else: out.append({'p':l})
    return out
A=[]
st=[next(i for i,l in enumerate(L) if l.startswith(f'## {n}. ')) for n in range(1,31)]+[end]
for k,m in enumerate(M):
    body=[l for l in L[st[k]+1:st[k+1]]]
    r={'n':k+1,'id':m[0],'name':L[st[k]].split('. ',1)[1],'categories':CATS.get(m[0],['festas']),'region':m[2],'lat':m[3],'lng':m[4]}
    if m[5]: r['areaNote']=m[5]
    r['priceTag']=m[6]
    r['glance']={a:b for a,b in zip(('stay','transport','season','effort'),m[7]) if b}
    if KM.get(m[0]): r['km']=KM[m[0]]
    if m[1]!='festas': r['stays']=STAY.get(m[0],['dia'])
    if m[0] in NIGHT: r['overnight']=True
    r['nearby']=m[9]; r['links']=[{'label':a,'url':b} for a,b in m[8]]
    sec={}; cur=None
    for l in body:
        if l.startswith('# ') or l.startswith('## '): break
        if l.startswith('### '): cur=S[l[4:]]; sec[cur]=[]
        elif cur: sec[cur].append(l)
    assert len(sec)==5,m[0]
    for key in S.values():
        b=blocks(sec[key])
        if key=='see':
            r['see']=[t for x in b if 'list' in x for t in x['list']]
            heads=[x['p'].strip('*') for x in b if 'p' in x]
            if heads:
                assert len(b)==2*len(heads),(m[0],b)
                r['seeGroups']=[{'title':h,'items':x['list']} for h,x in zip(heads,[x for x in b if 'list' in x])]
        elif key in('history','description'): r[key]=[x['p'] for x in b]
        else: r[key]=b
    A.append(r)
J=lambda x: json.dumps(x,ensure_ascii=False,indent=2)
open('src/data/beyond.ts','w').write('''import type { Place } from './types'

/** Lugares e festas fora do guia dos 22 (Parte II). Cada um precisa de uma fotografia "hero" em photos-beyond.json. */
export type RegionCategory = 'cidades' | 'costa' | 'vilas' | 'inverno' | 'natureza' | 'mosteiros' | 'parques' | 'festas'
export type Stay = 'meio-dia' | 'dia' | 'fim-de-semana'
export type BeyondPlace = Place & {
  n: number
  /** A primeira é a categoria principal; as outras são referências. Há uma só ficha por destino. */
  categories: RegionCategory[]
  region: string
  /** Leitura rápida: orientação editorial, não horários. */
  glance: { stay?: string; transport?: string; season?: string; effort?: string }
  /** Distância por estrada desde Barcelona até ao ponto do mapa, arredondada (OpenStreetMap/OSRM). */
  km?: number
  stays?: Stay[]
  overnight?: boolean
  links: { label: string; url: string }[]
  /** Quando a lista "O que ver" está dividida por localidade; `see` contém os mesmos pontos seguidos. */
  seeGroups?: { title: string; items: string[] }[]
}

export const regionCategories: { id: RegionCategory; title: string; colour: string; cover: string }[] = [
  { id: 'cidades', title: 'Cidades e destinos culturais', colour: '#a83f24', cover: 'girona' },
  { id: 'costa', title: 'Costa Brava e praias', colour: '#174a63', cover: 'tossa-de-mar' },
  { id: 'vilas', title: 'Vilas medievais', colour: '#6a5c4c', cover: 'besalu' },
  { id: 'inverno', title: 'Inverno e neve', colour: '#3a6e8c', cover: 'la-molina-masella' },
  { id: 'natureza', title: 'Aventura e natureza', colour: '#47683a', cover: 'garrotxa' },
  { id: 'mosteiros', title: 'Mosteiros e património', colour: '#634a72', cover: 'mosteiros' },
  { id: 'parques', title: 'Parques temáticos', colour: '#8c3560', cover: 'portaventura' },
  { id: 'festas', title: 'Festas e tradições', colour: '#8f5600', cover: 'la-merce' },
]

export const festivalsIntro: string[] = [
  'As festas populares catalãs são uma parte central da identidade cultural da região. Muitas combinam elementos religiosos, comunitários, musicais, pirotécnicos e performativos que atravessaram séculos.',
  'Atenção às datas: muitas festas têm datas fixas, mas outras dependem da Páscoa, do Corpus Christi ou do calendário anual. Confirma sempre o programa oficial da edição em causa.',
]

export const beyond: BeyondPlace[] = '''+J(A)+'\n')
R={1:['montserrat'],2:['girona'],3:['figueres','cadaques'],4:['tarragona'],5:['begur','peratallada-pals','tossa-de-mar'],6:['cadaques','figueres','cap-de-creus-aiguamolls'],7:['besalu','garrotxa'],8:['vall-de-nuria','la-molina-masella','vallter-port-del-comte'],9:['mosteiros','montblanc','cap-de-creus-aiguamolls']}
EXTRA={
1:dict(duration='Um dia',overnight='Não é necessária',transport='Comboio, com cremalheira ou teleférico',booking='Compra o bilhete combinado de transporte com antecedência em épocas de procura. Confirma museu, Escolania e acesso à imagem.',mode='nenhum',stops=[('Mosteiro de Montserrat',41.5934,1.8375),('Santa Cova',41.5924,1.8394,'opcional')]),
2:dict(duration='Um dia',overnight='Não é necessária',transport='Comboio; na cidade, a pé',booking='Reserva monumentos e visitas guiadas em datas de grande procura, sobretudo no Temps de Flors.',mode='pe',stops=[('Estação de Girona',41.9795,2.8168),('Catedral',41.9875,2.8263),("Call Jueu e Museu d'Història dels Jueus",41.9860,2.8254),('Muralhas',41.9868,2.8281),('Casas do Onyar e pontes',41.9845,2.8239),('Rambla de la Llibertat',41.9840,2.8242)]),
3:dict(duration='Um dia; mais uma noite para seguir até Cadaqués',overnight='Só se continuares para Cadaqués',transport='Comboio; na cidade, a pé',booking='Reserva o Teatro-Museu Dalí antes de comprar o comboio.',mode='pe',stops=[('Estação de Figueres',42.2651,2.9688),('Teatro-Museu Dalí',42.2680,2.9597),('Centro histórico e Rambla',42.2664,2.9621),('Castell de Sant Ferran',42.2740,2.9461,'opcional')]),
4:dict(duration='Um dia',overnight='Não é necessária',transport='Comboio; na cidade, a pé. Para o aqueduto, transporte local',booking='Visitas guiadas e bilhetes conjuntos convêm reservados em fins de semana e época alta.',mode='pe',stops=[('Estação de Tarragona',41.1114,1.2531),('Anfiteatro',41.1144,1.2588),('Circo romano',41.1161,1.2571),('Muralhas',41.1204,1.2579),('Catedral e Part Alta',41.1194,1.2581),('Rambla Nova e Balcó del Mediterrani',41.1138,1.2565),('Pont del Diable',41.1459,1.2439,'opcional')]),
5:dict(duration='Dois dias ou mais',overnight='Recomendada: uma noite na zona de Begur ou Palafrugell',transport='Carro fortemente recomendado',booking='Reserva alojamento com antecedência na época alta e confirma as regras de estacionamento.',mode='carro',stops=[('Begur',41.9542,3.2088,None,1),('Sa Tuna',41.9603,3.2292,None,1),('Aiguablava',41.9335,3.2174,'alternativa',1),('Peratallada',41.9778,3.0899,None,1),('Calella de Palafrugell',41.8897,3.1806,None,2),('Llafranc',41.8971,3.1938,None,2),('Pals',41.9710,3.1460,None,2),('Tossa de Mar',41.7168,2.9340,'alternativa')]),
6:dict(duration='Dois dias',overnight='Recomendada: uma noite em Cadaqués',transport='Carro recomendado',booking='Reserva a Casa-Museu Dalí de Portlligat, o Teatro-Museu e o alojamento.',mode='carro',stops=[('Figueres e Teatro-Museu Dalí',42.2680,2.9597,None,1),('Cadaqués',42.2893,3.2752,None,1),('Portlligat',42.2940,3.2864,None,2),('Cap de Creus',42.3189,3.3159,None,2)]),
7:dict(duration='Um dia',overnight='Opcional',transport='Carro recomendado',booking='Consulta os acessos e estacionamentos oficiais do parque natural.',mode='carro',stops=[('Besalú',42.1993,2.7012),('Santa Pau',42.1538,2.5832),('Vulcão Croscat',42.1540,2.5361),("Fageda d'en Jordà",42.1506,2.5109)]),
8:dict(duration='Um dia ou fim de semana',overnight='Aconselhada para uma visita relaxada',transport='Comboio e cremalheira para Vall de Núria; carro recomendado para as restantes',booking='Forfait, aluguer e aulas convêm comprados antes. Verifica neve, abertura e estradas.',mode='escolha',stops=[('La Molina',42.3445,1.9558),('Masella',42.3511,1.9012),('Vall de Núria',42.3972,2.1534),('Vallter 2000',42.4246,2.2561,'alternativa'),('Port del Comte',42.1694,1.5696,'alternativa')]),
9:dict(duration='Um dia para Poblet e Montblanc',overnight='Só para juntar Santes Creus com calma ou Sant Pere de Rodes',transport='Carro recomendado',booking='Confirma horários e bilhetes de cada mosteiro nos sites oficiais.',mode='carro',stops=[('Poblet',41.3811,1.0825),('Montblanc',41.3762,1.1621),('Santes Creus',41.3463,1.3641,'opcional'),('Sant Pere de Rodes',42.3233,3.1663,'outra viagem')]),
}
rs=[]
for n in R:
    i=next(i for i,l in enumerate(L) if l.startswith(f'## Rota {n} — ')); it=[]
    for l in L[i+1:]:
        if l.startswith('#') or l=='---': break
        if l.startswith('- '): it.append(l[2:])
    prof=[x for x in it if x.startswith('Perfil: ')]
    rs.append({'n':n,'title':L[i].split(' — ',1)[1],**({'profile':prof[0]} if prof else {}),'steps':[x for x in it if x not in prof],'places':R[n],**{k:v for k,v in EXTRA[n].items() if k!='stops'},'stops':[{'name':t[0],'lat':t[1],'lng':t[2],**({'note':t[3]} if len(t)>3 and t[3] else {}),**({'day':t[4]} if len(t)>4 else {})} for t in EXTRA[n]['stops']]})
open('src/data/beyond-routes.ts','w').write('''export type RouteStop = { name: string; lat: number; lng: number; note?: string; day?: number }
export type BeyondRoute = {
  n: number
  title: string
  profile?: string
  /** Texto do guia, na ordem recomendada */
  steps: string[]
  places: string[]
  duration: string
  overnight: string
  transport: string
  booking: string
  /** "escolha": os pontos são alternativas, não um percurso */
  mode: 'pe' | 'carro' | 'escolha' | 'nenhum'
  stops: RouteStop[]
}

'''+'export const beyondRoutes: BeyondRoute[] = '+J(rs)+'\n')
print(len(A),len(rs),[len(a['see']) for a in A])
