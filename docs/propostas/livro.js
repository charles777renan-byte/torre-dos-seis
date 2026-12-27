// Proposta 2. O livro vivo: a interface é o pergaminho que Asahi carrega, escrito e ilustrado à mão.
import { k, L, A, ret, poli, disco, aro, luz, alfa, img, asahi, parada, tx, larguraDe, pintar, camada, recortar, semente, textura, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const P = { folha: '#e9d3a1', clara: '#f4e4bd', sombra: '#d2b47c', dobra: '#b08c58', tinta: '#2b2140', rubro: '#a81434', ouro: '#c98a2c', azul: '#2c4aa0', fraca: '#7a5f48' };
const TOM = { fogo: ['#8a2a20', '#d8602c', '#ffc23c'], sangue: ['#5a1434', '#a82c50', '#ff9a94'], agua: ['#1f3274', '#3a78c0', '#9fe0f0'] };

function folha(x, y, l, a, n = 1) {
  const r = semente(n); ret(x, y, l, a, P.folha);
  for (let i = 0; i < (l * a) / 260; i++) ret(x + r() * (l - 6), y + r() * a, 1 + r() * 5, 1, r() < 0.5 ? P.clara : '#dec48c');
  for (let i = 0; i < 4; i++) alfa(0.35, () => { ret(x + i, y, 1, a, P.dobra); ret(x + l - 1 - i, y, 1, a, P.dobra); ret(x, y + i, l, 1, P.dobra); ret(x, y + a - 1 - i, l, 1, P.dobra); });
}
function mesa() { ret(0, 0, L, A, '#3a2430'); const r = semente(4); for (let y = 0; y < A; y += 40) { ret(0, y, L, 2, '#24161f'); ret(0, y + 2, L, 1, '#5a3a40'); for (let i = 0; i < 16; i++) ret(r() * L, y + 6 + r() * 30, 20 + r() * 80, 1, r() < 0.5 ? '#2e1c28' : '#472d38'); } }
/** Livro aberto: capa, bordas das folhas, duas páginas que descem para a dobra. */
function aberto() {
  mesa(); poli([[14, 16], [626, 16], [634, 352], [6, 352]], '#1a1018'); ret(12, 10, 616, 336, '#7a1c30'); ret(14, 12, 612, 332, '#a81434'); ret(18, 14, 604, 328, P.dobra);
  for (let i = 0; i < 5; i++) { ret(19 + i, 15, 1, 326, i % 2 ? P.sombra : P.clara); ret(620 - i, 15, 1, 326, i % 2 ? P.sombra : P.clara); }
  folha(24, 14, 296, 326, 3); folha(320, 14, 296, 326, 8);
  for (let i = 0; i < 26; i++) alfa(0.55 * (1 - i / 26), () => { ret(319 - i, 14, 1, 326, '#8a6438'); ret(320 + i, 14, 1, 326, '#8a6438'); });
}
/** Moldura de iluminura: filete, ramos e folhas de ouro nos cantos. */
function moldura(x, y, l, a, cor = P.rubro) {
  for (const [d, c] of [[0, P.tinta], [1, P.ouro], [3, P.tinta]]) { ret(x + d, y + d, l - d * 2, 1, c); ret(x + d, y + a - 1 - d, l - d * 2, 1, c); ret(x + d, y + d, 1, a - d * 2, c); ret(x + l - 1 - d, y + d, 1, a - d * 2, c); }
  ret(x + 2, y + 1, l - 4, 1, P.ouro);
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + l, y, -1, 1], [x, y + a, 1, -1], [x + l, y + a, -1, -1]]) {
    disco(cx, cy, 5, P.tinta); disco(cx, cy, 4, cor); disco(cx, cy, 1, '#ffd35c');
    for (let i = 1; i < 5; i++) { disco(cx + sx * (6 + i * 7), cy - sy * (i % 2 ? 3 : -1), 2, i % 2 ? P.azul : P.ouro); disco(cx - sx * (i % 2 ? 3 : -1), cy + sy * (6 + i * 7), 2, i % 2 ? P.ouro : cor); }
  }
}
function capitular(letra, x, y, t = 44, cor = P.azul) { ret(x, y, t, t, P.tinta); ret(x + 1, y + 1, t - 2, t - 2, P.ouro); ret(x + 3, y + 3, t - 6, t - 6, cor); for (let i = 0; i < 6; i++) { aro(x + t / 2, y + t / 2, 6 + i * 4 > t / 2 - 4 ? t / 2 - 5 : 6 + i * 4, i % 2 ? '#4a74d8' : '#1f3274'); } tx(letra, x + t / 2, y - 4, { e: 4, o: 0.5, cor: '#ffd35c', contorno: P.tinta }); }
function selo(x, y, t, s, foco) { const r = 27 + (foco ? 2 : 0); for (let i = 0; i < 9; i++) disco(x + Math.cos(i * 0.7) * (r - 5), y + Math.sin(i * 0.7) * (r - 5), 8 + (i % 3), '#7a0c26'); disco(x, y, r - 1, '#a81434'); disco(x - 1, y - 1, r - 5, foco ? '#e8283c' : '#c01c36'); aro(x, y, r - 7, '#7a0c26'); tx(s, x, y - 14, { e: 2, o: 0.5, cor: '#ffd9c8', contorno: '#7a0c26' }); }
const fita = (y, s, ativa, cor) => { poli([[614, y], [638, y], [632, y + 13], [638, y + 26], [614, y + 26]], ativa ? '#e8283c' : cor); img(s, 624, y + 13); };
const teclas = (s, x, y, o = 0) => tx(s, x, y, { cor: P.fraca, o });

const INDICE = [['Subir a torre', 'andar 1'], ['Arsenal', '13 peças'], ['Grimório', '45 fusões'], ['Opções', '']];
function titulo(t, foco) {
  pintar('t2', () => {
    aberto();
    recortar([[44, 38], [300, 38], [300, 300], [44, 300]], () => k.drawImage(textura('paisagem'), 380, 60, 256, 262, 44, 38, 256, 262));
    moldura(42, 36, 260, 266);
    tx('A torre de Valdória, vista da vila.', 172, 312, { o: 0.5, cor: P.fraca });
    capitular('T', 350, 40, 56);
    tx('orre', 412, 40, { e: 4, cor: P.rubro }); tx('dos Seis', 412, 82, { e: 2, cor: P.tinta });
    tx('Seis heróis entraram. A última carrega as páginas dos outros.', 352, 116, { cor: P.tinta, l: 236 });
  });
  asahi(96, 298, 2, parada(t));
  INDICE.forEach(([s, d], i) => { const f = i === foco; const y = 158 + i * 38; if (f) { poli([[346, y + 24], [592, y + 22], [596, y + 27], [350, y + 29]], '#e8b04a'); img('seta', 344, y + 13, { cor: P.rubro }); } const l = larguraDe(s, 2); tx(s, 356, y, { e: 2, cor: f ? P.rubro : P.tinta }); if (d) { for (let x = 362 + l; x < 590 - larguraDe(d); x += 5) ret(x, y + 18, 1, 1, P.fraca); tx(d, 594, y + 9, { o: 1, cor: P.fraca }); } });
  teclas('Setas: escolher    Enter: abrir', 472, 318, 0.5);
}

function preparo(t, foco) {
  pintar('p2', () => {
    aberto(); tx('Quem sobe', 48, 24, { e: 2, cor: P.rubro }); tx('O feitiço de abertura', 346, 24, { e: 2, cor: P.rubro });
    // Círculo de estudo atrás de Asahi, como numa prancha de anatomia
    for (const [r, n] of [[86, 1], [82, 3], [60, 2]]) aro(150, 190, r, '#c0a068', n); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; ret(150 + Math.cos(a) * 71, 190 + Math.sin(a) * 71, 3, 3, '#c0a068'); }
  });
  const f = Math.min(foco, 7);
  asahi(150, 262, 4, parada(t));
  [[232, 84, 178, 150], [232, 160, 132, 196], [232, 236, 160, 222]].forEach(([x, y, ax, ay], i) => { const a = f === i; const c = a ? P.rubro : P.fraca; const n = 26; for (let q = 0; q <= n; q++) ret(ax + ((x - ax) * q) / n, ay + ((y - ay) * q) / n, 2, 1, c); disco(ax, ay, 2, c); ret(x, y - 26, 56, 52, P.tinta); ret(x + 1, y - 25, 54, 50, a ? '#ffd35c' : P.clara); ret(x + 3, y - 23, 50, 46, P.folha); img(PECAS[i].icone, x + 28, y, { e: 2 }); });
  HABILIDADES.forEach((h, i) => { const a = f === 3 + i; const x = 350 + i * 63; ret(x, 58, 54, 54, P.tinta); ret(x + 1, 59, 52, 52, a ? '#ffd35c' : i === 0 ? P.rubro : P.clara); ret(x + 4, 62, 46, 46, i === 0 ? '#2b2f56' : '#5a5068'); img(h.icone, x + 27, 85, { e: 2, a: i === 0 || a ? 1 : 0.7 }); });
  const item = f < 3 ? PECAS[f] : f < 7 ? HABILIDADES[f - 3] : { nome: 'Romper o selo', texto: 'A subida começa com o que está nesta página.' };
  capitular(item.nome[0], 350, 134, 44, f < 3 ? P.azul : '#6a2a6a');
  tx(item.nome.slice(1), 400, 138, { e: 2, cor: P.tinta, l: 200 });
  tx(item.ganha ?? item.texto, 352, 192, { cor: P.tinta, l: 230 }); if (item.paga) tx(item.paga, 352, 210, { cor: P.rubro });
  ret(352, 236, 236, 1, P.dobra);
  selo(556, 290, t, 'Subir', foco === 7); teclas('Enter troca a peça ou a magia.', 352, 262); teclas('Esc fecha o livro.', 352, 280);
}

function partida(t) {
  luta(t);
  // Fitas de marcar página: uma por poder, o comprimento mostra o nível
  PODERES.forEach((p, i) => { const x = 20 + i * 30; const h = p ? 40 + p[1] * 7 : 26; const m = Math.sin(t * 2 + i) * 1.5; const cor = p ? { fogo: '#c8462c', sangue: '#a82c50', tempo: '#66709a' }[p[0].slice(6)] : '#4a4258'; poli([[x - 1, 0], [x + 25, 0], [x + 25 + m, h + 2], [x + 12 + m, h - 6], [x - 1 + m, h + 2]], P.tinta); poli([[x, 0], [x + 24, 0], [x + 24 + m, h], [x + 12 + m, h - 8], [x + m, h]], cor); ret(x + 2, 0, 2, h - 10, 'rgba(255,255,255,0.25)'); if (p) { img(p[0], x + 12, 16); for (let q = 0; q < p[1]; q++) ret(x + 8 + m / 2, 30 + q * 6, 8, 3, '#ffe9a8'); } });
  // Tira de pergaminho com a vida escrita a tinta
  const tira = (x, y, l, a) => { ret(x - 1, y - 1, l + 2, a + 2, P.tinta); ret(x, y, l, a, P.folha); ret(x, y, l, 1, P.clara); for (const s of [x - 6, x + l]) { ret(s - 1, y - 4, 8, a + 8, P.tinta); ret(s, y - 3, 6, a + 6, P.sombra); ret(s, y - 3, 2, a + 6, P.clara); } };
  tira(214, 322, 212, 22); ret(220, 327, 200, 12, '#cdb07a'); for (let i = 0; i < 144; i++) ret(220 + i, 327 + Math.round(Math.sin(i * 0.5) * 0.6), 1, 12, i > 139 ? '#e8283c' : '#a81434'); ret(220, 328, 142, 2, '#e8283c'); tx('72', 320, 326, { o: 0.5, cor: P.clara, contorno: P.tinta });
  tira(262, 8, 116, 26); tx('03:42', 320, 6, { e: 2, o: 0.5, cor: P.tinta });
  tira(520, 8, 104, 22); tx('Página 14', 572, 11, { o: 0.5, cor: P.tinta });
  ret(0, 354, L, 6, P.tinta); ret(0, 355, 410, 4, P.ouro); ret(0, 355, 410, 1, '#ffe9a8');
  disco(602, 326, 21, P.tinta); disco(602, 326, 19, '#a81434'); aro(602, 326, 15, '#7a0c26'); img('icone_pulsoArcano', 602, 326);
}

const pagina = (c, i) => camada(`l${i}`, () => {
  folha(10, 10, 160, 246, 30 + i); moldura(18, 20, 144, 228, TOM[c.elemento][1]);
  const [e, m, cl] = TOM[c.elemento]; ret(28, 32, 124, 100, P.tinta); ret(29, 33, 122, 98, P.ouro); ret(31, 35, 118, 94, e);
  recortar([[31, 35], [149, 35], [149, 129], [31, 129]], () => { for (let a = 0; a < 16; a++) { const g = (a / 16) * 6.283; poli([[90, 82], [90 + Math.cos(g) * 110, 82 + Math.sin(g) * 110], [90 + Math.cos(g + 0.2) * 110, 82 + Math.sin(g + 0.2) * 110]], m); } disco(90, 82, 34, cl); disco(90, 82, 31, e); });
}, 180, 266);
function cartas(t, foco) {
  pintar('c2', () => { mesa(); ret(0, 0, L, A, 'rgba(12,8,20,0.35)'); });
  tx('Três páginas se soltam do livro', 320, 6, { e: 2, o: 0.5, cor: '#f4e4bd', contorno: '#1a1018' });
  CARTAS.map((c, i) => [c, i]).sort((a, b) => (a[1] === foco) - (b[1] === foco)).forEach(([c, i]) => {
    const f = i === foco; const x = 40 + i * 190; const y = f ? 32 + Math.sin(t * 2) * 1.5 : 50;
    alfa(0.45, () => ret(x + (f ? 16 : 13), y + (f ? 20 : 14), 160, 246, '#0c0810')); k.drawImage(pagina(c, i), x, Math.round(y));
    if (f) luz(x + 90, y + 82, 56, '#ffc23c', 0.06, 3);
    img(c.icone, x + 90, y + 82, { e: 3 });
    tx(c.nome, x + 90, y + 138, { o: 0.5, cor: P.rubro }); 
    tx(c.antes ? `nível ${c.antes} → ${c.depois}` : 'página nova', x + 90, y + 152, { o: 0.5, cor: P.fraca });
    tx(c.texto, x + 32, y + 172, { cor: P.tinta, l: 118 });
    img(c.leva, x + 40, y + 230); tx(c.fusao, x + 54, y + 223, { cor: P.azul });
    if (!f) alfa(0.3, () => ret(x + 10, y + 10, 160, 246, '#1a1018'));
    if (f) { disco(x + 148, y + 244, 15, '#7a0c26'); disco(x + 147, y + 243, 12, '#e8283c'); img('estrela', x + 147, y + 243, { cor: '#ffd9c8' }); }
  });
  tx('Enter: ficar com esta página    R: outras três    B: rasgar    F: seguir a fusão', 320, 334, { o: 0.5, cor: '#e9d3a1' });
}

export const livro = {
  nome: 'O livro vivo', frase: 'Tudo é o pergaminho que Asahi carrega: páginas ilustradas, capitulares, fitas e lacre de cera.',
  telas: [
    { desenhar: titulo, n: 4, linha: 1, zona: (i) => [344, 158 + i * 38, 256, 34] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => (i < 3 ? [232, 58 + i * 76, 56, 52] : i < 7 ? [350 + (i - 3) * 63, 58, 54, 54] : [526, 260, 60, 60]) },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i) => [50 + i * 190, 44, 160, 250] },
  ],
};
