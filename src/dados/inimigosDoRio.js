// Os inimigos e as cenas do Rio de Lava (andar 10). Tempos em segundos, ângulos em radianos, distâncias em pixels.
import { visual } from './visual.js';

/** O fogo que a horda deixa no chão. Ver entidades/Rastros.js. */
export const RASTRO = {
  quantos: 96, // círculos acesos ao mesmo tempo
  dano: 5, cada: 0.5, // no total: estar em dois círculos não fere duas vezes. Como o da lava, não cresce com a torre
  protege: 0.2, // segundos de proteção depois da queimadura: ninguém usa o fogo como escudo
  aviso: 0.5, // só a marca no chão, antes de queimar
  some: 0.6, // pisca no fim
  saida: 0.79, // o fogo novo sempre deixa livre, em volta de você, uma fatia inteira deste tamanho (45 graus)
  alcance: 330, // até onde se procura essa fatia
  causa: { nome: 'Rastro de fogo', artigo: 'o' },
};

export const INIMIGOS_DO_RIO = {
  // daLava: atravessa a lava sem se queimar.
  // mostra: o modo que prova que ela já fez o gesto da faixa. Até lá, quem estreia no andar não cai. Ver entidades/Momentos.js.
  // rastro: anda em curva em volta de você e risca o chão com fogo. Ver entidades/Salamandras.js.
  // Com a cauda no ar ela só anda; com a cauda no chão (quadros "fogo"), risca.
  salamandra: {
    nome: 'Salamandra', artigo: 'uma', maximo: 6, daLava: true,
    vida: 34, velocidade: 58, dano: 10, energia: 3, raio: 11, firmeza: 0.2,
    ...visual('salamandra', 8), ritmo: 11,
    faixa: ['Salamandra', 'O rastro dela queima. Ela anda em curva: corte por dentro', 0xffb02e], mostra: 1,
    rastro: {
      raio: 11, dura: 3, duraElite: 5, passo: 13,
      volta: [90, 150], perto: 60, // a que distância ela dá a volta, e quanto antes disso já começa a riscar
      giro: 2.6, // com que pressa o rumo muda
      vira: [2.6, 4.2], arco: 2.6, gesto: 0.55, // de quanto em quanto tempo troca de lado, e quanto da sua volta ela faz no máximo antes disso
    },
  },
  // parte: como ele se abre, a poça onde caiu e o pulo dos pedaços. Ver entidades/Magmas.js. divide.elite: em quantos se parte o Crescido.
  magma: {
    nome: 'Slime de Magma', artigo: 'um', daLava: true,
    vida: 14, velocidade: 40, dano: 9, energia: 1, raio: 9, firmeza: 0,
    ...visual('magma', 8, 3), ritmo: 9, sobe: 3,
    faixa: ['Slime de Magma', 'Ele se parte em dois e queima o chão onde cai', 0xf0601c],
    divide: { id: 'magminha', quantos: 2, elite: 3 },
    parte: { abre: 0.16, raio: 16, dura: 2, juntas: 14, meio: 18, pulo: 0.35, altura: 13, forca: 130 }, // juntas: poças acesas ao mesmo tempo. meio: de quão longe do centro sai cada pedaço
  },
  // Só surge de um Slime de Magma. Quase não dá mana: a conta do par é a de um Slime Glacial.
  magminha: {
    nome: 'Magminha', artigo: 'um', daLava: true, semElite: true,
    vida: 5, velocidade: 48, dano: 5, energia: 0.1, raio: 6, firmeza: 0,
    ...visual('magminha', 6), ritmo: 14,
  },
};

/** A lava desce e fica embaixo por "dura" segundos, com cristais pelo leito do rio. */
export const VAZANTE = { dura: 10, veios: 2, entre: 2.6, passo: 24, folga: 10, procura: 230 };

/** Salamandras em fila riscam uma cerca de lado a lado da tela. "vao": meia largura da passagem. */
export const CERCA = {
  quantos: 5, minimo: 3, entre: 62, velocidade: 125, longe: 385, sai: 400, inclina: 0.22,
  ao: 62, vao: 40, desvio: 90, // a que distância de você ela passa, e quão longe do seu lado fica a passagem
  aviso: 1.4, dura: 3.2, brilha: 1.5,
};
