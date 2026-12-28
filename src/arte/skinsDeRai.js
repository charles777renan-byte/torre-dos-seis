// As skins de Rai que estão na loja: outras roupas para as mesmas poses. "cores" troca letras da paleta só nesta skin.
// O pano vermelho fica em todas: cachecol, faixa ou forro. Nenhuma troca as letras do rosto (E w C x s S k).
import { capsula, elipse, linhas, poligono, ponta } from './boneco.js';
import { corrente } from './heroi.js';
import { ROUPA, acender, pintarCabeca } from './rai.js';
import { capa, capuz, faseDe, saia } from './costura.js';

const { sin, cos, abs, floor, hypot } = Math;
export const longeDe = (r) => r[1] + r[2] + r[2];

/** O cachecol fino de sempre: a ponta comprida e a curta. "r" é a grossura. */
export function cachecol({ t, p, peito }, { n = 11, r = 1.2, curta = true, fim = null } = {}) {
  const o = [peito[0] - 2.4, peito[1] + 0.4];
  if (curta) { const b = corrente(o, { alto: p.fitas.alto - 0.6, onda: p.fitas.onda, fase: p.fitas.fase - 1.4 }, 4, 1.9); for (let i = 3; i >= 0; i--) t.parte(capsula(b[i], b[i + 1], r - 0.1), 'rRR'); }
  const c = corrente(o, p.fitas, n, 2);
  for (let i = n - 1; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], r), fim && i >= n - 2 ? fim : 'qrR', { cortes: [0.4, -0.35] });
}
export const gola = ({ t, peito: [x, y] }) => t.parte(capsula([x - 2.2, y + 0.3], [x + 2.8, y + 0.7], 1.05), 'qrR', { cortes: [0.3, -0.4] });

/**
 * O que ele leva nas mãos no lugar das adagas. pintar(t, mao, angulo, longe, lado, e) devolve a ponta, de onde saem as faíscas.
 * Devolve { arma, segundo }: "segundo" vai no fim do braço de longe.
 */
export const nasMaos = (pintar) => ({
  arma(e, pe, topo, dir) { if (e.p.vazias) return; const b = ROUPA.medidas.bastao; (e.duas ??= [])[1] = pintar(e.t, [topo[0] - dir[0] * b, topo[1] - dir[1] * b], e.p.bastao, false, e.p.lado ?? 1, e); },
  segundo(e, m) { if (!e.p.vazias) e.duas = [pintar(e.t, m, e.p.outra ?? 1, true, e.p.ladoOutra ?? 1, e)]; },
});

export const manga = ({ t }, o, j, m, longe, { braco, punho = braco, r = 1.4, ombro = 0.25 }) => {
  t.parte(capsula(o, j, r + ombro, r), longe ? longeDe(braco) : braco, { tinta: 'K', cortes: [0.35, -0.4] });
  t.parte(capsula(j, m, r, r - 0.1), longe ? longeDe(punho) : punho, { tinta: 'K', cortes: [0.35, -0.4] });
};
/** Perna e pé. alto: onde o cano começa, em partes da canela; 1 não tem cano. */
export const perna = ({ t }, o, j, pe, giro, longe, { coxa, canela = coxa, cano = canela, pe: sapato = cano, alto = 0.3, r = 1.6, sola = null }) => {
  t.parte(capsula(o, j, r + 0.35, r), longe ? longeDe(coxa) : coxa, { tinta: longe ? null : 'K' });
  const p = [pe[0], pe[1] - 0.6];
  t.parte(capsula(j, p, r, r - 0.2), longe ? longeDe(canela) : canela);
  if (alto < 1) t.parte(capsula(ponta(j, giro, ROUPA.medidas.canela * alto), p, r + 0.1, r), longe ? longeDe(cano) : cano, { tinta: 'K' });
  const g = giro * 0.55;
  t.parte(capsula([pe[0] - 0.5, pe[1]], [pe[0] + 2.2 * cos(g), pe[1] + 0.2 - 2.2 * sin(g)], 1.25, 1.05), longe ? longeDe(sapato) : sapato);
  if (sola) t.parte(capsula([pe[0] - 1.2, pe[1] + 0.9], [pe[0] + 2.8 * cos(g), pe[1] + 0.9 - 2.2 * sin(g)], 0.55), sola);
};
export const colete = ({ t, peito: a, quadril: q }, rampa, l0 = 3.2, l1 = 2.7, cortes = [0.6, -0.25]) => t.parte(poligono([[a[0] - l0, a[1]], [a[0] + l0 + 0.2, a[1]], [q[0] + l1 + 0.1, q[1] + 0.6], [q[0] - l1, q[1] + 0.6]], (x) => (a[0] + 0.6 - x) * 0.3), rampa, { tinta: 'K', cortes });
/** Mede um ponto nos eixos de quem está na mão: u para o lado, v para a ponta. */
export const eixos = ([x, y], a) => { const [dx, dy] = [sin(a), -cos(a)]; return { de: (px, py) => [-(px - x) * dy + (py - y) * dx, (px - x) * dx + (py - y) * dy], em: (u, v) => [x - dy * u + dx * v, y + dx * u + dy * v] }; };
/** Um raio miúdo, do ponto a ao b. */
export function raiozinho(t, a, b, n = 4, abre = 1.1, claro = 'QQQ', escuro = 'xxx') {
  const d = [b[0] - a[0], b[1] - a[1]]; const c = hypot(...d) || 1; let de = a;
  for (let i = 1; i <= n; i++) { const k = i / n; const s = i < n ? (i % 2 ? abre : -abre) : 0; const ate = [a[0] + d[0] * k - (d[1] / c) * s, a[1] + d[1] * k + (d[0] / c) * s]; t.parte(capsula(de, ate, 0.5), i % 2 ? claro : escuro); de = ate; }
}

// ---------------------------------------------------------------- Dia de folga

// Sempre de frente, em qualquer ângulo da mão: girado, ninguém reconheceria.
const PAD = linhas(`
.AAAA.AAAA.
AAKAAAAArAA
AKKKAaAyAra
AAKAaaaAyaa
AaaaBBBaaaB
AaB.....aBB
aB.......BB
`);
const CONTROLE = nasMaos((t, m, a, longe, lado, e) => {
  const [dx, dy] = [sin(a), -cos(a)];
  const c = [m[0] + dx * 3, m[1] + dy * 2.4];
  // O cabo cai da mão e balança: não está ligado em nada
  const fio = corrente([c[0], c[1] + 1], { alto: -1.2 + Math.max(-0.2, e.p.fitas.alto ?? 0) * 0.5, onda: 0.5, fase: faseDe(e) - (longe ? 1 : 0) }, 5, 1.6);
  for (let i = 4; i >= 0; i--) t.parte(capsula(fio[i], fio[i + 1], 0.55), 'BBB');
  t.carimbar(PAD, c[0] - 5.5, c[1] - 3.5, { tinta: 'K' });
  return [c[0] + dx * 5, c[1] + dy * 4];
});

const FOLGA = {
  cores: { a: '#8fa0c8', A: '#dfe8fa', B: '#4c5a86', c: '#e8fbff', d: '#8fd4f4', e: '#3f86b4', f: '#5fc8a4', F: '#b4f4d4', g: '#2f7a68', n: '#d9a868', N: '#8a5a38' },
  roupa: {
    acesa: { ...ROUPA.acesa, a: 'A', d: 'c', f: 'F' },
    solto: (e) => cachecol(e, { n: 8 }),
    perna: (e, o, j, pe, giro, longe) => {
      const { t } = e;
      perna(e, o, j, pe, giro, longe, { coxa: 'ssS', alto: 1, r: 1.35, sola: longe ? 'NNN' : 'nnN' });
      // Bermuda larga até o joelho, com uma flor clara
      const b = [o[0] + (j[0] - o[0]) * 0.92, o[1] + (j[1] - o[1]) * 0.92];
      t.parte(capsula(o, b, 2.2, 2.4), longe ? 'fgg' : 'Ffg', { tinta: 'K', cortes: [0.5, -0.3] });
      if (!longe) for (const [x, y] of [[-0.6, 0.4], [0.4, 0.4], [-0.1, 0.9], [-0.1, -0.1]]) t.ponto((o[0] + b[0]) / 2 + x, (o[1] + b[1]) / 2 + y + 0.6, 'c');
      t.ponto(pe[0] + 1, pe[1] - 0.6, 'r'); // a tira do chinelo
    },
    braco(e, o, j, m, longe) { manga(e, o, j, m, longe, { braco: 'ssS', r: 1.25 }); if (longe) CONTROLE.segundo(e, m); },
    arma: CONTROLE.arma,
    tronco(e) {
      const { t, peito: a, quadril: q } = e;
      colete(e, 'cde', 2.9, 3);
      t.parte(capsula([a[0] - 2.4, a[1] + 3.6], [a[0] + 2.8, a[1] + 3.8], 0.6), 'yyz'); // a listra da regata
      t.parte(capsula([q[0] - 2.8, q[1] + 0.6], [q[0] + 2.9, q[1] + 0.6], 0.9), 'Ffg', { tinta: 'K' });
    },
    cabeca(e) {
      const { t, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false });
      // Faixa de pano na testa, com o nó atrás
      t.parte(capsula([x + 2.4, y + 5], [x + 13.6, y + 4], 0.8), 'qrR');
      t.parte(capsula([x + 2.2, y + 5], [x - 0.6, y + 7.4], 0.8, 0.5), 'rRR');
    },
    gola,
  },
};

// ---------------------------------------------------------------- Piloto de kart

const xadrez = (t, forma, claro = 'c', escuro = 'e', l = 2, giro = 0) => t.parte(Object.assign((x, y) => { if (forma(x, y) === null) return null; const [u, v] = [x * cos(giro) + y * sin(giro), y * cos(giro) - x * sin(giro)]; return (floor(u / l) + floor(v / l)) % 2 ? escuro : claro; }, { caixa: forma.caixa }), '', { tinta: 'K' });

const BANDEIRA = nasMaos((t, m, a, longe, lado, e) => {
  const k = eixos(m, a);
  const [x, y] = k.em(0, 11);
  const f = faseDe(e) * 2;
  t.parte(capsula(k.em(0, -2), k.em(0, 12), 0.7), longe ? 'zzz' : 'Yyz', { tinta: 'K' });
  // O pano fica sempre na horizontal, para trás, em quadrados inteiros: assim se lê de longe
  const [x0, y0] = [floor(x) - 8, floor(y) - 1];
  t.parte(Object.assign((px, py) => { const [i, j] = [floor(px) - x0, floor(py) - y0 - Math.round(sin(f + floor((floor(px) - x0) / 2) * 1.1) * 0.6)]; return i < 0 || i > 7 || j < 0 || j > 5 ? null : (floor(i / 2) + floor(j / 2)) % 2 ? 'e' : longe ? 'd' : 'c'; }, { caixa: [x0, y0 - 1, x0 + 9, y0 + 8] }), '', { tinta: 'K' });
  return k.em(0, 12.4);
});

const KART = {
  cores: { c: '#ffffff', d: '#c4cade', e: '#2a2c44', a: '#ffd23c', A: '#fff2a0', B: '#b8801c', o: '#7ad4f0', O: '#d8f8ff', P: '#3a80a8' },
  roupa: {
    acesa: { ...ROUPA.acesa, a: 'A', d: 'c', o: 'O' },
    solto: (e) => cachecol(e),
    perna(e, o, j, pe, giro, longe) {
      perna(e, o, j, pe, giro, longe, { coxa: 'cdd', cano: 'AaB', alto: 0.45, r: 1.75, sola: 'eee' });
      if (!longe) xadrez(e.t, capsula([o[0] - 0.6, o[1] + 0.8], [j[0] - 0.6, j[1]], 0.9), 'd', 'e', 1.5);
    },
    braco(e, o, j, m, longe) { manga(e, o, j, m, longe, { braco: 'cdd', punho: 'cdd', r: 1.6 }); e.t.parte(capsula([j[0] + (m[0] - j[0]) * 0.55, j[1] + (m[1] - j[1]) * 0.55], m, 1.5, 1.4), longe ? 'aBB' : 'AaB', { tinta: 'K' }); if (longe) BANDEIRA.segundo(e, m); },
    arma: BANDEIRA.arma,
    tronco(e) {
      const { t, peito: a, quadril: q } = e;
      t.parte(elipse(q[0], q[1] + 0.8, 3.4, 2), 'cdd', { tinta: 'K' });
      xadrez(t, poligono([[a[0] - 3.4, a[1]], [a[0] + 3.5, a[1]], [q[0] + 3, q[1] + 0.4], [q[0] - 2.9, q[1] + 0.4]]), 'c', 'e', 2);
      t.parte(capsula([a[0] + 1.6, a[1] + 0.6], [q[0] + 1.4, q[1]], 0.6), 'aaa');
      t.parte(capsula([q[0] - 2.8, q[1]], [q[0] + 3, q[1]], 0.8), 'AaB');
    },
    cabeca(e) {
      const { t, p, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false, alto: false });
      // Capacete aberto: a calota, a faixa de xadrez e a viseira erguida
      const casco = elipse(x + 6.6, y + 5, 8.4, 7.8);
      t.parte(Object.assign((px, py) => { const v = casco(px, py); if (v === null || (px > x + 4.6 && py > y + 4.6) || py > y + 10.6) return null; const s = (px - x) * 0.34 + (py - y); return s > 0.4 && s < 3.4 ? ((floor((px - x) / 2) + floor(s / 1.5)) % 2 ? 'e' : 'c') : v; }, { caixa: casco.caixa }), 'AaB', { tinta: 'K', cortes: [0.2, -0.5] });
      const v = Math.max(0, p.mecha ?? 0) * 0.3;
      t.parte(poligono([[x + 4, y + 1.4 - v], [x + 12.4, y - 2.4 - v], [x + 16.4, y + 0.6 - v], [x + 14.8, y + 3.6], [x + 5, y + 4.8]], (px, py) => (px - x + (py - y) < 9 ? 1 : 0)), 'OoP', { tinta: 'K' });
      t.parte(elipse(x + 4.4, y + 7, 1.4, 1.4), 'cdd', { tinta: 'K' });
      t.parte(capsula([x + 5, y + 10.4], [x + 8.6, y + 14], 0.6), 'eee');
    },
    gola,
  },
};

// ---------------------------------------------------------------- Ladrão de Relâmpagos

const GARRAFA = nasMaos((t, m, a, longe, lado, e) => {
  const k = eixos(m, a);
  t.parte(Object.assign((x, y) => {
    const [u, v0] = k.de(x, y); const v = v0 - 0.4;
    const meia = v < 0 || v > 10.4 ? -1 : v < 6.4 ? 2.7 - (v < 0.8 ? 0.6 : 0) : v < 8 ? 2.7 - (v - 6.4) * 1 : 1.2;
    if (abs(u) > meia) return null;
    return v > 8.8 ? 'n' : u < -meia + 1 ? 'O' : u > meia - 0.9 ? 'P' : 'o';
  }, { caixa: [m[0] - 13, m[1] - 13, m[0] + 13, m[1] + 13] }), '', { tinta: 'K' });
  // O raio lá dentro não para quieto
  raiozinho(t, k.em(0.2, 1), k.em(-0.2, 7.4), 4, (floor(faseDe(e) * 1.3) % 2 ? 1 : -1) * 1.3);
  return k.em(0, 11.4);
});

const RELAMPAGOS = {
  cores: { a: '#33304e', A: '#565078', B: '#1d1a30', c: '#8a74d8', d: '#5c46a8', e: '#382a74', o: '#4a6ea8', O: '#c8ecff', P: '#2c3e74', n: '#b8804c', N: '#6e4228', f: '#8a5434', F: '#c08850', g: '#4e2c22' },
  roupa: {
    acesa: { ...ROUPA.acesa, d: 'c', e: 'd', o: 'O', P: 'o' },
    solto(e) {
      capa(e, { alto: 2.6, larga: 6.4, rampa: 'AaB', barra: 'd' });
      cachecol(e, { n: 12, r: 1.25 });
    },
    perna: (e, o, j, pe, giro, longe) => perna(e, o, j, pe, giro, longe, { coxa: 'AaB', cano: 'Ffg', alto: 0.1, r: 1.5 }),
    braco(e, o, j, m, longe) {
      manga(e, o, j, m, longe, { braco: 'AaB', punho: 'Ffg', r: 1.35 });
      if (longe) { GARRAFA.segundo(e, m); return; }
      const [x, y] = o;
      e.t.parte(poligono([[x - 3, y - 2], [x + 2, y - 2], [x + 2.8, y + 3], [x - 0.6, y + 4.4], [x - 4.4, y + 3.2]], (a, b) => (b > y + 2.6 ? 'd' : a < x - 0.8 ? 1 : 0)), 'AaB', { tinta: 'K' });
    },
    arma: GARRAFA.arma,
    tronco(e) {
      const { t, peito: a, quadril: q } = e;
      saia(e, { l0: 3, l1: 3.8, alto: 2.6, rampa: 'Ffg' });
      colete(e, 'AaB');
      // Cinta atravessada com mais duas garrafinhas
      t.parte(capsula([a[0] - 2.4, a[1] + 0.8], [q[0] + 2.4, q[1] - 0.4], 0.75), 'Ffg');
      for (const k of [0.35, 0.72]) { const [x, y] = [a[0] - 2.4 + (q[0] + 4.8 - a[0]) * k, a[1] + 0.8 + (q[1] - 1.2 - a[1]) * k]; t.parte(capsula([x, y - 0.4], [x, y + 1.2], 0.95), 'OoP', { tinta: 'K' }); t.ponto(x, y + 0.6, 'Q'); }
    },
    cabeca(e) {
      const { t, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false, alto: false });
      capuz(t, [x, y], 'AaB', 'ddd', 3);
      // Máscara de couro: cobre a boca e o queixo, e deixa os olhos dourados à vista
      t.parte(poligono([[x + 4.2, y + 11.2], [x + 13.2, y + 11.2], [x + 12.4, y + 13], [x + 9.4, y + 15], [x + 5.6, y + 13.6]], (px, py) => (y + 12.6 - py) * 0.3 + (x + 9 - px) * 0.05), 'Ffg', { tinta: 'K' });
      t.ponto(x + 6, y + 12, 'y'); t.ponto(x + 11.4, y + 12, 'y');
    },
    gola,
  },
};

// ---------------------------------------------------------------- Rei do Fliperama

/** As cores dos botões, na ordem em que piscam. */
const BOTOES = ['r', 'y', 'a', 'f'];
const ALAVANCA = nasMaos((t, m, a, longe) => {
  const k = eixos(m, a);
  t.parte(capsula(k.em(0, -1.6), k.em(0, 7.6), 0.9), longe ? 'zzz' : 'Yyz', { tinta: 'K' });
  t.parte(capsula(k.em(-1.9, 1.6), k.em(1.9, 1.6), 0.8), longe ? 'yzz' : 'Yyz', { tinta: 'K' });
  const [x, y] = k.em(0, 9);
  t.parte(elipse(x, y, 2.7, 2.7), longe ? 'yyz' : 'YyyC'.slice(0, 3), { tinta: 'K', cortes: [0.45, -0.55] });
  t.ponto(x - 1, y - 1.2, 'w');
  return k.em(0, 12);
});

const FLIPERAMA = {
  cores: { a: '#4ad8f0', A: '#c8faff', f: '#6ce07c', c: '#5a4a9c', d: '#372c70', e: '#1f1848', o: '#fff6d8', O: '#ffffff', P: '#c9a45c' },
  roupa: {
    acesa: { ...ROUPA.acesa, d: 'c', e: 'd', y: 'Y' },
    solto(e) {
      const { t, p, quadril: q } = e;
      cachecol(e, { r: 1.3 });
      saia(e, { l0: 3.6, l1: 6.6, alto: 8, rampa: 'cde', barra: 'y' });
      // Uma fileira de luzes na barra do casaco, que correm
      const s = (p.aba ?? 0) * 1.3 + 0.3; const f = floor(faseDe(e) * 1.5);
      for (let i = 0; i < 5; i++) { const k = i / 4; t.ponto(q[0] - 5.8 - s * 1.4 + k * (11 + s), q[1] + 5.4 - s * 0.6 * (1 - k), BOTOES[(((i + f) % 4) + 4) % 4]); }
    },
    perna: (e, o, j, pe, giro, longe) => perna(e, o, j, pe, giro, longe, { coxa: 'dee', cano: 'Yyz', alto: 0.35, r: 1.55 }),
    braco(e, o, j, m, longe) {
      manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 1.55, ombro: 0.7 });
      e.t.parte(elipse(m[0] - (m[0] - j[0]) * 0.32, m[1] - (m[1] - j[1]) * 0.32, 1.8, 1.7), longe ? 'yzz' : 'Yyz', { tinta: 'K' });
      e.t.ponto((o[0] + j[0]) / 2, (o[1] + j[1]) / 2, longe ? 'a' : 'r');
      if (longe) ALAVANCA.segundo(e, m);
    },
    arma: ALAVANCA.arma,
    tronco(e) {
      const { t, p, peito: a, quadril: q } = e;
      colete(e, 'oPP', 2.6, 2.4);
      const s = (p.aba ?? 0) * 1.2;
      t.parte(poligono([[a[0] - 3.8, a[1]], [a[0] + 0.4, a[1]], [q[0] + 0.2, q[1]], [q[0] - 1 - s, q[1] + 6], [q[0] - 4.6 - s * 1.4, q[1] + 6.2 - s * 0.5], [q[0] - 3.4, q[1]]], (x, y) => (q[0] - x) * 0.2 - 0.25 - (y - a[1]) * 0.03), 'cde', { tinta: 'K' });
      t.parte(poligono([[a[0] + 2.2, a[1]], [a[0] + 3.8, a[1] + 0.2], [q[0] + 3.6, q[1] + 4.4], [q[0] + 2, q[1] + 4.6]], 0), 'cde', { tinta: 'K' });
      t.parte(capsula([q[0] - 2.8, q[1] + 0.2], [q[0] + 2.9, q[1] + 0.2], 0.8), 'qrR');
      const f = floor(faseDe(e));
      [[-2.2, 2], [-2, 4.4], [-1.6, 6.6]].forEach(([x, y], i) => t.ponto(a[0] + x, a[1] + y, BOTOES[(((i + f) % 4) + 4) % 4]));
    },
    cabeca(e) {
      const { t, cab: [x, y] } = e;
      pintarCabeca(e, { capuz: false });
      // Coroa: o aro de ouro, quatro pontas e um botão aceso em cada uma
      const v = Math.max(-0.6, e.p.mecha ?? 0) * 0.3;
      const base = [[x + 1.6 - v, y + 1.4], [x + 13, y - 0.4]];
      t.parte(poligono([[x + 1.4 - v, y + 2.4], [x + 0.6 - v, y - 4.4], [x + 3.8 - v, y - 1.2], [x + 4.8 - v, y - 6], [x + 7.4 - v, y - 1.8], [x + 9.4 - v, y - 6.6], [x + 10.8 - v, y - 2], [x + 14 - v, y - 5.4], [x + 13.4, y + 0.6]], (px, py) => (x + 7 - px) * 0.1 + (y - 2 - py) * 0.1), 'Yyz', { tinta: 'K', cortes: [0.3, -0.45] });
      t.parte(capsula(...base, 0.9), 'yyz');
      const f = floor(faseDe(e) * 1.5);
      [[0.8, -4.6], [4.8, -6.4], [9.4, -7], [13.8, -5.8]].forEach(([dx, dy], i) => t.parte(elipse(x + dx - v, y + dy, 1.25, 1.25), ['w' + BOTOES[(((i + f) % 4) + 4) % 4] + BOTOES[(((i + f) % 4) + 4) % 4]][0], { tinta: 'K', cortes: [0.6, -0.9] }));
    },
    gola,
  },
};

export const SKINS_DE_RAI = { folga: FOLGA, kart: KART, relampagos: RELAMPAGOS, fliperama: FLIPERAMA };

// O que a skin não muda, ela herda da roupa de sempre.
for (const s of Object.values(SKINS_DE_RAI)) s.roupa = { ...ROUPA, luzes: acender, ...s.roupa };
