// Rai, versão B: o Técnico, refeito. O mesmo esqueleto de Asahi (heroi.js), casaco comprido aberto e duas hastes que faíscam na ponta.
import { Tela, capsula, elipse, poligono, ponta, linhas, TAU } from '../src/arte/boneco.js';
import { MEIO, CHAO, ciclo, corrente, quadrosDoHeroi } from '../src/arte/heroi.js';

const CABELO = '7խծկ'; // brilho, claro, base, sombra
const CASACO = 'հձղ'; const LUVA = 'джл';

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

/** O rosto, com a orelha à mostra (cabelo raspado dos lados). */
export const ROSTO = linhas(`
..sssssssss
..sssssssss
..sկկssssss
..կssssկկկs
s.sssssssss
sSEEEEssEEE
.SsEwCsswCs
..SswxsswxS
..SssssssSS
...Sssssks.
....SkkwS..
.....SSS...
`);
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 5, ['sSsssssssss', '.Sssssssss.', '..SEEEssEES']);
export const DOENDO = trocar(DORMINDO, 9, ['...Ssskkss.', '....SsskS..']);

/** Óculos de solda, pendurados no pescoço. */
const OCULOS = linhas(`
yyyzyy
yAazAa
yadzad
.zz.zz
`);
const PERNA = 1.5; const MANGA = 1.5; const HASTE = 11;

/** Haste de metal fina, com cabo de couro e uma esfera acesa na ponta. Devolve a ponta. */
export function haste(t, m, a, longe) {
  const d = [Math.sin(a), -Math.cos(a)];
  const em = (k) => [m[0] + d[0] * k, m[1] + d[1] * k];
  t.parte(capsula(em(1.5), em(HASTE), 0.72), longe ? 'tTφ' : 'wtT', { tinta: 'K' });
  t.parte(capsula(em(-2.2), em(2.2), 1.05), longe ? 'жлл' : LUVA, { tinta: 'K' });
  t.parte(elipse(...em(HASTE + 0.6), 1.25, 1.25), 'wwQ', { tinta: 'K', cortes: [0.1, -0.5] });
  return em(HASTE + 0.6);
}

export const ROUPA = {
  medidas: { coxa: 5.8, canela: 6, tronco: 7.8, braco: 4.3, bastao: HASTE + 2, cabeca: 14.4 },
  faisca: 'x',
  acesa: { 7: 'ι', ծ: '7', կ: 'ծ', C: 'x', x: 'Q', a: 'Q', A: 'w', d: 'x' },

  /** A aba de trás do casaco, que voa. */
  solto(e) { aba(e, true); },

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.3, PERNA), longe ? 'δδX' : 'ψδX', { tinta: longe ? null : 'K' });
    const p = [pe[0], pe[1] - 0.7];
    t.parte(capsula(j, p, PERNA, PERNA - 0.2), longe ? 'δδX' : 'ψδX');
    // Bota de cano alto
    const c = ponta(j, giro, 2.2);
    t.parte(capsula(c, p, PERNA + 0.2, PERNA), longe ? 'жлл' : '7дж', { tinta: 'K' });
    const g = giro * 0.55;
    const bico = capsula([pe[0] - 0.5, pe[1]], [pe[0] + 2.3 * Math.cos(g), pe[1] + 0.2 - 2.3 * Math.sin(g)], 1.3, 1.15);
    const sola = Math.max(pe[1], pe[1] - 2.3 * Math.sin(g)) + 0.8;
    t.parte(Object.assign((x, y) => (y > sola ? null : bico(x, y)), { caixa: bico.caixa }), longe ? 'жлл' : '7дж');
  },

  braco(e, o, j, m, longe) {
    const { t, p } = e;
    t.parte(capsula(j, m, MANGA + 0.2, MANGA + 0.25), longe ? 'ղղղ' : CASACO, { tinta: longe ? 'K' : 'ղ' });
    t.parte(capsula(o, j, MANGA + 0.4, MANGA + 0.2), longe ? 'ղղղ' : CASACO, { tinta: 'K', cortes: [0.45, -0.3] });
    t.parte(capsula([m[0] + (j[0] - m[0]) * 0.3, m[1] + (j[1] - m[1]) * 0.3], m, 1.5), longe ? 'жлл' : LUVA, { tinta: 'K' }); // luva sem dedos
    if (!longe) {
      // Faixa vermelha no braço, com duas pontas soltas
      const c = [o[0] + (j[0] - o[0]) * 0.72, o[1] + (j[1] - o[1]) * 0.72];
      const f = p.fitas;
      for (const [ritmo, rampa, n] of [[{ alto: f.alto - 0.55, onda: f.onda, fase: f.fase - 1.4 }, 'rRR', 4], [f, 'qrR', 5]]) {
        const l = corrente([c[0] - 1, c[1]], ritmo, n, 2);
        for (let i = n - 1; i >= 0; i--) t.parte(capsula(l[i], l[i + 1], i > n - 2 ? 1.35 : 1.05, i > n - 2 ? 0.6 : 1.2), rampa, { tinta: i === n - 1 ? 'K' : null, cortes: [0.4, -0.35] });
      }
      const u = [(j[0] - o[0]) / 4.3, (j[1] - o[1]) / 4.3];
      t.parte(capsula([c[0] - u[1] * 1.1, c[1] + u[0] * 1.1], [c[0] + u[1] * 1.1, c[1] - u[0] * 1.1], 1.15), 'qrR', { tinta: 'K' });
    }
    if (longe) e.outra = haste(t, m, p.outra ?? 1, true);
  },

  arma(e, pe, topo, dir) { const b = ROUPA.medidas.bastao; e.uma = haste(e.t, [topo[0] - dir[0] * b, topo[1] - dir[1] * b], e.p.bastao, false); },

  tronco(e) {
    const { t, peito: a, quadril: q } = e;
    // Camisa escura justa e cinto
    t.parte(poligono([[a[0] - 2.6, a[1]], [a[0] + 3.3, a[1]], [q[0] + 2.6, q[1] + 1], [q[0] - 2.4, q[1] + 1]], (x) => (a[0] + 1.6 - x) * 0.4), 'ψδX', { tinta: 'K', cortes: [0.5, -0.5] });
    t.parte(capsula([q[0] - 2.4, q[1] - 0.2], [q[0] + 2.4, q[1] - 0.2], 0.7), 'ддж');
    t.ponto(q[0] + 1.4, q[1] - 0.2, 'y');
    aba(e, false);
  },

  cabeca(e) {
    const { t, p, cab: [x, y] } = e;
    const v = p.mecha ?? 0;
    const m = (a, b, c, r, atraso = 0, o) => { const d = [-Math.max(0, v) * atraso, -v * atraso * 0.4]; mecha(t, [a, [b[0] + d[0] * 0.5, b[1] + d[1] * 0.4], [c[0] + d[0], c[1] + d[1]]].map((q) => [x + q[0], y + q[1]]), r, CABELO, o); };
    t.parte(elipse(x + 6.4, y + 7.2, 5.8, 5.6), 'ծծկ', { tinta: 'K', cortes: [0.3, -0.3] }); // raspado
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, x + 2, y + 2, { tinta: null });
    // Mechas grandes, jogadas para cima e para a frente
    m([4.8, 4.8], [0.4, 3.4], [-1.6, -0.4], 2.3, 0.8);
    m([5.6, 3.8], [2.6, -1.4], [4.6, -4.4], 2.3, 0.6);
    m([7, 3.2], [7, -2.4], [12, -4], 2.5, 0.4);
    m([7, 3], [9.8, 2.6], [10.2, 6], 1.4);
    m([8, 3], [12, -1.6], [17.4, -0.8], 2.5, 0.2);
    m([8.6, 2.8], [14, 0.8], [16.4, 5], 1.9);
  },
  gola({ t, peito: [x, y] }) {
    // Gola alta e os óculos de solda pendurados
    t.parte(poligono([[x - 4.8, y - 2.4], [x - 2.2, y - 1.8], [x + 0.4, y + 2.8], [x - 3.4, y + 3]], (px, py) => (py < y - 1 ? 1 : (x - px) * 0.3 - 0.6)), CASACO, { tinta: 'K' });
    t.carimbar(OCULOS, x - 1, y + 1, { tinta: 'K' });
  },
  luzes({ t, p, uma, outra }) {
    for (const [x, y] of [uma, outra]) for (const [i, j, c] of [[-1, -3, 'x'], [3, -1, 'x'], [2, 2, 'Q'], [-3, 1, 'x']]) t.ponto(x + i, y + j, c);
    if (p.arco) raio(t, uma, outra, p.arco, p.barriga);
    if (p.estala) estalo(t, p.estala === 1 ? uma : outra);
  },
};

/** O casaco da cintura para baixo, até o joelho. "tras": a aba de longe, em sombra; senão, a de perto, com o corpo do casaco. */
function aba({ t, p, peito: a, quadril: q }, tras) {
  const s = (p.aba ?? 0) * 2;
  const [bx, by] = [q[0] - 6.6 - s * 2.5, q[1] + 7.6 - s * 2.6]; // canto de trás
  const [dx, dy] = [q[0] + 1.8 - s * 1.7, q[1] + 8.4 - s * 1.2]; // canto da frente
  const dobra = (x, y) => { const c = Math.hypot(bx - q[0] + 2.8, by - q[1]); const u = ((x - q[0] + 2.8) * (q[1] - by) + (y - q[1]) * (bx - q[0] + 2.8)) / -c; return u < 1.4 ? 1 : u < 3.4 ? 0 : -1; };
  if (tras) {
    t.parte(poligono([[q[0] - 2, q[1] - 2], [q[0] + 3, q[1] - 2], [dx + 4.4, dy - 0.6], [bx + 3, by + 1]], (x) => Math.sin(x * 1.3) * 0.5), 'ղλλ', { tinta: 'K' });
    return;
  }
  t.parte(poligono([[q[0] - 3, q[1] - 2.4], [q[0] + 0.8, q[1] - 2.4], [dx, dy], [(bx + dx) / 2, (by + dy) / 2 + 1.4], [bx, by]], dobra), CASACO, { tinta: 'K' });
  t.parte(poligono([[a[0] - 3.8, a[1]], [a[0] + 1.2, a[1]], [q[0] + 0.4, q[1] - 1.4], [q[0] - 3, q[1] - 1.4]], (x, y) => (q[0] - x) * 0.25 - 0.1 - (y - a[1]) * 0.05), CASACO, { tinta: 'K', cortes: [0.6, 0] });
}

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
  coxas: [-0.34, 0.4], joelhos: [0.06, 0.26 + 0.1 * Math.sin(f)], inclina: 0.1 + 0.03 * Math.sin(f), x: -1, sobe: -0.5 + 0.5 * Math.sin(f), bracos: [-0.5, 0.85], cotovelos: [1.35, 1.0],
  bastao: 1.55 + 0.04 * Math.sin(f), pega: 1, mao: 0, outra: 0.7, arco: 1, mecha: 0.4 * Math.sin(f), aba: 0.2 + 0.15 * Math.sin(f), dorme, fitas: { alto: -0.05 + 0.1 * Math.sin(f), onda: 0.5, fase: f },
});
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.26 + 1.15 * Math.sin(a)), joelhos: pernas.map((a) => 0.2 + 1.5 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.62, x: -1,
    sobe: 1.9 * Math.max(0, Math.sin(2 * f + 0.9)), bracos: [-0.45 - 0.2 * Math.sin(f), 0.3 * Math.sin(f) + 0.95], cotovelos: [0.6, 1.2],
    bastao: -1.7 + 0.12 * Math.sin(f), pega: 1, mao: 0, outra: 1.25 - 0.3 * Math.sin(f), mecha: 1.3 + 0.5 * Math.sin(2 * f - 1), aba: 1.8 + 0.3 * Math.sin(2 * f), fitas: { alto: 0.35 + 0.1 * Math.sin(2 * f), onda: 0.45, fase: f * 2 },
  };
};
/** Estocada: um braço esticado, o outro recolhido, e o corpo inteiro atrás da ponta. */
const estocada = (k) => ({
  coxas: k ? [-1.1, 1.15] : [1.15, -1.1], joelhos: k ? [0.1, 0.95] : [0.95, 0.1], inclina: 0.66, x: -6, bracos: k ? [-1.2, 1.5] : [1.5, -1], cotovelos: k ? [1.7, 0.05] : [0.05, 1.9],
  bastao: 1.5, outra: 1.5, pega: 1, mao: 0, arco: 1 + k, barriga: 3, estala: 1 + k, mecha: 1.7, aba: 1.9, fitas: { alto: 0.4, onda: 0.4, fase: 1 + k },
});

export const POSES = {
  poses: { parada: ciclo(6, (f) => parada(f)), pisca: [parada((5 / 6) * TAU, true)], corre: ciclo(8, corrida), golpe: [0, 1].map(estocada) },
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
  // Gola de trás, pescoço e camisa
  t.parte(poligono([[10, 31], [18, 33], [36, 33], [38, 44], [10, 44]], 0), 'λλλ', { tinta: 'K' });
  t.parte(poligono([[19, 28], [29.4, 28], [30.4, 42], [18, 42]], 0), 'SSS', { tinta: 'K' });
  t.parte(poligono([[13, 46], [18, 38.4], [24.4, 41], [31, 38.4], [35, 46]], (x) => (22 - x) * 0.12), 'ψδX', { tinta: 'K' });
  // Lado raspado
  t.parte(elipse(22.4, 16.6, 10.6, 11.4), 'ծծկ', { tinta: 'K', cortes: [0.3, -0.2] });
  t.parte(poligono([[13, 18], [20, 18], [19.6, 29], [15.6, 28.4]], (x) => (17 - x) * 0.2), 'ծծկ', { tinta: 'K' });
  // Rosto
  t.parte(poligono([[18.4, 10], [35, 10], [35.2, 21], [34.4, 26], [31.4, 30.8], [27.8, 34.6], [26, 34.6], [20.6, 31], [17.6, 26], [17, 19]], (x, y) => (y - 25 > (x - 16) * 0.92 || x > 34.2 ? -1 : 0)), 'ssS');
  for (let y = 19; y < 36; y++) for (let x = 15; x < 37; x++) if ('sS'.includes(t.m[y][x])) for (const [i, j] of [[-1, 0], [1, 0], [0, 1]]) if (t.m[y + j]?.[x + i] === '.' ) t.ponto(x + i, y + j, 'K');
  t.parte(elipse(15.6, 24, 2.4, 3.2), 'ssS', { tinta: 'K' }); t.parte(elipse(16, 24.4, 1, 1.7), 'SSS');
  t.carimbar(OLHO_PERTO, 17, 20); t.carimbar(OLHO_LONGE, 29, 20);
  for (const [x, y] of [[28, 26], [28, 27], [27, 27]]) t.ponto(x, y, 'S');
  t.carimbar(SORRISO, 23, 28);
  // Mechas grandes, jogadas para cima e para a frente
  m([17, 11], [9.6, 9.6], [6.4, 3.4], 3.8);
  m([19, 8.6], [12.6, 3.6], [15.6, 0.8], 4);
  m([22, 8], [20.6, 1.8], [31, 1.4], 4);
  m([22, 7.6], [28.4, 7], [30.4, 14], 2.6);
  m([24, 8], [33, 3], [43.4, 7], 4.2);
  m([26, 8.4], [36.6, 7.6], [38.4, 17.6], 3.5);
  // Sobrancelhas por cima do cabelo, uma erguida
  t.parte(capsula([18.4, 17.8], [21.6, 15.8], 0.95), 'կկկ'); t.parte(capsula([21.6, 15.8], [25.6, 17.2], 0.95), 'կկկ'); t.parte(capsula([29, 18.6], [34.2, 16.8], 0.95), 'կկկ');
  // Casaco: ombros e gola alta aberta
  t.parte(poligono([[1.6, 46], [4.4, 41], [12, 37.6], [19, 41], [21, 46]], (x, y) => (11 - x) * 0.08 + (42 - y) * 0.16), CASACO, { tinta: 'K', cortes: [0.5, -0.45] });
  t.parte(poligono([[31, 46], [34, 39.6], [40, 41], [43.4, 46]], (x, y) => (40 - y) * 0.12), 'ձձղ', { tinta: 'K', cortes: [0.5, -0.5] });
  t.parte(poligono([[9, 30], [14.4, 32], [21, 45], [16, 46], [9, 39]], (x, y) => (x < 12.4 - (32 - y) * 0.42 ? 1 : 0)), CASACO, { tinta: 'K' });
  t.parte(poligono([[35.6, 32], [39, 32.6], [38.4, 41], [32, 46], [29.8, 45]], (x) => (x > 36.6 ? -1 : 0)), CASACO, { tinta: 'K' });
  // Faixa vermelha no braço e óculos no pescoço
  t.parte(poligono([[0.8, 43], [7, 41.4], [8.6, 46], [0, 46]], (x, y) => (43.6 - y) * 0.4), 'qrR', { tinta: 'K' });
  for (const [x, rx] of [[29.4, 3.4], [22, 4.2]]) {
    t.parte(elipse(x, 41, rx, 3.6), 'Yyz', { tinta: 'K', cortes: [0.5, -0.35] });
    t.parte(elipse(x, 41, rx - 1.3, 2.3), 'daa', { tinta: 'z', cortes: [0.5, 0.1] });
    t.ponto(x - 1, 40, 'w'); t.ponto(x - 1, 41, 'A'); t.ponto(x, 40, 'A');
  }
  t.contornar();
  return t.m;
}

/** Só os quadros do esboço. */
export function quadros() {
  const q = quadrosDeRai();
  return Object.fromEntries(['rai_parada_0', 'rai_corre_2', 'rai_golpe_1'].map((n) => [n, q[n]]).concat([['rai_retrato', retrato()]]));
}
