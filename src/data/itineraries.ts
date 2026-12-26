export type Stop = {
  name: string
  lat: number
  lng: number
  /** Ficha do guia a que esta parada pertence */
  placeId: string
  photoId: string
  kind: 'principal' | 'opcional' | 'alternativa'
  /** exterior = gratuito, sem ingresso; interior = visita paga; ambos = funciona das duas maneiras */
  visit: 'exterior' | 'interior' | 'ambos'
  /** O roteiro propõe ver este lugar só por fora: não cabem todos os interiores. Vale para a viagem copiada no planejador e para a conta de ingressos. */
  fora?: true
  /** Estimativa de permanência */
  time: string
  text: string
  /** Como chegar aqui a partir da parada anterior */
  leg?: { mode: 'pe' | 'transporte'; note?: string }
  /** Pausa sugerida depois desta parada */
  pause?: { label: string; text: string }
}

export type Itinerary = {
  day: number
  title: string
  theme: string
  description: string
  duration: string
  advice: string
  photoId: string
  stops: Stop[]
}

// Os tempos são estimativas editoriais, não horários. Percursos a pé: src/data/routes.json (npm run routes).
export const itineraries: Itinerary[] = [
  {
    day: 1,
    title: 'O coração histórico',
    theme: 'Barcelona romana, medieval e marítima',
    description:
      'Um dia quase todo a pé, das ruas da antiga Barcino até o parque que nasceu de uma fortaleza. As paradas da manhã ficam a poucos minutos umas das outras; a tarde se abre em El Born e termina entre árvores.',
    duration: 'Cerca de 7–9 h, com pausas',
    advice:
      'Escolha um ou dois interiores, por exemplo a Catedral e o Palau de la Música, e deixe o resto para ver por fora. A visita ao Palau tem hora marcada e termina no meio da tarde (por volta das 15h30): reserve-a primeiro e ajuste o dia em torno dela. A Boqueria fecha aos domingos.',
    photoId: 'barri-gotic',
    stops: [
      { name: 'Bairro Gótico', lat: 41.3834, lng: 2.1769, placeId: 'barri-gotic', photoId: 'barri-gotic', kind: 'principal', visit: 'exterior', time: '45–60 min', text: 'Comece cedo, com as ruas ainda calmas, e deixe-se perder um pouco antes de procurar os monumentos.' },
      { name: 'Catedral de Barcelona', lat: 41.3839, lng: 2.1766, placeId: 'barri-gotic', photoId: 'catedral', kind: 'principal', visit: 'ambos', time: '20 min por fora · 1 h com interior', text: 'O interior, o claustro e, quando disponíveis, os terraços.', leg: { mode: 'pe' } },
      { name: 'Plaça del Rei', lat: 41.3842, lng: 2.1774, placeId: 'barri-gotic', photoId: 'placa-del-rei', kind: 'principal', visit: 'exterior', time: '15 min', text: 'Uma das praças medievais mais importantes da cidade. O museu MUHBA, com os vestígios de Barcino, fica aqui.', leg: { mode: 'pe' } },
      { name: 'Plaça Sant Jaume', lat: 41.3828, lng: 2.177, placeId: 'barri-gotic', photoId: 'placa-sant-jaume', kind: 'principal', visit: 'exterior', time: '10–15 min', text: 'As sedes do governo municipal e do governo da Catalunha, frente a frente.', leg: { mode: 'pe' }, pause: { label: 'Café', text: 'Boa hora para um café numa das praças do bairro, como a Plaça del Pi, a caminho da Rambla.' } },
      { name: 'La Rambla', lat: 41.3809, lng: 2.1733, placeId: 'la-rambla-boqueria', photoId: 'la-rambla', kind: 'principal', visit: 'exterior', time: '20–30 min', text: 'Suba um trecho do calçadão e procure o mosaico de Miró no chão. Atenção aos pertences.', leg: { mode: 'pe' } },
      { name: 'Mercat de la Boqueria', lat: 41.3817, lng: 2.1716, placeId: 'la-rambla-boqueria', photoId: 'la-rambla-boqueria', kind: 'principal', visit: 'exterior', time: '30–45 min', text: 'Bancas de fruta, peixe, embutidos e petiscos. A entrada é gratuita. Confirme os dias e os horários de funcionamento.', leg: { mode: 'pe' }, pause: { label: 'Almoço', text: 'Petiscar no mercado resolve o almoço; como alternativa, espere por El Born e almoce mais tarde.' } },
      { name: 'Palau de la Música Catalana', lat: 41.3876, lng: 2.1752, placeId: 'palau-de-la-musica', photoId: 'palau-de-la-musica', kind: 'principal', visit: 'ambos', time: '15 min por fora · cerca de 1 h com visita', text: 'A fachada se vê da rua; a sala e a claraboia de vidro só com visita ou concerto.', leg: { mode: 'pe' } },
      { name: 'El Born', lat: 41.3851, lng: 2.183, placeId: 'el-born', photoId: 'el-born', kind: 'principal', visit: 'exterior', time: '45–60 min', text: 'Ruas medievais, lojas pequenas e o antigo mercado com as ruínas de 1714.', leg: { mode: 'pe' } },
      { name: 'Santa Maria del Mar', lat: 41.3838, lng: 2.182, placeId: 'santa-maria-del-mar', photoId: 'santa-maria-del-mar', kind: 'principal', visit: 'ambos', fora: true, time: '15 min por fora · 45 min com interior', text: 'A igreja construída pela gente do bairro. Consulte o horário e o tipo de ingresso.', leg: { mode: 'pe' }, pause: { label: 'Pausa', text: 'As mesas ao ar livre das pequenas praças de El Born pedem uma parada antes do parque.' } },
      { name: 'Parc de la Ciutadella', lat: 41.3882, lng: 2.187, placeId: 'parc-de-la-ciutadella', photoId: 'parc-de-la-ciutadella', kind: 'principal', visit: 'exterior', time: '45–60 min', text: 'A cascata, o lago e sombra para descansar as pernas.', leg: { mode: 'pe' } },
      { name: 'Arc de Triomf', lat: 41.3911, lng: 2.1806, placeId: 'arc-de-triomf', photoId: 'arc-de-triomf', kind: 'principal', visit: 'exterior', time: '15 min', text: 'O arco de tijolo da Exposição de 1888 fecha o percurso, no fim do calçadão de pedestres.', leg: { mode: 'pe' } },
      { name: 'Barceloneta', lat: 41.3793, lng: 2.1898, placeId: 'barceloneta', photoId: 'barceloneta', kind: 'opcional', visit: 'exterior', time: '1–2 h', text: 'Se ainda houver energia, termine o dia junto ao mar. Também cabe no dia 3.', leg: { mode: 'pe', note: 'É o trecho mais longo do dia. Quem preferir pode ir de transporte público.' } },
    ],
  },
  {
    day: 2,
    title: 'Gaudí e a Barcelona modernista',
    theme: 'Modernismo catalão e arquitetura',
    description:
      'De manhã, os dois grandes conjuntos do norte do Eixample. Depois sobe-se ao Park Güell e desce-se a pé por Gràcia até a avenida onde a burguesia catalã competia em fachadas.',
    duration: 'Cerca de 8–10 h, com pausas',
    advice:
      'Não cabem todos os interiores num só dia. Uma escolha equilibrada: Sagrada Família e zona monumental do Park Güell por dentro, mais uma casa de Gaudí, Batlló ou La Pedrera. As restantes dá para ver bem da rua. Aos domingos, a Sagrada Família só abre às 10h30.',
    photoId: 'sagrada-familia',
    stops: [
      { name: 'Sagrada Família', lat: 41.4036, lng: 2.1744, placeId: 'sagrada-familia', photoId: 'sagrada-familia', kind: 'principal', visit: 'ambos', time: '30 min por fora · 1 h 30–2 h com interior', text: 'O interior é a visita paga a não perder. Reserve para o início da manhã.' },
      { name: 'Recinte Modernista de Sant Pau', lat: 41.4116, lng: 2.1744, placeId: 'sant-pau', photoId: 'sant-pau', kind: 'principal', visit: 'ambos', fora: true, time: '20 min por fora · 60–90 min com interior', text: 'A fachada da entrada se vê da rua. Se entrar, conte com menos tempo para as casas da tarde.', leg: { mode: 'pe', note: 'Pela Avinguda de Gaudí, com a basílica nas costas.' }, pause: { label: 'Café', text: 'A Avinguda de Gaudí tem mesas ao ar livre para uma pausa entre as duas visitas.' } },
      { name: 'Park Güell', lat: 41.4136, lng: 2.1528, placeId: 'park-guell', photoId: 'park-guell', kind: 'principal', visit: 'ambos', time: '45 min na zona gratuita · 1 h 30 com zona monumental', text: 'A zona monumental tem ingresso com hora marcada; os caminhos altos do parque são gratuitos.', leg: { mode: 'transporte', note: 'Ônibus ou táxi poupam uma subida íngreme. Confirme a conexão no próprio dia.' } },
      { name: 'Gràcia', lat: 41.4002, lng: 2.1576, placeId: 'gracia', photoId: 'gracia', kind: 'principal', visit: 'exterior', time: '45–60 min', text: 'Praças pequenas, lojas independentes e ritmo de bairro.', leg: { mode: 'pe', note: 'Sempre descendo.' }, pause: { label: 'Almoço', text: 'O melhor lugar do dia para almoçar com calma, em volta de uma das praças do bairro.' } },
      { name: 'Passeig de Gràcia', lat: 41.3966, lng: 2.1597, placeId: 'passeig-de-gracia', photoId: 'passeig-de-gracia', kind: 'principal', visit: 'exterior', time: '30 min, ao longo da avenida', text: 'Entre pelo topo e desça a avenida. Olhe para cima: varandas, vitrais, luminárias.', leg: { mode: 'pe' } },
      { name: 'La Pedrera (Casa Milà)', lat: 41.3953, lng: 2.1619, placeId: 'la-pedrera', photoId: 'la-pedrera', kind: 'principal', visit: 'ambos', fora: true, time: '10–15 min por fora · 1 h 30 com interior', text: 'É a primeira das grandes casas para quem desce de Gràcia. O terraço das chaminés só com ingresso.', leg: { mode: 'pe' } },
      { name: 'Casa Batlló', lat: 41.3917, lng: 2.1649, placeId: 'casa-batllo', photoId: 'casa-batllo', kind: 'principal', visit: 'ambos', time: '10–15 min por fora · cerca de 1 h 15 com interior', text: 'Mosaicos, varandas e o telhado do dragão. Escolha entre este interior e o da Pedrera.', leg: { mode: 'pe' } },
      { name: 'Casa Amatller', lat: 41.3916, lng: 2.165, placeId: 'passeig-de-gracia', photoId: 'casa-amatller', kind: 'principal', visit: 'exterior', time: '5–10 min', text: 'Bem ao lado da Batlló, obra de Josep Puig i Cadafalch.', leg: { mode: 'pe' } },
      { name: 'Casa Lleó Morera', lat: 41.3911, lng: 2.1652, placeId: 'passeig-de-gracia', photoId: 'casa-lleo-morera', kind: 'principal', visit: 'exterior', time: '5–10 min', text: 'Na esquina do mesmo quarteirão, de Lluís Domènech i Montaner, o arquiteto de Sant Pau.', leg: { mode: 'pe' }, pause: { label: 'Fim do dia', text: 'A Plaça de Catalunya fica no fim da avenida, com conexões para toda a cidade.' } },
    ],
  },
  {
    day: 3,
    title: 'Montjuïc, mirantes e mar',
    theme: 'Arquitetura monumental, história contemporânea e vistas',
    description:
      'Uma subida por etapas: da Plaça d’Espanya aos palácios de 1929, depois aos estádios de 1992 e ao castelo, com o porto cada vez mais longe lá embaixo. No fim, escolha um último mirante ou o mar.',
    duration: 'Cerca de 6–8 h, mais a extensão final',
    advice:
      'Escolha um museu, não dois. O MNAC fecha às segundas-feiras (salvo feriados) e, aos domingos, às 15h. Os transportes de Montjuïc e do Tibidabo têm horários próprios e conexões sazonais: confirme-os na véspera.',
    photoId: 'placa-espanya-mnac',
    stops: [
      { name: 'Plaça d’Espanya', lat: 41.375, lng: 2.1491, placeId: 'placa-espanya-mnac', photoId: 'placa-espanya-mnac', kind: 'principal', visit: 'exterior', time: '10–15 min', text: 'O ponto de partida, com metrô à porta e o eixo monumental em frente.' },
      { name: 'Torres Venezianas', lat: 41.3741, lng: 2.15, placeId: 'placa-espanya-mnac', photoId: 'torres-venezianes', kind: 'principal', visit: 'exterior', time: '10 min', text: 'A porta da avenida da Exposição de 1929, inspirada nos campanários de Veneza.', leg: { mode: 'pe' } },
      { name: 'MNAC', lat: 41.3685, lng: 2.1534, placeId: 'placa-espanya-mnac', photoId: 'placa-espanya-mnac', kind: 'principal', visit: 'ambos', time: '30 min por fora · 1 h 30–2 h com museu', text: 'A escadaria já oferece uma das grandes vistas da cidade. Lá dentro, a pintura românica.', leg: { mode: 'pe', note: 'Avenida em linha reta, com escadas no trecho final.' }, pause: { label: 'Café', text: 'Pausa com vista na zona da escadaria do museu, antes de continuar subindo.' } },
      { name: 'Poble Espanyol', lat: 41.3689, lng: 2.1481, placeId: 'placa-espanya-mnac', photoId: 'poble-espanyol', kind: 'opcional', visit: 'interior', time: '1 h 30–2 h', text: 'Recinto pago com arquitetura de várias regiões da Espanha. Se já visitou o museu, pule para o Anel Olímpico.', leg: { mode: 'pe' } },
      { name: 'Anel Olímpico', lat: 41.3643, lng: 2.1523, placeId: 'montjuic', photoId: 'anella-olimpica', kind: 'principal', visit: 'exterior', time: '30–45 min', text: 'A esplanada, o Estádio Olímpico e o Palau Sant Jordi, dos Jogos de 1992.', leg: { mode: 'pe' }, pause: { label: 'Almoço', text: 'Há menos escolha no alto da colina: almoce antes de subir ao castelo ou leve um piquenique para os jardins.' } },
      { name: 'Castelo de Montjuïc', lat: 41.3634, lng: 2.1661, placeId: 'montjuic', photoId: 'castell-montjuic', kind: 'principal', visit: 'ambos', time: '20 min por fora · 1 h com interior', text: 'A antiga fortaleza, com vista para o porto e para o mar.', leg: { mode: 'transporte', note: 'Ônibus ou teleférico, conforme o funcionamento. Também dá para ir a pé, sempre subindo.' } },
      { name: 'Mirador de l’Alcalde', lat: 41.3667, lng: 2.1695, placeId: 'mirador-de-lalcalde', photoId: 'mirador-de-lalcalde', kind: 'principal', visit: 'exterior', time: '20–30 min', text: 'Terraços ajardinados voltados para o porto, logo abaixo do castelo.', leg: { mode: 'pe', note: 'Descendo.' } },
      { name: 'Bunkers del Carmel', lat: 41.4193, lng: 2.1617, placeId: 'bunkers-del-carmel', photoId: 'bunkers-del-carmel', kind: 'alternativa', visit: 'exterior', time: '1 h', text: 'Alternativa A: a cidade inteira aos pés, gratuita. Confirme o horário de acesso antes de ir.', leg: { mode: 'transporte', note: 'Do outro lado da cidade, com subida a pé no final.' } },
      { name: 'Tibidabo', lat: 41.4221, lng: 2.1189, placeId: 'tibidabo', photoId: 'tibidabo', kind: 'alternativa', visit: 'ambos', time: '2–3 h', text: 'Alternativa B: a montanha mais alta, a igreja e o parque de diversões. Exige mais tempo; escolha-a se pular os museus.', leg: { mode: 'transporte', note: 'Em vez dos Bunkers, não depois deles. Verifique a conexão e o horário do dia.' } },
      { name: 'Barceloneta', lat: 41.3793, lng: 2.1898, placeId: 'barceloneta', photoId: 'barceloneta', kind: 'opcional', visit: 'exterior', time: '1–2 h', text: 'Se ficou de fora no primeiro dia, termine então aqui, junto ao Mediterrâneo.', leg: { mode: 'transporte', note: 'Em vez de um segundo mirante.' } },
    ],
  },
]
