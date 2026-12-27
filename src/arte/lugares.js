// Santuários, escadaria e efeitos pequenos, em matrizes de letras da paleta.
import { Tela, capsula, elipse, poligono } from './boneco.js';

const { abs, sin, cos, hypot, floor, sqrt } = Math;
const nova = (l, a) => Array.from({ length: a }, () => Array(l).fill('.'));

function pintado(l, a, fn) {
  const m = nova(l, a);
  for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) { const c = fn(x, y); if (c) m[y][x] = c; }
  return m;
}

/** Baú de madeira e ferro. Selado: correntes e uma runa acesa. Aberto: cheio de luz. */
function bau(selado) {
  const t = new Tela(46, 40);
  const madeira = (x0, x1, y0, y1) => (x, y) => (x > x0 && x < x1 && y > y0 && y < y1 ? (y < y0 + 1.6 ? 1 : floor(y - y0) % 5 === 4 ? -1 : x > x1 - 4 ? -1 : 0) : null);
  if (!selado) {
    t.parte(poligono([[7, 19], [11, 5], [35, 5], [39, 19]], (x, y) => (y < 7 ? 1 : floor(y) % 5 === 4 ? -1 : 0)), 'nNk', { tinta: 'K' });
    for (const x of [10, 23, 36]) t.parte(capsula([x, 18], [23 + (x - 23) * 0.86, 6], 1.7), 'yzN', { tinta: 'K' });
    t.parte(elipse(23, 20, 14.5, 5), 'YYF', { tinta: 'K' });
    for (const [x, y, c] of [[14, 19, 'y'], [18, 17, 'w'], [23, 18, 'y'], [28, 16.6, 'w'], [32, 19, 'y'], [21, 20, 'z'], [27, 20, 'z']]) t.parte(elipse(x, y, 2.1, 1.7), c === 'w' ? 'wYy' : 'Yyz');
  } else {
    t.parte((x, y) => { const h = 20 - y; const m = 17 * sqrt(Math.max(0, 1 - (h / 13) ** 2.6)); return h > 0 && h < 13 && abs(x - 23) < m ? (h > 10 ? 1 : floor(h) % 5 === 4 ? -1 : x > 34 ? -1 : 0) : null; }, 'nNk', { tinta: 'K' });
    for (const x of [9.6, 36.4]) t.parte((px, py) => (abs(px - x) < 2 && py > 11.4 && py < 20 ? (px < x ? 1 : 0) : null), 'yzN', { tinta: 'K' });
  }
  t.parte(madeira(6, 40, 20, 36), 'nNk', { tinta: 'K' });
  for (const x of [8, 38]) t.parte((px, py) => (abs(px - x) < 2.4 && py > 20 && py < 36 ? (px < x ? 1 : 0) : null), 'yzN', { tinta: 'K' });
  t.parte((x, y) => (x > 6 && x < 40 && y > 19 && y < 22 ? (x < 23 ? 1 : 0) : null), 'yzN', { tinta: 'K' });
  if (selado) {
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) t.parte(elipse(23 + s * i * 2.6, 23.6 - s * i * 1.7 + (s < 0 ? 0 : 0), 1.8, 1.3), i % 2 ? 'φχψ' : 'χψψ', { tinta: 'K' });
    for (const s of [-1, 1]) for (let i = 1; i < 6; i++) t.parte(elipse(23 + s * i * 2.6, 23.6 + s * i * 1.9, 1.8, 1.3), i % 2 ? 'φχψ' : 'χψψ', { tinta: 'K' });
    t.parte(elipse(23, 24, 5.4, 5.4), 'φχψ', { tinta: 'K' }); t.parte(elipse(23, 24, 3.7, 3.7), 'UUZ');
    for (const [x, y] of [[23, 21], [23, 22], [23, 23], [23, 24], [23, 25], [23, 26], [24, 22], [25, 23], [22, 25], [21, 24]]) t.ponto(x, y, 'M');
  } else { t.parte(elipse(23, 23.4, 2.8, 3), 'yzN', { tinta: 'K' }); t.ponto(23, 23, 'K'); t.ponto(23, 24, 'K'); }
  return t.contornar().m;
}

/** Fonte de pedra com água que brilha. */
function fonte() {
  const t = new Tela(44, 44);
  t.parte((x, y) => (y > 35 && y < 41 && abs(x - 22) < 11 ? (x < 16 ? 1 : x > 28 ? -1 : 0) : null), 'αβγ');
  t.parte(poligono([[5, 26], [39, 26], [33, 37], [11, 37]], (x) => (x < 12 ? 1 : x > 31 ? -1 : 0)), 'αβγ', { tinta: 'K' });
  t.parte(elipse(22, 26, 18.5, 6), 'αβγ', { tinta: 'K', cortes: [0.2, -0.5] });
  t.parte(elipse(22, 26, 15.6, 4.2), 'Aad', { cortes: [0.3, -0.5] });
  t.parte(capsula([22, 26], [22, 13], 3.4, 2.4), 'αβγ', { tinta: 'K' });
  t.parte(elipse(22, 12.6, 9, 3.4), 'αβγ', { tinta: 'K', cortes: [0.2, -0.5] });
  t.parte(elipse(22, 12, 6.8, 2), 'Aaa');
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const x = 22 + s * (7 + i * 0.35); t.ponto(x, 13.4 + i, i % 4 === 3 ? 'w' : 'A'); if (i > 1) t.ponto(x - s, 13.4 + i, 'a'); }
  t.parte(poligono([[22, 2], [25.4, 7], [22, 12], [18.6, 7]], (x) => (x < 22 ? 1 : 0)), 'wAa', { tinta: 'K' });
  for (const [x, y] of [[12, 26], [16, 28], [28, 27], [32, 25], [23, 28.4]]) t.ponto(x, y, 'w');
  for (let i = 0; i < 9; i++) for (let k = 0; k < 1 + abs(sin(i * 2)) * 4; k++) t.ponto(27 + i, 29.6 + k, k < 1 ? 'ε' : 'ζ');
  return t.contornar().m;
}

/** Altar Proibido: mesa de pedra negra, livro aberto e duas chamas verdes. */
function altar() {
  const t = new Tela(46, 46);
  t.parte(poligono([[4, 38], [42, 38], [44, 43], [2, 43]], (x) => (x < 14 ? 1 : x > 34 ? -1 : 0)), 'γδX', { tinta: 'K' });
  t.parte(poligono([[10, 25], [36, 25], [34, 38], [12, 38]], (x, y) => (x < 15 ? 1 : x > 31 || y > 35 ? -1 : 0)), 'γδX', { tinta: 'K' });
  t.parte(poligono([[4, 20], [42, 20], [39, 26], [7, 26]], (x, y) => (y < 21.8 ? 1 : x > 33 ? -1 : 0)), 'βγδ', { tinta: 'K' });
  // Runa acesa na frente da mesa
  for (const [x, y] of [[23, 28], [22, 29], [24, 29], [21, 30], [25, 30], [22, 31], [24, 31], [23, 32], [23, 33], [23, 34], [21, 34], [25, 34]]) t.ponto(x, y, y < 31 ? 'η' : 'θ');
  // Livro aberto
  t.parte(poligono([[12, 15], [22, 17], [22, 22], [11, 20]], (x, y) => (y < 17 ? 1 : 0)), 'tБД', { tinta: 'K' });
  t.parte(poligono([[34, 15], [24, 17], [24, 22], [35, 20]], (x, y) => (y < 17 ? 1 : -1)), 'tБД', { tinta: 'K' });
  for (const [x0, x1, y] of [[14, 19, 18], [15, 20, 20], [27, 32, 18], [26, 31, 20]]) for (let x = x0; x <= x1; x++) if ((x * 7 + y) % 4) t.ponto(x, y, 'Ж');
  // Chamas de bruxa nas pontas
  for (const x0 of [6.5, 39.5]) {
    t.parte((x, y) => { const h = 20 - y; const m = 3.7 * sqrt(Math.max(0, h / 5)) * Math.max(0, 1 - h / 15); return h > 0 && h < 15 && abs(x - x0 - sin(h * 0.7) * 0.8) < m ? (abs(x - x0) < m * 0.4 && h < 8 ? 1 : h > 9 ? -1 : 0) : null; }, 'Lθe');
  }
  return t.contornar().m;
}

/** Portal de pedra com degraus que sobem para a luz. */
function escadaria() {
  const t = new Tela(66, 68);
  const arco = (x, y, r) => abs(x - 33) < r && y < 62 && (y > 32 || hypot(x - 33, (y - 32) * 0.92) < r);
  t.parte((x, y) => {
    if (!arco(x, y, 26) || arco(x, y, 17.5)) return null;
    const a = y > 32 ? floor(y / 7.5) : floor((Math.atan2(y - 32, x - 33) + 3.2) * 4.2); const junta = y > 32 ? y % 7.5 < 1 : ((Math.atan2(y - 32, x - 33) + 3.2) * 4.2) % 1 < 0.1;
    if (junta) return 'δ';
    const lado = x < 33 ? 0 : 1; const claro = ((sin(a * 7.7 + lado * 3) * 99) % 1 + 1) % 1;
    return abs(x - 33) > 24 && lado ? 'γ' : claro > 0.62 ? 'α' : claro < 0.2 ? 'γ' : 'β';
  }, 'αβγ');
  t.parte((x, y) => {
    if (!arco(x, y, 17.5)) return null;
    // Degraus: mais claros e estreitos no alto
    const n = floor((62 - y) / 5); const meia = 17.5 - n * 1.5; const topo = (62 - y) % 5 > 3.7;
    if (n < 7 && abs(x - 33) < meia) return n > 4 ? (topo ? 'w' : 'Y') : n > 2 ? (topo ? 'Y' : 'z') : topo ? 'α' : 'γ';
    const d = hypot(x - 33, (y - 24) * 0.9);
    return d < 7 ? 'w' : d < 11 ? 'Y' : d < 15 ? 'F' : 'z';
  }, 'αβγ', { tinta: 'K' });
  // Pedra-chave com a runa da subida, e musgo
  t.parte(poligono([[27, 3], [39, 3], [37, 15], [29, 15]], (x) => (x < 31 ? 1 : x > 35 ? -1 : 0)), 'αβγ', { tinta: 'K' });
  for (const [x, y] of [[33, 6], [32, 7], [34, 7], [31, 8], [35, 8], [33, 9], [32, 10], [34, 10], [33, 11]]) t.ponto(x, y, 'x');
  for (const [x0, y0, l] of [[7, 40, 7], [49, 26, 9], [50, 54, 8]]) for (let i = 0; i < l; i++) for (let k = 0; k < 2 + abs(sin(i * 1.6)) * 5; k++) t.ponto(x0 + i, y0 + k, k < 1 ? 'ε' : 'ζ');
  t.parte((x, y) => (y > 61 && y < 66 && abs(x - 33) < 30 ? (y < 62.6 ? 1 : x > 50 ? -1 : 0) : null), 'αβγ', { tinta: 'K' });
  return t.contornar().m;
}

const laminaDeVento = () => pintado(14, 17, (x, y) => {
  const fora = hypot(x - 4, y - 8);
  if (fora > 8.6 || hypot(x + 1, y - 8) < 9.2) return null;
  return fora > 7.4 ? 'w' : fora > 6 ? 'W' : 'B';
});

const bolha = () => pintado(32, 32, (x, y) => {
  const d = hypot(x - 15.5, y - 15.5);
  if (d > 15.4) return null;
  if (d > 14) return (Math.atan2(y - 15.5, x - 15.5) * 6) % 2 > -1.6 ? 'I' : 'i';
  if (d > 10.5 && d < 12 && x < 13 && y < 13) return 'w';
  return null;
});

/** Feitiço inimigo: estrela de magia rosa. */
const feitico = () => pintado(11, 11, (x, y) => {
  const dx = x - 5; const dy = y - 5; const d = hypot(dx, dy);
  if (d > 4.9 + 0.6 * cos(Math.atan2(dy, dx) * 4)) return null;
  return d > 3.9 ? '6' : d > 2.2 ? '4' : d > 1.1 ? '5' : 'w';
});

export const quadrosDosLugares = () => ({
  santuario_bau: bau(true), santuario_fonte: fonte(), santuario_altar: altar(), premio_bau: bau(false), premio_fonte: fonte(), escadaria: escadaria(),
  lamina_vento: laminaDeVento(), bolha: bolha(), feitico: feitico(),
});
