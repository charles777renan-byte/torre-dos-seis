// Estilo 7. Aventura ensolarada: dia claro, botões gordos e redondos, tudo alegre.
import { k, L, A, ret, poli, disco, elipse, linha, luz, alfa, img, asahi, parada, tx, larguraDe, camada, pintar, recortar, redondo, semente, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const C = { traco: '#2a2f6a', creme: '#fff8e4', branco: '#ffffff', sol: '#ffd04a', laranja: '#ff8a3c', verm: '#f0485c', verde: '#5cc46c', azul: '#4aa8f0', roxo: '#9a78e8', fraco: '#7c80b0' };
const TOM = { fogo: ['#ff9a4c', '#e0602c', '#ffe08a'], sangue: ['#f0688a', '#c03a60', '#ffd0d8'], agua: ['#5cb8f4', '#2c7cc8', '#d0f2ff'], tempo: ['#a8b4e0', '#6c78b0', '#eef2ff'] };
/** Botão com volume: contorno, corpo, brilho em cima e beirada embaixo. */
function gordo(x, y, l, a, cor, beira, { r = 10, foco = false, borda = 5 } = {}) { const d = foco ? -2 : 0; redondo(x - 2, y - 2 + d, l + 4, a + borda + 4 - d, r + 2, foco ? C.branco : C.traco); if (foco) redondo(x - 4, y - 4 + d, l + 8, a + borda + 8 - d, r + 4, C.traco), redondo(x - 2, y - 2 + d, l + 4, a + borda + 4 - d, r + 2, C.branco); redondo(x, y + borda, l, a, r, beira); redondo(x, y + d, l, a, r, cor); alfa(0.45, () => redondo(x + r * 0.7, y + 3 + d, l - r * 1.4, 4, 2, C.branco)); }
const nuvem = (x, y, e) => { for (const [dx, dy, r] of [[0, 0, 14], [18, -6, 18], [38, -2, 15], [54, 3, 10], [-14, 4, 9]]) disco(x + dx * e, y + dy * e + 3, r * e, '#c4e8fc'); for (const [dx, dy, r] of [[0, 0, 14], [18, -6, 18], [38, -2, 15], [54, 3, 10], [-14, 4, 9]]) disco(x + dx * e, y + dy * e, r * e, C.branco); };
function torreClara(cx, base, e) { for (let i = 0; i < 6; i++) { const l = (74 - i * 9) * e; const h = 38 * e; const y = base - (i + 1) * h; ret(cx - l / 2, y, l, h, i % 2 ? '#f4dcb8' : '#fbeacb'); ret(cx + l * 0.22, y, l * 0.28, h, i % 2 ? '#d8b48c' : '#e2c49c'); ret(cx - l / 2 - 4 * e, y - 2 * e, l + 8 * e, 6 * e, ['#e0705c', '#e8985c', '#e8c45c', '#7cc47c', '#5ca8e0', '#a084dc'][i]); for (const q of [-0.25, 0.08]) { ret(cx + l * q, y + 13 * e, 8 * e, 13 * e, '#5a7cc0'); ret(cx + l * q, y + 13 * e, 8 * e, 3 * e, '#a8d4f4'); } } const y = base - 6 * 38 * e; poli([[cx - 22 * e, y], [cx + 22 * e, y], [cx, y - 44 * e]], '#e0506c'); poli([[cx + 4 * e, y], [cx + 22 * e, y], [cx, y - 44 * e]], '#b03a58'); ret(cx - 1, y - 60 * e, 2, 18 * e, C.traco); poli([[cx + 1, y - 60 * e], [cx + 20 * e, y - 54 * e], [cx + 1, y - 48 * e]], C.sol); }
function dia(nome, torre) { pintar(nome, () => { ['#5cb4f4', '#74c2f8', '#8cd0fa', '#a8defc', '#c4ecfe', '#def6ff'].forEach((c, i) => { ret(0, i * 46, L, A, c); }); disco(70, 60, 46, '#d8f0fc'); disco(70, 60, 32, '#fff2b0'); disco(70, 60, 26, C.sol); nuvem(180, 70, 1); nuvem(560, 54, 1.1); nuvem(330, 128, 0.8); nuvem(20, 164, 0.9); if (torre) torreClara(torre, 300, 1); elipse(120, 392, 330, 130, '#a4dc9c'); elipse(560, 400, 340, 130, '#8cd088'); elipse(320, 440, 520, 146, '#6cc070'); elipse(320, 442, 520, 146, '#7ccc78'); const r = semente(3); for (let i = 0; i < 70; i++) { const x = r() * L; const y = 312 + r() * 44; ret(x, y, 1, 3, '#4ca458'); ret(x + 2, y + 1, 1, 2, '#4ca458'); if (r() < 0.25) { disco(x + 6, y, 2, [C.branco, C.sol, '#ff9ab0'][Math.floor(r() * 3)]); ret(x + 6, y, 1, 1, C.laranja); } } }); }

const MENU = [['Subir a torre', C.laranja, '#d05c1c', 'escadaria'], ['Arsenal', C.azul, '#2c74c0', 'peca_forja'], ['Grimório', C.roxo, '#6c4cbc', 'icone_arcoIris'], ['Opções', C.verde, '#388c4c', 'icone_ampulheta']];
function titulo(t, foco) {
  dia('d1', 520); [['Torre', 36, 10], ['dos Seis', 74, 56]].forEach(([s, x, y], i) => { tx(s, x, y + 5, { e: 4, cor: C.traco, contorno: C.traco }); tx(s, x, y, { e: 4, cor: i ? C.sol : C.branco, contorno: C.traco }); });
  MENU.forEach(([s, c, b, ic], i) => { const f = i === foco; const y = 122 + i * 52; gordo(44 + (f ? 8 : 0), y, 214, 38, c, b, { r: 14, foco: f }); disco(68 + (f ? 8 : 0), y + 18, 15, C.creme); if (i) img(ic, 68 + (f ? 8 : 0), y + 18, { e: 1 }); else img('seta', 69 + (f ? 8 : 0), y + 18, { cor: C.laranja }); tx(s, 96 + (f ? 8 : 0), y + 4, { e: 2, cor: C.branco, contorno: C.traco }); });
  asahi(388, 342, 4, `asahi_corre_${Math.floor(t * 9) % 8}`); img(`slime_${Math.floor(t * 8) % 8}`, 306, 326, { e: 2 });
}

function preparo(t, foco) {
  dia('d2', 0); redondo(14, 40, 190, 252, 16, C.traco); redondo(16, 42, 186, 248, 14, C.creme); redondo(436, 40, 190, 176, 16, C.traco); redondo(438, 42, 186, 172, 14, C.creme);
  gordo(38, 26, 142, 26, C.azul, '#2c74c0', { r: 12, borda: 3 }); tx('Equipamento', 109, 26, { e: 2, o: 0.5, cor: C.branco }); gordo(460, 26, 142, 26, C.roxo, '#6c4cbc', { r: 12, borda: 3 }); tx('Habilidade', 531, 26, { e: 2, o: 0.5, cor: C.branco });
  PECAS.forEach((p, i) => { const f = foco === i; const y = 66 + i * 74; gordo(28, y, 162, 58, f ? '#fff0b8' : C.branco, f ? C.sol : '#d8d4e8', { r: 12, foco: f, borda: 4 }); disco(60, y + 29, 24, f ? C.sol : '#e4ecfc'); img(p.icone, 60, y + 29, { e: 2 }); tx(p.nome.split(' ')[0], 92, y + 6, { e: 2, cor: C.traco }); tx(p.nome.split(' ').slice(1).join(' '), 92, y + 32, { cor: C.fraco }); });
  HABILIDADES.forEach((h, i) => { const f = foco === 3 + i; const x = 454 + (i % 2) * 80; const y = 66 + Math.floor(i / 2) * 72; gordo(x, y, 74, 56, i === 0 ? C.sol : f ? '#fff0b8' : C.branco, i === 0 ? '#e09c2c' : f ? C.sol : '#d8d4e8', { r: 12, foco: f, borda: 4 }); disco(x + 37, y + 28, 22, C.traco); img(h.icone, x + 37, y + 28, { e: 2 }); });
  elipse(320, 296, 74, 14, '#5cb064'); asahi(320, 300, 5, parada(t));
  const item = foco < 3 ? PECAS[foco] : foco < 7 ? HABILIDADES[foco - 3] : { nome: 'Tudo pronto!', texto: 'Asahi mal pode esperar para subir.' };
  redondo(214, 24, 212, 62, 14, C.traco); poli([[306, 84], [334, 84], [320, 100]], C.traco); redondo(216, 26, 208, 58, 12, C.branco); poli([[309, 82], [331, 82], [320, 96]], C.branco); tx(item.nome, 320, 26, { e: item.nome.length > 15 ? 1 : 2, o: 0.5, cor: C.laranja }); tx(item.ganha ?? item.texto, 320, 51, { o: 0.5, cor: C.traco }); if (item.paga) tx(item.paga, 320, 66, { o: 0.5, cor: C.verm });
  gordo(440, 246, 182, 56, C.laranja, '#d05c1c', { r: 20, foco: foco === 7, borda: 8 }); tx('Subir!', 531, 246, { e: 4, o: 0.5, cor: C.branco, contorno: C.traco });
  gordo(28, 312, 90, 26, C.branco, '#d8d4e8', { r: 10, borda: 4 }); tx('Voltar', 73, 311, { e: 2, o: 0.5, cor: C.traco });
}

const pilula = (x, y, l, a, p, cor, claro) => { redondo(x - 3, y - 3, l + 6, a + 6, a / 2 + 3, C.traco); redondo(x - 1, y - 1, l + 2, a + 2, a / 2 + 1, C.branco); redondo(x, y, l, a, a / 2, '#5a5f94'); if (p > 0.05) { redondo(x, y, l * p, a, a / 2, cor); alfa(0.6, () => redondo(x + 5, y + 2, l * p - 10, 3, 1, claro)); } };
function coracao(cx, cy, r) { for (const [d, c] of [[3, C.traco], [1, C.branco], [0, C.verm]]) { disco(cx - r * 0.5, cy - r * 0.3, r * 0.62 + d, c); disco(cx + r * 0.5, cy - r * 0.3, r * 0.62 + d, c); poli([[cx - r * 1.05 - d, cy], [cx + r * 1.05 + d + 1, cy], [cx, cy + r * 1.2 + d]], c); } disco(cx - r * 0.55, cy - r * 0.45, 2, C.branco); }
function partida(t) {
  luta(t);
  pilula(44, 18, 160, 14, 0.72, C.verm, '#ffc0c8'); coracao(28, 24, 15); tx('72', 124, 17, { o: 0.5, contorno: C.traco }); pilula(48, 42, 120, 7, 0.64, C.azul, '#d0f2ff'); tx('Nível 14', 176, 38, { contorno: C.traco });
  redondo(262, 8, 116, 34, 16, C.traco); redondo(264, 10, 112, 30, 14, C.creme); tx('03:42', 320, 11, { e: 2, o: 0.5, cor: C.traco });
  pilula(484, 18, 118, 12, 0.58, C.sol, C.branco); disco(612, 24, 17, C.traco); disco(612, 24, 15, C.roxo); img('icone_coroa', 612, 24); tx('Chefe em 1:18', 598, 36, { o: 1, contorno: C.traco });
  PODERES.forEach((p, i) => { const x = 212 + i * 46; const y = 310; const T = p ? TOM[p[0].slice(6)] : ['#e4e6f4', '#b0b4d8', '#fff']; gordo(x, y, 38, 34, T[0], T[1], { r: 11, borda: 4 }); if (p) { disco(x + 19, y + 16, 14, C.creme); img(p[0], x + 19, y + 16); disco(x + 35, y + 34, 9, C.traco); disco(x + 35, y + 34, 7, C.sol); tx(String(p[1]), x + 36, y + 27, { o: 0.5, cor: C.traco }); } else tx('+', x + 19, y + 2, { e: 2, o: 0.5, cor: '#8a90c0' }); });
  disco(422, 330, 25, C.traco); disco(422, 332, 22, '#d05c1c'); disco(422, 328, 22, C.laranja); disco(422, 328, 16, C.creme); img('icone_pulsoArcano', 422, 328);
}

function cartas(t, foco) {
  dia('d3', 0); alfa(0.25, () => { for (let i = 0; i < 16; i++) { const g = (i / 16) * 6.283 + t * 0.05; poli([[320, 170], [320 + Math.cos(g) * 460, 170 + Math.sin(g) * 460], [320 + Math.cos(g + 0.19) * 460, 170 + Math.sin(g + 0.19) * 460]], C.branco); } });
  poli([[146, 22], [170, 14], [170, 46], [146, 54], [156, 38]], '#c03a60'); poli([[494, 22], [470, 14], [470, 46], [494, 54], [484, 38]], '#c03a60'); redondo(166, 6, 308, 38, 8, C.traco); redondo(168, 8, 304, 34, 6, C.verm); tx('Subiu para o nível 14!', 320, 11, { e: 2, o: 0.5, cor: C.branco, contorno: '#8a2040' });
  CARTAS.forEach((c, i) => { const f = i === foco; const x = 34 + i * 198; const y = f ? 58 + Math.abs(Math.sin(t * 3)) * -3 : 72; const T = TOM[c.elemento]; gordo(x, y, 176, 236, f ? C.branco : C.creme, T[1], { r: 18, foco: f, borda: 8 }); redondo(x + 7, y + 7, 162, 104, 13, T[0]); recortar([[x + 7, y + 11], [x + 169, y + 11], [x + 169, y + 111], [x + 7, y + 111]], () => { elipse(x + 88, y + 126, 100, 46, T[2]); for (let q = 0; q < 6; q++) disco(x + 20 + q * 27, y + 24 + ((q * 29) % 44), 3 + (q % 3), T[2]); }); img(c.icone, x + 88, y + 58, { e: 4 }); tx(c.nome, x + 88, y + 114, { o: 0.5, cor: T[1] }); tx(c.antes ? `Nível ${c.depois}` : 'Nova!', x + 88, y + 123, { e: 2, o: 0.5, cor: C.traco }); for (let q = 0; q < 5; q++) { const on = q < c.depois; const novo = on && q >= c.antes; redondo(x + 26 + q * 26, y + 154, 20, 7, 3, on ? (novo ? (Math.sin(t * 6) > 0 ? C.sol : C.laranja) : T[0]) : '#d8d4e8'); } tx(c.texto, x + 14, y + 166, { cor: C.traco, l: 150, entre: -1 }); redondo(x + 10, y + 206, 156, 24, 11, T[2]); img(c.leva, x + 25, y + 218); tx(c.fusao, x + 40, y + 211, { cor: C.traco }); });
  tx('Enter: escolher    R: outras três    B: banir    F: seguir a fusão', 320, 334, { o: 0.5, cor: C.branco, contorno: C.traco });
}

export const sol = {
  nome: 'Aventura ensolarada', frase: 'Dia claro, botões grandes e redondos e cores alegres. O oposto do que o jogo é hoje.',
  telas: [
    { desenhar: titulo, n: 4, linha: 1, zona: (i) => [44, 122 + i * 52, 214, 44] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => (i < 3 ? [28, 66 + i * 74, 162, 60] : i < 7 ? [454 + ((i - 3) % 2) * 80, 66 + Math.floor((i - 3) / 2) * 72, 74, 60] : [440, 246, 182, 62]) },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i) => [34 + i * 198, 66, 176, 240] },
  ],
};
