// Inimigos das Geleiras e as peças do chão que se mexem: blocos, buracos, lascas e o Lume.
// Na neve quem separa é o contorno escuro; no gelo, que é escuro, é a borda clara do corpo. Por isso ninguém aqui tem beira escura.
import { Tela, capsula, elipse, linhas, poligono, sombrear, TAU, trocarCores } from './boneco.js';
import { montarQuadros } from './ruinas.js';

const { sin, cos, abs, floor, max, min, sqrt, hypot, PI } = Math;
const DESFAZ = [0.12, 0.35, 0.58, 0.8];
const misto = (a, b, k) => a + (b - a) * k;

/** Uma forma cortada por uma condição: pinta só onde "vale(x, y)". */
const corte = (forma, vale, luz = null) => Object.assign((x, y) => { const v = forma(x, y); return v === null || !vale(x, y) ? null : luz ?? v; }, { caixa: forma.caixa });

/** O mesmo contorno e a mesma sombra de boneco.js, sem refazer a tela inteira: os quadros dos chefes são grandes e o jogo monta todos ao abrir. */
export function acabar(m) {
  const cheio = (l, x) => l !== undefined && l[x] !== undefined && l[x] !== '.';
  const beira = [];
  for (let y = 0; y < m.length; y++) {
    const [l, cima, baixo] = [m[y], m[y - 1], m[y + 1]];
    for (let x = 0; x < l.length; x++) if (l[x] === '.' && (cheio(l, x - 1) || cheio(l, x + 1) || cheio(cima, x) || cheio(baixo, x))) beira.push(y, x);
  }
  for (let i = 0; i < beira.length; i += 2) m[beira[i]][beira[i + 1]] = 'K';
  return m;
}
export function sombrearChao(m, [cx, cy, rx, ry]) {
  for (let y = max(0, floor(cy - ry)); y < min(m.length, cy + ry + 1); y++) for (let x = max(0, floor(cx - rx)); x < min(m[y].length, cx + rx + 1); x++) if (m[y][x] === '.' && ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) m[y][x] = '_';
  return m;
}

// ---------------------------------------------------------------- Slime Glacial

/** Gota de água quase congelada: lascas de gelo furam o topo e placas inteiras boiam dentro. */
function slimeGlacial(f, { bote = 0, morte = 0 } = {}) {
  const t = new Tela(42, 36);
  const chao = 32;
  const pulo = max(0, sin(f)) * (1 - bote); const achata = max(0, -sin(f)) * (1 - bote);
  const rx = (10.4 - pulo * 1.4 + achata * 1.7 + bote * 1.4) * (1 + morte * 0.7);
  const ry = (15 + pulo * 2.2 - achata * 3 - bote * 1.5) * (1 - morte * 0.88);
  const base = chao - pulo * 4.6; const x = 20 + bote * 3; const topo = base - ry; const cai = (k) => (bote * 4 - cos(f) * 1.2) * k * k;
  const dentro = (px, py) => {
    const k = (base - py) / ry; if (k < 0 || k > 1) return null;
    const meia = rx * sqrt(max(0, 1 - k ** 2.6)) * (k < 0.16 ? 0.93 + k * 0.4 : 1) + (k < 0.25 ? sin(px * 0.9 + f) * 0.5 : 0);
    const u = (px - x - cai(k)) / meia; return abs(u) > 1 ? null : [u, k];
  };
  // Lascas do topo: na morte são o que sobra, e tombam para os lados
  if (morte < 0.9) for (const [d, l, a] of [[-6, 7, -0.62], [5, 7.4, 0.5], [-0.8, 9.6, -0.06]]) {
    const o = [x + d * (1 + morte * 1.6) + cai(0.9), topo + 3.4 + abs(d) * 0.55 + morte * morte * 5]; const g = a * (1 + morte * 2.6); const v = [sin(g), -cos(g)]; const n = [-v[1], v[0]];
    t.parte(poligono([[o[0] + n[0] * 2.3, o[1] + n[1] * 2.3], [o[0] + v[0] * l, o[1] + v[1] * l], [o[0] - n[0] * 2.3, o[1] - n[1] * 2.3]], (px, py) => ((px - o[0]) * n[0] + (py - o[1]) * n[1] > 0.2 ? 0 : 1)), 'wIJ', { tinta: 'K' });
  }
  t.parte((px, py) => {
    const c = dentro(px, py); if (!c) return null;
    const [u, k] = c; const borda = max(abs(u), k);
    if (k < 0.12) return 0;
    if (borda > 0.8) return u < 0.1 && k > 0.35 ? 1 : u > 0.5 && k < 0.7 ? -1 : 0;
    return k < 0.3 && u > -0.4 ? -1 : 0;
  }, 'iIJ', { tinta: 'K' });
  if (morte < 0.5) {
    // Placas de gelo boiando, atrasadas em relação ao corpo
    const o = [x - 5 + cos(f) * 0.7, base - ry * 0.26 + sin(f - 1) * 0.7];
    t.parte(poligono([[o[0] - 3, o[1] + 0.6], [o[0] - 1, o[1] - 3], [o[0] + 2.4, o[1] - 1.6], [o[0] + 1.4, o[1] + 2.2]], (px, py) => (px + py < o[0] + o[1] - 0.6 ? 1 : 0)), 'wiI');
    const q = [x + 6 + cos(f + 1) * 0.6, base - ry * 0.18]; t.parte(poligono([[q[0] - 2.4, q[1] + 1.2], [q[0] + 0.4, q[1] - 2], [q[0] + 2.2, q[1] + 1]], 1), 'iII');
    const ex = x + 1.8 + bote * 2.4 - cos(f) * 0.5; const ey = base - ry * 0.55;
    for (const d of [-3.4, 3.4]) {
      t.parte(elipse(ex + d, ey, 1.6, 2.3 - bote * 0.6), 'KKK'); t.ponto(ex + d - 0.8, ey - 1.2, 'w');
      if (bote) t.parte(capsula([ex + d - Math.sign(d) * 1.4, ey - 1.6], [ex + d + Math.sign(d) * 1.4, ey - 3.2], 0.8), 'ЭЭЭ');
    }
    if (bote || morte) t.parte(elipse(ex + 0.4, ey + 4.4, 3.2 + bote, 1 + 2.2 * max(bote, morte)), 'ЭЭK', { cortes: [2, -0.2] });
    else t.parte(capsula([ex - 0.8, ey + 3.2], [ex + 1.2, ey + 3.2], 0.5), 'ЭЭЭ');
    t.parte(capsula([x - rx * 0.6, topo + ry * 0.42], [x - rx * 0.44, topo + ry * 0.24], 0.9, 0.7), 'www');
  }
  if (morte) for (let i = 0; i < 7; i++) { // cacos saltando: gelo não pinga, quebra
    const a = -0.25 - (i / 6) * 2.65; const d = 7 + morte * 13; const r = (2.2 - (i % 3) * 0.4) * (1 - morte * 0.6); const c = [x + cos(a) * d, chao - 7 + sin(a) * d * 0.9 + morte * morte * 13];
    t.parte(poligono([[c[0] - r, c[1]], [c[0], c[1] - r * 1.3], [c[0] + r, c[1] + r * 0.4], [c[0], c[1] + r]], i % 2 ? 1 : 0), 'wIJ');
  }
  if (morte > 0.7) t.desfazer((morte - 0.7) * 2, 3);
  return t.contornar().m;
}

// ---------------------------------------------------------------- Lobo Branco

const PELO = 'wtT'; const LOMBO = 'ИЙЦ'; const PELO_LONGE = 'TTo';

/** Lobo Branco: neve por baixo e pedra por cima. bote: agachado; uiva: focinho para o alto; voa: esticado no ar. */
function lobo(f, { bote = 0, morte = 0, voa = false, uiva = 0 } = {}) {
  const t = new Tela(64, 48);
  const chao = 44; const olho = bote || voa || uiva ? '45' : 'yy';
  const x = 28 - bote * 2 + (voa ? 1 : 0); const y = 26 + abs(cos(f)) * 1.1 * (1 - bote) + bote * 3.4 - (voa ? 3 : 0);
  const pata = (ox, fase, longe, tras) => {
    const pele = longe ? PELO_LONGE : PELO;
    const g = voa ? (tras ? -8 : 9) + sin(f + fase) * 1.5 : sin(f + fase) * 5.4 * (1 - bote) + bote * (tras ? -1.4 : 3.4);
    const alto = voa ? (tras ? 5 : 8) : max(0, cos(f + fase)) * 3.6 * (1 - bote);
    const o = [x + ox, y + 3]; const pe = [o[0] + g, chao - 1.4 - alto];
    const j = [(o[0] + pe[0]) / 2 + (tras ? -2.6 : 1.2), (o[1] + pe[1]) / 2 + (tras ? 0.6 : -0.4)]; // o jarrete dobra para trás
    t.parte(capsula(o, j, tras ? 3.6 : 2.8, 1.8), pele, { tinta: 'K' }); t.parte(capsula(j, pe, 1.6, 1.3), pele, { tinta: 'K' });
    t.parte(elipse(pe[0] + 1, pe[1] + 0.3, 2.4, 1.3), pele, { tinta: 'K' });
  };
  pata(9, 2.6, true, false); pata(-9, 0.9, true, true);
  // Cauda cheia, com a ponta branca
  const alca = voa ? -0.1 : 0.5 - bote * 0.9 + sin(f - 1) * 0.16; const q0 = [x - 11, y - 3]; const q1 = [q0[0] - 7 * cos(alca), q0[1] + 7 * sin(alca)]; const q2 = [q1[0] - 6 * cos(alca - 0.5), q1[1] + 6 * sin(alca - 0.5)];
  t.parte(capsula(q0, q1, 2, 3.2), LOMBO, { tinta: 'K' }); t.parte(capsula(q1, q2, 3.1, 0.9), PELO, { tinta: 'K' });
  // Tronco: peito fundo, barriga recolhida
  const giro = voa ? -0.08 : bote * 0.16;
  const quadril = elipse(x - 7.4, y - 0.6 - bote * 1.6, 7, 6.2, giro); const peito = elipse(x + 6.4, y - 1 + bote * 1.4, 8.4, 7.6, giro); const meio = elipse(x - 1, y - 1.6, 10, 5.4, giro);
  const corpo = Object.assign((px, py) => { const v = [peito(px, py), quadril(px, py), meio(px, py)].filter((k) => k !== null); return v.length ? max(...v) : null; }, { caixa: [x - 16, y - 12, x + 17, y + 11] });
  t.parte(corpo, PELO, { tinta: 'K', cortes: [0.05, -0.5] });
  // O lombo escuro acaba em pontas de pelo; um fio claro em cima o separa do gelo
  t.parte(corte(corpo, (px, py) => py < y - 1.6 + abs(((px * 0.42) % 2) - 1) * 3.6 + (x - px) * 0.05 + bote * 0.6), LOMBO, { cortes: [0.62, 0.1] });
  for (let i = -13; i < 12; i++) { const py = [...Array(14).keys()].map((k) => y - 11 + k).find((v) => corpo(x + i + 0.5, floor(v) + 0.5) !== null); if (py !== undefined) t.ponto(x + i, floor(py), i % 3 ? 'Ш' : 'И'); }
  // Pescoço e juba
  const hx = x + 17.5 - uiva * 2.5 + bote * 1 + (voa ? 2 : 0); const hy = y - 7 + sin(f * 2) * 0.5 * (1 - bote) + bote * 5.6 - uiva * 4.6 + (voa ? 2 : 0);
  const erico = bote * 1.6 + uiva + (voa ? 1 : 0); const pc = [(x + 9 + hx) / 2 - 0.6, (y - 3 + hy) / 2 + 1];
  t.parte(poligono([[pc[0] - 7, pc[1] - 3 - erico], [pc[0] - 4.4, pc[1] - 5.6 - erico * 1.4], [pc[0] - 1.6, pc[1] - 5.6 - erico], [pc[0] + 1, pc[1] - 7.4 - erico * 0.6], [hx + 1, hy - 3], [hx + 2, hy + 4], [pc[0] + 5, pc[1] + 7.6], [pc[0] + 2.4, pc[1] + 7], [pc[0] + 0.6, pc[1] + 10], [pc[0] - 2.4, pc[1] + 7.4], [pc[0] - 5, pc[1] + 8]], (px, py) => (py < pc[1] - 2.4 + (pc[0] - px) * 0.2 ? 'Й' : px < pc[0] - 1 ? 1 : py > pc[1] + 5 ? -1 : 0)), PELO, { tinta: 'K' });
  // Cabeça, montada na direção do focinho
  const g = -0.05 - uiva * 1.05 + (voa ? 0.05 : 0) + bote * 0.06; const em = (u, v) => [hx + u * cos(g) - v * sin(g), hy + u * sin(g) + v * cos(g)];
  const orelha = (u, tom) => t.parte(poligono([em(u - 2.6, -2), em(u - 2.4 - bote * 1.6, -8.6 + bote * 1.4), em(u + 2, -3.4)], tom), 'ШЙЦ', { tinta: 'K' });
  orelha(1.6, 0);
  t.parte(elipse(...em(0, 0), 5.8, 5, g), PELO, { tinta: 'K' });
  const abre = bote * 1.5 + uiva * 1.8 + (voa ? 2.4 : 0);
  if (abre) { t.parte(capsula(em(3, 2.4 + abre * 0.5), em(8.4, 2.4 + abre), 1.4, 0.9), 'TTo', { tinta: 'K' }); t.parte(capsula(em(4, 2 + abre * 0.3), em(8.4, 1.8 + abre * 0.5), 0.9), 'SSg'); }
  t.parte(capsula(em(2, 0.6), em(9.6, 0.9), 3, 1.9), PELO, { tinta: 'K', cortes: [0.1, -0.6] });
  t.parte(corte(elipse(...em(-0.4, -0.6), 5.6, 4.8, g), (px, py) => { const v = -(px - hx) * sin(g) + (py - hy) * cos(g); const u = (px - hx) * cos(g) + (py - hy) * sin(g); return v < -1.4 - u * 0.12; }), LOMBO, { cortes: [0.5, 0] });
  t.parte(capsula(em(3.4, -1.5), em(8.6, -0.7), 0.8), 'ЙЙЙ'); // risco escuro do focinho
  t.parte(elipse(...em(10.6, 0.3), 1.5, 1.3), 'KKK'); // nariz
  if (abre > 1) for (const u of [6, 8.4]) t.ponto(...em(u, 3), 'w');
  orelha(-1.4, 1);
  t.parte(capsula(em(1.4, -0.9), em(4, -0.3), 1.2), 'KKK'); t.ponto(...em(2, -0.5), olho[0]); t.ponto(...em(3.2, -0.3), olho[1]);
  pata(6.4, 0, false, false); pata(-11, 3.6, false, true);
  return (morte > 0 ? t.desfazer(morte, 4) : t).contornar().m;
}

// ---------------------------------------------------------------- Peixe-lança

const PRATA = 'wЧШ'; const COSTAS = 'ШЩЭ'; const NADADEIRA = 'ПЮЯ'; const LANCA = 'БДЖ';

/**
 * Peixe-lança: um terço dele é bico. O corpo é uma corrente de pontos; "dobra" curva a espinha e "giro" aponta o bico
 * (0 para a frente, negativo para cima). Fora d'água ele anda nas nadadeiras.
 */
function peixe(f, { morte = 0, debate = 0, giro = 0, centro = null } = {}) { // no ar ele encolhe um pouco, para caber de pé na tela
  const t = new Tela(56, 40);
  const andando = !debate && !centro; const dobra = debate ? debate * (debate < 0 ? 0.13 : 0.17) : andando ? sin(f) * 0.05 : 0.02;
  const c = centro ?? [24, 27.5 - (debate < 0 ? 5 : 0) - abs(sin(f)) * 1.4 * (andando ? 1 : 0)]; const g0 = andando ? -0.1 + cos(f) * 0.07 : giro;
  // Espinha: do meio para o bico e do meio para a cauda, girando um pouco a cada passo
  const N = 5; const passo = centro ? 2.6 : 3.3; const lanca = centro ? 13.5 : 16; const pontos = [];
  for (const s of [-1, 1]) { let p = [...c]; let a = g0; for (let i = 1; i <= N; i++) { a += dobra * -s + (andando && s < 0 ? sin(f - i * 0.7) * 0.05 : 0); p = [p[0] + cos(a) * passo * s, p[1] + sin(a) * passo * s]; pontos[N + i * s] = [p, a]; } }
  pontos[N] = [c, g0];
  const em = (i, u, v) => { const [p, a] = pontos[i]; return [p[0] + cos(a) * u - sin(a) * v, p[1] + sin(a) * u + cos(a) * v]; };
  const raio = [2, 3.2, 4.4, 5.3, 5.8, 6, 5.9, 5.5, 4.9, 4.2, 3.4];
  const abana = debate ? debate * 0.4 : sin(f) * (andando ? 1 : 1.4);
  // Cauda em foice
  t.parte(poligono([em(0, 1.4, -1.6), em(0, -6.4, -7 + abana * 2), em(0, -3.4, abana), em(0, -5.8, 6.4 + abana * 2), em(0, 1.4, 1.6)], (px, py) => (py < pontos[0][0][1] ? 1 : 0)), NADADEIRA, { tinta: 'K' });
  // Nadadeira do outro lado e a vela das costas
  if (!centro) t.parte(capsula(em(6, 0, 3), em(6, 4 - abana * 2.4, 9), 1.9, 0.8), 'ЮЯЯ', { tinta: 'K' });
  t.parte(poligono([em(8, 0, -3.6), em(6, 0, -10.4), em(5, -1, -8.4), em(4, -1, -9), em(3, 0, -6), em(2, 0, -3.4)], (px) => (floor(px) % 3 === 0 ? 0 : 1)), NADADEIRA, { tinta: 'K' });
  // Corpo: prata embaixo, azul em cima
  const partes = pontos.map(([p], i) => elipse(p[0], p[1], raio[i], raio[i]));
  const xs = pontos.map(([p]) => p[0]); const ys = pontos.map(([p]) => p[1]);
  const perto = (px, py) => { let m = 0; let d = 1e9; pontos.forEach(([p], i) => { const k = hypot(px - p[0], py - p[1]) / raio[i]; if (k < d) { d = k; m = i; } }); return m; };
  t.parte(Object.assign((px, py) => {
    if (!partes.some((q) => q(px, py) !== null)) return null;
    const i = perto(px, py); const [p, a] = pontos[i]; const v = (-(px - p[0]) * sin(a) + (py - p[1]) * cos(a)) / raio[i]; const u = (px - p[0]) * cos(a) + (py - p[1]) * sin(a) + i * passo;
    if (v < -0.72) return 'Ш';
    if (v < -0.12 + sin(u * 0.9) * 0.14) return (floor(u) % 5 === 0 && v > -0.6) ? 'Э' : 'Щ'; // dorso listrado
    return v < 0.34 ? 'Ч' : v < 0.74 ? 'w' : 'Ч';
  }, { caixa: [min(...xs) - 7, min(...ys) - 7, max(...xs) + 7, max(...ys) + 7] }), PRATA, { tinta: 'K' });
  // Bico: a lança, com a boca por baixo
  const boca = debate ? 1.6 : 0.3;
  t.parte(capsula(em(10, 1, 1.6), em(10, 6, 1.8 + boca), 1.2, 0.7), 'ДЖЖ', { tinta: 'K' });
  t.parte(poligono([em(10, -0.6, -2.4), em(10, lanca, 0.2), em(10, -0.6, 1.7)], (px, py) => { const [p, a] = pontos[10]; return -(px - p[0]) * sin(a) + (py - p[1]) * cos(a) < 0 ? 1 : 0; }), LANCA, { tinta: 'K' });
  for (const u of [4, 7, 10]) t.ponto(...em(10, u, 0.2), 'Ж');
  // Guelra e olho
  for (const v of [-2.4, -1, 0.6, 2]) t.ponto(...em(7, 0.6 - abs(v) * 0.4, v), 'Щ');
  const o = em(9, 0, -0.9); t.parte(elipse(o[0], o[1], 2, 2), 'wwЧ', { tinta: 'K' });
  if (debate) for (const [a, b] of [[-1, -1], [0, 0], [0.9, 0.9], [-1, 0.9], [0.9, -1]]) t.ponto(o[0] + a, o[1] + b, 'K'); // tonto: vale bater
  else { t.ponto(o[0], o[1] - 0.6, 'K'); t.ponto(o[0], o[1] + 0.4, 'K'); if (centro) t.ponto(o[0] + 1, o[1] - 0.6, 'K'); }
  // Nadadeira da frente, que serve de pata
  t.parte(poligono([em(6, 1.4, 1), em(6, 5 + abana * 2.6, 8.6), em(6, 1.4 + abana * 2.6, 9), em(6, -2, 2.4)], (px, py) => (floor(px + py) % 3 ? 1 : 0)), NADADEIRA, { tinta: 'K' });
  if (debate) for (let i = 0; i < 5; i++) { const a = -0.5 - i * 0.55; const d = 13 + (i % 2) * 4; t.ponto(c[0] + cos(a) * d * 1.25, c[1] + sin(a) * d * 0.9 + 1, i % 2 ? 'w' : 'i'); }
  return (morte > 0 ? t.desfazer(morte, 6) : t).contornar().m;
}

// ---------------------------------------------------------------- Ondina

const PELE = 'ФЧШ'; const CABELO = 'WBD'; const AGUA = 'iIJ';

/** Ondina: da cintura para baixo é uma coluna de água girando. canta: o cabelo inteiro corre para a direita, na direção do puxão. */
function ondina(f, { canta = 0, morte = 0 } = {}) {
  const t = new Tela(50, 60);
  const x = 21 - canta; const y = 32 + sin(f) * 1.2; const chao = 53;
  const hx = x + 1 + canta * 1.4; const hy = y - 14.6 - canta * 0.8;
  // Mechas: cada uma é uma corrente. Soltas, pendem nas costas; no canto, correm todas para a frente
  const mecha = (o, a0, a1, n, r0, fase, rampa = CABELO) => {
    let p = o; const r = (i) => misto(r0, 0.7, (i / n) ** 1.3);
    for (let i = 0; i < n; i++) {
      const a = misto(a0, a1, min(1, (i / (n - 1)) * 1.8)) + sin(f * (canta ? 2 : 1) - i * 0.85 + fase) * (canta ? 0.36 : 0.15); const q = [p[0] + cos(a) * 3, p[1] + sin(a) * 3];
      t.parte(capsula(p, q, r(i), r(i + 1)), rampa, { tinta: i ? null : 'K', cortes: [0.3, -0.35] }); p = q;
    }
  };
  if (canta) { mecha([hx - 1, hy + 4], 0.9, 0.05, 8, 2.8, 0.4, 'BDD'); mecha([hx - 1, hy - 3.6], -0.75, 0.04, 9, 3.6, 0); mecha([hx + 2, hy - 1], -0.5, 0.12, 8, 2.6, 1.7, 'BDD'); }
  else { mecha([hx - 4, hy + 1], 2.5, 1.72, 10, 3.8, 0, 'BDD'); mecha([hx - 5.4, hy + 2], 2.1, 1.85, 8, 2.8, 1.4); }
  // Saia de água: funil torcido que toca o chão
  t.parte((px, py) => {
    const k = (py - y - 1) / (chao - y - 1); if (k < 0 || k > 1) return null;
    const eixo = x + sin(f - k * 3) * 2.2 * k; const meia = 3.8 + sin(min(1, k * 1.25) * PI * 0.5) * 5.4 - max(0, k - 0.72) * 11 + sin(py * 0.9 + f) * 0.5;
    const u = (px - eixo) / meia; if (abs(u) > 1) return null;
    const risco = sin(k * 9 - f * 2 + u * 2.4); // a espiral que sobe
    return abs(u) > 0.82 ? (u < 0 ? 1 : 0) : risco > 0.6 ? 1 : risco > -0.35 ? 0 : -1;
  }, AGUA, { tinta: 'K' });
  for (const [d, r] of [[-7, 2.2], [6.4, 1.9], [0, 1.6]]) t.parte(elipse(x + d + sin(f + d) * 1.2, chao - 0.6, r + 1.4, 1.3), 'wiI', { tinta: 'K' }); // respingos no chão
  // Braço de longe, tronco, cabeça, braço de perto. No canto, as mãos chamam
  const braco = (o, m, dobra, rampa) => { const j = [(o[0] + m[0]) / 2 + dobra, (o[1] + m[1]) / 2 + 1.2]; t.parte(capsula(o, j, 1.6, 1.4), rampa, { tinta: 'K' }); t.parte(capsula(j, m, 1.4, 1.2), rampa); t.parte(elipse(m[0] + 0.4, m[1], 1.7, 1.5), rampa); };
  braco([x + 3, y - 6], canta ? [x + 13 + sin(f * 2) * 1.4, y - 7.6 + cos(f * 2)] : [x + 7.4, y + 0.6 + sin(f) * 0.8], canta ? 0 : 1.2, 'ЧШШ');
  t.parte(poligono([[x - 3.8, y - 8], [x + 3.8, y - 8], [x + 2.8, y - 2.4], [x + 4, y + 2.4], [x - 4, y + 2.4], [x - 2.8, y - 2.4]], (px, py) => (x - px) * 0.16 + (y - 4 - py) * 0.05), PELE, { tinta: 'K' });
  t.parte(poligono([[x - 3.4, y - 5.4], [x, y - 4.4], [x + 3.6, y - 5.4], [x + 3, y - 2.4], [x + 4.4, y + 3], [x, y + 4.6], [x - 4.4, y + 3], [x - 3, y - 2.4]], (px) => (px < x - 0.6 ? 1 : px > x + 2 ? -1 : 0)), 'IJJ'); // corpete da mesma água
  t.parte(poligono([[hx - 6, hy - 0.4], [hx - 11.4, hy - 4.4], [hx - 9.4, hy + 0.4], [hx - 10.6, hy + 2.6], [hx - 5, hy + 3.4]], (px, py) => (floor(py * 1.2) % 3 ? 1 : 0)), 'wAa', { tinta: 'K' }); // orelha de barbatana
  t.parte(elipse(hx, hy, 7.4, 7), CABELO, { tinta: 'K', cortes: [0.5, -0.1] });
  t.parte(elipse(hx + 1.6, hy + 1.6, 5.4, 5), PELE, { cortes: [-0.2, -0.86] });
  // Franja repartida: abre em V sobre o rosto, e uma mecha desce do lado
  t.parte(corte(elipse(hx, hy, 7.4, 7), (px, py) => py < hy - 3.2 + abs(px - hx - 2.6) * (px < hx + 2.6 ? 0.92 : 1.1) || px < hx - 3.4), CABELO, { cortes: [0.35, -0.3] });
  for (const d of [-0.6, 4]) {
    if (canta) for (const k of [0, 1]) t.ponto(hx + d * 1.1 + k, hy + 2, 'Э'); // canta de olhos fechados
    else { t.parte(elipse(hx + d + 0.2, hy + 1.8, 1.2, 1.9), 'ЭЭЭ'); t.ponto(hx + d - 0.4, hy + 0.8, 'w'); }
  }
  if (canta) t.parte(elipse(hx + 2.4, hy + 4.8, 1.3, 1.3), 'ЭЭЭ'); else { t.ponto(hx + 1.8, hy + 4.6, 'Щ'); t.ponto(hx + 2.8, hy + 4.6, 'Щ'); }
  if (canta) mecha([hx - 5, hy + 3], 1.5, 0.3, 8, 2.2, 2.6);
  braco([x - 3, y - 6], canta ? [x + 9 + sin(f * 2 + 1) * 1.4, y - 2 + cos(f * 2 + 1)] : [x - 6.6, y + 1 - sin(f) * 0.8], canta ? -1 : -1.2, PELE);
  return (morte > 0 ? t.desfazer(morte, 8) : t).contornar().m;
}

const SOMBRA_FRIA = { i: 'P', I: 'U', J: 'Z', W: 'P', B: 'U', D: 'Z', A: 'P', a: 'U', П: 'P', Ю: 'U', Я: 'Z' };
const GELEIRAS = {
  slimeGlacial: { pintar: slimeGlacial, anda: 8, chao: [21, 33, 9], ataque: [{ bote: 0.45 }, { bote: 1 }, { bote: 0.8 }], morte: [0.15, 0.45, 0.75, 1] },
  lobo: { pintar: lobo, anda: 8, chao: [32, 45, 16], ataque: [{ bote: 1 }, { uiva: 1 }, { voa: true }, { voa: true }], morte: DESFAZ },
  peixe: { pintar: peixe, anda: 8, chao: [28, 36, 14], ataque: [{ debate: 1 }, { debate: -1 }, { giro: -0.8, centro: [24, 23] }, { giro: 0.8, centro: [24, 18.8] }], morte: DESFAZ },
  ondina: { pintar: ondina, anda: 8, chao: [25, 54, 8], ataque: [0, 1, 2, 3].map(() => ({ canta: 1 })), morte: DESFAZ },
};

// ---------------------------------------------------------------- Peças do chão

/** Bloco de gelo do Urso. k: 0 inteiro a 1 desfeito. trinca: nos últimos segundos. A base fica no meio de baixo da tela. */
function bloco(trinca, k = 0) {
  const t = new Tela(40, 48);
  const partes = [ // [pontos, luz]: um grupo de cristais, o do meio maior
    [[[4, 45], [2, 33], [8, 25], [14, 31], [15, 46]], 7.4], [[[24, 46], [25, 27], [31, 20], [37, 30], [36, 45]], 30.6], [[[9, 47], [8, 15], [18, 3], [28, 13], [30, 47]], 18],
  ];
  partes.forEach(([p, eixo], i) => {
    const dx = (i === 0 ? -5 : i === 1 ? 5 : 0) * k; const cai = k * k * (16 + i * 6);
    const q = p.map(([a, b]) => [a + dx + (k ? sin(b * 3 + i) * 3 * k : 0), min(47, b + cai)]);
    t.parte(poligono(q, (x, y) => (y < q[2][1] + abs(x - q[2][0]) * 0.8 + 3 ? 1 : x < eixo + dx - 2 ? 0.8 : x < eixo + dx + 4 ? 0 : -1)), 'iIJ', { tinta: 'K' });
    if (k < 0.7) t.parte(capsula([eixo + dx - 4, q[2][1] + 12 + i], [eixo + dx - 4, q[0][1] - 9], 0.8), 'www');
  });
  if (trinca) for (const c of [[[18, 6], [21, 13], [16, 20], [22, 28], [17, 36], [20, 45]], [[21, 13], [27, 17]], [[16, 20], [9, 24]], [[22, 28], [29, 33]], [[17, 36], [10, 41]]]) for (let i = 1; i < c.length; i++) for (let q = 0; q <= 14; q++) { const a = misto(c[i - 1][0], c[i][0], q / 14); const b = misto(c[i - 1][1], c[i][1], q / 14); t.ponto(a, b, 'Э'); t.ponto(a + 1, b, 'w'); }
  if (k) for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; const d = 8 + k * 14; const r = 1.8 * (1.1 - k); const c = [20 + cos(a) * d, 34 + sin(a) * d * 1.1 + k * k * 12]; t.parte(poligono([[c[0] - r, c[1]], [c[0], c[1] - r * 1.4], [c[0] + r, c[1]], [c[0], c[1] + r]], i % 2 ? 1 : 0), 'wIJ'); }
  if (k > 0.5) t.desfazer((k - 0.5) * 1.3, 5);
  // Pé de neve
  if (k < 0.9) t.parte((x, y) => (y > 45 - sin(x * 0.5) * 1.2 - abs(sin(x * 0.17)) && y < 47.4 && abs(x - 20) < 18.4 ? 0 : null), 'wtt');
  return t.contornar().m;
}

/** Buraco do Peixe: 0 e 1 rachando em azul, 2 e 3 aberto, com a água dentro. */
function buraco(q) {
  const t = new Tela(44, 28); const abre = [0, 0, 0.62, 1][q]; const l = [0.55, 1, 1, 1][q];
  for (let i = 0; i < 9; i++) { // raios da racha
    const a = (i / 9) * TAU + sin(i * 4) * 0.25; const c = (13 + (i % 3) * 3.4) * l; let p = [22, 14];
    for (let k = 1; k <= 4; k++) { const b = a + sin(k * 3 + i) * 0.2; const n = [22 + cos(b) * c * (k / 4), 14 + sin(b) * c * 0.56 * (k / 4)]; t.parte(capsula(p, n, 0.55), k > 2 ? 'III' : 'iii'); p = n; }
  }
  if (abre) {
    const borda = (r) => (x, y) => { const a = Math.atan2((y - 14) / 0.6, x - 22); return hypot(x - 22, (y - 14) / 0.6) / (r * abre * (1 + sin(a * 5) * 0.07 + sin(a * 3 + 1) * 0.05)); };
    const fora = borda(15); const dentro = borda(12.4);
    t.parte((x, y) => (fora(x, y) < 1 ? (y < 14 ? 1 : 0) : null), 'wiI');
    t.parte((x, y) => (dentro(x, y) < 1 ? (y < 14 - 4.6 * abre ? 'X' : sin(y * 1.9) > 0.8 && sin(x * 0.45 + y * 2) > 0.1 ? 'Э' : 'Ц') : null), 'ЭЭЦ', { tinta: 'J' });
  }
  return t.m;
}

/** Leque de lascas ao cravar os pés: abre para a direita, sobe e cai. */
function lascas(q) {
  const t = new Tela(34, 22); const k = [0.3, 0.56, 0.8, 1][q];
  for (let i = 0; i < 9; i++) {
    const a = -1 + (i / 8) * 2; const longe = 13 + ((i * 5) % 9) * 1.9; const l = (4.2 - (i % 3)) * (q === 3 ? 0.45 : 1.1 - q * 0.18);
    const p = [2 + cos(a) * longe * k, 14 + sin(a) * longe * 0.55 * k - sin(k * PI) * (3 + (i % 3) * 2)]; const g = a * 0.6 - cos(k * PI) * 0.7; const v = [cos(g), sin(g)];
    t.parte(poligono([[p[0] - v[0] * l * 0.5, p[1] - v[1] * l * 0.5], [p[0] - v[1] * 1.1, p[1] + v[0] * 1.1], [p[0] + v[0] * l, p[1] + v[1] * l], [p[0] + v[1] * 1.1, p[1] - v[0] * 1.1]], i % 2 ? 1 : 0), 'wIJ');
  }
  if (q < 3) for (let i = 0; i < 7; i++) t.ponto(2 + i * 4.4 * k + q, 17 + sin(i * 2.3) * 2.4, i % 2 ? 'w' : 'i'); // pó de gelo, rente ao chão
  return t.m;
}

/** Lume: a luz que o guardião deixa. Um caroço branco em chama dourada, com uma centelha que dá a volta. */
function lume(q) {
  const t = new Tela(18, 18); const a = (q / 4) * TAU; const p = sin(a) * 0.5;
  t.parte((x, y) => { // chama em gota: redonda embaixo, com a ponta que balança
    const k = (15.6 - y) / 14; if (k < 0 || k > 1) return null;
    const m = 5.6 * (1 - k) ** 0.85 * sqrt(min(1, k * 5 + 0.12)) * (1 + p * 0.12); const u = abs(x - 9 - sin(k * 3 + a) * 2.2 * k * k); const c = hypot(u, (y - 11.4) * 0.8);
    return u > m ? null : c < 2 ? 'w' : c < 3.2 ? 'G' : u < m * 0.72 ? 'y' : 'z';
  }, 'www');
  t.contornar();
  const c = [8.5 + cos(a + 0.5) * 7, 10 + sin(a + 0.5) * 4]; t.ponto(c[0], c[1], 'w'); t.ponto(c[0] + 1, c[1], 'Y'); t.ponto(c[0], c[1] - 1, 'Y');
  return t.m;
}

const FAISCA = linhas(`
....w....
....i....
...iwi...
..iwwwI..
wiwwwwwIw
..IwwwI..
...IwI...
....I....
....w....`).map((l) => [...l]);

/** Os quatro inimigos: nascem numa folha à parte. */
export function bichosDasGeleiras() {
  const d = montarQuadros(GELEIRAS);
  // No ar, o Peixe não encosta na sombra: quem marca onde ele cai é o aviso do jogo
  for (const n of ['peixe_a2', 'peixe_a3', 'peixe_a2_e', 'peixe_a3_e']) d[n] = d[n].map((l) => l.map((c) => (c === '_' ? '.' : c)));
  // O Séquito ergue todos em roxo: aqui entram as letras frias, que a tabela das Ruínas não conhece
  for (const n in d) if (/_s\d$/.test(n)) d[n] = trocarCores(d[n], SOMBRA_FRIA);
  return d;
}

/** As peças que a cena cria em qualquer andar: ficam na folha principal. */
export function pecasDoGelo() {
  const d = {};
  const comChao = (m) => sombrear(m, 20, 46, 18, 2.4);
  d.bloco_0 = comChao(bloco(false)); d.bloco_1 = comChao(bloco(true));
  for (let i = 0; i < 3; i++) d[`bloco_m${i}`] = bloco(false, [0.3, 0.62, 0.95][i]);
  for (let i = 0; i < 4; i++) { d[`buraco_${i}`] = buraco(i); d[`lascas_${i}`] = lascas(i); d[`lume_${i}`] = lume(i); }
  d.faisca_gelo = FAISCA;
  return d;
}

