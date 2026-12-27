// Os Dissonantes, montados com formas simples. Cada função recebe a fase do passo (em radianos),
// "bote" (0 a 1, pose de ataque) e "morte" (0 a 1, o quanto já se desfez).
import { Tela, capsula, elipse, poligono, trocarCores, sombrear, TAU } from './boneco.js';

const PANO = 'Vvu';
const { sin, cos, abs, floor, max, min, round } = Math;

const fechar = (t, morte, semente) => (morte > 0 ? t.desfazer(morte, semente) : t).contornar().m;

/** Capuz fundo com dois brilhos. A boca é costurada; na morte a costura arrebenta e a voz sai. */
function capuz(t, x, y, r, f, { bote = 0, morte = 0, canta = 0, pisca = false } = {}) {
  const e = elipse(x, y, r, r * 1.02);
  const bico = capsula([x - r * 0.4, y - r * 0.55], [x - r * 1.2, y - r * 0.68 + sin(f - 1) * r * 0.17], r * 0.5, 0.8);
  t.parte((px, py) => e(px, py) ?? bico(px, py), PANO, { tinta: 'u', cortes: [0.42, -0.35] });
  const cx = x + r * 0.22; const cy = y + r * 0.1;
  t.parte(elipse(cx, cy, r * 0.7, r * 0.73), 'XXX');
  for (const [dx, raio] of [[-0.28, 0.2], [0.31, 0.16]]) {
    t.parte(elipse(cx + dx * r, cy - r * 0.18, raio * r, pisca ? 0.5 : (raio + 0.03 + bote * 0.06) * r), 'ccc');
    if (!pisca) t.parte(elipse(cx + dx * r + 0.3, cy - r * 0.2, r * 0.1, r * 0.1), 'OOO');
  }
  const abre = max(canta, morte > 0 ? 0.5 + morte : 0);
  if (abre > 0) { t.parte(elipse(cx, cy + r * 0.36, r * (0.2 + 0.12 * abre), r * 0.3 * abre), morte ? 'OOc' : '444'); return; }
  const by = floor(cy + r * 0.34); const n = round(r * 0.86);
  for (let i = 0; i < n; i++) {
    const s = by + (bote ? i % 2 : 0);
    t.ponto(cx - n / 2 + i, s, 'T');
    if (i % 2) { t.ponto(cx - n / 2 + i, s - 1, 'V'); t.ponto(cx - n / 2 + i, s + 1, 'V'); }
  }
}

/** Manto que balança para trás e termina em pontas rasgadas. */
const manto = (bx, by, f, { altura = 17, largura = 6.8, cauda = 6, afina = 1.2, pontas = 0.62 }) => (x, y) => {
  const k = (y - by) / altura;
  if (k < 0 || k > 1.05) return null;
  const cx = bx - k * k * cauda + sin(f - k * 4) * 1.6 * k;
  const u = (x - cx) / (largura - k * afina + sin(f - k * 5) * 0.5 * k);
  if (abs(u) > 1 || k > 0.8 + 0.2 * abs(sin((x - cx) * pontas + f))) return null;
  return -u * 0.85 + 0.25 - k * 0.5 + sin(u * 5 + k * 3 + f) * 0.28 * min(1, k * 2.5);
};

/** Murmúrio: vulto de pano com mãos de trapo. */
function murmurio(f, { bote = 0, morte = 0, pisca = false } = {}) {
  const t = new Tela(44, 36);
  const bx = 23 + bote * 3; const by = 13.5 + sin(f);
  const braco = (s, longe) => {
    const o = [bx + (longe ? 3.6 : -3.6), by + 6.4];
    const m = [o[0] + 5.2 + bote * 4.5, o[1] + 1.4 + sin(f + s) * 1.3 - bote * 3];
    t.parte(capsula(o, m, 2.4, 1.7), longe ? 'vuu' : PANO, { tinta: 'u' });
    for (const d of [-1.2, 0.2, 1.6]) t.parte(capsula(m, [m[0] + 2.3, m[1] + d + 0.7], 0.72, 0.5), longe ? 'uuu' : 'Vvv');
  };
  braco(1.4, true);
  t.parte(manto(bx, by, f, { cauda: 6 + bote * 3 }), PANO, { cortes: [0.42, -0.3] });
  capuz(t, bx, by, 7.2, f, { bote, morte, pisca });
  braco(0, false);
  return fechar(t, morte, 1);
}

/** Traça-surda: mariposa vista de cima. As asas fecham e abrem; os olhos falsos piscam junto. */
function traca(f, { morte = 0 } = {}) {
  const t = new Tela(33, 33);
  const abre = 0.66 + 0.34 * cos(f); const cx = 16.5; const cy = 13.5 + sin(f) * 0.9;
  for (const s of [-1, 1]) {
    const v = ([x, y]) => [cx + s * (1 + x * abre), cy + y + (1 - abre) * x * 0.35];
    const luz = (px, py) => { const x = abs(px - cx) / abre; return (s < 0 ? 0.25 : -0.05) + (x > 9.5 ? 0.6 : x < 3.5 ? -0.7 : 0) - (py - cy) * 0.05 + (floor(x + (py - cy) * 0.6) % 4 === 0 ? -0.35 : 0); };
    // Asa de trás, menor e mais escura
    t.parte(poligono([[0, 0], [7, 1.5], [8.6, 5], [6.4, 6], [6, 8.8], [3.4, 7.4], [0, 4]].map(v), luz), 'Vvu', { cortes: [0.3, -0.3] });
    t.parte(poligono([[0, -2], [4, -6], [10, -8.6], [13.4, -8], [12.2, -5], [12.6, -2.4], [10, -1.6], [8.6, 1.4], [4, 1.8], [0, 1]].map(v), luz), 'tTo', { tinta: 'o', cortes: [0.3, -0.3] });
    const o = v([8.2, -4.2]);
    t.parte(elipse(o[0], o[1], max(1, 2.1 * abre), 2), 'uuX');
    t.ponto(o[0], o[1], 'c');
    t.parte(capsula([cx + s, cy - 5.6], [cx + s * 4.6, cy - 10.4 + abre], 0.6, 0.5), 'TTT');
    t.ponto(cx + s * 3.2 + s, cy - 7.6, 'T');
  }
  t.parte(elipse(cx, cy + 2, 1.9, 5.6), PANO, { tinta: 'K' });
  for (const y of [1, 3.4, 5.8]) t.parte((px, py) => (abs(px - cx) < 1.6 && floor(py) === floor(cy + y) ? 0 : null), 'uuu');
  t.parte(elipse(cx, cy - 2.4, 2.9, 2.2), 'tTv');
  t.parte(elipse(cx, cy - 5, 2, 1.7), PANO);
  t.ponto(cx - 1.2, cy - 5.2, 'O'); t.ponto(cx + 1, cy - 5.2, 'O');
  return fechar(t, morte, 2);
}

/** Grilhão: carcereiro de malha preso nas próprias correntes. */
function grilhao(f, { bote = 0, morte = 0, golpe = 0 } = {}) {
  const t = new Tela(48, 44);
  const passo = sin(f); const x = 23; const y = 22 + abs(cos(f)) * 1.2 + golpe * 1.5;
  const perna = (s, longe) => {
    const o = [x + s * 4.5, y + 9]; const pe = [o[0] + passo * s * 3.2, 38.4 - max(0, cos(f) * s) * 2.4];
    t.parte(capsula(o, pe, 3.6, 3), longe ? 'uuK' : 'vuu', { tinta: 'K' });
    t.parte((px, py) => (py > pe[1] + 3 ? null : elipse(pe[0] + 1.4, pe[1] + 1.6, 4.6, 2.6)(px, py)), 'oXX', { tinta: 'K' });
  };
  const braco = (s, longe) => {
    const o = [x + s * 8, y - 2]; const balanco = -passo * s * 2.4;
    const m = [o[0] + s * 3.6 + balanco + bote * (6 - s * 3) + golpe * (8 - s * 4), o[1] + 10.5 - bote * 21 + golpe * 3];
    const j = [(o[0] + m[0]) / 2 + s * 2.2, (o[1] + m[1]) / 2];
    t.parte(capsula(o, j, 3.6, 3), longe ? 'vuu' : PANO, { tinta: 'K' });
    t.parte(capsula(j, m, 2.8, 2.6), longe ? 'vuu' : PANO);
    t.parte(capsula([j[0] * 0.35 + m[0] * 0.65 - 2.4, j[1] * 0.35 + m[1] * 0.65], [j[0] * 0.35 + m[0] * 0.65 + 2.4, j[1] * 0.35 + m[1] * 0.65], 1.7), 'tTo', { tinta: 'K' });
    t.parte(elipse(m[0], m[1] + (bote ? -1.5 : 1.5), 3.9, 3.6), longe ? 'Too' : 'tTo', { tinta: 'K' });
    // Elos soltos do grilhão de pulso
    if (!longe) for (let i = 1; i < 4; i++) t.ponto(m[0] - 3 - i * 1.1 + balanco * 0.3 * i, m[1] - 1 + i * 1.7, i % 2 ? 'T' : 'o');
  };
  perna(1, true);
  braco(1, true);
  perna(-1, false);
  // Corpo de malha
  t.parte((px, py) => {
    const l = elipse(x, y + 2, 10.8, 10.4)(px, py);
    if (l === null) return null;
    return l + ((floor(px) + floor(py / 2) * 2) % 4 < 1 && floor(py) % 2 ? 0.4 : 0);
  }, PANO, { tinta: 'K' });
  // Correntes cruzadas e cadeado
  for (const s of [1, -1]) for (let i = -8; i <= 8; i++) { const px = x + i; const py = y + 2 + i * s * 0.62; const elo = (i + 20) % 3; t.ponto(px, py - 1, elo ? 't' : 'X'); t.ponto(px, py, elo === 1 ? 'T' : elo ? 'o' : 'X'); t.ponto(px, py + 1, 'X'); }
  t.parte(elipse(x, y - 0.4, 2.1, 2), 'TTo', { tinta: 'K' });
  t.parte((px, py) => (abs(px - x) < 3 && py > y + 0.4 && py < y + 6 ? (px < x - 1 ? 0.6 : px > x + 1.6 ? -0.9 : 0) : null), 'tTo', { tinta: 'K' });
  t.ponto(x, y + 2.6, 'X'); t.ponto(x, y + 3.6, 'X');
  // Elmo com fresta
  const hx = x + 2 + bote; const hy = y - 10;
  t.parte((px, py) => (py > hy + 5 ? null : elipse(hx, hy + 1, 7.6, 8.2)(px, py)), 'tTo', { tinta: 'K', cortes: [0.35, -0.4] });
  t.parte((px, py) => (py > hy + 3.6 && py < hy + 5.6 && abs(px - hx) < 8.2 ? (px < hx - 3 ? 0.6 : 0) : null), 'Too');
  t.parte((px, py) => (py > hy - 1 && py < hy + 3 && px > hx - 4 && px < hx + 7.4 ? 0 : null), 'XXX');
  for (const dx of [-1, 4.4]) { t.parte(elipse(hx + dx, hy + 1, 1.2, bote || golpe ? 1.6 : 1.1), bote || golpe ? '444' : 'ccc'); t.ponto(hx + dx, hy + 0.4, bote || golpe ? '5' : 'O'); }
  t.parte(capsula([hx + 1, hy - 7.4], [hx + 1, hy - 1], 0.6), 'tTo');
  braco(-1, false);
  return fechar(t, morte, 3);
}

/** Vaia: máscara de pano que é quase só boca, com as mãos em concha para gritar. */
function vaia(f, { bote = 0, morte = 0 } = {}) {
  const t = new Tela(40, 42);
  const x = 20 + bote * 1.5; const y = 18.5 + sin(f) * 1.3;
  const abre = 0.34 + 0.12 * sin(f * 2) + bote * 0.62;
  t.parte(manto(x - 1.5, y + 3, f, { altura: 17, largura: 6.4, cauda: 6, afina: 3 }), 'vuu', { cortes: [0.5, -0.5] });
  const cabeca = elipse(x, y, 9.4, 9.6 + bote);
  t.parte(cabeca, PANO, { tinta: 'u', cortes: [0.4, -0.35] });
  // Saco amarrado no alto, com as pontas do pano caídas para trás
  for (const d of [0, 2.6]) t.parte(capsula([x - 1.5, y - 9.4], [x - 6.6 - d * 0.6, y - 12.4 + d + sin(f - 1 + d) * 0.8], 1.5, 1.9 - d * 0.3), PANO, { tinta: 'u' });
  t.parte(capsula([x - 2.6, y - 8.6], [x + 0.8, y - 9.4], 1.1), '464', { tinta: 'K' });
  for (const [dx, r] of [[-3.4, 1.7], [4, 1.5]]) {
    t.parte(elipse(x + dx, y - 4, r + 0.8, r + 0.9), 'XXX');
    t.parte((px, py) => (py < y - 4 - (0.4 - bote) * 1.2 - (px - x - dx) * 0.4 * (dx < 0 ? -1 : 1) ? null : elipse(x + dx, y - 4, r, r)(px, py)), 'Occ');
  }
  // Boca enorme, lábio rosa, dentes de pano e língua
  const by = y + 3.4; const bh = 6.4 * abre + 0.8;
  t.parte(elipse(x + 1, by, 7.4, bh + 1.4), '465', { cortes: [0.1, -0.9] });
  t.parte(elipse(x + 1, by, 6.1, bh), 'XXX');
  if (abre > 0.3) t.parte((px, py) => (py < by + bh * 0.25 ? null : elipse(x + 0.6, by + bh * 0.75, 3.8, bh * 0.62)(px, py)), '446');
  t.parte((px, py) => { const e = elipse(x + 1, by, 6.1, bh)(px, py); return e !== null && py < by - bh * 0.42 && floor(px) % 3 ? 0 : null; }, 'ttt');
  // Mãos em concha
  for (const s of [-1, 1]) {
    const m = [x + 1 + s * (8.6 - bote), by + 1.4 - bote * 1.5 + sin(f + s) * 0.7];
    t.parte(capsula([m[0] - s, m[1] + 4], m, 1.7, 2.3), s > 0 ? 'vuu' : PANO, { tinta: 'K' });
    for (const d of [-1.3, 0.3]) t.parte(capsula(m, [m[0] - s * 2.3, m[1] - 2 + d * 1.2], 0.75, 0.5), 'Vvv');
  }
  return fechar(t, morte, 4);
}

/** Estilhaço: caco vivo de sino, com lascas girando em volta. bote: aponta e avança como lança. */
function estilhaco(f, { bote = 0, morte = 0, voa = false } = {}) {
  const t = new Tela(46, 38);
  const x = 22; const y = 18 + (voa ? 0 : sin(f) * 1.5);
  const giro = bote * 1.57 + (1 - bote) * sin(f) * 0.13;
  const g = ([px, py]) => [x + px * cos(giro) - py * sin(giro), y + px * sin(giro) + py * cos(giro)];
  const lasca = (i) => {
    const a = f + (i / 3) * TAU; const d = 11 + bote * 1;
    const c = voa ? [x - 13 - i * 3, y + [-4, 4, 0][i] + sin(f + i) * 1.2] : [x + cos(a) * d, y + sin(a) * d * 0.55];
    t.parte(poligono([[c[0] - 1.6, c[1] - 1.8], [c[0] + 2, c[1] - 0.6], [c[0] - 0.4, c[1] + 2.4]], sin(a) * 0.6), '879');
  };
  const atras = [0, 1, 2].filter((i) => !voa && sin(f + (i / 3) * TAU) < 0);
  atras.forEach(lasca);
  const corpo = [[1, -13], [6, -5], [9, 1], [4.5, 5], [2.5, 12], [-1.5, 6.5], [-7.5, 4], [-5, -3], [-2.5, -6]].map(g);
  // Facetas: a aresta central divide a luz da sombra
  t.parte(poligono(corpo, (px, py) => { const lx = (px - x) * cos(giro) + (py - y) * sin(giro); const ly = -(px - x) * sin(giro) + (py - y) * cos(giro); return lx + ly * 0.18 < -1.6 ? 0.7 : lx - ly * 0.1 < 3 ? 0 : -0.8; }), '879', { tinta: 'K' });
  const risco = (a, b, c) => t.parte(capsula(g(a), g(b), 0.55), c);
  risco([0.6, -11], [-0.8, -5], 'yyy'); risco([1.5, 6], [3, 10], '000'); risco([4, -3], [7, 0.6], '000'); risco([-6, 3.4], [-2, 4.4], 'zzz');
  const olho = g([-0.4, 0]);
  t.parte(elipse(olho[0], olho[1], 3.6, 3.1 - bote * 0.9), 'XXX', { tinta: '9' });
  t.parte(elipse(olho[0] + 0.5 + bote, olho[1], 2, 1.9 - bote * 0.5), bote ? '444' : 'ccc');
  t.parte(elipse(olho[0] + 0.7 + bote, olho[1] - 0.4, 0.8, 0.8), bote ? '555' : 'OOO');
  [0, 1, 2].filter((i) => !atras.includes(i)).forEach(lasca);
  return fechar(t, morte, 5);
}

/** Coro: três vultos costurados num manto só, que cantam um de cada vez. */
function coro(f, { bote = 0, morte = 0 } = {}) {
  const t = new Tela(56, 50);
  const x = 28; const y = 22 + sin(f) * 0.8;
  t.parte(manto(x, y, f, { altura: 23, largura: 15, cauda: 3, afina: -1, pontas: 0.5 }), PANO, { cortes: [0.5, -0.25] });
  const canta = (i) => (bote ? 1 : max(0, sin(f + (i * TAU) / 3)) ** 2);
  const cabeca = (dx, dy, r, i) => capuz(t, x + dx, y + dy + sin(f + i * 1.3) * 0.9, r, f + i, { bote, morte, canta: canta(i) > 0.25 ? canta(i) : 0 });
  cabeca(1, -9.5, 7.4, 0);
  cabeca(9.4, 0.4, 6.6, 1);
  cabeca(-8.4, 1, 6.8, 2);
  // Costuras rosa que prendem os três
  for (let i = 0; i < 8; i++) { const px = x - 6 + i * 1.7; const py = y + 9 + sin(i * 1.4) * 0.7; t.ponto(px, py, '4'); t.ponto(px, py + 1, i % 2 ? '4' : '6'); }
  for (let i = 0; i < 5; i++) t.ponto(x + 0.5 + (i % 2), y + 10 + i * 1.6, '4');
  // Mãos juntas segurando a pauta
  t.parte(poligono([[x - 5, y + 13], [x + 5.5, y + 12], [x + 6, y + 18], [x - 4.5, y + 19]], (px) => (px < x + 0.4 ? 0.6 : 0)), 'tTo', { tinta: 'K' });
  for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) if (k !== 3) t.ponto(x - 3 + k, y + 14.4 + i * 1.6 - k * 0.1, 'o');
  for (const s of [-1, 1]) t.parte(elipse(x + 0.4 + s * 5.6, y + 16.4, 2, 1.8), PANO, { tinta: 'K' });
  return fechar(t, morte, 6);
}

/** Casulo: pulsa cada vez mais forte, com algo se mexendo dentro. */
function casulo(f, { morte = 0 } = {}) {
  const t = new Tela(26, 32);
  const p = max(0, sin(f)); const x = 13 + sin(f * 2) * 0.5; const y = 17;
  t.parte(capsula([13, 2], [x, 8], 0.8, 1.2), 'TTo');
  t.parte(elipse(x, y, 6.2 + p, 10 - p * 0.6), 'tTo', { cortes: [0.35, -0.35] });
  t.parte(elipse(x + 0.6, y + 1, 2.6 + p, 3.8 + p), 'UUZ');
  if (p > 0.2) { t.ponto(x - 0.6, y + 0.4, 'c'); t.ponto(x + 2, y + 0.4, 'c'); }
  for (let i = -2; i < 3; i++) { const yy = y + i * 3.7; const l = 6 * Math.sqrt(max(0, 1 - ((yy - y) / 10.5) ** 2)); for (let k = -l; k <= l; k++) if (abs(i) > 0 || abs(k) > 3.4) t.ponto(x + k, yy + k * 0.35 * (i % 2 ? 1 : -1), 'o'); }
  for (const s of [-1, 1]) t.parte(capsula([x + s * 5, y + 5], [x + s * 8, y + 9 + p], 0.6, 0.5), 'TTT');
  return fechar(t, morte, 7);
}

/** Quadros por tipo. "a" é ataque e "m" é morte. chao: centro, altura e largura da sombra. */
export const TIPOS = {
  murmurio: { pintar: murmurio, anda: 8, chao: [20, 33, 8], ataque: [{ bote: 0.45 }, { bote: 1 }, { bote: 0.8 }] },
  traca: { pintar: traca, anda: 6, chao: [16.5, 30.5, 5] },
  grilhao: { pintar: grilhao, anda: 8, chao: [23.5, 41, 13], ataque: [{ bote: 0.7 }, { bote: 1 }, { golpe: 1 }] },
  vaia: { pintar: vaia, anda: 8, chao: [18, 39, 7], ataque: [{ bote: 0.6 }, { bote: 1 }, { bote: 0.9 }] },
  estilhaco: { pintar: estilhaco, anda: 8, chao: [22, 35, 7], ataque: [{ bote: 0.35 }, { bote: 0.8 }, { bote: 1, voa: true }, { bote: 1, voa: true }] },
  coro: { pintar: coro, anda: 8, chao: [27, 46, 15], ataque: [{ bote: 0.5 }, { bote: 1 }] },
  casulo: { pintar: casulo, anda: 6, chao: [13, 29, 7] },
};
export const MORTE = [0.12, 0.35, 0.58, 0.8];

const SOMBRIO = { v: 'U', V: 'P', u: 'Z', t: 'P', T: 'U', o: 'Z', O: 'w', c: 'M', X: 'K', K: 'P', 8: 'P', 7: 'U', 9: 'Z', 0: 'Z', 4: 'M', 5: 'w', 6: 'Z' };
/** Guarda Abissal: o Grilhão em gelo. Legião Voltaica: sombra com olhos e fios elétricos. */
const GLACIAL = { v: 'J', V: 'I', u: 'h', t: 'i', T: 'I', o: 'h', O: 'w', c: 'A', X: 'K', 4: 'A', 5: 'w' };
const VOLTAICO = { v: 'Z', V: 'U', u: 'X', T: 'x', O: 'w', c: 'x', X: 'K', K: 'P' };

/** Contorno dourado dos elites, por fora do contorno escuro. */
function dourar(m) {
  const cheio = (x, y) => m[y]?.[x] !== undefined && m[y][x] !== '.';
  return m.map((l, y) => l.map((c, x) => (c === '.' && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1)) ? 'y' : c)));
}

export function quadrosDosInimigos() {
  const d = {};
  for (const [id, { pintar, anda, ataque = [], chao }] of Object.entries(TIPOS)) {
    const nomes = [];
    const por = (nome, m) => { d[nome] = m; nomes.push(nome); };
    for (let i = 0; i < anda; i++) por(`${id}_${i}`, pintar((i / anda) * TAU, { pisca: id === 'murmurio' && i === anda - 1 }));
    ataque.forEach((o, i) => por(`${id}_a${i}`, pintar(i * 1.3 + 0.6, o)));
    MORTE.forEach((morte, i) => por(`${id}_m${i}`, pintar(0.6, { morte, ...(ataque.length && id !== 'estilhaco' ? { bote: 0.2 } : {}) })));
    const sombra = (n) => { if (!/_m\d/.test(n)) d[n] = sombrear(d[n], ...chao); };
    if (id === 'casulo') { nomes.forEach(sombra); continue; }
    for (const n of nomes) d[`${n}_e`] = dourar(d[n]);
    // Sombras do Séquito: as mesmas poses, em violeta escuro
    for (let i = 0; i < anda; i += 2) d[`${id}_s${i / 2}`] = trocarCores(d[`${id}_${i}`], SOMBRIO);
    for (const n of nomes) { sombra(n); sombra(`${n}_e`); }
  }
  for (let i = 0; i < 4; i++) d[`guarda_${i}`] = trocarCores(d[`grilhao_${i * 2}`], GLACIAL);
  for (let i = 0; i < 3; i++) d[`guarda_a${i}`] = trocarCores(d[`grilhao_a${i}`], GLACIAL);
  for (let i = 0; i < 4; i++) d[`legiao_${i}`] = trocarCores(d[`murmurio_${i * 2}`], VOLTAICO);
  d.legiao_a = trocarCores(d.murmurio_a1, VOLTAICO);
  return d;
}
