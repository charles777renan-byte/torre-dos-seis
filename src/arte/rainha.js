// Rainha Aranha, chefe da Floresta Interna.
import { Tela, capsula, elipse, poligono, sombrear, TAU } from './boneco.js';

const { sin, cos, abs, max, hypot } = Math;
const CASCA = 'τυω'; const LONGE = 'υωX'; const SEDA = 'wtT';
const LARGURA = 176; const ALTURA = 136; const CHAO = 128; const MEIO = 86;

/**
 * f: fase do passo; alto: quanto o corpo sobe; tomba: inclina o corpo (+ empina); bunda: ergue o abdômen;
 * furia: olhos e marca acesos; boca: presas abertas; fio: fiando seda; salta: pernas para trás; morte: pernas encolhem.
 */
function rainha({ f = 0, alto = 0, tomba = 0, bunda = 0, furia = false, boca = 0, fio = false, salta = 0, passo = 1, bracos = 0, morte = 0 } = {}) {
  const t = new Tela(LARGURA, ALTURA);
  const base = CHAO - 40 - alto + morte * 22;
  const em = (x, y) => [MEIO + x * cos(tomba) + y * sin(tomba), base + y * cos(tomba) - x * sin(tomba)];
  const encolhe = 1 - morte * 0.62;

  /** Perna em três partes: coxa para cima, canela para baixo e garra. i vai da frente (0) para trás (3). */
  const perna = (i, longe) => {
    const lado = [1, 0.42, -0.36, -1][i]; const fase = f + (i % 2 ? Math.PI : 0) + (longe ? Math.PI : 0);
    const o = em(8 + lado * 9, 0 + (longe ? -3 : 3));
    const cor = longe ? LONGE : CASCA;
    let pe = [MEIO + 6 + lado * (longe ? 52 : 60) * encolhe + sin(fase) * 7 * passo, CHAO - (longe ? 9 : 1) - max(0, cos(fase)) * 8 * passo];
    if (salta) pe = [MEIO - 14 + lado * 34 - salta * 26, CHAO - 14 - abs(lado) * 6];
    // As pernas da frente viram armas quando ela empina
    if (bracos && i === 0) pe = [o[0] + 40 - bracos * 8 + (longe ? -7 : 0), o[1] - 26 * bracos - (longe ? 7 : 0) + sin(f * 2) * 2];
    const topo = bracos && i === 0 ? -20 : [-28, -34, -31, -12][i];
    const j = [o[0] + (pe[0] - o[0]) * (i === 3 ? 0.74 : 0.52) + lado * 5 * encolhe, base + topo * encolhe - (longe ? 5 : 0) + (salta ? 12 : 0)];
    const k = [j[0] + (pe[0] - j[0]) * 0.62 + lado * 5, j[1] + (pe[1] - j[1]) * 0.6];
    t.parte(capsula(o, j, 4.6, 3.6), cor, { tinta: 'K' });
    t.parte(capsula(j, k, 3.6, 2.8), cor, { tinta: 'K' });
    t.parte(capsula(k, pe, 2.7, 0.9), longe ? 'ωωX' : 'υωX', { tinta: 'K' });
    t.parte(elipse(j[0], j[1], 4.2, 4), longe ? 'υωω' : 'Pτυ', { tinta: 'K' });
    // Cerdas e listra clara
    if (!longe) for (const q of [0.3, 0.6]) { const p = [j[0] + (k[0] - j[0]) * q, j[1] + (k[1] - j[1]) * q]; t.ponto(p[0] - 3.8, p[1] - 0.6, 'K'); t.ponto(p[0] - 1, p[1], 'τ'); }
  };
  for (const i of [3, 0, 2, 1]) perna(i, true);

  // Abdômen: grande, com uma marca que lembra uma coroa
  const a = em(-33, -13 - bunda * 14); const giro = -0.24 - bunda * 0.5 - tomba;
  const incha = 1 + sin(f * 2) * 0.012;
  const fiandeira = [a[0] - 27 * cos(giro), a[1] - 27 * sin(giro)];
  t.parte(capsula(fiandeira, [fiandeira[0] - 6, fiandeira[1] + (bunda ? -4 : 2)], 3.6, 1.8), LONGE, { tinta: 'K' });
  if (fio) for (let i = 0; i < 3; i++) t.parte(capsula([fiandeira[0] - 5, fiandeira[1] - 3], [fiandeira[0] - 20 - i * 5, fiandeira[1] - 16 + i * 12 + sin(f + i) * 4], 0.9), SEDA, { tinta: 'K' });
  const noAbd = (px, py) => { const dx = px - a[0]; const dy = py - a[1]; return [dx * cos(giro) + dy * sin(giro), dy * cos(giro) - dx * sin(giro)]; };
  t.parte(elipse(a[0], a[1], 29 * incha, 23.5 * incha, giro), CASCA, { tinta: 'K', cortes: [0.42, -0.3] });
  t.parte((px, py) => { // placas do dorso
    const [u, v] = noAbd(px, py); const d = hypot(u / 29, v / 23.5);
    return d < 0.97 && d > 0.2 && abs(((u + 40) % 11) - 5.5 + (v * v) / 90) < 0.7 && v < 12 ? 'ω' : null;
  }, CASCA);
  const marca = furia ? '545' : 'ηεζ';
  t.parte((px, py) => {
    const [u, v] = noAbd(px, py); const w = v + 9;
    const coroa = abs(u) < 12 && w > -8 + (4.4 - abs(((u + 12) % 8) - 4)) * 2.1 && w < 4;
    if (!coroa) return null;
    return w > 1.4 ? -1 : u < -2 ? 1 : 0;
  }, marca, { tinta: 'ω' });
  for (const [u, v] of [[-6, -4], [2, -4], [9, -4]]) { const p = [a[0] + u * cos(giro) - (v - 3) * sin(giro), a[1] + (v - 3) * cos(giro) + u * sin(giro)]; t.ponto(p[0], p[1], furia ? 'w' : 'L'); }
  // Cerdas do contorno
  for (let i = 0; i < 9; i++) { const q = -2.7 + i * 0.3; const p = [a[0] + cos(q) * 28.5, a[1] + sin(q) * 23]; t.parte(capsula(p, [p[0] + cos(q) * 4.4 - 1.4, p[1] + sin(q) * 4.4], 0.9, 0.4), 'υωω'); }

  for (const i of [3, 2]) perna(i, false);
  // Tórax com gola de pelos claros
  const x = em(8, -3);
  t.parte(elipse(x[0], x[1], 17, 13.5, -tomba), CASCA, { tinta: 'K', cortes: [0.4, -0.35] });
  for (const d of [-7, 0, 7]) t.parte(capsula([x[0] + d - 2, x[1] - 8], [x[0] + d + 1, x[1] + 1], 0.8), 'ωωω');
  for (const i of [1]) perna(i, false);

  perna(0, false);
  // Cabeça: coroa de chifres, oito olhos e presas
  const c = em(29, -7 + boca * 1.4);
  const chifre = (o, meio, ponta, r) => { t.parte(capsula(o, meio, r, r * 0.8), 'ιzN', { tinta: 'K' }); t.parte(capsula(meio, ponta, r * 0.8, 0.5), 'Yyz', { tinta: 'K' }); };
  for (const [d, h, l] of [[-9, 13, -8], [7, 13, 7], [-5, 18, -3], [3, 18, 3]]) chifre([c[0] + d * 0.7, c[1] - 8], [c[0] + d, c[1] - 8 - h * 0.55], [c[0] + d + l * 0.6, c[1] - 8 - h], 2.2);
  t.parte(elipse(c[0], c[1], 13.5, 11.5), CASCA, { tinta: 'K', cortes: [0.38, -0.35] });
  // Franja de seda que cai como um véu
  for (let i = -2; i < 3; i++) { const p = [c[0] + i * 4.4 - 2, c[1] - 9.4 + abs(i)]; t.parte(capsula(p, [p[0] - 5 - sin(f + i) * 0.9, p[1] + 7 + (i < 0 ? 5 : 0)], 2, 0.6), SEDA, { tinta: 'K' }); }
  // Presas
  for (const s of [-1, 1]) {
    const p = [c[0] + 5 + s * 4.6, c[1] + 9]; const q = [p[0] + s * boca * 3.4 + 2, p[1] + 7 - boca];
    t.parte(capsula(p, q, 3.4, 2.4), 'υωω', { tinta: 'K' }); t.parte(capsula(q, [q[0] - s * 1.6 + 1.4, q[1] + 7], 1.8, 0.5), 'wtT', { tinta: 'K' });
    if (furia) { t.ponto(q[0] - s * 1.6 + 1.4, q[1] + 8.4, 'η'); t.ponto(q[0] - s * 1.6 + 1.4, q[1] + 10 + sin(f * 2), 'ε'); }
  }
  const olho = furia ? '544' : 'Yyz';
  for (const [dx, dy, r] of [[1, -1, 3.2], [9, -0.4, 2.7], [-4.4, -3.4, 1.7], [5.4, -5.6, 1.7], [-3.4, 2.4, 1.4], [4.6, 4, 1.4], [10.6, 4, 1.1], [11.6, -4.6, 1.2]]) {
    t.parte(elipse(c[0] + dx, c[1] + dy, r + 0.9, r + 0.9), 'KKK'); t.parte(elipse(c[0] + dx, c[1] + dy, r, r), olho); t.ponto(c[0] + dx - r * 0.4, c[1] + dy - r * 0.5, 'w');
  }
  // Teia presa no corpo
  for (const [q, l] of [[-52, 9], [-44, 14], [-20, 8]]) { const p = em(q, 6 - bunda * 12); t.parte(capsula(p, [p[0] + sin(f + q) * 1.5, p[1] + l], 0.55), 'ttT'); }
  if (morte > 0.3) t.desfazer((morte - 0.3) * 1.35, 11);
  return t.contornar().m;
}

const ciclo = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU));

const POSES = {
  anda: ciclo(8, (f) => ({ f, alto: abs(cos(f)) * 2 })),
  // Teia: ergue o abdômen e fia
  teia: ciclo(4, (f) => ({ f, passo: 0.1, bunda: 1, fio: true, furia: true, tomba: -0.1, alto: 2 + sin(f) })),
  // Veneno: empina e cospe para o alto
  veneno_aviso: ciclo(2, (f) => ({ f, passo: 0.1, tomba: 0.3, bracos: 0.7, boca: 0.4, furia: true, alto: 3 + sin(f) })),
  veneno: ciclo(2, (f) => ({ f, passo: 0.1, tomba: 0.5, bracos: 1, boca: 1, furia: true, alto: 9 + sin(f) * 2 })),
  // Casulos: baixa o corpo para pôr os ovos
  casulos: ciclo(4, (f) => ({ f, passo: 0.1, bunda: -0.3, alto: -7 + sin(f), fio: true, furia: true, boca: 0.3 })),
  // Bote: agacha e salta com as pernas para trás
  bote_aviso: ciclo(2, (f) => ({ f, passo: 0.1, alto: -11 + sin(f), tomba: -0.08, furia: true, boca: 0.7 })),
  bote: ciclo(2, (f) => ({ f, passo: 0, alto: 14, tomba: 0.08, salta: 1, bracos: 0.55, boca: 1, furia: true })),
};
const MORTE = [0.15, 0.35, 0.55, 0.75, 0.95];

export function quadrosDaRainha() {
  const d = {};
  for (const [nome, lista] of Object.entries(POSES)) lista.forEach((p, i) => { d[`aranha_${nome}_${i}`] = sombrear(rainha(p), MEIO, CHAO, 50, 6); });
  MORTE.forEach((morte, i) => { d[`aranha_morte_${i}`] = rainha({ f: 0.8, passo: 0.2, furia: i < 1, boca: 1, morte }); });
  return d;
}
