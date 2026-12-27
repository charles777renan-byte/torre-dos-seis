// Rai, versão A: o Ladino do Trovão. O mesmo esqueleto de Asahi (heroi.js), capa curta de viajante e duas adagas curvas.
import { Tela, capsula, elipse, poligono, ponta, linhas, TAU } from '../src/arte/boneco.js';
import { MEIO, CHAO, ciclo, corrente, quadrosDoHeroi } from '../src/arte/heroi.js';

const CABELO = 'vuЦX'; // brilho, claro, base, sombra
const CAPA = 'υωX'; const FORRO = 'հձղ'; const COURO = 'джл';

/**
 * Mecha de cabelo: uma lâmina que nasce em "a", passa perto de "b" e termina em bico em "c".
 * "luz": trecho [de, até] do comprimento em que o brilho atravessa a mecha.
 */
export function mecha(t, [a, b, c], r, rampa = CABELO, { tinta = rampa[3], luz = [0.22, 0.42] } = {}) {
  const N = 22;
  const l = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; const u = 1 - k; return [u * u * a[0] + 2 * u * k * b[0] + k * k * c[0], u * u * a[1] + 2 * u * k * b[1] + k * k * c[1], Math.max(0.42, r * (1 - k ** 1.7)), k]; });
  const m = r + 1;
  t.parte(Object.assign((x, y) => {
    let melhor = 0; let q = null;
    for (const p of l) { const d = Math.hypot(x - p[0], y - p[1]) - p[2]; if (d < melhor) { melhor = d; q = p; } }
    if (!q) return null;
    const v = ((x - q[0]) * -0.5 + (y - q[1]) * -0.87) / q[2];
    if (q[3] >= luz[0] && q[3] <= luz[1] && v > -0.25) return rampa[0];
    return v > 0.2 ? rampa[1] : v > -0.55 ? rampa[2] : rampa[3];
  }, { caixa: [Math.min(a[0], b[0], c[0]) - m, Math.min(a[1], b[1], c[1]) - m, Math.max(a[0], b[0], c[0]) + m, Math.max(a[1], b[1], c[1]) + m] }), '', { tinta });
}

/** O rosto, sem cabelo: queixo fino, olhos dourados e meio sorriso de canto. */
export const ROSTO = linhas(`
sssssssss
sssssssss
sЦЦssssss
ЦssssЦЦЦs
sssssssss
EEEEssEEE
sEwCsswCs
SswxsswxS
SssssssSS
.Sssssks.
..SkkwS..
...SSS...
`);
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 5, ['sssssssss', 'sssssssss', 'SEEEssEES']);
export const DOENDO = trocar(DORMINDO, 9, ['.Ssskkss.', '..SsskS..']);

const PERNA = 1.5; const MANGA = 1.3; const LAMINA = 10;

/** Adaga curva: lâmina de aço claro com o fio aceso. "lado": para onde ela se curva. Devolve a ponta. */
export function adaga(t, m, a, longe, lado = 1) {
  const d = [Math.sin(a), -Math.cos(a)];
  const em = (k, v = 0) => [m[0] + d[0] * k - d[1] * v * lado, m[1] + d[1] * k + d[0] * v * lado];
  const meio = (k) => -2.8 * (k / LAMINA) ** 2; const largo = (k) => 1.45 * (1 - 0.72 * (k / LAMINA) ** 2);
  const [cx, cy] = em(LAMINA / 2 + 1.5);
  t.parte(Object.assign((x, y) => {
    const k = (x - m[0]) * d[0] + (y - m[1]) * d[1] - 1.5;
    if (k < 0 || k > LAMINA) return null;
    const v = (-(x - m[0]) * d[1] + (y - m[1]) * d[0]) * lado - meio(k);
    if (Math.abs(v) > largo(k)) return null;
    return v > largo(k) - 1 ? (k > LAMINA * 0.75 ? 'Q' : 'x') : longe ? 't' : 'w';
  }, { caixa: [cx - 8, cy - 8, cx + 8, cy + 8] }), '', { tinta: 'K' });
  t.parte(capsula(em(-2.4), em(1.2), 0.95), longe ? 'жлл' : 'джл', { tinta: 'K' });
  t.parte(capsula(em(1.5, -1.5), em(1.5, 1.5), 0.7), longe ? 'zzz' : 'yyz');
  return em(1.5 + LAMINA, meio(LAMINA));
}

export const ROUPA = {
  medidas: { coxa: 5.7, canela: 5.9, tronco: 7.6, braco: 4.3, bastao: 2 + LAMINA, cabeca: 14.4 },
  faisca: 'x',
  acesa: { v: 'Q', u: 'v', Ц: 'u', C: 'x', x: 'Q', t: 'Q' },

  solto({ t, p, peito, quadril: q }) {
    // Cachecol fino: uma ponta comprida e outra curta, do nó no ombro
    const o = [peito[0] - 2.4, peito[1] + 0.4];
    const curta = corrente(o, { alto: p.fitas.alto - 0.6, onda: p.fitas.onda, fase: p.fitas.fase - 1.4 }, 4, 1.9);
    for (let i = 3; i >= 0; i--) t.parte(capsula(curta[i], curta[i + 1], 1.1), 'rRR');
    // Capa: por fora escura, por dentro mostarda
    const s = (p.aba ?? 0) * 2;
    const [ax, ay] = [peito[0] - 3.8, peito[1] + 0.2];
    const [bx, by] = [q[0] - 8 - s * 2, q[1] + 4.4 - s * 2.2]; // ponta de trás da barra
    const [dx, dy] = [q[0] - s * 1.6, q[1] + 5.4 - s * 0.7]; // ponta da frente
    t.parte(poligono([[ax + 1, ay + 1], [peito[0] + 2, peito[1] + 1], [q[0] + 2, q[1]], [dx, dy], [(bx + dx) / 2, (by + dy) / 2 + 1.4], [bx, by]], (x, y) => Math.sin((x * 0.8 - y * 0.5) * 1.4) * 0.6 + 0.1), FORRO, { tinta: 'K', cortes: [0.55, -0.35] });
    t.parte(poligono([[ax, ay], [peito[0] + 1, peito[1]], [q[0] - 1.4, q[1] - 1 - s * 0.5], [(bx + dx) / 2 - 1, (by + dy) / 2 - 1.8 - s * 0.6], [bx - 0.4, by - 0.6]], (x, y) => { const c = Math.hypot(bx - ax, by - ay); const u = ((x - ax) * (ay - by) + (y - ay) * (bx - ax)) / -c; return u < 1.5 ? 1 : u < 4 ? 0 : -1; }), CAPA, { tinta: 'K' });
    const c = corrente(o, p.fitas, 11, 2);
    for (let i = 10; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], 1.2 + (i > 7 ? 0.25 : 0), 1.2 + (i > 6 && i < 10 ? 0.25 : 0)), 'qrR', { cortes: [0.4, -0.35] });
  },

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.3, PERNA), longe ? 'δδX' : 'ψδX', { tinta: longe ? null : 'K' });
    const p = [pe[0], pe[1] - 0.7];
    t.parte(capsula(j, p, PERNA, PERNA - 0.2), longe ? 'δδX' : 'ψδX');
    // Bota justa, com a virola mostarda
    const c = ponta(j, giro, 1.6);
    t.parte(capsula(c, p, PERNA + 0.05, PERNA - 0.05), longe ? 'жлл' : COURO, { tinta: 'K' });
    const g = giro * 0.55;
    const bico = capsula([pe[0] - 0.5, pe[1]], [pe[0] + 2.2 * Math.cos(g), pe[1] + 0.3 - 2.2 * Math.sin(g)], 1.2, 1);
    const sola = Math.max(pe[1], pe[1] - 2.2 * Math.sin(g)) + 0.8;
    t.parte(Object.assign((x, y) => (y > sola ? null : bico(x, y)), { caixa: bico.caixa }), longe ? 'жлл' : COURO);
    t.parte(capsula([c[0] - Math.cos(giro) * 1.2, c[1] + Math.sin(giro) * 1.2], [c[0] + Math.cos(giro) * 1.2, c[1] - Math.sin(giro) * 1.2], 0.6), longe ? 'ղղղ' : 'ձձղ');
  },

  braco(e, o, j, m, longe) {
    const { t, p } = e;
    t.parte(capsula(o, j, MANGA + 0.25, MANGA), longe ? 'δδX' : 'ψδX', { tinta: 'K' });
    t.parte(capsula(j, m, MANGA + 0.1, MANGA), longe ? 'жлл' : '7дж', { tinta: 'K', cortes: [0.3, -0.4] }); // braçadeira
    const k = [(j[0] + m[0]) / 2, (j[1] + m[1]) / 2];
    t.ponto(k[0], k[1], longe ? 'ղ' : 'հ');
    if (!longe) {
      // A capa cobre o ombro de perto
      const [x, y] = o;
      t.parte(poligono([[x - 2.4, y - 1.8], [x + 1.6, y - 1.8], [x + 2.4, y + 2.4], [x - 0.6, y + 3.6], [x - 3.6, y + 2.8]], (a, b) => (b > y + 2.2 + (a < x ? (a - x) * -0.05 : (x - a) * 0.3) ? 'ձ' : a < x - 0.6 ? 1 : 0)), CAPA, { tinta: 'K' });
    }
    if (longe) e.outra = adaga(t, m, p.outra ?? 1, true, p.ladoOutra ?? 1);
  },

  arma(e, pe, topo, dir) { const b = ROUPA.medidas.bastao; e.uma = adaga(e.t, [topo[0] - dir[0] * b, topo[1] - dir[1] * b], e.p.bastao, false, e.p.lado ?? 1); },

  tronco({ t, peito: a, quadril: q }) {
    // Colete de couro justo, cinto fino e saiote curto
    t.parte(poligono([[q[0] - 2.8, q[1] - 1], [q[0] + 2.9, q[1] - 1], [q[0] + 3.4, q[1] + 2], [q[0] - 3.2, q[1] + 2.2]], (x) => (q[0] - x) * 0.25), COURO, { tinta: 'K' });
    t.parte(poligono([[a[0] - 3, a[1]], [a[0] + 3.3, a[1]], [q[0] + 2.6, q[1] - 1], [q[0] - 2.4, q[1] - 1]], (x) => (a[0] + 0.6 - x) * 0.3), '7дж', { tinta: 'K', cortes: [0.75, -0.2] });
    t.parte(capsula([q[0] - 2.4, q[1] - 0.7], [q[0] + 2.6, q[1] - 0.7], 0.6), 'KKK');
    t.ponto(q[0] + 1.4, q[1] - 0.7, 'y');
  },

  cabeca(e) {
    const { t, p, cab: [x, y] } = e;
    const v = p.mecha ?? 0;
    // Capuz caído nas costas
    t.parte(elipse(x + 1.6, y + 14.4, 4.4, 2.6, -0.35), CAPA, { tinta: 'K' });
    t.parte(elipse(x + 2.8, y + 13.6, 2.8, 1.3, -0.2), 'ձղղ');
    const m = (a, b, c, r, atraso = 0, o) => { const d = [-Math.max(0, v) * atraso, -v * atraso]; mecha(t, [a, [b[0] + d[0] * 0.5, b[1] + d[1] * 0.4], [c[0] + d[0], c[1] + d[1]]].map((q) => [x + q[0], y + q[1]]), r, CABELO, o); };
    // Pontas grandes, todas varridas para trás pelo vento
    m([4, 9.6], [2.4, 12.8], [0.4, 15.6], 1.5, 0.4);
    m([3.4, 7.4], [-1, 8.6], [-5, 12.6], 2.3, 0.9);
    m([3.4, 4], [-2, 2.8], [-7.6, 5], 2.5, 1);
    m([6.4, 2], [1.6, -1.8], [-4.8, -2.2], 2.5, 0.7);
    t.parte(elipse(x + 7, y + 5.4, 6.2, 5.6), 'uЦЦ', { cortes: [0.5, 0] });
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, x + 4, y + 2, { tinta: null });
    m([4.4, 4], [2.8, 8.4], [3.8, 12.2], 1.5);
    // Franja de lado: a testa aparece sobre um olho e some sobre o outro
    m([6, 2], [9.6, 1.6], [10, 5.4], 1.7);
    m([8, 1.4], [14.8, 1], [15, 10.4], 2.1);
    m([3, 4], [6.4, -2.6], [13, 1.8], 2.2, 0, { luz: [0.3, 0.6] });
  },
  gola({ t, peito: [x, y] }) {
    // Cachecol fino e o broche da capa
    t.parte(capsula([x - 2.2, y + 0.3], [x + 2.8, y + 0.7], 1.05), 'qrR', { cortes: [0.3, -0.4] });
    t.parte(elipse(x + 1.8, y + 2.2, 0.9, 0.9), 'Yyy');
  },
  luzes({ t, p, uma, outra }) {
    if (p.arco) raio(t, uma, outra, p.arco, p.barriga);
    if (p.estala) estalo(t, p.estala === 1 ? uma : outra);
  },
};

/** Arco elétrico em ziguezague entre dois pontos. "barriga": quanto ele se curva para baixo no meio. */
export function raio(t, a, b, fase = 1, barriga = 0) {
  const n = 5; const pontos = [];
  const d = [b[0] - a[0], b[1] - a[1]]; const c = Math.hypot(...d) || 1;
  for (let i = 0; i <= n; i++) { const k = i / n; const s = i && i < n ? (i % 2 ? 1.4 : -1.4) * (fase % 2 ? 1 : -1) : 0; pontos.push([a[0] + d[0] * k - (d[1] / c) * s, a[1] + d[1] * k + (d[0] / c) * s + Math.sin(k * Math.PI) * barriga]); }
  for (let i = 0; i < n; i++) t.parte(capsula(pontos[i], pontos[i + 1], 0.55), i % 2 ? 'xxx' : 'QQQ');
}
/** Estalo na ponta que acerta: miolo branco e raios amarelos. */
export function estalo(t, [x, y]) {
  x = Math.floor(x); y = Math.floor(y);
  for (const [c, l] of [['x', [[4, 0], [3, -3], [3, 3], [0, -4], [0, 4], [-3, -4], [6, 0]]], ['Q', [[3, 0], [2, -2], [2, 2], [0, -3], [0, 3], [0, -2], [0, 2]]], ['w', [[-1, 0], [0, 0], [1, 0], [2, 0], [0, -1], [0, 1], [1, -1], [1, 1]]]]) for (const [i, j] of l) t.ponto(x + i, y + j, c);
}

const parada = (f, dorme = false) => ({
  coxas: [-0.34, 0.4], joelhos: [0.06, 0.26 + 0.1 * Math.sin(f)], inclina: 0.1 + 0.03 * Math.sin(f), x: -1, sobe: -0.5 + 0.5 * Math.sin(f), bracos: [-0.5, 0.85], cotovelos: [1.2, 1.1],
  bastao: 1.75 + 0.04 * Math.sin(f), lado: 1, pega: 1, mao: 0, outra: 0.75, ladoOutra: 1, mecha: 0.4 * Math.sin(f), aba: 0.2 + 0.15 * Math.sin(f), dorme, fitas: { alto: -0.05 + 0.1 * Math.sin(f), onda: 0.5, fase: f },
});
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.26 + 1.15 * Math.sin(a)), joelhos: pernas.map((a) => 0.2 + 1.5 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.62, x: -1,
    sobe: 1.9 * Math.max(0, Math.sin(2 * f + 0.9)), bracos: [-0.45 - 0.2 * Math.sin(f), 0.3 * Math.sin(f) + 0.95], cotovelos: [0.1, 1.2],
    bastao: -1.85 + 0.12 * Math.sin(f), lado: -1, pega: 1, mao: 0, outra: 1.25 - 0.3 * Math.sin(f), mecha: 1.3 + 0.5 * Math.sin(2 * f - 1), aba: 1.5 + 0.3 * Math.sin(2 * f), fitas: { alto: 0.12 + 0.1 * Math.sin(2 * f), onda: 0.45, fase: f * 2 },
  };
};
/** Golpe: uma adaga estica, a outra fica recolhida atrás; a mão troca a cada corte. */
const golpe = (k) => ({
  coxas: k ? [-1.1, 1.15] : [1.15, -1.1], joelhos: k ? [0.1, 0.95] : [0.95, 0.1], inclina: 0.66, x: -4, bracos: k ? [-0.75, 1.5] : [1.5, -0.75], cotovelos: k ? [0.1, 0.05] : [0.05, 0.1],
  bastao: k ? -1.75 : 1.5, lado: k ? -1 : 1, outra: k ? 1.5 : -1.6, ladoOutra: k ? 1 : -1, pega: 1, mao: 0, estala: 1 + k, mecha: 1.7, aba: 1.9, fitas: { alto: 0.2, onda: 0.4, fase: 1 + k },
});

export const POSES = {
  poses: { parada: ciclo(6, (f) => parada(f)), pisca: [parada((5 / 6) * TAU, true)], corre: ciclo(8, corrida), golpe: [0, 1].map(golpe) },
  caido: { coxas: [0.05, 0.3], joelhos: [0.1, 0.5], inclina: 0, bracos: [0.5, 0.9], cotovelos: [0.4, 0.5], bastao: 0.35, outra: 0.6, pega: 1, mao: 0, dorme: true, doi: true, fitas: { alto: -1.3, onda: 0.3, fase: 1 } },
  luzes: [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]],
};

export const quadrosDeRai = () => quadrosDoHeroi('rai', POSES, ROUPA);

// Olhos de gato: o canto de fora sobe
const OLHO_PERTO = linhas(`
EE.......
.EEEEEEE.
..EEEEEEE
..wzEEzwE
..wzwECw.
..wCEExw.
...txxt..
....SS...
`);
const OLHO_LONGE = linhas(`
.....EE
.EEEEE.
EEEEEE.
wzEEzw.
wzwECw.
wCEExw.
.txxt..
..SS...
`);
/** Meio sorriso de canto, com um canino à mostra. */
const SORRISO = linhas(`
.......kk
k....kkS.
.kkkkwS..
..SS.w...
`);
/** Cabeça e ombros, redesenhados grandes. */
export function retrato() {
  const t = new Tela(46, 46);
  const m = (a, b, c, r, o) => mecha(t, [a, b, c], r, CABELO, o);
  // Capuz caído e ponta do cachecol
  for (const [a, b, r0, r1] of [[[12, 37], [5, 34.5], 2, 2.2], [[5, 34.5], [0, 36], 2.2, 2]]) t.parte(capsula(a, b, r0, r1), 'qrR', { tinta: 'K', cortes: [0.3, -0.4] });
  t.parte(elipse(15, 36.4, 10, 6.4, 0.1), CAPA, { tinta: 'K', cortes: [0.45, -0.5] });
  t.parte(elipse(18, 35, 8, 4, 0.1), 'ձղղ', { tinta: 'X' });
  t.parte(elipse(36, 38, 5, 5), CAPA, { tinta: 'K' });
  // Cabelo de trás: pontas grandes, varridas pelo vento
  m([15, 23], [11.6, 27.5], [8, 32], 3); m([13.6, 18.5], [8, 21], [2.6, 26.4], 3.6); m([13.4, 13], [6, 13.4], [0.8, 18.4], 4); m([15, 8], [8, 5.4], [2.4, 9], 3.8); m([23, 5], [17, 0.4], [9, 1.2], 3.2);
  t.parte(elipse(23.6, 14.4, 12, 11.4), 'uЦX', { cortes: [0.5, -0.2] });
  // Pescoço e ombros
  t.parte(poligono([[19.5, 29], [29, 29], [30, 41], [18.5, 41]], 0), 'SSS', { tinta: 'K' });
  t.parte(poligono([[17, 46], [20, 39], [31, 39], [33, 46]], (x) => (25 - x) * 0.12), '7дж', { tinta: 'K' });
  // Rosto
  t.parte(poligono([[15.6, 10], [35, 10], [35.2, 21], [34.4, 26], [31.4, 30.6], [27.6, 34.4], [26, 34.4], [20.6, 30.8], [17, 26], [15.6, 20]], (x, y) => (y - 25 > (x - 16) * 0.92 || x > 34.2 ? -1 : 0)), 'ssS', { tinta: 'K' });
  t.carimbar(OLHO_PERTO, 17, 20); t.carimbar(OLHO_LONGE, 29, 20);
  for (const [x, y] of [[28, 26], [28, 27], [27, 27]]) t.ponto(x, y, 'S');
  t.carimbar(SORRISO, 23, 28);
  // Lateral e franja
  m([18, 11], [14.6, 20], [18, 29.6], 2.8);
  m([21.4, 6], [27.4, 6], [27.6, 15.6], 2.8); m([23, 5], [38.6, 4.6], [36.6, 22], 3.8, { luz: [0.34, 0.5] }); m([22, 5], [33.4, 7], [31.8, 23], 3.4);
  m([14.6, 10.6], [21, -1.8], [34, 7.2], 3.8, { luz: [0.3, 0.62] });
  // Sobrancelhas por cima do cabelo, uma erguida
  t.parte(capsula([18.4, 17.6], [21.6, 15.8], 0.75), 'XXX'); t.parte(capsula([21.6, 15.8], [25.4, 17], 0.8), 'XXX'); t.parte(capsula([29, 18.4], [34, 16.8], 0.8), 'XXX');
  // Capa, barra mostarda, cachecol fino e broche
  t.parte(poligono([[2, 46], [6, 40], [14, 37.4], [21.6, 40.6], [19, 46]], (x, y) => (x + y > 62.4 ? 'ձ' : (12 - x) * 0.07 + (42 - y) * 0.14)), CAPA, { tinta: 'K', cortes: [0.45, -0.5] });
  t.parte(poligono([[32, 46], [30.6, 40.8], [36, 38], [42, 41], [44, 46]], (x, y) => (x - (y - 40) * 0.2 < 32 ? 'ձ' : (40.6 - y) * 0.2)), CAPA, { tinta: 'K', cortes: [0.45, -0.5] });
  t.parte(poligono([[15.6, 33.6], [24, 36.6], [33, 34], [33.6, 37], [25, 40.4], [15, 37]], (x, y) => (36.9 - y) * 0.45), 'qrR', { tinta: 'K', cortes: [0.3, -0.5] });
  t.parte(elipse(16, 36.4, 2.6, 2.4), 'qrR', { tinta: 'K' });
  t.parte(elipse(26, 42, 2, 2), 'Yyz', { tinta: 'K' });
  t.contornar();
  return t.m;
}

/** Só os quadros do esboço. */
export function quadros() {
  const q = quadrosDeRai();
  return Object.fromEntries(['rai_parada_0', 'rai_corre_2', 'rai_golpe_1'].map((n) => [n, q[n]]).concat([['rai_retrato', retrato()]]));
}
