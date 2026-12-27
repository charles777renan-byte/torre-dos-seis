// As skins de Asahi: outras roupas para as mesmas poses. "cores" troca letras da paleta só nesta skin.
// O cachecol vermelho fica em todas: é por ele que se reconhece um herói.
import { capsula, elipse, poligono, tronco, ponta, linhas } from './boneco.js';
import { corrente } from './heroi.js';
import { ROSTO, ROUPA, CRISTAL, dormir } from './asahi.js';
import { anel, asaDeCouro, capa, capuz, faseDe, saia, tira } from './costura.js';

/** O rosto dela, com a íris em letras próprias (1 e 2), para o cabelo mudar sem levar os olhos junto. */
const OLHOS = ROSTO.map((l) => l.replaceAll('wh', 'w1').replaceAll('shb', 's12'));
/** Cabelo preso para trás: sem as mechas que cobrem a nuca. */
const PRESO = linhas(`
....hhhhh.....
..hhHHHHhhh...
.hHHHHhhhhhh..
.hHHhhhhmmhhh.
hhHhhhhmmhhhhh
hhhhhhhmhhhhhh
.hhhhhmhsjhhhh
.jhhhjssssshsh
..jhjsEEssEEsj
..jjssw1ssw1s.
...jsss12ss12.
....jpsssssp..
.....sSSss....
......SSSs....
`);

/** Desperta: cabelo aceso, olhos dourados e a ponta do cajado em brasa viva. */
const ACESA = { ...ROUPA.acesa, 2: 'y' };

const rosto = (m, sobre = () => {}) => {
  const dormindo = dormir(m);
  return (e) => { e.t.carimbar(e.p.dorme ? dormindo : m, e.cab[0], e.cab[1], { tinta: 'K' }); sobre(e); };
};
const manga = ({ t }, o, j, m, longe, { braco, punho, r = 1.45, ombro = 0 }) => {
  t.parte(capsula(j, m, r - 0.05, r), longe ? punho[1] + punho[2] + punho[2] : punho, { tinta: 'K', cortes: [0.2, -0.5] });
  t.parte(capsula(o, j, r + 0.35 + ombro, r + 0.2), longe ? braco[1] + braco[2] + braco[2] : braco, { tinta: 'K', cortes: [0.3, -0.5] });
};
const bota = ({ t }, o, j, pe, giro, longe, { coxa, cano, sola, alto = 0.35, r = 1.6, dobra = null }) => {
  const canela = ROUPA.medidas.canela;
  t.parte(capsula(o, j, r + 0.35, r), longe ? coxa[1] + coxa[2] + coxa[2] : coxa, { tinta: longe ? null : 'K' });
  t.parte(capsula(j, pe, r - 0.1, r - 0.25), longe ? 'SSS' : 'sSS');
  t.parte(capsula(ponta(j, giro, canela * alto), pe, r + 0.05), longe ? cano[1] + cano[2] + cano[2] : cano);
  if (dobra) { const d = ponta(j, giro, canela * alto); t.parte(elipse(d[0], d[1], r + 0.8, 1.1), longe ? dobra[1] + dobra[2] + dobra[2] : dobra); }
  const g = giro * 0.55;
  t.parte(capsula([pe[0] - 0.4, pe[1] - 0.2], [pe[0] + 1.9 * Math.cos(g), pe[1] + 0.2 - 1.9 * Math.sin(g)], 1.4, 1.2), longe ? sola[1] + sola[2] + sola[2] : sola);
};
/** O cajado com outra ponta. "pintar(t, [x, y], e)" desenha em volta da ponta. */
const cajado = (madeira, pintar) => ({ t, p }, pe, topo, dir) => {
  t.parte(capsula(pe, topo, 0.85), madeira, { tinta: 'K' });
  pintar(t, [topo[0] + dir[0] * 2, topo[1] + dir[1] * 2], p, dir);
};
const cachecolDela = (n, extra = {}) => ({ t, p, peito }) => {
  const { r = 2, ponta: fim = null } = extra;
  const pontos = corrente([peito[0] - 1, peito[1] + 0.5], p.cachecol, n, 2.1);
  for (let i = n - 1; i >= 0; i--) t.parte(capsula(pontos[i], pontos[i + 1], r - i * 0.05, r - 0.05 - i * 0.05), fim && i >= n - 2 ? fim : 'qrR', { cortes: [0.45, -0.3] });
  const segundo = pontos.slice(0, n - 2).map(([x, y], i) => [x + i * 0.35, y + i * 0.95]);
  for (let i = n - 4; i >= 0; i--) t.parte(capsula(segundo[i], segundo[i + 1], r - 0.6), fim && i >= n - 5 ? fim : 'rRR');
};

export const SKINS_DE_ASAHI = {
  nevasca: {
    cores: { 1: '#2c4aa0', 2: '#3aa6e8', c: '#ffffff', d: '#d5e2f4', e: '#9db4d6', a: '#7fb8ee', A: '#b9dcff', B: '#4c80c0', x: '#8a5a44', X: '#5e3a30', C: '#b98468' },
    roupa: {
      solto: (e) => { cachecolDela(8)(e); },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'aBB', cano: 'CxX', sola: 'CxX', alto: 0.3, r: 1.7, dobra: 'cde' }),
      braco: (e, o, j, m, longe) => { manga(e, o, j, m, longe, { braco: 'AaB', punho: 'AaB', r: 1.7, ombro: 0.3 }); e.t.parte(elipse(m[0], m[1], 1.9, 1.7), longe ? 'dee' : 'cde'); },
      tronco: (e) => {
        const { t, peito, quadril } = e;
        saia(e, { l0: 4.2, l1: 5.4, alto: 4.2, rampa: 'AaB', barra: 'c' });
        t.parte(tronco(peito, [quadril[0], quadril[1] + 0.6], 3.5, 4.5), 'AaB', { tinta: 'K', cortes: [0.15, -0.45] });
        for (const k of [0.45, 0.75]) t.ponto(quadril[0] + (peito[0] - quadril[0]) * (1 - k) + 1.6, peito[1] + (quadril[1] - peito[1]) * k, 'c');
        t.parte(capsula([e.cab[0] + 2, e.cab[1] + 11], [e.cab[0] + 0.4 - (e.p.mecha ?? 0), e.cab[1] + 14.5], 1.7, 0.7), 'hjj');
      },
      cabeca: rosto(OLHOS, ({ t, cab: [x, y], p }) => {
        t.parte(capsula([x + 1.6, y + 6], [x + 1.4 - (p.mecha ?? 0) * 0.4, y + 11.4], 1.8, 1.3), 'AaB', { tinta: 'K' });
        t.parte(Object.assign((px, py) => (py > y + 4.6 ? null : elipse(x + 6.8, y + 3.6, 7.6, 6)(px, py)), { caixa: [x - 1, y - 3, x + 15, y + 5] }), 'AaB', { tinta: 'K', cortes: [0.3, -0.35] });
        for (const k of [3, 7, 11]) for (let i = 0; i < 2; i++) t.ponto(x + k + i, y + 0.5 + Math.abs(i - 0.5), 'c');
        t.parte(capsula([x + 0.6, y + 4.4], [x + 13, y + 3.9], 1.5), 'cde', { tinta: 'B' });
        t.parte(elipse(x + 5.6 - (p.mecha ?? 0) * 0.5, y - 3.6, 2.5, 2.4), 'cde', { tinta: 'K' });
      }),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.8, peito[1] + 1], [peito[0] + 3, peito[1] + 1.3], 1.9), 'qrR', { tinta: 'R' }); },
    },
  },

  bruxa: {
    cores: { 1: '#6a34b8', 2: '#c89aff', c: '#a98cff', d: '#6a4cc4', e: '#40297e', a: '#4a3a8a', A: '#6f5cc0', B: '#2a1f58', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0' },
    roupa: {
      acesa: { ...ACESA, 1: 'y', 2: 'Y', d: 'c' },
      solto: (e) => { cachecolDela(8)(e); capa(e, { alto: 6.6, rampa: 'AaB', barra: 'X' }); tira(e, [e.cab[0] + 1.8, e.cab[1] + 8.5], { n: 6, r0: 2.2, r1: 0.7, rampa: 'Hhj', tinta: 'K' }); },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'aBB', cano: 'aBB', sola: 'xBB', alto: 0.15 }),
      braco: (e, o, j, m, longe) => manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 1.6, ombro: 0.2 }),
      tronco: (e) => {
        const { t, peito, quadril } = e;
        saia(e, { l0: 3.4, l1: 6.6, alto: 6.2, rampa: 'cde', barra: 'x' });
        t.parte(tronco(peito, [quadril[0], quadril[1] + 0.4], 3, 3.3), 'cde', { tinta: 'K', cortes: [0.2, -0.4] });
        t.parte(capsula([quadril[0] - 3, quadril[1] - 0.2], [quadril[0] + 3, quadril[1] - 0.2], 0.9), 'CxX');
        for (const [dx, dy] of [[-3.6, 3], [0.6, 2.2], [3, 4]]) t.ponto(quadril[0] + dx - (e.p.aba ?? 0), quadril[1] + dy, 'C');
        t.parte(tronco([peito[0], peito[1] - 0.2], [peito[0] - 0.3, peito[1] + 2.6], 2.8, 4.6), 'AaB', { tinta: 'K', cortes: [0.15, -0.5] });
      },
      arma: cajado('nnN', (t, [x, y], p, dir) => {
        const a = p.bastao;
        const c = [x + dir[0] * 1.6, y + dir[1] * 1.6];
        const lua = elipse(c[0], c[1], 4.3, 4.3);
        const vao = elipse(c[0] + Math.cos(a) * 2.2, c[1] + Math.sin(a) * 2.2, 3.4, 3.4);
        t.parte(Object.assign((px, py) => (vao(px, py) !== null ? null : lua(px, py)), { caixa: lua.caixa }), 'CxX', { tinta: 'K' });
        t.parte(elipse(c[0] + Math.cos(a) * 1.8, c[1] + Math.sin(a) * 1.8, 1.7, 1.7), 'GFf');
      }),
      cabeca: rosto(OLHOS, ({ t, cab: [x, y], p }) => {
        const v = Math.max(-0.5, p.mecha ?? 0) * 0.8;
        // Copa torta: três gomos que caem para trás
        t.parte(capsula([x + 1.6 - v, y - 7.2], [x - 2.4 - v * 1.6, y - 5.4 + v * 0.3], 1.5, 0.7), 'cde', { tinta: 'K' });
        t.parte(capsula([x + 5, y - 2.6], [x + 1.8 - v, y - 7.2], 3.2, 1.7), 'cde', { tinta: 'K' });
        t.parte(tronco([x + 5.6, y - 3.4], [x + 6.8, y + 3], 3.4, 6), 'cde', { tinta: 'K', cortes: [0.25, -0.2] });
        t.parte(tronco([x + 6.4, y + 0.6], [x + 6.8, y + 3], 5, 6), 'CxX');
        t.parte(elipse(x + 6.8, y + 3.6, 11, 2.2, -0.06), 'cdd', { tinta: 'K' });
        t.parte(elipse(x + 7, y + 4.6, 9.4, 1.1, -0.06), 'eee');
        t.parte(capsula([x + 9, y + 1.4], [x + 10, y + 1.4], 1.2), 'CCx', { tinta: 'X' });
      }),
    },
  },

  cavaleira: {
    cores: { 1: '#2c6ab0', 2: '#6ad0ff', c: '#f6f9ff', d: '#b4c2dc', e: '#6c7a9c', a: '#8e9cbc', A: '#dfe7f6', B: '#4a5474', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', o: '#33406e' },
    roupa: {
      solto: (e) => {
        cachecolDela(10, { r: 2.4 })(e);
        // Rabo de cavalo alto
        tira(e, [e.cab[0] + 1.4, e.cab[1] + 2.4], { n: 7, r0: 2.3, r1: 0.6, rampa: 'Hhj', sobe: -1.05, onda: 0.4, tinta: 'K' });
      },
      perna: (e, o, j, pe, giro, longe) => {
        bota(e, o, j, pe, giro, longe, { coxa: 'ooo', cano: 'cde', sola: 'cde', alto: 0.05, r: 1.65 });
        e.t.parte(elipse(j[0] + 0.3, j[1], 1.7, 1.5), longe ? 'XXX' : 'CxX');
      },
      braco: (e, o, j, m, longe) => {
        manga(e, o, j, m, longe, { braco: 'ooo', punho: 'cde' });
        e.t.parte(elipse(o[0] - 0.3, o[1] + 0.4, 3, 2.5), longe ? 'dee' : 'cde', { tinta: 'K' });
        if (!longe) e.t.parte(capsula([o[0] - 2.4, o[1] + 2.3], [o[0] + 1.8, o[1] + 2.3], 0.5), 'xxX');
      },
      tronco: (e) => {
        const { t, peito, quadril, p } = e;
        saia(e, { l0: 3.6, l1: 5.6, alto: 4.6, rampa: 'qrR', barra: 'R' });
        // Placas por cima da saia
        const s = (p.aba ?? 0) * 0.9;
        for (const [dx, c] of [[-3.4, 'dee'], [0.2, 'cde'], [3.2, 'cde']]) t.parte(poligono([[quadril[0] + dx - 1.7, quadril[1]], [quadril[0] + dx + 1.7, quadril[1]], [quadril[0] + dx * 1.2 + 1.3 - s, quadril[1] + 3.4], [quadril[0] + dx * 1.2 - 0.4 - s, quadril[1] + 4.2], [quadril[0] + dx * 1.2 - 1.7 - s, quadril[1] + 3]], (x) => (quadril[0] + dx - x) * 0.4), c, { tinta: 'K' });
        t.parte(tronco(peito, [quadril[0], quadril[1] + 0.4], 3.6, 3.3), 'cde', { tinta: 'K', cortes: [0.15, -0.35] });
        t.parte(capsula([quadril[0] - 3, quadril[1]], [quadril[0] + 3, quadril[1]], 0.8), 'CxX');
        t.parte(elipse(peito[0] + 1.6, peito[1] + 3.6, 1.1, 1.3), 'FfX');
      },
      arma: cajado('dde', (t, [x, y], p, dir) => {
        const lado = [-dir[1], dir[0]];
        const v = (a, b) => [x + dir[0] * a + lado[0] * b, y + dir[1] * a + lado[1] * b];
        t.parte(poligono([v(-2.4, -1), v(-1, -4.6), v(1.4, -4), v(0.6, -1.4)]), 'CxX', { tinta: 'K' });
        t.parte(poligono([v(-2.4, 1), v(-1, 4.6), v(1.4, 4), v(0.6, 1.4)]), 'xxX', { tinta: 'K' });
        t.parte(poligono([v(-1.6, -1.9), v(4, -2.2), v(8.6, 0), v(4, 2.2), v(-1.6, 1.9)], (px, py) => ((px - x) * lado[0] + (py - y) * lado[1]) * -0.6), 'GFf', { tinta: 'K' });
      }),
      cabeca: rosto(PRESO, ({ t, cab: [x, y] }) => {
        t.parte(elipse(x + 1.4, y + 2.6, 1.5, 1.7), 'CxX', { tinta: 'K' });
        for (let i = 5; i < 14; i++) t.ponto(x + i, y + 5 - (i === 10 || i === 11 ? 1 : 0), i % 3 ? 'x' : 'C');
        t.ponto(x + 10, y + 5, 'q'); t.ponto(x + 11, y + 5, 'r');
      }),
    },
  },

  dragoa: {
    cores: { h: '#dcd6ea', H: '#ffffff', j: '#9a8fb8', m: '#ff6a5a', 1: '#c8501c', 2: '#ffd35c', c: '#ff7a5a', d: '#c8283a', e: '#74142e', a: '#4a3450', A: '#7a5a80', B: '#271a34', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', v: '#d8b890', V: '#8a5a50' },
    roupa: {
      acesa: { ...ACESA, h: 'Y', H: 'w', j: 'F', 1: 'f', 2: 'w', c: 'F', d: 'c', e: 'd' },
      solto: (e) => {
        const { t, p, peito, quadril } = e;
        const bate = 0.5 * Math.sin(faseDe(e)) + (p.aba ?? 0) * 0.25;
        asaDeCouro(t, [peito[0] + 2.4, peito[1] + 0.6], 0.8, bate + 0.5, 'eee', 'ddd');
        tira(e, [quadril[0] - 1.6, quadril[1] + 0.8], { n: 10, passo: 1.9, r0: 2.7, r1: 0.6, rampa: 'cde', sobe: -0.62, segue: 0.22, onda: 0.5, tinta: 'K' }).forEach(([x, y], i) => { if (i > 1 && i < 10 && i % 2) t.parte(poligono([[x - 1, y - 1.6 + i * 0.12], [x + 1.2, y - 1.6 + i * 0.12], [x - 0.6, y - 4 + i * 0.2]]), 'CxX'); });
        asaDeCouro(t, [peito[0] - 1.4, peito[1] + 1.6], 1, bate, 'dde', 'ccd');
        cachecolDela(9, { r: 2.2 })(e);
        tira(e, [e.cab[0] + 2, e.cab[1] + 9], { n: 6, r0: 2.3, r1: 0.6, rampa: 'Hhj', atraso: 0.6, tinta: 'K' });
      },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'aBB', cano: 'cde', sola: 'xeB', alto: 0.05 }),
      braco: (e, o, j, m, longe) => { manga(e, o, j, m, longe, { braco: 'AaB', punho: 'cde', ombro: 0.1 }); if (!longe) for (const k of [0.4, 0.8]) e.t.ponto(j[0] + (m[0] - j[0]) * k, j[1] + (m[1] - j[1]) * k, 'x'); },
      tronco: (e) => {
        const { t, peito, quadril } = e;
        saia(e, { l0: 3.3, l1: 6, alto: 5.6, rampa: 'AaB', barra: 'd' });
        t.parte(tronco(peito, [quadril[0], quadril[1] + 0.4], 3.2, 3.2), 'AaB', { tinta: 'K', cortes: [0.2, -0.4] });
        t.parte(tronco([peito[0] + 1.2, peito[1] + 1.4], [quadril[0] + 1, quadril[1] - 0.4], 1.5, 1.3), 'cde', { cortes: [0.1, -0.3] });
        t.parte(capsula([quadril[0] - 3, quadril[1] + 0.2], [quadril[0] + 3, quadril[1] + 0.2], 0.8), 'CxX');
      },
      arma: cajado('AaB', (t, [x, y], p, dir) => {
        const lado = [-dir[1], dir[0]];
        const v = (a, b) => [x + dir[0] * a + lado[0] * b, y + dir[1] * a + lado[1] * b];
        t.parte(elipse(x + dir[0] * 1.6, y + dir[1] * 1.6, 2.7, 2.7), 'GFf', { tinta: 'K' });
        for (const b of [-1, 1]) { t.parte(capsula(v(-2, b * 1), v(0.6, b * 3.6), 0.9), 'vvV', { tinta: 'K' }); t.parte(capsula(v(0.6, b * 3.6), v(4.6, b * 2), 0.9, 0.4), 'vvV'); }
      }),
      cabeca: rosto(OLHOS, ({ t, cab: [x, y] }) => {
        for (const [ox, oy, k, c] of [[9.6, 1.6, 0.8, 'BaB'], [3.6, 2, 1, 'AaB']]) {
          const a = [x + ox, y + oy]; const b = [a[0] - 2.6 * k, a[1] - 3.4 * k]; const f = [b[0] - 3.8 * k, b[1] - 1.6 * k];
          t.parte(capsula(a, b, 1.8 * k, 1.4 * k), c, { tinta: 'K' });
          t.parte(capsula(b, f, 1.4 * k, 0.5), c, { tinta: null });
          t.parte(elipse(f[0], f[1], 0.8, 0.8), 'xxx');
        }
        t.ponto(x + 6, y + 11, 'd'); t.ponto(x + 7, y + 12, 'd');
      }),
    },
  },

  sol: {
    cores: { h: '#ffc84a', H: '#fff0a0', j: '#c8822c', m: '#ffffff', 1: '#a8501c', 2: '#ffb03c', c: '#ffffff', d: '#f0e6d0', e: '#c0ab88', a: '#fff6dc', A: '#ffffff', B: '#d8c49c', x: '#ffd35c', X: '#d0892c', C: '#fff6c8' },
    roupa: {
      acesa: { ...ACESA, h: 'H', H: 'w', j: 'F', 1: 'f', 2: 'w', x: 'G', X: 'F' },
      solto: (e) => {
        const { t, cab } = e;
        anel(t, [cab[0] + 5.6, cab[1] + 5.4], 11, 1.7, 'CxX', 12, faseDe(e) / 12);
        cachecolDela(8)(e);
        capa(e, { alto: 9, larga: 6.6, rampa: 'cde', barra: 'x' });
        tira(e, [cab[0] + 2, cab[1] + 8.5], { n: 9, r0: 2.6, r1: 0.7, rampa: 'Hhj', tinta: 'K' });
      },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'deB', cano: 'cde', sola: 'CxX', alto: 0.1, dobra: 'CxX', r: 1.5 }),
      braco: (e, o, j, m, longe) => {
        manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 1.7 });
        e.t.parte(elipse(m[0] - (m[0] - j[0]) * 0.25, m[1] - (m[1] - j[1]) * 0.25, 2, 1.6), longe ? 'XXX' : 'CxX');
      },
      tronco: (e) => {
        const { t, peito, quadril } = e;
        saia(e, { l0: 3.4, l1: 6, alto: 8, rampa: 'cde', barra: 'x' });
        t.parte(tronco(peito, [quadril[0], quadril[1] + 0.4], 3.1, 3.4), 'cde', { tinta: 'K', cortes: [0.1, -0.4] });
        const s = (e.p.aba ?? 0) * 0.6;
        t.parte(poligono([[quadril[0] - 0.6, quadril[1]], [quadril[0] + 2.2, quadril[1]], [quadril[0] + 2.4 - s, quadril[1] + 6.4], [quadril[0] + 0.4 - s, quadril[1] + 6.8]]), 'xxX');
        t.parte(capsula([quadril[0] - 3, quadril[1]], [quadril[0] + 3, quadril[1]], 0.9), 'CxX');
        t.parte(tronco([peito[0], peito[1] - 0.2], [peito[0] - 0.3, peito[1] + 2.8], 2.8, 4.8), 'CxX', { tinta: 'K', cortes: [0.1, -0.5] });
      },
      arma: cajado('CxX', (t, [x, y], p, dir) => {
        const c = [x + dir[0] * 2, y + dir[1] * 2];
        anel(t, c, 3.6, 3.6, 'CxX', 8, (p.cachecol.fase ?? 0) / 8);
        t.parte(elipse(c[0], c[1], 2.4, 2.4), 'wGF');
      }),
      cabeca: rosto(OLHOS, ({ t, cab: [x, y] }) => {
        for (let i = 4; i < 14; i++) t.ponto(x + i, y + 5 - (i > 8 && i < 13 ? 1 : 0), i % 2 ? 'x' : 'C');
        t.parte(elipse(x + 11, y + 3.4, 1.4, 1.7), 'wGF', { tinta: 'X' });
      }),
    },
  },

  chama: {
    cores: { h: '#ff7a2c', H: '#ffc23c', j: '#c8322c', m: '#fff6c8', 1: '#a82c14', 2: '#ffd35c', c: '#5a4654', d: '#37293a', e: '#1f1626', a: '#ff9a3c', A: '#ffe08c', B: '#c8322c' },
    roupa: {
      faisca: 'F',
      // Desperta, a chama fica azul: é a mais quente
      acesa: { ...ACESA, h: 'I', H: 'i', j: 'J', m: 'w', 1: 'J', 2: 'w', a: 'I', A: 'i', B: 'J', f: 'I', F: 'i', G: 'w', g: 'J' },
      solto: (e) => {
        cachecolDela(8)(e);
        const { t, p, peito, quadril: q } = e;
        // A capa queimou até a metade: o que falta ainda está pegando fogo
        const solta = (p.aba ?? 0) * 1.9 + 1.2;
        const f = faseDe(e);
        for (let i = 0; i < 6; i++) {
          const x = q[0] + 2 - i * 1.9 - solta * (0.4 + i * 0.22);
          const y = q[1] + 2.6 - i * 0.35 - solta * i * 0.1;
          const c = 3.4 + 1.8 * Math.sin(f * 2 + i * 2.1);
          t.parte(poligono([[x - 1.6, y - 1.6], [x + 1.6, y - 1.6], [x - 1 - solta * 0.4, y + c]]), i % 2 ? 'aaa' : 'AAA', { tinta: 'B' });
        }
        capa(e, { alto: 3.4, rampa: 'cde', barra: 'B' });
      },
      perna: (e, o, j, pe, giro, longe) => { bota(e, o, j, pe, giro, longe, { coxa: 'dee', cano: 'cde', sola: 'aBB', alto: 0.1 }); if (!longe) e.t.ponto((j[0] + pe[0]) / 2, (j[1] + pe[1]) / 2, 'a'); },
      braco: (e, o, j, m, longe) => manga(e, o, j, m, longe, { braco: 'cde', punho: 'AaB' }),
      tronco: (e) => {
        const { t, peito, quadril: q } = e;
        saia(e, { l0: 3.4, l1: 5.8, alto: 5.4, rampa: 'cde', barra: 'a' });
        t.parte(tronco(peito, [q[0], q[1] + 0.4], 3.1, 3.4), 'cde', { tinta: 'K', cortes: [0.2, -0.4] });
        // Rachaduras de brasa
        for (const [dx, dy, c] of [[-1, 2.6, 'a'], [0, 3.6, 'A'], [-0.4, 4.6, 'a'], [1, 5.4, 'a'], [2, 1.8, 'a']]) t.ponto(peito[0] + dx, peito[1] + dy, c);
        for (const [dx, dy, c] of [[-2.4, 2, 'a'], [-1.4, 3, 'A'], [2, 1.8, 'a'], [1.4, 3.2, 'a']]) t.ponto(q[0] + dx - (e.p.aba ?? 0) * 0.5, q[1] + dy, c);
      },
      cabeca: (() => {
        const pele = OLHOS;
        const dormindo = dormir(pele);
        return (e) => {
          const { t, p, cab: [x, y] } = e;
          const f = faseDe(e);
          const v = Math.max(-0.6, p.mecha ?? 0);
          // Uma labareda só: três línguas que se curvam, sobem paradas e deitam quando ela corre
          const lingua = ([ox, oy, c, r, i], escala, letras, tinta) => {
            let a = 1.62 + i * 0.16 + v * 0.4;
            let q = [x + ox, y + oy];
            const l = (c + 1.6 * Math.sin(f * 2 + i * 2.2)) * escala;
            for (let k = 0; k < 4; k++) {
              const seg = [q[0] + Math.cos(a) * l * 0.25, q[1] - Math.sin(a) * l * 0.25];
              t.parte(capsula(q, seg, r * escala * (1 - k * 0.24), r * escala * (0.76 - k * 0.24)), letras, { tinta });
              q = seg;
              a += (k === 1 ? -0.5 : 0.28) + 0.22 * Math.sin(f * 2 + i + k);
            }
          };
          const linguas = [[2, 7, 11, 3.4, 2], [9.6, 4, 9, 3, -1], [5.6, 4.4, 15, 5, 0.4]];
          for (const l of linguas) lingua(l, 1, 'jjj', 'K');
          for (const l of linguas) lingua(l, 0.8, 'hhh', null);
          t.carimbar(p.dorme ? dormindo : pele, x, y);
          for (const l of linguas) lingua(l, 0.5, 'HHH', null);
          lingua(linguas[2], 0.28, 'mmm', null);
        };
      })(),
      luzes: (e) => { const f = faseDe(e); for (const [i, c] of [[0, 'F'], [1, 'f'], [2, 'G'], [3, 'F']]) { const k = ((f / 6.283 + i * 0.27) % 1 + 1) % 1; e.t.ponto(e.cab[0] + 1 - i * 3.4 + Math.sin(k * 6 + i) * 2 + i * 3, e.cab[1] + 2 - k * 16, c); } },
    },
  },

  sombra: {
    cores: { 1: '#a81434', 2: '#ff6464', c: '#4a5678', d: '#2c3452', e: '#181c34', a: '#6a7698', A: '#97a4c4', B: '#3a4262', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0' },
    roupa: {
      acesa: { ...ACESA, 1: 'y', 2: 'w' },
      solto: (e) => {
        capa(e, { alto: 7, rampa: 'cde' });
        cachecolDela(12, { r: 2.5, ponta: 'CxX' })(e);
      },
      perna: (e, o, j, pe, giro, longe) => { bota(e, o, j, pe, giro, longe, { coxa: 'cde', cano: 'cde', sola: 'cde', alto: 0 }); if (!longe) for (const k of [0.35, 0.65]) e.t.parte(capsula([j[0] + (pe[0] - j[0]) * k - 1.2, j[1] + (pe[1] - j[1]) * k], [j[0] + (pe[0] - j[0]) * k + 1.2, j[1] + (pe[1] - j[1]) * k], 0.5), 'AaB'); },
      braco: (e, o, j, m, longe) => { manga(e, o, j, m, longe, { braco: 'cde', punho: 'AaB' }); },
      tronco: (e) => {
        const { t, peito, quadril: q } = e;
        saia(e, { l0: 3.4, l1: 4.4, alto: 3.6, rampa: 'cde' });
        t.parte(tronco(peito, [q[0], q[1] + 0.4], 3.1, 3.3), 'cde', { tinta: 'K', cortes: [0.25, -0.35] });
        t.parte(capsula([q[0] - 3, q[1] - 0.2], [q[0] + 3, q[1] - 0.2], 1), 'qrR');
        t.parte(capsula([peito[0] + 2.6, peito[1] + 1.6], [q[0] - 2.4, q[1] - 1.6], 0.6), 'AaB');
        t.parte(elipse(q[0] + 1.4, q[1] - 0.2, 1.2, 1.2), 'CxX');
      },
      cabeca: rosto(OLHOS, ({ t, cab }) => { capuz(t, cab, 'cde', null, 1.6); }),
      gola: ({ t, peito, cab: [x, y] }) => {
        t.parte(capsula([x + 4.4, y + 12.4], [x + 11.4, y + 12.6], 1.9), 'qrR', { tinta: 'K' });
        t.parte(capsula([peito[0] - 2.8, peito[1] + 1.2], [peito[0] + 3, peito[1] + 1.4], 1.8), 'qrR', { tinta: 'R' });
      },
    },
  },
};

// O que a skin não muda, ela herda da roupa de sempre.
for (const s of Object.values(SKINS_DE_ASAHI)) s.roupa = { ...ROUPA, acesa: ACESA, ...s.roupa };
