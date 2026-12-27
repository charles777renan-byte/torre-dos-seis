// Asahi, montada como boneco articulado: cada pose é uma lista de ângulos (veja heroi.js).
import { capsula, poligono, tronco, ponta, linhas, TAU } from './boneco.js';
import { MEIO, CHAO, ciclo, corrente, girado, quadrosDoHeroi } from './heroi.js';

export const ROSTO = linhas(`
....hhhhh.....
..hhHHHHhhh...
.hHHHHhhhhhh..
.hHHhhhhmmhhh.
hhHhhhhmmhhhhh
hhhhhhhmhhhhhh
hhhhhhmhsjhhhh
jhhhhjssssshsh
jhhhjsEEssEEsj
jjhhjswhsswhs.
.jhhsshbsshbs.
.jjhhpsssssp..
..jjjsSSss....
...j..SSSs....
`);
/** Cristal de fogo preso em garras de madeira na ponta do cajado. */
export const CRISTAL = linhas(`
..GF..
.GFFf.
GGFfff
GFFffg
.Fffg.
n.fg.N
nn..NN
.nnNN.
`);
const PERNA = 1.6; const MANGA = 1.45;

/** Olhos fechados: some o olho e fica só o cílio, na linha de baixo. */
export function dormir(rosto) {
  const i = rosto.findIndex((l) => l.includes('EE'));
  const olho = [...rosto[i]].map((c) => c === 'E');
  return rosto.map((l, y) => (y < i || y > i + 2 ? l : [...l].map((c, x) => (olho[x] ? (y === i + 2 ? 'E' : 's') : c)).join('')));
}
const DORMINDO = dormir(ROSTO);

export const ROUPA = {
  medidas: { coxa: 5, canela: 5, tronco: 7.5, braco: 4, bastao: 21, cabeca: ROSTO.length },
  faisca: 'G',
  // Desperta: cabelo aceso, olhos dourados e o cristal em brasa viva.
  acesa: { h: 'H', H: 'I', j: 'h', m: 'w', b: 'y', f: 'F', F: 'G', g: 'f', G: 'w' },

  /** Cachecol e capa curta de viagem: três tiras que acompanham o corpo com atraso. */
  solto({ t, p, peito, quadril }) {
    const pontos = corrente([peito[0] - 1, peito[1] + 0.5], p.cachecol, 9, 2.1);
    for (let i = 8; i >= 0; i--) t.parte(capsula(pontos[i], pontos[i + 1], 2 - i * 0.05, 1.95 - i * 0.05), 'qrR', { cortes: [0.45, -0.3] });
    const segundo = pontos.slice(0, 7).map(([x, y], i) => [x + i * 0.35, y + i * 0.95]);
    for (let i = 5; i >= 0; i--) t.parte(capsula(segundo[i], segundo[i + 1], 1.4), 'rRR');
    const solta = (p.aba ?? 0) * 1.9 + 1.2;
    const barra = [[-5.6 - solta * 1.6, 3.8 - solta * 0.55], [-3 - solta, 5.8 - solta * 0.3], [2.4 - solta * 0.4, 5]];
    t.parte(poligono([[peito[0] - 4.4, peito[1] + 0.8], [peito[0] + 2.6, peito[1] + 0.6], ...barra.reverse().map(([x, y]) => [quadril[0] + x, quadril[1] + y])], (x, y) => (Math.sin((x - peito[0] + solta) * 1.5) * 0.5 - (y - peito[1]) * 0.03)), 'ικλ', { tinta: 'K' });
  },

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.35, PERNA), longe ? 'ojj' : 'hoj', { tinta: longe ? null : 'K' });
    t.parte(capsula(j, pe, PERNA - 0.1, PERNA - 0.25), longe ? 'SSS' : 'sSS');
    t.parte(capsula(ponta(j, giro, ROUPA.medidas.canela * 0.62), pe, PERNA - 0.05), longe ? 'TTT' : 'tTT');
    const g = giro * 0.55;
    t.parte(capsula([pe[0] - 0.4, pe[1] - 0.2], [pe[0] + 1.9 * Math.cos(g), pe[1] + 0.2 - 1.9 * Math.sin(g)], 1.35, 1.15), longe ? 'TTo' : 'wtT');
  },

  braco({ t }, o, j, m, longe) {
    t.parte(capsula(j, m, MANGA - 0.05, MANGA), longe ? 'TTo' : 'tTo', { tinta: 'o', cortes: longe ? [0.5, -0.4] : [-0.15, -0.75] });
    t.parte(capsula(o, j, MANGA + 0.35, MANGA + 0.7), longe ? 'κλλ' : 'ικλ', { tinta: 'K', cortes: [0.2, -0.5] });
  },

  arma({ t, p }, pe, topo, dir) {
    t.parte(capsula(pe, topo, 0.85), 'nnN', { tinta: 'K' });
    // O cristal gira só de 90 em 90 graus, para o pixel continuar limpo
    const m = girado(CRISTAL, (((Math.floor(Math.round(p.bastao / (Math.PI / 4)) / 2)) % 4) + 4) % 4);
    t.carimbar(m, topo[0] - m[0].length / 2 + dir[0] * 2, topo[1] - m.length / 2 + dir[1] * 2, { tinta: 'K' });
  },

  tronco({ t, p, peito, quadril, cab }) {
    t.parte(tronco(peito, [quadril[0], quadril[1] + 1.6], 3.1, 3.9), 'ttT', { tinta: 'K', cortes: [0.1, -0.45] });
    t.parte(tronco([quadril[0], quadril[1] + 0.4], [quadril[0], quadril[1] + 1.8], 3.8, 3.7), 'TTo');
    t.parte(tronco([quadril[0] + 0.6, quadril[1] - 2.6], [quadril[0] + 0.6, quadril[1] - 0.4], 1.7, 2.6), 'TTo');
    // Pergaminho das seis magias, preso ao cinto
    t.parte(capsula([quadril[0] - 3.4, quadril[1] + 1], [quadril[0] - 1.4, quadril[1] + 0.2], 1.15), 'YyC', { tinta: 'K' });
    // Mechas da nuca: seguem o corpo com atraso
    const mecha = p.mecha ?? 0;
    for (const [dy, r, k] of [[-4, 1.7, 1], [-1.6, 1.4, 1.3]]) {
      const y = cab[1] + ROSTO.length + dy;
      t.parte(capsula([cab[0] + 2, y], [cab[0] + 0.2 - mecha * k, y + 2 - mecha * 0.8], r, 0.6), 'hjj');
    }
    t.parte(tronco([peito[0], peito[1] - 0.2], [peito[0] - 0.4, peito[1] + 3.1], 2.8, 4.7), 'ικλ', { tinta: 'K', cortes: [0.15, -0.5] });
  },

  cabeca({ t, p, cab }) { t.carimbar(p.dorme ? DORMINDO : ROSTO, cab[0], cab[1], { tinta: 'K' }); },
  gola({ t, peito }) { t.parte(capsula([peito[0] - 2.2, peito[1] + 0.9], [peito[0] + 2.6, peito[1] + 1.2], 1.45), 'qrR', { tinta: 'R' }); },
};

const parada = (f, dorme = false) => ({
  coxas: [-0.12, 0.2], joelhos: [0.04, 0.1], inclina: 0.03, sobe: -0.45 + 0.45 * Math.sin(f), bracos: [-0.18 + 0.05 * Math.sin(f), 1.15], cotovelos: [0.35, 0.55],
  bastao: 0.1, pega: 0.45, mecha: 0.3 * Math.sin(f), dorme, cachecol: { alto: -0.5 + 0.12 * Math.sin(f), onda: 0.35, fase: f },
});
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.2 + 0.85 * Math.sin(a)), joelhos: pernas.map((a) => 0.25 + 1.35 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.24,
    sobe: 1.6 * Math.max(0, Math.sin(2 * f + 0.9)), aba: 1 + Math.sin(2 * f) * 0.6, bracos: [-0.75 * Math.sin(f) - 0.2, 0.55 + 0.12 * Math.sin(2 * f)], cotovelos: [1.25, 1.1],
    bastao: 0.62 + 0.08 * Math.sin(2 * f), pega: 0.5, mecha: 1.4 + Math.sin(2 * f - 1), cachecol: { alto: 0.12 + 0.1 * Math.sin(2 * f), onda: 0.5, fase: f * 2 },
  };
};
const deslize = (k) => ({
  coxas: [-1.05, 1.25], joelhos: [0.35, 0.75 - k * 0.1], inclina: 0.62, sobe: 0, bracos: [-1.25, 0.9], cotovelos: [0.25, 0.4], bastao: 1.75, pega: 0.45, aba: 2.2, mecha: 2.2, queixo: 1,
  cachecol: { alto: 0.05 + k * 0.05, onda: 0.22, fase: k * 2.1 },
});
/** Golpe: [bastão, braço, cotovelo, tronco, avanço]. */
const golpe = ([bastao, braco, cotovelo, inclina, avanco], k) => ({
  coxas: [-0.3 - 0.45 * avanco, 0.45 + 0.4 * avanco], joelhos: [0.25 - 0.1 * avanco, 0.5 + 0.25 * avanco], inclina, bracos: [braco, braco - 0.25], cotovelos: [cotovelo, cotovelo],
  bastao, pega: 0.75, mao: 0, mecha: -0.5 + 2.3 * avanco, aba: -0.5 + 1.9 * avanco, x: -2 + 3 * avanco, cachecol: { alto: -0.3 + 0.65 * avanco, onda: 0.45, fase: k },
});
const carga = (f) => ({
  coxas: [-0.4, 0.5], joelhos: [0.3, 0.55], inclina: -0.06, sobe: -0.4 + 0.3 * Math.sin(f), bracos: [1.6, 1.5], cotovelos: [0.2, 0.2], bastao: 0.12, pega: 0.6, mao: 0, dorme: true,
  mecha: 1 + 0.6 * Math.sin(f), aba: 0.4 * Math.sin(f), brilho: Math.sin(f) > 0 ? 2 : 1, cachecol: { alto: 0.5 + 0.15 * Math.sin(f), onda: 0.6, fase: f },
});
const magia = [
  { ...carga(0), bracos: [2.6, 2.4], cotovelos: [0.2, 0.2], sobe: 2, brilho: 0, dorme: false, cachecol: { alto: -0.6, onda: 0.3, fase: 0 } },
  { ...golpe([0.75, 1.9, 0.5, 0.18, 0.7], 1), brilho: 0 },
  { ...golpe([2.6, 1.15, 0.35, 0.5, 1], 2), brilho: 2, dorme: true },
  { ...golpe([2.6, 1.1, 0.35, 0.46, 1], 3.4), brilho: 1, dorme: true },
];
const dano = (k) => ({
  coxas: [0.5, 0.95], joelhos: [0.5, 0.6 + k * 0.2], inclina: -0.42, sobe: 1.5 - k, bracos: [-1.1, 1.5], cotovelos: [0.4, 0.5], bastao: 0.9, pega: 0.5, dorme: true, mecha: -1.4, x: -1, aba: -1,
  cachecol: { alto: -0.15, onda: 0.6, fase: k * 2 },
});
const joelhos = (k) => ({
  coxas: [0.45, 1.35 - k * 0.1], joelhos: [2.0, 1.45], altura: 5.2 - k, inclina: 0.25 + k * 0.3, bracos: [0.35 + k * 0.2, 0.9], cotovelos: [0.2, 0.5], bastao: 0.25 + k * 0.25, pega: 0.6, dorme: true, queixo: 1 + k,
  mecha: -0.3, cachecol: { alto: -0.9, onda: 0.25, fase: k },
});

export const POSES = {
  poses: {
    parada: ciclo(6, (f) => parada(f)),
    pisca: [parada((5 / 6) * TAU, true)],
    corre: ciclo(8, corrida),
    desliza: [0, 1].map(deslize),
    desce: [[-1.7, 2.45, 0.5, -0.18, 0], [0.9, 1.5, 0.3, 0.3, 1]].map(golpe),
    sobe: [[2.5, 0.75, 0.2, 0.42, 0.6], [1.9, 1.1, 0.25, 0.3, 0.9]].map(golpe),
    corte: [[0.75, 1.75, 0.3, 0.06, 1], [1.72, 1.15, 0.25, 0.34, 1]].map(golpe),
    // A batida no chão: cajado no alto, descendo, e cravado com o corpo inteiro
    golpe: [
      { ...golpe([-0.35, 2.75, 0.25, -0.22, 0.1], 0), sobe: 3, bracos: [2.75, 2.6] },
      { ...golpe([0.9, 1.8, 0.2, 0.25, 0.8], 1), sobe: 2, bracos: [1.8, 1.7] },
      { ...golpe([2.25, 0.95, 0.15, 0.72, 1], 2), coxas: [-0.55, 1.2], joelhos: [0.75, 1.35], bracos: [0.95, 0.9], queixo: 1, brilho: 1 },
    ],
    // Avanço: o corpo quase deitado atrás do cajado
    avanco: [0, 1].map((k) => ({
      coxas: [-1.0 - k * 0.15, 0.95 + k * 0.2], joelhos: [0.5, 1.1], inclina: 0.85, sobe: 2 + k * 0.6, bracos: [1.35, 1.2], cotovelos: [0.1, 0.1], bastao: 1.5, pega: 0.7, mao: 0, brilho: 1 + k, aba: 2.4, mecha: 2.6,
      cachecol: { alto: 0.06, onda: 0.3, fase: k * 2.4 },
    })),
    carga: ciclo(4, carga),
    magia,
    dano: [0, 1].map(dano),
    queda: [dano(1), joelhos(0), joelhos(1)],
  },
  // Caída: em pé e de olhos fechados, para depois deitar
  caido: { coxas: [0.05, 0.25], joelhos: [0.1, 0.35], inclina: 0, bracos: [0.5, 0.9], cotovelos: [0.4, 0.5], bastao: 0.35, pega: 0.4, dorme: true, cachecol: { alto: -1.2, onda: 0.3, fase: 1 } },
  luzes: [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]],
};

/** Todos os quadros de Asahi: nome → matriz. "asahi_corte_0" e "_1" são o fim dos golpes que sobem e que descem. */
export const quadrosDeAsahi = () => quadrosDoHeroi('asahi', POSES, ROUPA);
