// Rai, o Ladino do Trovão. O mesmo esqueleto de Asahi (heroi.js), capa curta de viajante, cachecol fino e duas adagas curvas.
//
// QUADROS (76 x 76). O chão fica 15 abaixo do meio do quadro em todos: dá para trocar um pelo outro sem mexer na posição.
//   as mesmas poses de todos os heróis (POSES), na forma comum e na desperta ("_d")
//   rai_preso_0..2    suspenso, de olhos fechados, com a luz dele saindo pelas voltas de cobre (ciclo). Os cabos compridos são da cena: PRESAS_DE_RAI diz onde eles chegam
//   rai_acorda_0..3   cai de joelhos, leva a mão à cabeça, abre um olho e se põe de pé com uma faísca na mão. Toca UMA vez
//   rai_retrato       cabeça e ombros, grandes (46 x 46)
import { Tela, capsula, elipse, poligono, ponta, linhas, sombrear, TAU } from './boneco.js';
import { MEIO, CHAO, ciclo, corrente, posar, quadrosDoHeroi } from './heroi.js';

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
export const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 5, ['sssssssss', 'sssssssss', 'SEEEssEES']);
export const DOENDO = trocar(DORMINDO, 9, ['.Ssskkss.', '..SsskS..']);
const UM_OLHO = trocar(ROSTO, 5, ['ssssssEEE', 'sssssswCs', 'SEEEsswxS', 'SssssssSS', '.Sssskks.']);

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

/** A cabeça de Rai. As skins trocam as cores do cabelo, tiram o capuz caído ou só o alto da cabeça, quando há chapéu. */
export function pintarCabeca(e, { capuz = true, rampa = CABELO, alto = true } = {}) {
  const { t, p, cab: [x, y] } = e;
  const v = p.mecha ?? 0;
  // Capuz caído nas costas
  if (capuz) {
    t.parte(elipse(x + 1.6, y + 14.4, 4.4, 2.6, -0.35), CAPA, { tinta: 'K' });
    t.parte(elipse(x + 2.8, y + 13.6, 2.8, 1.3, -0.2), 'ձղղ');
  }
  // No chão, as pontas se espalham para os lados em vez de passar dele
  const deitado = Boolean(p.deitado);
  const m = (a, b, c, r, atraso = 0, o) => { if (deitado) [b, c] = [b, c].map((q) => [Math.max(q[0], -1.4 + q[1] * 0.06), q[1]]); const d = [-Math.max(0, v) * atraso, -v * atraso]; mecha(t, [a, [b[0] + d[0] * 0.5, b[1] + d[1] * 0.4], [c[0] + d[0], c[1] + d[1]]].map((q) => [x + q[0], y + q[1]]), r, rampa, o); };
  // Pontas grandes, todas varridas para trás pelo vento
  m([4, 9.6], [2.4, 12.8], [0.4, 15.6], 1.5, 0.4);
  m([3.4, 7.4], [-1, 8.6], [-5, 12.6], 2.3, 0.9);
  if (alto) m([3.4, 4], [-2, 2.8], [-7.6, 5], 2.5, 1);
  if (alto) m([6.4, 2], [1.6, -1.8], [-4.8, -2.2], 2.5, 0.7);
  t.parte(elipse(x + 7, y + 5.4, 6.2, 5.6), rampa[1] + rampa[2] + rampa[2], { cortes: [0.5, 0] });
  t.carimbar(p.rosto ?? (p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO), x + 4, y + 2, { tinta: null });
  m([4.4, 4], [2.8, 8.4], [3.8, 12.2], 1.5);
  // Franja de lado: a testa aparece sobre um olho e some sobre o outro
  m([6, 2], [9.6, 1.6], [10, 5.4], 1.7);
  m([8, 1.4], [14.8, 1], [15, 10.4], 2.1);
  if (alto) m([3, 4], [6.4, -2.6], [13, 1.8], 2.2, 0, { luz: [0.3, 0.6] });
}

export const ROUPA = {
  medidas: { coxa: 5.7, canela: 5.9, tronco: 7.6, braco: 4.3, bastao: 2 + LAMINA, cabeca: 14.4 },
  faisca: 'Q',
  // Desperto: a luz corre pelos fios do cabelo, que segue escuro, e o forro da capa e as lâminas acendem
  acesa: { v: 'Q', u: 'v', Ц: 'u', ղ: 'ձ', ձ: 'հ', հ: 'Q', C: 'x', x: 'Q', t: 'Q' },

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
    (e.maos ??= [])[longe ? 1 : 0] = m;
    if (longe && !p.vazias) e.duas = [adaga(t, m, p.outra ?? 1, true, p.ladoOutra ?? 1)];
  },

  arma(e, pe, topo, dir) { if (e.p.vazias) return; const b = ROUPA.medidas.bastao; (e.duas ??= [])[1] = adaga(e.t, [topo[0] - dir[0] * b, topo[1] - dir[1] * b], e.p.bastao, false, e.p.lado ?? 1); },

  tronco({ t, peito: a, quadril: q }) {
    // Colete de couro justo, cinto fino e saiote curto
    t.parte(poligono([[q[0] - 2.8, q[1] - 1], [q[0] + 2.9, q[1] - 1], [q[0] + 3.4, q[1] + 2], [q[0] - 3.2, q[1] + 2.2]], (x) => (q[0] - x) * 0.25), COURO, { tinta: 'K' });
    t.parte(poligono([[a[0] - 3, a[1]], [a[0] + 3.3, a[1]], [q[0] + 2.6, q[1] - 1], [q[0] - 2.4, q[1] - 1]], (x) => (a[0] + 0.6 - x) * 0.3), '7дж', { tinta: 'K', cortes: [0.75, -0.2] });
    t.parte(capsula([q[0] - 2.4, q[1] - 0.7], [q[0] + 2.6, q[1] - 0.7], 0.6), 'KKK');
    t.ponto(q[0] + 1.4, q[1] - 0.7, 'y');
  },

  cabeca: (e) => pintarCabeca(e),
  gola({ t, peito: [x, y] }) {
    // Cachecol fino e o broche da capa
    t.parte(capsula([x - 2.2, y + 0.3], [x + 2.8, y + 0.7], 1.05), 'qrR', { cortes: [0.3, -0.4] });
    t.parte(elipse(x + 1.8, y + 2.2, 0.9, 0.9), 'Yyy');
  },

  luzes: (e) => acender(e),
};

/** A luz das adagas: "arco" liga uma ponta à outra, e "estala" acende a ponta 0 (longe) ou 1 (perto). */
export function acender({ t, p, duas }) {
  if (!duas) return;
  if (p.arco && duas[0] && duas[1]) raio(t, duas[0], duas[1], p.arco);
  const q = duas[p.estala];
  if (q) faisca(t, Math.round(q[0]), Math.round(q[1]), 2);
}

/** Arco elétrico em ziguezague entre dois pontos. */
export function raio(t, a, b, fase = 1) {
  const n = 5; const pontos = [];
  const d = [b[0] - a[0], b[1] - a[1]]; const c = Math.hypot(...d) || 1;
  for (let i = 0; i <= n; i++) { const k = i / n; const s = i && i < n ? (i % 2 ? 1.4 : -1.4) * (fase % 2 ? 1 : -1) : 0; pontos.push([a[0] + d[0] * k - (d[1] / c) * s, a[1] + d[1] * k + (d[0] / c) * s]); }
  for (let i = 0; i < n; i++) t.parte(capsula(pontos[i], pontos[i + 1], 0.55), i % 2 ? 'xxx' : 'QQQ');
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
/** Rente ao chão, com as duas adagas para trás. */
const deslize = (k) => ({
  coxas: [-1.25, 1.4], joelhos: [0.3, 0.75 - k * 0.1], inclina: 0.86, x: -1, bracos: [-1.3, -0.9], cotovelos: [0.1, 0.1], bastao: -1.75, lado: -1, pega: 1, mao: 0, outra: -1.5, ladoOutra: -1,
  mecha: 2, aba: 2, queixo: 1, arco: 1 + k, fitas: { alto: 0.12 + k * 0.06, onda: 0.25, fase: k * 2.1 },
});
/** Estocada: uma adaga estica, a outra fica recolhida atrás; a mão troca a cada uma. */
const estocada = (k) => ({
  coxas: k ? [-1.1, 1.15] : [1.15, -1.1], joelhos: k ? [0.1, 0.95] : [0.95, 0.1], inclina: 0.66, x: -4, bracos: k ? [-0.75, 1.5] : [1.5, -0.75], cotovelos: k ? [0.1, 0.05] : [0.05, 0.1],
  bastao: k ? -1.75 : 1.5, lado: k ? -1 : 1, outra: k ? 1.5 : -1.6, ladoOutra: k ? 1 : -1, pega: 1, mao: 0, estala: k ? 0 : 1, mecha: 1.7, aba: 1.9, fitas: { alto: 0.2, onda: 0.4, fase: 1 + k },
});
/** As duas juntas, no fim do salto à frente. */
const dupla = { ...estocada(0), inclina: 0.8, x: -3, bracos: [1.55, 1.3], cotovelos: [0.02, 0.05], bastao: 1.62, outra: 1.35, ladoOutra: -1, estala: 1, arco: 1, mecha: 2.2, aba: 2.2, fitas: { alto: 0.15, onda: 0.25, fase: 2 } };
/** Corte de lado: [braço de perto, adaga, braço de longe, adaga, tronco, avanço]. */
const corte = ([braco, bastao, longe, outra, inclina, avanco], k) => ({
  coxas: [-0.35 - 0.6 * avanco, 0.5 + 0.55 * avanco], joelhos: [0.3 - 0.15 * avanco, 0.6 + 0.3 * avanco], inclina, bracos: [braco, longe], cotovelos: [0.25, 0.35], bastao, lado: 1, pega: 1, mao: 0, outra, ladoOutra: 1,
  mecha: -0.4 + 2 * avanco, aba: -0.3 + 1.8 * avanco, x: -2 + 2 * avanco, fitas: { alto: -0.2 + 0.4 * avanco, onda: 0.5, fase: k },
});
/** Carga: na ponta do pé, as adagas cruzadas à frente e a luz correndo de uma para a outra. */
const carga = (f) => ({
  coxas: [-0.35, 0.5], joelhos: [0.25, 0.5 + 0.1 * Math.sin(f)], inclina: 0.02, sobe: 0.8 + 0.7 * Math.sin(f), bracos: [1.25, 1.45], cotovelos: [0.75, 0.55], bastao: 0.75, lado: 1, pega: 1, mao: 0, outra: -0.35, ladoOutra: -1,
  arco: Math.sin(f) > 0 ? 1 : 2, estala: Math.cos(f) > 0 ? 1 : 0, mecha: 1.2 + 0.6 * Math.sin(f), aba: 0.8 + 0.4 * Math.sin(f), fitas: { alto: 0.45 + 0.15 * Math.sin(f), onda: 0.6, fase: f },
});
const magia = [
  { ...carga(0), bracos: [2.5, 2.2], cotovelos: [0.15, 0.2], bastao: 0.35, outra: 0.1, sobe: 2.6, arco: 0, estala: 1, fitas: { alto: -0.4, onda: 0.35, fase: 0 } },
  { ...corte([1.9, 0.9, 1.6, 1.1, 0.3, 0.7], 1), estala: 1 },
  { ...dupla, x: -2, arco: 2 },
  { ...dupla, x: -2, inclina: 0.7, arco: 0, estala: 0, fitas: { alto: 0.05, onda: 0.35, fase: 3.4 } },
];
const dano = (k) => ({
  coxas: [0.55, 1.05], joelhos: [0.5, 0.7 + k * 0.2], inclina: -0.45, sobe: 1.8 - k, bracos: [-1.2, 1.5], cotovelos: [0.4, 0.5], bastao: -0.7, lado: -1, pega: 1, mao: 0, outra: 0.9, dorme: true, doi: true, mecha: -1.1, x: -1, aba: -0.7,
  fitas: { alto: -0.1, onda: 0.6, fase: k * 2 },
});
const joelhos = (k) => ({
  coxas: [0.45, 1.35 - k * 0.1], joelhos: [2.0, 1.45], altura: 5.6 - k, inclina: 0.3 + k * 0.3, bracos: [0.25 + k * 0.2, 0.8], cotovelos: [0.2, 0.5], bastao: 1.75, lado: 1, pega: 1, mao: 0, outra: 1.9, dorme: true, doi: true, queixo: 1 + k,
  mecha: -0.4, aba: 0, fitas: { alto: -0.35, onda: 0.35, fase: k },
});

export const POSES = {
  poses: {
    parada: ciclo(6, (f) => parada(f)),
    pisca: [parada((5 / 6) * TAU, true)],
    corre: ciclo(8, corrida),
    desliza: [0, 1].map(deslize),
    desce: [[-0.9, -1.4, 1.2, 0.9, -0.1, 0], [0.8, 1.2, 0.6, 1.4, 0.35, 0.8]].map(corte),
    sobe: [[0.5, 1.9, -0.6, -1.2, 0.46, 0.5], [1.4, 1.2, -0.7, -1.3, 0.34, 0.8]].map(corte),
    corte: [[1.9, 0.75, -0.8, -1.4, 0.15, 1], [1.5, 1.75, -0.9, -1.5, 0.5, 1]].map(corte),
    golpe: [estocada(0), estocada(1), dupla],
    // Investida: quase deitado no ar, uma adaga à frente e a outra atrás
    avanco: [0, 1].map((k) => ({ ...estocada(k), coxas: k ? [-1.3, 1.3] : [1.3, -1.3], joelhos: k ? [0.3, 1.2] : [1.2, 0.3], altura: 9, sobe: 1.5 + k, inclina: 0.95, x: -3, mecha: 2.2, aba: 2.1, fitas: { alto: 0.15, onda: 0.3, fase: k * 2.2 } })),
    carga: ciclo(4, carga),
    magia,
    dano: [0, 1].map(dano),
    queda: [dano(1), joelhos(0), joelhos(1)],
  },
  caido: { deitado: true, aba: -1.1, coxas: [0.05, 0.3], joelhos: [0.1, 0.5], inclina: 0, bracos: [0.5, 0.9], cotovelos: [0.4, 0.5], bastao: 0.35, outra: 0.6, pega: 1, mao: 0, dorme: true, doi: true, fitas: { alto: -1.3, onda: 0.3, fase: 1 } },
  luzes: [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]],
};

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
function retrato() {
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

// ---------------------------------------------------------------- O resgate

/** Onde os cabos da cena chegam nele, em pontos a partir do meio do quadro "preso": [atrás, à frente]. */
export const PRESAS_DE_RAI = { pulsos: [[-14, -21], [13, -21]], ombros: [[-5, -6], [5, -6]], cintura: [[-5, -2], [4, -2]] };
const COBRE = ['Ю', 'Я']; const LATAO = ['8', '7']; const ACESO = ['w', 'x'];
/** Pedaço de cabo de cobre, com a quina clara do lado da luz. */
function cabo(t, p, r = 1.1, cores = COBRE) {
  const xs = p.map((q) => q[0]); const ys = p.map((q) => q[1]);
  t.parte(Object.assign((x, y) => {
    let d = r; let s = null;
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]]; const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const u = x - a[0] - dx * l; const v = y - a[1] - dy * l; const e = Math.hypot(u, v); if (e <= d) { d = e; s = u * -0.5 + v * -0.87; }
    }
    return s === null ? null : cores[s > 0 ? 0 : 1];
  }, { caixa: [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r] }), '', { tinta: 'K' });
}
/** Faíscas soltas: um ponto claro com os braços curtos. */
export const faisca = (t, x, y, r = 1) => { for (let i = r; i > 0; i--) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.ponto(x + a * i, y + b * i, i === r ? 'x' : 'Q'); t.ponto(x, y, 'w'); };

/** Suspenso pelos pulsos, com a cabeça caída. "i": a volta de cobre por onde a luz dele está passando. */
function preso(i) {
  const f = (i / 3) * TAU; const v = [0.3, 0, -0.3][i];
  const p = {
    coxas: [-0.3 + 0.05 * Math.sin(f), 0.16], joelhos: [0.5, 0.62], inclina: 0.14, altura: 14.6 + v, bracos: [-1.72, 1.78], cotovelos: [-0.5, 0.5], bastao: 0, mao: 0,
    vazias: true, rosto: DOENDO, cabeca: 0, queixo: 2.4, mecha: -2.4 + v, aba: -0.15, fitas: { alto: -1.3 + 0.08 * Math.sin(f), onda: 0.16, fase: f },
  };
  return posar(p, { ...ROUPA, medidas: { ...ROUPA.medidas, braco: 5.4 }, luzes({ t, peito: [x, y], quadril: [a, b], maos }) {
    // Três voltas: peito, cintura e pulsos. A luz passa de uma para a outra e vai embora pelos cabos
    const cor = (n, c) => (n === i ? ACESO : c);
    cabo(t, [[x - 4.4, y + 4.6], [x, y + 6], [x + 4, y + 5]], 1.1, cor(0, COBRE)); cabo(t, [[a - 3.6, b - 1.6], [a, b - 0.4], [a + 3.6, b - 1.4]], 1.1, cor(1, LATAO));
    maos.forEach(([mx, my], n) => { const d = n ? 1 : -1; cabo(t, [[mx, my], [mx + d * 1.6, my - 4], [mx + d * 2.4, my - 9]], 1.2, cor(2, COBRE)); t.parte(elipse(mx, my, 1.5, 1.5), 'ssS', { tinta: 'K' }); cabo(t, [[mx - d * 0.4 - 1.6, my + 2.4], [mx - d * 0.4 + 1.6, my + 2.2]], 0.9, cor(2, LATAO)); });
    t.contornar();
    const s = [[x + 6, y + 9], [a - 6, b + 2], [maos[1][0] + 4, maos[1][1] - 1]][i]; faisca(t, Math.round(s[0]), Math.round(s[1]), 1);
  } }).m;
}

const JOELHO = { coxas: [0.1, 1.42], joelhos: [1.62, 1.5], altura: 6.4, vazias: true, bastao: 0, mao: 0 };
const ACORDA = [
  // Os cabos largaram: ele cai de joelhos, com a cabeça no peito
  { ...JOELHO, coxas: [0.12, 0.3], joelhos: [1.66, 1.75], altura: 6.2, inclina: 0.42, x: -1, bracos: [0.1, 0.35], cotovelos: [0.15, 0.2], rosto: DOENDO, cabeca: 1, queixo: 2.6, mecha: -1.6, fitas: { alto: -1.1, onda: 0.2, fase: 1 } },
  // A mão na cabeça, a outra no joelho
  { ...JOELHO, inclina: 0.3, x: -1, bracos: [0.7, 0.75], cotovelos: [1.75, 0.5], rosto: DOENDO, queixo: 1.4, mecha: -0.6, fitas: { alto: -0.8, onda: 0.3, fase: 2 } },
  // Abre um olho: onde eu estou?
  { ...JOELHO, inclina: 0.12, x: -1, bracos: [-0.35, 0.8], cotovelos: [0.5, 0.45], rosto: UM_OLHO, queixo: -0.2, mecha: 0.6, fitas: { alto: -0.5, onda: 0.4, fase: 3 } },
  // De pé, com a faísca de volta na mão: era tudo o que ele queria saber
  { coxas: [-0.3, 0.36], joelhos: [0.06, 0.2], inclina: 0.04, x: -1, bracos: [-0.55, 1.05], cotovelos: [1.5, 1.0], vazias: true, bastao: 0, mao: 0, mecha: 1.2, aba: 0.6, fitas: { alto: 0.1, onda: 0.5, fase: 4 } },
];
const acorda = (i) => sombrear(posar(ACORDA[i], { ...ROUPA, luzes({ t, peito: [x, y], maos }) {
  if (i === 0) { for (const [a, b, r] of [[x - 9, y + 3, 1], [x + 9, y + 9, 1], [x - 5, y - 15, 1]]) faisca(t, Math.round(a), Math.round(b), r); }
  if (i !== 3) return;
  const [a, b] = maos[1]; raio(t, [a + 1, b - 2], [a + 7, b - 9], 1); raio(t, [a + 2, b - 1], [a + 9, b - 2], 2); faisca(t, Math.round(a + 2), Math.round(b - 3), 2);
} }).m, MEIO, CHAO + 1.5, i === 3 ? 8 : 10, 2);

/** Todos os quadros de Rai: as poses de todo herói, com os mesmos nomes, e os do resgate. */
export function quadrosDeRai() {
  const d = { ...quadrosDoHeroi('rai', POSES, ROUPA), rai_retrato: retrato() };
  for (let i = 0; i < 3; i++) d[`rai_preso_${i}`] = preso(i);
  for (let i = 0; i < 4; i++) d[`rai_acorda_${i}`] = acorda(i);
  return d;
}
