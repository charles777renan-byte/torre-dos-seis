// Verme das Minas, "a Fome de Pedra", e o que ele deixa no chão. O corpo é uma curva de pontos com anéis de rocha montados em cima.
// Para animar, mude os pontos em POSES: nada aqui depende do quadro anterior.
//
// QUADROS (todos de 240 x 156, olhando para a direita, com o buraco bem no meio: virar o desenho não o tira do lugar)
//   verme_anda_0..7            balança erguido, de bico fechado (ciclo)
//   verme_mergulho2_aviso_0..4 curva-se e entra no chão. Toca UMA vez e para no 4, em que só sobra o buraco
//   verme_mergulho2_0..4       salta do buraco de boca aberta e volta a ficar erguido. Toca UMA vez
//   verme_boca_aviso_0..2      abre as pétalas. Toca UMA vez
//   verme_boca_0..3            escancarada, sugando (ciclo)
//   verme_cuspe_aviso_0..2     recua e enche a garganta. Toca UMA vez
//   verme_cuspe_0..2           cospe para a frente. Toca UMA vez
//   verme_anel_aviso_0..2      ergue-se e tomba de lado. Toca UMA vez
//   verme_anel_0..2            deitado no chão, o corpo segue rente a ele. Toca UMA vez e para no 2
//   verme_engasgado_0..3       a brecha: tombado, com fumaça e brasa por dentro (ciclo)
//   verme_morte_0..4           queda
// PEÇAS SOLTAS (soltas, para girar e enfileirar; o meio do quadro é o meio da peça)
//   verme_gomo_0..2 (44 x 44)  pedaço do corpo deitado, visto de cima, ao longo do x. Passo entre peças: 20 px
//   verme_gomo_sombra (44 x 44) a sombra dele: mesma posição, 5 px abaixo, sem girar
//   verme_rabo (64 x 44), verme_cabeca (72 x 44) as pontas do anel, apontadas para a direita. A cabeça que aponta para a esquerda pede setFlipY
//   verme_buraco_0..2 (96 x 52) 0 o chão estufa e racha (marca do salto), 1 aberto, 2 desmoronado (sumindo)
//   verme_racha_0..3 (40 x 28) a rachadura que corre, ao longo do x, com 32 px de passo: 0 na ponta, com pedras no ar; 3 a mais velha
//   verme_pedra_0..3 (30 x 30) a pedra cuspida, girando
// PONTOS, contados do meio do quadro: buraco (0, 52). Com sobe: 28, o buraco cai 21 px abaixo do ponto de colisão.
//   vermeEm(quadro) → { x, y, a } da boca, sem espelhar ("a" é para onde ela aponta), ou null se ela está embaixo da terra. Sempre o mesmo objeto.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, sqrt, PI } = Math;
const ROCHA = 'զէըթ'; const COBRE = '8790'; const CRISTAL = 'Aad'; const OSSO = 'БДЖ'; const CHAO_DE_PEDRA = 'βγδ'; const OURO = 'YyC';
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
const preso = (v, a, b) => max(a, min(b, v));
export const MEDIDAS_DO_VERME = { largura: 240, altura: 156, buraco: [0, 52], passoDoGomo: 20, passoDaRacha: 32 };
const LUZ3 = [-0.62, -0.68, 0.4]; // a mesma luz do jogo, com um pouco de frente

// ---------------------------------------------------------------- Corpo

/** Curva em trechos de quatro pontos, cortada em anéis de mesmo passo: [x, y, ângulo]. */
function espinha(q, passo) {
  const p = []; const N = 160; let s = 0; let falta = 0; let antes = q[0];
  for (let j = 0; j + 3 < q.length; j += 3) for (let i = j ? 1 : 0; i <= N; i++) {
    const [a, b, c, d] = q.slice(j, j + 4); const t = i / N; const m = 1 - t; const w = [m ** 3, 3 * m * m * t, 3 * m * t * t, t ** 3]; const g = [m * m, 2 * m * t, t * t];
    const v = [0, 1].map((k) => w[0] * a[k] + w[1] * b[k] + w[2] * c[k] + w[3] * d[k]); const [vx, vy] = [0, 1].map((k) => g[0] * (b[k] - a[k]) + g[1] * (c[k] - b[k]) + g[2] * (d[k] - c[k]));
    s += hypot(v[0] - antes[0], v[1] - antes[1]); antes = v;
    if (s >= falta) { p.push([v[0], v[1], atan2(vy, vx)]); falta += passo; }
  }
  return p;
}

/** Cristal: prisma de ponta torta, com três faces. */
function cristal(t, o, ang, l, r) {
  const d = [cos(ang), sin(ang)]; const n = [-d[1], d[0]]; const em = (u, v) => [o[0] + d[0] * u + n[0] * v, o[1] + d[1] * u + n[1] * v];
  const lado = n[0] * -0.5 + n[1] * -0.87 > 0 ? 1 : -1; // que lado olha para a luz
  t.parte(poligono([em(-3, -r * 0.8), em(l * 0.55, -r), em(l, r * 0.25), em(l * 0.66, r), em(-3, r * 0.8)], (x, y) => { const v = ((x - o[0]) * n[0] + (y - o[1]) * n[1]) * lado / r; return v > 0.3 ? 1 : v > -0.35 ? 0 : -1; }), CRISTAL, { tinta: 'K' });
}
/** Tufo de cristais: a rocha rachou e eles saem de dentro. */
function tufo(t, o, ang, l) {
  const d = [cos(ang), sin(ang)]; const n = [-d[1], d[0]]; const c = [o[0] - d[0] * 2, o[1] - d[1] * 2]; const r = l * 0.34;
  t.parte(poligono([0, 1, 2, 3, 4, 5].map((k) => [c[0] + cos(k * 1.05 + ang) * r * (k % 2 ? 1.15 : 0.9), c[1] + sin(k * 1.05 + ang) * r * (k % 2 ? 1.15 : 0.9)]), (x, y) => ((x - c[0]) * 0.5 + (y - c[1]) * 0.87 < 0 ? 0 : -1)), 'էըթ', { tinta: 'K' });
  const pe = (k) => [o[0] + n[0] * l * k, o[1] + n[1] * l * k]; cristal(t, pe(-0.17), ang - 0.6, l * 0.72, l * 0.16); cristal(t, pe(0.17), ang + 0.55, l * 0.62, l * 0.16); cristal(t, o, ang, l * 1.12, l * 0.2);
}

/** Um anel da couraça. A saia de trás cobre o anel anterior e acaba em bicos; v = -1 nas costas, 1 no papo. */
function anel(t, [x, y, a], R, L, i, calor = 0) {
  const e = [cos(a), sin(a)]; const n = [-e[1], e[0]]; const barriga = R * 0.3;
  const gomos = [-1.2, -0.5 + (i % 2) * 0.24, 0.36, 1.2];
  const forma = (px, py) => {
    const dx = px - x; const dy = py - y; const u = dx * e[0] + dy * e[1]; const v = dx * n[0] + dy * n[1];
    const saia = 1 - preso((u + barriga * 0.3) / L, -0.5, 1.1); const r = R * (0.92 + 0.12 * saia + (v < 0 ? 0.07 * saia * (i % 2 ? 1 : 1.7) : 0)); const w = v / r; if (abs(w) > 1) return null;
    let g = 0; while (w > gomos[g + 1]) g++;
    const papo = g === 2; const curva = barriga * sqrt(1 - w * w);
    const f = (w - max(-1, gomos[g])) / (gomos[g + 1] - max(-1, gomos[g])); const meio = 0.42 + acaso(i * 5 + g) * 0.2;
    const dente = papo ? 0 : (f < meio ? f / meio : (1 - f) / (1 - meio)) * (3.4 + acaso(i * 7 + g) * 2) - 1; // cada placa acaba num bico
    const tras = u + curva + dente; if (tras < 0 || u > L * 1.5) return null;
    const ang = papo ? Math.asin(preso(w, -1, 1)) : [-0.95, -0.12][g] + (f < meio ? -0.28 : 0.3); const s = sin(ang);
    const luz = (n[0] * LUZ3[0] + n[1] * LUZ3[1]) * s + cos(ang) * LUZ3[2] + 0.3 * (e[0] * LUZ3[0] + e[1] * LUZ3[1]);
    const frente = L - u - curva; // distância até a saia do anel seguinte
    if (papo) {
      if (w < gomos[2] + 1.8 / r) return '0';
      if (calor > 0.2 && abs(tras - L * 0.5) < 0.6 + calor * 1.6 && w > 0.44 && w < 0.94) return calor > 0.7 && abs(tras - L * 0.5) < calor ? 'բ' : 'գ';
      let q = luz > 0.2 ? 0 : luz > -0.3 ? 1 : 2; if (tras < 1.4) q--; if (frente < 2.6) q++; if (abs(tras - L * 0.55) < 0.6) q++;
      return COBRE[preso(q, 0, 3)];
    }
    if (w > gomos[g + 1] - 1.3 / r && g < 1) return 'թ'; // fenda entre placas
    const m = luz + (acaso(i * 3 + g * 5) - 0.5) * 0.1; let q = m > 0.72 ? 0 : m > 0.4 ? 1 : m > -0.22 ? 2 : 3;
    if (tras < 1.5) q--; else if (frente < 3 + dente * 0.4) q++;
    return ROCHA[preso(q, 0, 3)];
  };
  t.parte(Object.assign(forma, { caixa: [x - R * 1.45, y - R * 1.45, x + R * 1.45, y + R * 1.45] }), ROCHA, { tinta: 'K' });
}

/** Minério: um caroço de quinas douradas preso na placa. */
function minerio(t, [x, y], r) {
  t.parte(poligono([[x - r, y + r * 0.2], [x - r * 0.5, y - r * 0.8], [x + r * 0.6, y - r * 0.7], [x + r, y + r * 0.3], [x + r * 0.2, y + r * 0.9], [x - r * 0.6, y + r * 0.8]], (px, py) => { const v = (px - x) * 0.5 + (py - y) * 0.87; return v < -r * 0.25 ? 1 : v < r * 0.35 ? 0 : -1; }), OURO, { tinta: 'K' });
}

/** Bico fechado: as pétalas se juntam numa ponta só, cada uma com sua garra, e os dentes de fora se cruzam na emenda. */
function bico(t, [x, y, a], R, L) {
  const e = [cos(a), sin(a)]; const n = [-e[1], e[0]]; const em = (u, v) => [x + e[0] * u + n[0] * v, y + e[1] * u + n[1] * v];
  const degrau = (k) => (k < 0.34 ? 0.09 * (k / 0.34) : k < 0.62 ? 0.08 * ((k - 0.34) / 0.28) : 0); // lascas: a borda sobe e cai em degraus
  const meia = (k) => R * ((1 - k ** 1.75) * (1 - 0.2 * k) + degrau(k)); const cai = (k) => k ** 2.2 * 13; // a ponta desce: gancho
  const EMENDA = 0.2; const QUINA = -0.42; const GARRA = 0.68;
  t.parte(Object.assign((px, py) => {
    const dx = px - x; const dy = py - y; const k = (dx * e[0] + dy * e[1]) / L; if (k > 1) return null; const m = meia(max(0, k)); const w = (dx * n[0] + dy * n[1] - cai(max(0, k))) / (m || 1); if (abs(w) > 1) return null;
    const f = w < EMENDA ? abs(w - QUINA) / 0.62 : abs(w - 0.62) / 0.42; // 0 na aresta da pétala, 1 na beira
    const tras = k * L + R * 0.3 * sqrt(1 - w * w) + 5 * max(0, 1 - f); if (tras < 0) return null;
    const d = abs(w - EMENDA) * m; const fenda = 4.4 * (1 - k * 0.8) * min(1, (k + 0.05) / 0.12); if (k > -0.05 && d < fenda) return k > 0.62 || d > fenda - 1 ? 'K' : d < 1.1 ? 'բ' : d < 2 ? 'գ' : 'ե';
    const baixo = w > EMENDA; const beira = GARRA + f * 0.12 - (baixo ? 0.04 : 0); // a garra sai de dentro da pedra
    if (k > beira) return k < beira + 1.2 / L ? 'K' : baixo ? (w < 0.6 ? 'Д' : 'Ж') : w < QUINA + 0.1 ? 'Б' : 'Д';
    let q = (baixo ? 1 : 0) + (w > (baixo ? 0.62 : QUINA) ? 1 : 0);
    for (const c of [0.34, 0.62]) { const z = (k - c + (1 - f) * 0.1) * L; if (z > -1.4 && z <= 0) q--; else if (z > 0 && z < 1.3) q = 3; }
    if (tras < 1.5) q--;
    return ROCHA[preso(q, 0, 3)];
  }, { caixa: [x - L - R, y - L - R, x + L + R, y + L + R] }), ROCHA, { tinta: 'K' });
  for (const lado of [-1, 1]) for (let i = 0; i < 4 - (lado < 0 ? 1 : 0); i++) { // dentes de fora: os de baixo sobem por trás, os de cima descem na frente
    const k = (lado > 0 ? 0.06 : 0.15) + i * 0.176; const m = meia(k); const f = 1 - k * 0.6; const c = em(k * L, EMENDA * m + cai(k) - lado * 4 * f); const l = (lado > 0 ? 12 : 9.4) * f; const g = 2.9 * f;
    t.parte(poligono([[c[0] - e[0] * g, c[1] - e[1] * g], [c[0] + n[0] * lado * l + e[0], c[1] + n[1] * lado * l + e[1]], [c[0] + e[0] * g, c[1] + e[1] * g]], (px, py) => ((px - c[0]) * e[0] + (py - c[1]) * e[1] < 0.3 ? 1 : 0)), lado > 0 ? OSSO : 'ДЖЖ', { tinta: 'K' });
  }
  return em;
}

/** Boca aberta: seis pétalas viradas para fora, três coroas de dentes e a garganta acesa. mole: as pétalas caem. */
function boca(t, [x, y, a], R, { fundo = 1, mole = 0, abre = 1, giro = 0, quebrados = [] } = {}) {
  const e = [cos(a), sin(a)]; const n = [-e[1], e[0]]; const F = 0.66; // o círculo, visto de três quartos
  const no = (g, k, u = 0) => [x + n[0] * sin(g) * R * k + e[0] * (cos(g) * R * k * F + u), y + n[1] * sin(g) * R * k + e[1] * (cos(g) * R * k * F + u)];
  const disco = (k, u, cor, tinta) => t.parte(Object.assign((px, py) => { const dx = px - x - e[0] * u; const dy = py - y - e[1] * u; const p = (dx * e[0] + dy * e[1]) / (R * k * F); const q = (dx * n[0] + dy * n[1]) / (R * k); return p * p + q * q > 1 ? null : (p * e[0] + q * n[0]) * -0.5 + (p * e[1] + q * n[1]) * -0.87; }, { caixa: [x - R - 9, y - R - 9, x + R + 9, y + R + 9] }), cor, { tinta });
  const petalas = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * TAU + 0.52).sort((p, q) => cos(p) - cos(q)); // as do fundo primeiro
  for (const g of petalas) {
    const s = 0.5; const l = 1.62 * abre + (cos(g) < 0 ? 0.04 : 0); const queda = [0, mole * 5 * (1 - abs(sin(g)))];
    const v = (g2, k, u) => { const p = no(g2, k, u); return [p[0] + queda[0], p[1] + queda[1] * (k - 1) * 2]; };
    const [p0, p1, p2, p3, p4] = [no(g - s, 0.9), v(g - s * 0.84, 1.26, 2), v(g, l, 1), v(g + s * 0.84, 1.26, 2), no(g + s, 0.9)]; const c = no(g, 0.85);
    const lado = (px, py) => (px - c[0]) * (p2[1] - c[1]) - (py - c[1]) * (p2[0] - c[0]);
    const luzDe = (p) => { const m = [p[0] - (c[0] + p2[0]) / 2, p[1] - (c[1] + p2[1]) / 2]; return m[0] * -0.5 + m[1] * -0.87; }; const l1 = luzDe(p1); const s1 = Math.sign(lado(...p1));
    t.parte(poligono([p0, p1, p2, p3, p4], (px, py) => { const claro = (Math.sign(lado(px, py)) === s1) === l1 > 0; const alto = luzDe([c[0] * 2 - x, c[1] * 2 - y]) > 0; return ROCHA[(claro ? 0 : 1) + (sin(g) * n[1] + cos(g) * e[1] > 0.35 ? 1 : 0) + (alto ? 0 : 0)]; }), ROCHA, { tinta: 'K' });
    t.parte(poligono([entre(p1, p2, 0.5), p2, entre(p3, p2, 0.5), entre(c, p2, 0.62)], (px, py) => ((Math.sign(lado(px, py)) === s1) === l1 > 0 ? 1 : 0)), OSSO, { tinta: 'K' }); // garra da pétala
  }
  const dentes = (N, k, u, l, larga, cor, giro) => {
    for (let i = 0; i < N; i++) {
      const g = ((i + giro) / N) * TAU; const q = quebrados.includes(`${N}.${i}`) ? 0.45 : 1; const b = no(g, k, u); const c = [x + e[0] * u, y + e[1] * u]; const d = hypot(c[0] - b[0], c[1] - b[1]); const w = [(c[0] - b[0]) / d, (c[1] - b[1]) / d]; const m = [-w[1] * larga, w[0] * larga]; const cl = l * R * q * (d / (R * k)) ** 0.5;
      const pts = q < 1 ? [[b[0] - m[0], b[1] - m[1]], [b[0] - m[0] * 0.7 + w[0] * cl, b[1] - m[1] * 0.7 + w[1] * cl], [b[0] + m[0] * 0.2 + w[0] * cl * 0.5, b[1] + m[1] * 0.2 + w[1] * cl * 0.5], [b[0] + m[0] * 0.8 + w[0] * cl * 1.1, b[1] + m[1] * 0.8 + w[1] * cl * 1.1], [b[0] + m[0], b[1] + m[1]]] : [[b[0] - m[0], b[1] - m[1]], [b[0] + w[0] * cl, b[1] + w[1] * cl], [b[0] + m[0], b[1] + m[1]]];
      t.parte(poligono(pts, (px, py) => ((px - b[0]) * m[0] + (py - b[1]) * m[1] < 0 === m[0] * -0.5 + m[1] * -0.87 < 0 ? 1 : 0)), cor, { tinta: 'ե' });
    }
  };
  disco(1, 0, '879', 'K'); disco(0.88, -1, 'եեե', '0');
  dentes(12, 0.93, 0, 0.36, 3.8, 'БДЖ', 0.2 + giro);
  disco(0.56, -3, fundo ? 'դդե' : 'ել0', 'K'); dentes(9, 0.58, -2.8, 0.23, 2.9, 'ДДЖ', 0.6 - giro);
  disco(0.33, -4.6, fundo ? 'գգդ' : 'դդե', 'K'); if (fundo) disco(0.27, -5, 'աբբ', null);
  dentes(6, 0.36, -4.6, 0.13, 2.2, 'ЖЖЖ', 0.1 + giro);
  return no;
}

const pedraSolta = (t, [x, y], r, i, cor = CHAO_DE_PEDRA) => t.parte(poligono([0, 1, 2, 3, 4, 5].map((k) => { const g = (k / 6) * TAU + acaso(i) * 2; const q = r * (0.8 + acaso(i * 5 + k) * 0.45); return [x + cos(g) * q, y + sin(g) * q * 0.9]; }), (px, py) => { const v = ((px - x) * 0.5 + (py - y) * 0.87) / r; return v < -0.2 ? 1 : v < 0.4 ? 0 : -1; }), cor, { tinta: 'K' });

/** O chão arrebentado: atrás do corpo vai o buraco e as lajes do fundo; na frente, as lajes em pé. */
function rombo(t, x, y, rx, frente) {
  const ry = rx * 0.27; const laje = (g, alto, w, i, tomba) => {
    const p = [x + cos(g) * rx, y + sin(g) * ry]; const f = tomba * alto; const c = acaso(i * 3); const bico = misto(-0.5, 0.6, c);
    const [A, B, C, D, E] = [[p[0] - w, p[1] + 2.4], [p[0] - w * 0.9 + f * 0.8, p[1] - alto * misto(0.35, 0.8, acaso(i + 3))], [p[0] + w * bico + f, p[1] - alto], [p[0] + w * 0.95 + f * 0.7, p[1] - alto * misto(0.3, 0.7, acaso(i + 8))], [p[0] + w * 1.15, p[1] + 2.2]]; const q = [p[0] + w * bico * 0.4, p[1] + 3];
    t.parte(poligono([A, B, C, D, E, [p[0] + w * 0.2, p[1] + 4]], (px, py) => { const k = (px - C[0]) - ((py - C[1]) / (q[1] - C[1])) * (q[0] - C[0]); return k < 0 ? 0 : -1; }), CHAO_DE_PEDRA, { tinta: 'K' });
    t.parte(capsula(B, C, 0.9), 'ααα'); t.parte(capsula(C, D, 0.8), 'βββ');
  };
  if (!frente) {
    for (const [g, h, w, i, f] of [[3.35, 10, 7, 21, -0.6], [3.75, 14, 7, 22, -0.4], [5.9, 11, 7, 25, 0.6], [5.5, 15, 7.4, 24, 0.3], [5.05, 9, 6, 23, 0.1]]) laje(g, h, w, i, f);
    t.parte(elipse(x, y, rx, ry), 'XXX', { tinta: 'K' }); return;
  }
  for (const [g, h, w, i, f] of [[2.95, 15, 8, 3, -0.8], [0.15, 17, 8.4, 5, 0.75], [2.35, 7, 7, 4, -0.5], [0.72, 9, 8, 9, 0.6], [1.85, 9, 9, 6, -0.15], [1.25, 6, 7, 13, 0.3]]) laje(g, h, w, i, f);
}

/** Rachas no chão, depois do contorno: são sulcos, e não objetos. */
function rachas(t, x, y, rx, forca) {
  for (let i = 0; i < 9; i++) {
    const g = [0.05, 0.42, 0.95, 1.6, 2.2, 2.75, 3.08, 3.5, 5.95][i]; let p = [x + cos(g) * rx * 1.05, y + sin(g) * rx * 0.32];
    for (let k = 1; k < 4; k++) {
      const l = (6 + acaso(i * 3 + k) * 5) * forca; const g2 = g + (acaso(i * 7 + k) - 0.5) * 1.1; const q = [p[0] + cos(g2) * l, p[1] + sin(g2) * l * 0.42]; const r = 1.5 - k * 0.35; const [a, b] = [p, q];
      const c = capsula(a, b, r); const luz = capsula([a[0], a[1] + 1.2], [b[0], b[1] + 1.2], r);
      const vazio = (f, cor) => Object.assign((px, py) => { if (f(px, py) === null) return null; const o = t.m[floor(py)]?.[floor(px)]; return o === '.' || o === '_' || o === 'γ' ? cor : null; }, { caixa: f.caixa });
      t.parte(vazio(luz, 'γ'), '...'); t.parte(vazio(c, 'K'), '...'); p = q;
    }
  }
}

const LARGURA = 240; const ALTURA = 156; const COVA = [120, 130]; const BURACO = 34; const PASSO = 10.6;

/** Fumaça que sobe, sem contorno: [x, y, raio]. Três camadas do rolo inteiro, para virar uma massa só. */
export function fumaca(t, tufos) {
  const camada = (cor, dx, dy, k) => { for (const [x, y, r] of tufos) { t.parte(elipse(x + dx * r, y + dy * r, r * k, r * k * 0.88), cor); t.parte(elipse(x + (dx + 0.75) * r, y + (dy + 0.35) * r, r * k * 0.66, r * k * 0.56), cor); t.parte(elipse(x + (dx - 0.7) * r, y + (dy + 0.3) * r, r * k * 0.7, r * k * 0.6), cor); } };
  camada('δδδ', 0.12, 0.16, 1.06); camada('γγγ', 0, 0, 0.95); camada('βββ', -0.12, -0.18, 0.72); for (const [x, y, r] of tufos) t.parte(elipse(x - r * 0.26, y - r * 0.4, r * 0.46, r * 0.3), 'ααα');
}
export const brasas = (t, l) => { for (const [x, y, k] of l) { t.ponto(x, y, k ? 'ա' : 'բ'); if (k) { t.ponto(x + 1, y, 'բ'); t.ponto(x, y + 1, 'գ'); t.ponto(x + 1, y + 1, 'գ'); } else t.ponto(x, y + 1, 'գ'); } };

/** Aduela do barril que ele engoliu, queimada numa ponta. */
function aduela(t, [x, y], g, l) {
  const d = [cos(g), sin(g)]; const n = [-d[1], d[0]]; const em = (u, v) => [x + d[0] * u + n[0] * v, y + d[1] * u + n[1] * v];
  t.parte(poligono([em(-l, -2), em(0, -3), em(l * 0.8, -2), em(l, 0.4), em(l * 0.7, 2), em(0, 1.6), em(-l, 2)], (px, py) => { const u = (px - x) * d[0] + (py - y) * d[1]; const v = (px - x) * n[0] + (py - y) * n[1]; return u > l * 0.55 ? 'k' : v < -0.6 ? 1 : 0; }), 'κNk', { tinta: 'K' });
  t.parte(capsula(em(-l * 0.4, -2.6), em(-l * 0.4, 2), 1), 'χχψ');
}

/** Onde o barril estourou: uma placa caiu, a brasa aparece e a couraça trincou em volta. */
function ferida(t, o, f) {
  const furo = (k) => poligono([[-7, -2], [-3, -6.4], [1, -4], [6, -5.4], [7.4, 1], [3, 5.6], [-1, 3.4], [-5.4, 5]].map(([u, v]) => [o[0] + u * k, o[1] + v * k]));
  for (const g of [-2.5, -0.5, 0.75, 2.3]) { let q = [o[0] + cos(g) * 6, o[1] + sin(g) * 5]; for (let k = 0; k < 3; k++) { const h = g + (acaso(g * 9 + k) - 0.5) * 1.5; const d = [q[0] + cos(h) * 4.6, q[1] + sin(h) * 4.6]; t.parte(capsula(q, d, 1.5 - k * 0.4), 'KKK'); t.parte(capsula(q, d, 0.75 - k * 0.12), k < 2 ? 'բբբ' : 'գգգ'); q = d; } }
  t.parte(furo(1.12), 'KKK'); t.parte(furo(0.98), 'գգգ'); t.parte(furo(0.7 + f * 0.12), 'բբբ'); t.parte(furo(0.36 + f * 0.16), 'աաա');
}

const DORSO = [[3, -0.88, 13, -0.5], [5, -0.9, 19, -0.36], [8, -0.88, 15, -0.4]];
const VEIOS = [[1, -0.35, 3], [4, 0.05, 3.2], [6, -0.3, 2.8], [7, 0.05, 3.2], [9, -0.45, 2.8]];

/** A curva do corpo em pontos do quadro. Os três primeiros saem do buraco; os outros, se houver, continuam a curva. */
const curvaDe = (curva) => espinha([[COVA[0], COVA[1] + 7], ...curva.map(([x, y]) => [COVA[0] + x, COVA[1] + y])], PASSO);

/**
 * curva: pontos contados do meio do buraco. bica: comprimento do bico fechado; aberta: a boca, com R, vira, abre, mole e giro.
 * calombo: [anel, quanto incha], a pedra que sobe pela garganta. caroco: idem, mas com a couraça aberta e a brasa à mostra.
 * saltam: pedras no ar [x, y, raio]; poeira: 0 a 1, em volta do buraco; vazio: só o buraco; some: 0 a 1, na morte.
 */
function verme({ curva, raio = [22, 19.5, 21], bica = 0, aberta = null, calombo = null, caroco = null, pulsa = 0, cristais = DORSO, minas = VEIOS, saltam = [], poeira = 0, racha = 1, vazio = false, antes = null, depois = null, some = 0, sombra = [6, 4, 50, 9] }) {
  const t = new Tela(LARGURA, ALTURA); const [bx, by] = COVA; const incha = caroco ?? calombo;
  rombo(t, bx, by, BURACO, false);
  if (!vazio) {
    const p = curvaDe(curva); const N = p.length - 1; const r = (i) => { const k = i / N; return (k < 0.5 ? misto(raio[0], raio[1], k * 2) : misto(raio[1], raio[2], k * 2 - 1)) + (incha ? incha[1] * Math.exp(-(((i - incha[0]) / 1.3) ** 2)) : 0); };
    const ponto = (i, w) => { const [x, y, a] = p[i]; return [x - sin(a) * r(i) * w, y + cos(a) * r(i) * w]; };
    for (let i = 0; i < N; i++) {
      anel(t, p[i], r(i), PASSO, i, caroco ? max(0, 1 - abs(i - caroco[0]) * 0.45) : 0);
      for (const [k, w, q] of minas) if (k === i) minerio(t, ponto(i, w), q);
      for (const [k, w, l, g] of cristais) if (k === i) tufo(t, ponto(i, w), p[i][2] - PI / 2 + g, l);
    }
    if (caroco) ferida(t, ponto(caroco[0], -0.2), pulsa);
    const fim = p[N];
    if (aberta) { const a = fim[2] + (aberta.vira ?? 0); boca(t, [fim[0] + cos(a) * 3, fim[1] + sin(a) * 3, a], aberta.R, aberta); } else bico(t, fim, r(N) * 1.04, bica);
    if (some) t.desfazer(some, 9);
    // Nada do corpo passa por baixo da beira da frente
    for (let y = by; y < ALTURA; y++) for (let x = bx - BURACO - 3; x < bx + BURACO; x++) if (((x + 0.5 - bx) / BURACO) ** 2 + ((y + 0.5 - by) / (BURACO * 0.27)) ** 2 > 1) t.m[y][x] = '.';
  }
  rombo(t, bx, by, BURACO, true);
  for (const [i, [x, y, q]] of saltam.entries()) pedraSolta(t, [bx + x, by + y], q, i + 2);
  antes?.(t);
  acabar(t.m);
  if (poeira) for (let i = 0; i < 12; i++) { // pó: sem contorno
    const a = PI + (i / 11) * PI; const k = BURACO * (0.8 + acaso(i) * 0.6) * (0.8 + poeira * 0.35); const e = (2.4 + acaso(i + 3) * 3.4) * min(1.1, 0.4 + poeira * 0.7); const q = [bx + cos(a) * k, by + 3 - abs(sin(a)) * poeira * (6 + acaso(i + 7) * 16)];
    t.parte(elipse(q[0], q[1], e * 1.5, e), 'αβγ', { cortes: [0.5, -0.45] }); t.parte(elipse(q[0] + e * 1.2, q[1] + e * 0.35, e, e * 0.65), 'αβγ', { cortes: [0.6, -0.4] });
  }
  if (racha) rachas(t, bx, by, BURACO + 2, racha);
  depois?.(t);
  return sombrearChao(t.m, [bx + sombra[0], by + sombra[1], sombra[2], sombra[3]]);
}

// ---------------------------------------------------------------- Poses

const PEDRAS = [[-49, -22, 3.6], [-52, -52, 2.2], [44, -22, 3.8], [50, -38, 2.6], [-58, -10, 2.4], [35, -44, 2]];
/** Pedras que voam para longe do buraco (k de 0 a 1), ou para dentro da boca, com k ao contrário. */
const espalha = (k, n = 9) => Array.from({ length: n }, (_, i) => { const a = -PI * (0.12 + (0.76 * i) / (n - 1)); const d = (26 + acaso(i + 2) * 26) * (0.7 + k * 0.7); return [cos(a) * d * 1.1, sin(a) * d * 1.25 + k * k * 34, (2 + acaso(i * 3) * 2.4) * (1 - k * 0.35)]; });
/** O que ele puxa para dentro: pedras em espiral, cada vez mais perto da boca. */
const puxadas = (q, [mx, my]) => Array.from({ length: 6 }, (_, i) => { const k = ((i / 6) + q / 4 * 0.5) % 1; const a = -1.15 + acaso(i) * 2.2 + (1 - k) * 0.5; const d = 48 * (1 - k) + 8; return [mx + cos(a) * d, my + sin(a) * d, 1.4 + (1 - k) * 2]; }).filter(([x]) => x < 112);

/** Pó que sai da boca junto com a pedra. */
const jorro = (t, k) => { for (let i = 0; i < 9; i++) { const a = -0.05 + (acaso(i) - 0.5) * 1.1; const d = 24 + acaso(i + 4) * 26; const e = (2 + acaso(i + 8) * 3) * k; t.parte(elipse(COVA[0] + 48 + cos(a) * d, COVA[1] - 62 + sin(a) * d + (1 - k) * 6, e * 1.5, e), 'αβγ', { cortes: [0.4, -0.45] }); } };

const TOMBADO = [[-14, -52], [16, -74], [40, -34], [48, -18], [58, -12], [72, -18]];
function engasgado(q) {
  const f = (q / 4) * TAU; const treme = [0, 1, 0, -1][q];
  return {
    curva: TOMBADO.map(([x, y], i) => [x + (i > 2 ? sin(f) * 1.2 : 0), y + (i === 1 ? treme : i > 2 ? cos(f) * 1.4 : 0)]), raio: [22, 20, 19], caroco: [6, 5 + sin(f) * 1.3], pulsa: 0.5 + sin(f) * 0.5,
    aberta: { R: 23, vira: -0.1, mole: 1, quebrados: ['12.2', '12.6', '12.9'] }, cristais: [[2, -0.86, 13, -0.5], [5, -0.9, 15, -0.42], [9, -0.88, 13, -0.4]], minas: [[1, -0.35, 3], [3, -0.1, 3], [8, -0.1, 3.2]], racha: 0.6, sombra: [48, 6, 74, 9],
    antes: (t) => { aduela(t, [200, 141], -0.35, 8); aduela(t, [172, 144], 0.2, 7); },
    depois: (t) => {
      const [x0, y0] = [193, 110];
      for (const [c, k] of [['դ', 1], ['գ', 0.78], ['բ', 0.5], ['ա', 0.24]]) { const h = 24 + treme * 2; const p = (u, v) => [x0 + u * h * 0.72 + v * 8 * k, y0 - u * h + v * 8 * k]; const l = 0.72 + k * 0.28; const w = treme * 0.12; t.parte(poligono([p(0.02, 0), p(0.3 * l, -0.42), p(0.55 * l, -0.4 + w), p(0.72 * l, -0.72 + w), p(0.8 * l, -0.24), p(l, -0.1 + w), p(0.78 * l, 0.2), p(0.84 * l, 0.62 - w), p(0.55 * l, 0.42), p(0.26 * l, 0.4)]), c + c + c); } // a labareda que vira fumaça
      fumaca(t, Array.from({ length: 9 }, (_, i) => { const k = (i + q / 4) / 9; return [210 + sin(k * 9 - 0.6) * 5 + k * 3, y0 - 20 - k * 74, 7.4 * sin(PI * (0.24 + k * 0.72)) ** 0.8 + 0.6]; }).reverse());
      const o = [[218, 80], [190, 70], [222, 48], [196, 40], [214, 96], [118, 40], [146, 46], [108, 52]]; brasas(t, o.map(([x, y], i) => [x + sin(f + i) * 2, y - ((q * 3 + i * 5) % 12), (i + q) % 2]));
    },
  };
}
const balanca = (f) => ({ curva: [[-32 + sin(f) * 5, -38], [-25 + sin(f - 0.7) * 9, -102 + cos(f) * 3], [26 + sin(f - 1.4) * 9, -89 + cos(f - 0.7) * 6]], bica: 46, saltam: PEDRAS.map(([x, y, r], i) => [x, y + sin(f + i * 1.7) * 2, r]) });
const suga = (q) => { const f = (q / 4) * TAU; const mx = 40 + sin(f); return { curva: [[-26, -42], [-14 - sin(f), -104], [mx, -72 + cos(f)]], aberta: { R: 27 + sin(f) * 0.9, vira: -0.12, abre: 1 + cos(f) * 0.03, giro: q * 0.25 }, saltam: puxadas(q, [mx + 12, -66]) }; };

const POSES = {
  // Mergulho: empina, encolhe o pescoço e o chão o engole
  mergulho2_aviso_0: { curva: [[-32, -44], [-30, -106], [22, -100]], bica: 46, saltam: PEDRAS },
  mergulho2_aviso_1: { curva: [[-30, -34], [-24, -84], [16, -58]], bica: 45, saltam: espalha(0.1, 6), poeira: 0.3 },
  mergulho2_aviso_2: { curva: [[-16, -18], [-14, -52], [8, -40]], bica: 44, saltam: espalha(0.35), poeira: 0.8, cristais: [[2, -0.88, 12, -0.5]] },
  mergulho2_aviso_3: { curva: [[-2, -2], [-2, -8], [2, -14]], bica: 38, saltam: espalha(0.7), poeira: 1.1, cristais: [], minas: [] },
  mergulho2_aviso_4: { vazio: true, saltam: espalha(1, 6), poeira: 0.7, racha: 1.15, sombra: [0, 0, 1, 1] },
  // Salto: a boca vem primeiro, com o chão inteiro
  mergulho2_0: { curva: [[0, -4], [0, -9], [0, -16]], aberta: { R: 25, abre: 0.8 }, saltam: espalha(0.15, 11), poeira: 1.3, racha: 1.3, cristais: [], minas: [] },
  mergulho2_1: { curva: [[-5, -28], [4, -52], [0, -78]], aberta: { R: 27 }, saltam: espalha(0.45, 11), poeira: 1.2, racha: 1.3 },
  mergulho2_2: { curva: [[-14, -40], [-12, -80], [12, -84]], aberta: { R: 26 }, saltam: espalha(0.75, 11), poeira: 0.8, racha: 1.2 },
  mergulho2_3: { curva: [[-26, -42], [-18, -104], [34, -78]], aberta: { R: 24, abre: 0.75 }, saltam: espalha(1, 9), poeira: 0.4, racha: 1.1 },
  mergulho2_4: { curva: [[-32, -38], [-26, -98], [26, -82]], bica: 45, saltam: PEDRAS },
  // Boca: puxa a cabeça para trás e abre as pétalas
  boca_aviso_0: { curva: [[-34, -40], [-40, -100], [10, -94]], bica: 44, saltam: PEDRAS },
  boca_aviso_1: { curva: [[-34, -40], [-38, -104], [16, -88]], aberta: { R: 21, abre: 0.62, vira: -0.1 }, saltam: PEDRAS },
  boca_aviso_2: { curva: [[-30, -42], [-24, -106], [30, -80]], aberta: { R: 25, abre: 0.86, vira: -0.12 }, saltam: PEDRAS },
  boca_0: suga(0), boca_1: suga(1), boca_2: suga(2), boca_3: suga(3),
  // Cuspe: o calombo sobe pela garganta
  cuspe_aviso_0: { curva: [[-32, -38], [-32, -100], [18, -92]], bica: 45, calombo: [4, 9], saltam: PEDRAS, minas: [] },
  cuspe_aviso_1: { curva: [[-34, -40], [-42, -104], [8, -96]], bica: 44, calombo: [7, 11], saltam: PEDRAS, minas: [] },
  cuspe_aviso_2: { curva: [[-36, -40], [-48, -104], [2, -98]], bica: 44, calombo: [10, 11], saltam: PEDRAS, minas: [] },
  cuspe_0: { curva: [[-20, -44], [0, -104], [46, -66]], aberta: { R: 26, vira: -0.3 }, saltam: [[96, -34, 4.4], [104, -50, 3], [98, -66, 2.4], [90, -20, 2.4], [108, -40, 2]], depois: (t) => jorro(t, 1) },
  cuspe_1: { curva: [[-24, -42], [-8, -104], [42, -70]], aberta: { R: 24, vira: -0.25, abre: 0.9 }, saltam: [[102, -20, 3], [108, -50, 2.2], [94, -10, 2.4]], depois: (t) => jorro(t, 0.6) },
  cuspe_2: { curva: [[-30, -40], [-20, -104], [32, -82]], aberta: { R: 21, vira: -0.1, abre: 0.62 }, saltam: PEDRAS },
  // Anel: ergue-se inteiro e deita o corpo
  anel_aviso_0: { curva: [[-20, -42], [-26, -98], [10, -104]], bica: 44, saltam: PEDRAS },
  anel_aviso_1: { curva: [[-24, -48], [-10, -120], [40, -88]], bica: 44, saltam: PEDRAS },
  anel_aviso_2: { curva: [[-18, -60], [20, -118], [54, -58]], bica: 42, saltam: espalha(0.3, 6), poeira: 0.4 },
  anel_0: { curva: [[-10, -60], [30, -84], [44, -34], [50, -18], [56, -10], [64, -6]], bica: 42, saltam: espalha(0.6, 7), poeira: 0.7, sombra: [50, 5, 66, 9] },
  anel_1: { curva: [[-8, -44], [22, -56], [40, -22], [48, -10], [56, -4], [68, -3]], bica: 42, saltam: [[88, -22, 3], [100, -30, 2.4], [74, -34, 2.2]], poeira: 0.4, sombra: [50, 6, 68, 9] },
  anel_2: { curva: [[-8, -36], [20, -46], [38, -18], [46, -8], [56, -2], [68, -1]], bica: 42, saltam: [], poeira: 0.2, sombra: [50, 6, 68, 9] },
  engasgado_0: engasgado(0), engasgado_1: engasgado(1), engasgado_2: engasgado(2), engasgado_3: engasgado(3),
  // Queda: grita para o alto, tomba e a couraça vira pedra solta
  morte_0: { curva: [[-24, -40], [-32, -86], [2, -80]], aberta: { R: 25, vira: 0.1 }, caroco: [6, 4], pulsa: 1, saltam: espalha(0.4, 7), poeira: 0.4 },
  morte_1: { curva: [[-22, -50], [6, -104], [42, -56]], aberta: { R: 24, mole: 1, abre: 0.9 }, caroco: [6, 3], saltam: espalha(0.8, 7), poeira: 0.5, racha: 1.1 },
  morte_2: { curva: [[-10, -40], [22, -56], [42, -22], [50, -10], [58, -8], [70, -14]], raio: [21, 18, 18], aberta: { R: 21, mole: 1, abre: 0.9, fundo: 0, quebrados: ['12.2', '12.6', '12.9'] }, poeira: 0.9, sombra: [48, 6, 70, 9] },
  morte_3: { curva: [[-8, -30], [20, -44], [40, -16], [48, -7], [58, -4], [70, -10]], raio: [20, 16, 16], aberta: { R: 19, mole: 1, abre: 0.8, fundo: 0, quebrados: ['12.1', '12.2', '12.6', '12.9'] }, some: 0.34, poeira: 0.6, sombra: [48, 6, 66, 8] },
  morte_4: { vazio: true, racha: 1, poeira: 0.3, sombra: [30, 5, 60, 8], antes: (t) => { // sobram as pedras, os cristais e uma garra
    for (const [i, [x, y, r]] of [[30, -10, 10], [46, -13, 12], [62, -9, 11], [76, -3, 8], [22, -1, 9], [38, 1, 12], [55, 3, 11], [70, 5, 9], [84, 7, 6.4], [30, 9, 7.4], [47, 12, 7], [63, 14, 5.4]].entries()) pedraSolta(t, [COVA[0] + x, COVA[1] + y], r, i + 4, ROCHA);
    tufo(t, [COVA[0] + 41, COVA[1] - 21], -1.9, 14); tufo(t, [COVA[0] + 72, COVA[1] - 7], -1.1, 10); minerio(t, [COVA[0] + 57, COVA[1] + 1], 3); minerio(t, [COVA[0] + 34, COVA[1] - 9], 2.6);
    t.parte(poligono([[COVA[0] + 90, COVA[1] + 13], [COVA[0] + 96, COVA[1] + 5], [COVA[0] + 110, COVA[1] + 9], [COVA[0] + 97, COVA[1] + 14]], (x, y) => (y < COVA[1] + 9 ? 1 : 0)), OSSO, { tinta: 'K' });
  } },
};
for (let i = 0; i < 8; i++) POSES[`anda_${i}`] = balanca((i / 8) * TAU);

const BOCAS = new Map();
/** Onde está a boca em cada quadro, contada do meio dele e sem espelhar: { x, y, a }. null quando ela está embaixo da terra. O mesmo objeto a cada chamada. */
export function vermeEm(quadro) {
  if (BOCAS.has(quadro)) return BOCAS.get(quadro);
  const p = POSES[quadro?.slice(6)]; let o = null;
  if (p?.curva) { const c = curvaDe(p.curva); const [x, y, g] = c[c.length - 1]; const a = g + (p.aberta?.vira ?? 0); const l = p.aberta ? 4 : p.bica * 0.8; o = { x: Math.round(x + cos(a) * l - LARGURA / 2), y: Math.round(y + sin(a) * l - ALTURA / 2), a }; }
  BOCAS.set(quadro, o); return o;
}

// ---------------------------------------------------------------- Peças do chão

/** Um anel visto de cima: três placas que acabam em bico para trás. O de rabo diminui. A luz só clareia de leve um lado, porque o jogo gira a peça. */
function anelDeCima(t, x, R, L, i) {
  const cy = 22; const corte = [-1.3, -0.4 + (i % 2) * 0.12, 0.4 - ((i + 1) % 2) * 0.12, 1.3];
  t.parte(Object.assign((px, py) => {
    const u = px - x; const dy = py - cy; const saia = 1 - preso(u / L, -0.4, 1.1); const r = R * (0.88 + 0.13 * saia); const w = dy / r; if (abs(w) > 1) return null;
    let g = 0; while (w > corte[g + 1]) g++;
    const [a, b] = [max(-1, corte[g]), min(1, corte[g + 1])]; const f = (w - a) / (b - a); const meio = 0.4 + acaso(i * 5 + g) * 0.2; const dente = (f < meio ? f / meio : (1 - f) / (1 - meio)) * (3.2 + acaso(i * 7 + g) * 2.2);
    const tras = u + 2 + sqrt(1 - w * w) * R * 0.16 + dente; if (tras < 0 || u > L * 1.35) return null;
    if (g < 2 && w > corte[g + 1] - 1.2 / r) return 'թ';
    const m = 0.52 - abs(w + 0.12) * 0.75 + (f < meio ? 0.1 : -0.1) + (acaso(i * 3 + g * 5) - 0.5) * 0.16; let q = m > 0.42 ? 0 : m > 0.12 ? 1 : m > -0.16 ? 2 : 3;
    if (tras < 1.5) q--; else if (L - u - 3 + dente * 0.3 < 1.6) q++;
    return ROCHA[preso(q, 0, 3)];
  }, { caixa: [x - 12, 2, x + L * 1.4, 42] }), ROCHA, { tinta: 'K' });
}
/** Dois anéis por peça, no passo de 20 px: em fila, viram um corpo só. */
function gomo(i) {
  const t = new Tela(44, 44); for (const k of [0, 1]) anelDeCima(t, 13 + k * 10, 17.5, 10, i * 2 + k);
  if (i === 1) { minerio(t, [16, 12], 2.8); minerio(t, [28, 31], 2.6); minerio(t, [24, 21], 2.4); }
  if (i === 2) { cristal(t, [20, 23], 2.5, 11, 3); cristal(t, [21, 21], -2.2, 9, 2.8); cristal(t, [21, 22], -0.6, 13, 3.4); }
  return t.contornar().m;
}
function rabo() { const t = new Tela(64, 44); [16.4, 13.6, 10.4, 7].forEach((R, i) => anelDeCima(t, 12 + i * 9, R, 9.4, i + 1)); cristal(t, [47, 22], 0, 14, 3.4); return t.contornar().m; }
/** A mesma cabeça da luta, deitada: quem aponta para a esquerda precisa de setFlipY, para os dentes ficarem embaixo. */
function cabecaDeitada() { const t = new Tela(72, 44); anelDeCima(t, 12, 17, 10, 4); bico(t, [22, 18, 0], 17, 42); return t.contornar().m; }
function sombraDoGomo() { const t = new Tela(44, 44); return sombrearChao(t.m, [22, 22, 16, 17]); }

/** A cova: 0 o chão estufa e racha, 1 aberta, 2 desmoronada. */
function cova(q) {
  const t = new Tela(96, 52); const [x, y] = [48, 28];
  if (q === 0) {
    for (const [i, [dx, dy, r]] of [[-15, -2, 9], [15, -3, 9], [-2, -8, 10], [4, 4, 11], [-13, 6, 7.4], [18, 6, 7]].entries()) { const c = [x + dx, y + dy]; t.parte(poligono([0, 1, 2, 3, 4, 5].map((k) => { const g = (k / 6) * TAU + acaso(i) * 2; const e = r * (0.84 + acaso(i * 5 + k) * 0.36); return [c[0] + cos(g) * e, c[1] + sin(g) * e * 0.62]; }), (px, py) => { const v = ((px - x) * 0.4 + (py - y) * 0.9) / 13; return v < -0.3 ? 1 : v < 0.45 ? 0 : -1; }), CHAO_DE_PEDRA, { tinta: 'K' }); }
    acabar(t.m); rachas(t, x, y, 25, 1.1);
  } else {
    if (q === 1) { rombo(t, x, y, 27, false); rombo(t, x, y, 27, true); } else {
      t.parte(elipse(x, y, 27, 7.6), 'XXX', { tinta: 'K' }); t.parte(elipse(x, y + 1.4, 23, 5.6), 'δδδ'); for (const [i, [dx, dy, r]] of [[-20, 0, 5], [-10, 3, 6], [2, 1, 7], [13, 3, 6], [22, 0, 5], [-3, -4, 4.4], [9, -4, 4]].entries()) pedraSolta(t, [x + dx, y + dy], r, i + 3);
    }
    acabar(t.m); rachas(t, x, y, 28, q === 1 ? 0.9 : 0.6);
  }
  return t.m;
}

/** Um trecho da rachadura, com a emenda sempre no meio dos dois lados. q: 0 é a ponta, que ainda levanta o chão; 3 já se fecha. */
function trecho(q) {
  const t = new Tela(40, 28); const c = [[4, 14], [10, 11], [16, 16], [22, 12], [29, 16], [36, 14]]; const larga = [4, 3.4, 2.4, 1.5][q];
  if (q < 3) for (const [i, [x, y]] of [[8, 7], [19, 6], [30, 9], [12, 21], [24, 21], [33, 20]].entries()) { if (q === 2 && i % 2) continue; const l = (q === 0 ? 7 : q === 1 ? 5 : 3.4) * (0.8 + acaso(i) * 0.4); const s = y < 14 ? -1 : 1; t.parte(poligono([[x - 5, 14 + s * larga], [x - 3 + s, 14 + s * larga - l * (s < 0 ? 1 : 0.5)], [x + 3, 14 + s * larga - l * (s < 0 ? 0.8 : 0.35)], [x + 5.4, 14 + s * larga + 1], [x, 14 + s * larga + (s > 0 ? 4 : 2)]], (px) => (px < x ? 1 : 0)), CHAO_DE_PEDRA, { tinta: 'K' }); }
  for (let i = 0; i + 1 < c.length; i++) t.parte(capsula([c[i][0], c[i][1] + 1.3], [c[i + 1][0], c[i + 1][1] + 1.3], larga * 0.9), 'γγγ'); // a beira de baixo pega luz
  for (let i = 0; i + 1 < c.length; i++) t.parte(capsula(c[i], c[i + 1], larga * (i % 2 ? 0.9 : 0.72)), 'KKK');
  if (q < 2) for (let i = 0; i + 1 < c.length; i++) t.parte(capsula(c[i], c[i + 1], q ? 0.8 : 1.5), q ? 'եեե' : 'դդդ'); // o calor de baixo aparece um instante
  for (const [a, b] of [[[10, 11], [7, 5]], [[22, 12], [26, 5]], [[16, 16], [13, 23]], [[29, 16], [33, 23]]]) t.parte(capsula(a, b, 1.3 - q * 0.2, 0.5), 'KKK');
  if (q < 2) { for (const [i, [x, y, r]] of (q ? [[9, 5, 1.6], [27, 4, 1.8]] : [[7, 4, 2], [20, 3.4, 2.6], [32, 5, 2]]).entries()) pedraSolta(t, [x, y], r, i); }
  return t.m;
}

/** A pedra que ele cospe: a luz fica em cima, mesmo girando. */
function pedraCuspida(i) {
  const t = new Tela(30, 30); const g = (i / 4) * TAU; const em = (a, r) => [15 + cos(a + g) * r, 15 + sin(a + g) * r];
  t.parte(poligono([em(-2.8, 12), em(-2, 11), em(-1.2, 13), em(-0.3, 11.4), em(0.5, 12.8), em(1.3, 11), em(2.2, 12.6)], (x, y) => { const v = ((15 - x) * 0.5 + (15 - y) * 0.87) / 12 + (acaso(floor(x / 4) + floor(y / 4) * 13) - 0.5) * 0.2; return v > 0.34 ? 'զ' : v > -0.1 ? 'է' : v > -0.62 ? 'ը' : 'թ'; }), ROCHA);
  t.parte(capsula(em(-2.4, 9), em(0.4, 2), 0.8), 'թթթ'); t.parte(capsula(em(0.4, 2), em(1.2, 9), 0.8), 'թթթ'); minerio(t, em(-0.7, 7), 3); minerio(t, em(2.6, 6), 2.2);
  return t.contornar().m;
}

export function quadrosDoVerme() {
  const d = {};
  for (const [nome, p] of Object.entries(POSES)) d[`verme_${nome}`] = verme(p);
  for (let i = 0; i < 3; i++) { d[`verme_gomo_${i}`] = gomo(i); d[`verme_buraco_${i}`] = cova(i); }
  for (let i = 0; i < 4; i++) { d[`verme_racha_${i}`] = trecho(i); d[`verme_pedra_${i}`] = pedraCuspida(i); }
  d.verme_gomo_sombra = sombraDoGomo(); d.verme_rabo = rabo(); d.verme_cabeca = cabecaDeitada();
  return d;
}
