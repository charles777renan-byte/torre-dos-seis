// Dois chefes da Forja: o Verme das Minas ("a Fome de Pedra") e o Titã de Magma ("o Rio de Pé").
// O verme é uma fila de anéis montados sobre uma curva; o titã são membros de lava com placas de rocha presas por cima.
// Para animar: mude os pontos em POSES. Nada aqui depende do quadro anterior.
import { Tela, capsula, elipse, poligono, TAU } from '../src/arte/boneco.js';
import { acabar, sombrearChao } from '../src/arte/geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, sqrt, PI } = Math;
const ROCHA = 'զէըթ'; const COBRE = '8790'; const CRISTAL = 'Aad'; const OSSO = 'БДЖ'; const CHAO_DE_PEDRA = 'βγδ'; const OURO = 'YyC';
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
const preso = (v, a, b) => max(a, min(b, v));
const LUZ3 = [-0.62, -0.68, 0.4]; // a mesma luz do jogo, com um pouco de frente

// ================================================================ Verme das Minas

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
  t.parte(Object.assign(forma, { caixa: [x - R * 1.8, y - R * 1.8, x + R * 1.8, y + R * 1.8] }), ROCHA, { tinta: 'K' });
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
function boca(t, [x, y, a], R, { fundo = 1, mole = 0, abre = 1, quebrados = [] } = {}) {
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
  dentes(12, 0.93, 0, 0.36, 3.8, 'БДЖ', 0.2);
  disco(0.56, -3, fundo ? 'դդե' : 'ել0', 'K'); dentes(9, 0.58, -2.8, 0.23, 2.9, 'ДДЖ', 0.6);
  disco(0.33, -4.6, fundo ? 'գգդ' : 'դդե', 'K'); if (fundo) disco(0.27, -5, 'աբբ', null);
  dentes(6, 0.36, -4.6, 0.13, 2.2, 'ЖЖЖ', 0.1);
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

function verme({ curva, base = [56, 122], raio = [22, 19.5, 21], passo = 10.6, bica = 0, aberta = null, caroco = null, cristais = [], minas = [], saltam = [], largura = 184, altura = 146, buraco = 34 }) {
  const t = new Tela(largura, altura); const L = passo;
  rombo(t, ...base, buraco, false);
  const p = espinha([[base[0], base[1] + 7], ...curva], L); const N = p.length - 1; const r = (i) => { const k = i / N; return (k < 0.5 ? misto(raio[0], raio[1], k * 2) : misto(raio[1], raio[2], k * 2 - 1)) + (caroco ? caroco[1] * Math.exp(-(((i - caroco[0]) / 1.3) ** 2)) : 0); };
  const ponto = (i, w) => { const [x, y, a] = p[i]; return [x - sin(a) * r(i) * w, y + cos(a) * r(i) * w]; };
    for (let i = 0; i < N; i++) {
    anel(t, p[i], r(i), L, i, caroco ? max(0, 1 - abs(i - caroco[0]) * 0.45) : 0);
    for (const [k, w, q] of minas) if (k === i) minerio(t, ponto(i, w), q);
    for (const [k, w, l, g] of cristais) if (k === i) tufo(t, ponto(i, w), p[i][2] - PI / 2 + g, l);
  }
  if (caroco) { // onde o barril estourou: uma placa caiu, a brasa aparece e a couraça trincou em volta
    const o = ponto(caroco[0], -0.2); const furo = (k) => poligono([[-7, -2], [-3, -6.4], [1, -4], [6, -5.4], [7.4, 1], [3, 5.6], [-1, 3.4], [-5.4, 5]].map(([u, v]) => [o[0] + u * k, o[1] + v * k]));
    for (const g of [-2.5, -0.5, 0.75, 2.3]) { let q = [o[0] + cos(g) * 6, o[1] + sin(g) * 5]; for (let k = 0; k < 3; k++) { const h = g + (acaso(g * 9 + k) - 0.5) * 1.5; const d = [q[0] + cos(h) * 4.6, q[1] + sin(h) * 4.6]; t.parte(capsula(q, d, 1.5 - k * 0.4), 'ККК'.replaceAll('К', 'K')); t.parte(capsula(q, d, 0.75 - k * 0.12), k < 2 ? 'բբբ' : 'գգգ'); q = d; } }
    t.parte(furo(1.12), 'KKK'); t.parte(furo(0.98), 'գգգ'); t.parte(furo(0.7), 'բբբ'); t.parte(furo(0.36), 'աաա');
  }
  const fim = p[N];
  if (aberta) boca(t, [fim[0] + cos(fim[2] + (aberta.vira ?? 0)) * 3, fim[1] + sin(fim[2] + (aberta.vira ?? 0)) * 3, fim[2] + (aberta.vira ?? 0)], aberta.R, aberta); else bico(t, fim, r(N) * 1.04, bica);
  // Nada do corpo passa por baixo da beira da frente
  for (let y = floor(base[1]); y < altura; y++) for (let x = 0; x < largura; x++) if (y > base[1] && ((x + 0.5 - base[0]) / buraco) ** 2 + ((y + 0.5 - base[1]) / (buraco * 0.27)) ** 2 > 1 && x < base[0] + buraco && x > base[0] - buraco - 4) t.m[y][x] = '.';
  rombo(t, ...base, buraco, true);
  for (const [i, [x, y, q]] of saltam.entries()) pedraSolta(t, [x, y], q, i + 2);
  acabar(t.m); return t;
}

// ================================================================ Poses

const PEDRAS = [[17, 100, 3.6], [14, 70, 2.2], [110, 100, 3.8], [116, 84, 2.6], [8, 112, 2.4], [101, 78, 2]];
const DORSO = [[3, -0.88, 13, -0.5], [5, -0.9, 19, -0.36], [8, -0.88, 15, -0.4]];
const VEIOS = [[1, -0.35, 3], [4, 0.05, 3.2], [6, -0.3, 2.8], [7, 0.05, 3.2], [9, -0.45, 2.8]];

/** Fumaça que sobe, sem contorno: [x, y, raio]. Três camadas do rolo inteiro, para virar uma massa só. */
function fumaca(t, tufos) {
  const camada = (cor, dx, dy, k) => { for (const [x, y, r] of tufos) { t.parte(elipse(x + dx * r, y + dy * r, r * k, r * k * 0.88), cor); t.parte(elipse(x + (dx + 0.75) * r, y + (dy + 0.35) * r, r * k * 0.66, r * k * 0.56), cor); t.parte(elipse(x + (dx - 0.7) * r, y + (dy + 0.3) * r, r * k * 0.7, r * k * 0.6), cor); } };
  camada('δδδ', 0.12, 0.16, 1.06); camada('γγγ', 0, 0, 0.95); camada('βββ', -0.12, -0.18, 0.72); for (const [x, y, r] of tufos) t.parte(elipse(x - r * 0.26, y - r * 0.4, r * 0.46, r * 0.3), 'ααα');
}
const brasas = (t, l) => { for (const [x, y, k] of l) { t.ponto(x, y, k ? 'ա' : 'բ'); if (k) { t.ponto(x + 1, y, 'բ'); t.ponto(x, y + 1, 'գ'); t.ponto(x + 1, y + 1, 'գ'); } else t.ponto(x, y + 1, 'գ'); } };
/** Aduela do barril, queimada numa ponta. */
function aduela(t, [x, y], g, l) {
  const d = [cos(g), sin(g)]; const n = [-d[1], d[0]]; const em = (u, v) => [x + d[0] * u + n[0] * v, y + d[1] * u + n[1] * v];
  t.parte(poligono([em(-l, -2), em(0, -3), em(l * 0.8, -2), em(l, 0.4), em(l * 0.7, 2), em(0, 1.6), em(-l, 2)], (px, py) => { const u = (px - x) * d[0] + (py - y) * d[1]; const v = (px - x) * n[0] + (py - y) * n[1]; return u > l * 0.55 ? 'k' : v < -0.6 ? 1 : 0; }), 'κNk', { tinta: 'K' });
  t.parte(capsula(em(-l * 0.4, -2.6), em(-l * 0.4, 2), 1), 'χχψ');
}

function vermeErgue() {
  const base = [66, 122]; const t = verme({ base, curva: [[34, 84], [42, 20], [92, 32]], bica: 46, cristais: DORSO, minas: VEIOS, saltam: PEDRAS });
  rachas(t, ...base, 36, 1); return sombrearChao(t.m, [base[0] + 6, base[1] + 4, 50, 9]);
}
function vermeBoca() {
  const base = [66, 122]; const t = verme({ base, curva: [[40, 80], [54, 18], [106, 50]], aberta: { R: 27, vira: -0.12 }, cristais: DORSO, minas: VEIOS, saltam: [[20, 98, 3.6], [18, 68, 2.2], [112, 104, 3.8], [122, 92, 2.4], [14, 112, 2.6], [104, 94, 2]] });
  rachas(t, ...base, 36, 1); return sombrearChao(t.m, [base[0] + 6, base[1] + 4, 50, 9]);
}
function vermeEngasga() {
  const base = [52, 106]; const t = verme({ base, largura: 214, altura: 130, curva: [[44, 50], [84, 32], [110, 74], [120, 92], [130, 92], [150, 84]], raio: [22, 20, 20], aberta: { R: 25, vira: -0.1, mole: 1, quebrados: ['12.2', '12.6', '12.9'] }, caroco: [6, 5], cristais: [[2, -0.86, 13, -0.5], [5, -0.9, 15, -0.42], [9, -0.88, 13, -0.4]], minas: [[1, -0.35, 3], [3, -0.1, 3], [8, -0.1, 3.2], [10, -0.4, 2.8]], saltam: [] });
  const s = new Tela(214, 130); aduela(s, [198, 108], -0.35, 8); aduela(s, [122, 119], 0.2, 7); acabar(s.m); t.parte((x, y) => { const c = s.m[floor(y)][floor(x)]; return c === '.' ? null : c; }, '');
  rachas(t, ...base, 36, 0.6);
  for (const [c, k] of [['դ', 1], ['գ', 0.78], ['բ', 0.5], ['ա', 0.24]]) { const q = (u, v) => [151 + u * 25 + v * 9 * k, 90 - u * 25 + v * 9 * k]; const l = 0.72 + k * 0.28; t.parte(poligono([q(0.02, 0), q(0.3 * l, -0.42), q(0.55 * l, -0.4), q(0.72 * l, -0.72), q(0.8 * l, -0.24), q(l, -0.1), q(0.78 * l, 0.2), q(0.84 * l, 0.62), q(0.55 * l, 0.42), q(0.26 * l, 0.4)]), c + c + c); } // a labareda que vira fumaça
  fumaca(t, [[186, 9, 2.6], [183, 15, 3.8], [186, 23, 5.4], [181, 31, 6.4], [185, 40, 7.4], [178, 49, 8], [181, 58, 7.4], [174, 66, 6.4]]);
  brasas(t, [[190, 62, 1], [162, 48, 1], [194, 38, 0], [164, 24, 1], [193, 20, 1], [186, 76, 1], [198, 52, 0], [192, 84, 0]]);
  return sombrearChao(t.m, [116, 114, 88, 8]);
}

// ================================================================ Titã de Magma

const MAGMA = 'աբգդ';
/** Lava viva numa peça comprida: o miolo é claro e a pele esfria para a beira, com ondas que correm para baixo. */
const lava = (a, b, r0, r1, quente = 0) => { const f = capsula(a, b, r0, r1); const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return Object.assign((x, y) => { if (f(x, y) === null) return null; const u = (x - a[0]) * d[0] + (y - a[1]) * d[1]; const v = (y - a[1]) * d[0] - (x - a[0]) * d[1]; const r = misto(r0, r1, preso(u / l, 0, 1)); const q = abs(v / r + sin(u * 0.34) * 0.22) - quente; return q < 0.22 ? 'ա' : q < 0.55 ? 'բ' : q < 0.9 ? 'գ' : 'դ'; }, { caixa: f.caixa }); };

/**
 * Placa de rocha: borda clara do lado da luz, borda escura do outro, e a lava batendo por baixo da beira de sombra.
 * folga: menor que 1 encolhe a placa e deixa a lava à mostra; maior que 1 fecha a crosta.
 */
function placa(t, pontos, { folga = 1, tom = 0, s = 1, brasa = true, foco = null } = {}) {
  const c = [0, 1].map((i) => pontos.reduce((v, p) => v + p[i], 0) / pontos.length); const q = pontos.map((p) => [c[0] + (p[0] - c[0]) * folga, c[1] + (p[1] - c[1]) * folga]);
  let area = 0; q.forEach((p, i) => { const o = q[(i + 1) % q.length]; area += p[0] * o[1] - o[0] * p[1]; }); const giro = Math.sign(area) || 1;
  const lados = q.map((p, i) => { const o = q[(i + 1) % q.length]; const l = hypot(o[0] - p[0], o[1] - p[1]) || 1; const n = [((o[1] - p[1]) / l) * giro, (-(o[0] - p[0]) / l) * giro]; const f = foco ? [foco[0] - (p[0] + o[0]) / 2, foco[1] - (p[1] + o[1]) / 2] : null; return { p, n, l, luz: n[0] * -0.5 + n[1] * -0.87, quente: f && (f[0] * n[0] + f[1] * n[1]) / (hypot(...f) || 1) > 0.45 }; });
  const tam = max(...q.map((p) => hypot(p[0] - c[0], p[1] - c[1]))); const b = max(1.3, 2.4 * s);
  t.parte(poligono(q, (x, y) => {
    let d = 1e9; let luz = 0; let quente = false; for (const k of lados) { const a = preso(((x - k.p[0]) * -k.n[1] + (y - k.p[1]) * k.n[0]) * giro, 0, k.l); const e = hypot(x - k.p[0] + k.n[1] * a * giro, y - k.p[1] - k.n[0] * a * giro); if (e < d) { d = e; luz = k.luz; quente = k.quente; } }
    if (quente && d < 2.2) return d < 1.1 ? 'գ' : 'դ'; // esta beira olha para o coração
    let v; if (d < b && luz > 0.25) v = 0; else if (d < b && luz < -0.25) { if (brasa && d < 1.05) return 'դ'; v = 3; } else v = ((x - c[0]) * 0.62 + (y - c[1]) * 0.78) / tam < 0.08 ? 1 : 2;
    return ROCHA[preso(v + tom, 0, 3)];
  }), ROCHA, { tinta: 'ե' });
}

/** Coluna de basalto, de seis lados: é o que faz os ombros dele. */
function coluna(t, [x, y], g, h, w, tom = 0) {
  const d = [sin(g), -cos(g)]; const n = [cos(g), sin(g)]; const em = (u, v) => [x + n[0] * u + d[0] * v, y + n[1] * u + d[1] * v]; const a = w * 0.34;
  t.parte(poligono([em(-w, 0), em(-w, h), em(w, h), em(w, 0), em(0, -2)], (px, py) => { const u = ((px - x) * n[0] + (py - y) * n[1]) / w; const v = (px - x) * d[0] + (py - y) * d[1]; if (v < 1.6) return 'դ'; return ROCHA[preso((u < -0.42 ? 1 : u < 0.36 ? 2 : 3) + tom, 0, 3)]; }), ROCHA, { tinta: 'K' });
  t.parte(poligono([em(-w, h), em(-w * 0.45, h + a), em(w * 0.5, h + a), em(w, h), em(w * 0.5, h - a), em(-w * 0.45, h - a)], tom ? 0 : 1), ROCHA, { tinta: tom ? null : 'ը' });
}

/** Pontos em relação ao meio do chão, na altura do titã grande; "s" encolhe tudo junto. folga separa as placas, calor acende o peito. */
function tita({ largura, altura, chao, meio, s, folga, calor, quadril, peito, cabeca, giro = 0, ombros, cotovelos, maos, joelhos, pes, punho = [0, 0], boca = 0, pinga = [], poca, colunas = 1 }) {
  const t = new Tela(largura, altura); const no = ([x, y]) => [meio + x * s, chao + y * s]; const P = (o) => ({ folga: folga * (o?.f ?? 1), s, tom: o?.tom ?? 0 });
  /** Placas presas num membro: k ao comprido (0 a 1), v de lado (-1 a 1, sempre da esquerda para a direita da tela). */
  const presas = (a, b, r0, r1, lista, tom) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let n = [-d[1], d[0]]; if (n[0] < 0) n = [-n[0], -n[1]]; for (const pts of lista) placa(t, pts.map(([k, v]) => { const r = misto(r0, r1, k); return [a[0] + d[0] * l * k + n[0] * v * r, a[1] + d[1] * l * k + n[1] * v * r]; }), P({ tom })); };
  const L = (a, b, r0, r1, q) => t.parte(lava(a, b, r0 * s, r1 * s, q), MAGMA, { tinta: 'K' });
  // A poça em que ele anda: o rio que se levantou
  if (poca) { const [px, py, rx, ry] = poca; const beira = (x, y) => { const g = atan2((y - chao - py) / ry, (x - meio - px) / rx); return hypot((x - meio - px) / rx, (y - chao - py) / ry) / (1 + sin(g * 5 + 1) * 0.06 + sin(g * 3) * 0.05); }; t.parte((x, y) => { const d = beira(x, y); return d > 1 ? null : d > 0.88 ? 'ե' : d > 0.7 ? 'դ' : sin(x * 0.16 + sin(y * 0.9) * 2) > 0.35 && floor(y) % 3 === 0 ? 'բ' : 'գ'; }, MAGMA); }

  const perna = (i) => {
    const longe = i === 1; const tom = longe ? 1 : 0; const q = no([quadril[0] + (longe ? 11 : -11), quadril[1] + 4]); const j = no(joelhos[i]); const p = no(pes[i]);
    L(q, j, 12.5, 10.5); L(j, [p[0], p[1] - 14 * s], 10.5, 12.5);
    presas(q, j, 12.5 * s, 10.5 * s, [[[0.05, -1.15], [0.85, -1.25], [1.05, -0.2], [0.7, 0.35], [0.1, 0.1]], [[0.2, 0.45], [0.8, 0.6], [0.9, 1.15], [0.15, 1.2]]], tom);
    const x = (u, v) => [p[0] + u * s, p[1] + v * s];
    placa(t, [x(-16, -11), x(-7, -17), x(1, -15), x(0, -8), x(-9, -5), x(-17, -4)], P({ tom })); placa(t, [x(3, -15), x(11, -14), x(15, -6), x(6, -7)], P({ tom: 1 }));
    placa(t, [x(-18, -4), x(-10, -7), x(-3, -6), x(-3, 1), x(-18, 1)], P({ tom, f: 1.05 })); placa(t, [x(-1, -7), x(10, -7), x(18, -3), x(19, 1), x(-1, 1)], P({ tom: 1, f: 1.05 }));
    const y = [j[0] + (longe ? 1 : -1) * s, j[1]]; placa(t, [[-10, -5], [-3, -10], [7, -9], [11, 0], [4, 8], [-7, 7]].map(([u, v]) => [y[0] + u * s, y[1] + v * s]), P({ tom })); // joelho
  };
  const braco = (i) => {
    const longe = i === 1; const tom = longe ? 1 : 0; const o = no(ombros[i]); const c = no(cotovelos[i]); const m = no(maos[i]);
    L(o, c, 11.5, 9.5); L(c, m, 9.5, 12);
    presas(o, c, 11.5 * s, 9.5 * s, [[[0.05, -1.2], [0.7, -1.2], [0.9, -0.1], [0.15, 0]], [[0.15, 0.25], [0.85, 0.15], [0.75, 1.15], [0.2, 1.2]]], tom);
    presas(c, m, 10 * s, 12.5 * s, [[[0.02, -1.15], [0.36, -1.3], [0.42, -0.1], [0.08, 0]], [[0.46, -1.3], [0.86, -1.15], [0.82, 0.2], [0.5, 0.1]], [[0.1, 0.25], [0.56, 0.35], [0.7, 1.15], [0.12, 1.2]]], tom);
    const w = (u, v) => [o[0] + u * s, o[1] + v * s]; if (!longe) placa(t, [w(-13, 1), w(-11, -9), w(-3, -14), w(8, -11), w(11, -1), w(6, 9), w(-6, 11)], P({ tom, f: calor ? 0.95 : 1 })); // ombro
    // Punho: um bloco com o dorso inteiro e três dedos dobrados
    const g = punho[i]; const em = (u, v) => [m[0] + (u * cos(g) - v * sin(g)) * s, m[1] + (u * sin(g) + v * cos(g)) * s];
    t.parte(poligono([em(-13, -10), em(-5, -15), em(10, -14), em(17, -7), em(17, 8), em(9, 14), em(-8, 14), em(-14, 6)], (x, y) => { const d = hypot(x - m[0], y - m[1]) / (15 * s); return d < 0.35 ? 'ա' : d < 0.75 ? 'բ' : 'գ'; }), MAGMA, { tinta: 'K' });
    placa(t, [em(-14, -10), em(-5, -16), em(4, -15), em(3, -1), em(-5, 3), em(-15, 1)], P({ tom })); placa(t, [em(-14, 4), em(-5, 6), em(2, 2), em(3, 13), em(-7, 15)], P({ tom: 1 }));
    placa(t, [em(6, -15), em(14, -13), em(18, -6), em(7, -6)], P({ tom })); placa(t, [em(6, -4), em(18, -4), em(19, 4), em(6, 4)], P({ tom: tom ? 1 : 0 })); placa(t, [em(6, 6), em(18, 6), em(14, 13), em(6, 14)], P({ tom: 1 }));
  };

  braco(1); perna(1); perna(0);
  // Tronco: um barril de lava que alarga até os ombros; o calor sai do coração
  const lean = atan2(peito[0] - quadril[0], quadril[1] - peito[1]); const doPeito = (u, v) => no([peito[0] + u * cos(lean) - v * sin(lean), peito[1] + u * sin(lean) + v * cos(lean)]); const doQuadril = (u, v) => no([quadril[0] + u, quadril[1] + v]);
  const cor = doPeito(3, 4);
  // Colunas das costas e dos ombros
  const cols = (l) => { for (const [u, v, g, h, w, tom] of l) coluna(t, doPeito(u, v), g + lean, h * s * colunas, w * s, tom); };
  cols([[-10, -12, -0.14, 17, 5, 1], [22, -12, 0.16, 16, 5, 1], [30, -11, 0.26, 21, 5.4, 1]]);
  t.parte(poligono([doPeito(-34, -14), doPeito(-14, -19), doPeito(20, -19), doPeito(38, -14), doPeito(37, 2), doPeito(24, 16), doQuadril(17, -6), doQuadril(19, 6), doQuadril(8, 13), doQuadril(-8, 13), doQuadril(-20, 6), doQuadril(-17, -6), doPeito(-24, 16), doPeito(-36, 2)], (x, y) => { const d = hypot(x - cor[0], (y - cor[1]) * 0.8) / s - calor * 7 + sin(atan2(y - cor[1], x - cor[0]) * 6) * 1.6; return d < 5 ? 'ա' : d < 15 ? 'բ' : d < 27 ? 'գ' : 'դ'; }), MAGMA, { tinta: 'K' });
  cols([[-38, -7, -0.46, 14, 5.4, 0], [-31, -10, -0.32, 23, 6, 0], [-20, -12, -0.2, 18, 6, 0]]);
  for (const [pts, o] of [
    [[[-37, -13], [-24, -19], [-11, -17], [-7, -6], [-12, 8], [-25, 10], [-38, 1]], { foco: 1 }], [[[17, -17], [31, -18], [39, -10], [37, 3], [26, 10], [15, 6], [11, -6]], { tom: 0, foco: 1 }],
    [[[-10, -20], [6, -21], [15, -19], [8, -12], [1, -9], [-5, -13]], { tom: 1 }], // gola
  ]) placa(t, pts.map(([u, v]) => doPeito(u, v)), { ...P(o), foco: o.foco && calor ? cor : null });
  for (const [pts, o] of [[[[-19, -16], [-6, -14], [-5, -5], [-17, -5]], { tom: 0 }], [[[8, -14], [20, -16], [18, -5], [7, -5]], { tom: 1 }], [[[-21, -2], [-6, -3], [-5, 9], [-14, 14], [-21, 8]], { tom: 0 }], [[[7, -3], [21, -2], [21, 8], [14, 14], [6, 9]], { tom: 1 }], [[[-7, 5], [7, 5], [9, 13], [1, 20], [-7, 14]], { tom: 0 }], ...(calor ? [] : [[[[-8, -28], [8, -26], [7, -13], [1, -6], [-7, -12]], { tom: 0 }], [[[-6, -8], [6, -7], [6, 5], [-5, 5]], { tom: 1 }]])]) placa(t, pts.map(([u, v]) => doQuadril(u, v)), { ...P(o), foco: calor && pts[0][1] < 0 ? cor : null });
  if (calor) for (const [u, v, r] of [[-9, 10, 3], [9, 13, 2.6], [-2, 16, 2.2]]) { const q = doPeito(u, v); placa(t, [[q[0] - r, q[1]], [q[0] - r * 0.3, q[1] - r], [q[0] + r, q[1] - r * 0.4], [q[0] + r * 0.6, q[1] + r], [q[0] - r * 0.5, q[1] + r * 0.9]], { s: 0.5 }); } // lascas da crosta boiando no peito

  // Cabeça: elmo de pedra afundado na gola, dois olhos e uma mandíbula
  const c = no(cabeca); const h = (u, v) => [c[0] + (u * cos(giro) - v * sin(giro)) * s, c[1] + (u * sin(giro) + v * cos(giro)) * s]; const q = boca * 5;
  t.parte(poligono([h(-10, -4), h(12, -4), h(11, 7 + q), h(3, 13 + q), h(-8, 9 + q)], (x, y) => (y > c[1] + 6 * s ? (abs(x - c[0] - 3 * s) < 4 * s ? 'բ' : 'գ') : 'K')), MAGMA, { tinta: 'K' });
  placa(t, [h(-10, 5 + q), h(-4, 7 + q), h(8, 7 + q), h(12, 4 + q), h(10, 11 + q), h(4, 15 + q), h(-6, 12 + q)], { s: s * 0.7, brasa: false }); // mandíbula
  placa(t, [h(-8, 2), h(3, 3), h(13, 2.6), h(12, 6), h(3, 7), h(-7, 7)], { s: s * 0.5, brasa: false, tom: 1 }); // maçãs do rosto
  for (const [u, w] of [[-0.4, 3.2], [8.4, 2.7]]) t.parte(poligono([h(u - w, -2.6 + (u > 3 ? 1.6 : 0)), h(u + w, -2.6 + (u > 3 ? 0 : 1.8)), h(u + w * 0.6, 2), h(u - w * 0.6, 2)], 1), 'Gաա');
  placa(t, [h(-13, 4), h(-13, -7), h(-6, -14), h(5, -14), h(13, -8), h(14, -4), h(4, -0.6), h(-5, -4), h(-8, 4)], { s: s * 0.7, brasa: false });
  t.parte(capsula(h(-2, -13), h(2, -4), 0.8 * max(0.8, s)), calor > 0.5 ? 'բգգ' : 'դդդ'); // risca de lava na testa

  braco(0);
  for (const [x, y, l, r] of pinga) { const a = no([x, y]); const b = [a[0], a[1] + l * s]; t.parte(capsula(a, b, r * 0.62 * s, r * 0.5 * s), 'բգդ'); t.parte(elipse(b[0], b[1], r * s, r * 1.35 * s), 'աբգ'); }
  acabar(t.m); return t;
}

const PEQUENO = { largura: 112, altura: 84, chao: 74, meio: 54, s: 0.7, folga: 1.08, calor: 0, colunas: 0.7, quadril: [-2, -32], peito: [4, -56], cabeca: [18, -62], giro: 0.12, ombros: [[-27, -59], [36, -58]], cotovelos: [[-43, -38], [51, -36]], maos: [[-35, -14], [49, -14]], joelhos: [[-18, -18], [18, -19]], pes: [[-16, 0], [18, -2]], punho: [0.1, -0.1], poca: [2, 1, 42, 5.4] };
const GRANDE = { largura: 176, altura: 136, chao: 122, meio: 80, s: 0.87, folga: 0.87, calor: 1, quadril: [-4, -42], peito: [2, -70], cabeca: [15, -86], giro: 0.1, ombros: [[-32, -80], [39, -80]], cotovelos: [[-54, -95], [63, -92]], maos: [[-42, -121], [69, -119]], joelhos: [[-29, -23], [24, -24]], pes: [[-31, 0], [30, -2]], punho: [0.3, 0.1], boca: 1, poca: [0, 1, 68, 8.4], pinga: [[-56, -83, 9, 2], [66, -80, 10, 2], [58, -78, 4, 1.4]] };

function titaGrande() {
  const t = tita(GRANDE); brasas(t, [[22, 44, 1], [70, 18, 1], [100, 10, 0], [116, 28, 1], [14, 70, 0], [154, 60, 1], [88, 24, 0], [24, 92, 1], [146, 88, 0]]); return sombrearChao(t.m, [82, 124, 78, 10.4]);
}
const titaPequeno = () => sombrearChao(tita(PEQUENO).m, [54, 75, 46, 6.4]);

export function quadros() {
  return { verme_ergue: vermeErgue(), verme_boca: vermeBoca(), verme_engasga: vermeEngasga(), tita_pequeno: titaPequeno(), tita_grande: titaGrande() };
}
