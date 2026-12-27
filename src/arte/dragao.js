// O Dragão Branco e a escama que ele crava no chão.
// O corpo é uma corrente: rabo, quadril, ombro, pescoço em S e cabeça. As asas são armações de quatro dedos com couro esticado entre eles.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const COURO = 'wTИ'; const LONGE = 'TИЙ'; const VENTRE = 'ФЧШ'; const CHIFRE = 'ИЙЦ'; const PELE = 'ЩЭЦ'; const PELE_LONGE = 'ЭЦЦ'; const GELO = 'iIJ'; const NEVE = 'wtT';
const LARGURA = 200; const ALTURA = 150; const CHAO = 142; const MEIO = 92;
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
/** Curva de a até b puxada por c. */
const curva = (a, c, b, k) => entre(entre(a, c, k), entre(c, b, k), k);
const VIRA = (a) => [-cos(a), -sin(a)]; // 0 aponta para trás, PI/2 para cima, PI para a frente

/** Asa: "ergue" é o ângulo do braço, "abre" separa os dedos (0 fechada, 1 em leque) e "cai" vira os dedos para baixo. */
function asa(t, o, { ergue, abre, cai = 0, l = 1 }, longe) {
  const v = VIRA(ergue); const punho = [o[0] + v[0] * 34 * l, o[1] + v[1] * 34 * l];
  const cot = [misto(o[0], punho[0], 0.5) + v[1] * 5, misto(o[1], punho[1], 0.5) - v[0] * 5];
  const dedos = [0, 1, 2, 3].map((i) => { const a = ergue * 0.62 - 0.12 - cai - i * (0.1 + 0.42 * abre); const w = VIRA(a); const c = (62 - i * 7) * l * (0.8 + 0.2 * abre); return [punho[0] + w[0] * c, punho[1] + w[1] * c]; });
  const fechada = abre < 0.3; // dobrada, o couro fica cheio: fundo, viraria um feixe de varas
  const vinco = (a, b) => entre(entre(a, b, 0.5), punho, fechada ? 0.05 : 0.2 + abre * 0.12);
  const couro = [o, cot, punho]; dedos.forEach((d, i) => { couro.push(d, i < 3 ? vinco(d, dedos[i + 1]) : entre(d, [o[0] - 8, o[1] + 6], 0.55)); }); couro.push([o[0] - 8, o[1] + 6]);
  const faixa = (x, y) => { let k = 9; for (const d of dedos) { const ax = d[0] - punho[0]; const ay = d[1] - punho[1]; const g = hypot(ax, ay); k = min(k, abs((x - punho[0]) * ay - (y - punho[1]) * ax) / g); } return k; };
  t.parte(poligono(couro, (x, y) => { const k = faixa(x, y); return fechada ? (y < punho[1] + (punho[0] - x) * 0.16 + 5 ? 1 : k > 2.6 ? -1 : 0) : k < 3.4 ? 1 : k > 7 ? -1 : 0; }), longe ? PELE_LONGE : PELE, { tinta: 'K' });
  for (const [i, d] of dedos.entries()) t.parte(capsula(punho, d, fechada ? 1.3 : 1.8, 0.8), longe ? 'ЙЦЦ' : CHIFRE, { tinta: i ? null : 'K', cortes: [0.2, -0.6] });
  t.parte(capsula(o, cot, 4.4, 3.4), longe ? LONGE : COURO, { tinta: 'K' }); t.parte(capsula(cot, punho, 3.4, 2.6), longe ? LONGE : COURO, { tinta: 'K' });
  const g = VIRA(ergue + 1); t.parte(capsula(punho, [punho[0] + g[0] * 8, punho[1] + g[1] * 8], 2, 0.6), longe ? 'ЙЦЦ' : CHIFRE, { tinta: 'K' }); // garra do punho
}

/**
 * Pontos em relação ao meio do chão. pes: [frente perto, frente longe, trás perto, trás longe], cada um [x, y]. rabo: [meio, ponta].
 * peito: quanto o ar enche o peito (0 a 1). brilho: o sopro na garganta. eriça: escamas em pé. tonto: olhos em X.
 */
function dragao({ quadril, ombro, cabeca, giro = 0, boca = 0, pes, rabo, asas, peito = 0, brilho = 0, erica = 0, furia = false, tonto = false, dorme = false, mole = false, riscos = 0, neve = 0, some = 0, solta = 0 }) {
  const t = new Tela(LARGURA, ALTURA);
  const no = ([x, y]) => [MEIO + x, CHAO + y];
  const h = no(quadril); const o = no(ombro); const c = no(cabeca);
  const comp = hypot(o[0] - h[0], o[1] - h[1]); const d = [(o[0] - h[0]) / comp, (o[1] - h[1]) / comp]; const n = [d[1], -d[0]]; // n aponta para as costas

  const perna = (i) => {
    const longe = i % 2 === 1; const frente = i < 2; const cor = longe ? LONGE : COURO;
    const de = frente ? [o[0] + (longe ? 7 : -1), o[1] + 7] : [h[0] + (longe ? 8 : -2), h[1] + 5]; const p = no([pes[i][0], pes[i][1] - 3.4]);
    const l = hypot(p[0] - de[0], p[1] - de[1]) || 1; const dobra = min(15, max(3, 48 - l) * 0.7) * (frente ? -1 : 1);
    const j = [(de[0] + p[0]) / 2 + ((p[1] - de[1]) / l) * dobra, min(CHAO - 9, (de[1] + p[1]) / 2 - ((p[0] - de[0]) / l) * dobra)]; // deitado, o joelho não entra no chão
    t.parte(capsula(de, j, frente ? 9 : 12, frente ? 6.4 : 7), cor, { tinta: 'K', cortes: [0.25, -0.5] }); t.parte(capsula(j, p, 5.8, 4.6), cor, { tinta: 'K', cortes: [0.25, -0.5] });
    for (const k of [-1, 0, 1]) t.parte(capsula([p[0] + 5 + k * 1.4, p[1] + k * 1.6], [p[0] + 12 + k, p[1] + 2 + k * 1.6], 2, 0.6), CHIFRE, { tinta: 'K' });
    t.parte(elipse(p[0] + 2.4, p[1] + 0.6, 7.4, 4.2), cor, { tinta: 'K', cortes: [0.1, -0.6] });
    if (!longe && !frente) t.parte(poligono([[j[0] - 7, j[1] - 3], [j[0] - 14, j[1] - 5], [j[0] - 7, j[1] + 4]], 0), CHIFRE, { tinta: 'K' }); // esporão
  };
  const raizDaAsa = [misto(h[0], o[0], 0.72) + n[0] * 14, misto(h[1], o[1], 0.72) + n[1] * 14];
  asa(t, [raizDaAsa[0] + 7, raizDaAsa[1] + 1], asas[1], true);
  perna(3); perna(1);

  // Rabo: afina até um leque de gelo
  const [r1, r2] = rabo.map(([x, y]) => no([x * 0.95, min(-7, y)])); const N = 9; const cauda = Array.from({ length: N + 1 }, (_, i) => curva([h[0] - d[0] * 8, h[1] - d[1] * 8], r1, r2, i / N));
  const raioDaCauda = (i) => misto(13, 2.4, (i / N) ** 0.8);
  const g = atan2(cauda[N][1] - cauda[N - 1][1], cauda[N][0] - cauda[N - 1][0]);
  for (const [a, l] of [[-0.75, 10], [0.75, 10], [0, 13]]) { const q = [cauda[N][0] + cos(g + a) * l, cauda[N][1] + sin(g + a) * l]; const w = [-sin(g + a) * 3.4, cos(g + a) * 3.4]; t.parte(poligono([[cauda[N][0] - w[0], cauda[N][1] - w[1]], [misto(cauda[N][0], q[0], 0.5) - w[0], misto(cauda[N][1], q[1], 0.5) - w[1]], q, [cauda[N][0] + w[0], cauda[N][1] + w[1]]], a <= 0 ? 1 : 0), GELO, { tinta: 'K' }); }
  for (let i = N - 1; i >= 0; i--) t.parte(capsula(cauda[i], cauda[i + 1], raioDaCauda(i), raioDaCauda(i + 1)), COURO, { tinta: 'K', cortes: [0.05, -0.55] });

  /** Fila de espinhos sobre uma linha de pontos; "lado" diz para onde é "fora". */
  const espinhos = (pontos, raio, de, ate, alto, lado = 1) => {
    for (let i = de; i < ate; i++) {
      const [a, b] = [pontos[i], pontos[i + 1]]; const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const f = [u[1] * lado, -u[0] * lado]; const r = raio(i) - 1.4; const e = alto(i) * (1 + erica * 0.55); const m = [a[0] + f[0] * r, a[1] + f[1] * r]; const s = -1 * (1 - erica) * 3.4;
      t.parte(poligono([[m[0] - u[0] * 3, m[1] - u[1] * 3], [m[0] + f[0] * e + u[0] * s, m[1] + f[1] * e + u[1] * s], [m[0] + u[0] * 3.4, m[1] + u[1] * 3.4]], (x, y) => ((x - m[0]) * u[0] + (y - m[1]) * u[1] < 0.4 ? 1 : 0)), CHIFRE, { tinta: 'K' });
    }
  };
  espinhos(cauda, raioDaCauda, 1, N, (i) => 7 - i * 0.4, -1);

  // Corpo: do quadril ao peito, com as placas da barriga
  const cheio = 1 + peito * 0.2; const pecas = [capsula(h, o, 18, 20), elipse(o[0] + d[0] * 4, o[1] + d[1] * 4 + 2, 21 * cheio, 20 * cheio)];
  const caixa = { caixa: [min(h[0], o[0]) - 26, min(h[1], o[1]) - 27, max(h[0], o[0]) + 32, max(h[1], o[1]) + 30] };
  const corpo = (x, y) => { let v = null; for (const p of pecas) { const k = p(x, y); if (k !== null) v = v === null ? k : max(v, k); } return v; };
  const costas = Array.from({ length: 6 }, (_, i) => entre(h, o, (i - 0.4) / 5)); espinhos(costas, () => 18, 0, 5, () => 8);
  t.parte(Object.assign((x, y) => { const v = corpo(x, y); if (v === null) return null; const q = floor(x / 6) * 7 + floor((y + (floor(x / 6) % 2) * 3) / 6) * 13; return acaso(q) > 0.8 && (y + (floor(x / 6) % 2) * 3) % 6 < 1.4 ? v - 0.5 : v; }, caixa), COURO, { tinta: 'K', cortes: [0.02, -0.52] });
  t.parte(Object.assign((x, y) => { const v = corpo(x, y); if (v === null) return null; const w = (x - h[0]) * -n[0] + (y - h[1]) * -n[1]; const u = (x - h[0]) * d[0] + (y - h[1]) * d[1]; return w < 8 + max(0, (0.5 - u / comp)) * 6 - max(0, u / comp - 0.86) * 34 ? null : floor(u / 5) % 2 ? -0.1 : 1; }, caixa), VENTRE);

  // Pescoço em S: mole, cai direto; vivo, sobe e avança
  const nuca = mole ? [misto(o[0], c[0], 0.5), min(o[1], c[1]) + 2] : [misto(o[0], c[0], 0.36) + 10, misto(o[1], c[1], 0.8) + (c[1] > o[1] ? -18 : 6)];
  const M = 8; const colo = [o[0] + d[0] * 8, o[1] + d[1] * 8 - 5]; const pesc = Array.from({ length: M + 1 }, (_, i) => curva(colo, nuca, c, i / M)); const raioDoPescoco = (i) => misto(15 + peito * 3, 8.4, i / M);
  espinhos(pesc, raioDoPescoco, 1, M, (i) => 8.6 - i * 0.3);
  for (let i = 0; i < M; i++) {
    const [a, b] = [pesc[i], pesc[i + 1]]; const [ra, rb] = [raioDoPescoco(i), raioDoPescoco(i + 1)]; t.parte(capsula(a, b, ra, rb), COURO, { tinta: i ? null : 'И', cortes: [0.05, -0.55] });
  }
  for (let i = 0; i < M; i++) { // garganta clara, que acende por dentro antes do sopro
    const [a, b] = [pesc[i], pesc[i + 1]]; const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const f = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; const r = raioDoPescoco(i) * 0.56; const aceso = brilho > 0 && i / M < brilho * 1.2;
    t.parte(capsula([a[0] + f[0] * r, a[1] + f[1] * r], [b[0] + f[0] * r, b[1] + f[1] * r], raioDoPescoco(i) * 0.4, raioDoPescoco(i) * 0.36), aceso ? (i % 2 ? 'wAA' : 'AAa') : i % 2 ? 'ФФЧ' : 'ЧЧШ');
  }

  // Cabeça: cunha comprida, coroa de chifres para trás
  const cs = cos(giro); const sn = sin(giro); const em = (u, v) => [c[0] + u * cs - v * sn, c[1] + u * sn + v * cs];
  const chifre = (u, v, l, a, cor) => { const [p, q, r] = [em(u, v), em(u - cos(a) * l * 0.55, v - sin(a) * l * 0.55), em(u - cos(a - 0.35) * l, v - sin(a - 0.35) * l)]; t.parte(capsula(p, q, 3.6, 2.6), cor, { tinta: 'K' }); t.parte(capsula(q, r, 2.6, 0.7), cor, { tinta: 'K' }); };
  chifre(1, -7, 25, 0.62, 'ЙЦЦ');
  const abre = boca * 8;
  if (abre > 1) t.parte(poligono([em(2, 2), em(22, 1), em(21, 4 + abre), em(6, 5 + abre * 0.7)], 0), brilho ? 'AAa' : 'gkk', { tinta: 'K' });
  t.parte(capsula(em(1, 5 + abre * 0.55), em(19, 5 + abre), 4.4, 2.6), COURO, { tinta: 'K', cortes: [0.3, -0.3] }); // queixo
  if (abre > 1) for (const u of [12, 17]) t.parte(capsula(em(u, 3.4 + abre * 0.86), em(u + 0.6, -0.4 + abre * 0.86), 1.3, 0.5), 'www');
  t.parte(poligono([em(-4, 6), em(-13, 9), em(-9, 2)], 0), CHIFRE, { tinta: 'K' }); t.parte(poligono([em(-6, 2), em(-16, 2), em(-9, -4)], 1), CHIFRE, { tinta: 'K' }); // leque da bochecha
  t.parte(elipse(...em(0, -1), 10.4, 9.4, giro), COURO, { tinta: 'K', cortes: [0.05, -0.5] });
  t.parte(poligono([em(2, -8), em(11, -6.4), em(24, -3.4), em(27, 0), em(25, 4), em(8, 5), em(0, 5)], (x, y) => { const v = -(x - c[0]) * sn + (y - c[1]) * cs; return v < -2.4 ? 1 : v < 1.6 ? 0 : -1; }), COURO, { tinta: 'K' });
  if (abre > 1) for (const u of [10, 15, 21]) t.parte(capsula(em(u, 4), em(u + 0.4, 8), 1.4, 0.5), 'www', { tinta: 'K' }); else t.parte(capsula(em(6, 4.4), em(24, 3.4), 0.7), 'ЙЙЙ');
  t.ponto(...em(23.4, -1), 'K'); t.ponto(...em(24.4, -1), 'K'); // narina
  t.parte(poligono([em(19, -4), em(22.6, -8.6), em(24, -3)], 1), CHIFRE, { tinta: 'K' }); // chifre do focinho
  if (dorme) t.parte(capsula(em(4, -2), em(9, -1), 1), 'KKK');
  else if (tonto) for (const k of [-2, -1, 0, 1, 2]) { t.ponto(...em(6 + k, -2 + k), 'K'); t.ponto(...em(6 + k, -2 - k), 'K'); t.ponto(...em(7 + k, -2 + k), 'K'); }
  else { t.parte(poligono([em(2.4, -4.6), em(10.4, -1.6), em(8, 0.8), em(3, 0)], 0), 'KKK'); t.parte(poligono([em(4, -3), em(9, -1.2), em(7, 0), em(4.4, -0.4)], (x) => (x > em(6.4, 0)[0] ? -1 : 0)), furia ? '544' : 'Yyz'); }
  t.parte(capsula(em(0.6, -6), em(10.6, -2.6), 1.7), 'TИЙ'); // sobrancelha pesada
  chifre(-3, -6, 30, 0.5, CHIFRE);

  perna(2); perna(0);
  asa(t, raizDaAsa, asas[0], false);
  if (some) t.desfazer(some, 5);
  acabar(t.m);
  // Daqui em diante é pó e lasca: sem contorno
  if (riscos) for (const [i, p] of pes.entries()) { const q = no(p); for (let k = 0; k < 3; k++) { const s = riscos * (6 + k * 4); t.parte(capsula([q[0] - s, q[1] + 1 + k], [q[0] - s - 7, q[1] + 1.4 + k], 0.6), i % 2 ? 'IIi' : 'wwi'); t.ponto(q[0] + 12 + k * 3, q[1] - 3 - acaso(i + k) * 6 * abs(riscos), 'i'); } }
  if (brilho === 1) for (let i = 0; i < 9; i++) { // o jato abre como um funil, até a beira do quadro
    const q = em(26 + i * 2.7, 3 + abre * 0.4 + sin(i * 2.3) * (0.6 + i * 0.3)); const r = min(2 + i * 0.5, LARGURA - 1 - q[0]); if (r > 0.6) t.parte(elipse(q[0], q[1], r, r * 0.86), i % 3 ? 'wiI' : 'AiI');
  } else if (brilho && abre > 1) for (let i = 0; i < 9; i++) { const q = em(27 + i * 3, 3 + abre * 0.4 + sin(i * 2.3) * (1 + i * 0.5)); t.parte(elipse(q[0], q[1], 3.4 - i * 0.2, 2.4 - i * 0.12), i % 3 ? 'wiI' : 'AiI'); }
  if (solta) for (let i = 0; i < 9; i++) { const a = PI + 0.25 + (i / 8) * (PI - 0.5); const k = 30 + solta * 34 + acaso(i) * 10; const q = [MEIO + cos(a) * k * 1.15, CHAO - 62 + sin(a) * k]; const w = [cos(a) * 4, sin(a) * 4]; t.parte(poligono([[q[0] - w[0], q[1] - w[1]], [q[0] - w[1] * 0.6, q[1] + w[0] * 0.6], [q[0] + w[0] * 1.4, q[1] + w[1] * 1.4], [q[0] + w[1] * 0.6, q[1] - w[0] * 0.6]], i % 2 ? 1 : 0), 'wTИ', { tinta: null }); }
  if (neve) for (let i = 0; i < 21; i++) {
    const a = PI + (i / 20) * PI; const k = 50 + acaso(i) * 40; const q = [min(LARGURA - 8, MEIO + 6 + cos(a) * k), CHAO - abs(sin(a)) * neve * acaso(i + 7) * 13 - neve * acaso(i + 9) * 6]; const e = (2.4 + acaso(i + 3) * 3.6) * min(1.15, 0.5 + neve * 0.55);
    t.parte(elipse(q[0] - e * 0.8, q[1] + e * 0.2, e * 0.8, e * 0.55), NEVE); t.parte(elipse(q[0] + e * 0.7, q[1] + e * 0.1, e, e * 0.7), NEVE); t.parte(elipse(q[0], q[1] - e * 0.3, e, e * 0.8), NEVE);
  }
  return t.m;
}

// ---------------------------------------------------------------- Poses

const FECHADA = [{ ergue: 0.95, abre: 0.2, cai: 0.56, l: 0.86 }, { ergue: 1.15, abre: 0.16, cai: 0.42, l: 0.8 }];
const MEIA = [{ ergue: 1.35, abre: 0.6, cai: 0.1, l: 0.9 }, { ergue: 1.7, abre: 0.55, cai: 0, l: 0.9 }];
const ALTA = [{ ergue: 1.42, abre: 0.95, cai: 0, l: 0.8 }, { ergue: 1.9, abre: 0.8, cai: -0.1, l: 0.78 }];
const BASE = { quadril: [-30, -48], ombro: [16, -52], cabeca: [56, -84], pes: [[24, 0], [40, 0], [-36, 0], [-18, 0]], rabo: [[-66, -34], [-80, -14]], asas: FECHADA };

/** Trote de felino: as patas em diagonal, o pescoço acompanhando com atraso. */
function passo(f) {
  const pe = (x, fase) => [x + sin(f + fase) * 9, -max(0, cos(f + fase)) * 7]; const cai = abs(sin(f)) * 1.8;
  return { ...BASE, quadril: [-30, -48 + cai], ombro: [16, -52 + cai * 0.7], cabeca: [56 + sin(f * 2) * 1, -84 + sin(f * 2 + 0.7) * 2.2], giro: 0.06 + sin(f * 2) * 0.03, pes: [pe(24, 0), pe(40, PI), pe(-36, PI), pe(-18, 0)], rabo: [[-66, -34 + sin(f) * 5], [-82, -16 + sin(f - 1) * 7]],
    asas: FECHADA.map((a) => ({ ...a, ergue: a.ergue + sin(f * 2) * 0.05 })) };
}
/** As patas correm no lugar e o corpo não sai do lugar: é a hora de bater. */
function patina(i) {
  const f = (i / 4) * TAU; const pe = (x, fase) => [x + sin(f + fase) * 17, -max(0, cos(f + fase)) * 4];
  return { ...BASE, quadril: [-30 + sin(f) * 2, -40 + (i % 2) * 2.4], ombro: [16 + cos(f) * 2, -43 - (i % 2) * 2], cabeca: [54, -66 + sin(f) * 5], giro: 0.42 + cos(f) * 0.14, boca: 0.4, pes: [pe(30, 0), pe(44, 2.4), pe(-44, 1.2), pe(-20, 3.8)], rabo: [[-64, -50 + sin(f) * 14], [-80, -34 - sin(f) * 16]],
    asas: [{ ergue: 1.2 + sin(f) * 0.28, abre: 0.7, cai: 0.1, l: 0.84 }, { ergue: 1.75 - sin(f) * 0.28, abre: 0.6, cai: 0, l: 0.84 }], riscos: 0.6 + (i % 2) * 0.4 };
}
const voo = (bate) => ({ quadril: [-32, -58], ombro: [16, -54], cabeca: [60, -52], giro: 0.02, boca: 0.5, furia: true, mole: true, pes: [[6, -36], [18, -38], [-52, -44], [-44, -46]], rabo: [[-62, -66], [-80, -62 - bate * 10]], asas: [{ ergue: 1.15 - bate * 0.6, abre: 1, cai: 0.06 + bate * 0.29, l: 0.98 }, { ergue: 1.85 - bate * 0.35, abre: 0.9, cai: 0.1, l: 0.86 }] });
const SOPRO = { ...BASE, quadril: [-32, -46], ombro: [14, -48], furia: true, boca: 1, brilho: 1, peito: 0.3, pes: [[28, 0], [42, 0], [-42, 0], [-22, 0]], rabo: [[-66, -26], [-82, -8]], asas: MEIA };

const POSES = {
  // Sopro: enche o peito com a cabeça para trás; depois a garganta despeja em três rumos (para cima, reto, para baixo)
  sopro_aviso_0: { ...SOPRO, ombro: [12, -54], cabeca: [40, -98], giro: -0.2, boca: 0.15, brilho: 0.4, peito: 0.6 },
  sopro_aviso_1: { ...SOPRO, ombro: [8, -56], cabeca: [28, -102], giro: -0.34, boca: 0.5, brilho: 0.8, peito: 1, asas: ALTA },
  sopro_0: { ...SOPRO, cabeca: [54, -88], giro: -0.5 },
  sopro_1: { ...SOPRO, cabeca: [57, -66], giro: 0.04 },
  sopro_2: { ...SOPRO, cabeca: [54, -46], giro: 0.5 },
  // Rasante: agacha, abre tudo e sobe; no ar, o corpo estica
  rasante_aviso_0: { ...BASE, quadril: [-30, -36], ombro: [14, -38], cabeca: [52, -58], giro: 0.12, furia: true, boca: 0.2, asas: MEIA, rabo: [[-66, -26], [-82, -10]] },
  rasante_aviso_1: { ...BASE, quadril: [-30, -33], ombro: [12, -36], cabeca: [48, -60], giro: -0.14, furia: true, boca: 0.8, asas: ALTA, rabo: [[-66, -20], [-82, -8]], neve: 0.4 },
  rasante_0: voo(0),
  rasante_1: voo(0.55),
  rasante_2: voo(1),
  rasante_3: voo(0.45),
  // Chuva: eriça as escamas e sacode o corpo como quem sai da água
  chuva_aviso_0: { ...BASE, quadril: [-30, -42], ombro: [14, -44], cabeca: [48, -60], giro: 0.3, furia: true, erica: 0.6, asas: FECHADA },
  chuva_aviso_1: { ...BASE, quadril: [-31, -38], ombro: [12, -40], cabeca: [42, -52], giro: 0.44, furia: true, erica: 1, asas: FECHADA, rabo: [[-64, -40], [-78, -46]] },
  chuva_0: { ...BASE, quadril: [-30, -48], ombro: [14, -58], cabeca: [44, -96], giro: -0.44, furia: true, boca: 1, erica: 1, asas: ALTA, rabo: [[-62, -56], [-80, -66]], solta: 0.2 },
  chuva_1: { ...BASE, quadril: [-29, -46], ombro: [18, -54], cabeca: [56, -88], giro: -0.12, furia: true, boca: 0.8, erica: 0.7, asas: MEIA, rabo: [[-64, -20], [-80, -4]], solta: 0.6 },
  chuva_2: { ...BASE, quadril: [-31, -47], ombro: [12, -55], cabeca: [40, -92], giro: -0.3, furia: true, boca: 0.6, erica: 0.4, asas: ALTA, rabo: [[-62, -50], [-80, -52]], solta: 1 },
  // Escorregado: de queixo no gelo, patas para os lados
  escorregado_0: { quadril: [-32, -24], ombro: [12, -20], cabeca: [50, -14], giro: 0.1, tonto: true, mole: true, boca: 0.5, pes: [[34, -4], [56, -8], [-66, -4], [-8, 0]], rabo: [[-60, -40], [-78, -26]], asas: [{ ergue: 0.5, abre: 0.7, cai: 0.35, l: 0.86 }, { ergue: 2.3, abre: 0.5, cai: 0.1, l: 0.8 }], neve: 0.5 },
  escorregado_1: { quadril: [-32, -23], ombro: [12, -19], cabeca: [50, -11], giro: 0.16, tonto: true, mole: true, boca: 0.3, pes: [[33, -2], [56, -5], [-66, -2], [-8, 0]], rabo: [[-60, -32], [-80, -14]], asas: [{ ergue: 0.42, abre: 0.7, cai: 0.3, l: 0.86 }, { ergue: 2.2, abre: 0.5, cai: 0.16, l: 0.8 }], neve: 0.25 },
  // Queda: não é uma explosão. Ele se deita em volta do ninho, fecha os olhos e vira neve.
  morte_0: { ...BASE, ombro: [12, -56], cabeca: [38, -96], giro: -0.5, boca: 0.9, asas: ALTA },
  morte_1: { ...BASE, quadril: [-30, -30], ombro: [14, -30], cabeca: [52, -44], giro: 0.3, boca: 0.2, dorme: true, pes: [[36, 0], [50, 0], [-44, 0], [-20, 0]], rabo: [[-64, -18], [-80, -8]], asas: MEIA, neve: 0.4 },
  morte_2: { ...BASE, quadril: [-30, -21], ombro: [14, -20], cabeca: [54, -10], giro: 0.06, dorme: true, mole: true, pes: [[40, 0], [54, 0], [-44, 0], [-20, 0]], rabo: [[-66, -8], [-76, -6]], asas: [{ ergue: 0.6, abre: 0.3, cai: 0.42, l: 0.86 }, { ergue: 0.9, abre: 0.2, cai: 0.4, l: 0.86 }], neve: 0.9 },
  morte_3: { ...BASE, quadril: [-30, -20], ombro: [14, -19], cabeca: [54, -9], giro: 0.06, dorme: true, mole: true, pes: [[40, 0], [54, 0], [-44, 0], [-20, 0]], rabo: [[-66, -8], [-76, -6]], asas: [{ ergue: 0.55, abre: 0.25, cai: 0.42, l: 0.84 }, { ergue: 0.8, abre: 0.2, cai: 0.4, l: 0.84 }], neve: 1.5, some: 0.4 },
  morte_4: { ...BASE, quadril: [-30, -20], ombro: [14, -19], cabeca: [54, -9], giro: 0.06, dorme: true, mole: true, pes: [[40, 0], [54, 0], [-44, 0], [-20, 0]], rabo: [[-66, -8], [-76, -6]], asas: [{ ergue: 0.55, abre: 0.25, cai: 0.42, l: 0.84 }, { ergue: 0.8, abre: 0.2, cai: 0.4, l: 0.84 }], neve: 1.1, some: 0.8 },
};
for (let i = 0; i < 8; i++) POSES[`anda_${i}`] = passo((i / 8) * TAU);
for (let i = 0; i < 4; i++) POSES[`patina_${i}`] = patina(i);

export function quadrosDoDragao() {
  const d = {};
  // No ar ele não encosta na própria sombra: quem mostra o voo é "sombra_dragao"
  for (const [nome, p] of Object.entries(POSES)) d[`dragao_${nome}`] = /^rasante_\d/.test(nome) ? dragao(p) : sombrearChao(dragao(p), [MEIO - 2, CHAO, 56, 5.4]);
  return d;
}

/** Escama cravada na neve: 0 firme; 1 tremendo, com a ponta acesa, antes de voltar para o dono. */
function escama(q) {
  const t = new Tela(16, 26); const x = 8 + (q ? 1 : 0);
  t.parte(poligono([[x, 2], [x + 5, 10], [x + 3.6, 19], [x, 23], [x - 3.6, 19], [x - 5, 10]], (px, py) => (px < x - 1 ? 1 : px < x + 1.6 ? 0 : -1)), 'wTИ', { tinta: 'K' });
  t.parte(capsula([x, 5], [x, 18], 0.7), q ? 'AAA' : 'ИИИ'); t.parte(poligono([[x, 2], [x + 2.6, 6.4], [x - 2.6, 6.4]], 1), q ? 'AAa' : 'ШШЩ');
  t.contornar();
  t.parte((px, py) => (py > 20.6 + abs(sin(px * 0.8)) * 1.4 && py < 24.6 && abs(px - 8) < 7 ? (px < 8 ? 1 : 0) : null), NEVE);
  if (q) for (const [a, b] of [[1, 8], [14, 6], [2, 15], [14, 14]]) { t.ponto(a, b, 'w'); t.ponto(a, b + 1, 'A'); }
  return t.m;
}

/** Fica na folha principal, porque a cena cria essas imagens em qualquer andar. */
export function pecasDoDragao() { return { escama_0: escama(0), escama_1: escama(1) }; }
