// Os inimigos e as cenas da Oficina dos Autômatos (andar 11). Tempos em segundos, distâncias em pixels.
import { serie, visual } from './visual.js';

export const INIMIGOS_DA_OFICINA = {
  // eixos: só anda nos quatro rumos, por ruas invisíveis, e todos viram no mesmo estalo. Ver entidades/Automatos.js.
  // A rua é tão estreita que, na dele, ele sempre encosta em quem ficou parado; e tão larga que dois lado a lado não se misturam.
  automato: {
    nome: 'Autômato', artigo: 'um',
    vida: 20, velocidade: 52, dano: 10, energia: 1, raio: 9, firmeza: 0,
    ...visual('automato', 8), ritmo: 10, sobe: 3,
    faixa: ['Autômato', 'Só vira em ângulo reto. Na diagonal, ele perde você', 0xffd06a], mostra: 1,
    eixos: {
      rua: 26, estalo: 0.9, gira: 0.28, // de quanto em quanto tempo todos podem virar, e quanto dura o gesto
      alinha: 44, // px/s com que ele volta para o meio da rua
      antes: 0.75, // entra na sua rua primeiro se ela estiver mais perto que esta parte do caminho à frente: é assim que a fila se forma
      fila: 17, // o que um guarda do outro
      corda: { raio: 150, tempo: 2.4, fragil: 0.3 }, // o elite caiu: a corda dos que estão em volta acaba, e eles param, frágeis
    },
  },
  // tiro: quatro linhas que saem dela, em cruz e depois em xis. Ferem você e a horda. Ver entidades/Torretas.js.
  torreta: {
    nome: 'Torreta', artigo: 'uma', maximo: 5,
    vida: 60, velocidade: 0, dano: 10, energia: 4, raio: 11, firmeza: 1,
    ...visual('torreta', 4), ritmo: 5, sobe: 2,
    faixa: ['Torreta', 'Fique entre as linhas e deixe a horda nelas', 0xffa050], mostra: 2,
    tiro: {
      aviso: 0.9, ativo: 0.12, clarao: 0.26, descansa: 1.5, descansaElite: 0.1,
      longe: 235, longeElite: 290, meia: 5, dano: 10,
      acende: 215, juntas: 2, entre: 0.55, // só mira com você por perto; duas de cada vez, e nunca as duas no mesmo instante
      parte: 0.5, noForte: 0.15, // da vida da horda; e a dos elites e da prensa
    },
    posto: { de: 100, entre: 90, procura: 8, monta: 0.6, perto: 150 }, // a que distância de você e uma da outra; perto: onde nasce a que vem se mostrar
  },
  // Só surge na linha de montagem. Não fere, não anda e solta autômatos até cair. Ver Prensas, em entidades/Automatos.js.
  prensa: {
    nome: 'Prensa', artigo: 'a', raro: true, semElite: true, porGolpe: 0.34, // nenhum golpe a leva inteira: ela racha a cada terço
    vida: 150, velocidade: 0, dano: 0, energia: 0, raio: 17, firmeza: 1,
    som: 'prensa', quadros: serie('prensa_', 3), ataque: [], morte: [], sombra: serie('automato_s', 4), ritmo: 1, sobe: 18,
    prensa: {
      dura: 25, cada: 1.15, quantos: 22, solta: 24, marcha: 1.6, // marcha: o que cada um segue reto pela esteira antes de procurar você
      cristais: 16, barra: 0.4, raio: 190, // o que chove quando ela quebra, e até onde a corda dos outros acaba
      cacos: 6,
    },
  },
};

/** Onde a prensa aparece. */
export const MONTAGEM = { perto: 120, longe: 215, voltas: 4, raios: 24, meia: 26 };

/** As luzes se apagam: só brilham as torretas, os olhos, a lava, o que é perigo e você. */
export const APAGAO = {
  dura: 7, some: 0.7, volta: 0.45, torretas: 3,
  breu: 0.86, breuForte: 0.6, // com o contraste forte, o escuro é mais claro
  luz: [70, 118], // até onde a sua luz mostra a horda inteira, e até onde mostra o vulto
  corda: 1.6, // a força voltou de uma vez: os autômatos à vista param por este tempo
};

/** Os cabos que sobem para o andar de cima. Só enfeite. */
export const CABOS = { entre: 330, balanca: 90, trecho: 32, pulsa: 8 };
