import { serie } from './visual.js';

/** Dragão Branco, guardião do andar 8. O sopro dele vira gelo, e no gelo quem sabe correr é você. */
export const DRAGAO = {
  nome: 'Dragão Branco', titulo: 'a Guarda do Ninho', artigo: 'o', classe: 'Dragao', chefe: true, manso: true,
  fala: 'Um dos ovos deste ninho não é dele. É o que ele mais guarda',
  vida: 130000, velocidade: 56, dano: 13, energia: 120, raio: 28, firmeza: 1, ritmo: 7, descanso: 1.2, distancia: 115, sobe: 30, ceu: 28,
  quadros: serie('dragao_anda_', 8), morte: serie('dragao_morte_', 5), poseLivre: 'sopro',
  ataques: [{ id: 'sopro' }, { id: 'rasante' }, { id: 'chuva' }, { id: 'vendaval' }, { id: 'cruz', ciclo: 1 }],
  abertura: ['sopro', 'absorvido'],
  sopro: { aviso: 1.1, raio: 210, abre: 2.094, fatias: 8, varre: 1.6, ativo: 0.24, dano: 16, prende: 3, leque: 8, volta: { vida: 0.35, pausa: 0.7 } },
  rasante: { aviso: 1.1, sobe: 0.6, largura: 60, corre: 380, velocidade: 560, pouso: 46, dano: 17, horda: 0.5, duplo: { vida: 0.65, depois: 0.9 } },
  chuva: { aviso: 1, raio: 22, quantidade: 8, intervalo: 0.1, perto: 60, longe: 140, dano: 13, horda: 0.4, crava: 0.9, volta: { vida: 0.65, quantas: 5, aviso: 1, largura: 14 } },
  vendaval: { aviso: 1.05, r0: 28, velocidade: 150, alcance: 250, espessura: 14, brecha: 0.55, intervalo: 0.9, giro: 0.9, dano: 13, sopra: 120 },
  cruz: { aviso: 1.1, intervalo: 0.9, dano: 15 },
  absorvido: { folga: 1.2, nevasca: { aviso: 2, rajadas: 3, intervalo: 1, ativo: 0.2, olho: 130, ate: 230, dano: 10, prende: 1.5 } },
  tombo: 'escorregado', escorregado: { tempo: 2.6, fragil: 1.2, cabeca: [68, -16] }, tromba: 40,
  fases: [
    { vida: 0.65, titulo: 'O teto se foi', texto: 'Agora o céu inteiro é dele' },
    { vida: 0.35, titulo: 'O bloco de gelo trincou', texto: 'Alguém se mexeu lá dentro' },
  ],
  pressa: { vida: 0.35, descanso: 0.65 },
};
