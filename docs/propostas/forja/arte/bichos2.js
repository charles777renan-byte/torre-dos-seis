// Oficina e Vulcão: Autômato, Torreta, Cavaleiro de Cinza (o escudo é desenho à parte), Centelha e o Vagonete das Minas.
// Cada um tem a sua cor na horda: latão, ferro azulado, cinza de beira clara e amarelo.
import { Tela, capsula, elipse, poligono, ponta } from '../src/arte/boneco.js';
import { acabar, sombrearChao } from '../src/arte/geleiras.js';

const { sin, cos, abs, floor, round, max, PI, hypot } = Math;
const LATAO = '8z9'; const OURO = 'Yyz'; const FERRO = 'φχψ'; const CINZA = 'էըթ'; const LONGE = 'ըթթ'; const BEIRA = 'αզէ'; const BRASA = 'աբգ'; const MADEIRA = 'κλN';

/** Chapa retangular em pixels inteiros: luz em cima e à esquerda, sombra embaixo e à direita. */
const chapa = (x, y, l, a, fundo = 2) => Object.assign((px, py) => {
  const u = floor(px) - round(x); const v = floor(py) - round(y);
  if (u < 0 || v < 0 || u >= l || v >= a) return null;
  return v < 1 || u < 1 ? 1 : v >= a - fundo || u >= l - fundo ? -1 : 0;
}, { caixa: [x - 1, y - 1, x + l + 1, y + a + 1] });
const anel = (cx, cy, rx, ry, furo) => Object.assign((x, y) => { const d = hypot((x - cx) / rx, (y - cy) / ry); return d > 1 || hypot((x - cx) / (rx - furo), (y - cy) / (ry - furo)) < 1 ? null : ((cx - x) * 0.5 + (cy - y)) / ry; }, { caixa: [cx - rx, cy - ry, cx + rx, cy + ry] });
const pontos = (t, x, y, linhas) => linhas.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') t.ponto(x + i, y + j, c); }));

// ---------------------------------------------------------------- Autômato

/** Chave de corda: haste e duas argolas. giro: meia volta em PI; de lado as argolas ficam uma sobre a outra, de frente ficam lado a lado. */
function chave(t, x, y, giro, deFrente) {
  const k = cos(giro);
  const em = (s) => (deFrente ? [x + s * 12 * k, y + s * 12 * sin(giro)] : [x, y + s * 4.4 * k]);
  for (const s of [-1, 1]) t.parte(anel(...em(s), deFrente ? 4.6 : 3.7, deFrente ? 4.2 : max(1.6, 4.3 * abs(k)), 1.9), OURO, { tinta: 'K', cortes: [0.5, -0.5] });
}

function automato({ passo = 0, vira = 0, giro = 0 } = {}) {
  const t = new Tela(48, 44); const chao = 38; const x = 25; const y = 21; // y: alto da caixa
  /** Perna dura: um pistão reto e um pé de chapa. */
  const perna = (px, dx, sobe, longe) => {
    const pe = [px + dx, chao - 3 - sobe];
    t.parte(capsula([px, y + 11], [pe[0], pe[1]], 1.7), longe ? '990' : 'z99', { tinta: 'K' });
    t.parte(chapa(pe[0] - 2, pe[1], 7 - (vira ? 1 : 0), 3, 1), longe ? '799' : LATAO, { tinta: 'K' });
  };
  /** Braço reto que gira no ombro, com pinça na ponta. */
  const braco = (o, ang, longe) => {
    const m = ponta(o, ang, longe ? 11 : 7.4); const cor = longe ? '799' : LATAO;
    t.parte(capsula(o, m, 1.5), longe ? '990' : 'z99', { tinta: 'K' });
    t.parte(elipse(m[0], m[1], 2.8, 2.6), cor, { tinta: 'K' });
    t.ponto(...ponta(m, ang, 2), 'K'); t.ponto(...ponta(m, ang, 1), 'K');
    t.parte(elipse(o[0], o[1], 2.6, 2.6), longe ? '799' : OURO, { tinta: 'K' });
  };
  if (vira) {
    chave(t, x - 1, y - 3, giro, true);
    perna(x - 5, 0, 0, false); perna(x + 3, 0, 2, false);
    t.parte(chapa(x - 8, y, 15, 10), LATAO, { tinta: 'K' });
    braco([x - 9, y + 3], -0.1); braco([x + 8, y + 3], 0.1);
  } else {
    t.parte(capsula([x - 13, y + 5.5], [x - 6, y + 5.5], 1.2), '799', { tinta: 'K' });
    chave(t, x - 13, y + 5.5, giro);
    braco([x + 2, y + 4], PI / 2 - passo * 0.1, true);
    perna(x + 1, 5, 3, true); perna(x - 4, -2, 0, false);
    t.parte(chapa(x - 8, y, 14, 10), LATAO, { tinta: 'K' });
  }
  const c = vira ? x - 1 : x - 1;
  // Fresta com a corda aparecendo e rebites nos cantos
  pontos(t, vira ? c - 3 : c, y + 4, vira ? ['0000000', '0zyzyz0', '0000000'] : ['00000', 'zyzy0', '00000']);
  for (const [a, b] of vira ? [[-6, 2], [5, 2], [-6, 7], [5, 7]] : [[4, 2], [4, 7]]) t.ponto(c + a, y + b, '9');
  // Cabeça: uma tampa redonda; o olho é uma luneta
  const hx = vira ? x - 0.5 : x + 0.5; const hy = y - 1;
  t.parte(chapa(hx - 4, hy - 1, 8, 2, 1), '990', { tinta: 'K' });
  t.parte((px, py) => { const u = (px - hx) / 7.4; const v = (hy - py) / 8.6; return v < 0.08 || v > 1 || abs(u) > 1 || u * u + max(0, v - 0.35) ** 2 * 2.3 > 1 ? null : -u * 0.7 + (v - 0.5) * 1.1; }, LATAO, { tinta: 'K', cortes: [0.4, -0.45] });
  t.parte(capsula([hx - 1, hy - 8.6], [hx - 1, hy - 9.4], 1.1), OURO, { tinta: 'K' });
  const ox = vira ? hx : hx + 4; const oy = hy - 3.9;
  t.parte(elipse(ox, oy, 4.2, 4.2), OURO, { tinta: 'K' });
  t.parte(elipse(ox, oy, 2.9, 2.9), 'aad'); t.parte(elipse(ox - 0.6, oy - 0.6, 1.5, 1.5), 'AAA'); 
  if (!vira) braco([x - 4, y + 2.6], -passo * 0.06);
  return sombrearChao(acabar(t.m), [x, chao, 11, 2.2]);
}

// ---------------------------------------------------------------- Torreta

function torreta({ carga = 0 } = {}) {
  const t = new Tela(48, 46); const x = 24; const y = 20; const chao = 37;
  const boca = carga ? 'wGG' : 'δKK';
  // Cano de trás
  t.parte(chapa(x - 3, y - 10, 6, 6, 1), 'χψδ', { tinta: 'K' });
  t.parte(chapa(x - 4, y - 12, 8, 3, 1), carga ? 'աբգ' : FERRO, { tinta: 'K' });
  // Garras dos lados
  for (const s of [-1, 1]) {
    t.parte(poligono([[x + s * 4, y + 9], [x + s * 11, y + 7.6], [x + s * 15, y + 12], [x + s * 14.4, chao - 0.6], [x + s * 11, y + 13], [x + s * 5, y + 14]], (px, py) => (py < y + 10.4 ? 1 : s > 0 ? (px > x + 12 ? -1 : 0) : px < x - 12 ? 1 : 0)), FERRO, { tinta: 'K' });
    t.ponto(x + s * 9 - (s < 0 ? 1 : 0), y + 11, 'ψ');
  }
  // Torre
  t.parte((px, py) => { const v = (py - y - 3) / 12; if (v < 0 || v > 1) return null; const u = (px - x) / (6 + v * 2); return abs(u) > 1 ? null : -u; }, FERRO, { tinta: 'K', cortes: [0.45, -0.35] });
  t.parte(chapa(x - 8, y + 12, 16, 3, 1), FERRO, { tinta: 'K' });
  // Canos dos lados
  for (const s of [-1, 1]) {
    const e = s < 0 ? x - 14 : x + 6;
    t.parte(chapa(e, y - 3, 8, 6), carga ? 'φχգ' : FERRO, { tinta: 'K' });
    t.parte(chapa(s < 0 ? x - 17 : x + 14, y - 4, 3, 8, 1), carga ? BRASA : FERRO, { tinta: 'K' });
  }
  // Cúpula e miolo
  t.parte(elipse(x, y, 8.4, 7.6), FERRO, { tinta: 'K', cortes: [0.3, -0.4] });
  t.parte(elipse(x, y - 2, 4.6, 4.2), 'ψψδ', { tinta: 'K' });
  t.parte(elipse(x, y - 2, 3.4, 3), carga ? 'wGա' : 'բգդ');
  if (!carga) t.ponto(x - 2, y - 4, 'ա');
  // Cano da frente, que aponta para você
  t.parte(capsula([x, y + 5], [x, y + 9], 4), FERRO, { tinta: 'K' });
  t.parte(elipse(x, y + 9, 5, 4.6), carga ? 'բբգ' : FERRO, { tinta: 'K', cortes: [0.3, -0.5] });
  t.parte(elipse(x, y + 9.4, 3, 2.7), boca);
  // Garra da frente
  t.parte(poligono([[x - 3, y + 13], [x + 3, y + 13], [x + 2.4, chao - 1], [x, chao + 2], [x - 2.4, chao - 1]], (px) => (px < x - 1 ? 1 : px < x + 1 ? 0 : -1)), FERRO, { tinta: 'K' });
  if (carga) for (const [a, b] of [[-20, -4], [19, 2], [-19, 3], [20, -5], [2, -15], [-6, -14]]) t.ponto(x + a, y + b, 'ա');
  return sombrearChao(acabar(t.m), [x, chao, 17, 3]);
}

// ---------------------------------------------------------------- Escudo de carvão

const RODA = [[0, -6], [5, -3], [5, 3], [0, 6], [-5, 3], [-5, -3]]; // apagam na ordem do relógio
/** Disco de carvão. brasas: quantas ainda ardem. Centro em (12, 12). */
function telaDoEscudo(brasas) {
  const t = new Tela(25, 25); const c = 12.5; const gasto = brasas < 4;
  const some = (x, y) => gasto && ((x - y > 11.5 && x > 16.5 && x + y > 22) || hypot(x - 3.5, y - 19.5) < 2.8);
  t.parte((x, y) => { const d = hypot(x - c, y - c); return d > 10.2 || some(x, y) ? null : d > 8.6 ? (c - x + (c - y) * 1.4 > 0 ? 1 : 0) : 'ը'; }, BEIRA);
  t.parte((x, y) => { const d = hypot(x - c, y - c); return d > 8.6 || some(x, y) ? null : d > 7.7 ? 'թ' : (c - x) + (c - y) * 1.4 > 7 ? 'է' : (c - x) + (c - y) * 1.4 < -8 ? 'թ' : 'ը'; }, CINZA);
  t.parte(elipse(c, c, 2.6, 2.6), 'զէը', { tinta: 'թ' });
  RODA.forEach(([a, b], i) => {
    const acesa = i >= 6 - brasas;
    pontos(t, 11 + a, 11 + b, acesa ? ['.բ.', 'բաբ', '.գ.'].map((l, j) => (j ? l : 'գբգ')) : ['.K.', 'KKK', '.K.']);
    if (!acesa) pontos(t, 11 + a, 13 + b, ['զKզ', '.զ.']);
    if (acesa) { t.ponto(11 + a, 13 + b, 'դ'); t.ponto(13 + a, 13 + b, 'դ'); }
  });
  if (gasto) for (const [a, b] of [[18, 6], [17, 6], [16, 7], [15, 7], [14, 8], [14, 9], [6, 18], [7, 18], [8, 17]]) t.ponto(a, b, 'K');
  return t;
}
const escudo = (brasas) => acabar(telaDoEscudo(brasas).m);

// ---------------------------------------------------------------- Cavaleiro de Cinza

/** Luz de beira: quem é escuro ganha um tom a mais onde encosta no vazio, em cima e à esquerda. */
function beira(m) {
  const sobe = { թ: 'է', ը: 'զ', է: 'α', զ: 'α' }; const vazio = (y, x) => (m[y]?.[x] ?? '.') === '.'; const troca = [];
  m.forEach((l, y) => l.forEach((c, x) => { if (sobe[c] && (vazio(y - 1, x) || (c !== 'թ' && vazio(y, x - 1) && vazio(y + 1, x - 1)))) troca.push([y, x, sobe[c]]); }));
  for (const [y, x, c] of troca) m[y][x] = c;
}
/** Espada larga de carvão, com o fio em brasa. */
function espada(t, m, ang, c) {
  const u = [sin(ang), cos(ang)]; const n = [u[1], -u[0]]; const em = (a, b) => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b];
  t.parte(capsula(em(-4, 0), em(3, 0), 1.2), 'ծկկ', { tinta: 'K' }); t.parte(elipse(...em(-4.6, 0), 1.8, 1.8), CINZA, { tinta: 'K' });
  t.parte(poligono([em(3, -3.4), em(c - 6, -4), em(c, 0), em(c - 2, 3.6), em(3, 3.4)], (x, y) => { const b = (x - m[0]) * n[0] + (y - m[1]) * n[1]; return b > 2.2 ? 'բ' : b > 1.2 ? 'դ' : b < -1.8 ? 1 : 0; }), 'զէը', { tinta: 'K' });
  t.parte(capsula(em(3, -4.8), em(3, 4.8), 1.3), 'զէը', { tinta: 'K' });
}

function cavaleiro({ passo = 0, quebrado = 0 } = {}) {
  const t = new Tela(64, 64); const chao = 58; const x = 31; const y = 45; const incl = quebrado ? -1.5 : 2;
  const perna = (px, dx, sobe, longe) => {
    const q = [px, y]; const pe = [px + dx, chao - 2 - sobe]; const j = [(q[0] + pe[0]) / 2 + 1.4, (q[1] + pe[1]) / 2 - 0.4]; const cor = longe ? LONGE : CINZA;
    t.parte(capsula(q, j, 3.2, 2.8), cor, { tinta: 'K' });
    t.parte(capsula([j[0] - 0.4, j[1] + 1.6], [pe[0], pe[1] - 1], 2.8, 2.6), cor, { tinta: 'K' });
    t.parte(elipse(pe[0] + 1.6, pe[1] + 0.4, 4.2, 2.2), cor, { tinta: 'K' });
    t.parte(capsula([j[0] - 1.6, j[1] + 0.8], [j[0] + 2, j[1] + 0.8], 0.9), longe ? 'գդդ' : 'բբգ'); // brasa no joelho
  };
  const ombro = [x + incl, y - 11];
  /** Braço em duas peças ocas, com a brasa no cotovelo. */
  const braco = (o, j, m, longe) => {
    const cor = longe ? LONGE : CINZA;
    t.parte(capsula(o, j, 2.6, 2.3), cor, { tinta: 'K' }); t.parte(capsula(j, m, 2.4, 2.8), cor, { tinta: 'K' });
    t.parte(elipse(j[0], j[1], 1.5, 1.5), longe ? 'գդդ' : 'աբգ');
    t.parte(elipse(m[0], m[1], 2.8, 2.6), cor, { tinta: 'K' });
  };
  if (quebrado) braco([ombro[0] + 7, ombro[1] + 2], [ombro[0] + 12, ombro[1] + 7], [ombro[0] + 16, ombro[1] + 10], true);
  else espada(t, [x - 10, y + 1], -1.05, 21);
  perna(x + 3, quebrado ? 5 : 5, quebrado ? 0 : 1.6, true); perna(x - 3.6, quebrado ? -4 : -3.4, 0, false);
  // Saia de placas e couraça
  t.parte(poligono([[x - 7, y - 3], [x + 6, y - 3], [x + 8, y + 4], [x + 3, y + 3], [x, y + 5], [x - 4, y + 3], [x - 8.6, y + 5]], (px) => (px < x - 3 ? 1 : px < x + 3 ? 0 : -1)), CINZA, { tinta: 'K' });
  t.parte((px, py) => { const k = (py - ombro[1] + 2) / 12; if (k < 0 || k > 1) return null; const u = (px - ombro[0] - (x - ombro[0]) * k) / (8.6 - k * 2.6); return abs(u) > 1 ? null : -u * 0.8 + (0.4 - k) * 0.5; }, CINZA, { tinta: 'K', cortes: [0.4, -0.35] });
  t.parte(capsula([x - 5, y - 2.4], [x + 5, y - 2.4], 0.8), 'բգգ', { tinta: 'K' }); // brasa na cintura
  if (quebrado) { // rachado: o fogo de dentro aparece
    pontos(t, ombro[0] - 5, ombro[1] - 1, ['.....բ...', '.....աբ..', '..բ.բաա..', '...բաաաբ.', '...աաաբ.բ', '.բբաաբ...', '.գ.բաբ...', '....գ....']);
    pontos(t, x - 5, y, ['..բ...', '..աբ..', '.բբ...', '.գ....']);
  }
  // Elmo oco e aberto em cima, como um braseiro
  const hx = ombro[0] + 1.6; const hy = ombro[1] - 5;
  t.parte(elipse(hx, hy + 4.4, 4, 1.6), 'բգգ', { tinta: 'K' });
  const lingua = (a, b, h, cor) => t.parte(poligono([[hx + a - b, hy - 4], [hx + a - b * 0.6, hy - 5 - h * 0.5], [hx + a - 1.4, hy - 4.6 - h], [hx + a + b * 0.7, hy - 5 - h * 0.3], [hx + a + b, hy - 4]], 0), cor);
  if (quebrado) { lingua(-0.6, 4.6, 9, 'գգգ'); lingua(2.4, 2.8, 6, 'գգգ'); lingua(-0.4, 3, 6, 'բբբ'); lingua(0, 1.8, 3.4, 'աաա'); } else { lingua(-0.2, 5, 1.4, 'գգգ'); lingua(0, 3.4, 0.6, 'բբբ'); }
  t.parte(poligono([[hx - 6, hy - 5], [hx - 3.4, hy - 3.4], [hx - 1, hy - 5], [hx + 1.6, hy - 3.2], [hx + 4.4, hy - 5.4], [hx + 6.4, hy - 3], [hx + 7, hy + 2], [hx + 3, hy + 5], [hx - 4, hy + 5], [hx - 6.6, hy + 2]], (px) => (px < hx - 2.6 || px > hx + 5.4 ? 1 : px < hx + 3 ? 0 : -1)), CINZA, { tinta: 'K' });
  t.parte(poligono([[hx - 2, hy - 2], [hx + 6, hy - 2], [hx + 6, hy + 1], [hx + 4, hy + 1], [hx + 4, hy + 5], [hx + 2, hy + 5], [hx + 2, hy + 1], [hx - 2, hy + 1]].map((p) => p.map(round)), 0), 'KKK');
  pontos(t, round(hx) - 1, round(hy) - 2, ['.բ..բ.', 'գաբ.աբ']); // duas brasas soltas no escuro do elmo
  if (quebrado) pontos(t, hx - 5, hy - 2, ['..բ', '.բ.', '.աբ', '..բ', '..գ']);
  // Escudo ou o que sobrou dele
  if (quebrado) {
    const e = telaDoEscudo(0); const c = [ombro[0] + 17, ombro[1] + 9];
    t.parte((px, py) => { const a = floor(px - c[0] + 12); const b = floor(py - c[1] + 12); if (a + b * 0.5 > 17 + sin(b * 1.9) * 1.8) return null; const l = e.m[b]?.[a]; return l && l !== '.' ? l : null; }, '', { tinta: 'K' });
    for (const [a, b] of [[8, -7], [11, 1], [7, 8]]) t.parte(poligono([[c[0] + a - 2, c[1] + b], [c[0] + a + 1, c[1] + b - 2], [c[0] + a + 2, c[1] + b + 1]], 0), 'էէը', { tinta: 'K' });
  } else t.carimbar(telaDoEscudo(6).m, x + 1, y - 14, { tinta: 'K' });
  // Braço da espada
  if (quebrado) {
    const m = [ombro[0] - 11, ombro[1] - 9];
    espada(t, m, PI + 0.35, 22); braco([ombro[0] - 7, ombro[1] + 1], [ombro[0] - 12, ombro[1] - 2], m, false);
  } else braco([ombro[0] - 8, ombro[1] + 1], [x - 11, y - 5], [x - 10, y + 1], false);
  t.parte(elipse(ombro[0] - 7, ombro[1] - 0.4, 4.6, 4), CINZA, { tinta: 'K', cortes: [0.3, -0.4] });
  beira(t.m);
  if (quebrado) for (const [a, b] of [[-14, 8], [12, -12], [4, -18], [-16, 16], [19, 18]]) { t.ponto(x + a, y - 8 + b, 'բ'); }
  return sombrearChao(acabar(t.m), [x + 1, chao, 14, 2.6]);
}

// ---------------------------------------------------------------- Centelha

function centelha({ incha = 0 } = {}) {
  const t = new Tela(42, 42); const chao = 34; const x = 21; const r = incha ? 6.8 : 5; const y = chao - 3 - r - (incha ? -0.4 : 0.8);
  for (const s of [-1, 1]) {
    const pe = incha ? [x + s * 5, chao - 1] : s < 0 ? [x - 5, chao - 2.4] : [x + 4, chao - 1];
    t.parte(capsula([x + s * 2.4, y + r - 1], pe, 1), 'fff', { tinta: 'K' }); t.parte(elipse(pe[0] + 0.6, pe[1], 1.7, 1.2), 'Fff', { tinta: 'K' });
  }
  const fogo = (a, b, h, cai, cor) => t.parte(poligono([[x + a - b, y - r * 0.6], [x + a - b * 0.8 + cai * 0.4, y - r - h * 0.4], [x + a + cai, y - r - h], [x + a + b * 0.8 + cai * 0.2, y - r + h * 0.1], [x + a + b, y - r * 0.6]], 0), cor.repeat(3));
  if (incha) for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.52; const p = ponta([x, y], a, r + (i % 2 ? 2.2 : 4)); const u = [cos(a) * 2.6, -sin(a) * 2.6]; const b = ponta([x, y], a, r - 2); t.parte(poligono([[b[0] - u[0], b[1] - u[1]], p, [b[0] + u[0], b[1] + u[1]]], 0), 'FFF'); }
  else { fogo(-2.4, 1.8, 2, -2.6, 'f'); fogo(0.6, 3.2, 5, -2.6, 'f'); fogo(0.8, 2, 3, -1.6, 'F'); }
  t.parte(elipse(x, y, incha ? r + 0.4 : r, incha ? r * 0.92 : r * 0.92), incha ? 'wwG' : 'Qxy', { tinta: null, cortes: incha ? [0.2, -0.45] : [0.35, -0.55] });
  t.parte((px, py) => { const d = hypot(px - x, py - y); return d <= r && d > r - 1.2 && (px - x) + (py - y) > r * 0.6 ? 0 : null; }, incha ? 'xxx' : 'FFF');
  if (incha) pontos(t, x - 4, y - 2, ['K.....K', '.K...K.', 'K.....K', '.......', '.KKKKK.', '..fff..']);
  else pontos(t, x - 3, y - 2, ['KK...KK', '.KK.KK.', '.wK.wK.', '.......', '..K..K.', '...KK..']);
  if (incha) for (const [a, b, c] of [[-12, -3, 'Q'], [11, -5, 'Q'], [-10, 5, 'F'], [11, 4, 'F'], [-8, -10, 'F'], [8, -9, 'F']]) t.ponto(x + a, y + b, c);
  return sombrearChao(acabar(t.m), [x, chao, incha ? 8 : 5.4, 1.6]);
}

// ---------------------------------------------------------------- Vagonete

function vagonete() {
  const t = new Tela(64, 48); const x = 31; const topo = 21; const fundo = 34; const chao = 42;
  /** Cristal de duas faces: clara à esquerda, funda à direita. */
  const cristal = (cx, base, l, h, giro) => {
    const em = (a, b) => [cx + a * cos(giro) + b * sin(giro), base + a * sin(giro) - b * cos(giro)];
    t.parte(poligono([em(-l, 0), em(-l, h * 0.62), em(-l * 0.2, h + 1), em(l, h * 0.52), em(l, 0)], (px, py) => { const a = (px - cx) * cos(giro) + (py - base) * sin(giro); return a < -l * 0.2 ? 1 : a < l * 0.45 ? 0 : -1; }), 'Aad', { tinta: 'K' });
  };
  t.parte(poligono([[x - 22, topo], [x - 20, topo - 4], [x + 20, topo - 4], [x + 22, topo]], 0), 'NNN', { tinta: 'K' });
  cristal(x - 9, topo + 1, 3.4, 9.4, -0.35); cristal(x + 8, topo + 1, 3.6, 10.4, 0.3); cristal(x - 1, topo + 1, 4.2, 12, -0.04);
  cristal(x - 15, topo + 2, 3, 7, -0.5); cristal(x + 15, topo + 2, 3.2, 8, 0.45); cristal(x + 4, topo + 2, 2.8, 6.4, 0.2); cristal(x - 6, topo + 2, 2.8, 6, -0.2);
  // Eixo e rodas
  t.parte(chapa(x - 18, fundo, 36, 3, 1), 'χψδ', { tinta: 'K' });
  // Caçamba: tábuas deitadas, que afinam para baixo
  const caixa = (px, py) => { const k = (py - topo) / (fundo - topo); if (k < 0 || k > 1) return null; const u = (px - x) / (22 - k * 5); return abs(u) > 1 ? null : u; };
  t.parte((px, py) => { const u = caixa(px, py); if (u === null) return null; const f = floor((py - topo) / 4.4); const v = floor(py - topo - f * 4.4); return v < 1 && f ? 'N' : v < 2 ? 1 : u > 0.75 ? -1 : 0; }, MADEIRA, { tinta: 'K' });
  for (const u of [-0.86, 0, 0.86]) t.parte((px, py) => { const v = caixa(px, py); return v === null || abs(v - u) > 0.1 ? null : v < u - 0.02 ? 1 : 0; }, FERRO, { tinta: 'K' });
  t.parte(chapa(x - 23, topo - 1, 46, 4, 1), FERRO, { tinta: 'K' });
  for (const u of [-0.86, 0, 0.86]) { t.ponto(x + u * 21, topo + 1, 'w'); t.ponto(x + u * 18.4, fundo - 3, 'w'); }
  for (const s of [-1, 1]) {
    const cx = x + s * 11; const cy = chao - 5;
    t.parte(elipse(cx, cy, 5.4, 5.4), 'χψδ', { tinta: 'K' }); t.parte(anel(cx, cy, 5.4, 5.4, 1.5), 'φχψ'); t.parte(elipse(cx, cy, 1.6, 1.6), 'φφχ', { tinta: 'K' });
    for (const [a, b, c] of [[-6, 4, 'F'], [-8, 3, 'Y'], [-9, 1, 'F'], [-7, 1, 'f'], [-11, 3, 'f'], [-5, 5, 'Y'], [-10, -1, 'f']]) t.ponto(cx + a, cy + b, c);
  }
  return sombrearChao(acabar(t.m), [x, chao, 21, 2.4]);
}

export function quadros() {
  return {
    automato_passo: automato({ passo: 1 }), automato_vira: automato({ vira: 1, giro: 0.16 }),
    torreta_parada: torreta(), torreta_carrega: torreta({ carga: 1 }),
    cinza_anda: cavaleiro({ passo: 1 }), cinza_quebrado: cavaleiro({ quebrado: 1 }),
    escudo_cheio: escudo(6), escudo_dois: escudo(2),
    centelha_pula: centelha(), centelha_incha: centelha({ incha: 1 }),
    vagonete: vagonete(),
  };
}
