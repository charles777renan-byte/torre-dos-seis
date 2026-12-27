// Suzu, montada como boneco articulado: cada pose é uma lista de ângulos.
import { Tela, capsula, elipse, tronco, ponta, linhas, trocarCores, TAU } from './boneco.js';

const ROSTO = linhas(`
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
const SINO = linhas(`
..yy..
.Yyyz.
.Yyyz.
YyyXzz
Yyyyzz
zzzzzz
..CC..
`);
const COXA = 5; const CANELA = 5; const TRONCO = 7.5; const BRACO = 4; const PERNA = 1.6; const MANGA = 1.45; const BASTAO = 21;
const LARGURA = 76; const ALTURA = 76; const CHAO = 51; const MEIO = 37;

/** Olhos fechados: some o olho e fica só o cílio, na linha de baixo. */
const DORMINDO = (() => {
  const i = ROSTO.findIndex((l) => l.includes('EE'));
  const olho = [...ROSTO[i]].map((c) => c === 'E');
  return ROSTO.map((l, y) => (y < i || y > i + 2 ? l : [...l].map((c, x) => (olho[x] ? (y === i + 2 ? 'E' : 's') : c)).join('')));
})();

const girado = (m, n) => {
  let g = m;
  for (let i = 0; i < n; i++) g = [...g[0]].map((_, x) => g.map((l) => l[x]).reverse().join(''));
  return g;
};

/**
 * coxas, joelhos, bracos, cotovelos: [perto, longe], em radianos. bastao: 0 aponta para cima, + gira para a frente.
 * mao: 0 segura o bastão com o braço de perto; 1, com o de longe.
 */
function posar(p) {
  const t = new Tela(LARGURA, ALTURA);
  const alcance = (i) => Math.cos(p.coxas[i]) * COXA + Math.cos(p.coxas[i] - p.joelhos[i]) * CANELA;
  const quadril = [MEIO + (p.x ?? 0), CHAO - 1.4 - (p.altura ?? Math.max(alcance(0), alcance(1))) - (p.sobe ?? 0)];
  const peito = [quadril[0] + Math.sin(p.inclina) * TRONCO, quadril[1] - Math.cos(p.inclina) * TRONCO];

  // Cachecol: corrente de pontos que ondula para trás
  const c = p.cachecol;
  const pontos = [[peito[0] - 1, peito[1] + 0.5]];
  for (let i = 1; i <= 9; i++) {
    const a = c.alto + Math.sin(c.fase - i * 0.75) * c.onda * (0.3 + i / 9);
    const q = pontos[i - 1];
    pontos.push([q[0] - Math.cos(a) * 2.1, q[1] - Math.sin(a) * 2.1]);
  }
  for (let i = 8; i >= 0; i--) t.parte(capsula(pontos[i], pontos[i + 1], 2 - i * 0.05, 1.95 - i * 0.05), 'qrR', { cortes: [0.45, -0.3] });
  const segundo = pontos.slice(0, 7).map(([x, y], i) => [x + i * 0.35, y + i * 0.95]);
  for (let i = 5; i >= 0; i--) t.parte(capsula(segundo[i], segundo[i + 1], 1.4), 'rRR');

  const perna = (i, longe) => {
    const o = [quadril[0] + (longe ? 1.2 : -0.9), quadril[1]];
    const j = ponta(o, p.coxas[i], COXA);
    const pe = ponta(j, p.coxas[i] - p.joelhos[i], CANELA);
    t.parte(capsula(o, j, PERNA + 0.35, PERNA), longe ? 'ojj' : 'hoj', { tinta: longe ? null : 'K' });
    t.parte(capsula(j, pe, PERNA - 0.1, PERNA - 0.25), longe ? 'SSS' : 'sSS');
    const giro = (p.coxas[i] - p.joelhos[i]) * 0.55;
    t.parte(capsula([pe[0] - 0.4, pe[1] - 0.2], [pe[0] + 1.9 * Math.cos(giro), pe[1] + 0.2 - 1.9 * Math.sin(giro)], 1.35, 1.15), longe ? 'kKK' : 'nkk');
  };
  const braco = (i, longe) => {
    const o = [peito[0] + (longe ? 1.8 : -1.7), peito[1] + 1.4];
    const j = ponta(o, p.bracos[i], BRACO);
    const m = ponta(j, p.bracos[i] + p.cotovelos[i], BRACO);
    return { m, pintar: () => {
      t.parte(capsula(j, m, MANGA - 0.2, MANGA - 0.35), longe ? 'SSS' : 'ssS', { tinta: longe ? null : 'o' });
      t.parte(capsula(o, j, MANGA, MANGA + 0.55), longe ? 'TTo' : 'tTo', { tinta: 'o', cortes: longe ? [0.5, -0.4] : [-0.15, -0.75] });
      t.parte(elipse(m[0], m[1], 1.3, 1.3), 'ssS');
    } };
  };
  const longe = braco(1, true);
  const perto = braco(0, false);
  const mao = p.mao === 0 ? perto : longe;
  const dir = [Math.sin(p.bastao), -Math.cos(p.bastao)];
  const pega = p.pega ?? 0.55;
  const topo = [mao.m[0] + dir[0] * BASTAO * pega, mao.m[1] + dir[1] * BASTAO * pega];
  const pintarBastao = () => {
    const pe = [mao.m[0] - dir[0] * BASTAO * (1 - pega), mao.m[1] - dir[1] * BASTAO * (1 - pega)];
    t.parte(capsula(pe, topo, 0.85), 'nnN', { tinta: 'K' });
    // O sino gira só de 90 em 90 graus, para o pixel continuar limpo
    const m = girado(SINO, (((Math.floor(Math.round(p.bastao / (Math.PI / 4)) / 2)) % 4) + 4) % 4);
    t.carimbar(m, topo[0] - m[0].length / 2 + dir[0] * 2, topo[1] - m.length / 2 + dir[1] * 2, { tinta: 'K' });
  };

  longe.pintar();
  if (p.mao !== 0) {
    pintarBastao();
    t.parte(elipse(longe.m[0], longe.m[1], 1.2, 1.2), 'sSS');
  }
  perna(1, true);
  perna(0, false);
  t.parte(tronco(peito, [quadril[0], quadril[1] - 0.5], 3.1, 3), 'ttT', { tinta: 'K', cortes: [0.2, -0.35] });
  t.parte(tronco([quadril[0], quadril[1] - 1.2], [quadril[0] - (p.aba ?? 0), quadril[1] + 2.6], 3.2, 4.6), 'tTo', { tinta: 'K', cortes: [0, -0.75] });
  t.parte(tronco([quadril[0] + 0.1, quadril[1] - 2.4], [quadril[0], quadril[1] - 0.4], 3.3, 3.5), 'Yyz');

  const cab = [Math.round(peito[0] - 6.4 + Math.sin(p.inclina) * 2 + (p.cabeca ?? 0)), Math.round(peito[1] - ROSTO.length + 0.2 + (p.queixo ?? 0))];
  // Mechas da nuca: seguem o corpo com atraso
  const mecha = p.mecha ?? 0;
  for (const [dy, r, k] of [[-4, 1.7, 1], [-1.6, 1.4, 1.3]]) {
    const y = cab[1] + ROSTO.length + dy;
    t.parte(capsula([cab[0] + 2, y], [cab[0] + 0.2 - mecha * k, y + 2 - mecha * 0.8], r, 0.6), 'hjj');
  }
  t.carimbar(p.dorme ? DORMINDO : ROSTO, cab[0], cab[1], { tinta: 'K' });
  t.parte(capsula([peito[0] - 2.2, peito[1] + 0.9], [peito[0] + 2.6, peito[1] + 1.2], 1.45), 'qrR', { tinta: 'R' });
  if (p.mao === 0) pintarBastao();
  perto.pintar();
  t.contornar();
  const brilho = [topo[0] + dir[0] * 3, topo[1] + dir[1] * 3];
  if (p.brilho) for (const [dx, dy] of p.brilho === 2 ? [[-6, 0], [6, 0], [0, -6], [0, 6]] : [[-5, -4], [5, -4], [0, -7]]) t.ponto(brilho[0] + dx, brilho[1] + dy, 'G');
  return { m: t.m, brilho };
}

/** Caída no chão: a pose em pé, de olhos fechados, deitada de costas. */
function deitada(luz) {
  const { m } = posar({ coxas: [0.05, 0.25], joelhos: [0.1, 0.35], inclina: 0, bracos: [0.5, 0.9], cotovelos: [0.4, 0.5], bastao: 0.35, pega: 0.4, dorme: true, cachecol: { alto: -1.2, onda: 0.3, fase: 1 } });
  const n = Array.from({ length: ALTURA }, () => Array(LARGURA).fill('.'));
  // Gira 90 graus em volta do quadril e encosta no chão
  for (let y = 0; y < ALTURA; y++) for (let x = 0; x < LARGURA; x++) if (m[y][x] !== '.') { const nx = MEIO + (y - 34); const ny = CHAO - 4 - (x - MEIO); if (n[ny]?.[nx] !== undefined) n[ny][nx] = m[y][x]; }
  if (luz) for (const [x, y] of [[MEIO - 8, CHAO - 16], [MEIO - 4, CHAO - 21], [MEIO - 12, CHAO - 23]]) { n[y][x] = 'w'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) n[y + j][x + i] = 'G'; }
  return n;
}

const ciclo = (n, fn) => Array.from({ length: n }, (_, k) => fn((k / n) * TAU, k));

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
const sino = [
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

/** Todos os quadros de Suzu: nome → matriz. "suzu_corte_0" e "_1" são o fim dos golpes que sobem e que descem. */
export function quadrosDeSuzu() {
  const q = {};
  const por = (nome, poses) => poses.forEach((p, i) => { q[`suzu_${nome}_${i}`] = posar(p); });
  por('parada', ciclo(6, (f) => parada(f)));
  por('pisca', [parada((5 / 6) * TAU, true)]);
  por('corre', ciclo(8, corrida));
  por('desliza', [0, 1].map(deslize));
  por('desce', [[-1.7, 2.45, 0.5, -0.18, 0], [0.9, 1.5, 0.3, 0.3, 1]].map(golpe));
  por('sobe', [[2.5, 0.75, 0.2, 0.42, 0.6], [1.9, 1.1, 0.25, 0.3, 0.9]].map(golpe));
  por('corte', [[0.75, 1.75, 0.3, 0.06, 1], [1.72, 1.15, 0.25, 0.34, 1]].map(golpe));
  por('carga', ciclo(4, carga));
  por('sino', sino);
  por('dano', [0, 1].map(dano));
  por('queda', [dano(1), joelhos(0), joelhos(1)]);
  q.suzu_queda_3 = { m: deitada(false) };
  q.suzu_queda_4 = { m: deitada(true) };
  const d = {};
  // Desperta: cabelo aceso, olhos dourados e o sino refeito, com luz em volta.
  const ACESO = { h: 'H', H: 'I', j: 'h', m: 'w', b: 'y', X: 'Y', y: 'Y', z: 'y' };
  for (const [nome, { m, brilho }] of Object.entries(q)) {
    d[nome] = m;
    const a = trocarCores(m, ACESO);
    if (brilho) for (const [dx, dy] of [[-6, -2], [6, -3], [1, -7]]) { const x = Math.floor(brilho[0] + dx); const y = Math.floor(brilho[1] + dy); if (a[y]?.[x] === '.') a[y][x] = 'G'; }
    d[`${nome}_d`] = a;
  }
  return d;
}
