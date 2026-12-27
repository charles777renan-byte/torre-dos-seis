import { serie } from './visual.js';
import { GIGANTE } from './gigante.js';
import { DRAGAO } from './dragao.js';
import { VERME } from './verme.js';
import { TITA } from './tita.js';
import { COLOSSO } from './colosso.js';
import { FENIX } from './fenix.js';

// Chefes: um por andar. "ataques" pode exigir ciclo (volta) ou pouca vida.
export const AGENDA = { chega: 300, aviso: 5 };
export const RECOMPENSA = { cura: 0.3, sorteios: 1 };
export const AVISO_MINIMO = 0.7; // todo ataque é sinalizado por pelo menos este tempo

export const CHEFES = {
  golem: {
    nome: 'Golem de Cerco', titulo: 'o Portão que Anda', artigo: 'o', classe: 'Golem', chefe: true,
    fala: 'Alguém mandou guardar esta porta. Faz tanto tempo que ele virou a porta',
    vida: 6800, velocidade: 40, dano: 12, energia: 40, raio: 27, firmeza: 1, ritmo: 8, descanso: 1.5, sobe: 28,
    quadros: serie('golem_anda_', 8), morte: serie('golem_morte_', 5), poseLivre: 'golpe',
    ataques: [{ id: 'golpe' }, { id: 'giro' }, { id: 'investida', vida: 0.4 }, { id: 'tremor', ciclo: 1 }],
    golpe: { aviso: 0.85, raio: 44, dano: 15, anel: { velocidade: 150, alcance: 250, espessura: 14, brecha: 0.5, desvio: 0.9, dano: 12 } },
    giro: { aviso: 1, raio: 80, duracao: 1, dano: 14 },
    investida: { aviso: 0.95, largura: 54, distancia: 270, velocidade: 430, dano: 17 },
  },
  aranha: {
    nome: 'Rainha Aranha', titulo: 'a Coroa de Seda', artigo: 'a', classe: 'RainhaAranha', chefe: true,
    fala: 'Cada fio da mata termina nela. Você pisou em um',
    vida: 17000, velocidade: 52, dano: 11, energia: 60, raio: 25, firmeza: 1, ritmo: 12, descanso: 1.3, distancia: 120, sobe: 19,
    quadros: serie('aranha_anda_', 8), morte: serie('aranha_morte_', 5), poseLivre: 'veneno',
    ataques: [{ id: 'teia' }, { id: 'veneno' }, { id: 'casulos' }, { id: 'bote', ciclo: 1 }],
    teia: { aviso: 1, raio: 64, duracao: 8, quantidade: 2 },
    veneno: { aviso: 0.9, raio: 25, quantidade: 11, intervalo: 0.13, espalha: 125, dano: 12 },
    casulos: { quantidade: 3, distancia: 95 },
    bote: { aviso: 0.9, largura: 46, distancia: 320, velocidade: 480, dano: 15 },
  },
  lich: {
    nome: 'Lich', titulo: 'o Contador de Ossos', artigo: 'o', classe: 'Lich', chefe: true,
    fala: 'Ele contou cada osso desta cripta. Falta o seu',
    vida: 45000, velocidade: 44, dano: 12, energia: 80, raio: 23, firmeza: 1, ritmo: 7, descanso: 1.3, distancia: 130, sobe: 26,
    quadros: serie('lich_anda_', 8), morte: serie('lich_morte_', 5), poseLivre: 'almas',
    ataques: [{ id: 'formacao' }, { id: 'linhas' }, { id: 'almas' }, { id: 'covas', vida: 0.6 }, { id: 'cruz', ciclo: 1 }],
    formacao: { aviso: 0.9, vagas: 8, espera: 12, quantos: 14, marcham: 30, marcha: 2.5, pista: 90 },
    linhas: { aviso: 1, linhas: 4, espaco: 92, largura: 26, comprimento: 640, ativo: 0.3, dano: 14 },
    almas: { aviso: 0.9, raio: 120, abertura: 0.75, projeteis: 7, velocidade: 95, vida: 2.8, dano: 10 },
    covas: { aviso: 0.9, raio: 30, quantidade: 6, intervalo: 0.32, adiante: 66, passo: 32, dano: 13 },
    cruz: { aviso: 1, intervalo: 1.1, dano: 14 },
  },
  // Copia até quatro elementos da partida; as medidas de cada um estão em "magias".
  reflexo: {
    nome: 'O Reflexo', titulo: 'o Outro Lado do Vidro', artigo: '', classe: 'Reflexo', chefe: true,
    fala: 'Cada magia que você usou na subida, ele guardou',
    vida: 104000, velocidade: 52, dano: 17, energia: 120, raio: 22, firmeza: 1, ritmo: 7, descanso: 1.2, distancia: 115, sobe: 9,
    quadros: serie('reflexo_anda_', 8), morte: serie('reflexo_morte_', 5), poseLivre: 'estilhacos', queda: 'espelhoQuebra',
    ataques: [{ id: 'estilhacos' }, { id: 'cruzado', ciclo: 1 }],
    estilhacos: { aviso: 0.9, quantidade: 5, abertura: 0.75, comprimento: 330, largura: 14, dano: 17 },
    cruzado: { aviso: 0.9, intervalo: 0.9 },
    erro: 9, // quantos pixels ele erra a mira
    pressa: { vida: 0.4, descanso: 0.55 }, // com pouca vida ele descansa menos, mas avisa pelo mesmo tempo
    absorvido: { folga: 1.2, nevasca: { bracos: 6, comprimento: 320, largura: 16, galhoEm: 120, galho: 42 } },
    magias: {
      fogo: { aviso: 0.9, quantidade: 4, intervalo: 0.28, raio: 30, dano: 17 },
      gelo: { aviso: 0.95, quantidade: 8, comprimento: 320, largura: 18, dano: 17 },
      raio: { aviso: 0.85, quantidade: 3, intervalo: 0.55, largura: 20, desvio: 18, dobra: 10, trecho: 46, sobra: 60, dano: 17 },
      vento: { aviso: 1, raio: 190, abertura: 0.3, dano: 17 },
      sombra: { aviso: 0.9, quantidade: 7, lugares: 9, raio: 26, distancia: 62, centro: 1, raioDoCentro: 42, dano: 17 },
      luz: { aviso: 1, intervalo: 0.8, largura: 44, comprimento: 520, dano: 14 },
      terra: { aviso: 0.85, quantidade: 6, intervalo: 0.12, raio: 24, corredor: 46, fecha: 0.8, dano: 17 },
      agua: { aviso: 0.9, raio: 40, velocidade: 140, alcance: 260, espessura: 14, brecha: 0.5, desvio: 0.7, dano: 17 },
      sangue: { aviso: 1.2, raio: 92, dano: 19 },
      tempo: { aviso: 0.8, quantidade: 6, intervalo: 0.2, lembra: 2, raio: 26, dano: 17 },
    },
  },
  // Ergue blocos de gelo. Se a investida bate num deles, é o Urso que cai.
  urso: {
    nome: 'Urso Ancestral', titulo: 'o Sono Quebrado', artigo: 'o', classe: 'Urso', chefe: true,
    fala: 'Dormia desde antes da torre. Você fez barulho',
    vida: 12400, velocidade: 46, dano: 13, energia: 60, raio: 27, firmeza: 1, ritmo: 7, descanso: 1.3, sobe: 28,
    quadros: serie('urso_anda_', 8), morte: serie('urso_morte_', 5), poseLivre: 'patada',
    ataques: [{ id: 'patada' }, { id: 'investida' }, { id: 'teto' }, { id: 'muro', vida: 0.6 }, { id: 'rugido', ciclo: 1 }],
    abertura: ['patada', 'investida'],
    patada: { aviso: 1, ate: 140, raio: 95, abertura: 0.65, dano: 15, blocos: 4, longe: 150, passo: 62, dupla: { vida: 0.6, depois: 0.8, giro: 1 } },
    investida: { aviso: 1, desde: 90, largura: 56, distancia: 300, velocidade: 420, dano: 17, noGelo: 80, seguidas: { vida: 0.25, vezes: 3 } },
    teto: { aviso: 1, raio: 24, quantidade: 6, intervalo: 0.12, perto: 75, longe: 130, dano: 12, horda: 0.4, blocos: 2 },
    muro: { aviso: 1.1, raio: 30, minimo: 3, quantidade: 8, intervalo: 0.12, dano: 12 },
    rugido: { aviso: 1, velocidade: 150, alcance: 250, espessura: 14, brecha: 0.55, desvio: 0.8, dano: 12 },
    tombo: 'caido', caido: { tempo: 2.2, fragil: 0.35, cabeca: [54, -34] },
    pressa: { vida: 0.25, descanso: 0.65 },
  },
  // Só a cabeça leva dano. O corpo é parede: divide a tela e protege da horda.
  serpente: {
    nome: 'Serpente do Lago', titulo: 'o Fundo que Sobe', artigo: 'a', classe: 'Serpente', chefe: true,
    fala: 'O lago não tem fundo. Tem dona',
    vida: 23900, velocidade: 55, dano: 12, energia: 80, raio: 22, firmeza: 1, ritmo: 7, descanso: 1.2, distancia: 125, sobe: 25,
    quadros: serie('serpente_anda_', 8), morte: serie('serpente_morte_', 5), poseLivre: 'jatos',
    ataques: [{ id: 'travessia' }, { id: 'mergulho' }, { id: 'jatos' }, { id: 'aperto', vida: 0.6 }, { id: 'cruz', ciclo: 1 }],
    chegada: { aviso: 1.2, raio: 46, dano: 14 },
    travessia: { aviso: 1.1, largura: 34, ativo: 0.2, cabeca: 130, corpo: 450, inclina: 0.44, dano: 14, horda: 0.4, dura: 6, pausa: 10, vaos: [110, 270], meia: 32, jatosEm: 1.5 },
    mergulho: { aviso: 1, segue: 0.8, raio: 34, dano: 16, intervalo: 0.9, perto: 140, vezes: [1, 2, 3] },
    jatos: { aviso: 1, raio: 230, abertura: 0.15, entre: 0.7, depois: 0.9, ativo: 0.2, dano: 13 },
    aperto: { aviso: 1.1, raio: 190, velocidade: 55, ate: 40, espessura: 18, brecha: 0.42, dano: 15, longe: 210, horda: 0.6, esmaga: 60, meio: 46 },
    cruz: { aviso: 1.1, intervalo: 0.9, dura: 4 },
    tombo: 'encalhada', encalhada: { tempo: 2.5, fragil: 0.35, cabeca: [30, -26] },
    fases: [0.6, 0.3], // abaixo disto ela mergulha mais vezes seguidas
    pressa: { vida: 0.3, descanso: 0.65 },
  },
  gigante: GIGANTE,
  dragao: DRAGAO,
  verme: VERME,
  tita: TITA,
  colosso: COLOSSO,
  fenix: FENIX,
};

/** Ataque que o chefe ganha ao absorver um evento. */
export const ATAQUES_DE_EVENTO = {
  lua: { aviso: 0.85, largura: 34, comprimento: 420, dano: 13 },
  nevasca: { aviso: 0.8, projeteis: 14, velocidade: 80, dano: 10 },
  tempestade: { aviso: 0.95, raio: 32, quantidade: 6, espalha: 95, dano: 12 },
  fendas: { aviso: 0.9, raio: 30, quantidade: 5, intervalo: 0.35, dano: 13 },
  degelo: { aviso: 0.95, faixas: 3, largura: 40, espaco: 110, comprimento: 640, inclina: 0.35, dano: 13 },
  erupcao: { aviso: 0.95, raio: 32, quantidade: 5, espalha: 84, intervalo: 0.55, dano: 13, seguro: 6, horda: 0.5, elite: 0.1 },
};
