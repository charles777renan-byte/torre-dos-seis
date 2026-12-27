// Nagi, o mensageiro: mesmo esqueleto de Asahi (heroi.js), outra roupa e poses de quem não sabe ficar parado.
import { capsula, elipse, poligono, linhas, TAU } from './boneco.js';
import { MEIO, CHAO, ciclo, corrente, quadrosDoHeroi } from './heroi.js';

export const ROSTO = linhas(`
...ЮЮЮЮЮЮ.....
..ЮППЮЮЮЮЮЮ...
.ЮПЮЮЮЮЮЮЮЮЮ..
.ЮПЮЮЮЮЮЮЮЮЮ..
ЯЮЮЮЮЮЮЮЮЮЮЮЮ.
ЯЮЮППЮЮЮППЮЮЮ.
ЯЮЮЮЮЮЯЮЮЮЯЮs.
ЯЯЮЮЯsЯssЯЯss.
ЯЯЮЯssEEssEEs.
.ЯЯЯsswessweS.
.ЯЯSsseesseeS.
..ЯSssssssssS.
...SssskwwkS..
....SssssSS...
.....SSS......
`);
/** Boné de ciclista: copa baixa, listra e, na testa, a aba curta virada para cima. */
export const BONE = linhas(`
....БψБББ.......
..БББψББББД.....
.БББψББББДД..ББ.
.ББДψББДДДДББχψ.
БДДψДДДДДББχψψ..
ЖЖЖЖЖЖЖЖЖψψψ....
`);
/** Outras caras: olhos fechados sorrindo, e a de quem levou um golpe. */
const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
export const DORMINDO = trocar(ROSTO, 8, ['ЯЯЮЯsssssssss.', '.ЯЯЯsssssssS..', '.ЯЯSssEEssEEs.']);
export const DOENDO = trocar(DORMINDO, 12, ['...SssssEEsS..']);

const PERNA = 1.55; const MANGA = 1.3;

/** Cata-vento de papel: quatro pás dobradas, duas brancas e duas verdes. "giro" em radianos. */
export function cataVento(t, [x, y], giro) {
  const v = (ang, r) => [x + Math.cos(ang) * r, y + Math.sin(ang) * r];
  for (let i = 0; i < 4; i++) {
    const a = giro + (i * TAU) / 4;
    const [claro, escuro] = i % 2 ? 'c2' : 'tT';
    t.parte(poligono([[x, y], v(a, 5.9), v(a + 0.7, 5.2)]), claro.repeat(3));
    t.parte(poligono([[x, y], v(a + 0.55, 5.5), v(a + 1.15, 3.6)]), escuro.repeat(3));
  }
  t.parte(elipse(x, y, 1, 1), 'yyy');
}

export const ROUPA = {
  medidas: { coxa: 5.5, canela: 5.6, tronco: 7.8, braco: 4.2, bastao: 21, cabeca: ROSTO.length },
  faisca: 'A',
  // Desperta: cabelo aceso, olhos claros e o cata-vento em luz verde-água.
  acesa: { Я: 'Ю', Ю: 'П', П: 'Y', e: 'a', t: 'w', T: 'A', c: 'A', 2: 'a', y: 'w' },

  /** Duas fitas compridas presas na cintura: a de trás atrasa em relação à da frente. */
  solto({ t, p, quadril }) {
    const f = p.fitas;
    const o = [quadril[0] - 1.5, quadril[1] + 0.4];
    const tras = corrente(o, { alto: f.alto - 0.3, onda: f.onda, fase: f.fase - 1.6 }, 10, 1.9);
    const frente = corrente(o, f, 12, 2);
    for (let i = 9; i >= 0; i--) t.parte(capsula(tras[i], tras[i + 1], 1.2 - i * 0.05), 'rRR');
    for (let i = 11; i >= 0; i--) t.parte(capsula(frente[i], frente[i + 1], 1.45 - i * 0.05), 'qrR', { cortes: [0.45, -0.3] });
  },

  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, PERNA + 0.4, PERNA), longe ? 'δδX' : 'χψδ', { tinta: longe ? null : 'K' });
    t.parte(capsula(j, pe, PERNA, PERNA - 0.35), longe ? 'δδX' : 'χψδ');
    const g = giro * 0.55;
    t.parte(capsula([pe[0] - 0.5, pe[1] + 0.15], [pe[0] + 2 * Math.cos(g), pe[1] + 0.3 - 2 * Math.sin(g)], 1.15, 1), longe ? 'φφχ' : 'mmφ');
  },

  braco({ t }, o, j, m, longe) {
    t.parte(capsula(j, m, MANGA, MANGA - 0.1), longe ? 'DDν' : 'BDD', { tinta: 'ν' });
    t.parte(capsula(o, j, MANGA + 0.35, MANGA + 0.15), longe ? 'DDν' : 'WBD', { tinta: 'K', cortes: [0.75, -0.1] });
  },

  arma({ t, p }, pe, topo, dir) {
    t.parte(capsula(pe, topo, 0.8), 'nnN', { tinta: 'K' });
    cataVento(t, [topo[0] + dir[0] * 1.5, topo[1] + dir[1] * 1.5], p.vento ?? 0);
  },

  tronco({ t, p, peito, quadril, cab }) {
    // Jaqueta curta, faixa vermelha das fitas, alça e bolsa de carteiro
    t.parte(capsula([quadril[0], quadril[1] - 1.5], [quadril[0], quadril[1] + 0.8], 2.6), 'ψψδ', { tinta: 'K' });
    t.parte(poligono([[peito[0] - 3.3, peito[1]], [peito[0] + 3.2, peito[1]], [quadril[0] + 3, quadril[1] - 1.4], [quadril[0] - 2, quadril[1] - 1.4]], (x, y) => (quadril[0] - x) * 0.25 + 0.1 - (y - peito[1]) * 0.05), 'BBD', { tinta: 'K', cortes: [0.6, 0.1] });
    t.parte(capsula([quadril[0] - 2.6, quadril[1] - 0.5], [quadril[0] + 2.6, quadril[1] - 0.5], 0.95), 'qrR');
    t.parte(capsula([peito[0] + 2.6, peito[1] + 2], [quadril[0] - 2.4, quadril[1] - 1], 0.7), 'БББ');
    const s = (p.aba ?? 0) * 0.9;
    const b = [quadril[0] - 3.1 - s, quadril[1] + 1.4 - s * 0.6];
    t.parte(poligono([[b[0] - 2.4, b[1] - 2.4], [b[0] + 2.4, b[1] - 2.4], [b[0] + 2.8, b[1] + 1.6], [b[0] + 1.6, b[1] + 2.5], [b[0] - 1.8, b[1] + 2.5], [b[0] - 2.8, b[1] + 1.6]], (x, y) => (y < b[1] - 1 ? 0.5 : y < b[1] + 1 && x < b[0] + 1.4 ? 0 : -1)), 'БДЖ', { tinta: 'K' });
  },

  cabeca({ t, p, cab }) {
    t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO, cab[0], cab[1], { tinta: 'K' });
    const [dx, dy] = p.bone ?? [0, 0];
    t.carimbar(BONE, cab[0] + dx, cab[1] - 1 + dy, { tinta: dy ? 'K' : null });
    // Rabinho curto: segue o corpo com atraso
    const v = p.mecha ?? 0;
    const n = [cab[0] + 0.8, cab[1] + 9.4];
    const meio = [n[0] - 1.2 - Math.max(0, v) * 0.6, n[1] + 1.1 - v * 0.7];
    const fim = [meio[0] - 0.8 - Math.max(0, v) * 0.7, meio[1] + 2.3 - v * 0.9];
    t.parte(capsula(meio, fim, 1.6, 1.1), 'ПЮЯ', { cortes: [0.55, -0.2] });
    t.parte(capsula(n, meio, 0.9), 'ЯЯЯ');
  },
  gola({ t, peito }) { t.parte(capsula([peito[0] - 2.4, peito[1] + 0.7], [peito[0] + 2.8, peito[1] + 1.3], 1.3), 'WBD', { tinta: 'ν', cortes: [0.6, -0.4] }); },
};

const parada = (f, dorme = false) => ({
  coxas: [-0.3, 0.42], joelhos: [0.12 + 0.55 * Math.max(0, Math.sin(2 * f)), 0.3 + 0.12 * Math.sin(f)], inclina: 0.15 + 0.03 * Math.sin(f), x: -0.6, sobe: -0.5 + 0.5 * Math.sin(f), bracos: [-0.6, 0.75], cotovelos: [1.45, 1.35],
  bastao: -0.92 + 0.04 * Math.sin(f), pega: 0.95, vento: f / 2, mecha: 0.4 + 0.5 * Math.sin(f), aba: 0.5 + 0.2 * Math.sin(f), dorme, fitas: { alto: -0.3 + 0.1 * Math.sin(f), onda: 0.45, fase: f },
});
const corrida = (f) => {
  const pernas = [f, f + Math.PI];
  return {
    coxas: pernas.map((a) => 0.22 + 1.08 * Math.sin(a)), joelhos: pernas.map((a) => 0.2 + 1.5 * Math.max(0, Math.cos(a + 0.25))), inclina: 0.42, x: -0.6,
    sobe: 1.9 * Math.max(0, Math.sin(2 * f + 0.9)), aba: 1 + Math.sin(2 * f) * 0.7, bracos: [-1.05 * Math.sin(f) - 0.15, 0.8 + 0.1 * Math.sin(2 * f)], cotovelos: [1.5, 1.5],
    bastao: -1.12 + 0.07 * Math.sin(2 * f), pega: 0.95, vento: f, mecha: 1.6 + Math.sin(2 * f - 1), fitas: { alto: 0.02 + 0.1 * Math.sin(2 * f), onda: 0.55, fase: f * 2 },
  };
};
const deslize = (k) => ({
  coxas: [-1.2, 1.35], joelhos: [0.3, 0.7 - k * 0.1], inclina: 0.74, x: -1, bracos: [-1.5, 1.1], cotovelos: [0.2, 0.4], bastao: 1.75, pega: 0.45, vento: 0.5 + k * 0.7, aba: 2, mecha: 2.4, queixo: 1,
  fitas: { alto: 0.1 + k * 0.05, onda: 0.25, fase: k * 2.1 },
});
/** Golpe: [bastão, braço, cotovelo, tronco, avanço]. */
const golpe = ([bastao, braco, cotovelo, inclina, avanco], k) => ({
  coxas: [-0.35 - 0.6 * avanco, 0.5 + 0.55 * avanco], joelhos: [0.3 - 0.15 * avanco, 0.6 + 0.3 * avanco], inclina, bracos: [braco, -1 - 0.7 * avanco], cotovelos: [cotovelo, 0.25],
  bastao, pega: 0.86, mao: 0, vento: k * 0.8 + 0.3, mecha: -0.5 + 2.5 * avanco, aba: -0.5 + 1.9 * avanco, x: -2 + 2.6 * avanco, fitas: { alto: -0.3 + 0.45 * avanco, onda: 0.5, fase: k },
});
/** Carga: num pé só e sorrindo, com o vento subindo em volta. */
const carga = (f) => ({
  coxas: [-0.2, 0.95], joelhos: [0.2, 1.7 + 0.1 * Math.sin(f)], inclina: -0.04, sobe: 1 + 0.8 * Math.sin(f), bracos: [1.6, 1.5], cotovelos: [0.2, 0.2], bastao: 0.3, pega: 0.6, mao: 0, dorme: true, vento: f,
  mecha: 1.4 + 0.6 * Math.sin(f), aba: 0.4 * Math.sin(f), brilho: Math.sin(f) > 0 ? 2 : 1, fitas: { alto: 0.55 + 0.15 * Math.sin(f), onda: 0.6, fase: f },
});
const magia = [
  { ...carga(0), bracos: [2.6, 1.7], cotovelos: [0.2, 0.3], bastao: 0.35, sobe: 3, brilho: 0, dorme: false, fitas: { alto: -0.5, onda: 0.35, fase: 0 } },
  { ...golpe([0.75, 1.9, 0.5, 0.2, 0.7], 1), brilho: 0 },
  { ...golpe([2.6, 1.15, 0.35, 0.56, 1], 2), brilho: 2 },
  { ...golpe([2.6, 1.1, 0.35, 0.5, 1], 3.4), brilho: 1 },
];
const dano = (k) => ({
  coxas: [0.55, 1.05], joelhos: [0.5, 0.7 + k * 0.2], inclina: -0.45, sobe: 1.8 - k, bracos: [-1.3, 1.7], cotovelos: [0.4, 0.5], bastao: 0.9, pega: 0.5, dorme: true, doi: true, bone: [-1, -3 + k], vento: k, mecha: -1.2, x: -1, aba: -1,
  fitas: { alto: -0.1, onda: 0.6, fase: k * 2 },
});
const joelhos = (k) => ({
  coxas: [0.45, 1.35 - k * 0.1], joelhos: [2.0, 1.45], altura: 5.6 - k, inclina: 0.28 + k * 0.3, bracos: [0.35 + k * 0.2, 0.9], cotovelos: [0.2, 0.5], bastao: 0.25 + k * 0.25, pega: 0.6, dorme: true, doi: true, queixo: 1 + k,
  vento: 0.3, mecha: -0.3, fitas: { alto: -0.25, onda: 0.35, fase: k },
});

export const POSES = {
  poses: {
    parada: ciclo(6, (f) => parada(f)),
    pisca: [parada((5 / 6) * TAU, true)],
    corre: ciclo(8, corrida),
    desliza: [0, 1].map(deslize),
    desce: [[-1.7, 2.45, 0.5, -0.2, 0], [0.9, 1.5, 0.3, 0.34, 1]].map(golpe),
    sobe: [[2.5, 0.75, 0.2, 0.46, 0.6], [1.9, 1.1, 0.25, 0.34, 0.9]].map(golpe),
    corte: [[0.75, 1.75, 0.3, 0.1, 1], [1.72, 1.15, 0.25, 0.4, 1]].map(golpe),
    // Encolhe para girar; chute alto de frente; chute de costas
    golpe: [
      { coxas: [-0.5, 1.15], joelhos: [0.95, 1.7], inclina: 0.5, bracos: [-0.9, 1.0], cotovelos: [0.5, 1.2], bastao: -1.2, pega: 0.95, vento: 0.2, mecha: 0.6, aba: 0.6, queixo: 1, fitas: { alto: 0.25, onda: 0.5, fase: 0 } },
      { coxas: [1.72, -0.18], joelhos: [0.02, 0.12], inclina: -0.42, x: -2, bracos: [-1.0, 0.9], cotovelos: [0.3, 1.0], bastao: -0.7, pega: 0.95, vento: 0.9, mecha: 1.8, aba: 1.6, fitas: { alto: 0.35, onda: 0.65, fase: 1.4 } },
      { coxas: [-1.6, 0.14], joelhos: [0.02, 0.16], inclina: 0.6, x: 3, bracos: [1.3, 0.6], cotovelos: [0.4, 1.0], bastao: -1.5, pega: 0.95, vento: 1.7, mecha: -0.8, aba: -0.8, fitas: { alto: -0.2, onda: 0.65, fase: 3 } },
    ],
    // Voadora: um pé na frente, o corpo na horizontal
    avanco: [0, 1].map((k) => ({
      coxas: k ? [0.9, 1.5] : [1.5, 0.75], joelhos: k ? [1.9, 0.05] : [0.05, 1.8], altura: 9, inclina: -0.72, sobe: 3 + k, x: -1, bracos: [-0.7, 0.5], cotovelos: [0.3, 1.1], bastao: -1.35, pega: 0.95, vento: 0.4 + k, mecha: 2.4, aba: 2.2,
      fitas: { alto: 0.12, onda: 0.35, fase: k * 2.2 },
    })),
    carga: ciclo(4, carga),
    magia,
    dano: [0, 1].map(dano),
    queda: [dano(1), joelhos(0), joelhos(1)],
  },
  caido: { coxas: [0.05, 0.3], joelhos: [0.1, 0.5], inclina: 0, bracos: [0.5, 0.9], cotovelos: [0.4, 0.5], bastao: 0.35, pega: 0.4, vento: 0.3, dorme: true, doi: true, bone: [0, -4], fitas: { alto: -1.35, onda: 0.3, fase: 1 } },
  luzes: [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]],
};

/** Todos os quadros de Nagi, com os mesmos nomes de pose de Asahi. */
export const quadrosDeNagi = () => quadrosDoHeroi('nagi', POSES, ROUPA);
