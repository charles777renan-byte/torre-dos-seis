// Famílias de desenhos que nascem fora da linha principal e entram na textura 'arte' como mais uma folha dela. Só contas, sem Phaser:
// este arquivo roda igual no jogo, no operário e nos testes.
import { PALETA } from './paleta.js';
import { quadrosDosGuardioes } from './guardioes.js';
import { quadrosDaRainha } from './rainha.js';
import { quadrosDoLich } from './lich.js';
import { quadrosDoEspelho } from './espelho.js';
import { quadrosDoUrso } from './urso.js';
import { quadrosDaSerpente } from './serpente.js';
import { quadrosDoGigante } from './gigante.js';
import { quadrosDoDragao } from './dragao.js';
import { bichosDasGeleiras } from './geleiras.js';
import { bichosDoForte } from './forte.js';
import { bichosDoNinho } from './ninho.js';
import { quadrosDasMinas, quadrosDoRio } from './forja.js';
import { quadrosDaOficina, quadrosDoVulcao } from './forja2.js';
import { quadrosDoVerme } from './verme.js';
import { quadrosDoTita } from './tita.js';
import { quadrosDoColosso, camadasDoColosso } from './colosso.js';
import { quadrosDeRaiNaLoja } from './raiNaLoja.js';
import { quadrosDaFenix } from './fenix.js';
import { quadrosDeRai } from './rai.js';

/** Família → { quem: reconhece os quadros dela só pelo nome, fazer: desenha }. A ordem é a da subida: é nela que o operário trabalha. */
export const FAMILIAS = {
  golem: { quem: /^golem_/, fazer: quadrosDosGuardioes },
  rainha: { quem: /^(rainha|aranha)_/, fazer: quadrosDaRainha },
  lich: { quem: /^lich_/, fazer: quadrosDoLich },
  reflexo: { quem: /^reflexo_/, fazer: quadrosDoEspelho },
  geleiras: { quem: /^(slimeGlacial|lobo|peixe|ondina)_/, fazer: bichosDasGeleiras },
  urso: { quem: /^urso_/, fazer: quadrosDoUrso },
  serpente: { quem: /^serpente_/, fazer: quadrosDaSerpente },
  forte: { quem: /^(escudeiro|arremessador)_/, fazer: bichosDoForte },
  gigante: { quem: /^gigante_/, fazer: quadrosDoGigante },
  ninho: { quem: /^(filhote|cultista)_/, fazer: bichosDoNinho },
  dragao: { quem: /^dragao_/, fazer: quadrosDoDragao },
  minas: { quem: /^((kobold|barril|vagonete)_|chao_(picareta|lampiao|escora|carrinhoTombado|cristaisDaMina)$)/, fazer: quadrosDasMinas },
  rio: { quem: /^((salamandra|magma|magminha)_|chao_(basaltoQuebrado|cranioDeLagarto|pedraComBrasa)$)/, fazer: quadrosDoRio },
  verme: { quem: /^verme_/, fazer: quadrosDoVerme },
  tita: { quem: /^tita_/, fazer: quadrosDoTita },
  colosso: { quem: /^colosso_(?!p_)/, fazer: quadrosDoColosso },
  camadasDoColosso: { quem: /^colosso_p_/, fazer: camadasDoColosso },
  fenix: { quem: /^fenix_/, fazer: quadrosDaFenix },
  rai: { quem: /^rai_/, fazer: quadrosDeRai },
  oficina: { quem: /^(automato|torreta|prensa|cabo)_/, fazer: quadrosDaOficina },
  vulcao: { quem: /^(cinza|centelha|pedra_erupcao|ponte)_/, fazer: quadrosDoVulcao },
  raiCena: { quem: /^raiCena_/, fazer: quadrosDeRaiNaLoja },
};
const IDS = Object.keys(FAMILIAS);

/** A família de um quadro, pelo nome, ou undefined. */
export const familiaDe = (nome) => (typeof nome === 'string' ? IDS.find((k) => FAMILIAS[k].quem.test(nome)) : undefined);

/** Parte desenhada da matriz. Os ícones ficam inteiros, porque alguns são cortados na tela. */
export function recorte(nome, m) {
  if (nome.startsWith('icone_')) return { x: 0, y: 0, l: m[0].length, a: m.length };
  let x0 = m[0].length; let x1 = -1; let y0 = m.length; let y1 = -1;
  m.forEach((linha, y) => linha.forEach((c, x) => {
    if (c === '.') return;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }));
  return x1 < 0 ? { x: 0, y: 0, l: 1, a: 1 } : { x: x0, y: y0, l: x1 - x0 + 1, a: y1 - y0 + 1 };
}

/** Distribui retângulos em prateleiras dentro de uma textura. */
export function prateleiras(larguraMax) {
  let x = 1;
  let y = 1;
  let alto = 0;
  return (l, a) => {
    if (x + l + 1 > larguraMax) { x = 1; y += alto + 1; alto = 0; }
    const p = { x, y };
    x += l + 1;
    alto = Math.max(alto, a);
    return p;
  };
}

/** Reserva o lugar de cada desenho numa folha, do mais alto para o mais baixo. Nomes que dividem a mesma matriz dividem o lugar. */
export function arrumar(desenhos, largura) {
  const lugar = prateleiras(largura);
  const dados = new Map(); // matriz → lugar
  return Object.entries(desenhos).map(([nome, m]) => ({ nome, m, r: recorte(nome, m) })).sort((a, b) => b.r.a - a.r.a)
    .map((d) => { if (!dados.has(d.m)) dados.set(d.m, lugar(d.r.l, d.r.a)); return { ...d, p: dados.get(d.m) }; });
}

const emNumeros = (paleta) => Object.fromEntries(Object.entries(paleta).map(([c, h]) => [c, [1, 3, 5, 7].map((i) => (i < h.length ? parseInt(h.slice(i, i + 2), 16) : 255))]));

/** Pinta em "px" (4 bytes por ponto, L de largura) os desenhos já arrumados. paletaDe(nome) dá as cores de cada um. */
export function pintarPontos(px, L, lugares, paletaDe) {
  const prontas = new Map();
  for (const { nome, m, r, p } of lugares) {
    const paleta = paletaDe(nome);
    if (!prontas.has(paleta)) prontas.set(paleta, emNumeros(paleta));
    const cores = prontas.get(paleta);
    for (let y = 0; y < r.a; y++) {
      for (let x = 0; x < r.l; x++) {
        const c = m[r.y + y][r.x + x];
        if (c !== '.') px.set(cores[c], ((p.y + y) * L + p.x + x) * 4);
      }
    }
  }
}

export const LARGURA = 1024;

/** Desenha uma família inteira. "nomes" guarda a ordem em que foram desenhados, que é a da animação; "lugares" vem do mais alto para o mais baixo. */
export function montarFolha(id) {
  const desenhos = FAMILIAS[id].fazer();
  const feitos = arrumar(desenhos, LARGURA);
  const altura = 1 + feitos.reduce((a, { p, r }) => Math.max(a, p.y + r.a), 1);
  const px = new Uint8ClampedArray(LARGURA * altura * 4);
  pintarPontos(px, LARGURA, feitos, () => PALETA);
  return { id, altura, px, nomes: Object.keys(desenhos), lugares: feitos.map(({ nome, m, r, p }) => ({ nome, r, p, L: m[0].length, A: m.length, sombra: linhaDaSombra(m) })) };
}

/** A primeira linha da sombra pintada no chão de quem é grande (os chefes), ou 0. O contorno do contraste para ali. */
export const linhaDaSombra = (m) => (m.length < 100 ? 0 : Math.max(0, m.findIndex((l) => l.includes('_'))));

const nomes = new Map();
/** Os nomes de uma família sem precisar de textura: desenha uma vez e guarda só a lista. É o caminho dos testes. */
export function nomesDesenhados(id) {
  if (!nomes.has(id)) nomes.set(id, Object.keys(FAMILIAS[id].fazer()));
  return nomes.get(id);
}
