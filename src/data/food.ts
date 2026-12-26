// Gerado por scripts/import-comida.py a partir de content/gastronomia-catala.md. Não editar à mão.
export type FoodItem = { name: string; text: string }
export type FoodEntry = { id: string; name: string; facts: { label: string; text: string; list: FoodItem[] }[]; notes: string[] }

export const foodIntro = [
  "A gastronomia catalã é uma parte essencial da identidade da região. Combina produtos do Mediterrâneo, tradições agrícolas do interior, cozinha de montanha e influências de séculos de comércio e contato com outras culturas.",
  "Não se trata apenas de provar pratos típicos. Muitos estão ligados a uma estação do ano, a uma festa popular ou a uma região específica. Há pratos que fazem parte de celebrações familiares, produtos que só se encontram na sua melhor época e tradições gastronômicas que justificam uma viagem por si só.",
  "Esta seção apresenta os pratos, produtos e bebidas que vale a pena conhecer, explicando sua origem, onde são mais característicos e quando experimentá-los."
]

export const dishes: (FoodEntry & { group: 'barcelona' | 'epoca' })[] = [
  {
    "id": "pa-amb-tomaquet",
    "name": "Pa amb tomàquet",
    "facts": [
      {
        "label": "O que é",
        "text": "Pão esfregado com tomate maduro, azeite e sal. Pode ser servido simples ou acompanhado por queijo, embutidos, presunto cru ou outros ingredientes.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha. É particularmente comum em Barcelona e faz parte de refeições cotidianas, cafés da manhã e aperitivos.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "A versão tradicional, em que o tomate é esfregado diretamente no pão."
          },
          {
            "name": "",
            "text": "Pão de qualidade, de preferência com uma casca consistente."
          },
          {
            "name": "",
            "text": "Azeite virgem extra e uma pitada de sal."
          },
          {
            "name": "",
            "text": "Acompanhá-lo com fuet, botifarra, queijo ou presunto cru."
          }
        ]
      }
    ],
    "notes": [],
    "group": "barcelona"
  },
  {
    "id": "vermut",
    "name": "Vermut — a hora do vermute",
    "facts": [
      {
        "label": "O que é",
        "text": "Vermute servido normalmente antes do almoço, acompanhado por pequenas porções de comida. Em Barcelona, ir tomar o vermute é também um ritual social.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Barcelona, especialmente nos bairros tradicionais e em zonas com cultura de bares históricos. Reus é outra localidade fortemente associada à tradição do vermute.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Tradicionalmente no fim da manhã, sobretudo no fim de semana.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Vermute tinto servido com gelo, azeitona e uma rodela de laranja."
          },
          {
            "name": "",
            "text": "Conservas, anchovas, berbigões, batatas chips e pequenas tapas."
          },
          {
            "name": "",
            "text": "A experiência de uma vermuteria tradicional, não apenas a bebida."
          }
        ]
      }
    ],
    "notes": [],
    "group": "barcelona"
  },
  {
    "id": "escalivada",
    "name": "Escalivada",
    "facts": [
      {
        "label": "O que é",
        "text": "Prato de legumes assados lentamente, sobretudo berinjela, pimentão e cebola, depois descascados e temperados com azeite.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "A textura macia e o sabor defumado dos legumes."
          },
          {
            "name": "",
            "text": "A versão servida sobre pão torrado."
          },
          {
            "name": "",
            "text": "Acompanhamentos de anchovas ou bacalhau."
          }
        ]
      }
    ],
    "notes": [],
    "group": "barcelona"
  },
  {
    "id": "botifarra-amb-mongetes",
    "name": "Botifarra amb mongetes",
    "facts": [
      {
        "label": "O que é",
        "text": "Uma combinação clássica de salsicha fresca catalã grelhada com feijão branco salteado.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha, particularmente em restaurantes de cozinha tradicional.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Botifarra grelhada na brasa."
          },
          {
            "name": "",
            "text": "Feijão branco bem cozido e salteado com alho e salsa."
          },
          {
            "name": "",
            "text": "A simplicidade do prato: bons ingredientes, sem necessidade de molhos elaborados."
          }
        ]
      }
    ],
    "notes": [],
    "group": "barcelona"
  },
  {
    "id": "bomba-de-la-barceloneta",
    "name": "Bomba de la Barceloneta",
    "facts": [
      {
        "label": "O que é",
        "text": "Uma bola de batata recheada com carne, empanada e frita, normalmente acompanhada por molho picante e aioli.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Barceloneta, bairro historicamente ligado à pesca e à vida marítima de Barcelona.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "O contraste entre o exterior crocante e o interior macio."
          },
          {
            "name": "",
            "text": "A combinação de molho picante e aioli."
          },
          {
            "name": "",
            "text": "A associação do prato à cultura popular do bairro."
          }
        ]
      }
    ],
    "notes": [],
    "group": "barcelona"
  },
  {
    "id": "crema-catalana",
    "name": "Crema catalana",
    "facts": [
      {
        "label": "O que é",
        "text": "Sobremesa de creme aromatizado com canela e casca de frutas cítricas, coberto por uma camada de açúcar caramelizado.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "A camada de açúcar quebradiça, caramelizada no momento."
          },
          {
            "name": "",
            "text": "O creme servido fresco."
          },
          {
            "name": "",
            "text": "A diferença em relação ao crème brûlée: a crema catalana é tradicionalmente aromatizada com canela e limão."
          }
        ]
      }
    ],
    "notes": [],
    "group": "barcelona"
  },
  {
    "id": "calcots-e-a-calcotada",
    "name": "Calçots e a calçotada",
    "facts": [
      {
        "label": "O que é",
        "text": "Calçots são cebolas jovens, compridas e doces, tradicionalmente assadas diretamente sobre chama viva até a camada exterior ficar carbonizada. Depois são descascadas à mão e mergulhadas em molho salvitxada ou romesco.",
        "list": []
      },
      {
        "label": "Origem",
        "text": "A tradição está particularmente ligada a Valls, na região de Alt Camp. A história popular atribui a descoberta dos calçots a um agricultor conhecido como Xat de Benaiges, no final do século XIX. O nome está associado ao ato de cobrir a base da planta com terra à medida que cresce.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Valls e Alt Camp são o território de referência. A tradição se espalhou por toda a Catalunha.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Normalmente entre novembro e abril, com maior concentração de calçotadas entre janeiro e março.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Os calçots assados diretamente sobre a chama."
          },
          {
            "name": "",
            "text": "O ritual de descascá-los e comer com as mãos."
          },
          {
            "name": "",
            "text": "O molho salvitxada, feito com ingredientes como tomate, alho, amêndoas, avelãs e ñora."
          },
          {
            "name": "",
            "text": "O uso do tradicional babador."
          },
          {
            "name": "",
            "text": "A refeição completa, que costuma incluir carnes grelhadas, botifarra, feijão branco, pão e vinho."
          }
        ]
      }
    ],
    "notes": [
      "Uma calçotada não é apenas uma refeição: é uma experiência social e gastronômica que pode ocupar várias horas."
    ],
    "group": "epoca"
  },
  {
    "id": "canelons-de-sant-esteve",
    "name": "Canelons de Sant Esteve",
    "facts": [
      {
        "label": "O que é",
        "text": "Canelones recheados de carne, cobertos com molho bechamel e queijo gratinado.",
        "list": []
      },
      {
        "label": "Origem",
        "text": "Tornaram-se uma tradição catalã associada ao dia de Sant Esteve, 26 de dezembro. Tradicionalmente eram preparados com a carne que sobrava da refeição de Natal. O prato, de origem italiana, se popularizou a partir dos restaurantes e da burguesia de Barcelona; se nasceu como prato de aproveitamento é ponto discutido entre historiadores.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Principalmente em 26 de dezembro, embora hoje sejam servidos durante todo o ano.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "O recheio tradicional de várias carnes."
          },
          {
            "name": "",
            "text": "O molho bechamel e a camada de queijo gratinado."
          },
          {
            "name": "",
            "text": "A ligação à tradição familiar do Natal catalão."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "escudella-i-carn-dolla",
    "name": "Escudella i carn d’olla",
    "facts": [
      {
        "label": "O que é",
        "text": "Um dos pratos mais tradicionais da cozinha catalã. É uma refeição de inverno preparada com caldo, legumes, carnes e diferentes embutidos.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha, especialmente durante o inverno e nas refeições de Natal.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Muito associada ao Natal, sobretudo ao almoço de 25 de dezembro.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "A sopa servida com galets, uma massa de grandes dimensões."
          },
          {
            "name": "",
            "text": "A pilota, uma espécie de almôndega grande de carne."
          },
          {
            "name": "",
            "text": "As carnes, legumes e embutidos cozidos no caldo."
          },
          {
            "name": "",
            "text": "A tradição de servir primeiro a sopa e depois as carnes e legumes."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "xato",
    "name": "Xató",
    "facts": [
      {
        "label": "O que é",
        "text": "Salada de escarola acompanhada por bacalhau, atum, anchovas e azeitonas, servida com um molho espesso feito com oleaginosas, alho, pão, azeite e outros ingredientes.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Região do Garraf e Penedès, particularmente Vilanova i la Geltrú, Sitges, Vilafranca del Penedès e El Vendrell.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Tradicionalmente no inverno, sobretudo entre janeiro e março.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "O molho xató, que distingue o prato."
          },
          {
            "name": "",
            "text": "A combinação de peixe salgado, escarola e azeitonas."
          },
          {
            "name": "",
            "text": "A ligação com as festas e encontros gastronômicos locais."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "faves-a-la-catalana",
    "name": "Faves a la catalana",
    "facts": [
      {
        "label": "O que é",
        "text": "Favas cozidas lentamente com ingredientes como botifarra negra, pancetta, alho, cebola, hortelã e ervas aromáticas.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha, especialmente em restaurantes de cozinha tradicional.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Primavera, quando as favas estão na época.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Favas frescas e tenras."
          },
          {
            "name": "",
            "text": "A combinação de botifarra negra e hortelã."
          },
          {
            "name": "",
            "text": "O molho resultante do cozimento lento."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "carxofes-a-la-brasa",
    "name": "Carxofes a la brasa",
    "facts": [
      {
        "label": "O que é",
        "text": "Alcachofras assadas na brasa, normalmente abertas e temperadas com azeite e sal.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Especialmente na região do Baix Llobregat, próxima de Barcelona, incluindo El Prat de Llobregat.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Outono, inverno e início da primavera, dependendo da colheita.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Alcachofras assadas inteiras."
          },
          {
            "name": "",
            "text": "As folhas exteriores tostadas e o coração macio."
          },
          {
            "name": "",
            "text": "A simplicidade do tempero."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "panellets-e-castanhas",
    "name": "Panellets e castanhas — Castanyada",
    "facts": [
      {
        "label": "O que é",
        "text": "Panellets são pequenos doces tradicionais feitos sobretudo com amêndoa e açúcar, frequentemente cobertos com pinhões. São consumidos juntamente com castanhas assadas e, às vezes, batata-doce.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Final de outubro e início de novembro, especialmente na noite de 31 de outubro e no dia de Todos os Santos.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Panellets de pinhões, a versão mais clássica."
          },
          {
            "name": "",
            "text": "Castanhas assadas vendidas nas ruas durante o outono."
          },
          {
            "name": "",
            "text": "A tradição da Castanyada, uma celebração familiar de outono."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "coca-de-sant-joan",
    "name": "Coca de Sant Joan",
    "facts": [
      {
        "label": "O que é",
        "text": "Bolo tradicional da noite de Sant Joan, que pode ser feito com fruta cristalizada, creme, pinhões ou uma cobertura de açúcar.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Em toda a Catalunha.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Noite de 23 para 24 de junho.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Coca de brioche com fruta cristalizada e pinhões."
          },
          {
            "name": "",
            "text": "Versões recheadas com creme."
          },
          {
            "name": "",
            "text": "A tradição de acompanhar a coca com cava durante a noite de Sant Joan."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  },
  {
    "id": "torro-de-agramunt-e-neules",
    "name": "Torró d’Agramunt e neules",
    "facts": [
      {
        "label": "O que são",
        "text": "Torró é um doce tradicional de amêndoas ou avelãs, mel e açúcar. As neules são bolachas finas e crocantes, enroladas em forma de tubo.",
        "list": []
      },
      {
        "label": "Onde provar",
        "text": "Agramunt, na província de Lleida, é especialmente conhecida pelo seu torró. Ambos são consumidos em toda a Catalunha durante o Natal.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Natal.",
        "list": []
      },
      {
        "label": "O que não perder",
        "text": "",
        "list": [
          {
            "name": "",
            "text": "Torró d’Agramunt, com amêndoas ou avelãs."
          },
          {
            "name": "",
            "text": "Neules, frequentemente servidas com cava ou acompanhadas de sobremesas."
          },
          {
            "name": "",
            "text": "A tradição de compartilhar estes doces nas refeições de Natal."
          }
        ]
      }
    ],
    "notes": [],
    "group": "epoca"
  }
]

export const foodRegions: FoodEntry[] = [
  {
    "id": "costa-brava-e-emporda",
    "name": "Costa Brava e Empordà",
    "facts": [
      {
        "label": "O que provar",
        "text": "",
        "list": [
          {
            "name": "Suquet de peix",
            "text": "guisado tradicional de peixe, preparado com batata, caldo e, às vezes, picada de oleaginosas."
          },
          {
            "name": "Arròs de Pals",
            "text": "arroz cultivado na região de Pals, utilizado em diferentes pratos tradicionais."
          },
          {
            "name": "Gamba de Palamós",
            "text": "camarão de grande qualidade, conhecido pela sua textura e sabor. Tem uma Marca de Garantia da confraria de pescadores de Palamós (não é DOP nem IGP)."
          },
          {
            "name": "Anxoves de l’Escala",
            "text": "anchovas conservadas em sal, uma das especialidades mais emblemáticas da região."
          },
          {
            "name": "Mar i muntanya",
            "text": "combinação de produtos do mar e da montanha, como frango com lagosta ou outros guisados."
          },
          {
            "name": "Bunyols de l’Empordà",
            "text": "pequenos doces fritos tradicionais, particularmente associados à Quaresma."
          }
        ]
      },
      {
        "label": "Onde procurar",
        "text": "Palamós, L’Escala, Pals, Cadaqués e outras localidades da Costa Brava.",
        "list": []
      }
    ],
    "notes": [
      "A cozinha desta região combina peixe e frutos do mar do Mediterrâneo com produtos agrícolas do interior. É uma das melhores expressões da chamada cozinha de mar e montanha."
    ]
  },
  {
    "id": "girona-e-interior",
    "name": "Girona e interior",
    "facts": [
      {
        "label": "O que provar",
        "text": "",
        "list": [
          {
            "name": "Xuixo de Girona",
            "text": "doce frito, recheado com creme e coberto com açúcar."
          },
          {
            "name": "Botifarra dolça",
            "text": "embutido doce tradicional da região de Girona."
          },
          {
            "name": "Fesols de Santa Pau",
            "text": "feijão branco pequeno e muito apreciado, produzido na região vulcânica de La Garrotxa."
          },
          {
            "name": "Coca de recapte",
            "text": "massa de pão coberta com legumes assados, como pimentão e berinjela, às vezes acompanhada de sardinha ou arenque. A tradição é sobretudo da região de Lleida."
          },
          {
            "name": "Maçãs de Girona",
            "text": "produto agrícola importante da região."
          },
          {
            "name": "Cozinha de caça e guisados",
            "text": "pratos tradicionais do interior, sobretudo nos meses frios."
          }
        ]
      },
      {
        "label": "Onde procurar",
        "text": "Girona, Santa Pau, Olot e La Garrotxa.",
        "list": []
      }
    ],
    "notes": [
      "A gastronomia de Girona combina cozinha de montanha, produtos agrícolas, embutidos, carnes e doces tradicionais."
    ]
  },
  {
    "id": "tarragona-e-camp-de-tarragona",
    "name": "Tarragona e Camp de Tarragona",
    "facts": [
      {
        "label": "O que provar",
        "text": "",
        "list": [
          {
            "name": "Romesco",
            "text": "molho feito com ingredientes como tomate, alho, oleaginosas, azeite e ñora."
          },
          {
            "name": "Cassola de romesco",
            "text": "prato de peixe ou frutos do mar preparado com molho romesco."
          },
          {
            "name": "Fideus rossejats",
            "text": "massa tostada antes de ser cozida em caldo de peixe."
          },
          {
            "name": "Arrossejat",
            "text": "arroz ou massa preparados para ganhar uma camada tostada."
          },
          {
            "name": "Calçots de Valls",
            "text": "uma das grandes tradições gastronômicas da região."
          },
          {
            "name": "Avelãs de Reus",
            "text": "produto agrícola tradicional, muito utilizado em doces e molhos."
          }
        ]
      },
      {
        "label": "Onde procurar",
        "text": "Tarragona, El Serrallo, Valls e Reus.",
        "list": []
      }
    ],
    "notes": [
      "A gastronomia de Tarragona combina cozinha marítima, produtos agrícolas do interior, oleaginosas e a tradição do romesco."
    ]
  },
  {
    "id": "terres-de-lebre-e-delta-do-ebro",
    "name": "Terres de l’Ebre e Delta do Ebro",
    "facts": [
      {
        "label": "O que provar",
        "text": "",
        "list": [
          {
            "name": "Arròs del Delta",
            "text": "arroz cultivado nos campos do Delta do Ebro."
          },
          {
            "name": "Arròs a banda",
            "text": "arroz cozido em caldo de peixe."
          },
          {
            "name": "Anguila",
            "text": "enguia, utilizada em diferentes pratos tradicionais."
          },
          {
            "name": "Clotxa",
            "text": "pão recheado com tomate, alho, cebola e sardinha ou arenque, típico das Terres de l’Ebre."
          },
          {
            "name": "Ostras e mexilhões",
            "text": "produzidos nas baías do Delta."
          },
          {
            "name": "Clementinas das Terres de l’Ebre",
            "text": "fruta muito associada à região."
          }
        ]
      },
      {
        "label": "Onde procurar",
        "text": "Deltebre, Amposta, Sant Carles de la Ràpita e zonas de produção do Delta.",
        "list": []
      }
    ],
    "notes": [
      "A gastronomia do Delta está profundamente ligada ao arroz, à pesca, à aquicultura e aos produtos do rio e do mar."
    ]
  },
  {
    "id": "lleida-e-ponent",
    "name": "Lleida e Ponent",
    "facts": [
      {
        "label": "O que provar",
        "text": "",
        "list": [
          {
            "name": "Cargols a la llauna",
            "text": "caracóis assados numa chapa metálica, normalmente temperados com sal, pimenta e azeite."
          },
          {
            "name": "Coca de recapte",
            "text": "massa de pão com legumes assados e outros ingredientes."
          },
          {
            "name": "Pera de Lleida",
            "text": "produto agrícola de grande importância na região."
          },
          {
            "name": "Produtos de caça e guisados",
            "text": "especialmente no interior e durante os meses frios."
          }
        ]
      },
      {
        "label": "Onde procurar",
        "text": "Lleida e localidades do interior da província. O Aplec del Caragol é uma celebração gastronômica particularmente importante.",
        "list": []
      }
    ],
    "notes": [
      "A cozinha de Lleida é conhecida por pratos substanciais, carnes, produtos agrícolas e tradições populares."
    ]
  },
  {
    "id": "pireneus-cerdanya-e-val-daran",
    "name": "Pireneus, Cerdanya e Val d’Aran",
    "facts": [
      {
        "label": "O que provar",
        "text": "",
        "list": [
          {
            "name": "Olla aranesa",
            "text": "sopa ou guisado substancial com carnes, legumes, feijão e massa."
          },
          {
            "name": "Trinxat de la Cerdanya",
            "text": "prato de batata e couve esmagadas e salteadas com alho e pancetta."
          },
          {
            "name": "Queijos de montanha",
            "text": "produzidos em diferentes vales dos Pireneus."
          },
          {
            "name": "Manteiga de l’Alt Urgell i la Cerdanya",
            "text": "produto com denominação de origem protegida."
          },
          {
            "name": "Embutidos e carnes curadas",
            "text": "muito presentes na gastronomia de montanha."
          },
          {
            "name": "Cogumelos",
            "text": "especialmente durante o outono."
          }
        ]
      },
      {
        "label": "Onde procurar",
        "text": "Vielha, La Seu d’Urgell, Puigcerdà e localidades dos Pireneus.",
        "list": []
      }
    ],
    "notes": [
      "A cozinha de montanha utiliza produtos locais, carnes, embutidos, queijos, cogumelos e pratos quentes adequados ao clima."
    ]
  }
]

export const products = {
  "intro": [
    "Além dos pratos, a Catalunha possui produtos agrícolas e alimentares de origem reconhecida, vários deles com denominação de origem ou indicação geográfica protegida (não todos os desta lista).",
    "Alguns dos mais interessantes:"
  ],
  "items": [
    {
      "name": "Azeite Les Garrigues",
      "text": "azeite de qualidade produzido na região de Lleida."
    },
    {
      "name": "Azeite Siurana",
      "text": "produzido sobretudo na região de Tarragona."
    },
    {
      "name": "Azeite Terra Alta",
      "text": "especialidade do sul da Catalunha."
    },
    {
      "name": "Avelã de Reus",
      "text": "oleaginosa tradicional do Camp de Tarragona."
    },
    {
      "name": "Fesols de Santa Pau",
      "text": "feijão branco de La Garrotxa."
    },
    {
      "name": "Mongeta del Ganxet",
      "text": "feijão branco de forma curva, muito apreciado na cozinha catalã."
    },
    {
      "name": "Arròs del Delta de l’Ebre",
      "text": "arroz produzido na região do Delta."
    },
    {
      "name": "Manteiga de l’Alt Urgell i la Cerdanya",
      "text": "produto tradicional dos Pireneus."
    },
    {
      "name": "Pera de Lleida",
      "text": "fruta de referência da região."
    },
    {
      "name": "Llonganissa de Vic",
      "text": "embutido curado tradicional de Vic."
    },
    {
      "name": "Calçot de Valls",
      "text": "produto associado à tradição da calçotada."
    },
    {
      "name": "Anxoves de l’Escala",
      "text": "anchovas conservadas em sal."
    },
    {
      "name": "Gamba de Palamós",
      "text": "fruto do mar de referência da Costa Brava."
    }
  ]
}

export const drinks: FoodEntry[] = [
  {
    "id": "cava",
    "name": "Cava",
    "facts": [
      {
        "label": "Onde",
        "text": "Especialmente na região do Penedès, incluindo Sant Sadurní d’Anoia.",
        "list": []
      },
      {
        "label": "O que fazer",
        "text": "Visitar uma vinícola, conhecer o processo de produção e provar diferentes estilos de cava.",
        "list": []
      }
    ],
    "notes": [
      "Vinho espumante produzido segundo o método tradicional, com segunda fermentação em garrafa."
    ]
  },
  {
    "id": "vinhos-catalaes",
    "name": "Vinhos catalães",
    "facts": [],
    "notes": [
      "A Catalunha possui várias regiões vinícolas reconhecidas.",
      "Algumas das mais importantes:",
      "- **DO Penedès:** vinhos brancos, tintos e base de produção de muitos cavas.",
      "- **DOQ Priorat:** vinhos de grande reputação, produzidos numa região montanhosa.",
      "- **DO Montsant:** região vinícola próxima do Priorat.",
      "- **DO Empordà:** vinhos da região de Girona e Costa Brava.",
      "- **DO Terra Alta:** conhecida pelos seus vinhos brancos, sobretudo de Garnacha Blanca.",
      "- **DO Alella:** pequena região vinícola perto de Barcelona.",
      "- **DO Conca de Barberà:** região com tradição vinícola no interior de Tarragona."
    ]
  },
  {
    "id": "vermute",
    "name": "Vermute",
    "facts": [
      {
        "label": "Onde",
        "text": "Barcelona e Reus são dois dos lugares mais associados à tradição.",
        "list": []
      }
    ],
    "notes": [
      "Bebida aromatizada com ervas e especiarias, muito associada ao aperitivo e à cultura dos bares catalães."
    ]
  },
  {
    "id": "ratafia",
    "name": "Ratafia",
    "facts": [
      {
        "label": "Onde",
        "text": "Especialmente na região de Girona e nas comarcas do interior.",
        "list": []
      },
      {
        "label": "Quando",
        "text": "Tradicionalmente preparado perto de Sant Joan, no final de junho.",
        "list": []
      }
    ],
    "notes": [
      "Licor tradicional feito a partir de nozes verdes, ervas, especiarias e álcool, com receitas que variam de família para família."
    ]
  }
]

export const sweets = {
  "intro": [
    "Além dos doces já mencionados, vale a pena conhecer:"
  ],
  "items": [
    {
      "name": "Mel i mató",
      "text": "queijo fresco de leite de cabra ou vaca servido com mel."
    },
    {
      "name": "Carquinyolis",
      "text": "biscoitos duros de amêndoa, frequentemente servidos com café ou vinho doce."
    },
    {
      "name": "Menjar blanc de Reus",
      "text": "sobremesa cremosa tradicional, preparada com amêndoa."
    },
    {
      "name": "Bunyols de l’Empordà",
      "text": "doces fritos tradicionais, especialmente associados à Quaresma."
    },
    {
      "name": "Xuixo de Girona",
      "text": "doce frito recheado com creme."
    },
    {
      "name": "Panellets",
      "text": "doces de amêndoa tradicionais de Todos os Santos."
    },
    {
      "name": "Coca de Sant Joan",
      "text": "bolo tradicional da noite de Sant Joan."
    },
    {
      "name": "Torró d’Agramunt",
      "text": "doce tradicional de amêndoa ou avelã."
    }
  ]
}

export const foodCalendar = {
  "intro": [
    "A gastronomia catalã acompanha as estações do ano. Alguns produtos e pratos são especialmente interessantes em determinadas épocas."
  ],
  "months": [
    {
      "month": "Janeiro",
      "text": "Calçots, xató, alcachofras e pratos de inverno"
    },
    {
      "month": "Fevereiro",
      "text": "Calçots, xató, favas e cozinha de inverno"
    },
    {
      "month": "Março",
      "text": "Calçots, favas, alcachofras e primeiros produtos da primavera"
    },
    {
      "month": "Abril",
      "text": "Favas, legumes da primavera, peixe e frutos do mar"
    },
    {
      "month": "Maio",
      "text": "Produtos da primavera, peixe e frutos do mar"
    },
    {
      "month": "Junho",
      "text": "Cerejas, coca de Sant Joan, cava e ratafia"
    },
    {
      "month": "Julho",
      "text": "Frutas de verão, peixe, frutos do mar e arroz"
    },
    {
      "month": "Agosto",
      "text": "Frutas de verão, arroz e cozinha mediterrânea"
    },
    {
      "month": "Setembro",
      "text": "Vindimas, vinho, cogumelos precoces e produtos de outono"
    },
    {
      "month": "Outubro",
      "text": "Cogumelos, castanhas e preparação da Castanyada"
    },
    {
      "month": "Novembro",
      "text": "Panellets, castanhas, cogumelos e início da época dos calçots"
    },
    {
      "month": "Dezembro",
      "text": "Escudella, canelons, torró, neules e pratos de Natal"
    }
  ]
}

export const experiences = [
  {
    "name": "Fazer uma calçotada em Valls",
    "text": "viver a tradição dos calçots no seu território de origem."
  },
  {
    "name": "Visitar uma adega de cava em Sant Sadurní d’Anoia",
    "text": "conhecer a produção e provar diferentes espumantes."
  },
  {
    "name": "Conhecer a tradição das anchovas em L’Escala",
    "text": "descobrir a produção e provar as anchovas locais."
  },
  {
    "name": "Provar arroz em Pals",
    "text": "conhecer a tradição de cultivo de arroz do Empordà."
  },
  {
    "name": "Explorar a gastronomia do Delta do Ebro",
    "text": "arroz, enguia, ostras e mexilhões."
  },
  {
    "name": "Experimentar cargols a la llauna em Lleida",
    "text": "conhecer uma das tradições gastronômicas mais fortes da região."
  },
  {
    "name": "Provar queijos e pratos de montanha nos Pireneus",
    "text": "descobrir a cozinha da Cerdanya e de Val d’Aran."
  },
  {
    "name": "Provar um xuixo em Girona",
    "text": "conhecer um dos doces mais emblemáticos da cidade."
  },
  {
    "name": "Fazer a hora do vermute em Barcelona",
    "text": "experimentar uma tradição social local."
  },
  {
    "name": "Visitar uma região de azeite",
    "text": "conhecer a produção de azeite em Les Garrigues, Siurana ou Terra Alta."
  }
]

export const firstTastes = {
  "intro": [
    "Se houver pouco tempo, estes são alguns dos sabores mais representativos para procurar:"
  ],
  "items": [
    "Pa amb tomàquet.",
    "Vermute com azeitonas e conservas.",
    "Calçots com salvitxada, na época.",
    "Botifarra amb mongetes.",
    "Escalivada.",
    "Xató.",
    "Suquet de peix.",
    "Anxoves de l’Escala.",
    "Gamba de Palamós.",
    "Arròs del Delta.",
    "Canelons de Sant Esteve, se a visita coincidir com o Natal.",
    "Xuixo de Girona.",
    "Crema catalana.",
    "Panellets, no outono.",
    "Coca de Sant Joan, em junho."
  ],
  "closing": [
    "**A ideia principal:** não limitar a gastronomia catalã a tapas e paella. A região tem pratos, produtos e tradições muito próprios, e muitos deles estão ligados a lugares e épocas específicas."
  ]
}

