// Dois chefes da Forja: o Colosso Sete (andar da oficina) e a Fênix Negra (vulcão).
// O Colosso é feito de peças que se desenham sozinhas (bracoMartelo, cabeca, ...): a peça solta é a mesma do corpo inteiro.
// A Fênix é feita de penas: toda pena, chama e cabo é uma "fita", uma linha curva com largura e cor próprias.
import { Tela, capsula, elipse, poligono, TAU } from '../src/arte/boneco.js';
import { acabar, sombrearChao } from '../src/arte/geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI, sign } = Math;
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const mais = (a, x, y) => [a[0] + x, a[1] + y];
/** Pontos de uma curva de a até b puxada por c. */
const curva = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => entre(entre(a, c, i / n), entre(c, b, i / n), i / n));
/** Eixo local: em(u, v) é um ponto a u para a frente e v para baixo de "o", com o giro da peça. */
const eixo = (o, g = 0, e = 1) => (u, v) => [o[0] + (u * cos(g) - v * sin(g)) * e, o[1] + (u * sin(g) + v * cos(g)) * e];

/** Fita: linha de pontos com raio(k) e cor(k, s, luz). k vai de 0 a 1 no comprimento, s de -1 a 1 na largura; luz é s contado do lado do sol. */
function fita(linha, raio, cor) {
  const seg = []; let total = 0;
  for (let i = 0; i + 1 < linha.length; i++) { const [a, b] = [linha[i], linha[i + 1]]; const c = hypot(b[0] - a[0], b[1] - a[1]) || 0.01; seg.push({ a, d: [(b[0] - a[0]) / c, (b[1] - a[1]) / c], c, de: total }); total += c; }
  let folga = 0; for (let i = 0; i <= 10; i++) folga = max(folga, raio(i / 10)); folga += 1;
  const xs = linha.map((p) => p[0]); const ys = linha.map((p) => p[1]);
  return Object.assign((x, y) => {
    let perto = null;
    for (const g of seg) {
      const px = x - g.a[0]; const py = y - g.a[1]; const l = max(0, min(g.c, px * g.d[0] + py * g.d[1]));
      const dist = hypot(px - g.d[0] * l, py - g.d[1] * l); if (!perto || dist < perto.dist) perto = { dist, l, g, px, py };
    }
    const { g, l, dist, px, py } = perto; const k = (g.de + l) / total; const r = raio(k); if (dist > r || r <= 0) return null;
    const s = ((py * g.d[0] - px * g.d[1]) >= 0 ? 1 : -1) * dist / r; // positivo à direita de quem anda na linha
    return cor(k, s, s * (sign(g.d[1] * 0.5 - g.d[0] * 0.87) || 1));
  }, { caixa: [min(...xs) - folga, min(...ys) - folga, max(...xs) + folga, max(...ys) + folga] });
}

// ================================================================ Colosso Sete

const LATAO = ['Y', '8', '7', '9', '0']; const LATAO_LONGE = ['8', '7', '9', '0', '0'];
const FERRO = ['t', 'φ', 'χ', 'ψ', 'δ']; const FERRO_LONGE = ['φ', 'χ', 'ψ', 'δ', 'δ'];
const OURO = ['Y', 'y', 'z', '9', '0'];
/** Reflexo de metal curvo: meio-tom na quina, faixa clara, fio de brilho, sombra e a luz que volta do chão. */
const reflexo = (l, r, fio = true) => (l > 0.84 ? r[2] : l > 0.56 ? r[1] : l > 0.36 ? (fio ? r[0] : r[1]) : l > -0.12 ? r[2] : l > -0.58 ? r[3] : l > -0.88 ? r[4] : r[3]);
const tubo = (t, a, b, r0, r1, rampa, fio = [0.15, 0.7]) => t.parte(fita([a, b], (k) => misto(r0, r1, k), (k, s, l) => reflexo(l, rampa, k > fio[0] && k < fio[1])), '', { tinta: 'K' });
const esfera = (t, [x, y], r, rampa) => t.parte(Object.assign((px, py) => {
  const u = (px - x) / r; const v = (py - y) / r; const d = hypot(u, v); if (d > 1) return null;
  const b = hypot(u + 0.36, v + 0.42); return b < 0.2 ? rampa[0] : b < 0.55 ? rampa[1] : b < 0.95 ? rampa[2] : b < 1.24 || d > 0.88 ? rampa[3] : rampa[4];
}, { caixa: [x - r, y - r, x + r, y + r] }), '', { tinta: 'K' });
/** Chapa chanfrada: "tom" dá o índice da rampa por dentro; a quina do sol clareia e a de baixo escurece. */
function chapa(t, pontos, rampa, tom = () => 2, q = 1.4) {
  const f = poligono(pontos);
  t.parte(Object.assign((x, y) => {
    if (f(x, y) === null) return null; const i = tom(x, y);
    if (f(x - q * 0.6, y - q) === null) return rampa[max(0, i - 1)];
    if (f(x + q * 0.6, y + q) === null) return rampa[min(4, i + 1)];
    return rampa[i];
  }, { caixa: f.caixa }), '', { tinta: 'K' });
}
const rebite = (t, [x, y], c = '8', e = '0') => { t.ponto(x, y, c); t.ponto(x + 1, y + 1, e); };
/** Junta: anel de ferro com o fluido ciano aceso no meio. É onde a peça se solta. */
function junta(t, c, r, longe) {
  esfera(t, c, r, longe ? FERRO_LONGE : FERRO);
  t.parte(elipse(c[0], c[1], r * 0.56, r * 0.56), 'KKK'); t.parte(elipse(c[0], c[1], r * 0.4, r * 0.4), longe ? 'add' : 'Aad');
}
const cabo = (t, pontos, r, cores) => t.parte(fita(pontos, () => r, (k, s, l) => cores[l > 0.2 ? 0 : 1]), '', { tinta: 'K' });
/** Roda dentada. */
function engrenagem(t, [x, y], r, n, giro, cor, furo = 0.34) {
  t.parte(Object.assign((px, py) => { const d = hypot(px - x, py - y); const a = atan2(py - y, px - x) + giro; const beira = cos(a * n) > 0.1 ? r : r * 0.76; return d > beira ? null : d < r * furo ? '.' : cor((px - x) / r, (py - y) / r, d / r); }, { caixa: [x - r, y - r, x + r, y + r] }), '', { tinta: 'K' });
}

/** Cabeça de bigorna: mesa e chifre de ferro, um olho só na cintura e a base que faz de queixo. */
function cabeca(t, c, giro = 0) {
  const em = eixo(c, giro);
  const v = (x, y) => -(x - c[0]) * sin(giro) + (y - c[1]) * cos(giro); const u = (x, y) => (x - c[0]) * cos(giro) + (y - c[1]) * sin(giro);
  // Cintura: a placa de latão do rosto
  chapa(t, [em(-14, -7), em(16, -7), em(13.4, 0), em(14.4, 9), em(-12.6, 9), em(-11, 0)], LATAO, (x, y) => (u(x, y) < -7 ? 1 : u(x, y) < 7 ? 2 : 3));
  // Queixo de ferro, com a grelha da voz
  chapa(t, [em(-16, 8), em(15, 7), em(19.4, 10), em(17.6, 16.4), em(-14, 17), em(-17.4, 12)], FERRO, (x, y) => (v(x, y) < 10 ? 1 : u(x, y) < -4 ? 2 : 3));
  for (const k of [-3, 1, 5, 9]) { const q = em(k, 11); for (let i = 0; i < 8; i++) t.ponto(floor(q[0]) + (i % 2), floor(q[1]) + (i >> 1), 'K'); }
  // Mesa e chifre
  chapa(t, [em(-22, -18), em(13, -18.6), em(22, -16.6), em(32, -11.4), em(31, -10), em(22, -7.4), em(15, -4.6), em(-15, -4.6), em(-22, -9)], FERRO, (x, y) => (v(x, y) < -14.6 ? 1 : v(x, y) < -9 ? 2 : 3), 1.8);
  t.parte(capsula(em(-19, -16.4), em(4, -16.9), 0.7), 'ttt'); t.parte(capsula(em(14.6, -17), em(14, -6), 0.7), 'ψψψ');
  t.parte(poligono([em(-17, -14), em(-12.6, -14), em(-12.6, -10.4), em(-17, -10.4)]), 'KKK'); // o furo quadrado da mesa
  // Olho
  t.parte(elipse(...em(5, 1.4), 7.4, 6.6), 'yz9', { tinta: '0' }); t.parte(elipse(...em(5.4, 1.6), 5.8, 5.2), 'KKK');
  t.parte(elipse(...em(5.8, 1.8), 4.6, 4.2), 'aad', { cortes: [0.2, -0.5] }); t.parte(elipse(...em(6.2, 1.8), 2.6, 2.4), 'AAA'); t.parte(elipse(...em(5.6, 1), 1.2, 1.2), 'www');
  t.parte(poligono([em(-4.4, -5.4), em(15.4, -5.4), em(14.6, 1.8), em(11, 0.4), em(-3.4, -4.6)]), 'ψψψ', { tinta: '0' }); // pálpebra: olhar pesado
  rebite(t, em(-8.4, -2), 'Y'); rebite(t, em(-8.4, 5.4), 'Y');
}

/** Martelo: a mesma peça pendurada no ombro ou de pé no chão. o: ombro; j: cotovelo; p: punho; g: giro da cabeça do martelo. */
function bracoMartelo(t, o, j, p, g = 0) {
  tubo(t, o, j, 7.4, 6.4, FERRO); // braço: pistão de ferro
  for (const k of [0.5, 0.72]) { const q = entre(o, j, k); const n = [-(j[1] - o[1]), j[0] - o[0]]; const l = hypot(...n); t.parte(capsula([q[0] + n[0] / l * 6, q[1] + n[1] / l * 6], [q[0] - n[0] / l * 6, q[1] - n[1] / l * 6], 0.7), 'ψψψ'); }
  const d = [(p[0] - j[0]), (p[1] - j[1])]; const l = hypot(...d); const em = eixo(j, atan2(d[1], d[0]));
  t.parte(fita([em(1, 0), em(l - 2, 0)], (k) => (k < 0.16 ? 8.4 : misto(10.6, 7.6, k)), (k, s, z) => (k < 0.16 || abs(k - 0.8) < 0.07 ? reflexo(z, OURO) : reflexo(z, LATAO, k > 0.24 && k < 0.6))), '', { tinta: 'K' });
  for (const s of [-4.4, 1.6]) rebite(t, em(l * 0.3, s), 'Y');
  junta(t, j, 6.4);
  // Cabeça do martelo: bloco de ferro com cinta de latão e as duas faces gastas
  const h = eixo(p, g); const v = (x, y) => -(x - p[0]) * sin(g) + (y - p[1]) * cos(g);
  const tom = (x, y) => (v(x, y) < 2.4 ? 1 : v(x, y) < 9.6 ? 2 : v(x, y) < 15.4 ? 3 : 4);
  chapa(t, [h(-15, 0), h(15, 0), h(16, 3), h(16, 16), h(14, 19), h(-14, 19), h(-16, 16), h(-16, 3)], FERRO, tom);
  for (const s of [-1, 1]) chapa(t, [h(s * 13, -2), h(s * 18, -2), h(s * 20.6, 1), h(s * 20.6, 18), h(s * 18, 21), h(s * 13, 21)], FERRO, (x, y) => max(s < 0 ? 0 : 1, tom(x, y) - (s < 0 ? 1 : 0)));
  chapa(t, [h(-6, -3), h(6, -3), h(6.6, 20.4), h(-6.6, 20.4)], OURO, (x, y) => min(4, tom(x, y)));
  t.parte(poligono([h(0, 4), h(3.6, 9), h(0, 14), h(-3.6, 9)]), '999', { tinta: '0' }); t.parte(poligono([h(0, 6), h(2, 9), h(0, 12), h(-2, 9)]), 'zzz');
  t.parte(capsula(h(-18.6, 1.4), h(-18.6, 9), 0.7), 'ttt');
}
/** Ombreira redonda de latão: cobre a junta do ombro. */
function ombreira(t, o) {
  const f = (x, y) => { const u = (x - o[0]) / 14.6; const v = (y - o[1]) / 13.6; if (v > 0.42 || u * u + v * v > 1) return null; return v; };
  t.parte((x, y) => { const v = f(x, y); if (v === null) return null; const u = (x - o[0]) / 14.6; const b = hypot(u + 0.34, v + 0.5); return v > 0.2 ? (u < -0.5 ? 'y' : u < 0.3 ? 'z' : '9') : b < 0.16 ? 'Y' : b < 0.44 ? '8' : b < 0.84 ? '7' : b < 1.14 ? '9' : '0'; }, '', { tinta: 'K' });
  t.parte(capsula([o[0] - 13.4, o[1] + 2.4], [o[0] + 13.4, o[1] + 2.4], 0.6), '000');
  for (const d of [-9, -3, 3, 9]) t.ponto(o[0] + d, o[1] + 4, d < 0 ? 'Y' : '8');
}

/** Prensa: braço de armação nua (nunca puseram a chapa) que acaba num torno em C com fuso. */
function bracoPrensa(t, o, j, p, g = 0, abre = 1) {
  engrenagem(t, o, 14, 9, 0.2, (u, v, d) => (d > 0.7 ? (u + v < -0.3 ? 'φ' : u + v < 0.7 ? 'χ' : 'ψ') : d > 0.58 ? 'δ' : u + v < 0 ? 'χ' : 'ψ'), 0);
  tubo(t, o, j, 6, 5, LATAO); junta(t, o, 6, true);
  const n = (a, b, k) => { const l = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * k, (b[0] - a[0]) / l * k]; };
  for (const s of [-1, 1]) { const w = n(j, p, 4.4 * s); tubo(t, [j[0] + w[0], j[1] + w[1]], [p[0] + w[0], p[1] + w[1]], 2.6, 2.6, FERRO); } // duas hastes
  junta(t, j, 6.6, true);
  const h = eixo(p, g); const v = (x, y) => -(x - p[0]) * sin(g) + (y - p[1]) * cos(g); const u = (x, y) => (x - p[0]) * cos(g) + (y - p[1]) * sin(g);
  // C de latão
  const quina = (x, y) => (v(x, y) < -13 ? 1 : v(x, y) > 14 ? 3 : u(x, y) < 2 ? 1 : u(x, y) < 5 ? 2 : 3);
  chapa(t, [h(-3, -13), h(2, -19), h(21, -19), h(23, -16), h(23, -11), h(9, -11), h(8, 11), h(25, 11), h(26, 15), h(24, 19), h(2, 19), h(-3, 13)], LATAO, quina);
  chapa(t, [h(8, 6), h(27, 5), h(27, 11.4), h(8, 11.4)], FERRO, (x, y) => (v(x, y) < 8 ? 1 : 3)); // mordente de baixo
  const y = -9 + (1 - abre) * 10;
  tubo(t, h(17, -26), h(17, y), 2.6, 2.6, OURO); for (let k = -23; k < y - 1; k += 3) t.parte(capsula(h(15, k), h(19, k + 1), 0.5), '999'); // fuso
  tubo(t, h(10, -26), h(24, -26), 2, 2, FERRO); // manivela
  chapa(t, [h(8, y - 2), h(27, y - 2), h(27, y + 4), h(24, y + 5), h(11, y + 5), h(8, y + 4)], FERRO, (px, py) => (v(px, py) < y ? 1 : 2));
  for (const k of [11, 15, 19, 23]) { t.parte(capsula(h(k, y + 5), h(k + 2, y + 5), 0.8), 'δδδ'); t.parte(capsula(h(k, 4.8), h(k + 2, 4.8), 0.8), 'φφφ'); }
}

/** Perna de perto: coxa de latão, pistão e um pé de sino. */
function pernaSino(t, q, p) {
  const j = [misto(q[0], p[0], 0.5) - 2, misto(q[1], p[1], 0.46)];
  tubo(t, j, mais(p, -1, -9), 5, 5, FERRO); tubo(t, q, j, 11, 9, LATAO);
  chapa(t, [mais(p, -10, -19), mais(p, 8, -19), mais(p, 11, -11), mais(p, 18, -7), mais(p, 18, -2), mais(p, -17, -2), mais(p, -17, -6), mais(p, -13, -11)], LATAO, (x) => { const u = x - p[0]; return u < -12 ? 2 : u < -4 ? 1 : u < 5 ? 2 : 3; });
  chapa(t, [mais(p, -11.4, -20.4), mais(p, 9.4, -20.4), mais(p, 10, -16), mais(p, -12, -16)], OURO, (x) => (x < p[0] - 3 ? 1 : x < p[0] + 4 ? 2 : 3));
  chapa(t, [mais(p, -18, -5), mais(p, 17, -5), mais(p, 21, -2.4), mais(p, 21, 0), mais(p, -19, 0)], FERRO, (x) => (x < p[0] - 3 ? 1 : x < p[0] + 9 ? 2 : 3));
  junta(t, j, 7.6);
}
/** Perna de longe: armação com mola e um pé de três dedos. */
function pernaMola(t, q, p) {
  const j = [misto(q[0], p[0], 0.5) + 3, misto(q[1], p[1], 0.46)];
  tubo(t, q, j, 8.6, 7.4, FERRO_LONGE); tubo(t, j, mais(p, 0, -8), 3, 3, FERRO_LONGE);
  for (let i = 0; i < 4; i++) { const y = misto(j[1] + 5, p[1] - 8, i / 3); t.parte(capsula([p[0] - 7 + (j[0] - p[0]) * (1 - i / 3), y + 1.2], [p[0] + 7.4 + (j[0] - p[0]) * (1 - i / 3), y - 1], 1.7), '899', { tinta: 'K' }); }
  chapa(t, [mais(p, -9, -10), mais(p, 8, -10), mais(p, 14, -5), mais(p, 15, 0), mais(p, -11, 0), mais(p, -11, -4)], LATAO_LONGE, (x) => (x < p[0] - 2 ? 1 : 2));
  for (const d of [-11, -2.6, 6]) chapa(t, [mais(p, d, -4.4), mais(p, d + 6, -5), mais(p, d + 9, 0), mais(p, d, 0)], FERRO_LONGE, () => 1);
  junta(t, j, 6.6, true);
}

/** Coração: engrenagem ciano de sete dentes no fundo do peito, atrás da grade. */
function coracao(t, c, exposto) {
  t.parte(elipse(...c, 15, 15), 'yz9', { tinta: 'K' }); t.parte(elipse(...c, 12.4, 12.4), 'ψδδ', { tinta: '0' }); t.parte(elipse(...c, 11, 11), 'XXX');
  t.parte(Object.assign((x, y) => { const d = hypot(x - c[0], y - c[1]); return d < 11 && d > 9.2 ? 'd' : null; }, { caixa: [c[0] - 12, c[1] - 12, c[0] + 12, c[1] + 12] }), '');
  engrenagem(t, c, 10, 7, 0.3, (u, v, d) => (d < 0.26 ? 'w' : d < 0.46 ? 'A' : d < 0.62 ? 'd' : u + v < -0.5 ? 'A' : u + v < 0.6 ? 'a' : 'd'), 0);
  const barra = (x, a, b) => { for (let y = a; y <= b; y++) { t.ponto(c[0] + x, c[1] + y, 'φ'); t.ponto(c[0] + x + 1, c[1] + y, 'ψ'); t.ponto(c[0] + x + 2, c[1] + y, 'K'); } };
  if (!exposto) for (const x of [-7, -1, 5]) barra(x, -vao(x + 0.6), vao(x + 0.6)); else { barra(-7, -8, -4); barra(5, 5, 9); barra(-1, -11, -8); } // arrebentada
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU - PI / 2; rebite(t, [c[0] + cos(a) * 13.6, c[1] + sin(a) * 13.6], sin(a) + cos(a) < 0.4 ? 'Y' : '8', '9'); }
}
const vao = (x) => Math.sqrt(11.4 * 11.4 - x * x);

/** Faísca de quatro pontas. */
const faisca = (t, x, y, r, c = 'YFf') => { for (let i = 1; i <= r; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.ponto(x + a * i, y + b * i, i === r ? c[2] : c[1]); t.ponto(x, y, c[0]); };
/** Fagulhas: tracinhos que saem de um corte e caem com o peso. */
function fagulhas(t, [x, y], de, ate, n, l, sem) {
  for (let i = 0; i < n; i++) {
    const a = misto(de, ate, (i + 0.5) / n); const r = l * (0.45 + 0.6 * abs(sin(i * 2.4 + sem))); const c = r > l * 0.8 ? 'գդ' : r > l * 0.6 ? 'Fգ' : 'YF'; const q = [x + cos(a) * r, y + sin(a) * r + r * r * 0.008];
    t.ponto(...q, c[0]); t.ponto(q[0] - cos(a), q[1] - sin(a), c[0]); for (const k of [2, 3]) t.ponto(q[0] - cos(a) * k, q[1] - sin(a) * k, c[1]);
  }
}

const C = { l: 164, a: 128, chao: 121, meio: 72 };
function colosso({ martelo = true, comCabeca = true, exposto = false, tomba = 0 }) {
  const t = new Tela(C.l, C.a); const no = (x, y) => [C.meio + x - y * tomba, C.chao + y];
  const [oL, oP] = [no(33, -83), no(-27, -79)];
  bracoPrensa(t, oL, no(46, -64), no(57, -46), exposto ? 0.24 : -0.06, exposto ? 0.6 : 1);
  pernaMola(t, no(11, -42), [C.meio + 18, C.chao - 2]);
  pernaSino(t, no(-9, -42), [C.meio - 11, C.chao]);

  // Fole da cintura e bacia, com a placa do autor em branco
  for (let i = 0; i < 4; i++) tubo(t, no(-11 + i * 0.6, -54 + i * 3), no(12 - i * 0.6, -54 + i * 3), 2.6, 2.6, FERRO, [0.1, 0.4]);
  chapa(t, [no(-17, -46), no(17, -46), no(19, -41), no(9, -34), no(-8, -34), no(-19, -40)], LATAO, (x) => (x < C.meio - 9 ? 1 : x < C.meio + 5 ? 2 : 3));
  chapa(t, [no(-5, -44), no(9, -44), no(9, -38), no(-5, -38)], OURO, (x, y) => (x + y < C.meio + C.chao - 38 ? 1 : 2));

  // Caldeira: ombros largos que afinam; o reflexo corre de alto a baixo
  const topo = -91; const fundo = -53; const meia = (y) => { const k = (y - topo) / (fundo - topo); return k < 0.12 ? misto(21, 29, k / 0.12) : k < 0.42 ? 29 + sin((k - 0.12) / 0.3 * PI) * 1.4 : misto(29, 17, ((k - 0.42) / 0.58) ** 1.1); };
  t.parte((x, y) => {
    const py = y - C.chao; const px = x - C.meio + py * tomba; if (py < topo || py > fundo) return null; const m = meia(py); const u = px / m; if (abs(u) > 1) return null;
    if (py > -57 || (py > -90 && py < -86)) return u < -0.8 ? 'z' : u < -0.35 ? 'y' : u < -0.2 ? 'Y' : u < 0.35 ? 'z' : '9'; // cintas
    if (abs(py + 85.4) < 0.6 || abs(py + 57.4) < 0.6) return '0';
    if (py < -90) return u < 0 ? '8' : '7';
    return u < -0.86 ? '7' : u < -0.6 ? '8' : u < -0.5 ? 'Y' : u < -0.4 ? '8' : u < 0.12 ? '7' : u < 0.7 ? '9' : u < 0.93 ? '0' : '9';
  }, '', { tinta: 'K' });
  t.parte(capsula(no(-17, -84), no(-13.4, -58), 0.6), '999'); for (const y of [-82, -76, -70, -64]) rebite(t, no(-20.4 + (-82 - y) * -0.14, y), 'Y', '9'); // emenda das chapas
  coracao(t, no(5, -71), exposto);

  // Pescoço
  if (comCabeca) { for (let i = 0; i < 2; i++) tubo(t, no(-6, -91 - i * 3), no(8, -91 - i * 3), 2.4, 2.4, FERRO, [0.1, 0.4]); cabeca(t, no(5, -101), 0.05); } else {
    chapa(t, [no(-9, -94), no(11, -94), no(13, -90), no(-11, -90)], FERRO, (x) => (x < C.meio ? 1 : 2));
    t.parte(elipse(...no(1, -94), 8, 2.4), 'KKK', { tinta: 'ψ' }); t.parte(elipse(...no(1, -93.6), 5, 1.4), 'aad');
    cabo(t, curva(no(-3, -94), no(-6, -106), no(-14, -100)), 1.2, ['Ю', 'Я']); cabo(t, curva(no(3, -94), no(4, -108), no(11, -105)), 1.2, ['χ', 'ψ']); cabo(t, curva(no(6, -94), no(14, -101), no(20, -94)), 1.2, ['Ю', 'Я']);
  }
  if (martelo) { bracoMartelo(t, oP, no(-46, -57), [C.meio - 47, C.chao - 24]); ombreira(t, mais(oP, -5, -3)); } else {
    junta(t, oP, 9); // o encaixe vazio, com os cabos arrancados
    cabo(t, curva(mais(oP, -4, 2), mais(oP, -14, 4), mais(oP, -13, 15)), 1.3, ['Ю', 'Я']); cabo(t, curva(mais(oP, -2, 5), mais(oP, -7, 14), mais(oP, -4, 21)), 1.3, ['χ', 'ψ']);
  }
  acabar(t.m);
  if (exposto) {
    fagulhas(t, no(1, -97), -2.7, -0.4, 9, 20, 1); fagulhas(t, mais(oP, -7, 1), 2.1, 4.3, 9, 21, 4); fagulhas(t, no(8, -68), -0.1, 1.5, 5, 24, 2);
    faisca(t, ...no(12, -108), 3); faisca(t, ...no(-46, -84), 3); faisca(t, ...no(-38, -58), 2); faisca(t, ...no(-14, -110), 2, 'Aad'); faisca(t, ...no(24, -96), 2);
  }
  return sombrearChao(t.m, [C.meio + (martelo ? -4 : 3), C.chao, martelo ? 58 : 40, 5]);
}

function pecaMartelo() {
  const t = new Tela(64, 88); const chao = 80; const p = [30, chao - 21];
  cabo(t, curva([33, 13], [44, 4], [50, 14]), 1.3, ['Ю', 'Я']); cabo(t, curva([30, 12], [30, 1], [21, 4]), 1.3, ['χ', 'ψ']); cabo(t, curva([26, 14], [14, 8], [12, 19]), 1.3, ['Ю', 'Я']);
  bracoMartelo(t, [30, 18], [37, 36], p, 0); junta(t, [30, 17], 8);
  acabar(t.m); faisca(t, 53, 17, 2); faisca(t, 17, 4, 2, 'Aad'); faisca(t, 9, 23, 2);
  return sombrearChao(t.m, [31, chao, 28, 5]);
}
function pecaCabeca() {
  const t = new Tela(74, 56); const chao = 48; const c = [32, 26];
  cabo(t, curva([22, 42], [9, 38], [5, 47]), 1.5, ['Ю', 'Я']); cabo(t, curva([26, 43], [18, 52], [11, 50]), 1.5, ['χ', 'ψ']);
  for (const i of [0, 1]) tubo(t, [21 - i, 43 + i * 3], [39 - i, 44 + i * 3], 2.6, 2.6, FERRO, [0.1, 0.4]);
  cabeca(t, c, 0.12); cabo(t, curva([36, 47], [45, 54], [54, 48]), 1.5, ['Ю', 'Я']);
  acabar(t.m); faisca(t, 4, 42, 2); faisca(t, 57, 46, 2, 'Aad');
  return sombrearChao(t.m, [31, chao, 28, 5]);
}

// ================================================================ Fênix Negra

/** Pena: carvão roxo, com o fio da borda em brasa. brasa: calor da borda (0 a 1); de: onde a borda começa a acender; tom: 0 funda, 1 meia, 2 clara. */
function pena(t, base, meio, pontaDaPena, larg, { brasa = 1, tom = 1, de = 0.2, n = 8, dentada = false } = {}) {
  const [claro, corpo, fundo] = [['ω', 'X', 'X'], ['υ', 'ω', 'X'], ['τ', 'υ', 'ω']][tom];
  const perfil = (k) => larg * min(1, 0.55 + k * 1.6) * (k > 0.58 ? max(0, 1 - ((k - 0.58) / 0.42) ** 1.7) : 1) * (dentada && k > 0.66 && k < 0.73 ? 0.74 : 1) + 0.25;
  t.parte(fita(curva(base, meio, pontaDaPena, n), perfil, (k, s, l) => {
    const r = perfil(k); const beira = (1 - abs(s)) * r; const q = k < de ? 0 : brasa * misto(0.35, 1, (k - de) / (1 - de));
    if (k > 0.95 && brasa > 0.9) return 'ա';
    if (beira < 1.1 && q) return q > 0.72 ? 'բ' : q > 0.42 ? 'գ' : 'դ';
    if (beira < 2.1 && q > 0.5) return q > 0.84 ? 'գ' : q > 0.62 ? 'դ' : 'ե';
    if (larg > 3 && abs(s) * r < 0.6 && k < 0.84) return claro; // cano
    return l > 0.2 ? corpo : fundo;
  }), '', { tinta: 'K' });
}
/** Chama em fita: crosta vinho, laranja, âmbar e miolo claro. */
const chama = (t, linha, r, { tinta = 'K', frio = 0 } = {}) => t.parte(fita(linha, (k) => r * min(1, 0.5 + k * 2.4) * (1 - k) ** 0.75 + 0.3, (k, s) => { const q = abs(s) + k * 0.55 + frio; return abs(s) < 0.34 && k < 0.5 ? 'ա' : q < 0.74 ? 'բ' : q < 1.12 ? 'գ' : 'դ'; }), '', { tinta });
const OSSO = 'ДЖk';

/** Asa. o, j, p: ombro, cotovelo e punho; de/ate: ângulos do leque da mão; dentro: ângulo das últimas penas do braço; l: comprimento. */
function asa(t, o, j, p, { de, ate, dentro, l, lado = 1, arco = 0.16, n = 6, w = 7, escura = false }) {
  const rumo = (a, c, q) => [q[0] + cos(a) * c * lado, q[1] + sin(a) * c];
  const solta = (q, a, c, larg, op) => pena(t, q, rumo(a - arco * 1.6, c * 0.55, q), rumo(a + arco * 0.2, c, q), larg, op);
  const braco = (k) => (k < 0.5 ? entre(p, j, k * 2) : entre(j, o, k * 2 - 1)); const t0 = escura ? 0 : 1;
  // Rêmiges: grandes, com a borda toda acesa. Primeiro as do braço, de dentro para fora; depois o leque da mão
  for (let i = 3; i >= 0; i--) { const k = (i + 0.8) / 4; solta(braco(k), misto(ate, dentro, k), l * misto(0.84, 0.5, k), w, { tom: 0 }); }
  for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1); solta(entre(p, braco(0.08), k), misto(de, ate, k), l * (1 - abs(k - 0.22) * 0.22), w, { tom: 0, dentada: true }); }
  // Coberteiras: só a ponta acende, para a camada de baixo aparecer
  for (let i = 3; i >= 0; i--) { const k = (i + 0.6) / 4; solta(braco(k), misto(ate, dentro, k), l * misto(0.48, 0.32, k), w * 0.94, { tom: t0, brasa: 0.7, de: 0.45 }); }
  for (let i = 4; i >= 0; i--) { const k = i / 4; solta(entre(p, braco(0.06), k), misto(de, ate, k), l * 0.5, w * 0.86, { tom: t0, brasa: 0.7, de: 0.45 }); }
  for (let i = 5; i >= 0; i--) { const k = (i + 0.3) / 6; solta(braco(k), misto(de * 0.3 + ate * 0.7, dentro, k), l * 0.27, w * 0.84, { tom: t0 + 1, brasa: 0.5, de: 0.6, n: 4 }); }
  // Dobra da asa: penugem lisa com o fio de fogo por cima, e a garra do punho
  t.parte(fita(curva(o, [j[0] * 2 - (o[0] + p[0]) / 2, j[1] * 2 - (o[1] + p[1]) / 2], p), (k) => misto(6, 3, k), (k, s, z) => ((1 - abs(s)) * misto(6, 3, k) < 1.1 && z > 0 ? (k > 0.55 ? 'բ' : 'գ') : z > 0.3 ? 'τ' : z > -0.35 ? 'υ' : 'ω')), '', { tinta: 'K' });
  if (!escura) for (let i = 4; i >= 0; i--) { const k = (i + 0.5) / 5; solta(mais(braco(k), 0, -1), misto(ate, dentro, 0.2 + k * 0.6), l * 0.17, w * 0.62, { tom: 2, brasa: 0.4, de: 0.6, n: 3 }); }
}

/** Asa dobrada do mergulho: poucas penas compridas, empilhadas de fora para dentro. em: eixo do corpo; m: 1 perto, -1 longe. */
function asaDobrada(t, em, m) {
  const pe = (a, b, c, w, op) => pena(t, em(a[0], a[1] * m), em(b[0], b[1] * m), em(c[0], c[1] * m), w, op); const longe = m < 0;
  for (const [y, x, l, w] of [[10, 0, 46, 6.4], [17, 0, 58, 7], [24, -4, 64, 7.4]]) pe([x, y], [x - l * 0.5, y + 4], [x - l, y + (y - 9) * 0.55 - 2], w, { tom: 0, dentada: true });
  for (const [y, x, l] of [[10, 6, 28], [17, 4, 33], [24, -2, 34]]) pe([x, y], [x - l * 0.5, y + 2], [x - l, y + (y - 14) * 0.3], 6.2, { tom: longe ? 0 : 1, brasa: 0.72, de: 0.4 });
  for (const [y, x, l] of [[8, 16, 20], [14, 14, 21], [20.4, 8, 20]]) pe([x, y], [x - l * 0.5, y + 1], [x - l, y + 1], 6, { tom: longe ? 1 : 2, brasa: 0.55, de: 0.5, n: 4 });
  t.parte(fita(curva(em(25, 4 * m), em(20, 18 * m), em(-6, 30 * m), 8), (k) => misto(4, 1.8, k), (k, s, z) => { const fora = s * -m; return fora > 0.42 ? (k > 0.4 ? 'բ' : 'գ') : longe ? 'ω' : z > 0 ? 'τ' : 'υ'; }), '', { tinta: 'K' });
}

/** Cabeça em perfil: máscara de osso que sobra para trás em dois espinhos, bico fino e crista de chama. */
function cabecaDaFenix(t, c, g = 0, sopra = 0) {
  const em = eixo(c, g);
  const onda = (a, b, c, d) => [...curva(em(...a), em(...b), em(...c), 6), ...curva(em(...c), em(c[0] * 2 - b[0], c[1] * 2 - b[1]), em(...d), 6).slice(1)];
  for (const [a, b, c1, d, r] of sopra
    ? [[[-3, 2], [-10, 6], [-17, 4], [-32, 7], 3], [[-2, -3], [-12, -8], [-21, -5], [-40, -9], 4], [[-3, 0], [-12, 2], [-20, -1], [-46, -1], 3.8]]
    : [[[-3, 2], [-10, 6], [-16, 2], [-26, 3], 3], [[-3, 0], [-12, 1], [-18, -6], [-33, -9], 3.8], [[-2, -3], [-10, -6], [-13, -14], [-27, -25], 4.2], [[1, -4], [-5, -10], [-3, -18], [-12, -34], 3.6]]) chama(t, onda(a, b, c1, d), r);
  t.parte(elipse(...em(-0.6, 0.6), 6.4, 5.8, g), 'υωX', { tinta: 'K' });
  t.parte(poligono([em(3, 2), em(12, 3.4), em(9.6, 5.2), em(2, 5)]), 'ЖЖЖ', { tinta: 'K' }); // bico de baixo
  t.parte(poligono([em(-11, -6.6), em(-3, -5.4), em(4, -5.8), em(11, -2.4), em(17, 2.2), em(17.4, 5.6), em(13, 3.4), em(4, 2.6), em(1, 4.6), em(-1.4, 1.4), em(-8, 0.6), em(-3, -1.6)], (x, y) => { const v = -(x - c[0]) * sin(g) + (y - c[1]) * cos(g); return v < -3 ? 1 : v < 1 ? 0 : -1; }), 'БДЖ', { tinta: 'K' });
  t.parte(poligono([em(-0.6, -3.4), em(7, -1.6), em(5, 1.4), em(0.6, 0.6)]), 'KKK'); t.parte(poligono([em(0.8, -2.2), em(5.4, -1), em(3.8, 0.6), em(1.6, 0)]), 'www'); // olho branco
  t.ponto(...em(11, -0.4), 'K');
}
/** Pescoço e peito: escamas grandes de pena; as do meio guardam mais calor, as do lado do sol são mais claras. */
function plumagem(t, linha, raio, passo = 8, calor = 0.75) {
  t.parte(fita(linha, raio, (k, s, l) => (l > 0.4 ? 'υ' : l > -0.3 ? 'ω' : 'X')), '', { tinta: 'K' });
  const n = linha.length - 1; const total = linha.slice(1).reduce((v, p, i) => v + hypot(p[0] - linha[i][0], p[1] - linha[i][1]), 0);
  const em = (k) => { const q = min(n - 0.001, k * n); const i = floor(q); const [a, b] = [linha[i], linha[i + 1]]; const c = hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: entre(a, b, q - i), d: [(b[0] - a[0]) / c, (b[1] - a[1]) / c] }; };
  const filas = max(1, floor(total / passo));
  for (let f = filas - 1; f >= 0; f--) { // da ponta para a base: cada fila cobre a de baixo
    const { p, d } = em((f + 0.15) / filas); const r = raio((f + 0.15) / filas); const m = r > 9 ? 3 : 2; const q = f % 2 ? m - 1 : m;
    for (const i of Array.from({ length: q }, (_, i) => i).sort((a, b) => abs(b - (q - 1) / 2) - abs(a - (q - 1) / 2))) {
      const s = q > 1 ? (i / (q - 1)) * 2 - 1 : 0; const z = s * (sign(-d[1] * 0.5 + d[0] * 0.87) || 1) * -1;
      const b = [p[0] - d[1] * s * r * 0.62, p[1] + d[0] * s * r * 0.62]; const e = [b[0] + d[0] * passo * 1.75 - d[1] * s * 1.2, b[1] + d[1] * passo * 1.75 + d[0] * s * 1.2];
      pena(t, b, entre(b, e, 0.5), e, max(3, r / m + 1.2), { tom: z > 0.3 ? 2 : z > -0.5 ? 1 : 0, brasa: calor * (1 - abs(s) * 0.3), de: 0.5, n: 3 });
    }
  }
}
function garra(t, o, p, g) {
  tuboDeOsso(t, o, p); const em = eixo(p, g);
  for (const [a, b] of [[[8, -3], [10, 4]], [[4, 4], [5, 10]], [[-5, 2], [-6, 8]]]) t.parte(fita(curva(p, em(...a), em(...b), 5), (k) => 2.2 * (1 - k) + 0.5, (k, s, l) => (k > 0.55 ? (l > 0 ? 'Б' : 'Д') : l > 0 ? 'Д' : 'Ж')), '', { tinta: 'K' });
}
const tuboDeOsso = (t, a, b) => t.parte(capsula(a, b, 2.4, 1.7), OSSO, { tinta: 'K' });
/** Cauda: a pluma acaba enrolada num anel que não fecha. É a marca dela: a que não termina. */
function plumaAnel(t, o, meio, fim, r, lado, w = 3.6) {
  const c = [fim[0] - r * lado, fim[1]]; const anel = Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * TAU * 0.8; const q = r * (1 - i * 0.035); return [c[0] + cos(a) * q * lado, c[1] + sin(a) * q]; });
  const linha = [...curva(o, meio, fim, 9), ...anel.slice(1)];
  const perfil = (k) => (k < 0.1 ? misto(1.6, w, k / 0.1) : misto(w, 1.1, ((k - 0.1) / 0.9) ** 1.3));
  t.parte(fita(linha, perfil, (k, s) => { const b = (1 - abs(s)) * perfil(k); if (k > 0.86) return 'ա'; if (k > 0.66) return b < 1 ? 'գ' : 'բ'; if (b < 1.1) return k > 0.35 ? 'բ' : 'գ'; if (b < 2.1) return k > 0.3 ? 'գ' : 'դ'; return k > 0.5 ? 'դ' : k > 0.3 ? 'ե' : 'ω'; }), '', { tinta: 'K' });
}

function fenixVoa() {
  const t = new Tela(180, 170); const o = [89, 84]; const em = (x, y) => [o[0] + x, o[1] + y];
  // Cauda: duas plumas que se enrolam em anel, e as penas do meio pegando fogo
  plumaAnel(t, em(-3, 18), em(-23, 26), em(-23, 60), 10, 1, 4.4); plumaAnel(t, em(4, 18), em(22, 24), em(22, 54), 9, -1, 4.2);
  chama(t, curva(em(-4, 30), em(-15, 52), em(-9, 80)), 5.4); chama(t, curva(em(5, 30), em(15, 50), em(12, 74)), 5);
  pena(t, em(-3, 18), em(-12, 40), em(-15, 64), 6.4, { tom: 0 }); pena(t, em(4, 18), em(10, 38), em(15, 60), 6.4, { tom: 0 }); pena(t, em(1, 16), em(-2, 46), em(3, 82), 7, { tom: 1 });
  asa(t, em(8, -8), em(22, -21), em(33, -30), { de: -1.3, ate: 0.62, dentro: 1.35, l: 46, w: 6.8 });
  asa(t, em(-8, -7), em(-24, -20), em(-36, -28), { de: -1.25, ate: 0.66, dentro: 1.4, l: 49, lado: -1, w: 7.4 });
  garra(t, em(-6, 17), em(-10, 30), 0.1); garra(t, em(8, 17), em(13, 28), -0.1);
  plumagem(t, [em(0, -14), em(0, 0), em(1, 14), em(1, 25)], (k) => (k < 0.4 ? misto(9, 13, k / 0.4) : misto(13, 5, (k - 0.4) / 0.6)), 8);
  plumagem(t, curva(em(8, -42), em(-12, -34), em(1, -10), 6), (k) => misto(4, 8.4, k ** 1.4), 7, 0.6);
  cabecaDaFenix(t, em(9, -45), 0.2);
  return acabar(t.m);
}

/** Mergulho: o corpo é um eixo só, com as asas dobradas em ponta de seta e o fogo ficando para trás. */
function fenixMergulha() {
  const t = new Tela(176, 140); const g = 0.6; const em = eixo([112, 92], g);
  const lingua = (a, b, c, d, r) => chama(t, [...curva(em(...a), em(...b), em(...c), 7), ...curva(em(...c), em(c[0] * 2 - b[0], c[1] * 2 - b[1]), em(...d), 7).slice(1)], r);
  // Rastro: línguas que ondulam atrás das asas e da cauda
  lingua([-20, -20], [-46, -32], [-66, -27], [-96, -33], 6); lingua([-20, 22], [-44, 36], [-62, 31], [-92, 40], 6);
  lingua([-16, -10], [-50, -20], [-74, -12], [-116, -19], 8); lingua([-16, 10], [-48, 22], [-70, 15], [-110, 22], 8); lingua([-20, 0], [-54, 6], [-80, 0], [-130, 2], 11);
  pena(t, em(-16, -3), em(-40, -6), em(-72, -5), 6, { tom: 0 }); pena(t, em(-16, 3), em(-40, 7), em(-70, 8), 6, { tom: 0 });
  asaDobrada(t, em, -1);
  plumagem(t, [em(24, 0), em(8, 0), em(-8, 0), em(-34, 0)], (k) => (k < 0.4 ? misto(6.4, 11, k / 0.4) : misto(11, 4, (k - 0.4) / 0.6)), 8);
  asaDobrada(t, em, 1);
  plumagem(t, curva(em(45, 0), em(32, -3), em(15, 0), 5), (k) => misto(4.4, 8.6, k), 7, 0.6);
  cabecaDaFenix(t, em(48, 0), g - 0.02, 1);
  return acabar(t.m);
}

/** O ovo onde ela recomeça: casca negra, luz âmbar pelas rachas, ninho de cabos de cobre e cinza. */
function fenixOvo() {
  const t = new Tela(64, 72); const [cx, cy] = [32, 36]; const chao = 64;
  const cabos = (l) => l.forEach(([a, b, c, k]) => cabo(t, curva(...[a, b, c].map(([x, y]) => [x + 2, y + 10]), 9), 1.9, k ? ['8', '7'] : ['Ю', 'Я']));
  t.parte(elipse(32, 60, 26, 6.4), 'էըթ', { tinta: 'K' });
  cabos([[[6, 46], [18, 36], [32, 41], 0], [[54, 45], [42, 35], [28, 41], 1]]);
  const [rx, ry] = [18, 24]; const meia = (y) => { const v = (y - cy) / ry; return abs(v) > 1 ? 0 : rx * Math.sqrt(1 - v * v) * (1 + v * 0.17); };
  const rachas = [[[35, 12], [31, 19], [38, 25], [34, 32], [41, 38], [37, 52]], [[38, 25], [45, 28], [48, 36]], [[34, 32], [26, 35], [21, 43]], [[41, 38], [46, 44]], [[26, 35], [27, 42]]];
  const longe = (x, y) => { let d = 99; for (const l of rachas) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]]; const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const k = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); d = min(d, hypot(x - a[0] - dx * k, y - a[1] - dy * k)); } return d; };
  t.parte((x, y) => {
    const m = meia(y); const u = (x - cx) / m; if (!m || abs(u) > 1) return null; const v = (y - cy) / ry; const d = longe(x, y);
    if (d < 0.62) return 'ա'; if (d < 1.2) return 'բ'; if (d < 1.9) return 'գ'; if (d < 2.8) return 'ե';
    const b = hypot(u + 0.46, v + 0.46); const beira = 1 - hypot(u, v * 0.98);
    return b < 0.13 ? 'V' : b < 0.26 ? 'τ' : b < 0.5 ? 'υ' : b < 0.92 ? 'ω' : beira < 0.12 && u > 0 ? 'υ' : 'X';
  }, '', { tinta: 'K' });
  chama(t, curva([35, 14], [31, 8], [36, 1]), 2.8);
  cabos([[[4, 50], [16, 41], [34, 50], 1], [[56, 50], [46, 40], [24, 49], 0], [[8, 54], [28, 44], [52, 53], 0], [[3, 47], [20, 58], [44, 52], 0], [[57, 47], [42, 58], [16, 53], 1]]);
  for (const [a, b, c] of [[[6, 60], [2, 56], [5, 50]], [[58, 60], [62, 55], [58, 49]]]) cabo(t, curva(a, b, c, 5), 1.3, ['Ю', 'Я']);
  for (const [x, y, rx, ry] of [[16, 65, 8, 2.6], [34, 66, 9, 2.6], [50, 65, 7, 2.4]]) t.parte(elipse(x, y, rx, ry), 'զէը', { tinta: 'K', cortes: [0.3, -0.4] });
  for (const [x, y] of [[14, 63], [27, 65], [39, 64], [51, 64]]) { t.ponto(x, y, 'բ'); t.ponto(x + 1, y, 'գ'); }
  acabar(t.m);
  return sombrearChao(t.m, [32, chao + 2, 30, 5]);
}

export function quadros() {
  return {
    colosso_inteiro: colosso({}), colosso_partido: colosso({ martelo: false, comCabeca: false, exposto: true, tomba: 0.05 }), peca_martelo: pecaMartelo(), peca_cabeca: pecaCabeca(),
    fenix_voa: fenixVoa(), fenix_ovo: fenixOvo(), fenix_mergulha: fenixMergulha(),
  };
}
