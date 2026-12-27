import { serie } from './visual.js';

/** Rei Gigante, guardião do andar 7. Cada Pisão abre um buraco: ele serve de abrigo para você e de armadilha para o pé dele. */
export const GIGANTE = {
  nome: 'Rei Gigante', titulo: 'o Peso do Inverno', artigo: 'o', classe: 'Gigante', chefe: true, manso: true,
  fala: 'A muralha não protege o Rei de você. Protege você dele',
  vida: 75000, velocidade: 38, dano: 14, energia: 100, raio: 30, firmeza: 1, ritmo: 6, descanso: 1.3, sobe: 34, ceu: 34,
  quadros: serie('gigante_anda_', 8), morte: serie('gigante_morte_', 5), poseLivre: 'pisao',
  ataques: [{ id: 'pisao' }, { id: 'onda' }, { id: 'varrida' }, { id: 'pedra' }, { id: 'caminhada', vida: 0.6 }, { id: 'eco', ciclo: 1 }],
  abertura: ['pisao', 'onda', 'pisao'],
  cratera: { raio: 22, maximo: 6, dura: 40, entre: 62 },
  pisao: { aviso: 1.05, raio: 40, dano: 17, horda: 0.6, afunda: 50 },
  onda: { aviso: 1.2, perto: 130, longe: 100, desvio: [0.4, 1.2], r0: 30, velocidade: 140, alcance: 280, espessura: 16, brecha: 0.284, dano: 15, horda: 0.35, dupla: { vida: 0.25, depois: 1.9, giro: [1.2, 1.8] } },
  varrida: { aviso: 1, ate: 110, raio: 105, abertura: 1, dano: 15, horda: 0.5 },
  pedra: { aviso: 1, desde: 90, largura: 48, distancia: 420, velocidade: 320, dano: 16, horda: 0.7 },
  caminhada: { aviso: 1.1, pisadas: 5, passo: 58, lado: 16, raio: 36, cada: 0.35, dano: 14, horda: 0.6, abre: [1, 3], pula: 40 },
  eco: { aviso: 1.1, raio: 36, intervalo: 0.15, minimo: 2, dano: 13, horda: 0.4 },
  tombo: 'atolado', atolado: { tempo: 2.4, fragil: 0.8, cabeca: [26, -84] },
  fases: [
    { vida: 0.6, titulo: 'A coroa rachou', texto: 'Ele vem andando na sua direção' },
    { vida: 0.25, titulo: 'A coroa caiu', texto: 'Agora a onda vem duas vezes' },
  ],
  pressa: { vida: 0.25, descanso: 0.65 },
};
