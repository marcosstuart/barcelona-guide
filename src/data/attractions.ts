import type { Attraction } from './types'

// Texto integral do guia original. Preços indicativos.
export const attractions: Attraction[] = [
  {
    "n": 1,
    "id": "sagrada-familia",
    "name": "Sagrada Família",
    "category": "icones",
    "themes": [
      "arquitetura",
      "historia"
    ],
    "lat": 41.4036,
    "lng": 2.1744,
    "priceTag": "≈ €26",
    "nearby": [
      "sant-pau",
      "passeig-de-sant-joan",
      "la-pedrera"
    ],
    "description": [
      "A Basílica da Sagrada Família é o monumento mais emblemático de Barcelona e uma das obras arquitetônicas mais extraordinárias do mundo. É a grande obra de Antoni Gaudí e um dos exemplos mais impressionantes da arquitetura religiosa moderna.",
      "Não é apenas uma igreja: é um projeto arquitetônico extremamente complexo, onde arquitetura, escultura, geometria, natureza e simbolismo religioso se combinam."
    ],
    "cost": [
      {
        "list": [
          "Entrada básica: aproximadamente €26 por adulto.",
          "Ingressos com acesso às torres e experiências especiais têm preços superiores.",
          "Existem tarifas reduzidas para determinadas categorias de visitantes."
        ]
      }
    ],
    "booking": [
      {
        "p": "A reserva antecipada é altamente recomendada, especialmente em épocas de maior turismo. Os ingressos são comprados no [site oficial da Sagrada Família](https://sagradafamilia.org/en/tickets)."
      }
    ],
    "see": [
      "Fachada da Natividade: a primeira grande fachada concluída, com uma enorme quantidade de esculturas inspiradas na natureza e no nascimento de Jesus.",
      "Fachada da Paixão: muito diferente da anterior, apresenta formas angulares e esculturas dramáticas que representam os últimos momentos da vida de Cristo.",
      "Fachada da Glória: a grande fachada principal, ainda em desenvolvimento, que representa o caminho para Deus.",
      "Interior da basílica: observar as colunas que se ramificam como árvores, criando a sensação de estar dentro de uma floresta.",
      "Vitrais: a luz muda de cor ao longo do dia. Os tons azuis e verdes predominam em uma área, enquanto os vermelhos e laranjas dominam a outra.",
      "Altar e abside: observar a estrutura central e os elementos escultóricos que envolvem o espaço religioso.",
      "Torres: quando incluídas no ingresso, permitem observar de perto a arquitetura exterior e ter vistas sobre a cidade.",
      "Museu da Sagrada Família: apresenta modelos, desenhos e explicações sobre o processo de construção e as ideias de Gaudí."
    ],
    "history": [
      "A construção começou em 1882, inicialmente sob a direção do arquiteto Francisco de Paula del Villar, que tinha concebido um projeto de igreja neogótica relativamente convencional.",
      "Em 1883, Antoni Gaudí assumiu o projeto e transformou completamente a sua concepção. Em vez de seguir a arquitetura religiosa tradicional, desenvolveu uma visão muito própria, inspirada na geometria, na natureza e na simbologia cristã.",
      "Gaudí acreditava que a natureza era a melhor fonte de inspiração arquitetônica. Por isso, desenhou colunas que se ramificam como árvores, estruturas que imitam formas naturais e superfícies que aproveitam a luz de maneiras muito particulares.",
      "O arquiteto dedicou os últimos anos da sua vida quase exclusivamente à basílica. Chegou a se instalar no canteiro de obras e acompanhava pessoalmente os trabalhos. Em 1926, morreu depois de ser atropelado por um bonde, quando a igreja ainda estava longe de estar concluída.",
      "Quando morreu, apenas uma parte do projeto estava construída. Deixou desenhos, modelos e indicações para orientar os arquitetos que continuariam a obra.",
      "A construção foi interrompida durante a Guerra Civil Espanhola, quando parte dos modelos e documentos originais foi destruída. O projeto teve de ser reconstruído a partir dos materiais que sobreviveram.",
      "A Sagrada Família é financiada principalmente por meio de doações, ingressos e outras receitas próprias. A sua construção atravessou gerações e continua sendo um dos projetos arquitetônicos mais ambiciosos do mundo.",
      "Em 2005, a parte da obra de Gaudí foi reconhecida como Patrimônio Mundial da UNESCO. Em 2010, a igreja foi consagrada pelo Papa Bento XVI e passou a ter o status de basílica."
    ],
    "website": "https://sagradafamilia.org/en/tickets"
  },
  {
    "n": 2,
    "id": "park-guell",
    "name": "Park Güell",
    "category": "icones",
    "themes": [
      "arquitetura",
      "parques",
      "mirantes"
    ],
    "lat": 41.4136,
    "lng": 2.1528,
    "priceTag": "≈ €18 · zonas gratuitas",
    "nearby": [
      "gracia",
      "bunkers-del-carmel",
      "sant-pau"
    ],
    "description": [
      "O Park Güell é um dos espaços mais originais de Barcelona. Situado numa colina, combina jardins, arquitetura, esculturas, mosaicos coloridos e vistas panorâmicas sobre a cidade.",
      "É um dos melhores lugares para compreender a imaginação de Gaudí e a sua capacidade de integrar arquitetura e natureza."
    ],
    "cost": [
      {
        "list": [
          "Zona monumental: aproximadamente €18 por adulto.",
          "Existem áreas do parque com acesso gratuito.",
          "Os preços e as condições de acesso podem variar."
        ]
      }
    ],
    "booking": [
      {
        "p": "Recomenda-se comprar ingresso antecipadamente no [site oficial do Park Güell](https://parkguell.barcelona/en/buy-tickets)."
      }
    ],
    "see": [
      "Escadaria principal: a entrada monumental do parque, com fontes e esculturas.",
      "El Drac: a famosa salamandra coberta de mosaicos coloridos, provavelmente uma das imagens mais conhecidas de Barcelona.",
      "Sala Hipóstila: espaço com 86 colunas que sustentam a grande praça superior. Foi originalmente pensado como mercado do condomínio.",
      "Plaça de la Natura: uma grande esplanada com um banco ondulado revestido de mosaicos.",
      "Banco de trencadís: percorrer o banco e observar os diferentes padrões, cores e formas.",
      "Viadutos de pedra: caminhos elevados que atravessam a vegetação e parecem fazer parte da própria montanha.",
      "Casa-Museu Gaudí: antiga residência do arquiteto, onde viveu durante vários anos. A entrada pode exigir ingresso separado.",
      "Mirantes: aproveitar as vistas sobre Barcelona, especialmente em dias de boa visibilidade."
    ],
    "history": [
      "O parque nasceu de uma ideia do empresário Eusebi Güell, um dos grandes mecenas de Antoni Gaudí.",
      "No início do século XX, Güell pretendia criar um condomínio privado inspirado no conceito inglês de cidade-jardim. A ideia era construir uma comunidade residencial exclusiva, onde famílias abastadas pudessem viver rodeadas de natureza, longe da agitação do centro da cidade.",
      "Gaudí foi encarregado de desenhar o projeto, que incluía casas, caminhos, espaços comuns, sistemas de drenagem e infraestruturas.",
      "O projeto tinha um componente bastante inovador para a época: em vez de adaptar a montanha a um loteamento convencional, Gaudí procurou integrar as construções no terreno natural. Os caminhos e viadutos acompanham a inclinação da colina e utilizam materiais que parecem pertencer à paisagem.",
      "No entanto, o empreendimento não teve sucesso comercial. A localização, a distância do centro e o modelo residencial exclusivo não atraíram compradores suficientes. Apenas algumas casas foram construídas.",
      "O próprio Gaudí comprou uma das casas do empreendimento e viveu lá entre 1906 e 1925. Atualmente, essa casa funciona como museu.",
      "Em 1926, o espaço foi adquirido pela prefeitura e transformado em um parque público.",
      "A grande ironia é que aquilo que começou como um condomínio privado acabou se tornando um dos espaços públicos mais visitados de Barcelona."
    ],
    "website": "https://parkguell.barcelona/en/buy-tickets"
  },
  {
    "n": 3,
    "id": "passeig-de-gracia",
    "name": "Passeig de Gràcia",
    "category": "icones",
    "themes": [
      "arquitetura",
      "historia"
    ],
    "lat": 41.3926,
    "lng": 2.164,
    "areaNote": "Ponto representativo: a meio da avenida",
    "priceTag": "Gratuito",
    "nearby": [
      "casa-batllo",
      "la-pedrera",
      "gracia"
    ],
    "description": [
      "Uma das avenidas mais elegantes e importantes de Barcelona. É conhecida pelos edifícios modernistas, hotéis históricos, lojas de luxo e algumas das obras mais famosas de Gaudí.",
      "É também um excelente lugar para perceber como a burguesia catalã transformou a cidade durante o final do século XIX e início do século XX."
    ],
    "cost": [
      {
        "list": [
          "Passear pela avenida: gratuito.",
          "Visitas aos edifícios e museus: pagas."
        ]
      }
    ],
    "booking": [
      {
        "p": "Não é necessário reservar para passear. Para visitar Casa Batlló e La Pedrera, consultar os respectivos sites oficiais."
      }
    ],
    "see": [
      "Casa Batlló: observar a fachada colorida e os seus detalhes.",
      "La Pedrera: admirar a fachada ondulada e o terraço.",
      "Illa de la Discòrdia: conjunto de edifícios modernistas na mesma avenida, incluindo a Casa Batlló, a Casa Amatller e a Casa Lleó Morera.",
      "Casa Amatller: outro edifício modernista muito interessante, desenhado por Josep Puig i Cadafalch.",
      "Casa Lleó Morera: obra de Lluís Domènech i Montaner.",
      "Postes de luz e bancos históricos: observar os elementos de mobiliário urbano desenhados para a avenida.",
      "Fachadas dos edifícios: vale a pena olhar para cima e reparar nos detalhes das varandas, esculturas, vitrais e ornamentos.",
      "Passeio até a Plaça de Catalunya: uma das ligações mais agradáveis entre o Eixample e o centro histórico."
    ],
    "history": [
      "Até o século XIX, Barcelona estava essencialmente concentrada dentro das suas antigas muralhas medievais. O crescimento da população provocou graves problemas de moradia, saneamento e circulação.",
      "Em 1854, o governo autorizou a demolição das muralhas, abrindo caminho para a expansão da cidade.",
      "O engenheiro Ildefons Cerdà desenvolveu um plano urbanístico ambicioso, conhecido como Eixample, que previa uma cidade organizada em quarteirões regulares, ruas largas e cruzamentos com esquinas cortadas, os famosos chaflans.",
      "O Passeig de Gràcia já existia como caminho que ligava Barcelona à antiga vila de Gràcia, mas foi transformado numa avenida urbana de grande prestígio.",
      "A partir do final do século XIX, tornou-se o endereço preferido da burguesia catalã. As famílias mais ricas competiam para construir as residências mais originais e contratar os arquitetos mais inovadores.",
      "Foi neste contexto que o Modernismo catalão ganhou força. O movimento procurava romper com a arquitetura tradicional, utilizando novas técnicas, materiais, formas orgânicas e referências à natureza.",
      "O resultado é uma avenida que funciona quase como um museu de arquitetura ao ar livre."
    ]
  },
  {
    "n": 4,
    "id": "casa-batllo",
    "name": "Casa Batlló",
    "category": "icones",
    "themes": [
      "arquitetura"
    ],
    "lat": 41.3917,
    "lng": 2.1649,
    "priceTag": "≈ €30–35",
    "nearby": [
      "passeig-de-gracia",
      "la-pedrera",
      "la-rambla-boqueria"
    ],
    "description": [
      "Uma das obras mais famosas de Antoni Gaudí e um dos edifícios mais reconhecíveis de Barcelona. A fachada colorida, as formas onduladas e os interiores orgânicos fazem deste edifício uma experiência arquitetônica muito particular."
    ],
    "cost": [
      {
        "p": "A entrada começa aproximadamente nos €30–35 por adulto, dependendo da experiência escolhida."
      }
    ],
    "booking": [
      {
        "p": "Recomenda-se reservar antecipadamente no [site oficial da Casa Batlló](https://www.casabatllo.es/en/online-tickets/)."
      }
    ],
    "see": [
      "Fachada principal: observar os mosaicos de vidro e cerâmica, as varandas e as formas que lembram elementos naturais.",
      "Átrio de entrada: reparar na transição entre a rua e o interior da casa.",
      "Escadaria principal: uma estrutura curva que parece acompanhar o movimento da água.",
      "Pátio de luz: observar a distribuição das cores azuis e a forma como Gaudí controlou a entrada de luz natural.",
      "Salão principal: ver as janelas, os vitrais e os detalhes da carpintaria.",
      "Telhado: a sua forma é frequentemente associada às costas de um dragão.",
      "Chaminés: observar as formas escultóricas e os mosaicos.",
      "Elementos decorativos: portas, puxadores, tetos e mobiliário foram concebidos como parte de um conjunto arquitetônico coerente."
    ],
    "history": [
      "O edifício original foi construído em 1877, mas foi profundamente transformado por Gaudí entre 1904 e 1906, a pedido do industrial Josep Batlló.",
      "Batlló pretendia uma residência que demonstrasse o prestígio e a posição social da sua família. Em vez de demolir o edifício existente, Gaudí optou por uma transformação radical da estrutura e da decoração.",
      "A fachada é frequentemente interpretada como uma representação da lenda de São Jorge e do dragão, uma das histórias mais importantes da tradição catalã.",
      "Segundo esta interpretação, o telhado representa as costas do dragão, as varandas lembram crânios e a cruz no topo simboliza a lança de São Jorge.",
      "A casa é um exemplo da liberdade criativa de Gaudí. Praticamente não existem linhas retas nos espaços principais, e muitos elementos parecem inspirados em ossos, conchas, plantas e formas marinhas.",
      "Gaudí também pensou na funcionalidade: a organização dos pátios e das janelas permite distribuir a luz natural de forma mais uniforme pelos diferentes andares."
    ],
    "website": "https://www.casabatllo.es/en/online-tickets/"
  },
  {
    "n": 5,
    "id": "la-pedrera",
    "name": "La Pedrera (Casa Milà)",
    "category": "icones",
    "themes": [
      "arquitetura",
      "cultura"
    ],
    "lat": 41.3953,
    "lng": 2.1619,
    "priceTag": "≈ €29 ou mais",
    "nearby": [
      "passeig-de-gracia",
      "casa-batllo",
      "gracia"
    ],
    "description": [
      "Um dos edifícios mais impressionantes de Gaudí, situado no Passeig de Gràcia. É conhecido pela fachada de pedra ondulada, pelos pátios interiores e pelo terraço com chaminés escultóricas."
    ],
    "cost": [
      {
        "p": "A visita completa custa aproximadamente €29 ou mais por adulto, dependendo da modalidade."
      }
    ],
    "booking": [
      {
        "p": "Ingressos e horários no [site oficial da La Pedrera](https://lapedrera.com/en/)."
      }
    ],
    "see": [
      "Fachada exterior: observar a pedra ondulada e as varandas de ferro forjado.",
      "Pátio do Passeig de Gràcia: um dos grandes espaços interiores do edifício, concebido para distribuir luz.",
      "Pátio da Provença: outro espaço central que permite compreender a organização do edifício.",
      "Apartamento histórico: visitar uma representação de uma residência burguesa do início do século XX.",
      "Sótão: observar a estrutura de arcos de tijolo, inspirada em formas naturais.",
      "Terraço: o grande destaque da visita, com chaminés, torres de ventilação e estruturas escultóricas.",
      "Exposições: o edifício acolhe também exposições e atividades culturais."
    ],
    "history": [
      "La Pedrera foi construída entre 1906 e 1912 para o empresário Pere Milà e a sua esposa, Roser Segimon.",
      "O projeto provocou alguma polêmica na época. A sua fachada irregular e pouco convencional contrastava fortemente com os edifícios tradicionais do Passeig de Gràcia.",
      "O nome popular La Pedrera significa «a pedreira» e surgiu como uma referência à aparência da fachada de pedra.",
      "Gaudí desenhou o edifício com uma estrutura inovadora, utilizando pilares e uma organização estrutural que permitia uma maior liberdade na distribuição dos espaços interiores.",
      "O edifício não tem paredes estruturais convencionais separando todos os apartamentos, o que permitiu criar divisões mais flexíveis.",
      "O terraço é particularmente interessante porque as chaminés e estruturas de ventilação foram transformadas em esculturas. Muitas delas parecem figuras humanas, guerreiros ou formas abstratas.",
      "La Pedrera foi uma das últimas grandes obras civis de Gaudí antes de se dedicar quase exclusivamente à Sagrada Família."
    ],
    "website": "https://lapedrera.com/en/"
  },
  {
    "n": 6,
    "id": "barri-gotic",
    "name": "Bairro Gótico (Barri Gòtic)",
    "category": "centro",
    "themes": [
      "historia",
      "bairros"
    ],
    "lat": 41.3834,
    "lng": 2.1769,
    "areaNote": "Ponto representativo: centro do bairro",
    "priceTag": "Gratuito",
    "nearby": [
      "la-rambla-boqueria",
      "el-born",
      "santa-maria-del-mar"
    ],
    "description": [
      "O coração histórico de Barcelona. É um labirinto de ruas estreitas, pequenas praças, igrejas antigas, edifícios medievais e vestígios da antiga cidade romana.",
      "É uma das melhores zonas para explorar a pé, sem um itinerário demasiado rígido."
    ],
    "cost": [
      {
        "p": "Passear pelo bairro é gratuito. Algumas atrações, como a Catedral, têm entrada paga."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva para passear. Para visitar a Catedral, consultar o [site oficial](https://catedralbcn.org/)."
      }
    ],
    "see": [
      "Catedral de Barcelona: visitar o interior, o claustro e, quando disponível, os terraços.",
      "Plaça del Rei: uma das praças medievais mais importantes da cidade.",
      "MUHBA — Museu de História de Barcelona: conhecer os vestígios arqueológicos da antiga Barcino romana.",
      "Plaça Sant Jaume: observar as sedes do governo municipal e do governo da Catalunha.",
      "Plaça del Pi: uma praça muito agradável, junto à Basílica de Santa Maria del Pi.",
      "Pont del Bisbe: uma das passagens mais fotografadas do bairro.",
      "Vestígios das muralhas romanas: observar partes da antiga fortificação.",
      "Templo de Augusto: visitar as colunas romanas preservadas no interior de um edifício.",
      "Ruas medievais: perder algum tempo explorando as pequenas ruas e descobrir pátios, lojas e praças."
    ],
    "history": [
      "A história de Barcelona começa muito antes da Idade Média.",
      "Por volta do século I a.C., os romanos estabeleceram a cidade de Barcino numa pequena elevação próxima do mar, numa localização estratégica para o comércio e a defesa.",
      "A cidade romana era relativamente pequena e tinha uma estrutura organizada em torno de duas ruas principais, o cardo e o decumanus. Era protegida por muralhas e possuía templos, edifícios administrativos e espaços comerciais.",
      "Ainda hoje é possível encontrar vestígios dessa cidade dentro do Bairro Gótico. Um dos exemplos mais interessantes são as quatro colunas do antigo Templo de Augusto, escondidas no interior de um edifício.",
      "Com o fim do Império Romano, Barcelona passou por diferentes fases de domínio visigótico e muçulmano, até se tornar um importante centro cristão medieval.",
      "Durante a Idade Média, Barcelona ganhou grande importância comercial e política. A cidade tornou-se um dos centros da Coroa de Aragão, uma união política que desenvolveu uma extensa rede de comércio no Mediterrâneo.",
      "Foi nesta época que surgiram muitos dos edifícios góticos que ainda hoje caracterizam o centro histórico.",
      "Uma curiosidade importante: apesar do nome, nem tudo no Bairro Gótico é verdadeiramente medieval. Algumas ruas, fachadas e elementos arquitetônicos foram restaurados ou reconstruídos durante o século XIX e início do século XX, numa tentativa de recuperar e valorizar a imagem histórica da cidade."
    ],
    "website": "https://catedralbcn.org/"
  },
  {
    "n": 7,
    "id": "el-born",
    "name": "El Born",
    "category": "centro",
    "themes": [
      "bairros",
      "historia",
      "gastronomia"
    ],
    "lat": 41.3851,
    "lng": 2.183,
    "areaNote": "Ponto representativo: Passeig del Born",
    "priceTag": "Gratuito",
    "nearby": [
      "santa-maria-del-mar",
      "parc-de-la-ciutadella",
      "barri-gotic"
    ],
    "description": [
      "Um dos bairros mais interessantes e charmosos de Barcelona. Combina ruas medievais, pequenas lojas, restaurantes, bares, galerias e espaços culturais.",
      "É um excelente lugar para passear, comer tapas e conhecer uma Barcelona mais descontraída."
    ],
    "cost": [
      {
        "p": "Passear pelo bairro é gratuito. Museus e algumas atrações têm entrada paga."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva para passear. Para museus e atrações culturais, consultar os respectivos sites."
      }
    ],
    "see": [
      "Basílica de Santa Maria del Mar: uma das igrejas góticas mais bonitas de Barcelona.",
      "Passeig del Born: uma das ruas históricas mais agradáveis do bairro.",
      "El Born Centre de Cultura i Memòria: antigo mercado que conserva vestígios arqueológicos da Barcelona anterior a 1714.",
      "Museu Picasso: uma das coleções mais importantes da juventude e formação artística de Picasso.",
      "Carrer de Montcada: rua histórica com antigos palácios aristocráticos.",
      "Parc de la Ciutadella: fica a poucos minutos a pé.",
      "Lojas, bares e restaurantes: o bairro é especialmente interessante no fim da tarde e à noite.",
      "Pequenas praças: aproveitar para parar em um bar com mesas ao ar livre e observar o ambiente."
    ],
    "history": [
      "El Born fazia parte da antiga zona comercial de Barcelona. Durante a Idade Média, era uma área muito movimentada, habitada por comerciantes, artesãos e trabalhadores ligados ao porto.",
      "A sua localização era estratégica, próxima do mar e das principais rotas comerciais da cidade.",
      "O bairro cresceu durante o período em que Barcelona se tornou um dos principais centros comerciais do Mediterrâneo. As ruas estreitas e os antigos palácios ainda conservam vestígios dessa prosperidade.",
      "Mas um dos acontecimentos mais importantes da sua história ocorreu durante a Guerra da Sucessão Espanhola.",
      "Entre 1701 e 1714, diferentes potências europeias disputaram a sucessão ao trono espanhol. Barcelona apoiou o pretendente Carlos de Áustria, enquanto Filipe V acabou vencendo a guerra.",
      "Em 1714, Barcelona caiu depois de um longo cerco. A derrota teve consequências políticas e institucionais profundas para a Catalunha, incluindo a perda de instituições e privilégios históricos.",
      "Para construir uma grande fortaleza militar, a Cidadela, uma parte significativa do bairro da Ribeira foi demolida e os seus habitantes foram deslocados.",
      "O antigo mercado do Born, construído no século XIX, foi posteriormente convertido num espaço cultural. Durante as obras foram descobertos vestígios arqueológicos de ruas e casas da Barcelona anterior à destruição de 1714.",
      "Hoje, El Born é simultaneamente um bairro histórico, um espaço de memória e uma das zonas mais animadas da cidade."
    ]
  },
  {
    "n": 8,
    "id": "santa-maria-del-mar",
    "name": "Basílica de Santa Maria del Mar",
    "category": "centro",
    "themes": [
      "arquitetura",
      "historia"
    ],
    "lat": 41.3838,
    "lng": 2.182,
    "priceTag": "Varia com a visita",
    "nearby": [
      "el-born",
      "barri-gotic",
      "parc-de-la-ciutadella"
    ],
    "description": [
      "Uma das igrejas góticas mais bonitas de Barcelona, situada no coração de El Born. É conhecida pela sua arquitetura elegante, pelas colunas altas e pelo interior extraordinariamente amplo."
    ],
    "cost": [
      {
        "p": "A entrada turística pode ser paga, dependendo do horário e do tipo de visita."
      }
    ],
    "booking": [
      {
        "p": "Consultar horários, visitas e ingressos no [site oficial](https://www.santamariadelmarbarcelona.org/)."
      }
    ],
    "see": [
      "Interior da basílica: observar a altura das colunas e a amplitude do espaço.",
      "Vitrais: reparar na luz natural que atravessa os diferentes painéis.",
      "Altar e capelas laterais: observar os elementos religiosos e artísticos.",
      "Fachada principal: admirar a arquitetura gótica e os detalhes escultóricos.",
      "Praça exterior: aproveitar para observar a relação entre a igreja e as ruas de El Born.",
      "Terraços e torres: quando disponíveis, oferecem uma perspectiva diferente sobre o bairro."
    ],
    "history": [
      "A construção começou em 1329 e foi financiada sobretudo pelos próprios habitantes e trabalhadores do bairro da Ribeira.",
      "Na época, Barcelona era uma cidade comercial muito importante, com uma população ligada ao comércio marítimo, à construção naval e ao trabalho portuário.",
      "Os chamados bastaixos, trabalhadores que transportavam grandes pedras das pedreiras até o local da construção, tiveram um papel fundamental na obra.",
      "A igreja foi construída em grande parte pela comunidade local, o que lhe confere um significado especial na história de Barcelona.",
      "Ao contrário de muitas igrejas medievais, Santa Maria del Mar apresenta uma grande unidade arquitetônica. O interior é amplo, relativamente simples e transmite uma sensação de leveza.",
      "A igreja ficou conhecida internacionalmente através do romance A Catedral do Mar, de Ildefonso Falcones, cuja narrativa se passa na Barcelona medieval e acompanha a construção do edifício."
    ],
    "website": "https://www.santamariadelmarbarcelona.org/"
  },
  {
    "n": 9,
    "id": "la-rambla-boqueria",
    "name": "La Rambla e Mercat de la Boqueria",
    "category": "centro",
    "themes": [
      "gastronomia",
      "bairros",
      "historia"
    ],
    "lat": 41.3817,
    "lng": 2.1717,
    "areaNote": "Ponto representativo: Mercat de la Boqueria",
    "priceTag": "Gratuito",
    "nearby": [
      "barri-gotic",
      "palau-de-la-musica",
      "casa-batllo"
    ],
    "description": [
      "A Rambla é o passeio mais famoso de Barcelona. Liga a Plaça de Catalunya ao Port Vell e é uma das zonas mais movimentadas da cidade.",
      "No meio do percurso encontra-se o Mercat de la Boqueria, um dos mercados gastronômicos mais conhecidos da Espanha."
    ],
    "cost": [
      {
        "list": [
          "Passear pela Rambla: gratuito.",
          "Visitar o mercado: gratuito.",
          "Consumo de comida e bebida: pago."
        ]
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva."
      }
    ],
    "see": [
      "Mercat de la Boqueria: explorar as bancas de frutas, legumes, peixe, carne, embutidos e produtos locais.",
      "Bancas gastronômicas: experimentar sucos, tapas, frutos do mar e outros produtos.",
      "Gran Teatre del Liceu: observar o edifício histórico da ópera.",
      "Pla de l'Os: ver o mosaico de Joan Miró no pavimento da Rambla.",
      "Font de Canaletes: uma fonte tradicional, famosa entre os torcedores do FC Barcelona.",
      "Artistas de rua: a Rambla é historicamente associada a artistas, músicos e vendedores.",
      "Coluna de Colombo: no final do passeio, junto ao porto.",
      "Port Vell: continuar o passeio até a zona marítima."
    ],
    "history": [
      "A Rambla nasceu sobre um antigo curso de água que corria junto às muralhas da cidade medieval. O próprio nome deriva de uma palavra de origem árabe relacionada com um leito de água.",
      "Com a expansão da cidade, a antiga zona foi sendo transformada num espaço de passeio, comércio e encontro social.",
      "Durante séculos, a Rambla foi um dos principais centros da vida pública de Barcelona. Ali se encontravam mercados, teatros, igrejas e edifícios importantes.",
      "A Boqueria começou como um mercado ao ar livre, com vendedores que se instalavam junto às antigas muralhas. O mercado atual foi inaugurado oficialmente em 1840 e desenvolveu-se como um dos grandes centros de abastecimento da cidade.",
      "O Gran Teatre del Liceu, inaugurado em 1847, tornou-se uma das principais instituições culturais de Barcelona e um dos teatros de ópera mais importantes da Espanha.",
      "A Rambla continua sendo um dos lugares mais movimentados da cidade, embora hoje tenha um forte componente turístico."
    ]
  },
  {
    "n": 10,
    "id": "palau-de-la-musica",
    "name": "Palau de la Música Catalana",
    "category": "centro",
    "themes": [
      "arquitetura",
      "cultura"
    ],
    "lat": 41.3876,
    "lng": 2.1753,
    "priceTag": "≈ €24",
    "nearby": [
      "barri-gotic",
      "el-born",
      "arc-de-triomf"
    ],
    "description": [
      "Uma das salas de concertos mais bonitas do mundo e um dos edifícios mais importantes do Modernismo catalão. É um espaço onde arquitetura, música, escultura e decoração se combinam de forma extraordinária."
    ],
    "cost": [
      {
        "p": "A visita guiada custa aproximadamente €24 por adulto. Os concertos têm preços variáveis."
      }
    ],
    "booking": [
      {
        "p": "Ingressos, visitas e programação no [site oficial do Palau de la Música](https://www.palaumusica.cat/en)."
      }
    ],
    "see": [
      "Sala de concertos: o grande destaque da visita.",
      "Vitral central: observar a enorme claraboia de vidro colorido suspensa no teto.",
      "Palco: reparar nas esculturas e elementos decorativos que representam a música.",
      "Colunas e mosaicos: observar a riqueza dos detalhes e das cores.",
      "Fachada: admirar as esculturas e a decoração exterior.",
      "Concerto: se houver oportunidade, assistir a um espetáculo é uma forma extraordinária de conhecer o edifício."
    ],
    "history": [
      "O Palau foi construído entre 1905 e 1908 pelo arquiteto Lluís Domènech i Montaner, para acolher o Orfeó Català, uma importante instituição coral fundada em 1891.",
      "O projeto nasceu num período em que a Catalunha vivia um forte movimento de recuperação cultural e linguística, conhecido como Renaixença.",
      "A música coral desempenhava um papel importante nesse movimento, ajudando a preservar e divulgar a língua, as tradições e a identidade cultural catalãs.",
      "O edifício foi concebido como um espaço de celebração da música e da cultura. A decoração combina referências à natureza, à música popular e à tradição catalã.",
      "Em 1997, foi classificado como Patrimônio Mundial da UNESCO, juntamente com o Hospital de Sant Pau, também projetado por Domènech i Montaner."
    ],
    "website": "https://www.palaumusica.cat/en"
  },
  {
    "n": 11,
    "id": "parc-de-la-ciutadella",
    "name": "Parc de la Ciutadella",
    "category": "parques",
    "themes": [
      "parques",
      "historia"
    ],
    "lat": 41.3882,
    "lng": 2.187,
    "areaNote": "Ponto representativo: centro do parque",
    "priceTag": "Gratuito",
    "nearby": [
      "arc-de-triomf",
      "el-born",
      "barceloneta"
    ],
    "description": [
      "Um dos parques mais bonitos e importantes de Barcelona. É ideal para caminhar, descansar, fazer um piquenique, alugar um barco ou simplesmente aproveitar um dia de sol."
    ],
    "cost": [
      {
        "p": "Entrada gratuita. O aluguel de barcos no lago tem custo próprio."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva para visitar o parque."
      }
    ],
    "see": [
      "Cascata Monumental: uma das estruturas mais impressionantes do parque, com esculturas e elementos decorativos.",
      "Lago: alugar um pequeno barco e passear pela água.",
      "Jardins: explorar os caminhos, árvores e espaços verdes.",
      "Parlamento da Catalunha: observar o edifício que ocupa parte do antigo complexo militar.",
      "Castell dels Tres Dragons: edifício modernista de Lluís Domènech i Montaner, originalmente concebido para a Exposição Universal de 1888.",
      "Esculturas e monumentos: descobrir as diferentes obras espalhadas pelo parque.",
      "Passeios e piqueniques: aproveitar o espaço como fazem os habitantes da cidade."
    ],
    "history": [
      "A história do parque está profundamente ligada à Guerra da Sucessão Espanhola.",
      "Em 1714, depois da queda de Barcelona, Filipe V mandou construir uma grande fortaleza militar para controlar a cidade. A construção da Cidadela obrigou à demolição de centenas de casas e ao deslocamento de muitos habitantes do bairro da Ribeira.",
      "Durante décadas, a fortaleza foi vista por parte da população como um símbolo da ocupação e do controle militar.",
      "No século XIX, cresceu a pressão popular para demolir a Cidadela e transformar o espaço num parque público.",
      "A fortaleza foi progressivamente desmontada e o terreno acabou sendo utilizado para a Exposição Universal de 1888.",
      "A exposição foi um momento importante na modernização de Barcelona. Foram construídos novos edifícios, melhoradas infraestruturas e criados espaços públicos.",
      "O parque que hoje conhecemos conserva alguns edifícios desse período, incluindo o Castell dels Tres Dragons e a Cascata Monumental."
    ]
  },
  {
    "n": 12,
    "id": "arc-de-triomf",
    "name": "Arc de Triomf",
    "category": "parques",
    "themes": [
      "arquitetura",
      "historia"
    ],
    "lat": 41.3911,
    "lng": 2.1806,
    "priceTag": "Gratuito",
    "nearby": [
      "parc-de-la-ciutadella",
      "passeig-de-sant-joan",
      "palau-de-la-musica"
    ],
    "description": [
      "Um dos monumentos mais reconhecíveis de Barcelona, construído em tijolo vermelho e situado entre o Passeig de Sant Joan e o Parc de la Ciutadella."
    ],
    "cost": [
      {
        "p": "Visita exterior gratuita."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva."
      }
    ],
    "see": [
      "O arco: observar a construção em tijolo e os seus detalhes escultóricos.",
      "Relevos da fachada: representam temas como a indústria, a agricultura, o comércio e as artes.",
      "Passeio de pedestres: caminhar pela avenida que liga o arco ao parque.",
      "Fotografias: é um dos locais mais interessantes para fotografar a arquitetura monumental da cidade."
    ],
    "history": [
      "O Arc de Triomf foi construído como entrada principal da Exposição Universal de 1888, realizada em Barcelona.",
      "O projeto foi desenvolvido pelo arquiteto Josep Vilaseca i Casanovas e distingue-se dos arcos triunfais tradicionais pela utilização de tijolo vermelho e elementos decorativos de inspiração mudéjar.",
      "Ao contrário de outros arcos europeus, não foi criado para celebrar uma vitória militar. A sua função era receber os visitantes de uma exposição internacional dedicada à indústria, à ciência, à cultura e ao progresso.",
      "A exposição de 1888 foi um momento decisivo para Barcelona, que procurava se afirmar como uma cidade moderna e aberta ao mundo.",
      "O arco tornou-se um dos símbolos dessa ambição."
    ]
  },
  {
    "n": 13,
    "id": "passeig-de-sant-joan",
    "name": "Passeig de Sant Joan",
    "category": "parques",
    "themes": [
      "bairros",
      "parques"
    ],
    "lat": 41.3985,
    "lng": 2.1711,
    "areaNote": "Ponto representativo: a meio da avenida",
    "priceTag": "Gratuito",
    "nearby": [
      "arc-de-triomf",
      "sagrada-familia",
      "gracia"
    ],
    "description": [
      "Uma das avenidas mais agradáveis de Barcelona, com árvores, mesas ao ar livre, cafés e espaços amplos para caminhar. Liga a zona do Arc de Triomf ao bairro de Gràcia."
    ],
    "cost": [
      {
        "p": "Gratuito."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva."
      }
    ],
    "see": [
      "Caminhar pela avenida arborizada.",
      "Aproveitar as mesas ao ar livre e os cafés.",
      "Observar os edifícios e as fachadas do Eixample.",
      "Descobrir pequenas praças e jardins.",
      "Fazer o percurso entre o Arc de Triomf e Gràcia.",
      "Parar para comer ou tomar uma bebida em um dos muitos terraços."
    ],
    "history": [
      "O Passeig de Sant Joan faz parte da transformação urbana de Barcelona durante o século XIX.",
      "Com a demolição das antigas muralhas e o desenvolvimento do plano de expansão do Eixample, a cidade começou a crescer para fora do seu centro histórico.",
      "As novas avenidas foram concebidas para melhorar a circulação, criar espaços públicos e proporcionar melhores condições de vida.",
      "O Passeig de Sant Joan foi pensado como uma avenida ampla, com árvores, calçadas e espaço para atividades sociais.",
      "Hoje é um bom exemplo de uma Barcelona menos concentrada no turismo. É uma avenida muito utilizada pelos próprios habitantes e particularmente agradável para passear."
    ]
  },
  {
    "n": 14,
    "id": "barceloneta",
    "name": "Barceloneta",
    "category": "parques",
    "themes": [
      "bairros",
      "parques",
      "gastronomia"
    ],
    "lat": 41.3793,
    "lng": 2.1898,
    "areaNote": "Ponto representativo: centro do bairro",
    "priceTag": "Gratuito",
    "nearby": [
      "parc-de-la-ciutadella",
      "santa-maria-del-mar",
      "el-born"
    ],
    "description": [
      "O bairro marítimo mais conhecido de Barcelona, com praia, calçadão à beira-mar, restaurantes de peixe e frutos do mar e ruas estreitas que conservam o ambiente de uma antiga comunidade pesqueira."
    ],
    "cost": [
      {
        "p": "Passear pelo bairro e pela praia é gratuito."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva para visitar. Para restaurantes, depende do estabelecimento."
      }
    ],
    "see": [
      "Praia da Barceloneta: uma das praias urbanas mais conhecidas da cidade.",
      "Calçadão à beira-mar: caminhar junto ao Mediterrâneo.",
      "Ruas do bairro antigo: explorar as pequenas ruas e os edifícios tradicionais.",
      "Restaurantes de peixe e frutos do mar: experimentar a gastronomia marítima.",
      "Port Vell: continuar o passeio até a zona do porto antigo.",
      "Escultura de Frank Gehry: observar a grande escultura metálica em forma de peixe, junto à zona do porto olímpico.",
      "Hotel W: um dos edifícios mais reconhecíveis da frente marítima."
    ],
    "history": [
      "A Barceloneta foi construída no século XVIII, numa área de terrenos conquistados ao mar, para acolher pescadores e trabalhadores ligados ao porto.",
      "O bairro foi planejado como uma zona residencial popular, com ruas estreitas e edifícios de dimensões relativamente pequenas.",
      "Durante muito tempo, a sua identidade esteve ligada à pesca, à construção naval e à atividade portuária.",
      "No século XX, a zona sofreu várias transformações, mas a mudança mais importante ocorreu nos preparativos para os Jogos Olímpicos de 1992.",
      "Antes dos Jogos, Barcelona tinha uma frente marítima muito industrial, com instalações portuárias e zonas pouco acessíveis à população.",
      "A cidade aproveitou o evento para renovar o litoral, criar praias urbanas e abrir novamente Barcelona ao Mediterrâneo.",
      "Hoje, a Barceloneta combina a memória do antigo bairro de pescadores com a nova identidade turística e cosmopolita da cidade."
    ]
  },
  {
    "n": 15,
    "id": "gracia",
    "name": "Gràcia",
    "category": "parques",
    "themes": [
      "bairros",
      "gastronomia"
    ],
    "lat": 41.4002,
    "lng": 2.1576,
    "areaNote": "Ponto representativo: Plaça de la Vila de Gràcia",
    "priceTag": "Gratuito",
    "nearby": [
      "park-guell",
      "la-pedrera",
      "passeig-de-gracia"
    ],
    "description": [
      "Um dos bairros com mais personalidade de Barcelona. Tem pequenas praças, cafés, restaurantes, lojas independentes e um ambiente mais local e descontraído.",
      "É um ótimo lugar para passar algumas horas sem um plano muito definido."
    ],
    "cost": [
      {
        "p": "Gratuito para passear."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva."
      }
    ],
    "see": [
      "Plaça del Sol: uma das praças mais animadas do bairro, especialmente no fim da tarde.",
      "Plaça de la Vila de Gràcia: observar a torre do relógio e os edifícios históricos.",
      "Plaça de la Virreina: uma praça muito agradável, rodeada de cafés.",
      "Ruas comerciais: descobrir lojas independentes, pequenas galerias e restaurantes.",
      "Bares e mesas ao ar livre: aproveitar o ambiente local.",
      "Festa Major de Gràcia: se a visita acontecer em agosto, vale a pena conhecer a famosa festa popular e as ruas decoradas."
    ],
    "history": [
      "Gràcia foi durante muito tempo uma vila independente, separada de Barcelona por campos agrícolas e terrenos abertos.",
      "O crescimento industrial e demográfico de Barcelona aproximou progressivamente as duas localidades, mas Gràcia manteve uma identidade muito própria.",
      "Em 1897, foi incorporada oficialmente na cidade, juntamente com outros municípios da região.",
      "Apesar da integração, continuou sendo conhecida pelo seu ambiente de bairro, pelas associações culturais, pelos movimentos populares e pelas festas tradicionais.",
      "A Festa Major de Gràcia é uma das mais conhecidas da Catalunha. Todos os anos, os habitantes decoram as ruas com temas diferentes, utilizando materiais reciclados e estruturas construídas coletivamente.",
      "É uma das melhores zonas para experimentar uma Barcelona mais cotidiana, longe dos grandes circuitos turísticos."
    ]
  },
  {
    "n": 16,
    "id": "montjuic",
    "name": "Montjuïc",
    "category": "montjuic",
    "themes": [
      "parques",
      "historia",
      "mirantes",
      "desporto"
    ],
    "lat": 41.3636,
    "lng": 2.158,
    "areaNote": "Ponto representativo: centro da colina",
    "priceTag": "Gratuito · atrações pagas",
    "nearby": [
      "placa-espanya-mnac",
      "mirador-de-lalcalde",
      "la-rambla-boqueria"
    ],
    "description": [
      "Uma grande colina junto ao porto, com jardins, museus, instalações esportivas, um castelo e alguns dos melhores mirantes de Barcelona.",
      "É uma zona que merece várias horas de visita, pois concentra atrações de diferentes períodos da história da cidade."
    ],
    "cost": [
      {
        "list": [
          "Passear pelos jardins e espaços públicos: gratuito.",
          "Castelo, museus, teleférico e outras atrações: pagos.",
          "Os preços variam conforme a atividade."
        ]
      }
    ],
    "booking": [
      {
        "p": "Para museus, castelo e teleférico, consultar os respectivos sites oficiais. Informação do castelo em [Castell de Montjuïc](https://ajuntament.barcelona.cat/castelldemontjuic/en)."
      }
    ],
    "see": [
      "Castelo de Montjuïc: visitar a antiga fortaleza e conhecer a sua história militar.",
      "Anel Olímpico: explorar os espaços construídos para os Jogos Olímpicos de 1992.",
      "Estádio Olímpico Lluís Companys: conhecer o estádio que recebeu importantes eventos esportivos.",
      "Palau Sant Jordi: observar a grande arena projetada pelo arquiteto japonês Arata Isozaki.",
      "Fundação Joan Miró: visitar uma das principais coleções dedicadas ao artista catalão.",
      "Jardins de Montjuïc: explorar os diferentes jardins e zonas verdes.",
      "Teleférico: subir ou descer a montanha com vista para o porto e a cidade.",
      "Mirador de l'Alcalde: aproveitar a vista para o porto.",
      "MNAC: visitar o Museu Nacional de Arte da Catalunha.",
      "Poble Espanyol: conhecer um espaço que reproduz diferentes estilos de arquitetura espanhola."
    ],
    "history": [
      "Montjuïc sempre teve uma importância estratégica para Barcelona devido à sua posição elevada sobre o porto e a cidade.",
      "O nome é geralmente associado à expressão «Monte dos Judeus», possivelmente devido à existência histórica de um cemitério judaico na montanha.",
      "Durante séculos, a colina foi utilizada como ponto de vigilância e defesa. A posição permitia controlar o porto e observar os movimentos de embarcações.",
      "O castelo começou a se desenvolver como fortificação no século XVII, num período de conflitos militares entre Espanha e França. Ao longo dos séculos, foi ampliado e utilizado como instalação militar, prisão e local de repressão política.",
      "Em diferentes momentos da história, o castelo foi utilizado para bombardear a própria cidade. Esta relação entre a fortaleza e a população de Barcelona tornou Montjuïc um lugar particularmente simbólico.",
      "No século XX, a montanha passou por duas grandes transformações.",
      "A primeira ocorreu em 1929, quando Barcelona organizou a Exposição Internacional. Foram construídos novos edifícios, jardins e espaços monumentais, incluindo o atual edifício do MNAC.",
      "A segunda grande transformação aconteceu com os Jogos Olímpicos de 1992. Montjuïc recebeu importantes instalações esportivas e foi profundamente renovado.",
      "Hoje, a montanha combina história militar, arquitetura, cultura, esporte, jardins e vistas panorâmicas."
    ],
    "website": "https://ajuntament.barcelona.cat/castelldemontjuic/en"
  },
  {
    "n": 17,
    "id": "placa-espanya-mnac",
    "name": "Plaça d'Espanya e MNAC",
    "category": "montjuic",
    "themes": [
      "cultura",
      "arquitetura",
      "mirantes"
    ],
    "lat": 41.3685,
    "lng": 2.1534,
    "areaNote": "Ponto representativo: MNAC",
    "priceTag": "Praça gratuita · museu pago",
    "nearby": [
      "montjuic",
      "mirador-de-lalcalde",
      "camp-nou"
    ],
    "description": [
      "Uma das zonas monumentais mais impressionantes de Barcelona, situada aos pés de Montjuïc. É conhecida pelas duas torres venezianas, pela fonte monumental e pelo edifício do Museu Nacional de Arte da Catalunha."
    ],
    "cost": [
      {
        "list": [
          "Praça e espaços exteriores: gratuitos.",
          "Entrada no MNAC: paga, com tarifas especiais e dias de acesso gratuito."
        ]
      }
    ],
    "booking": [
      {
        "p": "Consultar horários, exposições e ingressos no [site oficial do MNAC](https://www.museunacional.cat/en)."
      }
    ],
    "see": [
      "Plaça d'Espanya: observar a grande praça e a sua arquitetura monumental.",
      "Torres Venezianas: duas torres inspiradas nos campanários de Veneza.",
      "Fonte Mágica: verificar a programação de espetáculos de água, luz e música, que pode variar conforme a época e as condições de funcionamento.",
      "Avinguda de la Reina Maria Cristina: caminhar pela avenida monumental até o MNAC.",
      "MNAC: visitar as coleções de arte catalã.",
      "Terraço do MNAC: aproveitar uma das vistas panorâmicas mais bonitas de Barcelona.",
      "Poble Espanyol: visitar o recinto histórico próximo, com exemplos de arquitetura de diferentes regiões de Espanha."
    ],
    "history": [
      "A zona foi profundamente transformada para a Exposição Internacional de Barcelona de 1929.",
      "A exposição tinha como objetivo mostrar o desenvolvimento industrial, cultural e arquitetônico da cidade e reforçar a sua posição internacional.",
      "O edifício do atual MNAC foi construído como Palácio Nacional para o evento. A sua arquitetura monumental foi inspirada nos grandes palácios e edifícios cerimoniais.",
      "O museu abriga uma das coleções mais importantes de arte catalã, especialmente a sua coleção de pintura românica, considerada uma das mais relevantes do mundo.",
      "A fonte monumental, as torres e a avenida que conduz ao museu foram concebidas como parte de um grande eixo visual e cerimonial.",
      "A zona continua sendo um dos melhores lugares para compreender a ambição de Barcelona de se afirmar como uma grande capital europeia."
    ],
    "website": "https://www.museunacional.cat/en"
  },
  {
    "n": 18,
    "id": "bunkers-del-carmel",
    "name": "Bunkers del Carmel (Turó de la Rovira)",
    "category": "montjuic",
    "themes": [
      "mirantes",
      "historia"
    ],
    "lat": 41.4193,
    "lng": 2.1617,
    "priceTag": "Gratuito",
    "nearby": [
      "park-guell",
      "sant-pau",
      "gracia"
    ],
    "description": [
      "Um dos melhores mirantes de Barcelona, com uma vista panorâmica de praticamente toda a cidade. É particularmente popular no fim da tarde e ao pôr do sol."
    ],
    "cost": [
      {
        "p": "Gratuito."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva. O acesso e os horários podem estar sujeitos a restrições municipais."
      }
    ],
    "see": [
      "Vista panorâmica: observar Barcelona desde as montanhas até o mar.",
      "Sagrada Família: identificar a basílica no meio do Eixample.",
      "Eixample: observar a organização geométrica dos quarteirões desenhados por Cerdà.",
      "Porto e Mediterrâneo: entender a relação entre a cidade e o mar.",
      "Estruturas militares: visitar os vestígios das antigas posições antiaéreas.",
      "Pôr do sol: é um dos lugares mais populares para assistir ao final do dia."
    ],
    "history": [
      "Durante a Guerra Civil Espanhola, Barcelona foi alvo de vários bombardeios aéreos, especialmente entre 1937 e 1939.",
      "Em 1937, foi instalada no Turó de la Rovira uma bateria antiaérea para defender a cidade dos ataques aéreos. A posição elevada permitia uma visão ampla sobre Barcelona e os seus arredores.",
      "Depois da guerra, a zona passou por uma transformação social importante.",
      "Durante as décadas seguintes, o local acolheu um bairro de habitações informais, construídas por famílias que chegavam a Barcelona à procura de trabalho e melhores condições de vida.",
      "Muitas dessas famílias viviam em condições difíceis e construíram as suas próprias casas com materiais disponíveis.",
      "Com o tempo, as estruturas militares foram sendo abandonadas e o local se tornou um mirante muito popular.",
      "A sua história é interessante porque reúne três dimensões diferentes de Barcelona: a Guerra Civil, a imigração interna e o crescimento urbano do século XX."
    ]
  },
  {
    "n": 19,
    "id": "tibidabo",
    "name": "Tibidabo",
    "category": "montjuic",
    "themes": [
      "mirantes",
      "parques"
    ],
    "lat": 41.4221,
    "lng": 2.1189,
    "priceTag": "Exterior gratuito · parque pago",
    "nearby": [
      "park-guell",
      "bunkers-del-carmel",
      "gracia"
    ],
    "description": [
      "A montanha mais alta de Barcelona, com vistas impressionantes sobre a cidade, uma igreja monumental e um parque de diversões histórico.",
      "É uma das melhores opções para combinar paisagem, arquitetura e entretenimento."
    ],
    "cost": [
      {
        "list": [
          "Acesso à zona exterior e à igreja: pode ser gratuito.",
          "Parque de diversões: ingresso pago.",
          "Preços e condições variam conforme a época e as atrações disponíveis."
        ]
      }
    ],
    "booking": [
      {
        "p": "Consultar horários, ingressos e acessos no [site oficial do Tibidabo](https://www.tibidabo.cat/en)."
      }
    ],
    "see": [
      "Templo Expiatório do Sagrado Coração: visitar a igreja e observar a sua arquitetura.",
      "Cristo no topo: a escultura no ponto mais alto da igreja é um dos elementos mais reconhecíveis da montanha.",
      "Parque de diversões: experimentar as atrações, algumas das quais têm mais de um século.",
      "Mirantes: aproveitar a vista para Barcelona e o Mediterrâneo.",
      "Noria e atrações históricas: observar os equipamentos tradicionais do parque.",
      "Torre de Collserola: apreciar a torre de telecomunicações projetada por Norman Foster, visível na paisagem da montanha."
    ],
    "history": [
      "O Tibidabo começou a desenvolver-se como destino de lazer no final do século XIX, quando Barcelona crescia rapidamente e a população procurava novos espaços de passeio e entretenimento.",
      "Em 1901 abriu o parque de diversões, um dos mais antigos da Europa.",
      "Na época, a subida à montanha já era uma experiência especial. Foram desenvolvidas infraestruturas de transporte para facilitar o acesso e transformar o Tibidabo num destino de fim de semana.",
      "O parque conserva algumas atrações históricas que ajudam a entender como era o entretenimento no início do século XX.",
      "No topo da montanha encontra-se o Templo Expiatório do Sagrado Coração, cuja construção começou em 1902 e terminou em 1961. A igreja é visível de muitos pontos da cidade.",
      "O nome Tibidabo vem do latim e significa «te darei». A expressão está associada a uma passagem bíblica em que o diabo promete oferecer a Jesus os reinos do mundo.",
      "A combinação de parque de diversões, igreja monumental e paisagem natural torna o Tibidabo um lugar bastante diferente das outras atrações da cidade."
    ],
    "website": "https://www.tibidabo.cat/en"
  },
  {
    "n": 20,
    "id": "mirador-de-lalcalde",
    "name": "Mirador de l'Alcalde",
    "category": "montjuic",
    "themes": [
      "mirantes",
      "parques"
    ],
    "lat": 41.3667,
    "lng": 2.1695,
    "priceTag": "Gratuito",
    "nearby": [
      "montjuic",
      "placa-espanya-mnac",
      "barceloneta"
    ],
    "description": [
      "Um mirante situado em Montjuïc, com uma vista muito bonita sobre o porto, a frente marítima e parte da cidade. É uma alternativa mais tranquila aos pontos panorâmicos mais concorridos."
    ],
    "cost": [
      {
        "p": "Gratuito."
      }
    ],
    "booking": [
      {
        "p": "Não é necessária reserva."
      }
    ],
    "see": [
      "Observar o porto de Barcelona e o Mediterrâneo.",
      "Passear pelos diferentes terraços ajardinados.",
      "Descobrir as fontes e elementos decorativos.",
      "Aproveitar as diferentes perspectivas da cidade.",
      "Combinar a visita com o Castelo de Montjuïc e outros jardins da montanha."
    ],
    "history": [
      "O mirante foi inaugurado em 1969 e recebeu o nome de Josep Maria de Porcioles, prefeito de Barcelona durante parte do período franquista.",
      "O espaço foi concebido como um conjunto de terraços ajardinados, aproveitando a inclinação natural de Montjuïc para criar diferentes perspectivas do porto.",
      "A sua organização combina jardins, fontes, escadarias e espaços de descanso.",
      "É um bom exemplo da forma como Barcelona aproveitou a geografia da montanha para criar espaços públicos de lazer e contemplação."
    ]
  },
  {
    "n": 21,
    "id": "sant-pau",
    "name": "Recinte Modernista de Sant Pau",
    "category": "outros",
    "themes": [
      "arquitetura",
      "historia"
    ],
    "lat": 41.4116,
    "lng": 2.1744,
    "priceTag": "≈ €17",
    "nearby": [
      "sagrada-familia",
      "park-guell",
      "bunkers-del-carmel"
    ],
    "description": [
      "Um antigo complexo hospitalar transformado num dos conjuntos arquitetônicos mais impressionantes de Barcelona. É uma visita particularmente interessante para quem gosta de arquitetura, história e patrimônio."
    ],
    "cost": [
      {
        "p": "A visita custa aproximadamente €17 por adulto, dependendo da modalidade."
      }
    ],
    "booking": [
      {
        "p": "Ingressos e horários no [site oficial do Recinte Modernista de Sant Pau](https://santpaubarcelona.org/en/)."
      }
    ],
    "see": [
      "Pavilhão da Administração: um dos edifícios mais monumentais do complexo.",
      "Pavilhões hospitalares: observar os diferentes edifícios e as suas fachadas decoradas.",
      "Jardins: entender como a vegetação fazia parte do projeto hospitalar.",
      "Mosaicos e vitrais: descobrir os detalhes decorativos inspirados na natureza e na tradição catalã.",
      "Corredores subterrâneos: conhecer a rede que ligava os diferentes pavilhões.",
      "Exposições: compreender a história do hospital e a sua evolução.",
      "Fachadas e esculturas: observar a riqueza de detalhes do conjunto arquitetônico."
    ],
    "history": [
      "O antigo Hospital de la Santa Creu, situado no centro histórico de Barcelona, já não tinha condições para responder às necessidades de uma cidade em forte crescimento.",
      "No final do século XIX, tornou-se evidente a necessidade de construir um novo hospital, com melhores condições sanitárias, mais espaço e instalações adaptadas aos avanços da medicina.",
      "O projeto foi financiado em grande parte através do legado do banqueiro Pau Gil, que deixou uma importante contribuição para a construção de um novo hospital.",
      "O arquiteto escolhido foi Lluís Domènech i Montaner, uma das figuras mais importantes do Modernismo catalão.",
      "A construção começou em 1902 e se prolongou durante várias décadas. O projeto previa vários pavilhões independentes, rodeados de jardins e ligados por corredores subterrâneos.",
      "Esta organização era bastante avançada para a época. Procurava melhorar a ventilação, a iluminação natural e a separação dos diferentes serviços hospitalares.",
      "O hospital funcionou neste local durante grande parte do século XX. Mais tarde, as instalações hospitalares foram transferidas para edifícios mais modernos e o complexo histórico foi restaurado.",
      "Em 1997, foi reconhecido como Patrimônio Mundial da UNESCO, juntamente com o Palau de la Música Catalana.",
      "É uma das melhores visitas para entender que o Modernismo catalão não se limitou a casas e igrejas: também transformou edifícios públicos e espaços dedicados à saúde."
    ],
    "website": "https://santpaubarcelona.org/en/"
  },
  {
    "n": 22,
    "id": "camp-nou",
    "name": "Camp Nou — FC Barcelona",
    "category": "outros",
    "themes": [
      "desporto",
      "cultura"
    ],
    "lat": 41.3809,
    "lng": 2.1228,
    "priceTag": "Preço variável",
    "nearby": [
      "placa-espanya-mnac",
      "montjuic",
      "tibidabo"
    ],
    "description": [
      "O estádio histórico do FC Barcelona, um dos clubes mais conhecidos e influentes do futebol mundial. Para os fãs de futebol, é uma visita especial, mesmo que não haja jogo."
    ],
    "cost": [
      {
        "p": "Os preços variam conforme a experiência disponível e as áreas abertas ao público."
      }
    ],
    "booking": [
      {
        "p": "Consultar ingressos, horários e condições no [site oficial do FC Barcelona](https://www.fcbarcelona.com/en/tickets/camp-nou-experience)."
      },
      {
        "p": "Atenção: o estádio está passando por uma grande remodelação, por isso a experiência de visita pode ser diferente da tradicional."
      }
    ],
    "see": [
      "Museu do FC Barcelona: conhecer a história do clube.",
      "Troféus: observar alguns dos títulos e conquistas mais importantes.",
      "História dos jogadores: descobrir a importância de figuras como Johan Cruyff, Ronaldinho, Xavi, Iniesta e Messi.",
      "Espaços do estádio: visitar as zonas que estiverem abertas ao público durante as obras.",
      "Experiência audiovisual: conhecer alguns dos momentos mais marcantes da história do clube."
    ],
    "history": [
      "O FC Barcelona foi fundado em 1899 por um grupo de jogadores liderados pelo suíço Hans Gamper, conhecido na Catalunha como Joan Gamper.",
      "Desde cedo, o clube desenvolveu uma relação muito forte com a identidade cultural catalã.",
      "Durante a ditadura franquista, a utilização pública da língua e dos símbolos catalães foi restringida. Neste contexto, o FC Barcelona se tornou para muitos habitantes um dos espaços onde a identidade catalã continuava sendo expressa e celebrada.",
      "A expressão «Més que un club» — mais do que um clube — traduz precisamente esta dimensão social e cultural.",
      "O Camp Nou foi inaugurado em 1957, em uma época em que o clube crescia rapidamente e o antigo estádio já não tinha capacidade suficiente para receber os torcedores.",
      "Ao longo das décadas, se tornou um dos estádios mais conhecidos do mundo e recebeu grandes jogos, finais europeias e alguns dos jogadores mais importantes da história do futebol.",
      "Atualmente, está passando por uma remodelação profunda, destinada a modernizar as instalações e aumentar a capacidade e o conforto do estádio."
    ],
    "website": "https://www.fcbarcelona.com/en/tickets/camp-nou-experience"
  }
]
