// Rai, versão D, "Garoto da Rua": veio do nosso mundo e não largou o moletom. Cabelo verde-escuro desfiado, uma lateral raspada, faixa mostarda na testa,
// lenço vermelho e duas adagas largas. O mesmo esqueleto dos outros heróis (heroi.js).
import { Tela, capsula, elipse, poligono, linhas, TAU } from '../src/arte/boneco.js';
import { ciclo, corrente, posar } from '../src/arte/heroi.js';

// Cabelo nos desenhos à mão: 1 fundo (e a lateral raspada), 2 meio, 3 luz, 4 brilho
const CABELO = { 1: 'Ц', 2: 'ν', 3: 'e', 4: 'μ' };
const RAMPA = 'eνЦ';
const cabelo = (s) => linhas(s).map((l) => l.replace(/[1-4]/g, (c) => CABELO[c]));

/** Rosto, franja repartida, faixa na testa, orelha e curativo. As pontas soltas vêm à parte. */
export const ROSTO = cabelo(`
....22222.....
..222333322...
.2223344332...
.22222332222..
22222222212222
12221222212222
11221հ22122122
.11Sձհհ2ձձ2ձ12
.11Sss2ssss2s2
.1ssEEEsEEEs..
..SswECswEC2..
..SswCFswCF...
..SssssssksS..
..SБssSkwS....
....SssS......
`);
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 9, cabelo('.1sssssssssS..\n..SsEEEsEEE2..\n..SssssssssS..'));
export const DOENDO = trocar(DORMINDO, 13, cabelo('...SssEEsS....'));

/** Mecha: uma espinha curva com larguras; em pontas, a largura final é quase zero. O brilho é uma faixa atravessada, entre luz[0] e luz[1]. */
export function mecha(t, pontos, larguras, { rampa = RAMPA, brilho = 'μ', luz = null, tinta = 'X', vies = 0, cortes = [0.62, -0.4] } = {}) {
  const P = [pontos[0], ...pontos, pontos.at(-1)]; const eixo = []; const n = pontos.length - 1;
  for (let i = 0; i < n; i++) for (let k = 0; k < 10; k++) {
    const u = k / 10; const [a, b, c, d] = P.slice(i, i + 4);
    eixo.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3)));
  }
  eixo.push(pontos[n]);
  const N = eixo.length - 1;
  const raio = (k) => { const v = (k / N) * (larguras.length - 1); const i = Math.min(larguras.length - 2, Math.floor(v)); return Math.max(0.35, larguras[i] + (larguras[i + 1] - larguras[i]) * (v - i)); };
  const forma = (x, y) => {
    let perto = 1e9; let q = 0;
    for (let k = 0; k <= N; k++) { const d = Math.hypot(x - eixo[k][0], y - eixo[k][1]) / raio(k); if (d < perto) { perto = d; q = k; } }
    if (perto > 1) return null;
    const a = eixo[Math.max(0, q - 1)]; const b = eixo[Math.min(N, q + 1)]; const c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = (b[1] - a[1]) / c; let ny = -(b[0] - a[0]) / c; if (nx * -0.5 + ny * -0.87 < 0) { nx = -nx; ny = -ny; }
    const s = ((x - eixo[q][0]) * nx + (y - eixo[q][1]) * ny) / raio(q); // +1 no lado da luz
    const u = q / N + s * 0.03;
    return luz && u > luz[0] && u < luz[1] && s > -0.4 ? brilho : s + vies;
  };
  const m = Math.max(...larguras) + 1; const X = eixo.map((e) => e[0]); const Y = eixo.map((e) => e[1]);
  forma.caixa = [Math.min(...X) - m, Math.min(...Y) - m, Math.max(...X) + m, Math.max(...Y) + m];
  t.parte(forma, rampa, { tinta, cortes });
}

const LAMINA = 6.4;
/** Adaga larga e curta, de um gume só. Devolve onde fica a ponta. */
export function adaga(t, m, a, longe) {
  const d = [Math.sin(a), -Math.cos(a)];
  const lado = Math.sin(a) >= 0 ? 1 : -1; // o gume fica embaixo
  const em = (k, v = 0) => [m[0] + d[0] * k - d[1] * v * lado, m[1] + d[1] * k + d[0] * v * lado];
  t.parte(capsula(em(-2.6), em(1), 0.85), longe ? 'λл0' : 'κλл', { tinta: 'K' });
  t.parte(poligono([em(1.4, -1.5), em(LAMINA, -1.5), em(LAMINA + 4, -1), em(LAMINA - 0.6, 2), em(1.4, 1.6)], (x, y) => ((x - m[0]) * -d[1] + (y - m[1]) * d[0]) * lado > 0.3 ? 1 : -1), longe ? 'ttφ' : 'wwφ', { tinta: 'K', cortes: [0, 0] });
  t.parte(capsula(em(1.4, -1.8), em(1.4, 1.8), 0.7), longe ? 'ձղղ' : 'հձղ', { tinta: 'K' });
  return em(LAMINA + 2.6);
}

const PERNA = 1.5; const BRACO = 1.25;
export const ROUPA = {
  medidas: { coxa: 5.5, canela: 5.7, tronco: 7.8, braco: 4.3, bastao: LAMINA + 2, cabeca: ROSTO.length + 0.8 },
  faisca: 'x',
  acesa: { Ц: 'ν', ν: 'e', e: 'θ', μ: 'η', C: 'x', F: 'Q', t: 'w' },

  /** Atrás de tudo: as duas pontas compridas do lenço. */
  solto({ t, p, peito }) {
    const f = p.fitas; const o = [peito[0] - 2.6, peito[1] + 0.8];
    for (const [r, rampa, n, g] of [[{ alto: f.alto - 0.5, onda: f.onda, fase: f.fase - 1.6 }, 'rRR', 6, 1.4], [f, 'qrR', 8, 1.7]]) {
      const c = corrente(o, r, n, 2);
      for (let i = n - 1; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], i > n - 3 ? g - (i - n + 3) * 0.5 : 0.9 + i * 0.12), rampa, { cortes: [0.45, -0.3] });
    }
  },

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.45, PERNA + 0.05), longe ? 'йцц' : 'ийц', { tinta: longe ? null : 'K' });
    t.parte(capsula(j, [pe[0], pe[1] - 0.8], PERNA + 0.05, PERNA - 0.2), longe ? 'йцц' : 'ийц');
    // Bota de aventureiro: cano largo, bico redondo e sola clara
    const g = giro * 0.55; const c = [pe[0] - Math.sin(giro) * 2.4, pe[1] - Math.cos(giro) * 2.4];
    t.parte(capsula(c, [pe[0], pe[1] - 0.4], PERNA + 0.3), longe ? 'λлл' : 'ικλ', { tinta: 'K', cortes: [0.5, -0.4] });
    t.parte(capsula([pe[0] - 0.5, pe[1]], [pe[0] + 2.5 * Math.cos(g), pe[1] + 0.2 - 2.5 * Math.sin(g)], 1.5, 1.3), longe ? 'λлл' : 'ικλ', { cortes: [0.5, -0.4] });
    t.parte(capsula([pe[0] - 1.4, pe[1] + 1.4], [pe[0] + 3 * Math.cos(g), pe[1] + 1.4 - 2.6 * Math.sin(g)], 0.55), longe ? 'ЖЖЖ' : 'БББ');
  },

  braco(e, o, j, m, longe) {
    const { t, p } = e;
    t.parte(capsula(o, j, BRACO + 0.15, BRACO), longe ? 'sSS' : 'ssS', { tinta: longe ? null : 'δ' });
    t.parte(capsula(j, m, BRACO), longe ? 'sSS' : 'ssS');
    // Luva sem dedos
    const k = (u) => [m[0] + (j[0] - m[0]) * u, m[1] + (j[1] - m[1]) * u];
    t.parte(capsula(k(0.15), k(0.6), BRACO + 0.4), longe ? 'ձձղ' : 'հձղ', { tinta: longe ? null : 'δ' });
    if (longe) e.outra = adaga(t, m, p.outra ?? 1, true);
    else t.parte(elipse(o[0], o[1], 1.9, 1.7), 'χψδ', { tinta: 'δ' }); // cava do moletom
  },

  arma(e, pe, topo, dir) { e.uma = adaga(e.t, [topo[0] - dir[0] * ROUPA.medidas.bastao, topo[1] - dir[1] * ROUPA.medidas.bastao], e.p.bastao, false); },

  tronco({ t, peito, quadril: q }) {
    // Moletom solto, com a barra franzida
    t.parte(poligono([[peito[0] - 3.4, peito[1]], [peito[0] + 3.2, peito[1]], [q[0] + 3.4, q[1] - 0.4], [q[0] - 3.4, q[1] - 0.4]], (x, y) => (q[0] - x) * 0.24 + 0.1 - (y - peito[1]) * 0.03), 'χψδ', { tinta: 'K', cortes: [0.6, -0.5] });
    t.parte(capsula([q[0] - 2.8, q[1] + 0.1], [q[0] + 2.8, q[1] + 0.1], 0.8), 'ψδδ', { tinta: 'K' });
    // Alça de couro com os frascos de raio
    const a = [peito[0] + 2.6, peito[1] + 1.6]; const b = [q[0] - 2.8, q[1] - 1];
    t.parte(capsula(a, b, 0.75), 'ικλ');
    for (const u of [0.38, 0.8]) { const [x, y] = [a[0] + (b[0] - a[0]) * u + 0.6, a[1] + (b[1] - a[1]) * u + 0.6]; t.parte(capsula([x, y], [x, y + 1.4], 0.9), 'Qxx', { tinta: null }); }
  },

  cabeca(e) {
    const { t, p, cab: [x, y], peito } = e;
    const v = Math.max(0, p.mecha ?? 0); const b = 0.4 * Math.sin(p.fitas.fase);
    // Capuz abaixado nas costas
    t.parte(elipse(peito[0] - 3.4, peito[1] + 0.6, 3, 2.4, -0.4), 'χψδ', { tinta: 'K', cortes: [0.35, -0.5] });
    // Pontas soltas: nuca e alto da cabeça, para trás
    const p3 = (de, para, g) => mecha(t, [[x + de[0], y + de[1]], [x + (de[0] + para[0]) / 2 - 0.4, y + (de[1] + para[1]) / 2 - 0.5], [x + para[0] - v * 0.9, y + para[1] + b - (para[1] > 5 ? v * 1.4 : -v * 0.8)]], [g * 0.8, g, 0.2], { tinta: 'K', luz: [0.35, 0.5], cortes: [0.7, -0.3] });
    p3([3, 9], [-3.4, 13], 1.5); p3([3, 6], [-6, 7], 2); p3([4.4, 3.4], [-5, 0], 2.1); p3([7.6, 2.4], [1.4, -4.6], 2.1); p3([10.4, 2.4], [8.6, -4], 1.8);
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, x, y, { tinta: null });
    // A mecha comprida da frente
    mecha(t, [[x + 9, y + 2], [x + 12.6, y + 1.8], [x + 16.4 - v, y + 3.6 - v]], [1.5, 1.7, 0.2], { tinta: 'K', luz: [0.4, 0.6] });
    mecha(t, [[x + 9.6, y + 3.6], [x + 13, y + 5.4 - v * 0.4], [x + 14.6 - v, y + 11 - v * 1.6]], [1.4, 1.6, 0.2], { tinta: 'Ц' });
  },
  gola({ t, peito: [x, y] }) {
    t.parte(capsula([x - 2.8, y + 0.9], [x + 3, y + 1.7], 1.35), 'qrR', { cortes: [0.4, -0.4] });
  },
  luzes(e) { const { t, p, uma, outra } = e; if (p.arco) raio(t, uma, outra, p.arco, p.barriga); if (p.estala) estalo(t, p.estala === 1 ? uma : outra); },
};

/** Arco elétrico em ziguezague entre dois pontos, sem encostar neles. "sai": quanto ele se curva para a frente no meio. */
export function raio(t, a, b, fase = 1, sai = 0) {
  const n = 6; const d = [b[0] - a[0], b[1] - a[1]]; const c = Math.hypot(...d) || 1;
  const em = (i) => { const k = i / n; const s = (i % 2 ? 1.2 : -1.2) * (fase % 2 ? 1 : -1); const m = Math.sin(k * Math.PI) * sai; return [a[0] + d[0] * k - (d[1] / c) * s + m, a[1] + d[1] * k + (d[0] / c) * s]; };
  for (let i = 1; i < n; i++) t.parte(capsula(em(i), em(i + 1), 0.55), i % 2 ? 'QQQ' : 'xxx');
}
/** Estalo na ponta que acerta. */
function estalo(t, [x, y]) {
  x = Math.floor(x); y = Math.floor(y);
  for (const [c, l] of [['x', [[4, 0], [3, -3], [3, 3], [0, -4], [0, 4], [6, 0], [-2, -3]]], ['Q', [[3, 0], [2, -2], [2, 2], [0, -3], [0, 3], [0, -2], [0, 2]]], ['w', [[-1, 0], [0, 0], [1, 0], [2, 0], [0, -1], [0, 1], [1, -1], [1, 1]]]]) for (const [i, j] of l) t.ponto(x + i, y + j, c);
}
// Parado ele quica na ponta dos pés: corpo para a frente, as duas adagas quase se tocando
const parada = (f, dorme = false) => ({
  coxas: [-0.4, 0.62], joelhos: [0.2, 0.7 + 0.15 * Math.sin(f)], inclina: 0.28 + 0.03 * Math.sin(f), x: -3, sobe: -0.4 + 0.5 * Math.sin(f), bracos: [-0.55, 1.25], cotovelos: [1.3, 0.95],
  bastao: 1.8 + 0.05 * Math.sin(f), pega: 1, mao: 0, outra: 1.0, arco: 1, barriga: 1.5, mecha: 0.2 + 0.2 * Math.sin(f), dorme, fitas: { alto: 0.02 + 0.1 * Math.sin(f), onda: 0.45, fase: f },
});
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.26 + 1.15 * Math.sin(a)), joelhos: pernas.map((a) => 0.2 + 1.5 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.6, x: -1,
    sobe: 1.9 * Math.max(0, Math.sin(2 * f + 0.9)), bracos: [-1.05 - 0.2 * Math.sin(f), 1.0 + 0.2 * Math.sin(f)], cotovelos: [0.3, 1.0],
    bastao: -1.7 + 0.1 * Math.sin(f), pega: 1, mao: 0, outra: 1.35 - 0.2 * Math.sin(f), mecha: 1.3 + 0.4 * Math.sin(2 * f - 1), fitas: { alto: 0.05 + 0.1 * Math.sin(2 * f), onda: 0.45, fase: f * 2 },
  };
};
/** Estocada: um braço esticado, o outro recolhido, e o corpo inteiro atrás da ponta. */
const estocada = (k) => ({
  coxas: k ? [-1.1, 1.15] : [1.15, -1.1], joelhos: k ? [0.1, 0.95] : [0.95, 0.1], inclina: 0.68, x: -5, bracos: k ? [-0.9, 1.5] : [1.5, -1], cotovelos: k ? [1.9, 0.05] : [0.05, 1.9],
  bastao: 1.6, outra: 1.55, pega: 1, mao: 0, arco: 1 + k, barriga: 0, estala: 1 + k, mecha: 1.6, fitas: { alto: 0.05, onda: 0.4, fase: 1 + k },
});

const OLHO_PERTO = linhas(`
.EEEEE...
EEEEEEEE.
EEw9CE9wE
.EwCEECwE
..wwEECw.
..wFxExw.
...xYx...
...EES...
`);
const OLHO_LONGE = linhas(`
...EEEE
.EEEEEE
Ew9CE9E
EwCEEC.
.wwEEC.
.wFxEx.
..xYx..
..SEE..
`);
const BOCA = linhas(`
.......NN
N.....NN.
.NNNNNN..
...SkwS..
....S....
`);
/** Cabeça e ombros, redesenhados grandes: para a escolha do herói e as falas. */
export function retrato() {
  const t = new Tela(46, 46);
  const liso = (pontos, letra, tinta = null) => t.parte(poligono(pontos, 0), letra.repeat(3), { tinta });
  const ponta = (a, b, c, g, tinta = 'X', luz = 0.4) => mecha(t, [a, b, c], [g * 0.7, g, 0.15], { luz: luz ? [luz, luz + 0.09] : null, tinta });
  // Lenço ao vento e capuz, atrás
  mecha(t, [[14, 37], [7, 35], [1.4, 37.6]], [2, 2.4, 0.4], { rampa: 'rRR', tinta: 'K' });
  mecha(t, [[15, 36], [8, 31], [1.4, 31.4]], [2, 2.6, 0.5], { rampa: 'qrR', tinta: 'K', cortes: [0.3, -0.4] });
  t.parte(elipse(12, 42, 8.4, 5.6, -0.3), 'χψδ', { tinta: 'K', cortes: [0.45, -0.3] });
  // Nuca e pontas para trás
  ponta([18, 26], [11, 30], [6.4, 28.4], 2.4, 'K'); ponta([18, 22], [10, 24.6], [3, 22], 3.2, 'K'); ponta([18, 16], [9, 17], [1.6, 12.4], 3.8, 'K');
  ponta([20, 11], [11.6, 9.6], [6, 3.4], 3.8, 'K'); ponta([24, 9], [18, 5.6], [15.4, 1], 3.6, 'K'); ponta([29, 8], [26.6, 5], [26.6, 1.2], 3.2, 'K');
  t.parte(elipse(24.6, 16, 11.6, 10.6), 'eνЦ', { tinta: 'X', cortes: [0.8, -0.1] });
  // Pescoço, moletom
  liso([[21, 29], [31, 31], [31, 42], [20, 42]], 'S');
  t.parte(poligono([[3, 46], [8, 42], [17, 39], [33, 39], [39.6, 41.4], [43, 46]], (x, y) => (43.6 - y) * 0.2 - (x - 24) * 0.02), 'χψδ', { tinta: 'K', cortes: [0.5, -0.3] });
  t.parte(poligono([[30, 41], [33.4, 35.4], [37.4, 36.6], [38, 41], [33, 45]], (x) => (x > 35 ? 0 : -1)), 'χψδ', { tinta: 'K' });
  // Alça de couro com um frasco de raio
  t.parte(capsula([39, 40], [31, 47], 1.5), 'ικλ', { tinta: 'K' });
  t.parte(capsula([35.4, 41.6], [35.4, 44.6], 1.9), 'Qxx', { tinta: 'K' }); t.parte(capsula([34.6, 39.6], [36.2, 39.6], 0.9), 'БДЖ', { tinta: 'K' }); t.ponto(34, 42, 'w'); t.ponto(34, 43, 'w');
  // Lenço
  t.parte(poligono([[17, 35], [25, 38.6], [33.4, 35], [34, 38.6], [27, 43.4], [16.4, 39.4]], (x, y) => (38.6 - y) * 0.35 - Math.abs(x - 25) * 0.02), 'qrR', { tinta: 'K', cortes: [0.4, -0.5] });
  // Rosto e orelha
  t.parte(poligono([[16.4, 13], [36, 12], [37, 20], [36.6, 26.4], [34.4, 30.6], [30.8, 34.8], [28.4, 35.4], [21.6, 32], [17.6, 27.6]], (x, y) => (y - 28 > (x - 17) * 0.72 || x > 36 ? -1 : 0)), 'ssS', { tinta: 'K' });
  // Lateral raspada, com um risco de navalha
  t.parte(poligono([[13, 13], [21, 13], [19.4, 19], [17.8, 21], [17.4, 24.6], [13, 24]], (x, y) => { const k = y + x * 0.5; return k > 27.4 && k < 28.6 ? 'S' : k < 26 ? 0 : -1; }), '3ν3', { tinta: 'K' });
  t.parte(elipse(15.4, 25.4, 2.4, 3), 'sss', { tinta: 'K' }); t.parte(elipse(15.8, 25.8, 1, 1.5), 'SSS');
  t.carimbar(OLHO_PERTO, 18, 20); t.carimbar(OLHO_LONGE, 30, 20);
  for (const [x, y, c] of [[29, 28, 'S'], [30, 28, 'S'], [30, 27, 'S']]) t.ponto(x, y, c);
  t.carimbar(BOCA, 26, 28);
  // Curativo
  t.carimbar(linhas('..ЮПБЮ\n.ЮЮБЮЮ\n.ЯЮЮЯ.'), 18, 29);
  // Faixa na testa, com a franja repartida caindo por cima
  t.parte(poligono([[14.6, 14.4], [26, 15.6], [37.4, 13.4], [37.4, 16], [26, 18.4], [15.6, 17.2]], (x, y) => (y < 16 ? 1 : 0)), 'հձղ', { tinta: 'K' });
  t.parte(capsula([20, 18.6], [25.6, 19], 0.5), 'KKK');
  ponta([22, 7], [31, 7], [38.6, 14], 3.4, 'X'); ponta([22, 6], [34, 10], [40, 25.4], 3.4, 'X'); ponta([22, 7], [30, 11], [34.6, 20.6], 3.2); ponta([21, 7], [25.4, 12], [29, 22], 3);
  ponta([21, 7], [18.6, 10], [20, 16], 2.8);
  t.contornar();
  return t.m;
}

export const POSES = {
  parada: ciclo(6, (f) => parada(f)), pisca: [parada((5 / 6) * TAU, true)], corre: ciclo(8, corrida), golpe: [0, 1].map(estocada),
};

/** Só os quadros do esboço. */
export function quadros() {
  return { rai_parada_0: posar(POSES.parada[0], ROUPA).m, rai_corre_2: posar(POSES.corre[2], ROUPA).m, rai_golpe_1: posar(POSES.golpe[1], ROUPA).m, rai_retrato: retrato() };
}
