// Serpente do Lago: só a cabeça e o pescoço saem do buraco. As escamas são placas do próprio lago, com a beira clara, para se ler no gelo escuro.
// O corpo da Travessia é feito de quadros soltos, que o jogo enfileira.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';
import { acabar } from './geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const VENTRE = 'ФЧШ'; const BARBATANA = 'Aad'; const GELO = 'wIJ'; const NEVE = 'wtT';
const LARGURA = 150; const ALTURA = 140; const LINHA = 118; const BASE = 60; // de onde o pescoço sai
const misto = (a, b, k) => a + (b - a) * k;
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;

/** Curva do pescoço em pontos: [x, y, ângulo, comprimento até aqui]. */
function espinha([a, b, c, d], n = 44) {
  const p = []; let s = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n; const m = 1 - t; const w = [m ** 3, 3 * m * m * t, 3 * m * t * t, t ** 3];
    const x = w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0]; const y = w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1];
    if (i) { const q = p[i - 1]; s += hypot(x - q[0], y - q[1]); q[2] = atan2(y - q[1], x - q[0]); }
    p.push([x, y, 0, s]);
  }
  p[n][2] = p[n - 1][2];
  return p;
}

/** Cor de uma escama: placas em fileiras desencontradas, clara na beira, com a luz vinda do alto à esquerda. s: ao comprido; v: -1 nas costas a 1 no ventre. */
function escama(s, v, luz) {
  if (v > 0.3) return floor(s) % 6 === 0 ? 'Ш' : v > 0.84 ? 'Ш' : luz > 0 ? 'Ф' : 'Ч'; // anéis do ventre
  if (v > 0.18) return 'Э';
  // Fileiras em arco, uma por cima da outra, com meia placa de diferença
  const l = v * 2.3 + 9; let fila = floor(s / 7); const lado = (i) => { const q = l + (i & 1) * 0.5; return (q - floor(q)) * 2 - 1; };
  let k = s / 7 - fila; let q = lado(fila); const arco = 0.62 * q * q;
  if (k < arco) { fila--; q = lado(fila); k += 1; }
  const beira = k - 0.62 * q * q; const tom = acaso(fila * 3 + floor(l + (fila & 1) * 0.5) * 7);
  if (beira < 0.2) return luz > -0.35 ? 'Ч' : 'Ш';
  if (beira > 0.86 || luz < -0.55) return 'Э';
  return tom > 0.62 && luz > -0.2 ? 'Ш' : 'Щ';
}

function pescoco(t, pontos, raio, abre, f) {
  // Crista: uma vela de barbatana ao longo das costas
  const total = pontos[pontos.length - 1][3];
  for (let i = 4; i < pontos.length - 5; i += 5) {
    const [x, y, a] = pontos[i]; const r = raio(pontos[i][3] / total); const n = [sin(a), -cos(a)]; const e = [cos(a), sin(a)]; const l = (8 + 5 * sin((i / pontos.length) * PI)) * (0.75 + abre * 0.45) + sin(f + i) * 0.8;
    const pe = [x + n[0] * (r - 2), y + n[1] * (r - 2)]; const ponta = [pe[0] + n[0] * l - e[0] * l * 0.75, pe[1] + n[1] * l - e[1] * l * 0.75];
    t.parte(poligono([[pe[0] - e[0] * 6, pe[1] - e[1] * 6], ponta, [pe[0] + e[0] * 7, pe[1] + e[1] * 7]], (px, py) => ((px - pe[0]) * e[0] + (py - pe[1]) * e[1] < -3 ? 0 : -0.8)), BARBATANA, { tinta: 'K' });
    t.parte(capsula(pe, ponta, 1, 0.5), 'wAA');
  }
  const caixa = [min(...pontos.map((p) => p[0])) - 18, min(...pontos.map((p) => p[1])) - 18, max(...pontos.map((p) => p[0])) + 18, LINHA + 2];
  t.parte(Object.assign((x, y) => {
    let m = null; let d = 1e9;
    for (const p of pontos) { const k = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (k < d) { d = k; m = p; } }
    const r = raio(m[3] / total); if (d > r * r) return null;
    const u = (x - m[0]) * cos(m[2]) + (y - m[1]) * sin(m[2]); const v = (-(x - m[0]) * sin(m[2]) + (y - m[1]) * cos(m[2])) / r;
    return escama(m[3] + u, v, (-(x - m[0]) * 0.5 - (y - m[1]) * 0.6) / r - abs(v) * 0.25);
  }, { caixa }), VENTRE, { tinta: 'K' });
}

/** Cabeça vista de lado. boca: 0 a 1. olho: 'calmo', 'aceso', 'torto' ou 'fechado'. leque: abertura das barbatanas do rosto. */
function cabeca(t, c, giro, { boca = 0, olho = 'calmo', leque = 0.5, brilho = 0, f = 0 }) {
  const cs = cos(giro); const sn = sin(giro); const em = (u, v) => [c[0] + u * cs - v * sn, c[1] + u * sn + v * cs];
  const abre = boca * 11;
  // Barbatana do outro lado e a coroa de lascas, virada para trás
  const aba = (longe) => {
    for (let i = 3; i >= 0; i--) { const a = giro + PI + (longe ? 0.55 : 0) - (i - 1.2) * (0.24 + leque * 0.3) + sin(f + i * 0.5) * 0.04; const l = 21 - abs(i - 1.4) * 3.4; const o = em(-6, longe ? -2 : 3); const b = giro + PI + (longe ? 0.55 : 0) - (i - 2.2) * (0.24 + leque * 0.3); const p = [o[0] + cos(a) * l, o[1] + sin(a) * l]; const q = [o[0] + cos((a + b) / 2) * l * 0.72, o[1] + sin((a + b) / 2) * l * 0.72];
      t.parte(poligono([o, p, q, [o[0] + cos(b) * l * 0.8, o[1] + sin(b) * l * 0.8]], longe ? -1 : 0), BARBATANA, { tinta: 'K' }); t.parte(capsula(o, p, 1.1, 0.6), longe ? 'ddd' : 'wAA'); }
  };
  aba(true);
  for (const [u, v, g, l] of [[-10, -9, -0.55, 17], [-3, -12, -0.85, 14], [4, -12, -1.1, 10]]) {
    const o = em(u, v); const a = giro + PI - g * -1; const d = [cos(a), sin(a)]; const e = [-d[1], d[0]];
    t.parte(poligono([[o[0] - e[0] * 3.4, o[1] - e[1] * 3.4], [o[0] + d[0] * l, o[1] + d[1] * l], [o[0] + e[0] * 3.4, o[1] + e[1] * 3.4], [o[0] - d[0] * 4, o[1] - d[1] * 4]], (x, y) => ((x - o[0]) * e[0] + (y - o[1]) * e[1] > 0.2 ? 1 : 0)), GELO, { tinta: 'K' });
  }
  if (abre > 1) { // queixo e a garganta
    t.parte(poligono([em(-2, 4), em(27, 1), em(26, 4 + abre), em(2, 10 + abre * 0.6)], 0), brilho ? 'aaa' : 'υωω', { tinta: 'K' });
    if (brilho) t.parte(elipse(...em(18, 4 + abre * 0.45), 6 * brilho, 4.6 * brilho), 'wwA');
    t.parte(capsula(em(-1, 9 + abre * 0.5), em(24, 6 + abre), 5, 3), 'ЧШЩ', { tinta: 'K', cortes: [0.6, -0.4] });
    for (const u of [12, 17, 22]) t.parte(capsula(em(u, 4 + abre * (0.55 + u * 0.018)), em(u + 0.6, 0.4 + abre * (0.55 + u * 0.018)), 1.2, 0.4), 'www');
  } else t.parte(capsula(em(-1, 8), em(23, 6.4), 5, 3), 'ЧШЩ', { tinta: 'K', cortes: [0.6, -0.4] });
  // Crânio e focinho comprido, com uma quina clara
  t.parte(elipse(...em(-1, -1), 17, 13, giro), 'ШЩЭ', { tinta: 'K', cortes: [0.4, -0.5] });
  t.parte(poligono([em(-4, -13), em(6, -11.4), em(15, -7), em(27, -5.6), em(32, -2), em(31.4, 3), em(24, 4.6), em(8, 5.4), em(-2, 8)], (x, y) => { const v = -(x - c[0]) * sn + (y - c[1]) * cs; return v < -3.4 ? 1 : v < 1.6 ? 0 : -1; }), 'ШЩЭ', { tinta: 'Э' });
  for (const [a, b] of [[em(-10, -9), em(5, -11)], [em(5, -11), em(15, -6.6)], [em(15, -6.6), em(28, -5)]]) t.parte(capsula(a, b, 0.8), 'ЧЧЧ');
  for (const [u, v] of [[-10, -3], [-5, -6], [-12, 3], [-6, 1], [19, -2], [23, -1]]) { t.ponto(...em(u, v), 'Ч'); t.ponto(...em(u + 1, v), 'Ч'); t.ponto(...em(u, v + 1), 'Ш'); }
  t.parte(capsula(em(1, 6), em(29, 3.6), 1), 'ФЧЧ'); // lábio
  for (const u of abre > 1 ? [9, 14.6, 20, 25.4] : [15, 24]) t.parte(capsula(em(u, 4.6), em(u + 0.6, 4.6 + (u > 24 ? 6 : 4) * (abre > 1 ? 1 : 0.7)), 1.5, 0.5), 'wwФ', { tinta: 'K' });
  t.parte(elipse(...em(28, -2.4), 1.4, 1), 'KKK'); // narina
  // Bigodes que ondulam
  for (const [u, k] of [[25, 0], [19, 1.4]]) { let p = em(u, 6); for (let i = 1; i < 8; i++) { const q = [p[0] - 1.6 - cs * 0.6, p[1] + 2.2 - i * 0.12 + sin(f * 1 + k + i * 0.8) * 0.7]; t.parte(capsula(p, q, 0.8, 0.6), 'AAa'); p = q; } }
  // Olho
  const [ox, oy] = em(9, -4.4);
  if (olho === 'fechado') t.parte(capsula(em(5, -3.6), em(13, -3.6), 1), 'KKK');
  else if (olho === 'torto') {
    t.parte(elipse(ox, oy, 5.4, 5.4), 'wwt', { tinta: 'K' }); for (let i = 0; i < 24; i++) { const a = i * 0.62 + f; const r = 0.4 + i * 0.17; t.ponto(ox + cos(a) * r, oy + sin(a) * r, 'K'); } // rodando
    const [px, py] = em(19, -7); t.parte(elipse(px, py, 3.6, 3.6), 'wwt', { tinta: 'K' }); t.ponto(px, py + 1, 'K'); t.ponto(px + 1, py + 1, 'K'); t.ponto(px, py + 2, 'K');
  } else {
    t.parte(elipse(ox, oy, 5.2, 4, giro), 'KKK'); t.parte(elipse(ox, oy + 0.4, 4, 2.9, giro), olho === 'aceso' ? '544' : 'Yyz', { cortes: [0.45, -0.75] });
    t.parte(capsula([ox + 0.6, oy - 1.8], [ox + 0.6, oy + 2.8], 0.8, 0.6), 'KKK'); t.ponto(ox - 1.6, oy - 1, 'w');
    t.parte(capsula(em(2, -9.6), em(14.6, -6), 1.8), 'ШЩЭ', { tinta: 'K' }); // pálpebra pesada
  }
  aba(false);
  return em;
}

/** Buraco no gelo: a parte de trás vem antes do pescoço, a da frente depois. */
function buraco(t, x, frente, f, abre = 1) {
  const rx = 31 * abre; const ry = 8.4 * abre;
  if (!frente) {
    t.parte(Object.assign((px, py) => { const d = hypot((px - x) / rx, (py - LINHA) / ry) + sin(atan2(py - LINHA, px - x) * 7) * 0.05; return d > 1 ? null : d > 0.86 ? 'i' : py < LINHA - ry * 0.45 ? 'Ц' : sin(px * 0.5 + py * 1.8 + f) > 0.72 ? 'Щ' : 'Э'; }, { caixa: [x - rx - 2, LINHA - ry - 2, x + rx + 2, LINHA + ry + 2] }), 'iii');
    return;
  }
  for (let i = 0; i < 9; i++) { // placas quebradas na beira, umas de pé
    const a = 0.25 + (i / 8) * (PI - 0.5); const p = [x + cos(a) * rx * 1.02, LINHA + sin(a) * ry * 0.95 + 1]; const l = 4 + acaso(i) * 4; const v = cos(a) * 2.5;
    t.parte(poligono([[p[0] - l, p[1] + 2], [p[0] - l * 0.6 + v, p[1] - 2 - acaso(i + 5) * 5], [p[0] + l * 0.5 + v, p[1] - 3 - acaso(i + 2) * 3], [p[0] + l, p[1] + 1.4], [p[0] + l * 0.3, p[1] + 3.4]], (px, py) => (py < p[1] - 0.6 ? 1 : py < p[1] + 1.4 ? 0 : -1)), GELO, { tinta: 'K' });
  }
  for (let i = 0; i < 6; i++) { const q = x + (i - 2.5) * 7.4 + sin(f + i) * 1.6; t.parte(capsula([q - 2.4, LINHA + 1.6 + sin(f + i * 2)], [q + 2.4, LINHA + 1.6 + sin(f + i * 2)], 0.9), 'wii'); } // espuma em volta do pescoço
}

/** Coluna de gotas: "forca" é a altura do esguicho. */
function esguicho(t, x, forca, semente = 0) {
  for (let i = 0; i < 44; i++) {
    const s = (acaso(i + semente) - 0.5) * 2; const k = acaso(i * 3 + semente); const y = LINHA - 2 - (1 - s * s * 0.6) * forca * 40 * (0.3 + k * 0.7); const e = (1 - k * 0.7) * (1.1 + forca * 2);
    t.parte(elipse(x + s * (16 + forca * 18), y, e * 0.9, e * 1.7), i % 3 ? 'iIJ' : 'wiI');
  }
}

/**
 * pescoco: os três pontos que puxam a curva, o último é onde a cabeça encaixa. afunda: 0 a 1, na morte.
 * neve: a cabeça caiu numa ilha. cauda: a ponta do rabo aparece do outro lado.
 */
function serpente({ curva, giro = 0, f = 0, boca = 0, olho, leque, brilho = 0, jato = 0, agua = 0, aguaEm = BASE, neve = false, cauda = null, some = 0, afunda = 0, base = BASE, entra = null }) {
  const t = new Tela(LARGURA, ALTURA);
  buraco(t, base, false, f);
  if (entra) buraco(t, entra, false, f + 1, 0.66);
  if (cauda) { // a ponta do rabo fecha o aperto por trás
    const p = espinha([[base + 24, LINHA + 1], [base + 52, LINHA + 5], [cauda[0] + 16, cauda[1] + 26], cauda], 24); pescoco(t, p, (k) => misto(8, 2.4, k), -0.6, f);
    const [x, y, a] = p[24]; for (const s of [-1, 0, 1]) t.parte(poligono([[x, y], [x + cos(a + s * 0.75 - 0.2) * 14, y + sin(a + s * 0.75 - 0.2) * 14], [x + cos(a + s * 0.75 + 0.3) * 9, y + sin(a + s * 0.75 + 0.3) * 9]], s), BARBATANA, { tinta: 'K' });
  }
  const p = espinha([[base, LINHA + 8], ...curva]);
  pescoco(t, p, (k) => misto(17, 12, min(1, k * 1.3)), leque ?? 0.5, f);
  const fim = p[p.length - 1]; const c = [fim[0] + cos(giro) * 4, fim[1] + sin(giro) * 4];
  const em = cabeca(t, c, giro, { boca, olho, leque, brilho, f });
  // O que passou da linha d'água não aparece, fora a neve
  if (!neve) for (let y = LINHA + 3; y < ALTURA; y++) for (let x = 0; x < LARGURA; x++) if (t.m[y][x] !== '.' && hypot((x - base) / 31, (y - LINHA) / 8.4) > 1 && !(entra && hypot((x - entra) / 20, (y - LINHA) / 5.6) < 1)) t.m[y][x] = '.';
  if (afunda) for (let y = LINHA + 3; y < ALTURA; y++) t.m[y].fill('.');
  if (entra) buraco(t, entra, true, f + 1, 0.66);
  buraco(t, base, true, f);
  if (some) t.desfazer(some, 9);
  acabar(t.m);
  if (jato) { // começo do jato, que o jogo continua
    const o = em(25, 7); for (let i = 0; i < 13; i++) { const k = i / 12; const e = (3 + k * 5) * jato; const q = [o[0] + cos(giro + 0.05) * k * 24, o[1] + sin(giro + 0.05) * k * 24 + sin(i * 2 + f) * 2.4]; t.parte(elipse(q[0], q[1], e, e * 0.8), i % 4 === 1 ? 'wwA' : 'wAa', { cortes: [0.35, -0.35] }); }
  }
  if (agua) esguicho(t, aguaEm, agua, f);
  if (neve) { // a ilha: um monte que ela rachou com o queixo
    for (let i = 0; i < 12; i++) { const x = c[0] - 26 + i * 5.6; const e = 4 + acaso(i) * 4; t.parte(elipse(x, LINHA + 4 - (i % 2) * 2, e * 1.3, e * 0.8), NEVE); }
  }
  return t.m;
}

// ---------------------------------------------------------------- Poses

const nada = (f) => ({ f, curva: [[34 + sin(f) * 4, 92], [38 + sin(f - 0.8) * 6, 44 + cos(f) * 2], [76 + sin(f - 1.5) * 4, 44 + cos(f - 0.6) * 2.4]], giro: 0.1 + sin(f - 1.2) * 0.06, leque: 0.45 + sin(f) * 0.15 });

const POSES = {
  // Travessia: recolhe em S olhando para baixo; depois surge inteira, de boca aberta, no meio do esguicho
  travessia_aviso_0: { curva: [[26, 96], [30, 40], [68, 52]], giro: 0.5, olho: 'aceso', leque: 0.8, f: 1 },
  travessia_aviso_1: { curva: [[24, 100], [28, 44], [66, 58]], giro: 0.66, olho: 'aceso', leque: 1, boca: 0.3, f: 2.4, agua: 0.25 },
  travessia_0: { curva: [[56, 84], [48, 44], [78, 34]], giro: -0.35, olho: 'aceso', leque: 1, boca: 1, f: 3, agua: 1 },
  travessia_1: { curva: [[50, 86], [44, 46], [78, 38]], giro: -0.15, olho: 'aceso', leque: 0.9, boca: 0.9, f: 4, agua: 0.55 },
  // Jatos: puxa a cabeça para trás, enche a garganta e cospe
  jatos_aviso_0: { curva: [[38, 92], [26, 46], [62, 40]], giro: -0.12, olho: 'aceso', leque: 0.8, boca: 0.35, brilho: 0.6, f: 1 },
  jatos_aviso_1: { curva: [[38, 92], [18, 50], [54, 36]], giro: -0.3, olho: 'aceso', leque: 1, boca: 0.6, brilho: 1, f: 2 },
  jatos_0: { curva: [[36, 96], [46, 50], [82, 56]], giro: 0.16, olho: 'aceso', leque: 0.2, boca: 1, brilho: 1, jato: 1, f: 3 },
  jatos_1: { curva: [[36, 96], [44, 50], [80, 55]], giro: 0.12, olho: 'aceso', leque: 0.35, boca: 1, brilho: 1, jato: 0.8, f: 4.2 },
  jatos_2: { curva: [[35, 94], [42, 48], [79, 52]], giro: 0.1, olho: 'aceso', leque: 0.5, boca: 0.7, brilho: 0.6, jato: 0.35, f: 5.4 },
  // Aperto: o pescoço vira gancho e o rabo sobe do outro lado
  aperto_aviso_0: { curva: [[24, 78], [44, 24], [82, 44]], giro: 0.42, olho: 'aceso', leque: 0.7, cauda: [128, 92], f: 1 },
  aperto_aviso_1: { curva: [[20, 70], [48, 14], [84, 42]], giro: 0.6, olho: 'aceso', leque: 1, boca: 0.3, cauda: [126, 84], f: 2.2 },
  aperto_0: { curva: [[14, 78], [44, 22], [86, 58]], giro: 0.85, olho: 'aceso', leque: 1, boca: 0.7, cauda: [118, 88], f: 3 },
  aperto_1: { curva: [[16, 76], [46, 20], [87, 55]], giro: 0.78, olho: 'aceso', leque: 0.85, boca: 0.5, cauda: [121, 86], f: 4.4 },
  // Mergulho: arqueia e entra de cabeça
  mergulho_aviso_0: { curva: [[44, 60], [66, 18], [92, 46]], giro: 0.75, olho: 'aceso', leque: 0.6, f: 1 },
  mergulho_aviso_1: { curva: [[42, 44], [80, 2], [100, 52]], giro: 1.15, olho: 'aceso', leque: 0.3, f: 2 },
  mergulho_0: { curva: [[42, 42], [92, 6], [102, 88]], giro: 1.5, olho: 'aceso', leque: 0, f: 3, agua: 0.5, aguaEm: 108, entra: 108 },
  mergulho_1: { curva: [[46, 70], [98, 46], [106, 116]], giro: 1.55, olho: 'fechado', leque: 0, f: 4, agua: 0.8, aguaEm: 110, entra: 110 },
  // Encalhada: o queixo no chão de neve, tonta
  encalhada_0: { curva: [[30, 58], [70, 40], [84, 98]], giro: 0.14, olho: 'torto', leque: 0.1, boca: 0.45, neve: true, f: 0.4, base: 43 },
  encalhada_1: { curva: [[32, 62], [72, 44], [84, 100]], giro: 0.2, olho: 'torto', leque: 0.25, boca: 0.55, neve: true, f: 2.6, base: 43 },
  // Queda: ergue-se, amolece e o lago a leva
  morte_0: { curva: [[52, 84], [40, 38], [72, 30]], giro: -0.7, olho: 'fechado', leque: 1, boca: 1, f: 1, agua: 0.3 },
  morte_1: { curva: [[30, 82], [44, 40], [84, 66]], giro: 0.7, olho: 'fechado', leque: 0.3, boca: 0.5, f: 2 },
  morte_2: { curva: [[36, 88], [66, 62], [92, 100]], giro: 0.95, olho: 'fechado', leque: 0, boca: 0.3, f: 3, agua: 0.4, aguaEm: 104, afunda: 1 },
  morte_3: { curva: [[44, 104], [66, 96], [84, 116]], giro: 0.7, olho: 'fechado', leque: 0, f: 4, agua: 0.7, aguaEm: 78, afunda: 1, some: 0.25 },
  morte_4: { curva: [[52, 126], [58, 124], [64, 130]], giro: 0.6, olho: 'fechado', leque: 0, f: 5, agua: 0.35, afunda: 1, some: 0.45 },
};
for (let i = 0; i < 8; i++) POSES[`anda_${i}`] = nada((i / 8) * TAU);

/** Pedaço do corpo visto de cima, deitado no gelo. q desencontra as escamas; o jogo gira e espelha. */
function pedaco(q) {
  const t = new Tela(40, 40);
  for (const s of [-1, 1]) t.parte(poligono([[14, 20 + s * 14], [4 + q, 20 + s * 19], [26, 20 + s * 14.4]], s < 0 ? 0 : -1), BARBATANA, { tinta: 'K' }); // nadadeirinhas
  t.parte(elipse(20, 20, 17.6, 16.4), 'ЧЧЧ');
  t.parte(elipse(20, 20, 17, 16.4), 'ШЩЭ', { cortes: [0.55, -0.55] });
  for (const [x, y, rx, ry] of [[20, 20, 8.6, 8], [8, 11, 6, 5.4], [8, 29, 6, 5.4], [32, 11, 6, 5.4], [32, 29, 6, 5.4], [20, 5.4, 6.4, 4], [20, 34.6, 6.4, 4]]) { // placas do lago, com a beira clara
    const dx = x === 20 ? 0 : (q - 1) * 1.4; const caco = (k) => elipse(x + dx, y, rx * k, ry * k); const corta = (g) => Object.assign((px, py) => (hypot((px - 20) / 17, (py - 20) / 16) > 0.97 ? null : g(px, py)), { caixa: g.caixa });
    t.parte(corta(caco(1)), y > 24 ? 'ШШЩ' : 'ФЧШ'); t.parte(corta(caco(0.78)), y > 24 ? 'ЩЭЭ' : 'ШЩЭ', { cortes: [0.35, -0.6] });
  }
  t.parte(capsula([13, 14.6 + q * 0.4], [19 + q, 12.8], 0.8), 'www');
  return t.contornar().m;
}

/** Ponta do rabo, apontada para a direita. */
function rabo() {
  const t = new Tela(40, 40);
  for (const [a, l] of [[-0.95, 19], [-0.32, 18], [0.32, 18]]) { // leque: três gomos com a nervura clara
    const em = (g, k) => [18 + cos(g) * k, 20 + sin(g) * k];
    t.parte(poligono([em(a, 0), em(a, l), em(a + 0.3, l * 0.74), em(a + 0.63, l)], a < -0.5 ? 1 : a > 0 ? -1 : 0), BARBATANA, { tinta: 'K' });
  }
  for (const g of [-0.95, -0.32, 0.32, 0.95]) t.parte(capsula([18, 20], [18 + cos(g) * 18, 20 + sin(g) * 18], 0.9, 0.5), 'wAA');
  t.parte(Object.assign((x, y) => { const k = (x - 2) / 22; if (k < 0 || k > 1) return null; const v = (y - 20) / (13 - k * 9); return abs(v) > 1 ? null : escama(x, v * 0.55 - 0.45, -v); }, { caixa: [2, 6, 25, 34] }), VENTRE, { tinta: 'K' });
  return t.contornar().m;
}

export function quadrosDaSerpente() {
  const d = {};
  for (const [nome, p] of Object.entries(POSES)) d[`serpente_${nome}`] = serpente(p);
  for (let i = 0; i < 3; i++) d[`serpente_corpo_${i}`] = pedaco(i);
  d.serpente_rabo = rabo();
  return d;
}
