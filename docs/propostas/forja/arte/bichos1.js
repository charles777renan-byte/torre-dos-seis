// Bichos da Forja, primeira leva: Kobold, Barril Vivo, Salamandra e Slime de Magma.
// Cada um é uma função de fase (f, o passo) mais a pose, com peças articuladas: serve de base para os quadros da animação.
import { Tela, capsula, elipse, poligono } from '../src/arte/boneco.js';
import { acabar, sombrearChao } from '../src/arte/geleiras.js';

const { sin, cos, abs, floor, max, min, sqrt, hypot, PI } = Math;
const misto = (a, b, k) => a + (b - a) * k;
const COURO = 'ժիլ'; const COURO_LONGE = 'իլ0'; const VENTRE = 'П8ժ'; const LATAO = 'հձղ'; const GARRA = 'БДЖ';
const FERRO = 'φχψ'; const ROCHA = 'զէը';
/** Uma forma cortada por uma condição: pinta só onde "vale(x, y)". */
const corte = (forma, vale) => Object.assign((x, y) => { const v = forma(x, y); return v === null || !vale(x, y) ? null : v; }, { caixa: forma.caixa });
/** Põe a origem em o e gira: em(u, v) */
const eixos = (o, g) => (u, v) => [o[0] + u * cos(g) - v * sin(g), o[1] + u * sin(g) + v * cos(g)];
const fim = (t, chao) => sombrearChao(acabar(t.m), chao);

/** Chama em gota: larga embaixo, ponta que deita para o lado de "vento". Do miolo claro para a beira laranja. */
function chama(t, [x, y], alto, largo, vento = 0, tinta = 'K') {
  t.parte(Object.assign((px, py) => {
    const k = (y - py) / alto; if (k < 0 || k > 1) return null;
    const m = largo * sqrt(min(1, k * 4 + 0.2)) * (1 - k) ** 0.75; const u = abs(px - x - vento * k * k);
    if (u > m && u > 0.5) return null;
    return u < m * 0.55 && k < 0.5 ? 'ա' : u < m * 0.85 && k < 0.78 ? 'բ' : 'գ';
  }, { caixa: [x - largo - abs(vento) - 1, y - alto - 1, x + largo + abs(vento) + 1, y + 1] }), 'աբգ', { tinta });
}

// ---------------------------------------------------------------- Kobold

/** Capacete de latão com a vela. "o" é o centro da aba; g é a inclinação. */
function capacete(t, o, g, vento) {
  const em = eixos(o, g);
  t.parte(capsula(em(0, -4), em(0, -7.6), 1.7, 1.6), 'wБД', { tinta: 'K', cortes: [0.1, -0.5] }); // vela
  const p = em(0, -8.8); chama(t, p, 7, 2.5, vento);
  t.parte(corte(elipse(...em(0, 0), 6.2, 5.2, g), (x, y) => -(x - o[0]) * sin(g) + (y - o[1]) * cos(g) < 0.4), LATAO, { tinta: 'K', cortes: [0.3, -0.35] });
  t.parte(capsula(em(-6.4, 0.3), em(7.2, 0.3), 0.95), LATAO, { tinta: 'K', cortes: [0, -0.8] }); // aba
  t.parte(capsula(em(-3, -2.6), em(-1.8, -3.6), 0.7), 'YYY');
}

/** Mão de cavar: uma pá de couro com três garras. dir: para onde as garras apontam. */
function manzorra(t, m, dir, longe, aberta = 0) {
  const r = 3.4 + aberta * 0.3; const abre = 0.52 + aberta * 0.3;
  for (const d of [-1, 0, 1]) {
    const a = dir + d * abre; const b = [m[0] + cos(a) * (r - 1), m[1] + sin(a) * (r - 1)]; const l = 3.4 + aberta * 1.8;
    t.parte(capsula(b, [b[0] + cos(a) * l, b[1] + sin(a) * l], 1.3, 0.6), longe ? 'ДЖЖ' : 'wБД', { tinta: 'K' });
  }
  t.parte(elipse(m[0], m[1], r + 0.4, r), longe ? COURO_LONGE : COURO, { tinta: 'K' });
}

/** salta: esticado no ar, de garras abertas, com a cova embaixo. Sem nada, anda curvado com as mãos quase no chão. */
function kobold(f, { salta = 0 } = {}) {
  const t = new Tela(52, salta ? 60 : 48); const chao = salta ? 53 : 42;
  const x = salta ? 24 : 23; const y = chao - (salta ? 19.6 : 10) + abs(cos(f)) * 0.8; const g = salta ? -0.08 : 0.06;
  const hx = x + 2.6 - salta * 0.6; const hy = y - 8 + sin(f * 2) * 0.4 - salta;
  if (salta) { // a cova: borda de terra, fundo escuro
    t.parte(elipse(x - 2, chao, 13, 3.6), 'ΓΔΛ', { tinta: 'K', cortes: [0.2, -0.6] }); t.parte(elipse(x - 2, chao - 0.4, 9.4, 2), '000', { tinta: null });
  }
  const perna = (s, longe) => {
    const o = [x + s * 2.4 - (salta ? 0 : 1.6), y + 3.6]; const pe = salta ? [x + s * 5 - 1, y + 9.4 + s * 1.2] : [o[0] + sin(f) * s * 4.4, chao - 1.4 - max(0, cos(f) * s) * 2.6];
    t.parte(capsula(o, pe, 2.4, 1.7), longe ? COURO_LONGE : COURO, { tinta: 'K' });
    t.parte(elipse(pe[0] + (salta ? -0.4 : 1.4), pe[1] + 0.2 + salta, 3, 1.7, salta ? 1.2 : 0), longe ? COURO_LONGE : COURO, { tinta: 'K' });
  };
  // Rabo de lagarto
  const q = salta ? [[x - 3, y + 4], [x - 9, y + 8], [x - 14, y + 7]] : [[x - 3, y + 2.6], [x - 9, y + 3], [x - 13.6, y - 1 + sin(f) * 1.2]];
  t.parte(capsula(q[0], q[1], 2.6, 1.8), COURO, { tinta: 'K' }); t.parte(capsula(q[1], q[2], 1.8, 0.7), COURO, { tinta: 'K' });
  perna(1, true);
  const ml = salta ? [x + 13.4, y - 1.6] : [x + 12 - sin(f) * 2, y + 1.6 - max(0, -cos(f)) * 1.6];
  t.parte(capsula([x + 3, y - 2], ml, 1.8), COURO_LONGE, { tinta: 'K' }); manzorra(t, ml, salta ? -0.75 : 1.1, true, salta);
  // Corpo: colete escuro aberto sobre a barriga clara
  const corpo = elipse(x, y + 0.4, 5.4, 6, g);
  t.parte(corpo, 'ΔΛk', { tinta: 'K' }); t.parte(corte(corpo, (px, py) => px > x + 0.6 && py > y - 4), VENTRE, { cortes: [0.1, -0.5] });
  perna(-1, false);
  const em = eixos([hx, hy], g); const bat = sin(f) * 0.1;
  /** Orelha: folha comprida; o lado de dentro é escuro. */
  const orelha = (o, a, l, w, longe, dentro) => {
    const v = [cos(a), sin(a)]; const n = [-v[1], v[0]]; const p = (u, k) => [o[0] + v[0] * u + n[0] * k * w, o[1] + v[1] * u + n[1] * k * w];
    t.parte(poligono([p(0, 0.7), p(l * 0.4, 1), p(l, 0.1), p(l * 0.45, -0.9), p(0, -0.7)], 0.6), longe ? COURO_LONGE : COURO, { tinta: 'K' });
    t.parte(poligono([p(1, 0.5 * dentro), p(l * 0.42, 0.62 * dentro), p(l * 0.82, 0.1), p(l * 0.42, -0.2 * dentro), p(1, -0.2 * dentro)], 0), longe ? '000' : 'լլլ');
  };
  orelha(em(3.4, -1.4), salta ? -0.62 : -0.42 - bat, 11.5, 2.6, true, 1);
  // Cabeça: focinho curto e largo
  t.parte(elipse(...em(0, 0), 6.2, 5.5, g), COURO, { tinta: 'K', cortes: [0.1, -0.55] });
  if (salta) { t.parte(capsula(em(2.6, 4), em(6.6, 5.4), 1.8, 1.4), VENTRE, { tinta: 'K' }); t.parte(capsula(em(3, 3.4), em(7, 4.2), 1), '000'); }
  const foc = capsula(em(3.2, 1.9), em(6.6, 2.1), 2.7, 2.3);
  t.parte(foc, COURO, { cortes: [-0.05, -0.9] });
  t.ponto(...em(8, 0.8), 'K'); t.ponto(...em(8, 1.4), 'K');
  for (const u of [2, 3, 4, 5, 6, 7]) t.ponto(...em(u, 3.7), '0');
  for (const u of [4, 6.4]) t.ponto(...em(u, 4.5), 'w');
  // Olhos grandes de quem vive no escuro
  t.parte(elipse(...em(1.4, -0.3), 2.4, 2.3), 'KKK'); t.parte(elipse(...em(1.5, 0), 1.6, 1.5), 'LLL'); t.ponto(...em(2.1, -0.4), 'K'); t.ponto(...em(2.1, 0.5), 'K');
  t.parte(elipse(...em(6, -0.4), 1.4, 1.9), 'KKK'); t.ponto(...em(5.8, -0.4), 'L'); t.ponto(...em(5.8, 0.5), 'L');
  orelha(em(-3.6, -0.6), PI + (salta ? 0.5 : 0.24) + bat, 14.5, 3.2, false, -1);
  capacete(t, em(-0.6, -3.8), g - 0.12, salta ? -1.6 : -1.4 - sin(f));
  // Braço de perto
  const mp = salta ? [x - 11.6, y + 0.6] : [x + 3 + sin(f) * 2.4, y + 3.4 - max(0, cos(f)) * 1.4];
  t.parte(capsula([x - 2.6, y - 1.6], mp, 1.9), COURO, { tinta: 'K' }); manzorra(t, mp, salta ? PI + 0.8 : 1.4, false, salta);
  if (salta) for (const [a, b, r] of [[6, 49, 1.9], [36, 48, 1.9], [31, 50.4, 1.4], [41, 45, 1.2], [4, 44, 1.1]]) t.parte(elipse(a, b, r, r * 0.85), 'ΓΔΛ', { tinta: 'K' });
  return fim(t, salta ? [x - 2, chao + 0.6, 17, 4.4] : [24, chao + 0.6, 12, 2.4]);
}

/** Debaixo da terra: o montinho que anda, com a chama e a ponta das orelhas de fora. */
function koboldCava(f) {
  const t = new Tela(50, 42); const chao = 36; const x = 26;
  const TERRA = 'ΓΔΛ';
  // Poeira atrás e dos lados
  for (const [a, b, r] of [[6, 31, 2.6], [10.6, 28.4, 3], [3.6, 34, 1.8], [41.4, 32, 2.4], [45, 34.4, 1.6]]) t.parte(elipse(a, b + sin(f + a) * 0.5, r, r * 0.86), 'αΓΔ', { tinta: null, cortes: [0.3, -0.5] });
  // Orelhas e chama saem do alto
  for (const s of [-1, 1]) t.parte(poligono([[x + s * 3.4, 26], [x + s * 10 - 2.6, 15.6], [x + s * 7.6, 27]], s < 0 ? 1 : 0), COURO, { tinta: 'K' });
  t.parte(capsula([x, 25], [x, 19], 1.8, 1.6), 'wБД', { tinta: 'K', cortes: [0.1, -0.5] }); chama(t, [x, 18.4], 9, 2.9, -1.6 - sin(f));
  // Monte
  t.parte((px, py) => {
    const u = (px - x) / 16; if (abs(u) > 1 || py > chao) return null; const topo = chao - 12.6 * cos(u * PI * 0.5) ** 0.8 + sin(px * 1.3) * 0.5; if (py < topo) return null;
    return u < -0.1 - (py - topo) * 0.02 && py - topo < 5 ? 1 : u > 0.45 || py - topo > 9 ? -1 : 0;
  }, TERRA, { tinta: 'K' });
  const racha = (p) => { for (let i = 1; i < p.length; i++) t.parte(capsula(p[i - 1], p[i], 0.55), '000'); };
  racha([[x + 1, 25], [x - 1, 28], [x + 1.6, 31], [x, 35]]); racha([[x - 1, 28], [x - 6, 30], [x - 9, 34]]); racha([[x + 1.6, 31], [x + 6, 31], [x + 9, 34.4]]);
  // Torrões empurrados
  for (const [a, b, r] of [[x - 15, 35, 2.2], [x + 14.4, 34.6, 2.4], [x - 9.4, 25.4, 1.6], [x + 10, 25, 1.5], [x + 7, 36.4, 1.9], [x - 6, 36.6, 1.7]]) t.parte(elipse(a, b, r, r * 0.8), TERRA, { tinta: 'K' });
  return fim(t, [x, 37, 19, 2.6]);
}

// ---------------------------------------------------------------- Barril Vivo

function barril(f, { aceso = 0 } = {}) {
  const t = new Tela(46, 48); const chao = 42;
  const g = aceso ? 0.3 : sin(f) * 0.07; const x = 21 + aceso * 2; const y = chao - 13.6 - abs(cos(f)) * (0.6 + aceso * 1.4);
  const em = eixos([x, y], g); const loc = (px, py) => [(px - x) * cos(g) + (py - y) * sin(g), -(px - x) * sin(g) + (py - y) * cos(g)];
  // Perninhas tortas: joelho para fora
  const perna = (s, longe) => {
    const o = em(s * 3.8, 7); const pe = [x + s * 4.2 - aceso * 3 + sin(f) * s * (3 + aceso * 4), chao - 1.6 - max(0, cos(f) * s) * (2.4 + aceso * 2)]; const j = [(o[0] + pe[0]) / 2 + s * 2, (o[1] + pe[1]) / 2 + 0.6];
    t.parte(capsula(o, j, 1.6), longe ? 'λN0' : 'κλN', { tinta: 'K' }); t.parte(capsula(j, pe, 1.5), longe ? 'λN0' : 'κλN', { tinta: 'K' });
    t.parte(elipse(pe[0] + 1.2, pe[1] + 0.2, 3, 1.8), longe ? 'χψψ' : FERRO, { tinta: 'K' });
  };
  perna(1, true); perna(-1, false);
  const A = 8; const larg = (v) => 6.9 + 2.3 * cos((v / A) * 1.35);
  const caixa = [x - 14, y - 14, x + 14, y + 14];
  const forma = (fn) => Object.assign((px, py) => { const [u, v] = loc(px, py); const l = larg(max(-A, min(A, v))); const n = u / l; const arco = 1.9 * sqrt(max(0, 1 - n * n)); return abs(n) > 1 || v < -A - arco || v > A + arco * 0.8 ? null : fn(n, v, arco, u); }, { caixa });
  // Tábuas
  t.parte(forma((n, v, arco) => {
    const a = Math.asin(max(-1, min(1, n))) / (PI / 2); const k = (a + 1) * 2.5; const w = k - floor(k);
    if (w < 0.17 && floor(k) > 0 && v > -A + arco) return aceso ? (abs(v) < 5 && abs(n) < 0.8 ? 'ա' : 'բ') : 'N';
    return n < -0.45 ? 1 : n < 0.42 ? 0 : -1;
  }), aceso ? 'κλN' : 'ικλ', { tinta: 'K' });
  // Tampa, vista de cima
  t.parte(elipse(...em(0, -A), larg(A) - 0.2, 2.1, g), aceso ? 'բգդ' : 'λλN', { tinta: '9', cortes: [2, -0.4] });
  // Aros de ferro, curvos como a barriga do barril
  for (const c of [-5.6, 6.2]) t.parte(forma((n, v, arco) => (v > c + arco * 0.7 - 1.2 && v < c + arco * 0.7 + 1.2 ? (n < -0.35 ? 1 : n < 0.45 ? 0 : -1) : null)), FERRO, { tinta: '0' });
  for (const c of [-5.6, 6.2]) for (const u of [-3.4, 4]) t.ponto(...em(u, c + 1.2), 'w');
  // A fresta dos olhos: uma tábua lascada
  t.parte(poligono([em(-5.6, -3.8), em(-1, -2.4), em(2, -1.4), em(4.8, -2.4), em(8.6, -3.8), em(8.2, 2), em(5, 3), em(-1, 3), em(-5.2, 2.2)], 0), 'KKK', { tinta: 'N' });
  const olho = aceso ? 'ա' : 'y';
  t.parte(poligono([em(-4.4, -2.8), em(1, 0.2), em(0.6, 1.8), em(-3.2, 1.8)], 0), olho.repeat(3)); t.parte(poligono([em(7.8, -2.6), em(3.4, 0.2), em(3.8, 1.8), em(6.8, 1.8)], 0), olho.repeat(3));
  // Pavio
  const p0 = em(0, -A - 0.4); const p = aceso ? [p0, [p0[0] - 2.4, p0[1] - 3], [p0[0] - 6, p0[1] - 4]] : [p0, [p0[0] + 0.4, p0[1] - 3.6], [p0[0] + 3.4, p0[1] - 5.4], [p0[0] + 5.6, p0[1] - 3.8]];
  for (let i = 1; i < p.length; i++) t.parte(capsula(p[i - 1], p[i], 1.05), GARRA, { tinta: 'K' });
  if (aceso) {
    const [a, b] = p.at(-1);
    for (const [d, l] of [[0, 4.6], [PI / 2, 4], [PI, 5.4], [-PI / 2, 5]]) t.parte(poligono([[a + cos(d + PI / 2) * 1.5, b + sin(d + PI / 2) * 1.5], [a + cos(d) * l, b + sin(d) * l], [a - cos(d + PI / 2) * 1.5, b - sin(d + PI / 2) * 1.5]], 0), 'բբբ', { tinta: 'K' });
    t.parte(elipse(a, b, 2.7, 2.7), 'ա'.repeat(3)); t.parte(elipse(a, b, 1.5, 1.5), 'www');
  }
  const m = fim(t, [x - 1, 42.6, 10, 2.3]);
  if (aceso) { const [a, b] = p.at(-1); for (const [d, e, c] of [[-7, -3, 'ա'], [-9, 1, 'բ'], [-6, 5, 'ա'], [-4, -7, 'բ'], [4, -6, 'ա']]) { const i = floor(a + d); const j = floor(b + e); if (m[j]?.[i] === '.') m[j][i] = c; } }
  return m;
}

// ---------------------------------------------------------------- Salamandra

/** Rasteira: a espinha é uma corrente em S, da cauda à cabeça. rastro: a cauda desce e risca fogo no chão. */
function salamandra(f, { rastro = 0 } = {}) {
  const t = new Tela(60, 42); const chao = 35;
  const N = 12; const pts = []; const raio = [2, 2.5, 3, 3.6, 4.4, 5.2, 5.8, 6, 5.7, 5.2, 4.8, 5, 5];
  for (let i = 0; i <= N; i++) { const k = i / N; const sobe = rastro ? 0 : max(0, 0.34 - k) * 26; pts.push([13.6 + k * 32, 27.2 + sin(f + k * 5.4) * 3.2 * (1 - k * 0.5) - sobe + rastro * max(0, 0.36 - k) * 12]); }
  const pata = (i, s, fase, longe) => {
    const [a, b] = pts[i]; const o = [a, b + 1.4]; const pe = [a + sin(f + fase) * 4 + (longe ? 3.4 : 0.6), chao - (longe ? 2.4 : 1) - max(0, cos(f + fase)) * 1.4];
    const j = [(o[0] + pe[0]) / 2 - 2, (o[1] + pe[1]) / 2 + 0.6];
    t.parte(capsula(o, j, 2.2, 1.9), longe ? 'էըթ' : ROCHA, { tinta: 'K' }); t.parte(capsula(j, pe, 1.9, 1.6), longe ? 'էըթ' : ROCHA, { tinta: 'K' });
    for (const d of [-0.5, 0.3, 1.1]) t.parte(capsula(pe, [pe[0] + cos(d) * 2.8, pe[1] + sin(d) * 1.6], 0.75), longe ? 'էըը' : 'զէէ', { tinta: null });
  };
  // Fogo da cauda (e o rastro)
  const [qx, qy] = pts[0];
  if (rastro) for (const [a, h, l] of [[2.6, 4, 1.6], [6.4, 8, 2.6], [18.6, 6, 2]]) chama(t, [a, chao + 0.6], h, l, -1.6);
  pata(10, -1, 0.4, true); pata(5, -1, 3.4, true);
  const partes = pts.map(([a, b], i) => elipse(a, b, raio[i], raio[i] * 0.86));
  const acha = (px, py) => { let m = 0; let d = 9; pts.forEach(([a, b], i) => { const k = hypot(px - a, (py - b) / 0.86) / raio[i]; if (k < d) { d = k; m = i; } }); return [m, d]; };
  t.parte((px, py) => {
    if (!partes.some((q) => q(px, py) !== null)) return null;
    const [i] = acha(px, py); const v = (py - pts[i][1]) / (raio[i] * 0.86);
    if (v > 0.4 && i > 2 && i < 11) return v > 0.78 || v < 0.52 ? 'գ' : i > 4 && i < 9 ? 'ա' : 'բ'; // barriga acesa
    return v < -0.62 ? 1 : v < 0.1 ? 0 : -1;
  }, 'զըթ', { tinta: 'K' });
  // Fogo da cauda: nasce no lombo e cresce até a ponta
  chama(t, [qx - 0.6, qy + (rastro ? 2.6 : 1.4)], rastro ? 12 : 13, 4.2, -3);
  // Manchas de lava no lombo, em fila
  for (const [i, r] of [[2, 0.9], [4, 1.5], [6, 2.1], [8.4, 1.8]]) { const a = floor(i); const p = pts[a]; t.parte(elipse(p[0] + (i - a) * 3, p[1] - raio[a] * 0.2, r + 0.9, r * 0.8 + 0.3, 0.2), 'գգգ'); if (r > 1) t.parte(elipse(p[0] + (i - a) * 3 - 0.2, p[1] - raio[a] * 0.26, r, r * 0.6), 'ա'.repeat(3)); }
  pata(9, 1, 3.4, false); pata(4, 1, 0.4, false);
  // Cabeça chata e redonda, sorriso de ponta a ponta
  const [hx, hy] = [pts[N][0] + 2.4, pts[N][1] - 0.4];
  t.parte(elipse(hx + 2, hy - 3.8, 2.1, 1.9), 'զէը', { tinta: 'K' }); t.ponto(hx + 2.4, hy - 4.2, 'ա'); // olho de longe
  t.parte(elipse(hx, hy, 7, 5), 'զըթ', { tinta: 'K', cortes: [0.5, -0.4] });
  for (let u = -3; u < 6; u++) t.ponto(hx + u, hy + 2 - (u < -2 || u > 4 ? 1 : 0), 'գ');
  t.parte(elipse(hx - 1.4, hy - 1.8, 2.4, 2.3), 'զէէ', { tinta: null }); t.parte(elipse(hx - 1, hy - 1.6, 1.5, 1.6), 'աաա', { tinta: 'K' }); t.ponto(hx - 0.6, hy - 2, 'K'); t.ponto(hx - 0.6, hy - 1, 'K');
  t.ponto(hx + 5, hy - 1.4, 'K');
  return fim(t, [30, 35.4, 21, 2.6]);
}

// ---------------------------------------------------------------- Slime de Magma

/** Placa de crosta: rocha com a luz em cima e a quina de baixo em brasa. */
function placa(t, p) {
  const n = p.length; const cx = p.reduce((s, q) => s + q[0], 0) / n; const cy = p.reduce((s, q) => s + q[1], 0) / n;
  t.parte(poligono(p, (x, y) => { const k = (cx - x) * 0.45 + (cy - y); return k > 1.6 ? 1 : k > -0.8 ? 0 : -1; }), ROCHA, { tinta: 'դ' });
}
/** Gota de lava: "base" no chão, meia largura rx, altura ry; pende dx no alto. Escorre em poça embaixo. miolo(x, y) diz onde está o mais claro. */
function gota(t, { x, base, rx, ry, dx = 0 }, miolo, tinta = 'K') {
  t.parte(Object.assign((px, py) => {
    const k = (base - py) / ry; if (k < 0 || k > 1) return null;
    const pe = max(0, 1 - k * 5.5); const m = rx * sqrt(1 - k ** 2.5) * (0.92 + pe * 0.2) + pe * sin(px * 1.1) * 0.7; const u = (px - x - dx * k * k) / m;
    if (abs(u) > 1) return null;
    if (miolo(px, py)) return 'ա';
    return u > 0.8 || k < 0.09 ? 'դ' : u > 0.52 || k < 0.2 || u < -0.86 ? 'գ' : 'բ';
  }, { caixa: [x - rx - 4 - abs(dx), base - ry - 1, x + rx + 4 + abs(dx), base + 1] }), 'աբգ', { tinta });
}
/** Olhos: brasas apagadas, escuras na lava clara. aperta: fecha de esforço. */
function olhos(t, x, y, d, r = 1.6, aperta = 0) {
  for (const s of [-1, 1]) {
    if (aperta) { t.parte(capsula([x + s * (d + 1.6), y - 1.6], [x + s * (d - 1.2), y], 0.6), 'KKK'); t.parte(capsula([x + s * (d - 1.2), y], [x + s * (d + 1.6), y + 1.4], 0.6), 'KKK'); continue; }
    t.parte(corte(elipse(x + s * d, y, r, r * 1.4), (px, py) => py > y - r * 0.5 - (px - x - s * d) * s * 0.6), 'KKK'); if (r > 1.5) t.ponto(x + s * d - 0.4, y + 0.4, 'ա');
  }
}

/** Parado: a crosta é um casco quebrado que abre no meio, com o miolo claro à mostra. abre: quanto as placas se afastam. */
function magma(f, { abre = 0.5 + sin(f) * 0.5 } = {}) {
  const t = new Tela(46, 44); const base = 38; const x = 22; const ry = 18.8 + sin(f) * 0.8; const y = base - ry; const a = abre * 1.4;
  // Placa solta no alto, erguida pelo calor
  gota(t, { x, base, rx: 14, ry, dx: 0.6 }, (px, py) => abs(px - x - 1.4 - sin(py * 0.9) * 0.9) < 3.6 - (py - y) * 0.16 && py < y + 13);
  placa(t, [[x - 15.6 - a, y + 13.6], [x - 14.4 - a, y + 6], [x - 9.4 - a, y + 5.4], [x - 8 - a, y + 8], [x - 11 - a, y + 11]]); // laterais
  placa(t, [[x + 15.4 + a, y + 13.6], [x + 14.6 + a, y + 6], [x + 9.6 + a, y + 4.6], [x + 9 + a, y + 7.4], [x + 12 + a, y + 10.6]]);
  placa(t, [[x - 14.4 - a, y + 5], [x - 10 - a, y - 2], [x - 3.6 - a, y - 2.4], [x - 2 - a, y + 2], [x - 4.6 - a, y + 6.6], [x - 8.4 - a, y + 4.2]]); // casco partido
  placa(t, [[x + 14 + a, y + 4.8], [x + 11.6 + a, y - 1.4], [x + 5.4 + a, y - 2.6], [x + 4 + a, y + 2], [x + 6 + a, y + 5.6], [x + 9.6 + a, y + 3.2]]);
  placa(t, [[x - 2, y - 3 - a], [x + 1.4, y - 6 - a], [x + 4.6, y - 3.4 - a], [x + 1.6, y - 0.6 - a]]); // caco erguido pelo calor
  placa(t, [[x - 14.6, base], [x - 12, base - 5], [x - 8, base - 2.6], [x - 8.6, base]]);
  placa(t, [[x + 8, base], [x + 10.6, base - 4], [x + 14.6, base]]);
  olhos(t, x + 1.6, base - 7.6, 4.2, 1.9); t.parte(capsula([x + 0.4, base - 3.6], [x + 3, base - 3.6], 0.6), 'եեե');
  return fim(t, [x, base + 0.6, 16, 2.6]);
}
/** Partindo: duas gotas puxando para lados opostos, com o miolo esticado em ponte entre elas. */
function magmaParte(f) {
  const t = new Tela(58, 44); const base = 38; const xs = [16, 42]; const ry = 19;
  // Ponte: catenária grossa que afina no meio
  t.parte((px, py) => { const k = (px - 14) / 30; if (k < 0 || k > 1) return null; const m = abs(k * 2 - 1); const c = 28.6 - m * m * 3; const r = 2.6 + m * m * 6; const u = abs(py - c) / r; return u > 1 ? null : u < 0.5 ? 'ա' : u < 0.8 ? 'բ' : 'գ'; }, 'աբգ', { tinta: 'K' });
  xs.forEach((x, i) => {
    const s = i ? 1 : -1;
    gota(t, { x, base, rx: 10.6, ry, dx: s * 3 }, (px, py) => (px - x) * -s > 3.4 - (py - 20) * 0.1 && py < 33 && py > 21, null);
  });
  t.parte((px, py) => (px > 20 && px < 38 && abs(py - 28 + sin(px * 0.35) * 0.4) < 1.3 + abs(px - 29) * 0.16 ? 0 : null), 'աաա');
  xs.forEach((x, i) => {
    const s = i ? 1 : -1; const y = base - ry; const P = (p) => placa(t, p.map(([a, b]) => [x + a * s, y + b]));
    P([[12.4, 13], [12.8, 7], [7.6, 5.6], [5.4, 8], [8.6, 10]]); P([[12.4, 6], [10.6, -0.4], [5, -1.6], [4.4, 3], [7.6, 4.4]]); P([[-3, 1.6], [-0.6, -3], [4, -2.4], [3.2, 2.6], [0.4, 5.4]]);
    olhos(t, x + s * 1.4 - 0.4, base - 8, 3.2, 1.4, 1); t.parte(elipse(x + s * 1.4 - 0.4, base - 4, 1.8, 1.3), 'եեե');
  });
  for (const [a, b, r] of [[29, 18, 1.5], [25, 14.6, 1.2], [33.4, 15, 1.1]]) t.parte(poligono([[a - r, b], [a, b - r * 1.2], [a + r, b + 0.2], [a, b + r]], 0.6), ROCHA, { tinta: 'K' }); // cacos da crosta
  return fim(t, [29, base + 0.6, 26, 2.6]);
}
function magmaFilhote(f) {
  const t = new Tela(42, 42); const base = 37; const x = 21; const ry = 12 + sin(f) * 0.6; const y = base - ry;
  gota(t, { x, base, rx: 7, ry, dx: 0.6 }, (px, py) => abs(px - x + 0.4) < 2.6 && py < y + 6);
  placa(t, [[x - 6.4, y + 4], [x - 4.4, y - 0.4], [x + 1, y - 2.4], [x + 4.6, y], [x + 3, y + 2.6], [x - 1.4, y + 3]]); // um caco só, de boina
  olhos(t, x + 1, base - 4.6, 2.6, 1.3);
  return fim(t, [x, base + 0.4, 9, 2]);
}

export function quadros() {
  return {
    kobold_anda: kobold(1.2), kobold_cava: koboldCava(0.4), kobold_salta: kobold(0.6, { salta: 1 }),
    barril_anda: barril(0.7), barril_aceso: barril(0.8, { aceso: 1 }),
    salamandra_anda: salamandra(0.6), salamandra_rastro: salamandra(2.4, { rastro: 1 }),
    magma_parado: magma(0), magma_parte: magmaParte(0), magma_filhote: magmaFilhote(0),
  };
}
