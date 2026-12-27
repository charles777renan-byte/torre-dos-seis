// Os inimigos e as cenas do Coração do Vulcão (andar 12). Tempos em segundos, distâncias em pixels.
import { visual } from './visual.js';

export const INIMIGOS_DO_VULCAO = {
  // rebites: o escudo conta acertos, e não dano. Quebrado, ele larga tudo e corre. Ver entidades/Cinzas.js.
  // mostra: o modo que prova que ele já fez o gesto da faixa. Ver entidades/Momentos.js.
  cinza: {
    nome: 'Cavaleiro de Cinza', artigo: 'um', maximo: 14, daLava: true,
    vida: 46, velocidade: 38, dano: 13, energia: 3, raio: 11, firmeza: 0.5,
    ...visual('cinza', 8, 5), ritmo: 8, sobe: 14,
    faixa: ['Cavaleiro de Cinza', 'Seis acertos quebram o escudo. Bater forte conta mais', 0xffb060], mostra: 2,
    rebites: {
      acertos: 6, elite: 10,
      instante: 0.12, // o mesmo ataque só conta uma vez dentro deste tempo
      forte: 0.3, vale: 2, // um golpe que tira esta parte da vida dele conta como dois
      pesado: 1, valePesado: 3, // e o que o derrubaria de uma vez, como três
      tomba: 0.5, corre: 74, correElite: 62, fragil: 0.5, solto: 0.15, // solto: a firmeza dele sem o escudo
      // O escudo do elite estoura e fere a horda em volta: abrir um deles no meio do bando é prêmio.
      estilhaca: { raio: 64, parte: 0.4 },
    },
  },
  // estoura: ao cair, leva quem está em volta e acende as vizinhas. Só a marca rosa fere você. Ver entidades/Centelhas.js.
  centelha: {
    nome: 'Centelha', artigo: 'uma', grupo: 5, daLava: true,
    vida: 8, velocidade: 56, dano: 6, energia: 1, raio: 6, firmeza: 0,
    ...visual('centelha', 6, 3), ritmo: 13, sobe: 2,
    faixa: ['Centelha', 'Uma só basta: ela acende as vizinhas, e a fila inteira estoura', 0xffe14a], mostra: 1,
    estoura: {
      pavio: 0.15, raio: 34, dano: 30, parte: 0.25, noElite: 0.4, empurra: 70, porQuadro: 3,
      descansa: 0.25, // quem não é Centelha leva no máximo um estouro neste tempo: a cadeia amolece a horda, e quem termina é você
      incha: { perto: 30, espera: 54, tempo: 0.7, raio: 26, dano: 9, juntas: 3, entre: 0.4 }, // perto: onde ela para e incha. espera: onde as outras aguardam a vez
      // A Crescida é um rojão: ao estourar, solta mais estouros em roda.
      elite: { raio: 50, tempo: 1.1, fere: 42, dano: 14, roda: 6, longe: 56, entre: 0.06 },
    },
  },
};

/** A contagem da cadeia. "junta": quanto tempo ela espera pelo próximo estouro. O prêmio é uma parte da barra de mana. */
export const CADEIA = { junta: 0.5, mostra: 6, premia: 25, porElo: 0.0015, teto: 0.12, cristais: 5, fica: 1.1, tom: 0.035, tomMaximo: 1.9 };

/** Uma fila de Centelhas que serpenteia até você: a primeira cadeia da subida é certa. */
export const RASTILHO = { quantos: 18, passo: 15, longe: 350, onda: 34, vira: 0.8, inclina: 0.35, velocidade: 88, solta: 95, abre: 135 }; // abre: até a primeira chegar a esta distância, nada as acerta

/** Uma ponte de lajes sobre a lava cheia, até a ilha do outro lado, que tem cristais. Cada laje afunda depois que você passa. */
export const PONTE = {
  de: 80, ate: 300, // quanta lava ela pode cruzar
  raio: 27, passo: 34, lajes: 10, entra: 14, // entra: quanto a primeira e a última pisam no seco
  procura: 190, rumos: 48,
  dura: 14, // quanto a cheia fica no alto
  atras: 74, // a laje só começa a afundar com você a esta distância à frente dela
  barra: 0.5, naPonte: 0.35, cristais: 10, // naPonte: a parte do prêmio que fica pelo caminho
};

/** A horda vem dos quatro lados sobre a cheia, em filas, com os cantos livres. */
export const ILHA = {
  dura: 15, ondas: 4, entre: 3.6, espera: 3.5, // espera: até a primeira fila, quando não há lava
  deitada: 8, dePe: 5, passo: 22, longe: [350, 212], velocidade: 74, solta: 82, // solta: daqui em diante cada uma vem por si
  cavaleiros: 2, // nesta fila em diante, um Cavaleiro de Cinza no meio das deitadas
  barra: 0.6, cristais: 14, cura: 0.1, cada: 0.05,
};
