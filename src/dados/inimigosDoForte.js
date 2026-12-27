// Os inimigos do Forte dos Gigantes (andar 7). Tempos em segundos, ângulos em radianos, distâncias em pixels.
import { visual } from './visual.js';

export const INIMIGOS_DO_FORTE = {
  // mostra: o modo que prova que ele já fez o gesto da faixa. Até lá, o que estreia no andar não cai. Ver entidades/Momentos.js.
  // broquel: uma segunda barra que só existe na frente. O que sobra do golpe passa para a vida. Ver entidades/Escudos.js.
  escudeiro: {
    nome: 'Escudeiro', artigo: 'um', maximo: 14,
    vida: 26, velocidade: 36, dano: 12, energia: 3, raio: 11, firmeza: 0.5,
    ...visual('escudeiro', 8, 7), ritmo: 8, sobe: 9,
    faixa: ['Escudeiro', 'O escudo só cobre a frente. Dê a volta', 0xaab4c4], mostra: 3,
    broquel: { vida: 40, cobre: 1.047, giro: 0.785, costas: 0.5, quebrado: 1.5, fragil: 0.25, elite: { quebrado: 2, fragil: 0.35 } },
    avanco: { alcance: 120, preparo: 0.7, faixa: [100, 30], distancia: 84, velocidade: 210, baixa: 1.2, descanso: 3.5, juntos: 2 },
  },
  // arremesso: o bloco cai na marca e fere quem estiver embaixo, você ou a horda. naMuralha: o descanso de quem defende a parede. Ver entidades/Arremessos.js.
  arremessador: {
    nome: 'Arremessador', artigo: 'um', maximo: 4,
    vida: 30, velocidade: 30, dano: 13, energia: 4, raio: 11, firmeza: 0.4,
    ...visual('arremessador', 8, 4), ritmo: 7, sobe: 9,
    faixa: ['Arremessador', 'O bloco cai na marca. Leve a horda até ela', 0xc4b8a8], mostra: 2,
    arremesso: { distancia: 170, ergue: 0.5, adianta: 0.35, raio: 26, aviso: 1, parte: 0.4, descanso: 4.2, naMuralha: 3, juntos: 2, cala: 60, triangulo: 30 },
  },
};
