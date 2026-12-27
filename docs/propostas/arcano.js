// Estilo 6. Arcano dourado: baralho de vidente e astrolábio, ouro sobre verde-noite.
import { k, L, A, ret, poli, disco, aro, arcoDe, linha, luz, alfa, img, asahi, parada, tx, larguraDe, textura, camada, pintar, recortar, redondo, semente, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const C = { noite: '#0c2428', verde: '#143a3e', claro: '#1f5254', ouro: '#d8a848', luz: '#ffe6a0', sombra: '#8a6428', creme: '#f8ecd0', rosa: '#e88a92' };
const COR = { fogo: ['#7a2c1c', '#d8602c'], sangue: ['#5c1830', '#b83a58'], agua: ['#16406a', '#3a88b8'], tempo: ['#3a3c64', '#7c84b0'], torre: ['#3a2a5c', '#8a5a88'] };
function estrelaDe(cx, cy, r, cor, n = 8) { const p = Array.from({ length: n * 2 }, (_, i) => { const g = (i / (n * 2)) * 6.283 - 1.5708; const q = i % 2 ? r * 0.34 : i % 4 ? r * 0.62 : r; return [cx + Math.cos(g) * q, cy + Math.sin(g) * q]; }); poli(p, cor); }
function ceu(nome = 'a-ceu') { pintar(nome, () => { ret(0, 0, L, A, C.noite); const r = semente(12); for (let i = 5; i > 0; i--) disco(320, 180, 60 + i * 52, ['', '#143a3e', '#123438', '#112f33', '#0f2a2e', '#0d262a'][i]); for (let i = 0; i < 150; i++) ret(r() * L, r() * A, 1, 1, r() < 0.3 ? C.luz : C.claro); for (let i = 0; i < 9; i++) estrelaDe(r() * L, r() * A, 4, C.sombra, 4); }); }
/** Moldura dupla com cantos em leque. */
function moldura(x, y, l, a, foco) {
  const o = foco ? C.luz : C.ouro; for (const d of [0, 4]) { ret(x + d, y + d, l - d * 2, d ? 1 : 2, o); ret(x + d, y + a - (d ? 1 : 2) - d, l - d * 2, d ? 1 : 2, o); ret(x + d, y + d, d ? 1 : 2, a - d * 2, o); ret(x + l - (d ? 1 : 2) - d, y + d, d ? 1 : 2, a - d * 2, o); }
  for (const [cx, cy, a0] of [[x + 5, y + 5, 0], [x + l - 6, y + 5, 0.25], [x + l - 6, y + a - 6, 0.5], [x + 5, y + a - 6, 0.75]]) { for (const r of [8, 13, 18]) arcoDe(cx, cy, r, a0, a0 + 0.25, r === 13 ? C.sombra : o, 1); for (let i = 1; i < 4; i++) { const g = (a0 + i / 16) * 6.283; linha(cx + Math.cos(g) * 8, cy + Math.sin(g) * 8, cx + Math.cos(g) * 18, cy + Math.sin(g) * 18, o); } }
}
/** Lua que enche com o nível, de 0 a 5. */
function lua(cx, cy, r, nivel, cor = C.luz) { disco(cx, cy, r + 1, C.ouro); disco(cx, cy, r, C.noite); if (nivel >= 5) { disco(cx, cy, r, cor); return; } if (nivel <= 0) return; const q = nivel / 5; k.fillStyle = cor; for (let y = -r; y <= r; y++) { const m = Math.sqrt(r * r - y * y); const x0 = m - 2 * m * q; k.fillRect(Math.round(cx + x0), cy + y, Math.max(0, Math.round(m - x0)), 1); } }
/** Carta do baralho: céu com raios, símbolo no meio, cartela com o nome. */
function carta(x, y, l, a, [e, m], { foco, nome, topo }) {
  alfa(0.5, () => ret(x + 5, y + 6, l, a, '#04100f')); ret(x - 1, y - 1, l + 2, a + 2, '#081a1c'); ret(x, y, l, a, C.verde); ret(x + 9, y + 9, l - 18, a - 18, e);
  const cx = x + l / 2; const cy = y + a * 0.42;
  recortar([[x + 9, y + 9], [x + l - 9, y + 9], [x + l - 9, y + a - 9], [x + 9, y + a - 9]], () => { for (let i = 0; i < 24; i++) { const g = (i / 24) * 6.283; const r = i % 2 ? 200 : 74; poli([[cx + Math.cos(g - 0.07) * 20, cy + Math.sin(g - 0.07) * 20], [cx + Math.cos(g) * r, cy + Math.sin(g) * r], [cx + Math.cos(g + 0.07) * 20, cy + Math.sin(g + 0.07) * 20]], i % 2 ? m : C.ouro); } });
  moldura(x, y, l, a, foco);
  if (nome) { const w = l - 14; ret(x + 7, y + a - 38, w, 24, C.ouro); ret(x + 8, y + a - 37, w - 2, 22, C.creme); tx(nome, cx, y + a - 33, { o: 0.5, cor: '#3a2418' }); }
}

const MENU = [['Subir a torre', 'torre'], ['Arsenal', 'fogo'], ['Grimório', 'agua'], ['Opções', 'tempo']];
function titulo(t, foco) {
  ceu(); tx('Torre dos Seis', 322, 8, { e: 4, o: 0.5, cor: C.sombra }); tx('Torre dos Seis', 320, 6, { e: 4, o: 0.5, cor: C.luz });
  for (const s of [-1, 1]) { linha(320 + s * 188, 34, 320 + s * 290, 34, C.ouro); estrelaDe(320 + s * 300, 34, 9, C.ouro); disco(320 + s * 188, 34, 2, C.luz); }
  MENU.map((m, i) => [m, i]).sort((a, b) => (a[1] === foco) - (b[1] === foco)).forEach(([[s, c], i]) => {
    const f = i === foco; const l = f ? 160 : 118; const a = f ? 246 : 190; const cx = 92 + i * 152; const x = cx - l / 2; const y = f ? 70 : 100; if (f) luz(cx, y + 110, 130, C.ouro, 0.035, 5);
    carta(x, y, l, a, COR[c], { foco: f, nome: s }); const cy = y + a * 0.42;
    if (i === 0) { recortar([[x + 9, y + 9], [x + l - 9, y + 9], [x + l - 9, y + a - 40], [x + 9, y + a - 40]], () => { disco(cx, cy - 10, f ? 46 : 32, C.luz); const w = f ? 1 : 0.72; for (let q = 0; q < 5; q++) { const lw = (34 - q * 5) * w; ret(cx - lw / 2 - 2, cy + (46 - q * 30) * w, lw + 4, 5, '#f8ecd0'); ret(cx - lw / 2, cy + (50 - q * 30) * w, lw, 27 * w, q % 2 ? '#6a5a90' : '#4a3c70'); ret(cx - 2, cy + (57 - q * 30) * w, 4, 8, C.luz); } asahi(cx - (f ? 36 : 28), y + a - 42, f ? 2 : 1, f ? parada(t) : 'asahi_parada_0'); }); }
    else { disco(cx, cy, f ? 42 : 30, C.ouro); disco(cx, cy, f ? 40 : 28, C.noite); img(['', 'peca_forja', 'icone_arcoIris', 'icone_ampulheta'][i], cx, cy, { e: f ? 4 : 3 }); }
    if (!f) alfa(0.35, () => ret(x, y, l, a, C.noite));
  });
  tx('Setas: virar as cartas    Enter: escolher', 320, 334, { o: 0.5, cor: C.creme });
}

function preparo(t, foco) {
  ceu('a-ceu2'); const cx = 320; const cy = 160;
  // Astrolábio: peças na metade esquerda, habilidades na direita
  for (const [r, c] of [[132, C.ouro], [129, C.sombra], [98, C.sombra], [76, C.ouro]]) aro(cx, cy, r, c); for (let i = 0; i < 72; i++) { const g = (i / 72) * 6.283 + t * 0.03; linha(cx + Math.cos(g) * (i % 6 ? 125 : 119), cy + Math.sin(g) * (i % 6 ? 125 : 119), cx + Math.cos(g) * 128, cy + Math.sin(g) * 128, C.ouro); } disco(cx, cy, 74, C.verde); estrelaDe(cx, cy, 70, C.claro, 16); luz(cx, cy, 70, C.ouro, 0.03, 4);
  asahi(cx, cy + 58, 3, parada(t));
  const lugar = (i) => { const g = (i < 3 ? 0.5 + (i - 1) * -0.115 : -0.03 + (i - 4.2) * 0.1) * 6.283; return [cx + Math.cos(g) * 172, cy + Math.sin(g) * 122]; };
  for (let i = 0; i < 7; i++) { const [x, y] = lugar(i); const f = foco === i; const usa = i === 3; linha(cx + (x - cx) * 0.74, cy + (y - cy) * 0.8, x, y, f ? C.luz : C.sombra); disco(x, y, f ? 29 : 25, f ? C.luz : usa ? C.rosa : C.ouro); disco(x, y, f ? 26 : 23, usa ? '#4a2238' : C.noite); img(i < 3 ? PECAS[i].icone : HABILIDADES[i - 3].icone, x, y, { e: 2 }); }
  tx('Seu equipamento', 24, 10, { e: 2, cor: C.luz }); tx('Sua habilidade', 616, 10, { e: 2, o: 1, cor: C.luz });
  const item = foco < 3 ? PECAS[foco] : foco < 7 ? HABILIDADES[foco - 3] : { nome: 'O sol nasce', texto: 'A subida começa no andar 1' };
  ret(120, 298, 330, 54, C.verde); moldura(118, 296, 334, 58, false); tx(item.nome, 285, 299, { e: 2, o: 0.5, cor: C.luz }); tx(item.ganha ? `${item.ganha}, ${item.paga}` : item.texto, 285, 327, { o: 0.5, cor: C.creme });
  const f = foco === 7; estrelaDe(552, 312, 60, f ? C.luz : C.ouro, 16); disco(552, 312, 33, C.sombra); disco(552, 312, 31, f ? '#ffffff' : C.luz); tx('Subir', 552, 299, { e: 2, o: 0.5, cor: '#5a3414' });
}

function partida(t) {
  luta(t);
  // O dia do andar: o sol anda no arco até a coroa do chefe
  alfa(0.8, () => { k.fillStyle = C.noite; for (let y = 0; y < 50; y++) { const m = Math.sqrt(Math.max(0, 1 - (y / 50) ** 2)) * 92; k.fillRect(Math.round(320 - m), y, Math.round(m * 2), 1); } }); for (let i = 0; i <= 160; i++) { const g = Math.PI - (i / 160) * Math.PI; ret(320 + Math.cos(g) * 90, Math.sin(g) * 48, 2, 2, i / 160 < 0.58 ? C.luz : C.sombra); } const g = Math.PI - 0.58 * Math.PI; estrelaDe(320 + Math.cos(g) * 90, Math.sin(g) * 48, 10, C.luz, 8); img('icone_coroa', 418, 14); tx('03:42', 320, 6, { e: 2, o: 0.5, cor: C.luz });
  // Vida em moldura, com a lua do nível
  ret(48, 324, 186, 20, C.noite); ret(48, 324, 186, 2, C.ouro); ret(48, 342, 186, 2, C.ouro); ret(232, 324, 2, 20, C.ouro); ret(52, 328, 178, 12, '#3a1420'); ret(52, 328, 128, 12, '#c84a5c'); ret(52, 328, 128, 4, C.rosa); tx('72', 140, 327, { o: 0.5, contorno: C.noite });
  disco(32, 330, 25, C.ouro); disco(32, 330, 23, C.noite); arcoDe(32, 330, 19, -0.25, -0.25 + 0.64, '#6fd8d0', 3); tx('14', 32, 317, { e: 2, o: 0.5, cor: C.luz });
  PODERES.forEach((p, i) => { const x = 440 + i * 42; disco(x, 322, 19, C.ouro); disco(x, 322, 17, p ? COR[p[0].slice(6)][0] : C.noite); if (p) { img(p[0], x, 321); lua(x, 345, 6, p[1]); } else estrelaDe(x, 322, 7, C.sombra, 4); });
  estrelaDe(608, 324, 32, C.ouro, 12); disco(608, 324, 19, C.noite); img('icone_pulsoArcano', 608, 324);
}

function cartas(t, foco) {
  ceu(); luz(120 + foco * 200, 170, 150, C.ouro, 0.03, 5); tx('Tire uma carta', 320, 2, { e: 2, o: 0.5, cor: C.luz });
  CARTAS.forEach((c, i) => {
    const f = i === foco; const x = 40 + i * 200; const y = f ? 32 + Math.sin(t * 2) * 1.5 : 48; const cx = x + 80; carta(x, y, 160, 214, COR[c.elemento], { foco: f, nome: c.nome }); const cy = y + 90;
    disco(cx, cy, 40, C.ouro); disco(cx, cy, 38, C.noite); aro(cx, cy, 34, C.sombra); img(c.icone, cx, cy, { e: 3 });
    for (let q = 0; q < 5; q++) lua(cx - 36 + q * 18, y + 158, 6, q < c.antes ? 5 : q < c.depois ? (Math.sin(t * 6) > 0 ? 5 : 0) : 0, q >= c.antes ? '#ffffff' : C.luz);
    if (!f) alfa(0.4, () => ret(x, y, 160, 214, C.noite)); else for (let q = 0; q < 7; q++) estrelaDe(x - 10 + ((q * 53) % 180), y + ((t * 16 + q * 37) % 220), 4, C.luz, 4);
  });
  const c = CARTAS[foco]; ret(72, 268, 496, 62, C.verde); moldura(70, 266, 500, 66, false); tx(c.antes ? `${c.nome} sobe ao nível ${c.depois}` : `${c.nome}, magia nova`, 320, 270, { e: 2, o: 0.5, cor: C.luz }); tx(c.texto, 320, 297, { o: 0.5, cor: C.creme }); const s = `Caminho para ${c.fusao}`; tx(s, 330, 311, { o: 0.5, cor: C.rosa }); img(c.leva, 318 - larguraDe(s) / 2, 318, { e: 1 });
  tx('Enter: ficar    R: embaralhar    B: queimar    F: seguir a fusão', 320, 338, { o: 0.5, cor: C.creme });
}

export const arcano = {
  nome: 'Arcano dourado', frase: 'Baralho de vidente e astrolábio: ouro sobre verde-noite, cartas ornamentadas e luas que enchem a cada nível.',
  telas: [
    { desenhar: titulo, n: 4, linha: 1, zona: (i) => [33 + i * 152, 90, 118, 210] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => { if (i === 7) return [500, 262, 104, 98]; const g = (i < 3 ? 0.5 + (i - 1) * -0.115 : -0.03 + (i - 4.2) * 0.1) * 6.283; return [320 + Math.cos(g) * 172 - 26, 160 + Math.sin(g) * 122 - 26, 52, 52]; } },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i) => [40 + i * 200, 40, 160, 214] },
  ],
};
