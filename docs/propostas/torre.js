// Proposta 1. A torre por dentro: cada menu é um lugar.
import { k, L, A, ret, poli, disco, luz, alfa, img, asahi, parada, tx, larguraDe, camada, pintar, recortar, semente, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const VIDRO = {
  fogo: ['#7c1f2c', '#c8322c', '#ff7a2c', '#ffc23c', '#fff6c8'], sangue: ['#4a1030', '#8a1a44', '#c43a5c', '#ff8a94', '#ffe0dc'],
  agua: ['#1c2a6a', '#2450a0', '#3a8ad0', '#7accea', '#e4fbff'], tempo: ['#3a4060', '#66709a', '#a0acd0', '#dbe4f6', '#ffffff'],
};
const PEDRA = ['#575368', '#605c72', '#4e4a60', '#686478'];

function parede(x0, y0, l, a, tons = PEDRA, junta = '#2c293e', n = 5) {
  const r = semente(n);
  for (let y = 0; y < a; y += 18) for (let x = -((y / 18) % 2) * 20 - r() * 4; x < l; ) {
    const lb = 30 + r() * 18; const ax = Math.max(0, x); const fim = Math.min(l, x + lb); const h = Math.min(18, a - y);
    if (fim > ax) { ret(x0 + ax, y0 + y, fim - ax, h, junta); ret(x0 + ax, y0 + y, fim - ax - 1, h - 1, tons[Math.floor(r() * tons.length)]); alfa(0.16, () => ret(x0 + ax, y0 + y, fim - ax - 1, 1, '#ffffff')); }
    x += lb;
  }
}
/** Forma de arco: devolve meia largura em cada linha. */
const arco = (meia, y) => (y >= meia ? meia : Math.sqrt(Math.max(0, 1 - ((meia - y) / meia) ** 2)) * meia);
function vao(cx, y0, meia, a, cor) { for (let y = 0; y < a; y++) { const m = arco(meia, y); if (m) ret(cx - m, y0 + y, m * 2, 1, typeof cor === 'function' ? cor(y) : cor); } }

export function tabua(x, y, l, a, { foco = false, ponta = false, n = 1 } = {}) {
  const r = semente(n * 31 + l);
  const [claro, meio, escuro] = foco ? ['#e6b27a', '#b87a4a', '#7c4a36'] : ['#a87446', '#7c4f38', '#4f3230'];
  const corpo = (d, cor) => (ponta ? poli([[x + d, y + d], [x + l - 10, y + d], [x + l - d, y + a / 2], [x + l - 10, y + a - d], [x + d, y + a - d]], cor) : ret(x + d, y + d, l - d * 2, a - d * 2, cor));
  poli(ponta ? [[x, y + 3], [x + l - 10, y + 3], [x + l, y + a / 2 + 3], [x + l - 10, y + a + 3], [x, y + a + 3]] : [[x, y + 3], [x + l, y + 3], [x + l, y + a + 3], [x, y + a + 3]], '#1c182c');
  corpo(0, escuro); corpo(2, meio); ret(x + 2, y + 2, l - (ponta ? 12 : 4), 1, claro);
  for (let i = 0; i < a / 6; i++) ret(x + 6 + r() * (l * 0.5), y + 6 + r() * (a - 12), l * (0.15 + r() * 0.25), 1, escuro);
  for (const px of [x + 5, x + l - (ponta ? 16 : 7)]) { ret(px, y + a / 2 - 1, 3, 3, '#2a2030'); ret(px, y + a / 2 - 1, 1, 1, '#bdb8b4'); }
}
function tocha(x, y, t, e = 1) {
  img('chao_braseiro', x, y, { e });
  const f = 0.09 + Math.sin(t * 9 + x) * 0.012;
  luz(x, y - 14 * e, 74 * e, '#ff9a3c', f, 5);
}
const tecla = (s, x, y) => { const l = larguraDe(s) + 7; ret(x, y, l, 15, '#1c182c'); ret(x, y, l, 13, '#bdb8b4'); ret(x + 1, y + 1, l - 2, 11, '#e8e4dc'); tx(s, x + 4, y - 1, { cor: '#2a2438' }); return l; };
function dicas(lista, xc, y) {
  const w = lista.reduce((s, [a, b]) => s + larguraDe(a) + larguraDe(b) + 26, -14); let x = xc - w / 2;
  for (const [a, b] of lista) { x += tecla(a, x, y) + 5; tx(b, x, y - 1, { contorno: '#12142a' }); x += larguraDe(b) + 14; }
}
function piso(y0) { for (let y = y0; y < A; y++) ret(0, y, L, 1, (y - y0) % 14 === 0 ? '#1f1c30' : y - y0 < 3 ? '#6b667a' : '#3f3b52'); for (let i = -9; i < 10; i++) poli([[320 + i * 46, y0 + 3], [321 + i * 46, y0 + 3], [323 + i * 92, A], [320 + i * 92, A]], '#2a273c'); }

const TITULO = ['Subir a torre', 'Arsenal', 'Grimório', 'Opções'];
function titulo(t, foco) {
  pintar('t1', () => {
    parede(0, 0, L, 300);
    piso(300);
    vao(446, 34, 98, 266, '#2c293e'); vao(446, 40, 92, 260, '#9a96a4'); vao(446, 42, 90, 258, '#767184'); vao(446, 54, 78, 246, '#2c293e');
    vao(446, 58, 74, 242, (y) => ['#8a3a34', '#b8542e', '#e0802c', '#ffb03c', '#ffd35c', '#ffe89a'][Math.min(5, Math.floor(y / 38))]);
    // Degraus lá dentro e folhas da porta abertas
    for (let i = 0; i < 7; i++) { ret(400 + i * 5, 292 - i * 14, 92 - i * 10, 14, i % 2 ? '#c9742c' : '#b5622c'); ret(400 + i * 5, 292 - i * 14, 92 - i * 10, 2, '#fff2b0'); }
    for (const s of [-1, 1]) { poli([[446 + s * 74, 118], [446 + s * 118, 96], [446 + s * 118, 318], [446 + s * 74, 300]], '#4f3230'); for (let i = 0; i < 4; i++) poli([[446 + s * (77 + i * 10), 118 - i * 5], [446 + s * (84 + i * 10), 114 - i * 5], [446 + s * (84 + i * 10), 302 + i * 4], [446 + s * (77 + i * 10), 299 + i * 4]], i % 2 ? '#7c4f38' : '#8f5c40'); for (const y of [150, 250]) ret(s < 0 ? 446 - 118 : 446 + 74, y, 44, 5, '#2a2030'); }
    // Seis selos em volta do arco: um por herói
    ['icone_fogo', 'icone_vento', 'icone_gelo', 'icone_raio', 'icone_sombra', 'icone_luz'].forEach((n, i) => { const a = Math.PI + ((i + 0.5) / 6) * Math.PI; const x = 446 + Math.cos(a) * 112; const y = 132 + Math.sin(a) * 112; disco(x, y, 13, '#2c293e'); disco(x, y, 11, '#8b8791'); disco(x, y, 9, '#3b394b'); img(n, x, y, i ? { a: 0.38 } : {}); });
    ret(96, 146, 10, 172, '#4f3230'); ret(98, 146, 4, 172, '#7c4f38');
    for (const [d, cor] of [[3, '#2c293e'], [0, '#d8d2cc']]) { tx('Torre', 40 + d, 18 + d, { e: 4, cor }); tx('dos Seis', 40 + d, 64 + d, { e: 4, cor }); }
  });
  luz(446, 210, 150, '#ff9a3c', 0.05 + Math.sin(t * 5) * 0.006, 5);
  tocha(330, 296, t, 1); tocha(562, 296, t, 1);
  TITULO.forEach((s, i) => { const f = i === foco; const x = 40 + (i % 2) * 8 + (f ? 8 : 0); const y = 134 + i * 40; tabua(x, y, 184, 32, { foco: f, ponta: true, n: i + 1 }); tx(s, x + 18, y + 2, { e: 2, cor: f ? '#fff6d8' : '#e8cfa8', contorno: '#3a2430' }); });
  asahi(446, 336, 3, parada(t));
  dicas([['Setas', 'Escolher'], ['Enter', 'Ir']], 132, 330);
}

function preparo(t, foco) {
  pintar('p1', () => {
    parede(0, 0, L, 262, ['#4a475c', '#524e64', '#444056', '#575268'], '#24212f', 9);
    piso(262);
    for (const x of [0, 262, 408, 616]) { ret(x, 0, 24, 268, '#2c293e'); ret(x + 2, 0, 20, 268, '#767184'); ret(x + 2, 0, 5, 268, '#9a96a4'); ret(x + 17, 0, 5, 268, '#575268'); ret(x - 3, 258, 30, 12, '#8b8791'); ret(x - 3, 258, 30, 2, '#bdb8b4'); }
    for (let i = 0; i < 3; i++) { const cx = 66 + i * 78; vao(cx, 40, 33, 98, '#24212f'); vao(cx, 43, 30, 95, '#9a96a4'); vao(cx, 47, 26, 91, '#1c1928'); ret(cx - 36, 136, 72, 7, '#9a96a4'); ret(cx - 36, 136, 72, 2, '#d8d2cc'); }
    // Janela atrás de Asahi, o céu da vila
    vao(347, 26, 40, 150, '#24212f'); vao(347, 30, 36, 143, (y) => ['#1b1a40', '#272250', '#3a2c60', '#563a6c', '#7a4c72', '#a86a72'][Math.floor(y / 24)]); ret(345, 30, 3, 143, '#24212f'); ret(311, 92, 72, 3, '#24212f');
    poli([[277, 306], [417, 306], [437, 320], [257, 320]], '#9a96a4'); ret(257, 320, 180, 10, '#575268'); ret(257, 320, 180, 2, '#d8d2cc');
    tx('Prepare a subida', 26, 8, { e: 2, cor: '#ffd35c', contorno: '#24212f' });
    tx('Habilidade', 524, 14, { o: 0.5, contorno: '#24212f' });
  });
  poli([[320, 40], [374, 40], [430, 312], [264, 312]], 'rgba(255,214,150,0.07)');
  tocha(274, 236, t); tocha(420, 236, t);
  PECAS.forEach((p, i) => { const f = foco === i; const cx = 66 + i * 78; if (f) luz(cx, 92, 34, '#ffc23c', 0.12, 3); img(p.icone, cx, 100 + (f ? Math.sin(t * 3) * 2 : 0), { e: 3 }); if (f) ret(cx - 36, 136, 72, 3, '#ffd35c'); });
  asahi(347, 314, 3, parada(t));
  HABILIDADES.forEach((h, i) => { const f = foco === 3 + i; const x = 484 + (i % 2) * 80; const y = 62 + Math.floor(i / 2) * 76; const usada = i === 0; disco(x, y + 2, 32, '#24212f'); disco(x, y, 32, f ? '#ffd35c' : '#8b8791'); disco(x, y, 29, usada ? '#3d3a6a' : '#3b394b'); if (usada) luz(x, y, 28, '#4ae0e8', 0.09, 3); img(h.icone, x, y, { e: 2, a: f || usada ? 1 : 0.6 }); });
  // Uma placa só, que fala do que está em foco
  const item = foco < 3 ? PECAS[foco] : foco < 7 ? HABILIDADES[foco - 3] : { nome: 'Portão', texto: 'Asahi sobe com o que está mostrado aqui' };
  tabua(24, 162, 226, 92, { n: 8 });
  tx(item.nome, 38, 166, { e: 2, cor: '#fff6d8', contorno: '#3a2430', l: 210 });
  const y = 200; tx(item.ganha ?? item.texto, 38, y, { cor: '#ffe9c8', contorno: '#3a2430', l: 196 }); if (item.paga) tx(item.paga, 38, y + 16, { cor: '#ffb0a0', contorno: '#3a2430' });
  const f = foco === 7; tabua(446, 214, 162, 42, { foco: f, ponta: true, n: 4 }); tx('Subir', 520, 222, { e: 2, o: 0.5, cor: '#fff6d8', contorno: '#3a2430' });
  dicas([['Setas', 'Andar pela sala'], ['Enter', 'Escolher'], ['Esc', 'Voltar']], 320, 340);
}

function escudo(cx, y, p, foco) {
  const forma = (d, cor) => { for (let i = d; i < 36 - d; i++) { const m = i < 20 ? 15 - d : (15 - d) * Math.sqrt(Math.max(0, 1 - ((i - 20) / (16 - d)) ** 2)); ret(cx - m, y + i, m * 2, 1, typeof cor === 'function' ? cor(i) : cor); } };
  forma(0, '#1c1928'); forma(1, '#9a96a4'); forma(3, '#1c1928');
  if (!p) return;
  const v = VIDRO[p[0].slice(6)]; forma(4, (i) => v[i < 12 ? 2 : i < 22 ? 1 : 0]); img(p[0], cx, y + 14);
  for (let i = 0; i < 5; i++) ret(cx - 10 + i * 4, y + 26, 3, 3, i < p[1] ? '#ffd35c' : '#1c1928');
}
function partida(t) {
  luta(t);
  // A torre é o relógio: Asahi sobe por ela até o chefe
  const y0 = 46; const h = 236; const parte = 0.58;
  ret(600, y0 - 6, 26, h + 12, '#1c1928'); for (let i = 0; i < 12; i++) { const y = y0 + i * (h / 12); const passou = (12 - i) / 12 <= parte; ret(603, y, 20, h / 12 - 1, passou ? '#c98a2c' : '#575268'); ret(603, y, 20, 1, passou ? '#ffd35c' : '#8b8791'); ret(611, y + 6, 4, 8, passou ? '#fff2b0' : '#24212f'); }
  for (let i = 0; i < 4; i++) ret(599 + i * 8, y0 - 12, 5, 7, '#8b8791');
  img('icone_coroa', 613, y0 - 22); const ya = y0 + h * (1 - parte); poli([[584, ya - 5], [592, ya], [584, ya + 5]], '#ffd35c'); disco(574, ya, 11, '#1c1928'); recortar([[565, ya - 9], [583, ya - 9], [583, ya + 9], [565, ya + 9]], () => asahi(574, ya + 24, 1, 'asahi_parada_0'));
  tx('03:42', 600, 290, { o: 0.5, e: 2, contorno: '#12142a' });
  // Base de pedra: tudo o que decide a luta fica junto, embaixo de Asahi
  poli([[196, 360], [208, 312], [432, 312], [444, 360]], '#1c1928'); poli([[199, 360], [210, 314], [430, 314], [441, 360]], '#575268'); ret(210, 314, 220, 2, '#9a96a4');
  ret(222, 300, 196, 16, '#1c1928'); ret(224, 302, 192, 12, '#4a1030'); ret(224, 302, 138, 12, '#c8322c'); ret(224, 302, 138, 4, '#ff6464'); tx('72', 320, 300, { o: 0.5, contorno: '#12142a' });
  PODERES.forEach((p, i) => escudo(242 + i * 34, 319, p));
  disco(394, 337, 17, '#1c1928'); disco(394, 337, 15, '#4ae0e8'); disco(394, 337, 13, '#24305a'); img('icone_pulsoArcano', 394, 337);
  ret(0, 355, L, 5, '#1c1928'); ret(0, 356, 410, 3, '#4ae0e8'); ret(0, 356, 410, 1, '#c8fffa');
  tx('Nível 14', 10, 338, { contorno: '#12142a' });
}

function vitral(c, i) {
  return camada(`v${i}`, () => {
    const v = VIDRO[c.elemento]; const meia = 66; const cy = 84;
    vao(80, 0, 74, 206, '#1c1928'); vao(80, 3, 71, 200, '#8b8791'); vao(80, 5, 69, 197, '#5d5a6b');
    for (let y = 0; y < 190; y++) { const m = arco(meia, y); for (let x = -Math.floor(m); x < m; x++) {
      const d = Math.hypot(x, y - cy); const a = Math.atan2(y - cy, x) / (Math.PI * 2) + 0.5; const anel = d < 34 ? 0 : d < 58 ? 1 : d < 88 ? 2 : 3; const n = [1, 8, 12, 12][anel];
      const s = a * n + (anel % 2) * 0.5; const beira = Math.min(s % 1, 1 - (s % 1)) * ((d * 6.283) / n);
      const chumbo = (n > 1 && beira < 1.1) || [34, 58, 88].some((q) => Math.abs(d - q) < 1.3) || m - Math.abs(x) < 2;
      const tom = anel === 0 ? 0 : [0, 3, 2, 1][anel] + (Math.floor(s) % 2 ? -1 : 0);
      ret(80 + x, 8 + y, 1, 1, chumbo ? '#14121f' : (x + y) % 23 === 0 && anel ? v[Math.min(4, tom + 1)] : v[Math.max(0, tom)]);
    } }
  }, 160, 210);
}
function cartas(t, foco) {
  pintar('c1', () => { parede(0, 0, L, 262, ['#2c2940', '#312e46', '#28253a', '#36324c'], '#17151f', 21); piso(262); ret(0, 262, L, 98, 'rgba(12,14,32,0.45)'); });
  tx('Qual janela você acende?', 320, 6, { e: 2, o: 0.5, cor: '#f2ead8', contorno: '#17151f' });
  CARTAS.forEach((c, i) => {
    const f = i === foco; const x = 44 + i * 196; const v = VIDRO[c.elemento]; const cx = x + 80;
    k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = f ? 0.2 + Math.sin(t * 3) * 0.02 : 0.05; poli([[cx - 60, 230], [cx + 60, 230], [cx + 104, A], [cx - 104, A]], v[2]); k.restore();
    alfa(f ? 1 : 0.55, () => { k.drawImage(vitral(c, i), x, 34); });
    if (f) luz(cx, 126, 80, v[3], 0.06, 4);
    img(c.icone, cx, 126, { e: 3 });
    tx(c.nome, cx, 178, { o: 0.5, contorno: '#14121f' });
    for (let q = 0; q < 5; q++) { const novo = q >= c.antes && q < c.depois; img('estrela', cx - 26 + q * 13, 202, { cor: q < c.antes ? '#ffd35c' : novo ? (f && Math.sin(t * 7) > 0 ? '#ffffff' : '#4ae0e8') : '#14121f' }); }
  });
  const c = CARTAS[foco]; tabua(88, 252, 464, 72, { n: 12 });
  tx(c.antes ? `${c.nome}, nível ${c.depois}` : `Nova magia: ${c.nome}`, 104, 255, { e: 2, cor: '#fff6d8', contorno: '#3a2430' });
  tx(c.texto, 104, 286, { cor: '#ffe9c8', contorno: '#3a2430' });
  tx('Caminho para', 104, 303, { cor: '#e8cfa8', contorno: '#3a2430' }); img(c.leva, 186, 310); tx(c.fusao, 200, 303, { cor: '#ffd35c', contorno: '#3a2430' });
  dicas([['Setas', 'Olhar'], ['Enter', 'Escolher'], ['R', 'Outras 3'], ['B', 'Banir'], ['F', 'Seguir esta fusão']], 320, 340);
}

export const torre = {
  nome: 'A torre por dentro', frase: 'Cada menu é um lugar. Você escolhe na parede, no nicho e na janela, e Asahi está sempre em cena.',
  telas: [
    { desenhar: titulo, n: 4, linha: 1, zona: (i) => [40, 134 + i * 40, 192, 34] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => (i < 3 ? [30 + i * 78, 40, 72, 104] : i < 7 ? [452 + ((i - 3) % 2) * 80, 30 + Math.floor((i - 3) / 2) * 76, 64, 64] : [446, 214, 162, 42]) },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i) => [50 + i * 196, 34, 148, 206] },
  ],
};
