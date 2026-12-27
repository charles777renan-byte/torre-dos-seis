// Setsu, a escultora do inverno: o mesmo esqueleto de Asahi (heroi.js), mais larga e pesada, com um martelo de gelo de duas mãos.
import { capsula, elipse, poligono, ponta, linhas, TAU } from './boneco.js';
import { MEIO, CHAO, ciclo, corrente, quadrosDoHeroi } from './heroi.js';

export const ROSTO = linhas(`
.....йиий.....
...йишшиийй...
..йишиишшиийц.
.йишшийиишшийц
.йшиийииийшийц
йишийииийииийц
йиийииийииийиц
йиийциийsийsиц
йийциийSsйssиц
йийцйийsssssйц
цйицййEEssEEEц
.цйиййэгssэгSц
.ццицsгюssгюs.
..цийsssssss..
....ц.SSSSS...
`);
/** Outras caras: olhos fechados, e a de quem levou um golpe. */
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 10, ['цйицййssssssSц', '.цйийEEEssEEEц', '.ццицSsssssss.']);
export const DOENDO = trocar(DORMINDO, 10, ['цйицйEssssssEц', '.цйийsEEssEEsц', '.ццицEssssssE.', '..цийssEEssss.']);

const PERNA = 2; const MANGA = 2; const CABO = 22; const BRACO = 4.6;

/**
 * O bloco de gelo facetado, atravessado na ponta do cabo. "dir" aponta do cabo para fora; meio e alto são metade do tamanho.
 * Rampa: brilho, claro, gelo, sombra e fundo.
 */
export function bloco(t, [x, y], [dx, dy], { meio = 6.2, alto = 4.5, rampa = 'wiIJЩ' } = {}) {
  const p = (u, v) => [x - dy * u + dx * v, y + dx * u + dy * v];
  const [a, b] = [meio, alto];
  const forma = poligono([p(-a + 1.9, -b), p(a - 1.9, -b), p(a, -b + 1.9), p(a, b - 1.9), p(a - 1.9, b), p(-a + 1.9, b), p(-a, b - 1.9), p(-a, -b + 1.9)]);
  const luz = (nx, ny) => { const l = -0.5 * nx - 0.87 * ny; return rampa[l > 0.45 ? 0 : l > -0.1 ? 1 : l > -0.7 ? 3 : 4]; };
  t.parte(Object.assign((px, py) => {
    if (forma(px, py) === null) return null;
    const u = -(px - x) * dy + (py - y) * dx; const v = (px - x) * dx + (py - y) * dy;
    const fu = Math.abs(u) - (a - 2.1); const fv = Math.abs(v) - (b - 1.7);
    if (fu > 0 || fv > 0) return fu > fv ? luz(-dy * Math.sign(u), dx * Math.sign(u)) : luz(dx * Math.sign(v), dy * Math.sign(v));
    const k = u + v * 0.7;
    return k < -1.2 && k > -2.9 ? rampa[0] : k < 1 ? rampa[2] : k < 2.2 ? rampa[1] : rampa[2];
  }, { caixa: forma.caixa }), '', { tinta: 'K' });
}

/** Como "corrente", mas o que chega ao chão se deita nele. */
const pender = (o, ritmo, n, passo, chao = CHAO - 1.6) => {
  const c = corrente(o, ritmo, n, passo);
  for (let i = 1; i <= n; i++) if (c[i][1] > chao) { const cai = c[i][1] - chao; for (let k = i; k <= n; k++) c[k] = [c[k][0] - cai, c[k][1] - cai]; }
  return c;
};

/** A trança: gomos que balançam atrás do corpo, um laço e a ponta branca. Tem contorno próprio, para não sumir no casaco. */
export function tranca(e, { rampa = 'ший', fundo = 'ц', fim = 'wФЧ', laco = 'qrR', gomos = 5, r = 2.6, passo = 2.4 } = {}) {
  const { t, p, cab } = e;
  const v = Math.max(-0.6, p.mecha ?? 0);
  const c = pender([cab[0] + 0.2, cab[1] + 10.4], { alto: -1.3 + v * 0.3, onda: 0.22, fase: p.fitas.fase - 1 }, gomos + 3, passo);
  // A ponta: um pincel branco, que engorda e fecha em bico
  const pelo = [[gomos, r - 0.9, r - 0.2], [gomos + 1, r - 0.2, r - 0.6], [gomos + 2, r - 0.6, 0.5]];
  for (const rampaDe of [null, fim]) for (const [i, a, b] of pelo) t.parte(capsula(c[i], c[i + 1], a, b), rampaDe ?? 'ЧЧЧ', { tinta: rampaDe ? null : 'K', cortes: [0, -0.6] });
  for (let i = gomos; i > 0; i--) t.parte(capsula(c[i - 1], c[i], r - 0.3), fundo.repeat(3), { tinta: 'K' });
  for (let i = gomos; i > 0; i--) {
    const rumo = Math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]);
    t.parte(elipse((c[i][0] + c[i - 1][0]) / 2, (c[i][1] + c[i - 1][1]) / 2, passo * 0.42, r - 0.5, rumo + (i % 2 ? 0.4 : -0.15)), rampa, { cortes: [0.4, -0.5] });
  }
  t.parte(elipse(c[gomos][0], c[gomos][1] + 0.6, r - 0.9, 0.9), laco);
}

/** As duas pontas do xale, soltas atrás: alargam e fecham em bico. A de baixo atrasa em relação à de cima. */
export function xale(e, { frente = 'qrR', tras = 'rRR', r = 2.5 } = {}) {
  const { t, p, peito } = e;
  const f = p.fitas;
  const o = [peito[0] - 2, peito[1] + 1.8];
  const k = p.recolhe ?? 1; // encolhida, ela puxa o xale para perto
  const pano = (pontos, rampa, largo) => {
    const n = pontos.length - 1;
    const raio = (i) => (i < n * 0.6 ? largo * (0.75 + (0.25 * i) / (n * 0.6)) : largo * (1 - 0.6 * ((i - n * 0.6) / (n * 0.4)) ** 2));
    for (let i = n - 1; i >= 0; i--) t.parte(capsula(pontos[i], pontos[i + 1], raio(i), raio(i + 1)), rampa, { cortes: [0.45, -0.3] });
  };
  pano(pender([o[0], o[1] + 1.6], { alto: f.alto - 0.42, onda: f.onda, fase: f.fase - 1.6 }, Math.round(9 * k), 2.1), tras, r - 0.3);
  pano(pender(o, f, Math.round(11 * k), 2.2), frente, r);
}

/** O xale por cima do ombro: cai pelo braço, com uma dobra e a franja na beira. */
export function ombreira({ t }, o, j, longe, rampa = 'qrR') {
  const c = Math.hypot(j[0] - o[0], j[1] - o[1]);
  const [ux, uy] = [(j[0] - o[0]) / c, (j[1] - o[1]) / c];
  const [x0, y0] = [o[0] + (longe ? 0.7 : -0.7), o[1] + 0.3];
  const forma = (x, y) => {
    const a = (x - x0) * ux + (y - y0) * uy; const b = (y - y0) * ux - (x - x0) * uy;
    if (a < 0 ? Math.hypot(a, b) > 2.3 : a > 3.3 || Math.abs(b) > 2.3 + a * 0.28) return null;
    if (a > 2.4) return Math.floor(b + 20) % 2 ? null : -1;
    return a > 1.5 || Math.abs(b + a * 0.25 + 0.7) < 0.5 ? -0.6 : (x0 - x) * 0.2 + (y0 - y) * 0.3 + 0.1;
  };
  t.parte(Object.assign(forma, { caixa: [x0 - 5, y0 - 5, x0 + 5, y0 + 5] }), longe ? rampa[1] + rampa[2] + rampa[2] : rampa, { tinta: longe ? 'K' : rampa[2], cortes: [0.45, -0.4] });
}

/** Pinta de luva as mãos que heroi.js desenha nuas. Roda antes da cabeça e no fim, para nunca pintar o rosto. */
export function calcar(e, cores = { s: 'Б', S: 'Д' }) {
  const { m } = e.t;
  for (const [x, y] of e.maos ?? []) for (let j = Math.floor(y - 2); j <= y + 2; j++) for (let i = Math.floor(x - 2); i <= x + 2; i++) {
    if (Math.hypot(i + 0.5 - x, j + 0.5 - y) < 1.75 && cores[m[j]?.[i]]) m[j][i] = cores[m[j][i]];
  }
  e.maos = [];
}

export const ROUPA = {
  medidas: { coxa: 5, canela: 5.3, tronco: 8.4, braco: BRACO, bastao: CABO, cabeca: ROSTO.length },
  faisca: 'A',
  // Desperta: cabelo e olhos em azul-gelo quase branco, e o bloco aceso por dentro.
  acesa: { ш: 'w', и: 'i', й: 'Ч', ц: 'Ш', э: 'a', г: 'A', ю: 'w', i: 'w', I: 'i', J: 'I', Щ: 'J' },

  solto(e) { xale(e); },

  perna({ t }, o, j, pe, giro, longe) {
    const g = giro * 0.5;
    const p = [pe[0], pe[1] - 0.5 - 2.6 * Math.max(0, Math.sin(-g))]; // de calcanhar erguido, a ponta continua no chão
    t.parte(capsula(o, j, PERNA + 0.3, PERNA), longe ? 'δXX' : 'ψδX', { tinta: longe ? null : 'K' });
    // Bota pesada, de sola grossa, com a dobra de pelo no cano
    t.parte(capsula(ponta(j, giro, 0.8), p, PERNA + 0.1, PERNA + 0.2), longe ? 'лл0' : 'жлл', { tinta: 'K' });
    t.parte(capsula([p[0] - 0.6, p[1] + 0.2], [p[0] + 2.6 * Math.cos(g), p[1] + 0.3 - 2.6 * Math.sin(g)], 1.8, 1.6), longe ? 'лл0' : 'джл', { cortes: [0.5, -0.3] });
    const c = ponta(j, giro, 1);
    t.parte(capsula([c[0] - 1.5, c[1]], [c[0] + 1.5, c[1]], 1), longe ? 'ДЖЖ' : 'БДЖ', { tinta: 'K', cortes: [0.1, -0.6] });
  },

  braco(e, o, j, m, longe) {
    const { t } = e;
    (e.maos ??= []).push(m); // calcar() as pinta de luva
    t.parte(capsula(o, j, MANGA + 0.7, MANGA + 0.4), longe ? 'ЛЫЫ' : 'ЗЛЫ', { tinta: 'K', cortes: [0.3, -0.5] });
    t.parte(capsula(j, m, MANGA + 0.4, MANGA + 0.1), longe ? 'ЛЫЫ' : 'ЗЛЫ', { tinta: longe ? null : 'Ы', cortes: [0.3, -0.5] });
    const k = [m[0] + (j[0] - m[0]) * 0.5, m[1] + (j[1] - m[1]) * 0.5];
    t.parte(elipse(m[0], m[1], 2.1, 2.1), longe ? 'ДДЖ' : 'БДЖ', { tinta: 'K' });
    t.parte(elipse(k[0], k[1], 1.7, 1.7), longe ? 'ЧШШ' : 'ФЧШ');
    ombreira(e, o, j, longe);
  },

  arma({ t, p }, pe, topo, dir) {
    t.parte(capsula(pe, topo, 0.95), 'ικλ', { tinta: 'K' });
    bloco(t, topo, dir, { meio: 6.2 + (p.estica ?? 0) * 2.6, alto: 4.5 - (p.estica ?? 0) * 0.7 });
    const b = [topo[0] - dir[0] * 5, topo[1] - dir[1] * 5];
    t.parte(capsula([b[0] - dir[1] * 1.3, b[1] + dir[0] * 1.3], [b[0] + dir[1] * 1.3, b[1] - dir[0] * 1.3], 0.8), 'джл');
  },

  tronco(e) {
    const { t, p, peito, quadril: q } = e;
    const s = (p.aba ?? 0) * 0.9;
    // Casaco acolchoado: gomos atravessados, do ombro à barra
    const [ax, ay] = [Math.sin(p.inclina), -Math.cos(p.inclina)];
    const gomos = (x, y) => { const v = (((q[0] - x) * ax + (q[1] - y) * ay + 31.2) % 3.3) / 3.3; return v > 0.7 ? -1 : 0.62 - v * 0.8 - (x - q[0]) * 0.07; };
    const b = p.barra ?? 3.6; // agachada, o casaco sobe e mostra os joelhos
    const barra = [[q[0] + 6 - s * 0.4, q[1] + b], [q[0] - 6.8 - s * 1.6, q[1] + b + 0.2 - s * 0.6]];
    t.parte(poligono([[peito[0] - 6, peito[1] + 1], [peito[0] + 5.4, peito[1] + 1], [q[0] + 5.2, q[1] - 1], ...barra, [q[0] - 5.8, q[1] - 1]], gomos), 'ЗЛЫ', { tinta: 'K', cortes: [0.3, -0.7] });
    t.parte(capsula(barra[1], barra[0], 0.7), 'ЫЫЫ');
    // Avental de couro: peitilho, tira da cintura e bolso
    t.parte(poligono([[peito[0] + 0.8, peito[1] + 2], [peito[0] + 4.6, peito[1] + 2], [q[0] + 5, q[1] - 1], [q[0] + 5.6 - s * 0.7, q[1] + b + 1.2], [q[0] + 0.2 - s * 0.7, q[1] + b + 1.4], [q[0] + 0.4, q[1] - 1]], (x) => (x - q[0] < 1.8 ? 0.6 : x - q[0] > 4.4 ? -0.6 : 0)), '7дж', { tinta: 'K' });
    t.parte(capsula([q[0] - 5.4, q[1] - 1.4], [q[0] + 5, q[1] - 1.1], 0.6), 'жжж');
    t.parte(capsula([q[0] + 2 - s * 0.3, q[1] + 1.8], [q[0] + 4 - s * 0.3, q[1] + 1.8], 0.5), 'жжж');
    // O xale cobre os ombros, fecha na frente e termina em franja
    const fim = (x) => peito[1] + 6.6 - Math.abs(x - peito[0] - 1.6) * 0.42;
    t.parte((x, y) => { const d = Math.abs(x - peito[0]); if (d > 6.8 || x > peito[0] + 5.4 || y < peito[1] + 0.4 + Math.max(0, d - 3.6) * 0.8 || y > fim(x) || (y > fim(x) - 1 && Math.floor(x) % 2)) return null; return y > fim(x) - 1.6 ? -1 : (peito[1] + 3.4 - y) * 0.3; }, 'qrR', { tinta: 'K' });
  },

  cabeca(e) {
    const { t, p, cab } = e;
    calcar(e);
    tranca(e);
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, cab[0], cab[1], { tinta: 'K' });
  },
  gola({ t, peito }) {
    // Gola de pelo: tufos em volta do pescoço
    for (const [dx, dy, r] of [[-3.7, 1.5, 1.8], [4.8, 1.7, 1.9], [-1.6, 2.2, 1.9], [2, 2.4, 1.9]]) t.parte(elipse(peito[0] + dx, peito[1] + dy, r, r - 0.3), 'wФЧ', { tinta: dx < -3 ? 'K' : null, cortes: [0, -0.5] });
  },
  luzes(e) { calcar(e); },
};

const M = ROUPA.medidas;
/** Onde ficam o quadril e o peito nesta pose: as mesmas contas de heroi.js, para as mãos e os pés se fecharem em pontos certos. */
const corpo = (p) => {
  const alcance = (i) => Math.cos(p.coxas[i]) * M.coxa + Math.cos(p.coxas[i] - p.joelhos[i]) * M.canela;
  const q = [MEIO + (p.x ?? 0), CHAO - 1.4 - (p.altura ?? Math.max(alcance(0), alcance(1))) - (p.sobe ?? 0)];
  return { q, peito: [q[0] + Math.sin(p.inclina) * M.tronco, q[1] - Math.cos(p.inclina) * M.tronco] };
};
/** Dobra um membro de duas partes até [dx, dy]. Devolve o ângulo da primeira e quanto a segunda dobra. */
const dobrar = ([dx, dy], a, b) => {
  const r = Math.max(Math.abs(a - b) + 0.1, Math.min(Math.hypot(dx, dy), a + b - 0.05));
  const rumo = Math.atan2(dx, dy);
  const abre = Math.acos((a * a + r * r - b * b) / (2 * a * r));
  return [rumo, abre, abre + Math.acos((b * b + r * r - a * a) / (2 * b * r))];
};
/** Pés cravados: "altura" é a do quadril e "pes" são os lugares no chão, [x, quanto sobe], a partir do meio. */
const plantar = (p, altura, pes) => {
  const partes = pes.map(([x, y = 0], i) => dobrar([x - (p.x ?? 0) - (i ? 1.2 : -0.9), altura - y], M.coxa, M.canela));
  return { ...p, altura, coxas: partes.map(([r, a]) => r + a), joelhos: partes.map(([, , j]) => j) };
};
/** As duas mãos no cabo. "bloco": o centro do gelo; "gira": para onde o cabo aponta; "maos": a que distância do gelo fica cada uma. */
const segurar = (p, bloco, gira, maos) => {
  const { peito } = corpo(p);
  const dir = [Math.sin(gira), -Math.cos(gira)];
  const partes = maos.map((d, i) => dobrar([bloco[0] - dir[0] * d - peito[0] - (i ? 1.8 : -1.7), bloco[1] - dir[1] * d - peito[1] - 1.4], BRACO, BRACO));
  const volta = (a) => (a < -1.9 ? a + TAU : a); // mão atrás da cabeça conta como braço erguido
  return { ...p, bastao: gira, mao: p.mao ?? 0, pega: maos[p.mao ?? 0] / CABO, bracos: partes.map(([r, a]) => volta(r) - a), cotovelos: partes.map(([, , j]) => j) };
};
/** O mesmo, com a mão de perto em [x, y] a partir do peito. */
const levar = (p, [x, y], gira, maos) => {
  const { peito } = corpo(p);
  return segurar(p, [peito[0] + x + Math.sin(gira) * maos[0], peito[1] + y - Math.cos(gira) * maos[0]], gira, maos);
};

/** Martelo no ombro: o cabo passa por trás do pescoço, e as duas mãos o seguram na frente do peito. */
const noOmbro = (p, balanco = 0) => levar({ ...p, mao: 1 }, [4.4, 5.8 + balanco], -0.84 + balanco * 0.05, [21.4, 18.2]);
// Parada: firme, quase cochilando. A cabeça pende e volta
const parada = (f, dorme = false) => {
  const r = Math.sin(f);
  return noOmbro(plantar({ inclina: 0.04 + 0.02 * r, x: -0.4, mecha: 0.25 * Math.sin(f - 0.8), aba: 0.15 + 0.1 * r, dorme, fitas: { alto: -0.52 + 0.1 * r, onda: 0.32, fase: f } }, 9.75 + 0.35 * r, [[-4], [3.8]]), 0.4 * Math.sin(f - 0.7));
};
const corrida = (f) => {
  const pe = (a) => { const k = ((a / TAU) % 1 + 1) % 1; return k < 0.5 ? [6.8 - k * 28.8] : [-7.6 + (k - 0.5) * 28.8, Math.sin((k - 0.5) * TAU) * 3.8]; };
  const p = plantar({ inclina: 0.34, x: -1, mecha: 1.5 + 0.8 * Math.sin(2 * f - 1), aba: 1 + 0.5 * Math.sin(2 * f), fitas: { alto: -0.02 + 0.12 * Math.sin(2 * f), onda: 0.5, fase: f * 2 } }, 8.7 + 0.8 * Math.sin(2 * f - 2.2), [pe(f), pe(f + Math.PI)]);
  return noOmbro(p, 0.8 * Math.sin(2 * f - 1.4));
};
/** Desliza abaixada, com o martelo de arrasto atrás. */
const deslize = (k) => levar({ ...plantar({ inclina: 0.62, x: 2, aba: 1.6, mecha: 3.7, queixo: 1, fitas: { alto: 0.5 + k * 0.05, onda: 0.24, fase: 3.4 + k * 1.8 } }, 6.2, [[-8.4], [7.6]]), mao: 1 }, [2.6, 7], -1.6 + k * 0.03, [22, 18]);

/** Golpe: onde está a mão de perto, para onde o martelo aponta e onde pisam os pés. */
const golpe = ({ em, gira, maos = [18, 14.6], altura, pes, ...p }, k = 0) => levar(plantar({ x: 0, fitas: { alto: -0.2, onda: 0.45, fase: k }, ...p }, altura, pes), em, gira, maos);
// As três partes da martelada: o corpo arqueia com o martelo atrás da cabeça, passa por cima e desce com ele
const ERGUE = { em: [7.4, -4.6], gira: -0.95, maos: [21, 17.6], inclina: -0.28, cabeca: -3, altura: 9.6, pes: [[-4.6], [4.4, 0.8]], x: -2, mecha: -0.5, aba: -0.6, fitas: { alto: -0.75, onda: 0.4, fase: 0 } };
const PASSA = { em: [7.6, -4.4], gira: 0.7, inclina: 0.14, cabeca: -2.6, altura: 9.7, pes: [[-6.4, 0.8], [5.4]], x: 0.4, sobe: 1, estica: 1, mecha: 1.4, aba: 1, fitas: { alto: 0.05, onda: 0.5, fase: 1.2 } };
const CRAVA = { em: [6.4, 4], gira: 1.76, inclina: 0.94, altura: 5.2, pes: [[-10], [8]], x: -2, queixo: 1, barra: 2.4, aba: 1.5, mecha: 1.9, fitas: { alto: 0.42, onda: 0.5, fase: 2.4 } };

/** Carga: o martelo de pé à frente e o frio subindo em volta. */
const carga = (f) => levar(plantar({ inclina: -0.05, x: -1.4, dorme: true, mecha: 1.3 + 0.5 * Math.sin(f), aba: 0.5 * Math.sin(f), brilho: Math.sin(f) > 0 ? 2 : 1, fitas: { alto: 0.45 + 0.15 * Math.sin(f), onda: 0.55, fase: f } }, 9.2 + 0.3 * Math.sin(f), [[-4.6], [4.4]]), [7.4, 3.4], 0.3, [17, 13.6]);
const dano = (k) => levar({ coxas: [0.45, 0.9], joelhos: [0.45, 0.6 + k * 0.2], inclina: -0.38, sobe: 1.4 - k, dorme: true, doi: true, mecha: -1, x: -1, aba: -0.9, fitas: { alto: -0.15, onda: 0.6, fase: k * 2 } }, [6.6, 3.4], 1.0, [13, 16]);
const joelhos = (k) => levar({ coxas: [0.45, 1.35 - k * 0.1], joelhos: [2.0, 1.45], altura: 5.4 - k, inclina: 0.2 + k * 0.28, dorme: true, doi: true, queixo: 1 + k, mecha: -0.2, x: -2, fitas: { alto: -0.8, onda: 0.25, fase: k } }, [6, 3.6 + k * 0.6], Math.PI - 1.24 - k * 0.06, [19, 15.6]);
/** Fechada em bloco: agachada, abraçada aos joelhos, com o martelo nas costas. */
const encolhida = (k) => levar({ mao: 1, coxas: [1.75, 2.0], joelhos: [2.0, 1.9], altura: 4.2, barra: 0.8, recolhe: 0.7, inclina: 0.5, x: -3, queixo: 2, dorme: true, mecha: -0.2, aba: -0.6, fitas: { alto: -1.05, onda: 0.2, fase: k * 1.6 } }, [5, 5.4], -0.72, [20, 17]);

export const POSES = {
  poses: {
    parada: ciclo(6, (f) => parada(f)),
    pisca: [parada((5 / 6) * TAU, true)],
    corre: ciclo(8, corrida),
    desliza: [0, 1].map(deslize),
    desce: [ERGUE, PASSA].map(golpe),
    sobe: [
      { em: [5.8, 4.4], gira: 1.98, inclina: 0.5, altura: 7.2, pes: [[-6.6], [6.4]], aba: 0.6, mecha: 0.6 },
      { em: [7.4, 3], gira: 1.38, inclina: 0.26, altura: 8.4, pes: [[-6.6], [6.4]], x: 0.6, estica: 0.8, aba: 1.1, mecha: 1.2 },
    ].map(golpe),
    corte: [
      { em: [7, -6], gira: 0.42, inclina: -0.04, cabeca: -2.4, altura: 9.2, pes: [[-6.4, 0.6], [6]], x: 0.8, aba: 1, mecha: 1.5, fitas: { alto: -0.5, onda: 0.5, fase: 1 } },
      { em: [7, 3.8], gira: 1.8, inclina: 0.4, altura: 7.6, pes: [[-7], [6.8]], x: 0.8, aba: 1.3, mecha: 1.4, fitas: { alto: 0.2, onda: 0.5, fase: 2 } },
    ].map(golpe),
    golpe: [ERGUE, PASSA, CRAVA].map(golpe),
    avanco: [0, 1].map(encolhida),
    carga: ciclo(4, carga),
    // O martelo no alto com as duas mãos; depois ele aponta para a frente e a magia sai
    magia: [
      golpe({ em: [7, -6], gira: 0.13, inclina: -0.1, cabeca: -3, altura: 9.8, pes: [[-4.4], [4]], x: -1.4, mecha: 0.4, fitas: { alto: -0.5, onda: 0.35, fase: 0 } }),
      golpe({ ...PASSA, estica: 0.5 }),
      { ...golpe({ em: [7.4, 3.4], gira: 1.16, inclina: 0.32, altura: 8.2, pes: [[-6.6], [6.6]], x: 0.6, aba: 1.3, mecha: 1.5, fitas: { alto: 0.2, onda: 0.5, fase: 2 } }), brilho: 2 },
      { ...golpe({ em: [7.4, 3.6], gira: 1.2, inclina: 0.28, altura: 8.4, pes: [[-6.6], [6.6]], x: 0.6, aba: 0.8, mecha: 0.9, fitas: { alto: 0, onda: 0.5, fase: 3.4 } }), brilho: 1 },
    ],
    dano: [0, 1].map(dano),
    queda: [dano(1), joelhos(0), joelhos(1)],
  },
  caido: levar({ coxas: [0.05, 0.3], joelhos: [0.1, 0.5], inclina: 0.06, x: 4, dorme: true, doi: true, mecha: -0.6, recolhe: 0.8, fitas: { alto: -1.4, onda: 0.3, fase: 1 } }, [5, 5.6], 0.5, [15, 12]),
  luzes: [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]],
};

/** Todos os quadros de Setsu, com os mesmos nomes de pose de Asahi. */
export const quadrosDeSetsu = () => quadrosDoHeroi('setsu', POSES, ROUPA);
