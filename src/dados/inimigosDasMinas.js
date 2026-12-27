// Os inimigos das Minas (andar 9). Tempos em segundos, distâncias em pixels.
import { visual } from './visual.js';

export const INIMIGOS_DAS_MINAS = {
  // toca: some num montinho, corre por baixo da terra e salta na marca. Ver entidades/Tocas.js.
  // mostra: o modo que prova que ele já fez o gesto da faixa. Ver entidades/Momentos.js.
  kobold: {
    nome: 'Kobold', artigo: 'um', grupo: 3,
    vida: 13, velocidade: 43, dano: 8, energia: 1, raio: 8, firmeza: 0,
    ...visual('kobold', 8, 3), ritmo: 12, sobe: 9,
    faixa: ['Kobold', 'Ele cava e salta onde a marca aparece', 0xe0b070], mostra: 2,
    toca: {
      juntos: 8, marcas: 3, entreMarcas: 0.35, entre: 0.9, // no máximo oito debaixo da terra, três marcas ao mesmo tempo, e um de cada vez a sumir
      // Os soltos começam poucos e crescem: [a partir do segundo do andar, quantos juntos, quantas marcas, segundos entre um e outro].
      cresce: [[0, 2, 1, 2.6], [110, 3, 1, 1.9], [190, 4, 2, 1.4]],
      perto: 80, longe: 230, afunda: 0.45, corre: 130, para: 58, prazo: 4, // corre até 58 px de você. Passado o prazo, salta de onde está
      aviso: 0.8, adianta: 0.2, raio: 20, dano: 9, separa: 26, folga: 24,
      sobe: 0.4, alto: 26, cansa: 0.9, descanso: 7, volta: 0.35, // volta: o elite mergulha outra vez depois disto
      tonto: 1.5,
    },
  },
  // pavio: acende perto de você, corre e explode. O golpe corpo a corpo o chuta, já aceso. Ver entidades/Barris.js.
  barril: {
    nome: 'Barril Vivo', artigo: 'um', maximo: 8,
    vida: 16, velocidade: 40, dano: 8, energia: 2, raio: 9, firmeza: 0.2,
    ...visual('barril', 8), ritmo: 9, sobe: 5,
    faixa: ['Barril Vivo', 'Ele corre e explode. Bata de perto para chutar', 0xffb060], mostra: 1,
    pavio: {
      acende: 90, dura: 1.6, corre: 62, planta: 0.45, juntos: 2, entre: 0.6, // corre e, no fim, para e treme
      raio: 52, dano: 16, parte: 0.6, cadeia: 0.8, porQuadro: 2,
      chute: { velocidade: 270, voa: 0.7, livre: 0.12, toque: 7, alto: 12 }, // livre: o começo do voo, em que ainda não bate em ninguém
      menor: { quantos: 2, escala: 0.7, raio: 34, dano: 10, dura: 1, salta: 0.35, longe: 46 }, // o que o elite solta ao explodir
    },
  },
};
