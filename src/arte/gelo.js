// O chão das Geleiras que vai por cima do piso: os trilhos de gelo da Gruta e as ilhas de neve do Lago.
// Recebe a máscara de sistemas/gelo.js e não a importa, para um não esperar pelo outro ao abrir o jogo.
import { semente } from './pisos.js';

const T = 1024; const CELULA = 4; const N = T / CELULA;
const RESTO = T - 1; // T é potência de 2: "& RESTO" é o resto da divisão, também para negativos
const cor = (c, alfa = 255) => ((alfa << 24) | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0; // ordem dos bytes na imagem

/** Uma célula de cada lado entra na conta: a borda em degraus de 4 px vira curva. 1 onde pinta. */
function silhueta(mascara, alvo) {
  const soma = new Uint8Array(N * N); const n = N - 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let s = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (mascara[((y + j) & n) * N + ((x + i) & n)] === alvo) s++;
    soma[y * N + x] = s;
  }
  const dentro = new Uint8Array(T * T);
  for (let y = 0; y < T; y++) {
    const gy = (y - 1.5) / CELULA; const y0 = Math.floor(gy); const fy = gy - y0; const a = (y0 & n) * N; const b = ((y0 + 1) & n) * N;
    for (let cx = 0; cx < N; cx++) { // cada trecho fica entre os meios de duas células vizinhas
      const d = (cx + 1) & n; const e = soma[a + cx] * (1 - fy) + soma[b + cx] * fy; const f = soma[a + d] * (1 - fy) + soma[b + d] * fy;
      for (let k = 0; k < CELULA; k++) dentro[y * T + ((cx * CELULA + 2 + k) & RESTO)] = e + ((f - e) * (k + 0.5)) / CELULA > 4.5 ? 1 : 0;
    }
  }
  return dentro;
}

/** Reflexos do gelo: riscos na diagonal, um por casa de uma grade deitada a 45°. Devolve 0 a 3. */
function reflexos(r) {
  const casas = Array.from({ length: 16 * 8 }, () => ({ de: 8 + r() * 30, larga: r() < 0.62 ? 2 + r() * 9 : 0, ini: r() * 50, fim: 70 + r() * 58 }));
  return (x, y) => {
    const u = (x + y) & RESTO; const v = (x - y) & RESTO;
    const c = casas[(u >> 6) * 8 + (v >> 7)];
    if (!c.larga) return 0;
    const q = v & 127; const ponta = Math.min(q - c.ini, c.fim - q);
    if (ponta < 0) return 0;
    const d = (u & 63) - c.de; const larga = Math.min(c.larga, ponta * 0.22);
    if (d >= 0 && d < larga) return d < 1.5 && larga > 5 ? 3 : 2;
    return d > larga + 3 && d < larga + 5 ? 1 : 0;
  };
}

/** Manchas largas que se repetem a cada 1024 px, em degraus baratos: soma de ondas. */
const onda = (x, y) => { const k = (Math.PI * 2) / T; return Math.sin((3 * x + 5 * y) * k) + Math.sin((7 * x - 4 * y) * k + 1.7) + Math.sin((2 * x + 11 * y) * k + 4); };

const GELO = [0x18334f, 0x1c3a58, 0x204263].map((c) => cor(c));
const LUZ = [0, 0x2a5274, 0x2f5c82, 0x4f86ac].map((c) => cor(c));
const BORDA = cor(0xc4e4f4); const BORDA2 = cor(0x86b8d4); const FUNDO = cor(0x112740); const TRINCA = cor(0x3f7499);
const NEVE = [0x505c7c, 0x5a6788, 0x657295, 0x707d9f].map((c) => cor(c));
const CRISTA = cor(0x8c9bbb); const PAREDE = cor(0x4d7fa3); const PAREDE2 = cor(0x33608a); const SOMBRA = cor(0x0c1c30, 150);

/** Trincas que andam pelo gelo e voltam do outro lado. */
function trincar(pintar, r, quantas) {
  for (let i = 0; i < quantas; i++) {
    let x = r() * T; let y = r() * T; let a = r() * 6.283; const n = 40 + r() * 90;
    for (let k = 0; k < n; k++) { pintar(Math.floor(x) & RESTO, Math.floor(y) & RESTO); if (k % 12 === 11) a += (r() - 0.5) * 1.2; x += Math.cos(a); y += Math.sin(a); }
  }
}

function pintarTrilhos(d, dentro) {
  const r = semente(61); const brilho = reflexos(r);
  const em = (x, y) => dentro[(y & RESTO) * T + (x & RESTO)];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const o = y * T + x; if (!dentro[o]) continue;
    // Borda clara de 2 px; o barranco de neve, em cima, faz sombra no gelo.
    if (!em(x - 1, y) || !em(x + 1, y) || !em(x, y - 1) || !em(x, y + 1)) { d[o] = BORDA; continue; }
    if (!em(x - 2, y) || !em(x + 2, y) || !em(x, y - 2) || !em(x, y + 2) || !em(x - 1, y - 1) || !em(x + 1, y - 1) || !em(x - 1, y + 1) || !em(x + 1, y + 1)) { d[o] = BORDA2; continue; }
    if (!em(x, y - 5) || !em(x - 3, y - 3)) { d[o] = FUNDO; continue; }
    const b = brilho(x, y); if (b) { d[o] = LUZ[b]; continue; }
    const h = onda(x, y); d[o] = GELO[h > 0.7 ? 2 : h > -0.7 ? 1 : 0];
  }
  trincar((x, y) => { const o = y * T + x; if (dentro[o] && d[o] !== BORDA && d[o] !== BORDA2) d[o] = TRINCA; }, r, 60);
}

function pintarIlhas(d, dentro) {
  const r = semente(71);
  const em = (x, y) => dentro[(y & RESTO) * T + (x & RESTO)];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const o = y * T + x;
    if (!dentro[o]) { if (em(x, y - 3) || em(x - 1, y - 2)) d[o] = SOMBRA; else if (em(x - 1, y) || em(x + 1, y) || em(x, y + 1)) d[o] = PAREDE; continue; }
    // A ilha é uma laje: crista clara em cima, parede de gelo embaixo
    if (!em(x, y + 1) || !em(x, y + 2)) { d[o] = PAREDE2; continue; }
    if (!em(x, y + 4)) { d[o] = PAREDE; continue; }
    if (!em(x, y - 2) || !em(x - 2, y) || !em(x + 2, y)) { d[o] = CRISTA; continue; }
    const h = onda(x * 3, y * 3) + Math.sin((x * 24 + y * 72) * (Math.PI * 2 / T) + onda(x, y) * 2) * 0.9 + (r() - 0.5) * 0.5; // o vento penteia a neve
    d[o] = NEVE[h > 1.3 ? 3 : h > 0 ? 2 : h > -1.5 ? 1 : 0];
  }
}

/** Os pontos do gelo de um andar. O operário faz esta conta adiantado. */
export function pontosDoGelo(tipo, mascara) {
  const d = new Uint32Array(T * T);
  if (tipo === 'ilhas') pintarIlhas(d, silhueta(mascara, 0)); else pintarTrilhos(d, silhueta(mascara, 1));
  return new Uint8ClampedArray(d.buffer);
}

const adiantados = new Map(); // tipo → pontos que o operário já entregou
export const receberGelo = (tipo, px) => { adiantados.set(tipo, px); };

/** Textura única de 1024 x 1024 que se repete: gelo onde a máscara é 1, ou neve onde é 0. O resto fica transparente. */
export function prepararGelo(cena, tipo, mascara) {
  const chave = `gelo_${tipo}`;
  if (cena.textures.exists(chave)) return chave;
  const tex = cena.textures.createCanvas(chave, T, T);
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(T, T);
  imagem.data.set(adiantados.get(tipo) ?? pontosDoGelo(tipo, mascara));
  adiantados.delete(tipo);
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
  return chave;
}
