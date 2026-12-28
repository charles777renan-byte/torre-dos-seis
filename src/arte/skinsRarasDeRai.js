// As três skins de Rai que se ganham em conquistas: Linha Viva, Coração de Bobina e Aprendiz da Fênix.
import { capsula, elipse, poligono, TAU } from './boneco.js';
import { CHAO, corrente } from './heroi.js';
import { ROUPA, acender, adaga, mecha, pintarCabeca, faisca } from './rai.js';
import { cachecol, colete, gola, manga, nasMaos, perna, raiozinho } from './skinsDeRai.js';
import { faseDe } from './costura.js';

const { sin, cos, abs, floor } = Math;
const correndo = ({ p }) => (p.aba ?? 0) > 1;
const ADAGAS = nasMaos((t, m, a, longe, lado) => adaga(t, m, a, longe, lado));

// ---------------------------------------------------------------- Linha Viva

/** Cobre trançado: dois fios que se cruzam, por cima de qualquer forma. */
const tranca = (t, forma, longe = false) => t.parte(Object.assign((x, y) => {
  const v = forma(x, y); if (v === null) return null;
  const [a, b] = [floor((x + y) * 0.62), floor((x - y) * 0.62)];
  const fio = (a + b) % 2 ? v + 0.3 : v - 0.35;
  return longe ? (fio > 0.1 ? 'd' : 'e') : fio > 0.5 ? 'c' : fio > -0.35 ? 'd' : 'e';
}, { caixa: forma.caixa }), '', { tinta: 'K' });

/** Corrente de elos que pende da cintura. Correndo, os elos acendem um a um. */
function elos(e, o, n, atraso, sobe = 0) {
  const { t, p } = e; const c = corrente(o, { alto: Math.max(-1.35, p.fitas.alto - 0.7 + sobe), onda: 0.4, fase: faseDe(e) - atraso }, n, 2.3);
  const aceso = correndo(e) || p.arco; const f = floor(faseDe(e) * 1.3);
  for (let i = n; i > 0; i--) {
    const [x, y] = [Math.min(c[i][0], o[0] + 1), Math.min(c[i][1], CHAO - 1)];
    const luz = aceso && (((i - f) % 3) + 3) % 3 !== 0;
    t.parte(i % 2 ? elipse(x, y, 1.5, 1) : elipse(x, y, 0.9, 1.2), luz ? 'wQx' : 'cde', { tinta: 'K', cortes: [0.3, -0.5] });
  }
}

const LINHA_VIVA = {
  cores: { c: '#ffd0a0', d: '#d88848', e: '#8a4a28', a: '#3c3450', A: '#5e5478', B: '#241e34', t: '#ffe0b8' },
  roupa: {
    acesa: { ...ROUPA.acesa, d: 'c', e: 'd', A: 'v', c: 'Q' },
    solto(e) {
      const { quadril: q } = e;
      elos(e, [q[0] - 2, q[1] + 0.4], 6, 1.6, -0.3);
      cachecol(e, { n: 12 });
      elos(e, [q[0] - 2.4, q[1] - 0.4], 7, 0, 0.15);
    },
    perna(e, o, j, pe, giro, longe) {
      perna(e, o, j, pe, giro, longe, { coxa: 'AaB', cano: 'AaB', alto: 0.55, r: 1.5 });
      tranca(e.t, capsula(o, [o[0] + (j[0] - o[0]) * 0.9, o[1] + (j[1] - o[1]) * 0.9], 2, 1.7), longe);
      e.t.parte(capsula([pe[0] - 1.3, pe[1] - 2.2], [pe[0] + 1.3, pe[1] - 2.2], 0.7), longe ? 'dee' : 'cde', { tinta: 'K' });
    },
    braco(e, o, j, m, longe) {
      manga(e, o, j, m, longe, { braco: 'AaB', punho: 'AaB', r: 1.35 });
      tranca(e.t, capsula(o, [o[0] + (j[0] - o[0]) * 0.8, o[1] + (j[1] - o[1]) * 0.8], 2.1, 1.7), longe);
      const k = [j[0] + (m[0] - j[0]) * 0.6, j[1] + (m[1] - j[1]) * 0.6];
      e.t.parte(elipse(k[0], k[1], 1.7, 1.6), longe ? 'dee' : 'cde', { tinta: 'K' });
      if (longe) ADAGAS.segundo(e, m);
    },
    arma: ADAGAS.arma,
    tronco(e) {
      const { t, peito: a, quadril: q } = e;
      tranca(t, poligono([[q[0] - 3, q[1] - 1], [q[0] + 3.1, q[1] - 1], [q[0] + 3.8, q[1] + 2.8], [q[0] - 3.8, q[1] + 3]], (x) => (q[0] - x) * 0.2));
      tranca(t, poligono([[a[0] - 3.4, a[1]], [a[0] + 3.6, a[1]], [q[0] + 2.8, q[1] - 0.6], [q[0] - 2.6, q[1] - 0.6]], (x) => (a[0] - x) * 0.2));
      t.parte(capsula([q[0] - 2.8, q[1] - 0.4], [q[0] + 2.9, q[1] - 0.4], 0.8), 'AaB', { tinta: 'K' });
      // O fecho no peito, onde os fios se juntam
      t.parte(elipse(a[0] + 1, a[1] + 3.6, 1.6, 1.6), correndo(e) ? 'wQx' : 'Yyz', { tinta: 'K' });
    },
    cabeca(e) {
      const { t, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false });
      // Tiara de fio enrolado
      t.parte(capsula([x + 2.2, y + 4.6], [x + 13.4, y + 3.4], 0.85), 'cde', { tinta: 'K' });
      for (const k of [3.4, 5.8, 8.2, 10.6]) t.ponto(x + k, y + 4.4 - k * 0.09, 'e');
      t.parte(elipse(x + 9.2, y + 3.4, 1.3, 1.3), 'wQx', { tinta: 'K' });
    },
    gola,
  },
};

// ---------------------------------------------------------------- Coração de Bobina

/** Vidro escuro: a beira clara do lado da luz, o fundo quase preto. */
const VIDRO = 'AaB';
const BOBINA = {
  cores: { a: '#2c3a66', A: '#86a4e0', B: '#182040', c: '#d8e6ff', d: '#4a5e98', p: '#d8e6ff', f: '#e89a54', F: '#ffd09a', g: '#8a4a28' },
  roupa: {
    acesa: { ...ROUPA.acesa, a: 'd', B: 'a', A: 'c', d: 'A' },
    solto: (e) => cachecol(e, { n: 12, r: 1.25 }),
    perna(e, o, j, pe, giro, longe) {
      perna(e, o, j, pe, giro, longe, { coxa: VIDRO, alto: 1, r: 1.65 });
      if (!longe) raiozinho(e.t, o, [pe[0], pe[1] - 1], 5, floor(faseDe(e)) % 2 ? 0.7 : -0.7);
      e.t.parte(elipse(j[0], j[1], 1.5, 1.1), longe ? 'fgg' : 'Ffg', { tinta: 'K' });
    },
    braco(e, o, j, m, longe) {
      manga(e, o, j, m, longe, { braco: VIDRO, r: 1.5 });
      if (!longe) raiozinho(e.t, o, j, 3, 0.6);
      e.t.parte(elipse(j[0], j[1], 1.35, 1.35), longe ? 'fgg' : 'Ffg', { tinta: 'K' });
      if (longe) ADAGAS.segundo(e, m);
    },
    arma: ADAGAS.arma,
    tronco(e) {
      const { t, peito: a, quadril: q } = e;
      t.parte(elipse(q[0], q[1] + 0.8, 3.2, 2), VIDRO, { tinta: 'K' });
      t.parte(poligono([[a[0] - 3.8, a[1]], [a[0] + 4, a[1]], [q[0] + 3, q[1]], [q[0] - 2.8, q[1]]], (x, y) => (abs(x - a[0]) > 2.6 ? (x < a[0] ? 1 : 0) : -1)), VIDRO, { tinta: 'K' });
      // A bobina no peito, com o raio preso dando voltas
      const f = faseDe(e); const c = [a[0] + 0.4, a[1] + 3.8];
      t.parte(elipse(...c, 2.3, 2.3), 'wQx', { cortes: [-0.1, -0.7] });
      for (let i = 0; i < 3; i++) { const g = f + (i * TAU) / 3; raiozinho(t, c, [c[0] + cos(g) * 4, c[1] + sin(g) * 4], 2, 0.8); }
      t.parte(capsula([q[0] - 2.8, q[1] - 0.2], [q[0] + 2.9, q[1] - 0.2], 0.8), 'Ffg', { tinta: 'K' });
    },
    cabeca(e) {
      const { t, p, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false, rampa: 'cAaB' });
      // A luz sobe pelos fios de vidro do cabelo
      const v = p.mecha ?? 0; const s = floor(faseDe(e)) % 2 ? 0.7 : -0.7;
      if (!p.deitado) { raiozinho(t, [x + 6, y + 1.4], [x - 5 - v, y + 4.6 - v], 5, s); raiozinho(t, [x + 5, y + 5], [x - 2.6 - v * 0.6, y + 10.6 - v], 4, -s); }
      raiozinho(t, [x + 5, y + 1.6], [x + 12.4, y + 1.4], 4, s * 0.8);
    },
    gola,
    luzes(e) { acender(e); const { t, peito: a } = e; if (floor(faseDe(e)) % 3 === 0) faisca(t, Math.round(a[0] - 6), Math.round(a[1] + 1), 1); },
  },
};

// ---------------------------------------------------------------- Aprendiz da Fênix

/** Uma pena negra: bico na ponta, nervura e a beira em brasa. */
function pena(t, a, b, r, quente = 0) {
  const d = [b[0] - a[0], b[1] - a[1]]; const c = Math.hypot(...d) || 1;
  t.parte(Object.assign((x, y) => {
    const u = ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / c / c; const v = (-(x - a[0]) * d[1] + (y - a[1]) * d[0]) / c;
    if (u < 0 || u > 1) return null;
    const meia = r * (u < 0.55 ? 0.55 + u * 0.8 : 1 - ((u - 0.55) / 0.45) ** 1.6 * 0.95);
    if (abs(v) > meia) return null;
    if (u > 0.8 - quente || meia - abs(v) < 0.5 && u > 0.45) return u > 0.92 ? 'բ' : u > 0.7 ? 'գ' : 'դ';
    return abs(v) < 0.4 ? 'a' : v < 0 ? 'A' : 'B';
  }, { caixa: [Math.min(a[0], b[0]) - r - 1, Math.min(a[1], b[1]) - r - 1, Math.max(a[0], b[0]) + r + 1, Math.max(a[1], b[1]) + r + 1] }), '', { tinta: 'K' });
}
const BRASA = nasMaos((t, m, a, longe, lado) => adaga(t, m, a, longe, lado));

const APRENDIZ = {
  cores: { a: '#37304a', A: '#5c5272', B: '#1e1a2c', c: '#8a3a28', d: '#5a2220', e: '#38161a', t: '#ff9a4c' },
  roupa: {
    acesa: { ...ROUPA.acesa, ե: 'դ', դ: 'գ', գ: 'բ', բ: 'ա', v: 'ա', u: 'գ', Ц: 'դ' },
    solto(e) {
      const { t, p, peito: a } = e;
      const s = p.deitado ? -0.4 : Math.max(-0.3, p.aba ?? 0); const f = faseDe(e);
      cachecol(e, { n: 11 });
      // O casaco se abre em penas: as de baixo primeiro
      for (let fila = 1; fila >= 0; fila--) for (let i = 0; i < 4; i++) {
        const g = 1.62 + i * 0.2 + s * 0.42 + sin(f - i * 0.7) * 0.06 - fila * 0.12; const l = 13 + fila * 3.6 - i * 0.7;
        const o = [a[0] - 1.6 - i * 0.5, a[1] + 1 + fila * 1.6];
        pena(t, o, [o[0] + cos(g) * l, Math.min(CHAO - 1, o[1] + sin(g) * l)], 2.6);
      }
    },
    perna: (e, o, j, pe, giro, longe) => { perna(e, o, j, pe, giro, longe, { coxa: 'AaB', cano: 'cde', alto: 0.2, r: 1.5 }); e.t.parte(capsula([pe[0] - 1, pe[1] + 0.8], [pe[0] + 2.4, pe[1] + 0.8], 0.45), longe ? 'դդդ' : 'գգգ'); },
    braco(e, o, j, m, longe) {
      manga(e, o, j, m, longe, { braco: 'AaB', punho: 'cde', r: 1.35 });
      if (longe) { BRASA.segundo(e, m); return; }
      for (const [dx, dy] of [[-3.4, 4.6], [-1, 5.4], [1.6, 4.8]]) pena(e.t, [o[0] + dx * 0.2, o[1] - 1.6], [o[0] + dx, o[1] + dy - 0.4], 1.7);
    },
    arma: BRASA.arma,
    tronco(e) {
      const { t, peito: a, quadril: q } = e;
      t.parte(poligono([[q[0] - 2.8, q[1] - 1], [q[0] + 2.9, q[1] - 1], [q[0] + 3.4, q[1] + 2.4], [q[0] - 3.2, q[1] + 2.6]], (x) => (q[0] - x) * 0.25), 'AaB', { tinta: 'K' });
      colete(e, 'cde');
      t.parte(capsula([q[0] - 2.4, q[1] - 0.4], [q[0] + 2.6, q[1] - 0.4], 0.7), 'բգդ');
      t.parte(capsula([a[0] + 0.8, a[1] + 1.4], [q[0] + 0.8, q[1] - 1.4], 0.5), 'դդդ');
    },
    cabeca(e) {
      const { t, p, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false });
      // Três penas presas no cabelo, com um fio de brasa cada
      const v = Math.max(-0.5, p.mecha ?? 0);
      if (!p.deitado) for (const [dx, dy, l] of [[-6, -4.6, 1.6], [-3.4, -6.6, 1.7], [-7, -1.4, 1.5]]) pena(t, [x + 3.6, y + 3], [x + 3.6 + dx - v * 0.8, y + 2.4 + dy + 0.4 * sin(faseDe(e))], l, 0.1);
      mecha(t, [[x + 6, y + 2], [x + 9.6, y + 1.6], [x + 10, y + 5.4]], 1.7);
    },
    gola,
    luzes(e) {
      acender(e);
      if (e.p.deitado) return;
      // Fagulhas que sobem das penas
      const { t, peito: a } = e; const f = faseDe(e);
      for (let i = 0; i < 3; i++) { const k = (((f / TAU + i / 3) % 1) + 1) % 1; const [x, y] = [floor(a[0] - 8 - i * 3 + sin(f + i) * 2), floor(a[1] + 10 - k * 18)]; if (t.m[y]?.[x] === '.') t.m[y][x] = k < 0.4 ? 'բ' : 'գ'; }
    },
  },
};

export const SKINS_RARAS_DE_RAI = { linhaViva: LINHA_VIVA, bobina: BOBINA, aprendiz: APRENDIZ };
for (const s of Object.values(SKINS_RARAS_DE_RAI)) s.roupa = { ...ROUPA, ...s.roupa };
