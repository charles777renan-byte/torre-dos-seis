// Os inimigos e as cenas do Ninho do Dragão (andar 8). Tempos em segundos, ângulos em radianos, distâncias em pixels.
import { visual } from './visual.js';

/** O que todo sopro de gelo faz com os comuns da marca, venha do Filhote, da sombra ou do Dragão. noChefe: a maior parte da vida do guardião que o estilhaço de um congelado tira. */
export const SOPRO = { prende: 2, estilhaco: 0.12, noChefe: 0.001 };

export const INIMIGOS_DO_NINHO = {
  // mostra: o modo que prova que ele já fez o gesto da faixa. Até lá, o que estreia no andar não cai. Ver entidades/Momentos.js.
  // sopro: fere na marca, congela os comuns e vira gelo no chão. Ver entidades/Sopros.js.
  filhote: {
    nome: 'Filhote', artigo: 'um', voa: true, maximo: 8,
    vida: 60, velocidade: 75, dano: 8, energia: 2, raio: 9, firmeza: 0.1,
    ...visual('filhote', 8, 7), ritmo: 12, sobe: 12,
    faixa: ['Filhote', 'O sopro dele vira gelo. O gelo é seu', 0xbfe6ff], mostra: 3,
    sopro: {
      distancia: 110, adianta: 0.25, aviso: 0.8, ativo: 0.25, raio: 125, abertura: 0.36, dano: 10, sobra: 40, largura: 40, estrada: 5, cansa: 2, fragil: 0.25, descanso: 3, juntos: 2,
      crescido: { raio: 150, vezes: 2, entre: 0.75, cansa: 2.5 }, // "entre" é também o aviso do segundo
    },
  },
  // rito: liga os feridos com fios. Se termina, eles se curam; se cai antes, eles congelam. Ver entidades/Ritos.js.
  cultista: {
    nome: 'Cultista', artigo: 'um', maximo: 4,
    vida: 75, velocidade: 36, dano: 8, energia: 5, raio: 9, firmeza: 0.3,
    ...visual('cultista', 8, 4), ritmo: 8, sobe: 8,
    faixa: ['Cultista', 'Se ele termina, a horda se cura. Derrube antes', 0x7fe0c8], mostra: 2,
    rito: { distancia: 150, alcance: 190, roda: 90, ajoelha: 0.5, liga: 2, alvos: 4, cura: 0.4, curaElite: 0.15, gela: 2, descanso: 3.5, juntos: 2, elite: { alvos: 6, liga: 4 } },
  },
};

/** A sombra no alto. Sem ferir, ela cobre a tela e a horda para; ferindo, a faixa inteira vira estrada. */
export const VOO = {
  susto: { dura: 1.5, tamanho: 3.6 },
  largura: 56, comprimento: 640, aviso: 1.4, ativo: 0.35, dano: 12, inclina: 0.45, folga: 2.6, estrada: 7,
  causa: { nome: 'Sombra do Dragão', artigo: 'a' },
};

/** Três Cultistas em roda, a "roda" pixels de um Filhote Crescido que dorme. Longe demais, a cena acaba e ele acorda. */
export const RITUAL = { quantos: 3, roda: 95, longe: 170, dura: 14, caido: 5, fragil: 0.35, desiste: 470 };

/** O ninho: onde nasce, quando muda de lugar e quanto espera para se abrir depois que o Dragão cai. */
export const NINHADA = { acima: 80, longe: 260, abre: 1.2, daQueda: 130, daEscadaria: 70 };

/** A roda sem vento da Nevasca, só no andar 8. "folga": nunca fica mais longe de você do que isto, contado da borda. */
export const OLHO = { raio: 120, deriva: 28, vira: 8, desvio: 1, folga: 60, flocos: 0.6 };
