import { serie } from './visual.js';

/**
 * Titã de Magma, guardião do andar 10. Cresce com o tempo, e quem bate forte o faz encolher.
 * Um par [a, b] vai do tamanho 1 ao 5.
 */
export const TITA = {
  nome: 'Titã de Magma', titulo: 'o Rio de Pé', artigo: 'o', classe: 'Tita', chefe: true, manso: true,
  fala: 'O rio cansou de correr e ficou de pé',
  vida: 62000, velocidade: 42, dano: 13, energia: 120, raio: 27, firmeza: 1, ritmo: 6, descanso: 1.2, sobe: 34, ceu: 42,
  quadros: serie('tita_anda_', 8), morte: serie('tita_morte_', 5), poseLivre: 'punho',
  pouso: 'titaSurge', queda: 'titaCai', passada: { som: 'titaPasso', quadros: 4 },
  ataques: [{ id: 'punho' }, { id: 'palmada' }, { id: 'bebe' }, { id: 'explode' }, { id: 'socos', ciclo: 1 }],
  abertura: ['punho', 'palmada', 'bebe'],
  tamanhos: { comeca: 2, maior: 5, grande: 4, escala: [0.75, 1.3], muda: 0.35 }, // "grande": daqui em diante as placas se afastam
  cresce: { cada: 7, respiro: 3, depressa: { vida: 0.6, cada: 6 } }, // "respiro": o mínimo entre encolher e voltar a crescer
  // Parte da vida que precisa sair para ele descer um tamanho, conforme o tamanho de onde ele desce. Quanto maior, mais mole.
  encolhe: { tempo: 0.6, parte: [Infinity, 0.4, 0.22, 0.13, 0.07] },
  punho: {
    aviso: 1, demora: [0, 0.2], raio: [30, 52], dano: 15, alcance: [52, 112], horda: 0.6,
    respingos: { quantos: 3, raio: [15, 20], cada: 0.18, passo: [32, 62], dano: 12 },
    poca: { vida: 0.5, tempo: 2, parte: 0.55 }, duplo: { vida: 0.3, depois: 1.35 },
  },
  socos: { aviso: 1, quantos: 3 }, // da segunda volta: o punho três vezes, com os números dele
  palmada: {
    aviso: 1.05, demora: [0, 0.15], meio: 48, largura: [44, 80], comprimento: [120, 220], desvio: [0.2, 0.4], dano: 15, horda: 0.6,
    anel: { depois: 0.45, r0: 40, velocidade: 130, alcance: 240, espessura: 14, brecha: 0.5, desvio: [0.45, 0.85], dano: 12 },
  },
  bebe: { aviso: 0.7, tempo: 3, cada: 14, procura: 170, anda: 1.7, limite: 2.6, beira: 24, seca: 88, folga: 1.4, fragil: 0.5, encolhe: 0.07 },
  explode: { aviso: 1.6, raio: 215, dano: 22, ilhas: 3, ilha: 32, perto: [50, 110], entre: 96, volta: 2, seca: 3.2, horda: 0.7 },
  fases: [
    { vida: 0.6, titulo: 'As placas se soltaram', texto: 'Ele cresce mais depressa' },
    { vida: 0.3, titulo: 'O rio ferveu', texto: 'Agora ele soca duas vezes' },
  ],
  pressa: { vida: 0.3, descanso: 0.65 },
};
