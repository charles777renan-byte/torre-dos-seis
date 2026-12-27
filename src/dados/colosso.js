import { serie } from './visual.js';

/**
 * Colosso Sete, guardião do andar 11: sete peças. A cada quinto da vida cai aquela em que você mais bateu, e ela passa a lutar sozinha.
 * Ele anda sempre virado para o mesmo lado. Por isso o lado de onde vem o seu golpe escolhe a peça.
 */
export const COLOSSO = {
  nome: 'Colosso Sete', titulo: 'a Obra sem Dono', artigo: 'o', classe: 'Colosso', chefe: true, manso: true,
  fala: 'Seis peças obedecem à sétima. A sétima não lembra a quem',
  vida: 84000, velocidade: 40, dano: 13, energia: 120, raio: 28, firmeza: 1, ritmo: 7, descanso: 1.1, sobe: 43, ceu: 44,
  quadros: serie('colosso_anda_', 8), morte: serie('colosso_morte_', 5), poseLivre: 'vapor',
  pouso: 'colossoSurge', queda: 'colossoCai', passada: { som: 'colossoPasso', quadros: 4 },
  // peca: quem faz o golpe. Sem ela, o golpe acaba. lado: -1 só vale com você à esquerda dele; 1, à direita.
  ataques: [
    { id: 'martelada', peca: 'martelo', lado: -1 }, { id: 'morsa', peca: 'morsa', lado: 1 }, { id: 'giro2', peca: 'engrenagem' },
    { id: 'cravos', peca: 'ombro' }, { id: 'vapor' }, { id: 'serao', ciclo: 1 },
  ],
  sacode: { tempo: 1, fragil: 0.35 }, // ao perder uma peça, ele balança e leva mais dano
  quedas: [0.8, 0.6, 0.4, 0.2], // parte da vida em que cai cada peça
  entreQuedas: 4, // o mínimo entre uma peça e a próxima. Até lá a vida para no quinto seguinte: quem bate forte também escolhe as quatro
  memoria: 7, // segundos em que um golpe na peça perde força na conta: vale mais o que você faz agora
  troca: 1.12, // quanto a nova escolhida precisa passar da antiga, para a rachadura não ficar pulando
  erro: 34, // sem a cabeça, a mira sai por até tantos pixels
  semPernas: { passo: 0.55, avanca: 0.3 }, // sem elas ele se arrasta: anda menos, e quase não se joga no golpe
  aoMesmoTempo: 2, // peças soltas golpeando juntas. Com o corpo, são três perigos no chão
  comCoracao: 1, // e quando só sobra o coração: a hora é de correr atrás dele
  martelada: { aviso: 1, raio: 42, dano: 16, alcance: 116, horda: 0.6, racha: { depois: 0.3, largura: 22, comprimento: 105, dano: 12 } },
  morsa: { aviso: 0.95, vao: 44, largura: 42, comprimento: 185, dano: 15, horda: 0.6, fecha: 0.75, dela: { dano: 14 } },
  giro2: { aviso: 1.15, raio: 62, porBraco: 13, ativo: 0.7, dano: 14, horda: 0.6, vira: 5 },
  cravos: { aviso: 0.95, raio: 18, quantos: 7, cada: 0.09, longe: [36, 104], entre: 40, dano: 11, horda: 0.4 },
  vapor: { aviso: 1, raio: 132, abertura: 0.3, ativo: 0.45, dano: 12, horda: 0.35 },
  serao: { aviso: 1, depois: 1.35 }, // da segunda volta: dois golpes seguidos
  pressa: { vida: 0.4, descanso: 0.8 },
  fases: [],
  coracao: {
    vida: 0.1, raio: 13, sobe: 31, fragil: 0.25, salta: 0.6, voa: 70,
    corre: 1.7, ofega: 1.35, velocidade: 62, naEsteira: 104, longe: 175, foge: 9, // "foge": segundos até ele se cansar de vez
    pulso: { aviso: 0.95, raio: 46, dano: 11 },
  },
  solta: { vida: 0.08, voa: 0.7, longe: [74, 100], altura: 60, acorda: 1.5, cura: 8 }, // vida: parte da dele. cura: ao quebrar uma
};

/** Em volta dele, uma a cada 60 graus. angulo: de que lado dele a peça fica, visto de cima. Quatro caem na luta, duas se partem no fim, e a sétima é o coração. */
export const ORDEM_DAS_PECAS = ['martelo', 'ombro', 'cabeca', 'engrenagem', 'morsa', 'pernas'];

const peca = (id, dados) => ({
  nome: 'Colosso Sete', artigo: 'o', som: 'peca', semElite: true, raro: true, daLava: true, peca: id, porGolpe: 0.2, // nenhum golpe tira mais que isto da vida dela: Devorar, Abismo e afins não a levam de uma vez
  vida: COLOSSO.vida * COLOSSO.solta.vida, dano: 11, energia: 26, firmeza: 0.9, ritmo: 7, sombra: null,
  sobe: 31, ataque: [], quadros: serie(`colosso_s_${id}_anda_`, 4), morte: serie(`colosso_s_${id}_quebra_`, 4), ...dados,
});
const DEG = Math.PI / 180;

/** As peças que caem. "golpe" são os números de quando ela luta sozinha; "cansa" é a hora de quebrá-la. */
export const PECAS = {
  martelo: peca('martelo', {
    angulo: 150 * DEG, raio: 14, velocidade: 44,
    aviso: ['O martelo se soltou', 'O lado esquerdo dele abriu. O braço agora bate sozinho'],
    golpe: { aviso: 0.95, raio: 31, dano: 13, alcance: 96, voo: 0.4, altura: 34, cansa: 1.9, espera: 1.5 },
  }),
  ombro: peca('ombro', {
    angulo: -150 * DEG, raio: 13, velocidade: 34,
    aviso: ['O ombro se soltou', 'Acabou a chuva de rebites. Agora ele atira em linha'],
    golpe: { aviso: 1, linhas: 3, abertura: 0.44, largura: 12, comprimento: 250, ativo: 0.15, dano: 11, alcance: 190, cansa: 1.7, espera: 1.8 },
  }),
  cabeca: peca('cabeca', {
    angulo: -90 * DEG, raio: 14, velocidade: 40, // não anda: salta. A velocidade é só de quem a esteira leva
    aviso: ['A cabeça se soltou', 'Sem ela, ele erra a mira. A bigorna salta sozinha'],
    golpe: { aviso: 0.85, raio: 26, dano: 13, alcance: 260, saltos: 3, passo: 66, voo: 0.5, altura: 58, entre: 0.25, cansa: 2.1, espera: 1.2 },
  }),
  engrenagem: peca('engrenagem', {
    angulo: -30 * DEG, raio: 14, velocidade: 40,
    aviso: ['A engrenagem se soltou', 'Ele não gira mais. Ela rola atrás de você'],
    golpe: { aviso: 0.9, largura: 28, passa: 95, maximo: 260, velocidade: 235, dano: 12, alcance: 170, vezes: 2, entre: 0.3, cansa: 1.9, espera: 1.5 },
  }),
  morsa: peca('morsa', {
    angulo: 30 * DEG, raio: 14, velocidade: 48,
    aviso: ['A morsa se soltou', 'O lado direito dele abriu. Cuidado com ela nas esteiras'],
    golpe: { aviso: 0.95, largura: 30, passa: 110, maximo: 340, velocidade: 300, dano: 13, alcance: 200, vezes: 1, entre: 0, cansa: 1.9, espera: 1.7 },
  }),
  pernas: peca('pernas', {
    angulo: 90 * DEG, raio: 14, velocidade: 56,
    aviso: ['As pernas se soltaram', 'Ele se arrasta nos cabos. Elas marcham para cima de você'],
    golpe: { aviso: 0.9, raio: 21, passos: 4, passo: 36, entre: 0.26, dano: 11, alcance: 150, cansa: 1.8, espera: 1.4 },
  }),
};
