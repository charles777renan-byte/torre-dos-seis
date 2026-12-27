// Bloco 2: Geleiras, onde o chão escorrega. Tempos em segundos no relógio do andar; "entra" em minutos.
// gelo: que desenho o chão tem. eventos: de onde o calendário tira o do andar.
// horda: [a partir do segundo, quanto do surgimento normal]. É o que faz o andar respirar: calmaria antes do susto, aperto depois.
// saltos: [a partir do segundo, quantos buracos de Peixe podem avisar ao mesmo tempo].
// momentos: cenas marcadas, que entidades/Momentos.js executa.
export const GELEIRAS = [
  {
    id: 'gruta', nome: 'Gruta de Gelo', texto: 'O gelo guarda pegadas de quem subiu. Nenhuma volta',
    massa: 'slimeGlacial', chefe: 'urso', gelo: 'trilhos', eventos: ['degelo'], elites: [100, 270],
    formacoes: [{ em: 120, tipo: 'cerco' }, { em: 250, tipo: 'parede', corredor: true }],
    horda: [[0, 1], [60, 0.7], [75, 1.25], [150, 0.8], [172, 1.2], [240, 1.5], [280, 0.4], [300, 1]],
    inimigos: { slimeGlacial: { peso: 8 }, morcego: { peso: 0.6, entra: 0.5 }, lobo: { peso: 1.1, entra: 1.25 }, orc: { peso: 0.8, entra: 1.5 } },
    momentos: [
      { em: 4, tipo: 'veio', forma: 'trilho', dica: 'gelo' },
      { em: 20, tipo: 'fila', id: 'slimeGlacial', quantos: 6 },
      { em: 60, tipo: 'trio', faixa: true },
      { em: 90, tipo: 'veio', forma: 'trilho' },
      { em: 150, tipo: 'trio', elite: true },
      { em: 151, tipo: 'veio', forma: 'trilho' },
      { em: 241, tipo: 'veio', forma: 'corredor' },
      { em: 280, tipo: 'quietude', ronco: true, poeira: true },
    ],
  },
  {
    id: 'lago', nome: 'Lago Congelado', texto: 'Embaixo do gelo, algo acompanha cada passo seu',
    massa: 'slimeGlacial', chefe: 'serpente', gelo: 'ilhas', eventos: ['lua', 'tempestade', 'fendas'], elites: [120, 265],
    formacoes: [{ em: 245, tipo: 'parede' }], saltos: [[25, 1], [60, 2], [172, 3]],
    horda: [[0, 0.9], [25, 1], [70, 0.7], [85, 1.1], [100, 0.6], [115, 1.35], [172, 1.2], [240, 1.5], [280, 0.35], [300, 1]],
    inimigos: { slimeGlacial: { peso: 6 }, orc: { peso: 0.6 }, peixe: { peso: 1.1, entra: 0.45 }, ondina: { peso: 0.4, entra: 1.42 }, lobo: { peso: 0.8, entra: 1.5 } },
    momentos: [
      { em: 4, tipo: 'veio', forma: 's' },
      { em: 25, tipo: 'solo', id: 'peixe' },
      { em: 70, tipo: 'solo', id: 'ondina' },
      { em: 85, tipo: 'veio', forma: 's' },
      { em: 100, tipo: 'cardume' },
      { em: 138, tipo: 'sombra', vezes: 2, intervalo: 6 },
      { em: 155, tipo: 'veio', forma: 's' },
      { em: 253, tipo: 'sombra', vezes: 3, intervalo: 4 },
      { em: 280, tipo: 'quietude', fecha: true },
    ],
  },
];
