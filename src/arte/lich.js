// Lich, chefe da Cripta: o zelador que conta ossos num ábaco de vértebras.
import { Tela, capsula, contornado, elipse, poligono, sombrear, TAU } from './boneco.js';

const { sin, cos, abs, floor, max, min, hypot, PI } = Math;
const MANTO = 'ИЙЦ'; const DENTRO = 'ЦЦX'; const OSSO = 'БДЖ'; const LONGE = 'ДЖλ'; const PAPEL = 'wtT'; const CORDA = 'ικλ';
const LARGURA = 168; const ALTURA = 146; const CHAO = 138; const MEIO = 76;
const mistura = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [mistura(a[0], b[0], k), mistura(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;

/** Contorno só da primeira linha pintada para baixo: a tela tem muito vazio em cima. */
function pronto({ m }) {
  const de = max(0, m.findIndex((l) => l.some((c) => c !== '.')) - 1);
  return [...m.slice(0, de), ...contornado(m.slice(de))];
}
const comSombra = (m, de = CHAO - 8) => [...m.slice(0, de), ...sombrear(m.slice(de), MEIO - 2, CHAO - de, 26, 5)];

/** Etiqueta de papel presa por um barbante: k balança. */
function etiqueta(t, x, y, k = 0, fio = 3) {
  const b = [x + k * fio * 0.4, y + fio];
  t.parte(capsula([x, y], b, 0.6), 'κκκ');
  const e = (u, v) => [b[0] + u + k * v * 0.35, b[1] + v];
  t.parte(poligono([e(-2, 0.4), e(0, -1), e(2, 0.4), e(2.4, 7), e(-1.8, 7)], (px) => (px < b[0] + k * 2 ? 1 : 0)), PAPEL, { tinta: 'K' });
  for (const v of [2.4, 4.6]) { const p = e(-0.6, v); t.ponto(p[0], p[1], 'χ'); t.ponto(p[0] + 1, p[1], 'χ'); }
}

/** Ábaco: colunas de vértebras dos lados, costelas em cima e embaixo, varetas de ferro e contas que correm sozinhas. */
function abaco(t, [cx, cy], giro, f, aceso, contas = 3) {
  const em = (u, v) => [cx + u * cos(giro) - v * sin(giro), cy + v * cos(giro) + u * sin(giro)];
  const L = 16.5; const A = 12.5; const VARETAS = [-7, 0, 7];
  t.parte(poligono([em(-L, -A), em(L, -A), em(L, A), em(-L, A)], 0), 'ЦЦЦ');
  for (const v of VARETAS) t.parte(capsula(em(-L, v), em(L, v), 0.6), aceso ? 'DDD' : 'χχχ');
  for (const s of [-1, 1]) t.parte(capsula(em(-L - 1, s * A), em(L + 1, s * A), 1.9), LONGE, { tinta: 'K' });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const v = (i - 2) * 6.2; const o = em(s * L, v);
    t.parte(capsula(em(s * (L + 1), v), em(s * (L + 5), v - 1.6), 1.6, 0.8), LONGE, { tinta: 'K' });
    t.parte(elipse(o[0], o[1], 3, 2.7, giro), LONGE, { tinta: 'K' });
  }
  VARETAS.forEach((v, r) => {
    const passou = 1.5 + 1.9 * sin(f + r * 2.1); // quantas contas já foram para a esquerda
    for (let i = 0; i < contas; i++) {
      const o = em(mistura(10.6 - (2 - i) * 5.4, -10.6 + i * 5.4, max(0, min(1, passou - i))), v);
      t.parte(elipse(o[0], o[1], 2.4, 3, giro), aceso ? 'wOc' : 'wБД', { tinta: aceso ? 'D' : 'K', cortes: [0.3, -0.5] });
    }
  });
  if (aceso) for (let i = 0; i < 5; i++) { const q = f + i * 1.26; const o = em(cos(q) * (L + 9), sin(q) * (A + 7)); t.ponto(o[0], o[1], 'O'); t.ponto(o[0], o[1] + 1, 'c'); }
}

/** Mão de ossos: dedos compridos e curvos em volta de "ang" (0 aponta para a direita e cresce para baixo). */
function mao(t, o, ang, abre, comprimento = 9) {
  const lado = cos(ang) < -0.2 ? -1 : 1;
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const a = ang + i * abre; const l = comprimento * (abs(i) > 1 ? 0.46 : 0.56);
    const j = [o[0] + cos(a) * l, o[1] + sin(a) * l]; const c = a + (0.5 - abs(i) * 0.12) * lado;
    t.parte(capsula(o, j, 1.1, 0.8), 'БББ'); t.parte(capsula(j, [j[0] + cos(c) * l, j[1] + sin(c) * l], 0.8, 0.4), 'ДДД'); t.ponto(j[0], j[1], 'w');
  }
  t.parte(elipse(o[0], o[1], 2.7, 2.4), OSSO, { tinta: 'K' });
}

/**
 * f: fase; sobe: altura do voo; tomba: inclina o tronco (+ para a frente); estica: 1 fica de pé, -1 se dobra;
 * mao: mão do ábaco e giro dele; outra: mão livre [x, y, ângulo, abertura]; boca: queixo aberto; aceso: contas e olhos;
 * cauda: a barra do manto é soprada para trás; sopro: almas saindo da boca. Pontos relativos ao centro, no chão.
 */
function lich({ f = 0, sobe = 0, tomba = 0, estica = 0, abc = [36, -70], giro = 0.1, outra = [27, -38, 0.6, 0.3], boca = 0, aceso = false, cauda = 0, sopro = 0, cabeca = [0, 0], cotovelos = [0, 0], meio = 0, agacha = 0, contas = 3, frente = false } = {}) {
  const t = new Tela(LARGURA, ALTURA);
  const quadril = [MEIO - 2, CHAO - 30 - sobe + agacha];
  const altoDoTronco = 31 + estica * 6;
  const no = (x, y) => [quadril[0] + x - y * tomba, quadril[1] + y];
  const ombros = no(-5 + estica * 3, -altoDoTronco);
  const c = [ombros[0] + 14 - estica * 4 + tomba * 8 + cabeca[0], ombros[1] - 8 - estica * 4 + tomba * 10 + cabeca[1]];
  const mA = [MEIO + abc[0], CHAO + abc[1] - sobe]; const mO = [MEIO + outra[0], CHAO + outra[1] - sobe];

  /** Manga larga que pende do punho, antebraço de osso e o fim em "m". */
  const braco = (o, m, dobra, longe) => {
    const rampa = longe ? 'ЙЦЦ' : MANTO; const osso = longe ? LONGE : OSSO;
    const d = hypot(m[0] - o[0], m[1] - o[1]) || 1; const n = [-(m[1] - o[1]) / d, (m[0] - o[0]) / d];
    const j = [mistura(o[0], m[0], 0.46) + n[0] * dobra, mistura(o[1], m[1], 0.46) + n[1] * dobra];
    const p = entre(j, m, 0.42);
    t.parte(capsula(entre(j, m, 0.3), m, 2, 1.7), osso, { tinta: 'K' });
    // Boca da manga: a parte de baixo cai com o peso do pano
    const vai = [(m[0] - j[0]), (m[1] - j[1])]; const l = hypot(...vai) || 1; const e = [vai[0] / l, vai[1] / l];
    const b = sin(f + (longe ? 1 : 0)) * 1.4 - cauda * 3;
    const pano = [[p[0] - e[1] * 5 * (e[0] < 0 ? -1 : 1), p[1] - abs(e[0]) * 5], [p[0] + e[0] * 3, p[1] + e[1] * 3 + 3], [p[0] + b + 1, p[1] + 13], [p[0] + b - 2, p[1] + 10], [p[0] + b - 4, p[1] + 15], [p[0] + b - 7, p[1] + 9], [j[0] - 3, j[1] + 5], [j[0], j[1] - 5]];
    t.parte(poligono(pano, (x, y) => (sin((x - p[0]) * 0.9 + (y - p[1]) * 0.12) > 0.45 ? 0 : -1)), longe ? 'ЦЦX' : 'ЙЙЦ', { tinta: 'K' });
    t.parte(capsula(o, j, 7.4, 6), rampa, { tinta: longe ? 'K' : 'Ц', cortes: [0.34, -0.45] });
    t.parte(capsula(j, p, 6, 5.4), rampa, { cortes: [0.34, -0.45] });
    t.parte(elipse(p[0] + e[0] * 3.4, p[1] + e[1] * 3.4, 2.4, 4.8, Math.atan2(e[1], e[0])), 'ЦXX', { tinta: 'Ц' });
    t.parte(capsula(entre(j, m, 0.6), m, 1.9, 1.6), osso, { tinta: 'K' });
  };
  const doAbaco = () => {
    const cima = [mA[0] + sin(giro) * 15 + cos(giro) * meio, mA[1] - cos(giro) * 15 + sin(giro) * meio];
    abaco(t, cima, giro, f, aceso, contas);
    mao(t, mA, giro - PI / 2, 0.6, 6);
  };
  braco([ombros[0] + 13, ombros[1] + 8], mA, cotovelos[0] - 5, true);
  if (!frente) doAbaco();

  // Manto: sino estreito em cima, com pregas que abrem até a barra rasgada
  const barra = CHAO - 5 - sobe;
  const topo = ombros[1] - 2;
  const caixa = [MEIO - 44 - cauda * 36, topo, MEIO + 40, CHAO];
  let linha = -1; let k; let eixo; let larga; // o que só depende da altura é calculado uma vez por linha
  t.parte(Object.assign((x, y) => {
    if (y !== linha) {
      linha = y; k = (y - topo) / (barra - topo);
      eixo = mistura(ombros[0] + 1, quadril[0] - 1, min(1, k * 1.6)) + max(0, k - 0.45) * (-9 - cauda * 30) + sin(f - k * 3.2) * 2.6 * k * k;
      larga = k < 0.2 ? 9 + sin((max(0, k) / 0.2) * PI * 0.5) * 7 : 16 - sin(min(1, (k - 0.2) / 0.36) * PI) * 1.6 + max(0, k - 0.45) ** 1.3 * 21;
    }
    if (k < 0 || k > 1.12) return null;
    const u = (x - eixo) / larga; if (abs(u) > 1) return null;
    // Rasgos: dentes de tamanhos diferentes que sobem pela prega
    const dente = floor((u + 1) * 4.5); const q = (u + 1) * 4.5 - dente;
    if (k > 0.8 + acaso(dente + 3) * 0.16 + (1 - abs(q - 0.5) * 2) ** 0.7 * 0.17) return null;
    if (k > 0.72 && hypot((x - eixo + 9) / 2.2, (y - barra + 11) / 3.2) < 1) return null;
    const prega = sin(u * 9.5 + sin(f + 1) * 0.3 + 0.8) * min(0.5, max(0, k - 0.12) * 0.9);
    return -u * 0.72 + 0.02 + prega - (k > 0.86 ? 0.2 : 0);
  }, { caixa }), MANTO, { tinta: 'K', cortes: [0.42, -0.36] });

  // Corda na cintura com o molho de chaves do zelador
  const cinto = [quadril[0] - 1, quadril[1] - 5];
  t.parte(capsula([cinto[0] - 13.4, cinto[1] + 1], [cinto[0], cinto[1] + 3.4], 1.3), CORDA, { tinta: 'K' });
  t.parte(capsula([cinto[0], cinto[1] + 3.4], [cinto[0] + 12.6, cinto[1] + 1], 1.3), CORDA, { tinta: 'K' });
  const bal = sin(f - 0.8) * 1.4 - cauda * 4;
  t.parte(capsula([cinto[0] + 5, cinto[1] + 3], [cinto[0] + 5 + bal * 0.5, cinto[1] + 9], 0.9), CORDA, { tinta: 'K' });
  const argola = [cinto[0] + 5 + bal * 0.7, cinto[1] + 12];
  t.parte(Object.assign((x, y) => { const d = hypot(x - argola[0], y - argola[1]); return d < 3.6 && d > 1.9 ? (x + y < argola[0] + argola[1] ? 1 : 0) : null; }, { caixa: [argola[0] - 4, argola[1] - 4, argola[0] + 4, argola[1] + 4] }), 'φχψ', { tinta: 'K' });
  for (const [d, l] of [[-2.4, 6], [0.4, 8], [3, 5]]) { const o = [cinto[0] + 5 + bal * 0.8 + d, cinto[1] + 14.5]; t.parte(capsula(o, [o[0] + bal * 0.4, o[1] + l], 0.7), 'φχχ', { tinta: 'K' }); t.ponto(o[0] + bal * 0.4 + 1, o[1] + l, 'χ'); }
  // Etiquetas na barra
  for (const [x, y, k] of [[-22, -12, 0], [-6, -9, 1.4], [10, -11, 2.6]]) etiqueta(t, MEIO + x - cauda * 13, CHAO + y - sobe - 4, sin(f + k) * 0.35 - cauda * 0.8, 2);

  // Capuz: calombo das costas, ponta caída e a boca escura
  const cap = (x, y) => [c[0] + x, c[1] + y];
  t.parte(elipse(ombros[0] - 1, ombros[1] + 4, 15, 11, -0.35 + tomba), MANTO, { cortes: [0.36, -0.4] });
  const ponta = cap(-22 + sin(f) * 1 - cauda * 4, 1 + cos(f) * 1.4 - cauda * 5);
  t.parte(capsula(cap(-8, -7), cap(-17, -5), 6, 3.6), MANTO, { tinta: 'K' }); t.parte(capsula(cap(-17, -5), ponta, 3.6, 0.9), MANTO, { tinta: 'K' });
  t.parte(poligono([cap(-13, 4), cap(-11, -9), cap(-4, -14.6), cap(5, -14.4), cap(11.6, -9), cap(14, -1), cap(12, 9), cap(5, 17), cap(-6, 17)], (x, y) => (c[0] - x) * 0.055 + (c[1] - 2 - y) * 0.055), MANTO, { tinta: 'K', cortes: [0.34, -0.5] });
  t.parte(poligono([cap(-4, 1), cap(-1.4, -8), cap(5, -10.6), cap(10.6, -6.6), cap(12.4, 0), cap(10.6, 9), cap(4, 15), cap(-3, 12)], 0), 'XXX', { tinta: 'Ц' });
  for (const [u, v] of [[-7, -3], [-6, 2], [-4.6, 7]]) t.parte(capsula(cap(u - 2, v), cap(u, v + 1.6), 0.6), 'ЦЦЦ'); // costura

  // Rosto comprido de osso
  const q = boca * 5.5;
  t.parte(poligono([cap(1, 8 + q * 0.7), cap(12, 7 + q), cap(11.6, 14 + q), cap(9, 19 + q), cap(5.4, 18.4 + q), cap(1.6, 12 + q * 0.8)], (x) => (x < c[0] + 7 ? 0.5 : -0.1)), 'ДДЖ', { tinta: 'K', cortes: [0.4, -0.5] });
  if (boca > 0.2) t.parte(poligono([cap(3, 8), cap(11.6, 8), cap(11, 10 + q), cap(4, 10 + q)], 0), aceso ? 'DDD' : 'XXX');
  t.parte(elipse(c[0] + 5.6, c[1] - 1.4, 7.7, 8), OSSO, { tinta: 'K', cortes: [0.1, -0.7] });
  t.parte(poligono([cap(0, 1), cap(13, 1), cap(12.4, 9.6), cap(3, 9.6)], (x) => (x < c[0] + 5 ? 0 : x > c[0] + 10.6 ? 0 : 1)), OSSO);
  for (const [dx, r] of [[3.4, 2.7], [9.8, 2.3]]) {
    t.parte(elipse(c[0] + dx, c[1] - 0.4, r, 3), 'XXX');
    t.parte(elipse(c[0] + dx, c[1] + 0.4, aceso ? 1.7 : 1.5, aceso ? 2.3 : 1.4), 'wOc', { cortes: [0.5, -0.4] });
    if (aceso) for (const i of [0, 1]) t.ponto(c[0] + dx - i, c[1] - 3 - i - (sin(f * 2) > 0 ? 1 : 0), 'c'); // a luz vaza por cima
  }
  t.ponto(c[0] + 7, c[1] + 4, 'K'); t.ponto(c[0] + 7, c[1] + 5, 'K'); t.ponto(c[0] + 8, c[1] + 5, 'K');
  for (const d of [4, 6, 8, 10]) { t.ponto(c[0] + d, c[1] + 8, 'Ж'); t.ponto(c[0] + d, c[1] + 9, 'K'); t.ponto(c[0] + d, c[1] + 12 + q, 'Ж'); }
  for (const [x, y] of [[2, -7], [3, -6], [3, -5]]) t.ponto(c[0] + x, c[1] + y, 'Ж'); // rachadura
  // Almas: sopradas pela boca (1) ou juntas na mão (-1)
  if (sopro > 0) for (const [i, r] of [[0, 4], [1, 3.2], [2, 2.4]]) {
    const o = cap(19 + i * 9, 13 + sin(f + i * 2) * 5);
    t.parte(capsula(o, [o[0] - 9, o[1] - sin(f + i * 2) * 3], r, 0.6), 'wOc', { tinta: 'D' }); t.ponto(o[0], o[1], 'D'); t.ponto(o[0] + 2, o[1], 'D');
  }

  if (frente) doAbaco();
  braco([ombros[0] - 4, ombros[1] + 8], mO, cotovelos[1] + 5, false);
  mao(t, mO, outra[2], outra[3], 10);
  if (sopro < 0) {
    const o = [mO[0] + 9, mO[1] - 5]; t.parte(elipse(o[0], o[1], 4.6 + sin(f) * 0.5, 4.6 + sin(f) * 0.5), 'wOc', { tinta: 'D' });
    for (let i = 0; i < 6; i++) { const a = f + i * 1.05; const d = 8 + (i % 3) * 2.4; t.ponto(o[0] + cos(a) * d, o[1] + sin(a) * d * 0.8, i % 2 ? 'O' : 'c'); }
  }
  if (sin(outra[2]) > 0.8) return etiqueta(t, mO[0] - 4, mO[1] - 5, sin(f) * 0.3, 1), pronto(t);
  const dedo = outra[2] + outra[3] * 1.5 * (cos(outra[2]) < -0.2 ? -1 : 1);
  etiqueta(t, mO[0] + cos(dedo) * 6, mO[1] + sin(dedo) * 6, sin(f) * 0.4 - cauda, 3); etiqueta(t, mO[0] - cos(outra[2]) * 6, mO[1] + 1, sin(f + 2) * 0.3 - cauda, 2);
  return pronto(t);
}

const ciclo = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU));

const POSES = {
  anda: ciclo(8, (f) => ({ f, sobe: 2 + sin(f) * 1.6, tomba: 0.06, abc: [41, -68 + cos(f)], giro: 0.12 + sin(f) * 0.05, outra: [25, -40 + sin(f + 1) * 1.6, 0.35, 0.34] })),
  // Formação: fica de pé com o ábaco sobre a cabeça e depois aponta para onde os mortos devem ir
  formacao_aviso: ciclo(2, (f) => ({ f, sobe: 4 + sin(f), tomba: -0.05, estica: 1, abc: [21, -97], giro: 0.03 - cos(f) * 0.03, meio: -13, outra: [-15, -96, -PI / 2, 0.5], aceso: true, frente: true, cotovelos: [-8, -12] })),
  formacao: ciclo(3, (f) => ({ f, sobe: 2, tomba: 0.3, abc: [2, -98 + sin(f)], giro: -0.12, outra: [51, -46 + cos(f), 0.02, 0.13], aceso: true, boca: 0.5, cauda: 0.45, cotovelos: [-3, 0] })),
  // Linhas: encolhe com o ábaco no colo e abre os braços de ponta a ponta
  linhas_aviso: ciclo(2, (f) => ({ f, sobe: 1 + sin(f), estica: -0.7, tomba: 0.02, abc: [22, -16], giro: -0.12 + cos(f) * 0.05, meio: -8, outra: [14, -41 + sin(f), 0.9, 0.36], aceso: true, frente: true, cotovelos: [4, 12] })),
  linhas: ciclo(3, (f) => ({ f, sobe: 5 + sin(f), estica: 0.9, tomba: -0.04, abc: [43, -64], giro: PI / 2, outra: [-42, -66 + sin(f), PI, 0.3], aceso: true, boca: 0.4, cotovelos: [2, -8] })),
  // Almas: puxa o ar para trás e sopra
  almas_aviso: ciclo(2, (f) => ({ f, sobe: 2 + sin(f), tomba: -0.42, cabeca: [-1, 2], abc: [-37, -38], giro: -0.35, outra: [27, -48 + sin(f), 0.2, 0.34], aceso: true, boca: 0.35, sopro: -1, cotovelos: [8, 2] })),
  almas: ciclo(3, (f) => ({ f, sobe: 3 + sin(f), tomba: 0.36, cabeca: [4, 0], abc: [30, -16], giro: 0.8, outra: [-38, -46 + sin(f), 2.7, 0.34], aceso: true, boca: 1, cauda: 0.5, sopro: 1, cotovelos: [0, -6] })),
  // Covas: ergue a mão aberta e crava os dedos no chão
  covas_aviso: ciclo(2, (f) => ({ f, sobe: 2, estica: 0.3, tomba: -0.1, abc: [37, -36], giro: 0.35, outra: [-13, -104 + sin(f) * 1.5, -1.45, 0.44], aceso: true, boca: 0.3, cotovelos: [0, -13] })),
  covas: ciclo(3, (f) => ({ f, sobe: 0, agacha: 9, estica: -1, tomba: 0.62, abc: [-22, -70 + sin(f)], giro: -0.45, outra: [47, -9, 1.3, 0.5], aceso: true, boca: 0.4 + sin(f) * 0.2, cauda: 0.15, cotovelos: [0, -6] })),
};

/** O manto esvazia, a caveira cai por cima e as contas rolam. k: de 0 a 1. */
function morte(k) {
  const t = new Tela(LARGURA, ALTURA);
  if (k < 0.45) {
    // Ainda de pé, mas afundando: some uma linha a cada tantas, de baixo para cima
    const m = lich({ f: 0.6, estica: 0.5 - k * 3, tomba: -0.2 - k * 0.5, abc: [34, -58 + k * 40], giro: 0.4 + k * 2, outra: [-28, -70 + k * 70, -2.2, 0.4], boca: 1, cotovelos: [0, -6], contas: k < 0.2 ? 2 : 0 });
    const corta = k * 0.8;
    for (let y = 0, d = CHAO; d >= 0; y++) { const de = Math.round(CHAO - y / (1 - corta)); if (de < 0) break; t.m[d--] = m[de]; }
  } else {
    const h = mistura(30, 9, (k - 0.45) / 0.55); const l = mistura(27, 37, k); const x0 = MEIO - 4;
    const alto = (x) => { const u = (x - x0) / l; return abs(u) > 1 ? -1 : h * (1 - u * u) ** 0.8 * (0.86 + 0.16 * sin(u * 8 + 1)) + 1.5; };
    t.parte(Object.assign((x, y) => {
      const a = alto(x); const v = CHAO + 1 - y; if (a < 0 || v > a || v < sin(x * 1.1) * 1.4) return null;
      return (x0 - x) / l * 0.5 + sin((x - x0) * 0.34 + v * 0.16) * 0.6 + (v / a - 0.5) * 0.7;
    }, { caixa: [x0 - l, CHAO - h - 6, x0 + l, CHAO + 2] }), MANTO, { tinta: 'K', cortes: [0.4, -0.35] });
    for (const [dx, v] of [[-19, 0.5], [16, 0.2], [27, 0]]) etiqueta(t, x0 + dx, CHAO - 7 - h * 0.4 * v, 0.9 * Math.sign(dx), 1);
    // Capuz murcho e a caveira
    const c = [x0 + 7 + k * 4, CHAO - h * 0.92 - 5]; const g = (k - 0.4) * 0.9;
    t.parte(elipse(c[0] - 4, c[1] + 2, 12, 8, 0.3), MANTO, { tinta: 'K' });
    const e = (u, v) => [c[0] + u * cos(g) - v * sin(g), c[1] + v * cos(g) + u * sin(g)];
    t.parte(poligono([e(0, 4), e(8, 4), e(7.6, 13), e(3, 13.6)], 0), 'ДДЖ', { tinta: 'K' });
    t.parte(elipse(...e(2.6, 0), 8, 7.4, g), OSSO, { tinta: 'K', cortes: [0.1, -0.7] });
    for (const u of [0.4, 6.6]) { const o = e(u, 1); t.parte(elipse(o[0], o[1], 2.3, 2.6), 'XXX'); if (k < 0.75) t.ponto(o[0], o[1], 'c'); }
    for (const u of [2, 4, 6]) { const o = e(u, 7.6); t.ponto(o[0], o[1], 'K'); }
    // Restos do ábaco: as duas colunas de vértebras, cada uma para um lado
    for (const [u, a] of [[-40, 0.2], [34, -0.5 + k * 0.4]]) for (let n = -2; n < 3; n++) {
      const o = [x0 + u + k * Math.sign(u) * 9 + n * 5.6 * cos(a), CHAO - 4 + n * 5.6 * sin(a)];
      t.parte(capsula(o, [o[0] + 1, o[1] - 5], 1.5, 0.7), LONGE, { tinta: 'K' }); t.parte(elipse(o[0], o[1], 2.9, 2.6), LONGE, { tinta: 'K' });
    }
  }
  if (k > 0.8) t.desfazer((k - 0.8) * 1.3, 5);
  // Contas: saltam do ábaco, quicam e rolam para longe
  for (let i = 0; i < 13; i++) {
    const q = max(0, k * 1.1 - 0.1 - acaso(i + 31) * 0.08); if (!q) continue;
    const x = MEIO + 38 + ((i + 0.5) / 13 * 158 - 112) * q * (1.25 - q * 0.25); const queda = 58 * (1 + acaso(i + 5) * 0.5) * (1 - q) ** 1.3;
    const y = CHAO - 1 - acaso(i + 9) * 3 - abs(cos(q * PI * (1.4 + acaso(i + 17)))) * queda;
    if (x > 3 && x < LARGURA - 4) t.parte(elipse(x, y, 2.4, 2.6), 'wБД', { tinta: 'K' });
  }
  return pronto(t);
}

export function quadrosDoLich() {
  const d = {};
  for (const [nome, lista] of Object.entries(POSES)) lista.forEach((p, i) => { d[`lich_${nome}_${i}`] = comSombra(lich(p)); });
  [0.1, 0.32, 0.55, 0.78, 1].forEach((k, i) => { d[`lich_morte_${i}`] = morte(k); });
  return d;
}
