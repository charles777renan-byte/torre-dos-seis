// Bloco 3: Forja, onde a lava sobe e desce. lava: que desenho os poços têm; ver dados/lava.js. Os outros campos estão explicados em geleiras.js e em forte.js.
// A primeira cheia vem aos 15 s e cobre o chão até os 22 s: nenhuma cena nasce ali. Aos 90 s surge a Bigorna, e a horda dá passagem.
// convergencia: no último andar do bloco, o guardião sempre absorve o evento de lá.
export const FORJA = [
  {
    id: 'minas', nome: 'Minas', texto: 'Os trilhos ainda tremem. Quem cavava aqui não parou, só mudou de lado',
    massa: 'kobold', chefe: 'verme', gelo: null, lava: 'minas', eventos: ['fendas', 'lua'], elites: [104, 266],
    formacoes: [{ em: 254, tipo: 'parede' }],
    horda: [[0, 0.9], [24, 0.7], [32, 1.1], [40, 0.8], [47, 1.2], [62, 0.7], [74, 1.25], [88, 0.65], [102, 1.25], [118, 0.75], [128, 1.3], [150, 0.8], [162, 1.2], [240, 1.5], [280, 0.4], [300, 1]],
    inimigos: { kobold: { peso: 2.4 }, barril: { peso: 1.3, entra: 1.1 }, morcego: { peso: 0.4, entra: 0.8 }, orc: { peso: 0.8, entra: 1.4 } },
    momentos: [
      { em: 24, tipo: 'solo', id: 'kobold', faixa: true },
      { em: 40, tipo: 'vagonete' },
      { em: 62, tipo: 'solo', id: 'barril', faixa: true },
      { em: 118, tipo: 'montinhos' },
      { em: 150, tipo: 'trem' },
      { em: 243, tipo: 'vagonete' },
      { em: 280, tipo: 'quietude', ronco: 'passos', poeira: true },
    ],
  },
  {
    id: 'rio', nome: 'Rio de Lava', texto: 'O rio corre para cima. Lá no fundo, alguma coisa bebe dele',
    massa: 'magma', chefe: 'tita', gelo: null, lava: 'rio', eventos: ['tempestade', 'fendas'], elites: [104, 264],
    formacoes: [{ em: 152, tipo: 'cerco' }],
    horda: [[0, 0.85], [25, 0.7], [38, 1.2], [70, 0.7], [80, 1.25], [90, 0.65], [102, 1.25], [130, 0.75], [144, 1.2], [190, 0.9], [202, 1.2], [240, 1.45], [280, 0.35], [300, 1]],
    inimigos: { magma: { peso: 5 }, salamandra: { peso: 0.5, entra: 0.8, luta: false }, kobold: { peso: 0.5, entra: 1.2 }, orc: { peso: 0.7, entra: 1.4 } },
    momentos: [
      { em: 6, tipo: 'faixa', id: 'magma' },
      { em: 25, tipo: 'solo', id: 'salamandra', faixa: true },
      { em: 70, tipo: 'vazante' },
      { em: 130, tipo: 'cerca' },
      { em: 190, tipo: 'vazante' },
      { em: 246, tipo: 'cerca' },
      { em: 280, tipo: 'quietude', ronco: 'passos', poeira: true },
    ],
  },
  // Aqui não há maré: os canais se revezam, e as esteiras levam você e a horda. Ver dados/inimigosDaOficina.js.
  {
    id: 'oficina', nome: 'Oficina dos Autômatos', curto: 'Oficina', // o curto é para os botões estreitos da sala de testes
    texto: 'As esteiras nunca pararam. Ninguém lembra o que elas deviam montar',
    massa: 'automato', chefe: 'colosso', gelo: null, lava: 'oficina', eventos: ['erupcao', 'tempestade'], elites: [104, 266],
    formacoes: [{ em: 77, tipo: 'parede' }],
    horda: [[0, 0.5], [26, 0.45], [40, 0.6], [48, 0.95], [66, 0.7], [77, 1.05], [88, 0.65], [102, 1.3], [112, 0.75], [118, 1.25], [128, 1.35], [138, 0.7], [148, 1.25], [166, 0.85], [184, 1.25], [204, 1.4], [220, 1], [240, 1.5], [256, 1.6], [272, 1.2], [280, 0.35], [300, 1]], // o começo respira; os picos vêm com as cenas
    inimigos: { automato: { peso: 5 }, torreta: { peso: 0.35, entra: 0.75, luta: false }, orc: { peso: 0.6, entra: 1.3 }, barril: { peso: 0.35, entra: 2.2, luta: false } },
    momentos: [
      { em: 5, tipo: 'faixa', id: 'automato' },
      { em: 12, tipo: 'fila', id: 'automato', quantos: 8 },
      { em: 26, tipo: 'solo', id: 'torreta', faixa: true },
      { em: 44, tipo: 'montagem' },
      { em: 118, tipo: 'apagao' },
      { em: 128, tipo: 'cabos' }, // a luz volta, e eles estão lá, subindo
      { em: 142, tipo: 'montagem' },
      { em: 204, tipo: 'fila', id: 'automato', quantos: 10 },
      { em: 248, tipo: 'apagao' },
      { em: 280, tipo: 'quietude', ronco: 'passos', poeira: true },
    ],
  },
  {
    id: 'vulcao', nome: 'Coração do Vulcão', texto: 'Todos os cabos terminam aqui, em volta de um ovo. Alguém está preso neles',
    textoLivre: 'Os cabos pendem soltos. Ninguém mais aquece o ovo', // com Rai já solto
    depois: 'A casca do ovo está partida, e os cabos, soltos. Rai não está mais aqui', // na ficha do Mapa, quando o andar já foi vencido
    massa: 'centelha', chefe: 'fenix', gelo: null, lava: 'vulcao', eventos: ['erupcao', 'lua'], convergencia: true, elites: [104, 266],
    formacoes: [{ em: 146, tipo: 'cerco' }],
    horda: [[0, 0.95], [24, 0.7], [36, 1.35], [52, 0.75], [68, 1.35], [88, 0.65], [102, 1.35], [118, 0.35], [134, 1.35], [158, 0.8], [172, 1.2], [240, 1.45], [246, 0.4], [264, 1.5], [280, 0.35], [300, 1]], // nas duas ilhas, quem vem é a fila da cena
    inimigos: { centelha: { peso: 1.8 }, cinza: { peso: 1, entra: 0.6 }, magma: { peso: 1.6, entra: 0.6 }, salamandra: { peso: 0.25, entra: 1.5, luta: false } },
    momentos: [
      { em: 8, tipo: 'rastilho', faixa: true },
      { em: 24, tipo: 'solo', id: 'cinza', faixa: true },
      { em: 52, tipo: 'ponte' },
      { em: 118, tipo: 'ilha' },
      { em: 158, tipo: 'ponte' },
      { em: 246, tipo: 'ilha' },
      { em: 280, tipo: 'quietude', ronco: 'passos', poeira: true },
    ],
  },
];
