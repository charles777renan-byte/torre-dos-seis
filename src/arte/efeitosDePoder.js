// Efeitos animados dos poderes, pintados pixel a pixel em tons chapados.
// O brilho nunca esmaece: as formas se rompem e somem.
import { PALETA as P } from './paleta.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

const lidas = new Map(); // cor em texto → [r, g, b, a]
function canais(cor) {
  if (!lidas.has(cor)) lidas.set(cor, [1, 3, 5, 7].map((i) => (i < cor.length ? parseInt(cor.slice(i, i + 2), 16) : 255)));
  return lidas.get(cor);
}

/** Cria uma textura com N quadros lado a lado. pintar(q, dx, dy) devolve a cor ou null. */
export function folha(cena, chave, quadros, larg, alt, pintar) {
  const linhas = porLinha(cena, chave, quadros, larg, alt, pintar);
  if (adiadas) adiadas.push(linhas); else for (const _ of linhas);
}

function* porLinha(cena, chave, quadros, larg, alt, pintar) {
  const tex = cena.textures.createCanvas(chave, larg * quadros, alt);
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(larg * quadros, alt);
  for (let q = 0; q < quadros; q++) {
    for (let y = 0; y < alt; y++) {
      for (let x = 0; x < larg; x++) {
        const cor = pintar(q, x - larg / 2 + 0.5, y - alt / 2 + 0.5);
        if (cor) imagem.data.set(canais(cor), (y * larg * quadros + q * larg + x) * 4);
      }
      yield;
    }
    tex.add(q, 0, q * larg, 0, larg, alt);
  }
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
}

let adiadas = null;
/** Junta as folhas que "desenhar" pediria, sem pintar nenhuma: cada uma vem pronta para andar linha por linha. */
export function adiar(desenhar) {
  adiadas = [];
  try { desenhar(); return adiadas; } finally { adiadas = null; }
}

/** Corte em meia-lua, de raio 60, apontado para a direita. abertura em radianos. */
export function corte(cena, chave, abertura, tons) {
  const N = 6;
  const R = 60;
  folha(cena, chave, N, 128, 128, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > R || r < 14) return null;
    const a = Math.atan2(dy, dx);
    const volta = abertura >= Math.PI;
    const u = volta ? mod(a + Math.PI / 2, TAU) / TAU : (a + abertura) / (2 * abertura); // 0 início, 1 fim
    if (u < 0 || u > 1) return null;
    const ponta = Math.min(1, (q + 1) / 3);
    const cauda = q < 3 ? 0 : (q - 2) / 3.4;
    if (u > ponta || u < cauda) return null;
    const v = (u - cauda) / Math.max(0.01, ponta - cauda);
    const fio = 5 + Math.sin(a * 13 + q * 2) * 1.6;
    const grossura = (volta ? 17 : 24) * Math.pow(v, 0.7) * (1 - q * 0.07) + 1;
    const f = (R - r - (fio - 5)) / grossura;
    if (f < 0 || f > 1) return null;
    return f < 0.2 ? tons[0] : f < 0.48 ? tons[1] : f < 0.78 ? tons[2] : tons[3];
  });
}

/** Sorte fixa por posição. */
const grao = (x, s) => mod(Math.sin(x * 12.9898 + s * 78.233) * 43758.5453, 1);

/** O rastro de uma arma, de raio 60 e apontado para a direita: a lâmina de luz corre de ponta a ponta, e a cauda se desfia em fios. Tons do fio para dentro, do claro ao escuro. */
export function rastro(cena, chave, abertura, tons) {
  const R = 60;
  folha(cena, chave, 6, 136, 136, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > R + 5 || r < 20) return null;
    const a = Math.atan2(dy, dx);
    const cabeca = -abertura + Math.min(1, (q + 1) / 3) * abertura * 2;
    const cauda = q < 3 ? -abertura : -abertura + ((q - 2) / 3.9) * abertura * 2;
    const f = (a - cauda) / (cabeca - cauda); // 0 na cauda, 1 na ponta
    if (f < 0 || f > 1) return null;
    const fora = R + Math.sin(a * 5 + 1) * 1.2 - r;
    if (fora < 0) return fora > -4 && grao(Math.floor(a * 16), q) > 0.8 ? tons[2] : null; // faíscas que escapam
    const m = fora / (27 * f ** 0.6 * Math.min(1, (1 - f) * 7 + 0.25) * (1 - q * 0.05));
    if (m > 1 || (m > 0.12 && grao(Math.floor(fora / 2.2), 3) > f * 1.25 + 0.22)) return null;
    return m < 0.2 ? tons[0] : m < 0.42 ? tons[1] : m < 0.66 ? tons[2] : m < 0.86 ? tons[3] : tons[4];
  });
}

export function gerarEfeitosDePoder(cena) {
  const fogo = [P.G, P.F, P.f, P.g];
  const gelo = [P.w, P.i, P.I, P.J];
  corte(cena, 'corte_fogo', 1.25, fogo);
  corte(cena, 'corte_gelo', 1.15, gelo);
  corte(cena, 'giro_fogo', Math.PI, fogo);

  // Onda da terceira forma: crescente que avança.
  folha(cena, 'onda_fogo', 2, 26, 40, (q, dx, dy) => {
    const fora = Math.hypot(dx + 7, dy) + Math.sin(dy * 0.9 + q * 3) * 1.2;
    const dentro = Math.hypot(dx + 17, dy * 1.05);
    if (fora > 18 || dentro < 18) return null;
    return fora > 16 ? P.G : fora > 13 ? P.F : fora > 9 ? P.f : P.g;
  });

  // Libertação da Lâmina Contida: flor de espinhos de gelo, raio 80.
  folha(cena, 'nova_gelo', 7, 168, 168, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const abre = 80 * Math.min(1, 0.35 + q * 0.2);
    const petala = Math.abs(mod(a * 14 / TAU + (r > 45 ? 0.5 : 0), 1) - 0.5) * 2;
    const limite = abre * (0.7 + 0.3 * petala);
    const furo = q < 3 ? 0 : abre * (q - 2) * 0.21;
    if (r > limite || r < furo) return null;
    const f = (limite - r) / 80;
    if (q > 3 && Math.sin(dx * 0.5) + Math.sin(dy * 0.57 + dx * 0.2) > 2.4 - q * 0.33) return null;
    return f < 0.035 ? P.w : f < 0.1 ? P.i : f < 0.2 ? P.I : petala > 0.86 ? P.i : f < 0.34 ? P.J : null;
  });

  // Casca de gelo sobre inimigos congelados.
  folha(cena, 'casca', 1, 26, 26, (_, dx, dy) => {
    const d = Math.abs(dx) * 0.95 + Math.abs(dy) * 0.62;
    if (d > 11.5 || Math.abs(dy) > 12) return null;
    if (d > 10.2) return P.i;
    if (Math.abs(dx - dy * 0.4 + 4) < 1 && dy < 3) return P.w;
    return (Math.floor(dx) + Math.floor(dy)) % 2 ? P.I : null;
  });

  // Esfera giratória.
  folha(cena, 'esfera', 4, 22, 22, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > 9.5) return null;
    if (r < 2.4) return P.w;
    const b = mod(Math.atan2(dy, dx) * 3 / TAU + r * 0.19 - q / 4, 1);
    return r > 8.4 ? P.D : b < 0.3 ? P.w : b < 0.6 ? P.W : P.B;
  });
  folha(cena, 'estouro_vento', 6, 84, 84, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const raio = 36 * (0.5 + 0.5 * Math.min(1, (q + 1) / 4));
    if (r > raio) return null;
    const b = mod(Math.atan2(dy, dx) * 4 / TAU + r * 0.045 - q * 0.17, 1);
    const cheio = 0.62 - q * 0.09;
    if (b > cheio || r < q * 5) return null;
    return b < cheio * 0.3 ? P.w : b < cheio * 0.65 ? P.W : r > raio - 4 ? P.D : P.B;
  });

  // Feixe: 260 px de comprimento por 22 de miolo; começa na ponta esquerda.
  folha(cena, 'feixe', 4, 264, 32, (q, dx, dy) => {
    const x = dx + 132;
    const boca = Math.min(1, Math.sqrt(x / 14));
    const fim = x > 246 ? Math.max(0, 1 - (x - 246) / 17) : 1;
    const h = (11 + Math.sin(x * 0.16 - q * 1.57) * 1.4 + Math.sin(x * 0.41 + q * 1.57) * 0.8) * boca * Math.sqrt(fim);
    const d = Math.abs(dy);
    if (d > h + 2.5) return null;
    if (d > h) return Math.sin(x * 0.5 - q * 2) > 0.1 ? P.z : null;
    return d < h * 0.45 ? P.w : d < h * 0.72 ? P.Y : P.y;
  });

  folha(cena, 'carga', 4, 26, 26, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const raio = 8 + Math.sin(Math.atan2(dy, dx) * 6 + q * 1.57) * 2.5;
    if (r > raio) return Math.abs(r - 11.5 + q) < 0.6 && Math.sin(Math.atan2(dy, dx) * 5) > 0.5 ? P.y : null;
    return r < 5 ? P.w : r < raio - 2 ? P.Y : P.y;
  });

  // Tornado visto de lado, com faixas que giram.
  folha(cena, 'tornado', 6, 96, 96, (q, dx, dy) => {
    const t = (dy + 48) / 96; // 0 topo, 1 base
    const cx = Math.sin(t * 5 + q * TAU / 6) * 5 * (1 - t * 0.4);
    const topo = Math.min(1, Math.sqrt(t / 0.1)); // boca arredondada
    const meia = (13 + Math.pow(1 - t, 1.25) * 31 + Math.sin(dy * 0.8 + q * 2) * 1.5) * topo;
    const d = (dx - cx) / meia;
    if (Math.abs(d) > 1 || t < 0.02) return null;
    const faixa = mod(t * 6.5 + d * 0.55 + Math.sqrt(1 - d * d) * 0.28 - q / 6, 1);
    if (faixa > 0.84 && Math.abs(d) < 0.92) return null;
    if (Math.abs(d) > 0.9) return P.g;
    return faixa < 0.2 ? P.G : faixa < 0.42 ? P.F : faixa < 0.68 ? P.f : P.g;
  });

  // Anel de brasas no chão: mostra a área de dano do tornado (raio 40).
  folha(cena, 'brasas_chao', 4, 84, 84, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > 40) return null;
    const b = mod(Math.atan2(dy, dx) * 5 / TAU + r * 0.05 - q / 4, 1);
    if (r > 37) return b < 0.7 ? P.F : P.f;
    return b < 0.16 && r > 12 ? (b < 0.06 ? P.F : P.f) : null;
  });

  // Disco do Eclipse: quadros 0-3 na sombra, 4-7 na luz.
  folha(cena, 'eclipse', 8, 64, 64, (q, dx, dy) => {
    const luz = q > 3;
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const coroa = 19 + Math.sin(a * (luz ? 8 : 6) + q * 1.57) * (luz ? 6 : 2.5) + Math.sin(a * 11 - q * 2) * 1.5;
    if (r < 14) return luz ? (r < 11 ? P.w : P.Y) : r > 12 ? P.U : mod(a / TAU * 3 + r * 0.09 + q / 4, 1) < 0.25 ? P.U : P.Z;
    if (r < 16.5) return P.w;
    if (r < coroa) return luz ? (r < coroa - 4 ? P.Y : P.y) : r < coroa - 2 ? P.y : P.P;
    return null;
  });
  // Área de atração do Eclipse e do tornado: riscos que correm para o centro (raio 100).
  folha(cena, 'succao', 4, 204, 204, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > 100 || r < 30) return null;
    const a = Math.atan2(dy, dx) + r * 0.012;
    const raia = Math.floor(mod(a / TAU, 1) * 22);
    const c = Math.abs(mod(a / TAU * 22, 1) - 0.5) * (r / 14);
    const s = mod(r / 100 + raia * 0.37 + q / 4, 1);
    return c < 0.55 && s < 0.22 ? (s < 0.08 ? P.M : P.P) : null;
  });
}
