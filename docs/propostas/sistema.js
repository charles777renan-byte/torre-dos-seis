// Estilo 4. Janela do sistema: a tela de status mágica de quem foi invocada para outro mundo.
import { k, L, A, ret, poli, disco, aro, arcoDe, linha, luz, alfa, img, asahi, parada, tx, larguraDe, textura, pintar, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const C = { fundo: '#0a1230', ciano: '#5ce8ff', claro: '#eafcff', azul: '#2f7ad8', violeta: '#a58cff', ouro: '#ffcf5c', perigo: '#ff6a8a' };
const COR = { fogo: '#ff9a4c', sangue: '#ff6a8a', agua: '#5cb8ff', tempo: '#d8e4ff' };
const chanfro = (x, y, l, a, q = 9) => [[x + q, y], [x + l, y], [x + l, y + a - q], [x + l - q, y + a], [x, y + a], [x, y + q]];
/** Vidro mágico: transparente, com linhas de varredura e cantos marcados. */
function janela(x, y, l, a, { foco = false, cor = C.ciano, q = 9, cheia = false, t = 0 } = {}) {
  if (foco) alfa(0.18, () => { for (let i = 1; i < 5; i++) poli(chanfro(x - i * 2, y - i * 2, l + i * 4, a + i * 4, q), cor); });
  if (cheia) poli(chanfro(x, y, l, a, q), cor); else { alfa(0.86, () => poli(chanfro(x, y, l, a, q), '#0c1a44')); alfa(0.35, () => poli(chanfro(x, y, l, Math.min(a, 26), q), '#2f7ad8')); alfa(0.07, () => { for (let i = 2; i < a - 1; i += 3) ret(x + (i < q ? q - i : 0), y + i, l - (i < q ? q - i : 0) - (i > a - q ? i - a + q : 0), 1, '#bff4ff'); }); }
  const p = chanfro(x, y, l - 1, a - 1, q); p.forEach((u, i) => { const v = p[(i + 1) % p.length]; linha(...u, ...v, cor); });
  for (const [cx, cy, sx, sy] of [[x + l - 1, y, -1, 1], [x, y + a - 1, 1, -1]]) { ret(Math.min(cx, cx + sx * 12), cy + (sy < 0 ? -1 : -1), 13, 3, cor); ret(cx + (sx < 0 ? -1 : -1), Math.min(cy, cy + sy * 12), 3, 13, cor); }
}
const aviso = (s, x, y, cor = C.ciano) => { ret(x, y + 4, 3, 7, cor); tx(s, x + 8, y, { cor }); };
function runas(cx, cy, r, t, cor, a = 0.5) { alfa(a, () => { aro(cx, cy, r, cor); aro(cx, cy, r - 3, cor); aro(cx, cy, r - 14, cor, 3, t); for (let i = 0; i < 18; i++) { const g = (i / 18) * 6.283 + t * 0.12; const x = cx + Math.cos(g) * (r - 8); const y = cy + Math.sin(g) * (r - 8); ret(x - 2, y - 2, 1 + (i % 3), 5, cor); ret(x, y - 2 + (i % 4), 3, 1, cor); } for (let i = 0; i < 8; i++) { const g = (i / 8) * 6.283 - t * 0.08; const h = g + 6.283 * 3 / 8; linha(cx + Math.cos(g) * (r - 14), cy + Math.sin(g) * (r - 14), cx + Math.cos(h) * (r - 14), cy + Math.sin(h) * (r - 14), cor); } }); }

const MENU = [['Subir a torre', 'andar 1'], ['Arsenal', '13 peças'], ['Grimório', '45 fusões'], ['Opções', '']];
function titulo(t, foco) {
  k.drawImage(textura('paisagem'), 0, 0); ret(0, 0, L, A, 'rgba(10,18,60,0.35)');
  runas(150, 214, 128, t, C.ciano, 0.45); luz(150, 236, 110, '#2f7ad8', 0.07, 5);
  asahi(150, 334, 5, parada(t));
  janela(292, 22, 324, 92, { t }); aviso('Você foi invocada', 308, 30); tx('Torre dos Seis', 306, 46, { e: 4, cor: C.claro, contorno: '#123a7a' });
  MENU.forEach(([s, d], i) => { const f = i === foco; const x = 330 + i * 10 - (f ? 14 : 0); const y = 132 + i * 46 + Math.sin(t * 1.6 + i) * 1.5; janela(x, y, f ? 280 : 250, 36, { foco: f, cheia: f, cor: f ? C.ciano : '#3f8ad8' }); tx(s, x + 18, y + 4, { e: 2, cor: f ? '#0a2050' : C.claro }); tx(d, x + (f ? 266 : 238), y + 11, { o: 1, cor: f ? '#0a2050' : '#9ac8f0' }); });
  tx('Setas: escolher    Enter: abrir', 470, 330, { o: 0.5, cor: C.claro, contorno: C.fundo });
}

function fundo(t) { pintar('s-f', () => { ret(0, 0, L, A, C.fundo); alfa(0.3, () => k.drawImage(textura('paisagem'), 0, 0)); ret(0, 0, L, A, 'rgba(10,18,48,0.45)'); for (let x = 0; x < L; x += 32) alfa(0.12, () => ret(x, 0, 1, A, C.ciano)); for (let y = 8; y < A; y += 32) alfa(0.12, () => ret(0, y, L, 1, C.ciano)); }); }
const hexa = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map((i) => [cx + Math.cos((i / 6) * 6.283 + 0.5236) * r, cy + Math.sin((i / 6) * 6.283 + 0.5236) * r]);
function casa(cx, cy, r, icone, { foco, usa, e = 2, cor = C.ciano }) { if (foco) alfa(0.25, () => poli(hexa(cx, cy, r + 6), cor)); poli(hexa(cx, cy, r), foco ? C.claro : usa ? cor : '#3f8ad8'); poli(hexa(cx, cy, r - 2), foco ? '#1c4a9a' : usa ? '#143a7c' : '#0c1a44'); img(icone, cx, cy, { e }); }
function preparo(t, foco) {
  fundo(t); aviso('Estado da invocada', 24, 10); tx('Asahi', 24, 22, { e: 4, cor: C.claro, contorno: '#123a7a' });
  janela(20, 84, 176, 164); [['Vida', '92', 0.7], ['Dano', '+12%', 0.62], ['Velocidade', '90', 0.5], ['Esquiva', '1,4 s', 0.82]].forEach(([n, v, p], i) => { const y = 98 + i * 36; tx(n, 34, y, { cor: '#9ac8f0' }); tx(v, 182, y - 9, { e: 2, o: 1, cor: C.claro }); ret(34, y + 18, 148, 4, '#1c3468'); ret(34, y + 18, 148 * p, 4, C.ciano); ret(34 + 148 * p - 2, y + 17, 2, 6, C.claro); });
  runas(320, 176, 112, t, C.ciano, 0.4); poli([[262, 286], [378, 286], [398, 298], [242, 298]], '#1c4a9a'); alfa(0.14, () => poli([[250, 290], [390, 290], [360, 60], [280, 60]], C.ciano)); asahi(320, 290, 4, parada(t));
  [[226, 116], [226, 196], [414, 116]].forEach(([x, y], i) => { linha(x + (x < 320 ? 24 : -24), y, x < 320 ? 284 : 356, y + 34, foco === i ? C.claro : '#3f8ad8'); casa(x, y, 27, PECAS[i].icone, { foco: foco === i }); });
  tx('Habilidade', 462, 74, { cor: '#9ac8f0' });
  HABILIDADES.forEach((h, i) => { const f = foco === 3 + i; const y = 90 + i * 40; janela(458, y, 162, 34, { foco: f, cor: f ? C.claro : i ? '#3f8ad8' : C.ouro, q: 7 }); img(h.icone, 476, y + 17); tx(h.nome, 494, y + 10, { cor: f ? C.claro : i ? '#c8e4ff' : C.ouro }); });
  const item = foco < 3 ? PECAS[foco] : foco < 7 ? HABILIDADES[foco - 3] : { nome: 'Pronta para subir', texto: 'O portal abre no andar 1' };
  janela(20, 304, 420, 46); tx(item.nome, 34, 303, { e: 2, cor: C.ouro }); tx(item.ganha ? `${item.ganha}    ${item.paga}` : item.texto, 34, 330, { cor: C.claro });
  const f = foco === 7; janela(456, 304, 164, 46, { cheia: true, cor: f ? C.claro : C.ciano, foco: f }); tx('Subir', 538, 302, { e: 4, o: 0.5, cor: '#0a2050' });
}

function partida(t) {
  luta(t);
  // Vida e mana em volta de Asahi, onde o olho já está
  alfa(0.6, () => { arcoDe(320, 188, 40, 0.30, 0.70, '#0a1230', 6); arcoDe(320, 188, 40, -0.20, 0.20, '#0a1230', 6); });
  arcoDe(320, 188, 40, 0.30, 0.30 + 0.4 * 0.72, C.perigo, 3); arcoDe(320, 188, 40, 0.20, 0.20 - 0.4 * 0.64, C.ciano, 3); tx('72', 272, 181, { o: 1, contorno: C.fundo, cor: '#ffd0da' });
  janela(238, 6, 164, 34, { q: 7 }); tx('03:42', 320, 9, { e: 2, o: 0.5, cor: C.claro }); ret(250, 42, 140, 3, '#0a1230'); ret(250, 42, 82, 3, C.ouro); tx('1. Masmorra', 320, 46, { o: 0.5, contorno: C.fundo, cor: '#bfe4ff' });
  PODERES.forEach((p, i) => { const cx = 226 + i * 46; const cor = p ? COR[p[0].slice(6)] : '#3f8ad8'; poli(hexa(cx, 330, 23), cor); poli(hexa(cx, 330, 21), '#0c1a44'); if (p) { img(p[0], cx, 326); for (let q = 0; q < 5; q++) ret(cx - 12 + q * 5, 339, 4, 3, q < p[1] ? cor : '#1c3468'); } });
  poli(hexa(424, 330, 27), C.ouro); poli(hexa(424, 330, 25), '#143a7c'); img('icone_pulsoArcano', 424, 326); tx('Espaço', 424, 337, { o: 0.5, cor: C.ouro, contorno: C.fundo });
  janela(12, 12, 118, 40, { q: 7 }); aviso('Nível 14', 22, 16); tx('1.034 abates', 30, 31, { cor: '#9ac8f0' });
  janela(494, 12, 134, 40, { q: 7, cor: C.violeta }); img('icone_furia', 512, 32); tx('Fúria Rubra', 526, 16, { cor: C.claro }); tx('Fogo 4/5  Sangue 3/5', 526, 31, { cor: '#c8bcff' });
}

function cartas(t, foco) {
  fundo(t); runas(320, 180, 220, t, '#2f7ad8', 0.35);
  janela(170, 8, 300, 44, { cor: C.ouro }); tx('Você chegou ao nível 14', 320, 10, { e: 2, o: 0.5, cor: C.ouro }); tx('Escolha o que despertar', 320, 34, { o: 0.5, cor: C.claro });
  CARTAS.forEach((c, i) => {
    const f = i === foco; const x = 28 + i * 200; const y = (f ? 64 : 76) + Math.sin(t * 1.5 + i) * 1.5; const cor = COR[c.elemento]; const cx = x + 92;
    alfa(f ? 1 : 0.7, () => {
      janela(x, y, 184, 244, { foco: f, cor });
      // Projetor: base e feixe que sustentam o símbolo
      alfa(0.22, () => poli([[cx - 16, y + 116], [cx + 16, y + 116], [cx + 52, y + 22], [cx - 52, y + 22]], cor)); poli([[cx - 34, y + 112], [cx + 34, y + 112], [cx + 26, y + 121], [cx - 26, y + 121]], cor); ret(cx - 26, y + 115, 52, 2, C.claro);
      for (let q = 0; q < 6; q++) ret(cx - 40 + ((q * 37) % 80), y + 104 - ((t * 24 + q * 17) % 80), 2, 2, cor);
      img(c.icone, cx, y + 62 + Math.sin(t * 2.4 + i) * 3, { e: 4 });
      tx(c.nome, cx, y + 126, { o: 0.5, cor });
      tx(c.antes ? `Nível ${c.depois}` : 'Nova magia', cx, y + 136, { e: 2, o: 0.5, cor: C.claro });
      tx(c.texto, x + 16, y + 170, { cor: '#c8e4ff', l: 156 });
      ret(x + 14, y + 214, 156, 1, cor); img(c.leva, x + 26, y + 229); tx(`Rumo a ${c.fusao}`, x + 40, y + 222, { cor: C.ouro });
    });
  });
  tx('Enter: aceitar    R: outras três    B: banir    F: perseguir a fusão', 320, 336, { o: 0.5, cor: C.claro, contorno: C.fundo });
}

export const sistema = {
  nome: 'Janela do sistema', frase: 'A tela de status de quem caiu em outro mundo: janelas de luz flutuando sobre a cena, com vida e mana em volta de Asahi.',
  telas: [
    { desenhar: titulo, n: 4, linha: 1, zona: (i) => [330 + i * 10, 132 + i * 46, 250, 36] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => (i < 3 ? [[199, 89, 54, 54], [199, 169, 54, 54], [387, 89, 54, 54]][i] : i < 7 ? [458, 90 + (i - 3) * 40, 162, 34] : [456, 304, 164, 46]) },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i) => [28 + i * 200, 70, 184, 240] },
  ],
};
