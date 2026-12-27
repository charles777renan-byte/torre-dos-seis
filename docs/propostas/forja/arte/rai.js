// Rai, o consertador de fliperamas: o mesmo esqueleto de Asahi (heroi.js), jaqueta de oficina, óculos de solda e duas chaves de fenda.
import { Tela, capsula, elipse, poligono, linhas, TAU } from '../src/arte/boneco.js';
import { MEIO, CHAO, ciclo, corrente, quadrosDoHeroi } from '../src/arte/heroi.js';

/** O rosto e os óculos erguidos na testa. O cabelo vem à parte, em cachos (ver CACHOS). Sobrancelhas desiguais e sorriso torto. */
export const ROSTO = linhas(`
.....yyy...yy..
....ywaaz.ywaz.
ψψψψyaaaZZyaaz.
XXXXyaadzzyadz.
...ծSzzzSSSzzS.
..ծծSկկկssssss.
..ծծssssssկկկs.
..sծssEEssEEss.
.sSSsswCsswCsS.
..SSSsCxssCxsS.
....SssssssskS.
.....SsskwwkS..
......SSsssS...
.......SSS.....
`.replaceAll('Z', 'z'));
/** Outras caras: olhos fechados, e a de quem levou um golpe. */
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 7, ['..sծssssssssss.', '.sSSsssssssssS.', '..SSSsEEssEEsS.']);
export const DOENDO = trocar(DORMINDO, 10, ['....SssssssssS.', '.....SssEEEsS..']);

/** Cachos: [x, y, raio x, raio y, atraso], a partir do canto da cabeça, de trás para a frente. O atraso faz os de trás balançarem mais. */
const CACHOS = [
  [0.4, 11.6, 2.6, 2.4, 0.7], [-2.6, 11.2, 2.3, 2.1, 1], [-4.6, 7.6, 2.8, 2.6, 1], [-0.8, 7.4, 3, 2.8, 0.6],
  [-3.6, 3, 3.2, 2.9, 0.8], [0.4, 3.4, 3.2, 2.8, 0.4], [-0.2, -0.4, 3.1, 2.7, 0.5], [4.8, -1, 3.3, 2.7, 0.2], [9.8, -0.3, 2.9, 2.5, 0], [5, 2.2, 3.2, 2, 0.1],
];
/** Um cacho: gomo redondo, com o brilho no alto e a sombra embaixo. */
const cacho = (x, y, rx, ry, claro) => { const f = elipse(x, y, rx, ry); return Object.assign((a, b) => { const v = f(a, b); return v === null ? null : claro && v > 0.55 ? '7' : v > 0.1 ? 'խ' : v > -0.62 ? 'ծ' : 'կ'; }, { caixa: f.caixa }); };

const PERNA = 1.65; const MANGA = 1.45; const HASTE = 9;

/** Chave de fenda: cabo de plástico, haste de aço e a ponta chata. Devolve onde fica a ponta. */
export function chave(t, m, a, longe) {
  const d = [Math.sin(a), -Math.cos(a)];
  const em = (k, v = 0) => [m[0] + d[0] * k - d[1] * v, m[1] + d[1] * k + d[0] * v];
  t.parte(capsula(em(2), em(2 + HASTE), 0.75), longe ? 'φφχ' : 'wtφ', { tinta: 'K', cortes: [0.2, -0.5] });
  t.parte(capsula(em(1 + HASTE), em(2.4 + HASTE), 0.8, 1.2), longe ? 'tφφ' : 'wwt');
  t.parte(capsula(em(-2.6), em(1.8), 1.35, 1.2), longe ? 'add' : 'Aad', { tinta: 'K' });
  return em(3.2 + HASTE);
}

export const ROUPA = {
  medidas: { coxa: 5.5, canela: 5.6, tronco: 7.8, braco: 4.3, bastao: 2 + HASTE, cabeca: 15 },
  faisca: 'x',
  // Desperta: o castanho clareia só um tom (nunca loiro), e os olhos, as lentes e as hastes acendem em amarelo.
  acesa: { 7: 'ι', խ: '7', ծ: 'խ', կ: 'ծ', C: 'x', a: 'Q', A: 'w', d: 'x', φ: 'Q' },

  solto() {},

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.45, PERNA + 0.1), longe ? 'ЙЦЦ' : 'ИЙЦ', { tinta: longe ? null : 'K' });
    t.parte(capsula(j, [pe[0], pe[1] - 0.8], PERNA, PERNA - 0.2), longe ? 'ЙЦЦ' : 'ИЙЦ');
    // Bota: cano e bico, com a sola clara
    const g = giro * 0.55;
    const c = [pe[0] - Math.sin(giro) * 1.2, pe[1] - Math.cos(giro) * 1.2];
    t.parte(capsula(c, [pe[0], pe[1] - 0.7], PERNA - 0.1), longe ? 'λλ0' : 'κλλ', { tinta: 'K' });
    const bico = capsula([pe[0] - 0.6, pe[1]], [pe[0] + 2.3 * Math.cos(g), pe[1] + 0.2 - 2.3 * Math.sin(g)], 1.4, 1.25);
    const sola = Math.max(pe[1], pe[1] - 2.3 * Math.sin(g)) + 0.8; // chata embaixo
    t.parte(Object.assign((x, y) => (y > sola ? null : bico(x, y)), { caixa: bico.caixa }), longe ? 'λλ0' : 'ικλ', { cortes: [0.4, -0.5] });
    // Joelheira
    t.parte(elipse(j[0] + 0.5, j[1], 1.6, 1.7), longe ? 'χψψ' : 'φχψ', { tinta: longe ? null : 'Ц' });
  },

  braco(e, o, j, m, longe) {
    const { t, p } = e;
    t.parte(capsula(j, m, MANGA, MANGA), longe ? 'ղղղ' : 'հձղ', { tinta: longe ? 'K' : 'ղ' });
    t.parte(capsula(o, j, MANGA + 0.35, MANGA + 0.15), longe ? 'ղղղ' : 'հձղ', { tinta: 'K', cortes: [0.45, -0.3] });
    if (longe) e.outra = chave(t, m, p.outra ?? 1, true);
  },

  arma(e, pe, topo, dir) { e.uma = chave(e.t, [topo[0] - dir[0] * ROUPA.medidas.bastao, topo[1] - dir[1] * ROUPA.medidas.bastao], e.p.bastao, false); },

  tronco({ t, peito, quadril: q }) {
    // Camiseta escura, que aparece na frente e embaixo da jaqueta
    t.parte(capsula([q[0], q[1] - 1.5], [q[0], q[1] + 0.8], 2.7), 'ЙЙЦ', { tinta: 'K' });
    t.parte(poligono([[peito[0] - 2.6, peito[1]], [peito[0] + 3.4, peito[1]], [q[0] + 2.8, q[1] - 0.5], [q[0] - 2.2, q[1] - 0.5]], 0), 'ψψδ', { tinta: 'K' });
    // Jaqueta curta e aberta
    t.parte(poligono([[peito[0] - 3.6, peito[1]], [peito[0] + 1.4, peito[1]], [q[0] + 0.8, q[1] - 2.2], [q[0] - 2.9, q[1] - 2.2]], (x, y) => (q[0] - x) * 0.25 - 0.1 - (y - peito[1]) * 0.05), 'հձղ', { tinta: 'K', cortes: [0.6, 0] });
    // Cinto de ferramentas: couro, fivela e a bolsa atrás
    t.parte(capsula([q[0] - 2.6, q[1] - 0.4], [q[0] + 2.6, q[1] - 0.4], 0.95), '7дж', { tinta: 'K' });
    t.ponto(q[0] + 1.6, q[1] - 0.6, 'y');
    t.parte(poligono([[q[0] - 4, q[1] - 0.6], [q[0] - 0.8, q[1] - 0.6], [q[0] - 1, q[1] + 2.8], [q[0] - 3.8, q[1] + 2.8]], (x, y) => (y < q[1] + 0.6 ? 1 : 0)), '8дж', { tinta: 'K' });
  },

  cabeca(e) {
    const { t, p, cab, peito } = e;
    // As duas pontas da bandana, soltas para trás
    const f = p.fitas;
    const o = [peito[0] - 3, peito[1] + 1];
    for (const [ritmo, rampa, n] of [[{ alto: f.alto - 0.75, onda: f.onda, fase: f.fase - 1.6 }, 'rRR', 5], [f, 'qrR', 6]]) {
      const c = corrente(o, ritmo, n, 2.1);
      const raio = (i) => (i < n - 2 ? 0.9 + i * 0.25 : [1.35, 1, 0.45][i - n + 2]);
      for (let i = n - 1; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], raio(i), raio(i + 1)), rampa, { tinta: i === n - 1 ? 'K' : null, cortes: [0.4, -0.35] });
    }
    const v = p.mecha ?? 0;
    for (const [x, y, rx, ry, a] of CACHOS) t.parte(cacho(cab[0] + x - Math.max(0, v) * a * 0.7, cab[1] + y - v * a * 0.6, rx, ry, y < 0), '', { tinta: 'կ' });
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, cab[0] - 1, cab[1] + 1, { tinta: null });
  },
  gola({ t, peito: [x, y] }) {
    // Bandana no pescoço, por dentro da gola alta e aberta
    t.parte(capsula([x - 2, y + 0.2], [x + 2.8, y + 0.9], 1.2), 'qrR', { cortes: [0.4, -0.4] });
    t.parte(poligono([[x - 4.6, y - 2], [x - 2, y - 1.4], [x - 0.2, y + 2.4], [x - 3.6, y + 2.6]], (px, py) => (py < y - 0.8 ? 1 : (x - px) * 0.3 - 0.6)), 'հձղ', { tinta: 'K' });
    t.parte(poligono([[x + 2.2, y + 2.6], [x + 4.2, y - 0.6], [x + 5.2, y - 0.4], [x + 4.4, y + 2.6]], 0), 'ձձղ');
  },
  luzes(e) {
    const { t, p, uma, outra } = e;
    if (p.arco) raio(t, uma, outra, p.arco, p.barriga);
    if (p.estala) estalo(t, p.estala === 1 ? uma : outra);
    if (p.fio) fio(t, uma, p.fio);
  },
};

/** Arco elétrico em ziguezague entre dois pontos. "barriga": quanto ele se curva para baixo no meio. */
export function raio(t, a, b, fase = 1, barriga = 0) {
  const n = 5; const pontos = [];
  const d = [b[0] - a[0], b[1] - a[1]]; const c = Math.hypot(...d) || 1;
  for (let i = 0; i <= n; i++) { const k = i / n; const s = i && i < n ? (i % 2 ? 1.4 : -1.4) * (fase % 2 ? 1 : -1) : 0; pontos.push([a[0] + d[0] * k - (d[1] / c) * s, a[1] + d[1] * k + (d[0] / c) * s + Math.sin(k * Math.PI) * barriga]); }
  for (let i = 0; i < n; i++) t.parte(capsula(pontos[i], pontos[i + 1], 0.55), i % 2 ? 'xxx' : 'QQQ');
  for (const q of [a, b]) t.ponto(q[0], q[1], 'w');
}
/** Estalo na ponta que acerta: miolo branco e raios amarelos. */
function estalo(t, [x, y]) {
  x = Math.floor(x); y = Math.floor(y);
  for (const [c, l] of [['x', [[4, 0], [3, -3], [3, 3], [0, -4], [0, 4], [-3, -4], [6, 0]]], ['Q', [[3, 0], [2, -2], [2, 2], [0, -3], [0, 3], [0, -2], [0, 2]]], ['w', [[-1, 0], [0, 0], [1, 0], [2, 0], [0, -1], [0, 1], [1, -1], [1, 1]]]]) for (const [i, j] of l) t.ponto(x + i, y + j, c);
}
/** O fio de luz que a ponta deixa no chão. Passa por trás do corpo. */
function fio(t, a, fase) {
  const [ax, ay] = a.map(Math.floor);
  const livre = (x, y, c) => { if (t.m[y]?.[x] === '.' || (x > ax - 3 && x <= ax)) t.ponto(x, y, c); };
  for (let x = 0; x <= ax; x++) {
    const y = Math.min(ay, CHAO - 1) + (x > ax - 4 ? 0 : Math.round(Math.sin(x * 0.45 + fase) * 0.7));
    livre(x, y, x > ax - 9 ? 'w' : 'Q'); if (x > 5) livre(x, y + 1, 'x');
  }
  for (const [x, y, c] of [[1, -2, 'w'], [-2, -3, 'Q'], [2, -4, 'x'], [-5, -2, 'x'], [3, -1, 'Q']]) livre(ax + x, ay + y, c);
}

const parada = (f, dorme = false) => ({
  coxas: [-0.32, 0.45], joelhos: [0.1, 0.3 + 0.12 * Math.sin(f)], inclina: 0.14 + 0.03 * Math.sin(f), x: -4, sobe: -0.5 + 0.5 * Math.sin(f), bracos: [-0.35, 1.0], cotovelos: [1.5, 1.0],
  bastao: 1.35 + 0.05 * Math.sin(f), pega: 1, mao: 0, outra: 0.75, arco: 1, mecha: 0.4 * Math.sin(f), dorme, fitas: { alto: 0.05 + 0.1 * Math.sin(f), onda: 0.45, fase: f },
});
// Corre com uma chave apontada para a frente e a outra virada para trás, rente à perna
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.26 + 1.15 * Math.sin(a)), joelhos: pernas.map((a) => 0.2 + 1.5 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.6, x: -3,
    sobe: 1.9 * Math.max(0, Math.sin(2 * f + 0.9)), bracos: [-0.75 - 0.3 * Math.sin(f), 0.3 * Math.sin(f) + 0.95], cotovelos: [0.7, 1.2],
    bastao: -1.55 + 0.12 * Math.sin(f), pega: 1, mao: 0, outra: 1.35 - 0.4 * Math.sin(f), mecha: 1.2 + 0.5 * Math.sin(2 * f - 1), fitas: { alto: -0.08 + 0.1 * Math.sin(2 * f), onda: 0.45, fase: f * 2 },
  };
};
/** Estocada: um braço esticado, o outro recolhido, e o corpo inteiro atrás da ponta. */
const estocada = (k) => ({
  coxas: k ? [-1.1, 1.15] : [1.15, -1.1], joelhos: k ? [0.1, 0.95] : [0.95, 0.1], inclina: 0.68, x: -6, bracos: k ? [-1.2, 1.5] : [1.5, -1], cotovelos: k ? [1.7, 0.05] : [0.05, 1.9],
  bastao: 1.5, outra: 1.5, pega: 1, mao: 0, arco: 1 + k, barriga: 3, estala: 1 + k, mecha: 1.8, fitas: { alto: -0.05, onda: 0.4, fase: 1 + k },
});
/** Circuito Fechado: quase deitado, uma ponta riscando o chão atrás. */
const circuito = (k) => ({
  coxas: k ? [1.8, -1.3] : [-1.35, 1.8], joelhos: k ? [1.35, 0.1] : [0.1, 1.35], altura: 6.6, inclina: 1.2, x: 3, queixo: 3, cabeca: 4, bracos: [-0.8, 1.5], cotovelos: [-0.1, 0.2],
  bastao: -1.72, outra: 1.45, pega: 1, mao: 0, fio: 1 + k, mecha: 2.2, fitas: { alto: 0.2, onda: 0.35, fase: k * 2 },
});

const OLHO_PERTO = linhas(`
..EEEEE.
.EEEEEEE
E.wzEEzE
..wwwECt
..wwEECt
...CExx.
...SxxS.
`);
const OLHO_LONGE = linhas(`
.EEEE.
EEEEEE
wzEEzE
wwwECt
wwEECt
.CExx.
.SxxS.
`);
const SORRISO = linhas(`
..........
........kk
k..kkwwwk.
.kwwwwwk..
..kwwkk...
...kk.....
`);
/** Cabeça e ombros, redesenhados grandes: para a escolha do herói e as falas. */
export function retrato() {
  const t = new Tela(46, 46);
  const gomo = (x, y, rx, ry, g = 0, claro = true) => {
    const f = elipse(x, y, rx, ry, g);
    t.parte(Object.assign((a, b) => { const v = f(a, b); return v === null ? null : claro && v > 0.68 ? '7' : v > 0.2 ? 'խ' : v > -0.5 ? 'ծ' : 'կ'; }, { caixa: f.caixa }), '', { tinta: 'կ' });
  };
  const liso = (pontos, letra, tinta = null) => t.parte(poligono(pontos, 0), letra.repeat(3), { tinta });
  // Pontas da bandana e cabelo de trás
  t.parte(poligono([[12, 36], [1, 31], [3.5, 35.5], [0.5, 39], [12, 40]], (x, y) => (36 - y) * 0.2), 'qrR', { tinta: 'K' });
  for (const g of [[14, 33, 4, 3.4], [8.5, 31, 4, 3.6], [5.5, 25, 4.4, 4.2], [11, 26.5, 4.6, 4.4], [5.6, 17.5, 4.8, 4.6], [12, 19, 4.8, 4.6], [9.6, 10.4, 5, 4.6]]) gomo(...g);
  // Pescoço, camiseta, jaqueta
  liso([[19, 31], [29, 31], [30, 41], [18, 41]], 'S');
  liso([[8, 46], [12, 40.5], [38, 40.5], [40, 46]], 'δ', 'K');
  t.parte(poligono([[3, 46], [5.5, 41], [13, 37.5], [19, 40], [23, 46]], (x, y) => (12 - x) * 0.08 + (42 - y) * 0.16), 'հձղ', { tinta: 'K', cortes: [0.5, -0.45] });
  t.parte(poligono([[32, 46], [35, 39.5], [40, 41.5], [42.5, 46]], (x, y) => (40 - y) * 0.12), 'ձձղ', { tinta: 'K', cortes: [0.5, -0.5] });
  // Bandana
  t.parte(poligono([[15, 35.5], [24, 38], [33.5, 35], [34, 38.5], [27, 43.6], [16, 40]], (x, y) => (38.4 - y) * 0.35 - Math.abs(x - 25) * 0.02), 'qrR', { tinta: 'K', cortes: [0.4, -0.5] });
  // Gola alta aberta
  t.parte(poligono([[10, 33], [15, 34.5], [21, 45], [17, 46], [10, 39.5]], (x, y) => (x < 13 - (34 - y) * 0.4 ? 1 : 0)), 'հձղ', { tinta: 'K' });
  t.parte(poligono([[35.5, 33.5], [38.5, 34], [38, 41], [32, 46], [30.5, 45]], (x) => (x > 36.4 ? -1 : 0)), 'հձղ', { tinta: 'K' });
  // Rosto
  t.parte(poligono([[15, 14], [35, 14], [36, 22], [35.6, 27.5], [33, 32], [28.5, 35.6], [25.5, 35.8], [19.6, 32], [16, 27]], (x, y) => (y < 18.2 || (x - 17) * 0.75 + 0 > 99 || y - 27 > (x - 16) * 0.9 - 0.4 || x > 34.6 ? -1 : 0)), 'ssS', { tinta: 'K' });
  t.parte(elipse(14.6, 25.6, 2.5, 3.1), 'sss', { tinta: 'K' });
  t.parte(elipse(15, 26, 1.1, 1.6), 'SSS');
  // Olhos, sobrancelhas (uma erguida), nariz e sorriso torto
  t.carimbar(OLHO_PERTO, 18, 21); t.carimbar(OLHO_LONGE, 29, 21);
  t.parte(capsula([18.6, 19.8], [21.4, 18.5], 0.8), 'կկկ'); t.parte(capsula([21.4, 18.5], [24.6, 18.9], 0.85), 'կկկ'); t.parte(capsula([29.6, 20.1], [34.4, 18.7], 0.95), 'կկկ');
  t.ponto(28, 27, 'S'); t.ponto(28, 28, 'S'); t.ponto(27, 28, 'S');
  t.carimbar(SORRISO, 23, 28);
  // Óculos de solda
  t.parte(poligono([[0.8, 17.4], [8, 13.2], [16, 10.6], [16, 13.8], [8.6, 16.4], [1.2, 20.8]], (x, y) => (y < 17.6 - x * 0.42 ? 1 : 0)), 'χψδ', { tinta: 'K' });
  t.parte(capsula([24, 12], [30, 12], 1.3), 'yzz', { tinta: 'K' });
  for (const [x, rx] of [[20.4, 5.3], [32.2, 4.1]]) {
    t.parte(elipse(x, 11.5, rx, 4.9), 'Yyz', { tinta: 'K', cortes: [0.5, -0.35] });
    t.parte(elipse(x, 11.5, rx - 1.5, 3.4), 'daa', { tinta: 'z', cortes: [0.45, 0.1] });
    t.parte(capsula([x - 1.6, 12.6], [x + 0.6, 9.6], 0.7), 'AAA'); t.ponto(x - 1, 10, 'w'); t.ponto(x - 2, 11, 'w');
  }
  // Cachos da frente, puxados para trás por cima dos óculos
  for (const g of [[15, 7, 4.6, 3.8, -0.3], [30.6, 4.8, 4.6, 3.2, 0.2], [22.8, 4.4, 5.2, 3.6, 0]]) gomo(...g);
  t.contornar();
  return t.m;
}

export const POSES = {
  poses: {
    parada: ciclo(6, (f) => parada(f)),
    pisca: [parada((5 / 6) * TAU, true)],
    corre: ciclo(8, corrida),
    golpe: [0, 1].map(estocada),
    avanco: [0, 1].map(circuito),
  },
  caido: { coxas: [0.05, 0.3], joelhos: [0.1, 0.5], inclina: 0, bracos: [0.5, 0.9], cotovelos: [0.4, 0.5], bastao: 0.35, outra: 0.6, pega: 1, mao: 0, dorme: true, doi: true, fitas: { alto: -1.3, onda: 0.3, fase: 1 } },
  luzes: [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]],
};

export const quadrosDeRai = () => quadrosDoHeroi('rai', POSES, ROUPA);

/** Só os quadros do esboço. */
export function quadros() {
  const q = quadrosDeRai();
  return Object.fromEntries(['rai_parada_0', 'rai_corre_0', 'rai_corre_2', 'rai_golpe_1', 'rai_avanco_0'].map((n) => [n, q[n]]).concat([['rai_retrato', retrato()]]));
}
