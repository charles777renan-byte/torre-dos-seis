// Estilo 5. Página de mangá: quadros em preto e branco, e a cor só aparece no que você escolhe.
import { k, L, A, ret, poli, disco, elipse, linha, alfa, img, asahi, parada, tx, larguraDe, textura, camada, pintar, recortar, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const P = { papel: '#f6f2ea', tinta: '#16131f', meio: '#8d8894', verm: '#e8283c' };
const COR = { fogo: ['#ff8a3c', '#ffd35c'], sangue: ['#e0486c', '#ffb0bc'], agua: ['#3a96e0', '#b8ecff'], tempo: ['#8a98c8', '#e8eeff'] };
const reticula = (x, y, l, a, fn, cor = P.tinta) => { for (let j = 0; j < a; j += 4) for (let i = (j / 4) % 2 ? 2 : 0; i < l; i += 4) { const r = fn(i / l, j / a); if (r > 0.2) { if (r < 0.9) ret(x + i, y + j, 1, 1, cor); else if (r < 1.6) ret(x + i, y + j, 2, 2, cor); else disco(x + i + 1, y + j + 1, r - 0.6, cor); } } };
/** Quadro: borda grossa, conteúdo recortado dentro. */
function quadro(pontos, cor, fn) { poli(pontos, P.tinta); const cx = pontos.reduce((s, p) => s + p[0], 0) / pontos.length; const cy = pontos.reduce((s, p) => s + p[1], 0) / pontos.length; const d = pontos.map(([x, y]) => [x + Math.sign(cx - x) * 3, y + Math.sign(cy - y) * 3]); poli(d, cor); if (fn) recortar(d, fn); }
const caixa = (x, y, l, a, cor, fn) => quadro([[x, y], [x + l, y], [x + l, y + a], [x, y + a]], cor, fn);
/** Linhas de velocidade saindo de um ponto. */
function foco_(cx, cy, r0, r1, cor, n = 64, t = 0) { for (let i = 0; i < n; i++) { const g = (i / n) * 6.283 + ((i * 7) % 5) * 0.02; const f = r0 + ((i * 53 + Math.floor(t * 8) * 17) % 34); const w = 0.012 + ((i * 31) % 7) * 0.004; poli([[cx + Math.cos(g) * f, cy + Math.sin(g) * f], [cx + Math.cos(g - w) * r1, cy + Math.sin(g - w) * r1], [cx + Math.cos(g + w) * r1, cy + Math.sin(g + w) * r1]], cor); } }
function balao(cx, cy, rx, ry, bico) { const [bx, by] = bico; const base = (d) => poli([[cx - 12 + d + (bx - cx) * 0.25, cy], [cx + 12 - d + (bx - cx) * 0.25, cy], [bx, by]], d ? '#ffffff' : P.tinta); elipse(cx, cy, rx + 2, ry + 2, P.tinta); base(0); elipse(cx, cy, rx, ry, '#ffffff'); base(3); }
function estouro(cx, cy, r, cor, n = 14, borda = 4) { const f = (d) => Array.from({ length: n * 2 }, (_, i) => { const g = (i / (n * 2)) * 6.283; const q = (i % 2 ? r * 0.68 : r * (0.92 + ((i * 13) % 5) * 0.05)) + d; return [cx + Math.cos(g) * q * 1.5, cy + Math.sin(g) * q]; }); poli(f(borda), P.tinta); poli(f(0), cor); }
const grisalho = () => camada('m-torre', () => { const p = textura('paisagem').getContext('2d').getImageData(0, 0, L, A); const T = [[22, 19, 31], [74, 69, 82], [141, 136, 148], [207, 202, 210], [255, 255, 255]]; for (let i = 0; i < p.data.length; i += 4) { const v = (p.data[i] * 0.3 + p.data[i + 1] * 0.59 + p.data[i + 2] * 0.11) / 256; const x = (i / 4) % L; const y = Math.floor(i / 4 / L); const q = Math.min(4, Math.floor(v * 6.4 + ((x + y) % 2) * 0.5)); p.data.set(T[q], i); } k.putImageData(p, 0, 0); });

const MENU = [['Subir a torre', 'escadaria'], ['Arsenal', 'peca_forja'], ['Grimório', 'icone_arcoIris'], ['Opções', 'icone_ampulheta']];
function titulo(t, foco) {
  ret(0, 0, L, A, P.papel);
  quadro([[10, 10], [372, 10], [340, 122], [10, 122]], P.tinta, () => { foco_(330, 140, 60, 460, '#ffffff', 40); poli([[20, 30], [316, 24], [300, 108], [24, 112]], P.tinta); });
  tx('Torre', 30, 14, { e: 4, cor: '#ffffff' }); tx('dos Seis', 84, 62, { e: 4, cor: P.verm });
  quadro([[382, 10], [630, 10], [630, 350], [312, 350]], '#ffffff', () => { foco_(500, 190, 96, 460, P.tinta, 90, t); asahi(494, 410, 6, parada(t)); });
  quadro([[10, 132], [337, 132], [317, 202], [10, 202]], '#ffffff', () => k.drawImage(grisalho(), 300, 10, 330, 72, 8, 130, 330, 72));
  MENU.forEach(([s, ic], i) => { const f = i === foco; const x = 10 + (i % 2) * 148; const y = 212 + Math.floor(i / 2) * 71; const l = i % 2 ? (i === 1 ? 154 : 134) : 140; quadro([[x, y], [x + l + (i % 2 ? 0 : 0), y], [x + l - (i % 2 ? 20 : 0), y + 66], [x, y + 66]], f ? P.verm : '#ffffff', () => { if (f) reticula(x, y + 26, l, 42, (u, v) => v * 2.4, '#a81434'); else reticula(x, y + 36, l, 30, (u, v) => v * 1.6, P.meio); }); if (ic === 'escadaria') img(ic, x + 32, y + 33, { cor: f ? null : 'cinza' }); else img(ic, x + (i === 2 ? 116 : 104), y + 44, { e: 2, cor: f ? null : 'cinza' }); if (i) tx(s, x + 12, y + 3, { e: s.length > 7 ? 2 : 2, cor: f ? '#ffffff' : P.tinta }); else { tx('Subir', x + 62, y + 6, { e: 2, cor: f ? '#ffffff' : P.tinta }); tx('a torre', x + 58, y + 30, { e: 2, cor: f ? '#ffffff' : P.tinta }); } });
}

function preparo(t, foco) {
  ret(0, 0, L, A, P.papel);
  PECAS.forEach((p, i) => { const f = foco === i; const y = 10 + i * 82; quadro([[10, y], [170 - i * 8, y], [162 - i * 8, y + 76], [10, y + 76]], f ? '#ffe08a' : '#ffffff', () => { if (f) foco_(76, y + 38, 38, 200, '#ff9a3c', 36, t); else reticula(10, y + 30, 160, 46, (u, v) => v * 1.7, P.meio); }); img(p.icone, 80, y + 38, { e: 3, cor: f ? null : 'cinza' }); });
  quadro([[180, 10], [436, 10], [420, 256], [156, 256]], '#ffffff', () => { reticula(156, 10, 280, 246, (u, v) => 2.2 - v * 2.6); foco_(300, 200, 110, 380, P.tinta, 46); asahi(270, 330, 6, parada(t)); });
  HABILIDADES.forEach((h, i) => { const f = foco === 3 + i; const usa = i === 0; const x = (i % 2 ? 540 : 446) - Math.floor(i / 2) * 6; const y = 10 + Math.floor(i / 2) * 84; caixa(x, y, i % 2 ? 90 + Math.floor(i / 2) * 6 : 88, 78, f ? '#ffe08a' : usa ? P.tinta : '#ffffff', () => { if (!f && !usa) reticula(x, y + 34, 100, 46, (u, v) => v * 1.7, P.meio); }); img(h.icone, x + 45, y + 40, { e: 3, cor: f || usa ? null : 'cinza' }); });
  const item = foco < 3 ? PECAS[foco] : foco < 7 ? HABILIDADES[foco - 3] : { nome: 'Vamos subir!', texto: 'A torre não vai se vencer sozinha.' };
  balao(268, 302, 252, 48, [340, 226]); tx(item.nome, 268, 262, { e: 2, o: 0.5, cor: P.tinta }); tx(item.ganha ?? item.texto, 268, 294, { o: 0.5, cor: P.tinta }); if (item.paga) tx(item.paga, 268, 312, { o: 0.5, cor: P.verm });
  const f = foco === 7; estouro(552, 268, 62 + (f ? 3 : 0), f ? '#ffe08a' : P.verm); tx('Subir!', 552, 240, { e: 4, o: 0.5, cor: f ? P.verm : '#ffffff', contorno: P.tinta });
  tx('Setas: escolher   Enter: trocar', 546, 342, { o: 0.5, cor: P.tinta });
}

function partida(t) {
  luta(t);
  quadro([[8, 316], [250, 316], [238, 352], [8, 352]], '#ffffff', () => {}); recortar([[11, 319], [54, 319], [46, 349], [11, 349]], () => { ret(8, 316, 50, 36, '#ffe08a'); asahi(30, 394, 2, 'asahi_parada_0'); }); linha(55, 317, 45, 351, P.tinta, 3);
  tx('72', 60, 317, { e: 2, cor: P.tinta }); ret(94, 325, 138, 12, P.tinta); ret(96, 327, 134, 8, '#ffffff'); ret(96, 327, 97, 8, P.verm); for (let i = 0; i < 9; i++) linha(196 + i * 4, 334, 200 + i * 4, 327, P.meio); ret(94, 341, 130, 5, P.tinta); ret(95, 342, 84, 3, '#3a96e0');
  quadro([[8, 8], [168, 8], [156, 40], [8, 40]], '#ffffff'); tx('Andar 1', 18, 9, { e: 2, cor: P.tinta }); tx('03:42', 100, 9, { e: 2, cor: P.verm });
  PODERES.forEach((p, i) => { const x = 444 + i * 37; caixa(x, 314, 35, 38, p ? COR[p[0].slice(6)][0] : '#ffffff', () => { if (p) reticula(x, 334, 35, 18, (u, v) => v * 2, P.tinta); else for (let q = -4; q < 5; q++) linha(x + q * 9, 352, x + q * 9 + 38, 314, P.meio); }); if (p) { img(p[0], x + 17, 328); tx(String(p[1]), x + 31, 337, { o: 1, contorno: P.tinta }); } });
  caixa(594, 304, 38, 48, P.tinta); img('icone_pulsoArcano', 613, 328);
  quadro([[508, 8], [632, 8], [632, 34], [500, 34]], '#ffffff'); tx('Chefe em 1:18', 624, 14, { o: 1, cor: P.tinta });
  // O golpe forte vira onomatopeia
  estouro(462, 232, 22, '#ffe08a', 12, 3); tx('64!', 462, 219, { e: 2, o: 0.5, cor: P.verm, contorno: '#ffffff' });
}

function cartas(t, foco) {
  ret(0, 0, L, A, P.papel); let x = 10; const larg = CARTAS.map((c, i) => (i === foco ? 292 : 152));
  CARTAS.forEach((c, i) => {
    const f = i === foco; const l = larg[i]; const a = i ? 24 : 0; const b = i < 2 ? 24 : 0; const [m, cl] = COR[c.elemento]; const cx = x + l / 2 - (i === 0 ? 0 : 0) + (a - b) / 4;
    quadro([[x + a, 10], [x + l + (b ? b : 0), 10], [x + l, 262], [x, 262]].map(([px, py]) => [px, py]), f ? cl : '#ffffff', () => { if (f) { foco_(cx, 118, 66, 400, m, 70, t); reticula(x, 170, l + 30, 92, (u, v) => v * 2.6, m); } else reticula(x, 10, l + 30, 252, (u, v) => Math.abs(v - 0.5) * 3.4 - 0.2, P.meio); });
    if (f) { disco(cx, 118, 54, P.tinta); disco(cx, 118, 51, '#ffffff'); } else { disco(cx, 118, 36, P.tinta); disco(cx, 118, 33, '#ffffff'); }
    img(c.icone, cx, 118, { e: f ? 4 : 3, cor: f ? null : 'cinza' });
    if (!f) { ret(x + 8, 206, l - 8, 34, P.tinta); ret(x + 10, 208, l - 12, 30, '#ffffff'); tx(c.nome, x + l / 2, 210, { o: 0.5, cor: P.tinta }); tx(c.antes ? `Nível ${c.depois}` : 'Nova', x + l / 2, 223, { o: 0.5, cor: P.verm }); } else { estouro(cx + 88, 48, 27, P.verm, 12, 3); tx(c.antes ? `Nível ${c.depois}!` : 'Nova!', cx + 88, 34, { e: 2, o: 0.5, cor: '#ffffff', contorno: P.tinta }); const w = larguraDe(c.nome, 2) + 24; ret(cx - w / 2 - 3, 201, w + 6, 40, P.tinta); ret(cx - w / 2, 204, w, 34, '#ffffff'); tx(c.nome, cx, 207, { e: 2, o: 0.5, cor: P.tinta }); }
    x += l + 12;
  });
  const c = CARTAS[foco]; caixa(10, 272, 470, 56, '#ffffff'); tx(c.texto, 24, 280, { cor: P.tinta }); img(c.leva, 32, 309); tx(`Abre caminho para ${c.fusao}`, 48, 302, { cor: P.verm });
  caixa(488, 272, 142, 78, '#ffe08a', () => { reticula(488, 300, 142, 50, (u, v) => v * 2, '#ff9a3c'); asahi(552, 400, 4, `asahi_magia_${Math.floor(t * 5) % 4}`); });
  tx('Enter: escolher   R: outras três   B: banir   F: seguir a fusão', 12, 335, { cor: P.tinta });
}

export const manga = {
  nome: 'Página de mangá', frase: 'Quadros em preto e branco com retícula. A cor só aparece no que você escolhe, e Asahi explica tudo em balões.',
  telas: [
    { desenhar: titulo, n: 4, linha: 2, zona: (i) => [10 + (i % 2) * 148, 212 + Math.floor(i / 2) * 71, 140, 66] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => (i < 3 ? [10, 10 + i * 82, 150, 76] : i < 7 ? [(i - 3) % 2 ? 540 : 446, 10 + Math.floor((i - 3) / 2) * 84, 88, 78] : [470, 215, 160, 110]) },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i, f) => [10 + i * 164 + (i > f ? 140 : 0), 10, i === f ? 292 : 152, 252] },
  ],
};
