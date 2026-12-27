// O relevo de cada andar com lava: uma altura por célula de 4 px, num mapa de 1024 px que se repete.
// A lava cobre tudo que é mais baixo que o nível dela. Contas puras: a maré que se move está em entidades/Mare.js.
import { PASSOS } from '../dados/lava.js';

export const LADO = 1024;
export const CELULA = 4;
export const COLUNAS = LADO / CELULA;
export const LONGE = 60; // daqui em diante não importa o quanto a beira está longe
const TAU = Math.PI * 2;
const RESTO = COLUNAS - 1; // COLUNAS é potência de 2
const resto = (a, b) => ((a % b) + b) % b;
/** Diferença entre dois lugares num mapa que se repete: sempre pela cópia mais perto. */
const volta = (d) => resto(d + LADO / 2, LADO) - LADO / 2;

const sorteio = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };

/** Manchas suaves que se repetem a cada volta do mapa. De 0 a 1. */
function ruido(semente, passo) {
  const r = sorteio(semente);
  const n = LADO / passo;
  const v = Float64Array.from({ length: n * n }, () => r());
  const macio = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const u = resto(x, LADO) / passo;
    const w = resto(y, LADO) / passo;
    const i = Math.floor(u);
    const j = Math.floor(w);
    const a = macio(u - i);
    const b = macio(w - j);
    const e = (i + 1) % n;
    const f = ((j + 1) % n) * n;
    const c = j * n;
    return (v[c + i] * (1 - a) + v[c + e] * a) * (1 - b) + (v[f + i] * (1 - a) + v[f + e] * a) * b;
  };
}

/** O trilho do vagonete cruza as Minas deitado, a cada meio mapa. Nenhum poço chega nele. */
export const TRILHO = { y: 192, cada: 512, meia: 13 };

/** Poços redondos: 0 no fundo, e a altura sobe com a distância. */
function pocos(semente, quantos, raio) {
  const r = sorteio(semente);
  const l = [];
  for (let vez = 0; l.length < quantos && vez < 9000; vez++) {
    const p = [r() * LADO, r() * LADO, raio * (0.8 + r() * 0.5)];
    if (Math.abs(resto(p[1], TRILHO.cada) - TRILHO.y) > 110 && l.every((q) => Math.hypot(volta(p[0] - q[0]), volta(p[1] - q[1])) > 205)) l.push(p);
  }
  return (x, y) => {
    let menor = Infinity; // ao quadrado
    for (const [a, b, c] of l) {
      const dy = (y - b - LADO * Math.round((y - b) / LADO)) * 1.2;
      const fundo = menor * c * c;
      if (dy * dy > fundo) continue;
      const dx = x - a - LADO * Math.round((x - a) / LADO);
      if (dx * dx + dy * dy < fundo) menor = (dx * dx + dy * dy) / (c * c);
    }
    return Math.sqrt(menor);
  };
}

/**
 * As ilhas do Vulcão: meio e meia-largura. Quem luta cabe em qualquer uma delas, e as pontes ligam só algumas:
 * a maré comum as deixa de fora, a maior as cobre.
 */
const ILHAS_DO_VULCAO = [
  { x: 176, y: 168, a: 148, b: 112 }, { x: 694, y: 150, a: 142, b: 114 },
  { x: 350, y: 520, a: 146, b: 110 }, { x: 866, y: 498, a: 146, b: 114 },
  { x: 522, y: 846, a: 148, b: 112 }, { x: 10, y: 852, a: 144, b: 114 },
];
/** O meio de cada uma depois das voltas da beira, medido: uma roda deste raio em torno dele fica seca na cheia comum. */
export const MEIOS_DO_VULCAO = { raio: 100, lugares: [[152, 160], [670, 146], [334, 520], [846, 494], [508, 856], [28, 862]] };
const PONTES = [[0, 2], [2, 4], [4, 3], [3, 1], [1, 5]];
const MEIA_PONTE = 20;
const VAUS = [[5, 0], [5, 3], [4, 1]]; // só na baixa: nenhuma ilha fica sem saída, e dá para correr em volta
const FUNDO_DO_VAU = -16;

/** Quantos px para dentro da ilha ou da ponte mais perto (negativo fora delas). */
function ilhas() {
  const caminho = (meia) => ([a, b]) => { const de = ILHAS_DO_VULCAO[a]; const ate = ILHAS_DO_VULCAO[b]; const dx = volta(ate.x - de.x); const dy = volta(ate.y - de.y); return { x: de.x, y: de.y, dx, dy, q: dx * dx + dy * dy, meia }; };
  const pontes = [...PONTES.map(caminho(MEIA_PONTE)), ...VAUS.map(caminho(FUNDO_DO_VAU))];
  const perto = (d) => d - LADO * Math.round(d / LADO); // a mesma conta de "volta", mais leve
  return (x, y) => {
    let dentro = -Infinity;
    for (const { x: cx, y: cy, a, b } of ILHAS_DO_VULCAO) {
      const dx = perto(x - cx) / a; const dy = perto(y - cy) / b;
      const r = Math.sqrt(dx * dx + dy * dy);
      dentro = Math.max(dentro, r < 1e-6 ? b : Math.sqrt((dx * a) ** 2 + (dy * b) ** 2) * (1 / r - 1));
    }
    for (const p of pontes) {
      const u = perto(x - p.x); const v = perto(y - p.y);
      const t = Math.max(0, Math.min(1, (u * p.dx + v * p.dy) / p.q));
      const ex = u - p.dx * t; const ey = v - p.dy * t;
      dentro = Math.max(dentro, p.meia - Math.sqrt(ex * ex + ey * ey));
    }
    return dentro;
  };
}

/**
 * A Oficina é reta: a cada 512 px, canais de lava em dois jogos e esteiras. O segundo jogo de canais é o primeiro deslocado de DESVIO nos dois eixos,
 * por isso um desenho e um mapa só servem aos dois. As esteiras passam por cima dos canais: são as pontes, e nunca alagam.
 */
export const DESVIO = 256;
export const CANAL = { x: 64, y: 320, cada: 512, meia: 21.5, borda: 26 }; // os do primeiro jogo: um em pé e um deitado
export const ESTEIRAS = { em: [192, 448], cada: 512, meia: 24 }; // nos dois eixos; as de 192 vão para baixo e para a direita, as de 448 voltam
/** Quanto falta, com sinal, até a linha mais perto entre as que ficam em "em", "em" + "cada"... */
export const ateLinha = (a, em, cada) => resto(a - em + cada / 2, cada) - cada / 2;
/** Este ponto do mapa está sobre uma esteira? */
export const ehEsteira = (x, y) => Math.abs(ateLinha(x, ESTEIRAS.em[0], DESVIO)) < ESTEIRAS.meia || Math.abs(ateLinha(y, ESTEIRAS.em[0], DESVIO)) < ESTEIRAS.meia;
/** Quantos px até o meio do canal mais perto do primeiro jogo. */
export const ateCanal = (x, y) => Math.min(Math.abs(ateLinha(x, CANAL.x, CANAL.cada)), Math.abs(ateLinha(y, CANAL.y, CANAL.cada)));

/** Cada desenho: até que altura a lava chega na baixa e na cheia, a altura de cada ponto e onde você começa (no seco, com lava por perto). */
export const RELEVOS = {
  minas: {
    baixa: 0.4, alta: 0.9, trilho: true, comeco: { x: 522, y: 762 },
    altura() { const p = pocos(31, 12, 82); const n = ruido(9, 32); return (x, y) => p(x, y) + (n(x, y) - 0.5) * 0.4; },
  },
  // Dois rios na diagonal, com voltas. As margens entre eles são largas.
  rio: {
    baixa: 0.36, alta: 0.92, comeco: { x: 138, y: 290 },
    altura() {
      const a = ruido(5, 64); const b = ruido(9, 32); const c = ruido(23, 128);
      return (x, y) => {
        const v = resto(y + x * 0.5 + 34 * Math.sin((x * TAU) / 512) + (a(x, y) - 0.5) * 60, 512);
        return Math.abs(v - 256) / 92 - (b(x, y) - 0.5) * 0.35 + (c(x, y) - 0.5) * 0.3;
      };
    },
  },
  // Ilhas grandes e pontes. Cada centésimo de altura é 1 px para dentro da ilha: a maré comum deixa 70 px de chão rachado em volta delas, e a maior entra 26 px.
  vulcao: {
    baixa: 0.45, alta: 1, maior: 1.26, ilhas: true, manchas: true, comeco: { x: 152, y: 160 },
    altura() {
      const a = ruido(5, 64); const b = ruido(23, 128); const c = ruido(9, 32); const dentro = ilhas();
      return (x, y) => 1 + (dentro(x + (a(x, y) - 0.5) * 44, y + (b(x, y) - 0.5) * 56) + (c(x, y) - 0.5) * 14) / 100;
    },
  },
  // Os canais enchem do meio para as bordas. Não há maré: "reveza" diz que os dois jogos trocam de lugar.
  oficina: {
    baixa: 0, alta: CANAL.meia, reveza: true, comeco: { x: 128, y: 128 },
    altura: () => (x, y) => (ehEsteira(x, y) ? LONGE : ateCanal(x, y)),
  },
};

/** Até que altura a lava chega com o nível de 0 (baixa) a 1 (cheia). Acima de 1 é a maré maior, nos andares que a têm. */
export const alturaDaLava = (tipo, nivel) => { const { baixa, alta, maior } = RELEVOS[tipo]; return nivel > 1 && maior ? maior : baixa + (alta - baixa) * nivel; };
/** Quantos degraus a lava deste andar pode subir. */
export const degrausDe = (tipo) => (RELEVOS[tipo].maior ? PASSOS + 1 : PASSOS);

/**
 * Quanto cada célula dista da beira da lava, em px, dentro e fora dela, no máximo LONGE. O mapa dá a volta.
 * Duas passadas para cada lado: a segunda leva a conta por cima da emenda.
 */
export function distancias(coberta) {
  const n = COLUNAS;
  const conta = (alvo) => {
    const d = new Float32Array(n * n);
    for (let i = 0; i < d.length; i++) d[i] = coberta(i) === alvo ? 0 : LONGE;
    const reto = CELULA; const quina = CELULA * Math.SQRT2;
    for (let vez = 0; vez < 2; vez++) {
      for (let y = 0; y < n; y++) {
        const cima = ((y - 1) & RESTO) * n;
        for (let x = 0; x < n; x++) {
          const i = y * n + x; const e = (x - 1) & RESTO;
          d[i] = Math.min(d[i], d[y * n + e] + reto, d[cima + x] + reto, d[cima + e] + quina, d[cima + ((x + 1) & RESTO)] + quina);
        }
      }
      for (let y = n - 1; y >= 0; y--) {
        const baixo = ((y + 1) & RESTO) * n;
        for (let x = n - 1; x >= 0; x--) {
          const i = y * n + x; const e = (x + 1) & RESTO;
          d[i] = Math.min(d[i], d[y * n + e] + reto, d[baixo + x] + reto, d[baixo + e] + quina, d[baixo + ((x - 1) & RESTO)] + quina);
        }
      }
    }
    return d;
  };
  const ate = conta(true); const desde = conta(false);
  // De meio de célula a meio de célula, a beira fica meia célula antes.
  return Uint8Array.from(ate, (v, i) => Math.max(0, Math.round((v || desde[i]) - CELULA / 2)));
}

const FEITOS = {};
/**
 * O que a maré precisa saber do andar, feito uma vez só: "degrau" é o primeiro passo da subida em que cada célula já é lava
 * (PASSOS + 1 se nunca alaga; onde existe a maré maior, PASSOS + 1 é o que só ela cobre), e "beiras", quanto falta para a beira em cada passo.
 */
export function mapaDaLava(tipo) {
  if (!RELEVOS[tipo]) return null;
  return (FEITOS[tipo] ??= (() => {
    const altura = RELEVOS[tipo].altura();
    const teto = degrausDe(tipo);
    const niveis = Array.from({ length: teto + 1 }, (_, k) => alturaDaLava(tipo, k / PASSOS));
    const degrau = new Uint8Array(COLUNAS * COLUNAS);
    for (let y = 0; y < COLUNAS; y++) {
      for (let x = 0; x < COLUNAS; x++) {
        const h = altura(x * CELULA + CELULA / 2, y * CELULA + CELULA / 2);
        let k = 0;
        while (k <= teto && h >= niveis[k]) k++;
        degrau[y * COLUNAS + x] = k;
      }
    }
    const mapa = { degrau, beiras: niveis.map((_, k) => distancias((i) => degrau[i] <= k)) };
    if (!RELEVOS[tipo].reveza) return mapa;
    // Os dois jogos juntos, para as perguntas que valem para sempre: o que é canal, a quantos px dele, e onde há esteira.
    const pula = DESVIO / CELULA;
    const outro = (i) => ((((i / COLUNAS) | 0) + pula) & RESTO) * COLUNAS + ((i + pula) & RESTO);
    mapa.canal = Uint8Array.from(degrau, (k, i) => (k <= PASSOS || degrau[outro(i)] <= PASSOS ? 1 : 0));
    mapa.ateCanal = distancias((i) => mapa.canal[i] === 1);
    mapa.esteira = Uint8Array.from(degrau, (_, i) => (ehEsteira((i % COLUNAS) * CELULA + CELULA / 2, ((i / COLUNAS) | 0) * CELULA + CELULA / 2) ? 1 : 0));
    return mapa;
  })());
}
/** O operário já o fez, para pintar o chão: entregue aqui, ninguém precisa refazê-lo ao entrar no andar. */
export const receberMapaDaLava = (tipo, mapa) => { FEITOS[tipo] ??= mapa; };
