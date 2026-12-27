// Kuri, da loja: mesmo esqueleto dos heróis (heroi.js), com orelhas e cauda de raposa. Atrás do balcão só aparece da cintura para cima.
import { capsula, elipse, poligono, linhas } from './boneco.js';
import { ciclo, corrente, posar } from './heroi.js';

export const ROSTO = linhas(`
.....ББББББ.....
...ББwwБББББД...
..БwwБББББББДД..
.БББББББДБББДД..
.БББДБББДББББД..
ББББДББДДББДБДД.
ББДБДБДsДБДsДБД.
БДДБДДsssДsssДД.
БДДБssEEssEEsДЖ.
ДДЖДssCwssCws...
ДДЖДssyzssyzs...
ДДДЖspssssssp...
ЖДДЖSsssKwKsS...
.ЖДДЖSsssss.....
..ЖЖ..SSSs......
`);
const OLHOS = 8; // linha em que os olhos começam
const trocar = (novas) => ROSTO.map((l, y) => novas[y - OLHOS] ?? l);
const PISCANDO = trocar(['БДДБsssssssssДЖ.', 'ДДЖДsssssssss...', 'ДДЖДssEEssEEs...']);
const SORRINDO = trocar(['БДДБsssEsssEsДЖ.', 'ДДЖДssEsEsEsE...', 'ДДЖДsssssssss...', 'ДДДЖppsssssSp...', 'ЖДДЖSsKkwkKsS...', '.ЖДДЖSskqks.....']);
const SEM_JEITO = trocar(['БДДБssEEssEEsДЖ.', 'ДДЖДsEEssssEE...', 'ДДЖДssyzssyzs...', 'ДДДЖsssssssss...', 'ЖДДЖSsskkkssS...']);
const ORELHA = linhas(`
..Ж....
.ЖБЖ...
.ЖБДЖ..
.БppДЖ.
ЖБpppД.
БББpppД
`);
const ORELHA_BAIXA = linhas(`
.......
.......
ЖЖЖ....
БББДЖ..
.БppДДЖ
..Бpppp
`);
const espelhar = (m) => m.map((l) => [...l].reverse().join(''));

const ROUPA = {
  medidas: { coxa: 5, canela: 5, tronco: 7.6, braco: 4.2, bastao: 4, cabeca: ROSTO.length + 1 },
  faisca: 'y',
  acesa: {},

  /** A cauda cheia, com a ponta clara, que balança atrás. */
  solto({ t, p, quadril }) {
    const cauda = corrente([quadril[0] - 1.5, quadril[1] - 1], p.cauda, 8, 2.3);
    for (let i = 0; i < 8; i++) t.parte(capsula(cauda[i], cauda[i + 1], 1.5 + Math.sin((i / 7) * 2.5) * 2.9), i > 5 ? 'wwБ' : 'БДЖ', { cortes: [0.25, -0.45] });
  },
  perna({ t }, o, j, pe, giro, longe) {
    t.parte(capsula(o, j, 1.9, 1.6), longe ? 'λλ0' : 'κλ0');
    t.parte(capsula(j, pe, 1.5, 1.4), longe ? 'λλ0' : 'κλ0');
  },
  braco({ t }, o, j, m, longe) {
    t.parte(capsula(j, m, 1.35, 1.55), longe ? 'ДДЖ' : 'БДЖ', { tinta: 'Ж' });
    t.parte(capsula(o, j, 1.75, 1.6), longe ? 'eνν' : 'leν', { tinta: 'K' });
  },
  arma() {},
  tronco({ t, peito, quadril }) {
    // Camisa clara, colete verde aberto e avental de couro com um bolso.
    t.parte(poligono([[peito[0] - 3.4, peito[1]], [peito[0] + 3.2, peito[1]], [quadril[0] + 3.4, quadril[1] + 1.8], [quadril[0] - 3.4, quadril[1] + 1.8]], (x, y) => (peito[0] - x) * 0.2 + 0.1), 'БДЖ', { tinta: 'K' });
    t.parte(poligono([[peito[0] - 3.4, peito[1]], [peito[0] - 0.6, peito[1]], [quadril[0] - 1.6, quadril[1] + 1], [quadril[0] - 3.8, quadril[1] + 1]], 0.1), 'leν');
    t.parte(poligono([[peito[0] + 2.4, peito[1]], [peito[0] + 3.4, peito[1]], [quadril[0] + 3.8, quadril[1] + 1], [quadril[0] + 2.8, quadril[1] + 1]], -0.6), 'leν');
    t.parte(poligono([[peito[0] - 1.6, peito[1] + 3], [peito[0] + 2.6, peito[1] + 3], [quadril[0] + 3.2, quadril[1] + 3], [quadril[0] - 2, quadril[1] + 3]], (x) => (peito[0] - x) * 0.3 + 0.2), 'ικλ', { tinta: 'λ' });
    t.parte(capsula([quadril[0] - 0.4, quadril[1] - 0.8], [quadril[0] + 1.8, quadril[1] - 0.8], 0.6), 'λλλ');
  },
  cabeca({ t, p, cab }) {
    const [x, y] = [cab[0] - 1, cab[1]];
    const m = p.baixas ? ORELHA_BAIXA : ORELHA;
    const e = p.mexe ? 1 : 0; // a orelha de trás dá um pulinho
    t.carimbar(m, x + 0, y - 4 + e, { tinta: 'K' });
    t.carimbar(espelhar(m), x + 8, y - 4, { tinta: 'K' });
    t.carimbar({ pisca: PISCANDO, sorri: SORRINDO, pena: SEM_JEITO }[p.cara] ?? ROSTO, x, y, { tinta: 'K' });
  },
  /** Lenço verde com uma moeda furada. */
  gola({ t, peito }) {
    t.parte(capsula([peito[0] - 2.4, peito[1] + 1.5], [peito[0] + 2.8, peito[1] + 1.8], 1.2), 'Lle', { tinta: 'ν', cortes: [0.6, -0.3] });
    t.parte(elipse(peito[0] + 1, peito[1] + 3.6, 1.2, 1.2), 'Yyz', { tinta: 'λ' });
  },
};

const base = (f, muda) => ({
  coxas: [-0.12, 0.2], joelhos: [0.04, 0.1], inclina: 0.04, sobe: -0.45 + 0.45 * Math.sin(f), bracos: [0.5 + 0.05 * Math.sin(f), 0.95], cotovelos: [0.9, 0.75],
  bastao: 0, cauda: { alto: 0.75 + 0.18 * Math.sin(f), onda: 0.5, fase: f }, ...muda,
});

const BALCAO = 47; // daqui para baixo o balcão tapa tudo

/** nome → matriz: parada (6), pisca, mexe a orelha, sorri (4) e sem jeito (2). */
export function quadrosDeKuri() {
  const poses = {
    parada: ciclo(6, (f) => base(f)), pisca: [base(0, { cara: 'pisca' })], orelha: [base(0, { mexe: true })],
    sorri: ciclo(4, (f) => base(f, { cara: 'sorri', sobe: 0.8 * Math.abs(Math.sin(f)), bracos: [-0.9 + 0.2 * Math.sin(f), 1.9 + 0.2 * Math.sin(f)], cotovelos: [0.2, 0.5], cauda: { alto: 1 + 0.25 * Math.sin(f), onda: 0.6, fase: f * 2 } })),
    pena: ciclo(2, (f) => base(f, { cara: 'pena', baixas: true, queixo: 1, bracos: [0.9, 1.1], cotovelos: [1.2, 1.1], cauda: { alto: -0.5 + 0.08 * Math.sin(f), onda: 0.2, fase: f } })),
  };
  return Object.fromEntries(Object.entries(poses).flatMap(([nome, lista]) => lista.map((p, i) => [`kuri_${nome}_${i}`, posar(p, ROUPA).m.map((l, y) => (y < BALCAO ? l : l.map(() => '.')))])));
}
