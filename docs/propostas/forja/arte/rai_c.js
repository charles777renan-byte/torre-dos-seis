// Rai, versão C, "Lâmina do Relâmpago": espadachim provocador, rabo de cavalo alto e arrepiado, casaco longo sem mangas, faixa vermelha e duas espadas curtas.
// O mesmo esqueleto dos outros heróis (heroi.js).
import { Tela, capsula, elipse, poligono, linhas, TAU } from '../src/arte/boneco.js';
import { ciclo, corrente, posar } from '../src/arte/heroi.js';

// Cabelo nos desenhos à mão: 1 fundo, 2 meio, 3 luz, 4 brilho
const CABELO = { 1: 'կ', 2: '0', 3: 'լ', 4: '9' };
const RAMPA = 'լ0կ';
const cabelo = (s) => linhas(s).map((l) => l.replace(/[1-4]/g, (c) => CABELO[c]));

/** Rosto e franja em pontas. O rabo de cavalo e as pontas do alto vêm à parte. */
export const ROSTO = cabelo(`
....22333.....
..223333233...
.2333442333...
.2234433233 2.
22322333232332
22212232212322
22212222112 32.
.2122s122s12 2.
212 2s2ss2s ss2.
.212sEEEsEEE..
.112swECswEC..
..1SswCxswCx..
..2SssssssksS.
..2.SssSkwS...
..1..SsssS....
`.replaceAll(' ', ''));
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 9, cabelo('.212sssssssS..\n.112sEEEsEEE..\n..1SssssssssS.'));
export const DOENDO = trocar(DORMINDO, 13, cabelo('..2.SsssEEsS..'));

/** Mecha: uma espinha curva com larguras; em pontas, a largura final é quase zero. O brilho é uma faixa atravessada, entre luz[0] e luz[1]. */
export function mecha(t, pontos, larguras, { rampa = RAMPA, brilho = '9', luz = null, tinta = 'X', vies = 0, cortes = [0.62, -0.4] } = {}) {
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

const LAMINA = 11;
/** Espada curta e reta: aço claro, um risco de luz amarela no fio e a guarda mostarda. Devolve onde fica a ponta. */
export function espada(t, m, a, longe) {
  const d = [Math.sin(a), -Math.cos(a)];
  const em = (k, v = 0) => [m[0] + d[0] * k - d[1] * v, m[1] + d[1] * k + d[0] * v];
  t.parte(capsula(em(-2.8), em(1), 0.8), longe ? 'δXX' : 'ψδX', { tinta: 'K' });
  const lado = Math.sin(a) >= 0 ? 1 : -1; // o fio fica embaixo
  t.parte(poligono([em(1.6, -1.2), em(LAMINA, -1.2), em(LAMINA + 2.4, 1.1 * lado), em(1.6, 1.2)], (x, y) => ((x - m[0]) * -d[1] + (y - m[1]) * d[0]) * lado > 0.2 ? -1 : 1), longe ? 'ttx' : 'wwx', { tinta: 'K', cortes: [0, 0] });
  t.parte(capsula(em(1.4, -1.7), em(1.4, 1.7), 0.7), longe ? 'ձղղ' : 'հձղ', { tinta: 'K' });
  return em(LAMINA + 1.8);
}

const PERNA = 1.55; const MANGA = 1.4;
export const ROUPA = {
  medidas: { coxa: 5.6, canela: 5.7, tronco: 7.8, braco: 4.3, bastao: LAMINA + 2, cabeca: ROSTO.length },
  faisca: 'x',
  acesa: { կ: '0', 0: 'լ', լ: 'ի', ի: 'ժ', C: 'x', x: 'Q', t: 'w' },

  /** Atrás de tudo: a aba de longe do casaco e as duas pontas da faixa. */
  solto({ t, p, quadril: q }) {
    const f = p.fitas; const v = p.aba ?? 0;
    t.parte(poligono([[q[0] - 2.4, q[1] - 1], [q[0] + 2.6, q[1] - 1], [q[0] + 1.4 - v * 2.4, q[1] + 8 - v * 2], [q[0] - 8.4 - v * 5, q[1] + 9.2 - v * 5]], (x) => (x - q[0]) * -0.12 - 0.5), 'ЙЦX', { tinta: 'K' });
    const o = [q[0] - 2, q[1] - 0.6];
    for (const [r, rampa, n, g] of [[{ alto: f.alto - 0.28, onda: f.onda, fase: f.fase - 1.6 }, 'rRR', 8, 1.35], [f, 'qrR', 10, 1.6]]) {
      const c = corrente(o, r, n, 2);
      for (let i = n - 1; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], i > n - 3 ? g - (i - n + 3) * 0.45 : g), rampa, { cortes: [0.45, -0.3] });
    }
  },

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.35, PERNA), longe ? 'χψψ' : 'φχψ', { tinta: longe ? null : 'K' });
    // Bota alta: cano até o joelho, com o debrum mostarda
    t.parte(capsula(j, [pe[0], pe[1] - 0.6], PERNA + 0.1, PERNA - 0.1), longe ? 'ЦЦX' : 'ИЙЦ', { tinta: 'K', cortes: [0.5, -0.4] });
    const g = giro * 0.55;
    t.parte(capsula([pe[0] - 0.5, pe[1] + 0.1], [pe[0] + 2.4 * Math.cos(g), pe[1] + 0.3 - 2.4 * Math.sin(g)], 1.25, 1), longe ? 'ЦЦX' : 'ИЙЦ', { cortes: [0.5, -0.4] });
    t.parte(capsula([j[0] - 1.2, j[1] + 0.2], [j[0] + 1.4, j[1] + 0.2], 0.6), longe ? 'ղղղ' : 'հձձ');
  },

  braco(e, o, j, m, longe) {
    const { t, p } = e;
    t.parte(capsula(o, j, MANGA + 0.35, MANGA + 0.35), longe ? 'TTφ' : 'wtT', { tinta: 'K', cortes: [0.5, -0.3] });
    t.parte(capsula(j, m, MANGA + 0.35, MANGA - 0.1), longe ? 'TTφ' : 'wtT', { tinta: longe ? null : 'T', cortes: [0.5, -0.3] });
    const k = (u) => [m[0] + (j[0] - m[0]) * u, m[1] + (j[1] - m[1]) * u];
    t.parte(capsula(k(0.25), k(0.55), MANGA), longe ? 'ЦЦX' : 'ИЙЦ');
    if (longe) { e.outra = espada(t, m, p.outra ?? 1, true); return; }
    // Ombreira de metal, só do lado de cá
    const c = [o[0] - 0.3, o[1] + 0.2]; const d = [j[0] - o[0], j[1] - o[1]].map((v) => v / 4.3);
    t.parte(elipse(c[0], c[1], 2.7, 2.4, 0.35), 'wφχ', { tinta: 'K', cortes: [0.5, -0.35] });
    t.parte(capsula([c[0] + d[0] * 1.9 - d[1] * 2, c[1] + d[1] * 1.9 + d[0] * 2], [c[0] + d[0] * 1.9 + d[1] * 2, c[1] + d[1] * 1.9 - d[0] * 2], 0.55), 'հձձ');
  },

  arma(e, pe, topo, dir) { e.uma = espada(e.t, [topo[0] - dir[0] * ROUPA.medidas.bastao, topo[1] - dir[1] * ROUPA.medidas.bastao], e.p.bastao, false); },

  tronco({ t, p, peito, quadril: q }) {
    const v = p.aba ?? 0;
    // Camisa clara no peito, casaco aberto por cima
    t.parte(poligono([[peito[0] - 2.6, peito[1]], [peito[0] + 3.2, peito[1]], [q[0] + 2.6, q[1]], [q[0] - 2.2, q[1]]], (x) => (x > q[0] + 3 ? -1 : 0.2)), 'ttT', { tinta: 'K' });
    t.parte(poligono([[peito[0] - 3.4, peito[1]], [peito[0] + 1, peito[1]], [q[0] + 0.6, q[1] - 0.6], [q[0] - 2.8, q[1] - 0.6]], (x) => (q[0] - x) * 0.25 - 0.2), 'ИЙЦ', { tinta: 'K', cortes: [0.4, -0.5] });
    t.parte(capsula([peito[0] + 1, peito[1] + 1], [q[0] + 0.5, q[1] - 1], 0.45), 'հձձ');
    // Aba de cá do casaco: abre na frente e mostra a perna
    const aba = [[q[0] - 3, q[1] - 0.6], [q[0] + 1, q[1] - 0.6], [q[0] - 2.4 - v * 2.6, q[1] + 8 - v * 2.4], [q[0] - 7.4 - v * 4.6, q[1] + 8.2 - v * 4.6]];
    t.parte(poligono(aba, (x, y) => (q[0] - x) * 0.18 - (y - q[1]) * 0.05 - 0.1), 'ИЙЦ', { tinta: 'K', cortes: [0.45, -0.4] });
    t.parte(capsula(aba[2], aba[3], 0.55), 'հձձ');
    // Faixa larga
    t.parte(capsula([q[0] - 2.4, q[1] - 1], [q[0] + 2.4, q[1] - 0.9], 1.45), 'qrR', { tinta: 'K', cortes: [0.45, -0.35] });
  },

  cabeca(e) {
    const { t, p, cab } = e;
    // Rabo de cavalo: sobe do alto da nuca e cai em pontas; na corrida, chicoteia reto para trás
    const v = Math.max(0, p.mecha ?? 0); const f = p.fitas.fase;
    const rabo = (n, abre) => {
      let q = [cab[0] + 1.8, cab[1] + 2.4]; const c = [q];
      for (let i = 1; i <= n; i++) {
        const k = i / 8; const a = 0.8 - v * 0.25 + abre * k - Math.min(1, k * 1.7) * (1.9 - v * 1.05) + Math.sin(f - i * 0.8) * (0.08 + 0.25 * k) * (0.5 + v * 0.5);
        q = [q[0] - Math.cos(a) * 2.1, q[1] - Math.sin(a) * 2.1]; c.push(q);
      }
      return c;
    };
    mecha(t, rabo(8, -0.75), [1, 2, 2, 0.2], { rampa: '0կկ', tinta: 'K' });
    mecha(t, rabo(9, -0.15), [1, 2.2, 2.2, 0.2], { luz: [0.45, 0.55], tinta: 'K' });
    mecha(t, rabo(4, 1.3), [1, 1.8, 0.2], { tinta: 'K' });
    mecha(t, rabo(6, 0.5), [1.2, 2.4, 2, 0.2], { luz: [0.4, 0.55] });
    // Pontas arrepiadas no alto
    const s = 0.4 + v * 0.5;
    for (const [x, y, dx, dy, g] of [[4.6, 3.5, -2.4 - s, -5, 1.8], [8, 2.6, -1.6 - s, -5.4 + s, 1.9], [11, 3.6, 0.8 - s * 1.6, -4.4 + s * 0.8, 1.6]]) mecha(t, [[cab[0] + x, cab[1] + y], [cab[0] + x + dx, cab[1] + y + dy]], [g, 0.2], { tinta: 'K' });
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, cab[0], cab[1], { tinta: null });
    t.parte(elipse(cab[0] + 1.4, cab[1] + 2.4, 1.3, 1.6, 0.5), 'հձղ', { tinta: 'K' });
  },
  gola({ t, peito: [x, y] }) {
    t.parte(capsula([x - 1.4, y + 0.6], [x + 2.4, y + 1.1], 0.9), 'wtT');
    t.parte(poligono([[x - 3.8, y - 0.8], [x - 1.4, y - 0.4], [x + 0.6, y + 2.6], [x - 2.6, y + 2.4]], (px) => (px < x - 1.6 ? 0.6 : -0.1)), 'ИЙЦ', { tinta: 'K' });
  },
  luzes(e) { if (e.p.estala) estalo(e.t, e.p.estala === 1 ? e.uma : e.outra); },
};

/** Estalo na ponta que acerta. */
function estalo(t, [x, y]) {
  x = Math.floor(x); y = Math.floor(y);
  for (const [c, l] of [['x', [[4, 0], [3, -3], [3, 3], [0, -4], [0, 4], [6, 0], [-2, -3]]], ['Q', [[3, 0], [2, -2], [2, 2], [0, -3], [0, 3], [0, -2], [0, 2]]], ['w', [[-1, 0], [0, 0], [1, 0], [2, 0], [0, -1], [0, 1], [1, -1], [1, 1]]]]) for (const [i, j] of l) t.ponto(x + i, y + j, c);
}
// Parado ele já parece que vai sair: corpo para a frente, uma espada atrás e a outra apontada
const parada = (f, dorme = false) => ({
  coxas: [-0.42, 0.55], joelhos: [0.12, 0.5 + 0.12 * Math.sin(f)], inclina: 0.24 + 0.03 * Math.sin(f), x: -2, sobe: -0.4 + 0.4 * Math.sin(f), bracos: [-0.8, 1.0], cotovelos: [0.4, 0.75],
  bastao: -2.05 + 0.04 * Math.sin(f), pega: 1, mao: 0, outra: 1.05 - 0.04 * Math.sin(f), mecha: 0.25 + 0.15 * Math.sin(f), aba: 0.42 + 0.1 * Math.sin(f), dorme, fitas: { alto: -0.1 + 0.1 * Math.sin(f), onda: 0.4, fase: f },
});
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.24 + 1.12 * Math.sin(a)), joelhos: pernas.map((a) => 0.2 + 1.5 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.58, x: 0,
    sobe: 1.9 * Math.max(0, Math.sin(2 * f + 0.9)), bracos: [-1.0 - 0.15 * Math.sin(f), 1.15 + 0.12 * Math.sin(f)], cotovelos: [0.2, 0.5],
    bastao: -1.8 + 0.08 * Math.sin(f), pega: 1, mao: 0, outra: 1.35 - 0.08 * Math.sin(f), mecha: 1.4 + 0.2 * Math.sin(2 * f - 1), aba: 1 + 0.2 * Math.sin(2 * f), fitas: { alto: -0.12 + 0.1 * Math.sin(2 * f), onda: 0.4, fase: f * 2 },
  };
};
/** Estocada: um braço esticado, o outro recolhido, e o corpo inteiro atrás da ponta. */
const estocada = (k) => ({
  coxas: k ? [-1.1, 1.15] : [1.15, -1.1], joelhos: k ? [0.1, 0.95] : [0.95, 0.1], inclina: 0.68, x: -6, bracos: k ? [-1.3, 1.5] : [1.5, -1.3], cotovelos: k ? [0.3, 0.05] : [0.05, 0.3],
  bastao: k ? -1.9 : 1.55, outra: k ? 1.55 : -1.9, pega: 1, mao: 0, estala: 1 + k, mecha: 1.5, aba: 0.9, fitas: { alto: 0.05, onda: 0.4, fase: 1 + k },
});

const OLHO_PERTO = linhas(`
.EEEEE...
EEEEEEEE.
EEw9CE9wE
.EwCEECwE
..wwEECw.
..wCxExw.
...xYx...
...EES...
`);
const OLHO_LONGE = linhas(`
...EEEE
.EEEEEE
Ew9CE9E
EwCEEC.
.wwEEC.
.wCxEx.
..xYx..
..SEE..
`);
const BOCA = linhas(`
........N
.......N.
NNNNNNN..
.SkkkwS..
...SS....
`);
/** Cabeça e ombros, redesenhados grandes: para a escolha do herói e as falas. */
export function retrato() {
  const t = new Tela(46, 46);
  const liso = (pontos, letra, tinta = null) => t.parte(poligono(pontos, 0), letra.repeat(3), { tinta });
  const ponta = (a, b, c, g, luz = 0.4) => mecha(t, [a, b, c], [g * 0.7, g, 0.15], { luz: luz ? [luz, luz + 0.09] : null, tinta: 'X' });
  // Rabo de cavalo, atrás: um leque de pontas
  for (const [b, c, g] of [[[8.4, 18], [9.6, 36], 3], [[6, 17], [5, 33.6], 3.2], [[7.4, 4.8], [2, 0.8], 2.4], [[5.6, 8.6], [1.2, 12.6], 2.8], [[5.6, 13], [1.2, 24], 3.2]]) mecha(t, [[13, 7.6], b, c], [1.4, g, 0.15], { luz: [0.42, 0.5], tinta: 'K' });
  // Cabelo de trás da cabeça, com as pontas do alto
  for (const [a, b, g] of [[[21, 10], [17.4, 1.2], 2.8], [[25, 9], [24, 0.4], 3], [[30, 9], [31.6, 0.8], 2.8], [[33, 11], [39.6, 4], 2.8], [[35, 14], [42, 10.6], 2.4]]) mecha(t, [a, b], [g, 0.2], { tinta: 'K' });
  t.parte(elipse(26, 17, 11.2, 11.6), '00կ', { tinta: 'X', cortes: [0.6, -0.1] });
  // Pescoço, camisa, casaco de gola alta, ombreira
  liso([[21, 30], [31, 31], [31, 42], [20, 42]], 'S');
  liso([[21.6, 38], [27, 40], [31, 38.4], [31, 44], [22, 44]], 's');
  t.parte(poligono([[14, 46], [18.6, 39], [25, 43.4], [31, 38.6], [35, 46]], (x) => (x > 29 ? -1 : 0)), 'wtT', { tinta: 'K' });
  t.parte(poligono([[7, 46], [13, 39.4], [16, 34], [18.4, 34.6], [20.6, 40.6], [25, 46]], (x, y) => (x < 15.4 + (y - 34) * 0.2 ? 0 : -0.9)), 'ИЙЦ', { tinta: 'K' });
  t.parte(poligono([[30, 46], [31.4, 40], [33, 34.6], [35.4, 34.4], [36.6, 39.4], [42.6, 42], [44, 46]], (x, y) => (x > 33 && y < 43 ? 0 : -0.9)), 'ИЙЦ', { tinta: 'K' });
  for (const [a, b] of [[[18.2, 35], [21, 41]], [[21, 41], [25, 45.6]], [[33.2, 35], [31.4, 41]], [[31.4, 41], [30, 45.6]]]) t.parte(capsula(a, b, 0.6), 'հձձ');
  t.parte(elipse(8, 45, 7.6, 6, 0), 'wφχ', { tinta: 'K', cortes: [0.55, -0.1] });
  t.parte(elipse(6.6, 42, 5.6, 1.3, -0.35), 'հձձ');
  // Rosto
  t.parte(poligono([[16, 13], [36, 12], [37, 20], [36.6, 26.4], [34.4, 30.6], [30.8, 34.8], [28.4, 35.4], [21.6, 32], [17.4, 27.6]], (x, y) => (y < 17.4 + Math.abs(x - 27) * 0.1 || y - 28 > (x - 17) * 0.72 || x < 18.5 ? -1 : 0)), 'ssS', { tinta: 'K' });
  t.carimbar(OLHO_PERTO, 18, 19); t.carimbar(OLHO_LONGE, 30, 19);
  for (const [x, y, c] of [[29, 27, 'S'], [30, 27, 'S'], [30, 26, 'S']]) t.ponto(x, y, c);
  t.carimbar(BOCA, 25, 28); t.ponto(24, 29, 'S');
  // Franja em pontas, de uma risca de lado
  ponta([25, 6], [34.6, 8.6], [39.6, 20], 3.2);
  ponta([24, 6], [30.4, 9], [34, 13.4], 2.6);
  ponta([23, 6], [16.8, 11], [16.4, 21], 3);
  ponta([23, 6], [27, 10], [29, 20.6], 2.4);
  ponta([22, 6], [20.2, 10], [20, 15.6], 2.8);
  // As duas mechas soltas ao lado do rosto
  mecha(t, [[15.6, 14], [14.4, 23], [17.4, 33.6]], [1.8, 2.4, 0.2], { luz: [0.4, 0.5], tinta: 'X' });
  mecha(t, [[37.6, 14], [38.6, 22], [36.4, 32]], [1.2, 1.9, 0.2], { tinta: 'K' });
  // Sobrancelhas por cima da franja: a de longe, erguida
  t.parte(capsula([20, 16.6], [25.6, 17.6], 0.6), 'KKK'); t.parte(capsula([31.6, 16.4], [35.8, 14.6], 0.6), 'KKK');
  t.parte(elipse(13.6, 7.4, 1.9, 2.8, 0.5), 'հձղ', { tinta: 'K' });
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
