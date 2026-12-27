import { serie } from './visual.js';

/** Verme das Minas, guardião do andar 9. A boca aberta engole tudo o que entra nela, e um Barril Vivo explode lá dentro. */
export const VERME = {
  nome: 'Verme das Minas', titulo: 'a Fome de Pedra', artigo: 'o', classe: 'Verme', chefe: true, manso: true,
  fala: 'Cada túnel daqui tem o tamanho dele',
  vida: 15000, velocidade: 30, dano: 13, energia: 80, raio: 27, firmeza: 1, ritmo: 7, descanso: 1.3, distancia: 105, sobe: 28, ceu: 28,
  quadros: serie('verme_anda_', 8), morte: serie('verme_morte_', 5), poseLivre: 'cuspe',
  pouso: 'vermeSurge', queda: 'vermeCai', passada: { som: 'vermeRasteja', quadros: 8 },
  ataques: [{ id: 'mergulho2' }, { id: 'cuspe' }, { id: 'boca' }, { id: 'anel', vida: 0.6 }, { id: 'salva', ciclo: 1 }],
  abertura: ['cuspe', 'boca', 'mergulho2'],
  chegada: { aviso: 1.2, raio: 46, dano: 14 },
  // entra: ainda à mostra. segue: a rachadura corre atrás de você. parado: à mostra entre dois saltos. fatia: quanto da luta ele pode passar embaixo da terra.
  mergulho2: { aviso: 0.8, entra: 0.35, segue: 1, raio: 36, ativo: 0.2, dano: 16, horda: 0.5, parado: 0.5, vezes: [1, 2, 3], fatia: 0.23, longe: 265, seco: 110 },
  cuspe: { aviso: 1, quantidade: 5, raio: 25, vao: 30, perto: 75, longe: 340, desnivel: 16, intervalo: 0.08, dano: 13, horda: 0.4 },
  salva: { aviso: 1, depois: 0.95, dano: 13 }, // extra da segunda volta: outra leva cai nos vãos da primeira
  // deita: ainda no lugar. gira: radianos por segundo da saída. meio: o fim do aperto também cai no centro.
  anel: { aviso: 1.35, deita: 0.3, raio: 160, ate: 46, velocidade: 45, espessura: 22, brecha: 0.62, gira: 0.3, dano: 15, meio: 50, horda: 0.6, empurra: 150 },
  // puxa: px/s em você. chama: a que distância o barril conta como perto. chega: quando ele deve entrar na boca, depois de aberta.
  boca: {
    aviso: 1, dura: 2.2, alcance: 220, abertura: 0.55, puxa: 28, horda: 150, goela: { adiante: 34, raio: 24, dano: 13 }, folga: 12,
    cabem: 8, marcas: 3, isca: { perto: 230, velocidade: 150, borda: 24, chega: 0.6, engole: 0.4 },
  },
  tombo: 'engasgado', engasgado: { tempo: 2.5, fragil: 0.4, cabeca: [70, 6] },
  fases: [
    { vida: 0.6, titulo: 'O chão se fecha', texto: 'O corpo dele cerca você. Corra para a saída' },
    { vida: 0.3, titulo: 'A fome aperta', texto: 'Agora ele salta três vezes seguidas' },
  ],
  pressa: { vida: 0.3, descanso: 0.65 },
};
