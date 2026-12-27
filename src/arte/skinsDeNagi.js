// As skins de Nagi: outras roupas para as mesmas poses. "cores" troca letras da paleta só nesta skin.
// As fitas vermelhas da cintura ficam em todas: é por elas que se reconhece um herói.
import { capsula, elipse, poligono, tronco, ponta, TAU } from './boneco.js';
import { corrente } from './heroi.js';
import { ROSTO, ROUPA, DORMINDO, DOENDO } from './nagi.js';
import { anel, asa, capa, faseDe, saia, tira } from './costura.js';

const PERNA = 1.55; const MANGA = 1.3;
// A íris tem letras próprias (# e, desperta, @), para nenhuma roupa mudar a cor dos olhos.
const [COMUM, DORME, DOI] = [ROSTO, DORMINDO, DOENDO].map((m) => m.map((l) => l.replaceAll('e', '#')));
const IRIS = { '#': '#2c9a5c', '@': '#4ae0e8' };
/** Desperta: cabelo e olhos acesos. O resto é de cada skin. */
const ACESA = { Я: 'Ю', Ю: 'П', П: 'Y', '#': '@' };

/** Cabeça com outro cabelo ou chapéu. "sobre" recebe o quanto o chapéu saltou com um golpe. */
const rosto = (sobre, rabinho = true) => (e) => {
  const { t, p, cab } = e;
  t.carimbar(p.doi ? DOI : p.dorme ? DORME : COMUM, cab[0], cab[1], { tinta: 'K' });
  const [dx, dy] = p.bone ?? [0, 0];
  sobre(e, [cab[0] + dx, cab[1] + dy]);
  if (!rabinho) return;
  const v = p.mecha ?? 0;
  const n = [cab[0] + 0.8, cab[1] + 9.4];
  const meio = [n[0] - 1.2 - Math.max(0, v) * 0.6, n[1] + 1.1 - v * 0.7];
  t.parte(capsula(meio, [meio[0] - 0.8 - Math.max(0, v) * 0.7, meio[1] + 2.3 - v * 0.9], 1.6, 1.1), 'ПЮЯ', { cortes: [0.55, -0.2] });
  t.parte(capsula(n, meio, 0.9), 'ЯЯЯ');
};
const manga = ({ t }, o, j, m, longe, { braco, punho, r = MANGA, ombro = 0 }) => {
  t.parte(capsula(j, m, r, r - 0.1), longe ? punho[1] + punho[2] + punho[2] : punho, { tinta: 'K', cortes: [0.3, -0.4] });
  t.parte(capsula(o, j, r + 0.35 + ombro, r + 0.15), longe ? braco[1] + braco[2] + braco[2] : braco, { tinta: 'K', cortes: [0.5, -0.3] });
};
const bota = ({ t }, o, j, pe, giro, longe, { coxa, cano, sola, alto = 0.3, r = PERNA, dobra = null }) => {
  t.parte(capsula(o, j, r + 0.4, r), longe ? coxa[1] + coxa[2] + coxa[2] : coxa, { tinta: longe ? null : 'K' });
  t.parte(capsula(j, pe, r, r - 0.3), longe ? coxa[1] + coxa[2] + coxa[2] : coxa);
  const d = ponta(j, giro, ROUPA.medidas.canela * alto);
  t.parte(capsula(d, pe, r + 0.1, r), longe ? cano[1] + cano[2] + cano[2] : cano);
  if (dobra) t.parte(elipse(d[0], d[1], r + 0.7, 1), longe ? dobra[1] + dobra[2] + dobra[2] : dobra);
  const g = giro * 0.55;
  t.parte(capsula([pe[0] - 0.5, pe[1] + 0.05], [pe[0] + 2 * Math.cos(g), pe[1] + 0.2 - 2 * Math.sin(g)], 1.3, 1.1), longe ? sola[1] + sola[2] + sola[2] : sola);
};
const fitas = (e, r = 1.45, fim = null) => {
  const { t, p, quadril } = e;
  const f = p.fitas;
  const o = [quadril[0] - 1.5, quadril[1] + 0.4];
  const tras = corrente(o, { alto: f.alto - 0.3, onda: f.onda, fase: f.fase - 1.6 }, 10, 1.9);
  const frente = corrente(o, f, 12, 2);
  for (let i = 9; i >= 0; i--) t.parte(capsula(tras[i], tras[i + 1], r - 0.25 - i * 0.05), fim && i > 7 ? fim : 'rRR');
  for (let i = 11; i >= 0; i--) t.parte(capsula(frente[i], frente[i + 1], r - i * 0.05), fim && i > 9 ? fim : 'qrR', { cortes: [0.45, -0.3] });
};
const faixa = ({ t, quadril: q }, dy = -0.5) => t.parte(capsula([q[0] - 2.8, q[1] + dy], [q[0] + 2.8, q[1] + dy], 0.95), 'qrR');
const peitoral = ({ t, peito, quadril }, rampa, l0 = 3.3, l1 = 3, cortes = [0.25, -0.35]) => t.parte(tronco(peito, [quadril[0], quadril[1] + 0.2], l0, l1), rampa, { tinta: 'K', cortes });
/** A haste com outra ponta. "pintar(t, centro, giro, v)": v(raio, ângulo) é um ponto em volta do centro. */
const haste = (madeira, pintar, longe = 1.5) => ({ t, p }, pe, topo, dir) => {
  t.parte(capsula(pe, topo, 0.8), madeira, { tinta: 'K' });
  const c = [topo[0] + dir[0] * longe, topo[1] + dir[1] * longe];
  pintar(t, c, p.vento ?? 0, (r, a) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], dir);
};

export const SKINS_DE_NAGI = {
  chuva: {
    cores: { ...IRIS, c: '#ffef8c', d: '#ffd23c', e: '#c88a1c', a: '#3c9a86', A: '#7cd4b8', B: '#22594f', x: '#e4f6ff', X: '#8cb8d8', C: '#4a84b4' },
    roupa: {
      acesa: { ...ACESA, x: 'w', X: 'x', C: 'X' },
      solto: (e) => { fitas(e); },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'χψδ', cano: 'AaB', sola: 'AaB', alto: 0.35, r: 1.6, dobra: 'AaB' }),
      braco: (e, o, j, m, longe) => manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 1.5 }),
      tronco: (e) => {
        const { t, peito, quadril: q } = e;
        saia(e, { l0: 3.9, l1: 5.8, alto: 5.4, rampa: 'cde', barra: 'e' });
        peitoral(e, 'cde', 3.6, 4);
        faixa(e);
        for (const k of [2, 4.4]) t.ponto(peito[0] + 1.8, peito[1] + k, 'e');
        t.ponto(q[0] + 1.6, q[1] + 2.4, 'e');
      },
      arma: haste('nnN', (t, c, giro, v, dir) => {
        // Guarda-chuva aberto: meia roda de gomos que gira com o cabo
        const base = Math.atan2(dir[1], dir[0]);
        const o = [c[0] - dir[0] * 3.4, c[1] - dir[1] * 3.4];
        const r = 8.4;
        const w = (a, k = r) => [o[0] + Math.cos(a) * k, o[1] + Math.sin(a) * k];
        const arco = Array.from({ length: 9 }, (_, i) => w(base - 1.45 + (i / 8) * 2.9));
        t.parte(poligono([...arco, w(base + 0.95, 2.4), w(base, 3), w(base - 0.95, 2.4)], (x, y) => { const a = Math.atan2(y - o[1], x - o[0]) - base; return Math.sin(a * 3.2 + giro * 3) * 0.8; }), 'xXC', { tinta: 'K' });
        t.parte(capsula(w(base, r), w(base, r + 1.8), 0.6), 'nnN', { tinta: 'K' });
      }, 1),
      cabeca: rosto(({ t }, [x, y]) => {
        // Chapéu de chuva: aba comprida atrás
        t.parte(Object.assign((px, py) => (py > y + 4.6 ? null : elipse(x + 6.8, y + 4, 6.6, 6.4)(px, py)), { caixa: [x, y - 3, x + 14, y + 5] }), 'cde', { tinta: 'K', cortes: [0.25, -0.4] });
        t.parte(poligono([[x - 4.4, y + 8.2], [x - 3.6, y + 6.4], [x + 1, y + 3.6], [x + 13, y + 3], [x + 16, y + 4.4], [x + 15, y + 5.6], [x + 3, y + 5.6], [x - 1.6, y + 8]], (px, py) => (y + 5 - py) * 0.4 + 0.2), 'cde', { tinta: 'K' });
        t.parte(capsula([x + 0.8, y + 3.2], [x + 12.8, y + 2.6], 0.5), 'eee');
      }),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.8, peito[1] + 0.7], [peito[0] + 3, peito[1] + 1.3], 1.5), 'cde', { tinta: 'e', cortes: [0.4, -0.4] }); },
    },
  },

  corsario: {
    cores: { ...IRIS, c: '#7a9cf0', d: '#3f5cba', e: '#26367c', a: '#3a3650', A: '#5c5878', B: '#201d30', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', v: '#ffffff', V: '#d8d4e8', u: '#a8a4c4' },
    roupa: {
      acesa: { ...ACESA, x: 'C', X: 'x', n: 'X' },
      solto: (e) => { fitas(e, 1.6); saia(e, { l0: 3.6, l1: 7, alto: 7.6, rampa: 'dee', barra: 'X' }); },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'vVu', cano: 'AaB', sola: 'AaB', alto: 0.05, r: 1.6, dobra: 'AaB' }),
      braco: (e, o, j, m, longe) => {
        manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 1.4 });
        e.t.parte(elipse(o[0] - 0.4, o[1] - 0.6, 2.4, 1.2), longe ? 'XXX' : 'CxX', { tinta: 'K' });
        e.t.parte(elipse(m[0] - (m[0] - j[0]) * 0.3, m[1] - (m[1] - j[1]) * 0.3, 1.9, 1.5), longe ? 'XXX' : 'CxX');
      },
      tronco: (e) => {
        const { t, peito, quadril: q, p } = e;
        peitoral(e, 'vVu', 2.9, 2.7);
        // Casaco aberto na frente, com a cauda solta atrás
        const s = (p.aba ?? 0) * 1.2;
        t.parte(poligono([[peito[0] - 3.6, peito[1]], [peito[0] + 0.4, peito[1]], [q[0] + 0.2, q[1] - 0.6], [q[0] - 0.6 - s, q[1] + 5], [q[0] - 5 - s * 1.5, q[1] + 5.6 - s * 0.5], [q[0] - 3.4, q[1]]], (x, y) => (q[0] - x) * 0.2 - 0.25 - (y - peito[1]) * 0.03), 'cde', { tinta: 'K' });
        t.parte(capsula([peito[0] + 0.3, peito[1] + 0.4], [q[0] + 0.2, q[1] - 1], 0.5), 'xxx');
        t.parte(poligono([[peito[0] + 2.2, peito[1]], [peito[0] + 3.6, peito[1] + 0.2], [q[0] + 3.4, q[1] + 3.6], [q[0] + 2, q[1] + 3.8]], 0), 'cde', { tinta: 'K' });
        faixa(e, -0.2);
        t.parte(elipse(q[0] + 1.2, q[1] - 0.2, 1.1, 1.1), 'CxX');
      },
      arma: haste('nnN', (t, c, giro, v) => {
        for (let i = 0; i < 6; i++) { const a = giro / 2 + (i * TAU) / 6; t.parte(capsula(v(1, a), v(6.4, a), 0.7), 'nnN', { tinta: 'K' }); }
        anel(t, c, 4.8, 1.5, 'CxX');
        t.parte(elipse(c[0], c[1], 1.5, 1.5), 'CxX', { tinta: 'N' });
      }),
      cabeca: rosto(({ t, p }, [x, y]) => {
        const v = Math.max(-0.4, p.mecha ?? 0);
        // Pluma por trás, depois as três pontas
        t.parte(capsula([x + 3, y + 1.6], [x - 2 - v, y - 4.4 + v * 1.4], 1.4, 1.7), 'vVu', { tinta: 'K' });
        t.parte(capsula([x - 2 - v, y - 4.4 + v * 1.4], [x - 5 - v * 1.4, y - 3 + v * 2], 1.6, 0.6), 'vVu');
        t.parte(elipse(x + 6.8, y + 1.4, 5.6, 4.6), 'AaB', { tinta: 'K' });
        t.parte(poligono([[x - 3, y + 5], [x + 0.6, y - 0.8], [x + 6.6, y + 1.6], [x + 12.6, y - 2.2], [x + 16, y + 3.4], [x + 11.6, y + 5.2], [x + 6, y + 5.6]], (px, py) => (y + 2.4 - py) * 0.3), 'AaB', { tinta: 'K' });
        for (const [a, b] of [[[x - 2, y + 4.2], [x + 1, y]], [[x + 1, y], [x + 6.6, y + 2.4]], [[x + 6.6, y + 2.4], [x + 12.4, y - 1.2]], [[x + 12.4, y - 1.2], [x + 15, y + 3]]]) t.parte(capsula(a, b, 0.5), 'xxX');
      }),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.4, peito[1] + 0.6], [peito[0] + 2.8, peito[1] + 1.3], 1.4), 'vVu', { tinta: 'K', cortes: [0.4, -0.4] }); },
    },
  },

  alado: {
    cores: { ...IRIS, c: '#ffffff', d: '#c4d6ec', e: '#7c8eb4', a: '#4a9ac8', A: '#8ce0f4', B: '#2c5a8c', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', o: '#3a4a78' },
    roupa: {
      acesa: { ...ACESA, a: 'A', B: 'a', d: 'c' },
      solto: (e) => { capa(e, { alto: 5, rampa: 'AaB', barra: 'c' }); fitas(e); },
      perna: (e, o, j, pe, giro, longe) => {
        bota(e, o, j, pe, giro, longe, { coxa: 'oBB', cano: 'cde', sola: 'cde', alto: 0.05, r: 1.55 });
        e.t.parte(elipse(j[0] + 0.3, j[1], 1.6, 1.4), longe ? 'XXX' : 'CxX');
        if (!longe) asa(e.t, [pe[0] - 0.8, pe[1] - 1.6], { l: 4, abre: 0.6, dedos: 2, rampa: 'ccd', inicio: 3.3, leque: 0.8, r: 0.8 });
      },
      braco: (e, o, j, m, longe) => {
        manga(e, o, j, m, longe, { braco: 'oBB', punho: 'cde', r: 1.35 });
        e.t.parte(elipse(o[0] - 0.3, o[1] + 0.3, 2.8, 2.3), longe ? 'dee' : 'cde', { tinta: 'K' });
      },
      tronco: (e) => {
        const { t, peito, quadril: q } = e;
        saia(e, { l0: 3.2, l1: 4.4, alto: 3.4, rampa: 'AaB', barra: 'c' });
        peitoral(e, 'cde', 3.6, 3);
        faixa(e, 0);
        t.parte(poligono([[peito[0] + 1.4, peito[1] + 2], [peito[0] + 3, peito[1] + 3.6], [peito[0] + 1.4, peito[1] + 5.2], [peito[0] - 0.2, peito[1] + 3.6]], 0), 'AAa');
        t.parte(capsula([peito[0] - 2.6, peito[1] + 0.8], [peito[0] + 3, peito[1] + 1], 0.6), 'CxX');
        t.ponto(q[0], q[1], 'q');
      },
      arma: haste('dde', (t, c, giro, v) => {
        for (let i = 0; i < 4; i++) { const a = giro + (i * TAU) / 4; t.parte(poligono([v(1, a - 0.5), v(4.4, a - 0.32), v(7.4, a + 0.1), v(3.4, a + 0.42), v(1, a + 0.6)], (x, y) => ((x - c[0]) * Math.sin(a) - (y - c[1]) * Math.cos(a)) * 0.5), i % 2 ? 'cdd' : 'AAa', { tinta: 'K' }); }
        t.parte(elipse(c[0], c[1], 1.5, 1.5), 'CxX', { tinta: 'K' });
      }),
      cabeca: rosto(({ t, p }, [x, y]) => {
        t.parte(Object.assign((px, py) => (py > y + 5.4 ? null : elipse(x + 6.6, y + 5, 7, 6.6)(px, py)), { caixa: [x - 1, y - 2, x + 15, y + 6] }), 'cde', { tinta: 'K', cortes: [0.25, -0.4] });
        t.parte(capsula([x + 0.6, y + 5], [x + 13, y + 4.6], 0.9), 'CxX', { tinta: 'e' });
        t.parte(capsula([x + 1.2, y + 5.4], [x + 1.6, y + 9.6], 1.7, 1.2), 'cde', { tinta: 'K' });
        t.parte(elipse(x + 12, y + 3.6, 1, 1.2), 'AAa', { tinta: 'X' });
        asa(t, [x + 4.6, y + 4], { l: 9.4, abre: 0.7 + Math.max(0, p.mecha ?? 0) * 0.08, dedos: 3, rampa: 'ccd', inicio: 3.75, leque: 0.9, r: 1.2 });
        t.parte(elipse(x + 4.8, y + 4.2, 1.5, 1.5), 'CxX', { tinta: 'K' });
      }),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.4, peito[1] + 0.6], [peito[0] + 2.8, peito[1] + 1.2], 1.2), 'AaB', { tinta: 'K' }); },
    },
  },

  raposa: {
    cores: { ...IRIS, П: '#ffffff', Ю: '#dce8f6', Я: '#93a8cc', '#': '#1f8a80', c: '#ffffff', d: '#dce8f6', E: '#1a1a38', a: '#4ec8ac', A: '#a4f4dc', B: '#23786c', x: '#f4ecd8', X: '#c4b494', C: '#8a7a68', G: '#8cf0d8', l: '#8cd86c', L: '#d4f8a0', D: '#3c8c4c' },
    roupa: {
      faisca: 'L',
      acesa: { ...ACESA, Я: 'G', Ю: 'c', П: 'c', l: 'L', a: 'A', B: 'a', D: 'l' },
      solto: (e) => {
        const { quadril: q } = e;
        const cauda = (sobe, atraso, r) => {
          const cor = { rampa: 'cdЯ', ponta: 'AaB', sobe, atraso, segue: 0.14, onda: 0.55, cortes: [0.1, -0.72] };
          const p1 = tira(e, [q[0] - 1.6, q[1]], { n: 10, passo: 1.75, r0: 1.7, r1: r, tinta: 'K', ...cor, naPonta: 3 });
          return p1;
        };
        cauda(0.55, 1.4, 3.1);
        fitas(e, 1.3);
        cauda(0.12, 0, 3.4);
      },
      perna: (e, o, j, pe, giro, longe) => {
        bota(e, o, j, pe, giro, longe, { coxa: 'xXC', cano: 'xXC', sola: 'nNN', alto: 0.6, r: 1.9 });
        if (!longe) e.t.parte(capsula([pe[0] - 1.6, pe[1] - 1.6], [pe[0] + 1.4, pe[1] - 1.6], 0.5), 'rrR');
      },
      braco: (e, o, j, m, longe) => {
        const { t } = e;
        t.parte(capsula(j, m, MANGA, MANGA - 0.1), longe ? 'SSS' : 'sSS', { tinta: 'K' });
        t.parte(capsula(o, [j[0] + (m[0] - j[0]) * 0.4, j[1] + (m[1] - j[1]) * 0.4 + 0.6], MANGA + 0.4, MANGA + 1.3), longe ? 'aBB' : 'AaB', { tinta: 'K', cortes: [0.5, -0.4] });
      },
      tronco: (e) => {
        const { t, peito, quadril: q } = e;
        saia(e, { l0: 3.3, l1: 4.8, alto: 4.4, rampa: 'AaB', barra: 'c' });
        peitoral(e, 'AaB', 3.3, 3.1);
        t.parte(poligono([[peito[0], peito[1]], [peito[0] + 3, peito[1]], [q[0] + 1.6, q[1] - 2]], 0), 'xxX');
        t.parte(capsula([peito[0] + 0.2, peito[1] + 0.4], [q[0] + 1.6, q[1] - 1.6], 0.5), 'ccc');
        faixa(e, -0.3);
        t.parte(elipse(q[0] - 2.8, q[1] + 0.4, 1.5, 1.3), 'qrR', { tinta: 'K' });
      },
      arma: haste('nnN', (t, c, giro, v) => {
        // Leque de folha: três folhas que giram
        for (let i = 0; i < 3; i++) {
          const a = giro + (i * TAU) / 3;
          t.parte(poligono([v(0.6, a), v(3.4, a - 0.75), v(6.6, a - 0.3), v(8, a + 0.08), v(5.8, a + 0.45), v(2.6, a + 0.6)], (x, y) => ((x - c[0]) * Math.sin(a) - (y - c[1]) * Math.cos(a)) * 0.4), 'LlD', { tinta: 'K' });
          t.parte(capsula(v(1, a), v(6, a + 0.04), 0.4), 'LLL');
        }
        t.parte(elipse(c[0], c[1], 1.1, 1.1), 'qrR', { tinta: 'K' });
      }),
      cabeca: rosto(({ t, p }, [x, y]) => {
        // Orelhas: a de trás e a da frente, que baixam quando ele corre
        const v = Math.max(0, p.mecha ?? 0) * 0.7 + (p.doi ? 2 : 0);
        for (const [ox, oy] of [[9.6, 1.6], [3, 2]]) {
          t.parte(poligono([[x + ox - 2.8, y + oy + 1.6], [x + ox + 2.6, y + oy + 0.6], [x + ox - 1.2 - v * 1.5, y + oy - 6.6 + v * 1.2]], (px) => (x + ox - px) * 0.4), 'cdЯ', { tinta: 'K' });
          t.parte(poligono([[x + ox - 1, y + oy + 0.8], [x + ox + 1.2, y + oy + 0.4], [x + ox - 0.8 - v * 1.2, y + oy - 3.6 + v]], 0), 'aaa');
        }
        t.parte(elipse(x + 6.6, y + 2.6, 5.4, 2.6), 'ПЮЮ');
        for (const [dx, dy] of [[9, 11.4], [8, 12]]) t.ponto(x + dx - 3, y + dy - 1, 'a');
      }),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.4, peito[1] + 0.7], [peito[0] + 1, peito[1] + 1.1], 1.1), 'ccd', { tinta: 'K' }); },
    },
  },

  rota: {
    cores: { ...IRIS, c: '#fff2d8', d: '#e4c898', e: '#a88454', a: '#a8683c', A: '#d49860', B: '#643824', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', o: '#2f6e7a', O: '#7ce4e8', 2: '#58a8b8', 3: '#1f4654' },
    roupa: {
      acesa: { ...ACESA, x: 'C', X: 'x', O: 'w', 2: 'O', o: '2' },
      solto: (e) => { capa(e, { alto: 8, larga: 7.6, rampa: '2o3', barra: 'x' }); fitas(e, 1.6, 'CxX'); },
      perna: (e, o, j, pe, giro, longe) => bota(e, o, j, pe, giro, longe, { coxa: 'deB', cano: 'AaB', sola: 'aBB', alto: 0.1, r: 1.6, dobra: 'cde' }),
      braco: (e, o, j, m, longe) => { manga(e, o, j, m, longe, { braco: 'AaB', punho: 'AaB', r: 1.45, ombro: 0.2 }); e.t.parte(elipse(m[0] - (m[0] - j[0]) * 0.25, m[1] - (m[1] - j[1]) * 0.25, 1.9, 1.5), longe ? 'dee' : 'cde'); },
      tronco: (e) => {
        const { t, peito, quadril: q, p } = e;
        peitoral(e, 'AaB', 3.5, 3.4);
        t.parte(capsula([q[0] - 2.8, q[1] + 0.8], [q[0] + 2.8, q[1] + 0.8], 0.9), 'cde', { tinta: 'K' });
        faixa(e, -0.7);
        t.parte(capsula([peito[0] + 2.6, peito[1] + 1.6], [q[0] - 2.4, q[1] - 1.4], 0.6), 'xxX');
        t.parte(elipse(peito[0] + 1, peito[1] + 3.4, 1.3, 1.3), 'CxX', { tinta: 'B' });
        // Tubo de mapas às costas
        const s = (p.aba ?? 0) * 0.5;
        t.parte(capsula([q[0] - 5.4 - s, q[1] + 1.4], [q[0] - 1.6 - s, q[1] - 1], 1.4), 'cde', { tinta: 'K' });
        t.parte(elipse(q[0] - 5.4 - s, q[1] + 1.4, 1.2, 1.2), 'CxX');
      },
      arma: haste('CxX', (t, c, giro, v) => {
        // Rosa dos ventos: quatro pontas longas e quatro curtas
        for (const [n, r, l, cores] of [[4, 5, TAU / 8, ['OOO', '222']], [4, 8.2, 0, ['CCC', 'xxx']]]) for (let i = 0; i < n; i++) {
          const a = giro / 2 + l + (i * TAU) / n;
          t.parte(poligono([c, v(2.4, a - 0.7), v(r, a)]), cores[0], { tinta: 'K' });
          t.parte(poligono([c, v(2.4, a + 0.7), v(r, a)]), cores[1]);
        }
        t.parte(elipse(c[0], c[1], 1.3, 1.3), 'qrR', { tinta: 'X' });
      }),
      cabeca: rosto(({ t }, [x, y]) => {
        t.parte(Object.assign((px, py) => (py > y + 5 || (px > x + 11 && py > y + 4) ? null : elipse(x + 6.4, y + 4.8, 7, 6.4)(px, py)), { caixa: [x - 1, y - 2, x + 15, y + 6] }), 'AaB', { tinta: 'K', cortes: [0.3, -0.35] });
        t.parte(capsula([x + 1.6, y + 5], [x + 2, y + 10.4], 2, 1.3), 'AaB', { tinta: 'K' });
        t.parte(elipse(x + 1.8, y + 7.6, 1.5, 1.7), 'cde', { tinta: 'B' });
        t.parte(capsula([x + 0.4, y + 3.8], [x + 12, y + 2.8], 0.7), 'BBB');
        for (const ox of [11.6, 7.2]) { t.parte(elipse(x + ox, y + 2.4, 2.6, 2.3), 'CxX', { tinta: 'K' }); t.parte(elipse(x + ox, y + 2.4, 1.7, 1.5), 'wO2', { cortes: [0.3, -0.5] }); }
      }),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 3, peito[1] + 0.7], [peito[0] + 3.2, peito[1] + 1.2], 1.8), 'cde', { tinta: 'K', cortes: [0.3, -0.4] }); },
    },
  },

  ventania: {
    cores: { ...IRIS, П: '#ffffff', Ю: '#a8fff0', Я: '#3cc4b0', '#': '#1a8a94', c: '#ffffff', d: '#d8f8f4', E: '#1a3a4a', 1: '#78b4c4', a: '#58e0c8', A: '#c8fff4', B: '#1f8c8c', x: '#ffe08c', X: '#c98a2c', C: '#fff6d8' },
    roupa: {
      faisca: 'A',
      acesa: { ...ACESA, Я: 'a', Ю: 'A', П: 'w', '#': 'X', a: 'A', B: 'a', 1: 'A' },
      solto: (e) => {
        const { t, peito } = e;
        const f = faseDe(e);
        // Asas de vento: três riscos de cada lado, que batem devagar
        for (const [dx, dy, l, c] of [[2, 0.6, 15, 'aBB'], [-1, 2, 19, 'AaB']]) for (let i = 0; i < 2; i++) {
          const a = 0.5 - i * 0.62 + 0.16 * Math.sin(f + i * 0.8);
          const o = [peito[0] + dx - 1, peito[1] + dy + i * 0.9];
          const m = [o[0] - Math.cos(a) * l * 0.55, o[1] - Math.sin(a) * l * 0.55];
          const n = [m[0] - Math.cos(a - 0.7) * l * 0.5 * (1 - i * 0.16), m[1] - Math.sin(a - 0.7) * l * 0.5 * (1 - i * 0.16)];
          t.parte(capsula(o, m, 0.9, 1.9), c, { tinta: 'K' });
          t.parte(capsula(m, n, 1.9, 0.4), c);
        }
        fitas(e);
      },
      perna: (e, o, j, pe, giro, longe) => {
        bota(e, o, j, pe, giro, longe, { coxa: 'cd1', cano: 'cd1', sola: 'AaB', alto: 0.5, r: 1.8, dobra: 'AaB' });
      },
      braco: (e, o, j, m, longe) => {
        manga(e, o, j, m, longe, { braco: 'cd1', punho: 'sSS', r: 1.3, ombro: 0.4 });
        e.t.parte(elipse(m[0] - (m[0] - j[0]) * 0.3, m[1] - (m[1] - j[1]) * 0.3, 1.6, 1.3), longe ? 'XXX' : 'CxX');
      },
      tronco: (e) => {
        const { t, peito, quadril: q } = e;
        saia(e, { l0: 3.2, l1: 5.6, alto: 5.8, rampa: 'cd1', barra: 'a' });
        peitoral(e, 'cd1', 3.2, 3);
        t.parte(capsula([peito[0] + 2.8, peito[1] + 1], [q[0] - 2.2, q[1] - 1.4], 1), 'AaB');
        faixa(e, -0.3);
      },
      arma: haste('CxX', (t, c, giro, v) => {
        // Um redemoinho preso na ponta
        for (let i = 0; i < 3; i++) {
          const a = giro + (i * TAU) / 3;
          const pts = [0, 1, 2, 3].map((k) => v(1.6 + k * 1.9, a + k * 0.62));
          for (let k = 2; k >= 0; k--) t.parte(capsula(pts[k], pts[k + 1], 1.5 - k * 0.3, 1.2 - k * 0.3), i ? 'CxX' : 'ccC', { tinta: 'K' });
        }
        t.parte(elipse(c[0], c[1], 1.7, 1.7), 'ccA', { tinta: 'X' });
      }),
      cabeca: (() => {
        const base = rosto(() => {}, false);
        return (e) => {
          const { t, p, cab: [x, y] } = e;
          const f = faseDe(e);
          const v = Math.max(-0.6, p.mecha ?? 0);
          // Uma crista de vento: três mechas grossas que varrem para trás e viram para cima na ponta
          const mecha = ([ox, oy, c, r, i], escala, letras, tinta) => {
            let a = 2.15 + i * 0.22 + v * 0.2;
            let q = [x + ox, y + oy];
            const l = (c + Math.sin(f + i * 1.7)) * escala;
            for (let k = 0; k < 5; k++) {
              const n = [q[0] + Math.cos(a) * l * 0.2, q[1] - Math.sin(a) * l * 0.2];
              t.parte(capsula(q, n, r * escala * (1 - k * 0.19), Math.max(0.4, r * escala * (0.81 - k * 0.19))), letras, { tinta });
              q = n;
              a += (k < 2 ? 0.2 : -0.5) + 0.1 * Math.sin(f + i + k);
            }
          };
          const mechas = [[3.4, 8, 13, 3.8, 1.6], [9, 4.6, 14, 3.8, -0.4], [5.6, 5, 17, 5, 0.5]];
          for (const m of mechas) mecha(m, 1, 'ЯЯЯ', 'K');
          for (const m of mechas) mecha(m, 0.8, 'ЮЮЮ', null);
          base(e);
          for (const m of mechas) mecha(m, 0.42, 'ППП', null);
        };
      })(),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.6, peito[1] + 0.7], [peito[0] + 2.8, peito[1] + 1.3], 1.3), 'CxX', { tinta: 'K' }); },
      luzes: (e) => { const f = faseDe(e); for (let i = 0; i < 4; i++) { const k = ((f / TAU + i * 0.25) % 1 + 1) % 1; const a = k * TAU + i; e.t.ponto(e.quadril[0] + Math.cos(a) * 11, e.quadril[1] - 2 - k * 12 + Math.sin(a) * 3, i % 2 ? 'A' : 'w'); } },
    },
  },

  expressa: {
    cores: { ...IRIS, П: '#ffffff', Ю: '#5a5f80', Я: '#33374f', c: '#565c7c', d: '#31354e', e: '#1c1f32', x: '#ffe83c', X: '#d8a018', C: '#fffbc0', a: '#5ad8ff', A: '#d8f8ff', B: '#2a78b8' },
    roupa: {
      faisca: 'x',
      acesa: { ...ACESA, x: 'C', X: 'x', a: 'A', B: 'a' },
      solto: (e) => { fitas(e, 1.3, 'CxX'); },
      perna: (e, o, j, pe, giro, longe) => {
        bota(e, o, j, pe, giro, longe, { coxa: 'cde', cano: 'cde', sola: 'CxX', alto: 0.6, r: 1.5 });
        const { t } = e;
        if (!longe) { t.parte(capsula([o[0] + 0.2, o[1] + 1], [j[0] + 0.2, j[1]], 0.5), 'xxx'); t.parte(capsula(j, [pe[0], pe[1] - 1.6], 0.5), 'xxX'); }
      },
      braco: (e, o, j, m, longe) => { manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 1.25 }); if (!longe) { e.t.parte(capsula(o, j, 0.5), 'xxx'); e.t.parte(capsula(j, [j[0] + (m[0] - j[0]) * 0.6, j[1] + (m[1] - j[1]) * 0.6], 0.5), 'xxX'); } },
      tronco: (e) => {
        const { t, peito, quadril: q, p } = e;
        t.parte(capsula([q[0], q[1] - 1.5], [q[0], q[1] + 0.8], 2.6), 'cde', { tinta: 'K' });
        peitoral(e, 'cde', 3.3, 2.8);
        // Raio no peito
        t.parte(poligono([[peito[0] + 2.6, peito[1] + 1.2], [peito[0] - 0.4, peito[1] + 4.2], [peito[0] + 1, peito[1] + 4.2], [peito[0] - 0.4, peito[1] + 7], [peito[0] + 3, peito[1] + 3.6], [peito[0] + 1.6, peito[1] + 3.6]], 0), 'xxx');
        faixa(e);
        const s = (p.aba ?? 0) * 0.9;
        const b = [q[0] - 3.4 - s, q[1] + 0.6 - s * 0.6];
        t.parte(poligono([[b[0] - 2.4, b[1] - 1.8], [b[0] + 2.2, b[1] - 1.8], [b[0] + 2.2, b[1] + 2], [b[0] - 2.4, b[1] + 2]], (x, y) => (y < b[1] - 0.6 ? 0.6 : 0)), 'CxX', { tinta: 'K' });
      },
      arma: haste('dde', (t, c, giro, v) => {
        for (let i = 0; i < 3; i++) {
          const a = giro * 1.33 + (i * TAU) / 3;
          t.parte(poligono([v(0.8, a - 0.6), v(4.6, a - 0.5), v(4, a - 0.08), v(8.4, a + 0.12), v(3.6, a + 0.62), v(4, a + 0.22), v(0.8, a + 0.7)], 0), i ? 'xxx' : 'CCC', { tinta: 'K' });
        }
        t.parte(elipse(c[0], c[1], 1.3, 1.3), 'AaB', { tinta: 'K' });
      }),
      cabeca: rosto(({ t, p }, [x, y]) => {
        // Capacete de corrida, com a crista para trás
        const v = Math.max(0, p.mecha ?? 0) * 0.5;
        t.parte(poligono([[x + 8, y - 1.4], [x - 3.6 - v, y - 1.6 + v * 0.6], [x + 0.6, y + 2.4]], 0.6), 'CxX', { tinta: 'K' });
        t.parte(poligono([[x + 3, y + 2], [x - 4.4 - v, y + 3.8 + v * 0.3], [x + 0.6, y + 6]], 0), 'xxX', { tinta: 'K' });
        t.parte(Object.assign((px, py) => ((px > x + 6 && py > y + 6.6) || py > y + 10 ? null : elipse(x + 6.8, y + 6, 7.4, 7.4)(px, py)), { caixa: [x - 1, y - 2, x + 15, y + 11] }), 'cde', { tinta: 'K', cortes: [0.35, -0.3] });
        t.parte(capsula([x + 4, y + 0.6], [x + 12, y + 2], 0.6), 'xxx');
        // Visor: cobre os olhos e brilha
        t.parte(poligono([[x + 5, y + 6.4], [x + 14.6, y + 5.8], [x + 14.4, y + 9.6], [x + 12.4, y + 10.8], [x + 6.4, y + 10.8], [x + 4.6, y + 9]], (px, py) => (x + 11 - px) * 0.12 + (y + 8 - py) * 0.3), p.doi ? 'BBB' : 'AaB', { tinta: 'K' });
        if (!p.dorme && !p.doi) { t.ponto(x + 7, y + 7, 'w'); t.ponto(x + 8, y + 7, 'w'); t.ponto(x + 7, y + 8, 'w'); }
      }, false),
      gola: ({ t, peito }) => { t.parte(capsula([peito[0] - 2.4, peito[1] + 0.7], [peito[0] + 2.8, peito[1] + 1.3], 1.3), 'CxX', { tinta: 'K' }); },
      luzes: (e) => { const { t, quadril: q } = e; const f = faseDe(e); if ((e.p.aba ?? 0) < 0.8) return; const y = q[1] + 3 + 3 * Math.sin(f * 3); for (const [dx, dy] of [[-9, 0], [-10, 1], [-11, 1], [-10, 2], [-11, 3], [-12, 4]]) t.ponto(q[0] + dx, y + dy, dy % 2 ? 'x' : 'C'); },
    },
  },
};

// O que a skin não muda, ela herda da roupa de sempre.
for (const s of Object.values(SKINS_DE_NAGI)) s.roupa = { ...ROUPA, acesa: ACESA, ...s.roupa };
