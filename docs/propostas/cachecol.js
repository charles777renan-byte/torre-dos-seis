// Proposta 3. O cachecol: ação de anime. O cachecol vermelho de Asahi corta a tela e segura o menu.
import { k, L, A, ret, poli, disco, aro, luz, alfa, img, asahi, parada, tx, larguraDe, pintar, recortar, textura, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

const C = { noite: '#171a3c', anil: '#26338a', ceu: '#4a74d8', verm: '#e8283c', escuro: '#8c1030', marfim: '#fff4dc', sol: '#ffc23c' };
const COR = { fogo: ['#e8502c', '#8a2020', '#ffc23c'], sangue: ['#c42c58', '#5a1038', '#ff9ab0'], agua: ['#2c78d0', '#1c2f78', '#9fe8ff'], tempo: ['#7c88b4', '#3a4068', '#ffffff'] };
/** Faixa inclinada: o corte de espada que se repete em toda a interface. */
const faixa = (x, y, l, a, cor, q = 0.35) => poli([[x + a * q, y], [x + l + a * q, y], [x + l, y + a], [x, y + a]], cor);
const pontos = (x0, y0, x1, y1, cor, fn) => { for (let y = y0; y < y1; y += 6) for (let x = x0 + ((y / 6) % 2) * 3; x < x1; x += 6) { const r = fn((x - x0) / (x1 - x0), (y - y0) / (y1 - y0)); if (r > 0.4) disco(x, y, r, cor); } };
/** O cachecol: uma fita que ondula do pescoço até a borda. */
function cachecol(t, x1, y1, x2, y2, larg) {
  const cima = []; const baixo = []; const meio = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40; const x = x1 + (x2 - x1) * u; const y = y1 + (y2 - y1) * u + Math.sin(u * 7 - t * 2.4) * 13 * u; const h = larg * (0.35 + u * 0.65); cima.push([x, y - h / 2]); baixo.unshift([x, y + h / 2]); meio.unshift([x, y + h * 0.18]); }
  poli([...cima, ...baixo], C.verm); poli([...meio.slice().reverse(), ...baixo], C.escuro);
  k.fillStyle = '#ff6464'; for (let i = 0; i < 40; i++) { const [xa, ya] = cima[i]; const [xb, yb] = cima[i + 1]; const n = Math.abs(xb - xa); for (let q = 0; q < n; q++) k.fillRect(Math.round(xa + ((xb - xa) * q) / n), Math.round(ya + ((yb - ya) * q) / n), 1, 2); }
}
const circulo = (cx, cy, r, t, cor) => { aro(cx, cy, r, cor); aro(cx, cy, r - 4, cor, 3, t * 2); aro(cx, cy, r * 0.72, cor); aro(cx, cy, r * 0.4, cor, 2, -t * 2); for (let i = 0; i < 6; i++) { const a = t * 0.15 + (i / 6) * 6.283; const b = a + 2.094; const n = 90; for (let q = 0; q < n; q++) ret(cx + (Math.cos(a) * (n - q) + Math.cos(b) * q) * (r * 0.72 / n), cy + (Math.sin(a) * (n - q) + Math.sin(b) * q) * (r * 0.72 / n), 1, 1, cor); } };

const MENU = ['Subir a torre', 'Arsenal', 'Grimório', 'Opções'];
function titulo(t, foco) {
  pintar('t3', () => {
    ret(0, 0, L, A, C.anil); k.save(); k.globalAlpha = 0.5; k.globalCompositeOperation = 'luminosity'; k.drawImage(textura('paisagem'), 0, 0); k.restore(); ret(0, 0, L, A, 'rgba(38,51,138,0.55)');
    poli([[0, 0], [390, 0], [250, 360], [0, 360]], C.noite); pontos(250, 0, 640, 360, C.noite, (u, v) => 2.6 - u * 4);
  });
  circulo(486, 176, 150, t, '#7ea0ff');
  cachecol(t, 470, 268, -30, 128, 62);
  asahi(486, 392, 6, parada(t));
  tx('Torre', 30, 26, { e: 4, inclina: 0.2, cor: C.marfim, contorno: C.noite }); tx('dos Seis', 92, 66, { e: 4, inclina: 0.2, cor: C.marfim, contorno: C.noite });
  MENU.forEach((s, i) => { const f = i === foco; const x = 40 - i * 9 + (f ? 14 : 0); const y = 148 + i * 44; if (f) { faixa(x - 40, y + 4, 300, 36, C.escuro); faixa(x - 40, y, 296, 36, C.marfim); tx(s, x + 14, y + 3, { e: 2, inclina: 0.2, cor: C.escuro }); poli([[x + 246, y + 9], [x + 262, y + 18], [x + 240, y + 27]], C.verm); } else { faixa(x - 40, y + 3, 230, 30, '#26338a'); tx(s, x + 14, y + 3, { e: 2, inclina: 0.2, cor: '#c8d4ff' }); } });
  tx('Setas e Enter', 612, 338, { o: 1, contorno: C.noite });
}

function preparo(t, foco) {
  pintar('p3', () => { ret(0, 0, L, A, C.anil); poli([[0, 0], [250, 0], [110, 360], [0, 360]], C.verm); pontos(0, 180, 250, 360, C.escuro, (u, v) => v * 4 - u * 4); poli([[250, 0], [262, 0], [122, 360], [110, 360]], C.marfim); poli([[640, 230], [640, 360], [360, 360]], C.noite); });
  circulo(112, 190, 112, t, '#ff8a80');
  asahi(112, 366, 6, parada(t));
  tx('Pronta?', 14, 8, { e: 4, inclina: 0.2, cor: C.marfim, contorno: C.escuro });
  PECAS.forEach((p, i) => { const f = foco === i; const x = 268 - i * 21; const y = 26 + i * 54; const l = f ? 330 : 300; faixa(x, y + 4, l, 46, C.noite); faixa(x, y, l, 46, f ? C.marfim : '#3448ac'); faixa(x, y, 54, 46, f ? C.sol : C.noite); img(p.icone, x + 35, y + 23, { e: 2 }); tx(p.nome, x + 76, y - 1, { e: 2, cor: f ? C.noite : C.marfim }); tx(f ? `${p.ganha}. ${p.paga}` : p.ganha, x + 72, y + 27, { cor: f ? C.escuro : '#b8c8ff' }); });
  HABILIDADES.forEach((h, i) => { const f = foco === 3 + i; const usa = i === 0; const x = 222 + i * 74; const y = 200; faixa(x, y + 4, 66, 58, C.noite); faixa(x, y, 66, 58, f ? C.marfim : usa ? C.sol : '#3448ac'); faixa(x + 4, y + 3, 59, 52, usa || f ? C.noite : '#26338a'); img(h.icone, x + 43, y + 29, { e: 2 }); });
  const h = HABILIDADES[foco >= 3 && foco < 7 ? foco - 3 : 0]; tx(h.nome, 226, 262, { e: 2, cor: C.sol, inclina: 0.2 }); tx(h.texto, 224, 288, { cor: C.marfim });
  const f = foco === 7; faixa(430, 306, 260, 44, C.escuro); faixa(430, 300, 260, 44, f ? C.marfim : C.verm); tx('Subir', 540, 294, { e: 4, o: 0.5, inclina: 0.2, cor: f ? C.verm : C.marfim });
}

function rosto(cx, cy) { faixa(cx - 34, cy - 24, 58, 48, C.noite); faixa(cx - 31, cy - 22, 54, 44, C.verm); recortar([[cx - 14, cy - 22], [cx + 39, cy - 22], [cx + 23, cy + 22], [cx - 31, cy + 22]], () => asahi(cx + 2, cy + 62, 2, 'asahi_parada_0')); }
function partida(t) {
  luta(t);
  faixa(58, 317, 206, 18, C.noite); faixa(61, 319, 200, 14, '#4a1030'); faixa(61, 319, 144, 14, C.verm); faixa(64, 319, 144, 5, '#ff7a70'); tx('72', 74, 303, { e: 2, inclina: 0.2, cor: C.marfim, contorno: C.noite });
  rosto(40, 322); faixa(56, 337, 160, 7, C.noite); faixa(58, 338, 102, 5, '#4ae0e8');
  tx('Nv. 14', 222, 332, { inclina: 0.2, contorno: C.noite });
  PODERES.forEach((p, i) => { const x = 452 + i * 36; const y = 312; const c = p ? COR[p[0].slice(6)] : ['#3a3f68', '#24284a', '#fff']; faixa(x - 2, y - 2, 34, 36, C.noite); faixa(x, y, 30, 32, c[0]); faixa(x, y + 18, 26, 14, c[1]); if (p) { img(p[0], x + 21, y + 14); tx(String(p[1]), x + 24, y + 17, { cor: C.marfim, contorno: C.noite }); } });
  faixa(594, 296, 44, 50, C.noite); faixa(597, 299, 38, 44, C.sol); faixa(600, 302, 32, 38, C.anil); img('icone_pulsoArcano', 623, 321, { e: 1 });
  faixa(-20, 8, 214, 30, C.noite); faixa(-20, 6, 208, 28, C.verm); tx('Andar 1', 14, 5, { e: 2, inclina: 0.2, cor: C.marfim }); tx('03:42', 110, 5, { e: 2, inclina: 0.2, cor: C.sol });
  faixa(436, 10, 220, 18, C.noite); faixa(439, 12, 220, 14, '#3448ac'); faixa(439, 12, 118, 14, C.sol); img('icone_coroa', 624, 19); tx('Chefe em 1:18', 446, 26, { inclina: 0.2, contorno: C.noite });
}

function cartas(t, foco) {
  ret(0, 0, L, A, C.noite);
  // Três cortes de lado a lado. O que está em foco abre, os outros esperam estreitos.
  let x = -46; CARTAS.forEach((c, i) => {
    const f = i === foco; const l = f ? 372 : 168; const [m, e, cl] = COR[c.elemento]; const h = 304; const y = 0; const q = 0.2;
    const forma = [[x + h * q, y], [x + l + h * q - 6, y], [x + l - 6, y + h], [x, y + h]];
    recortar(forma, () => { ret(x, y, l + 90, h, f ? m : e); const cx = x + (f ? 150 : l / 2 + 26); if (f) { for (let a = 0; a < 18; a++) { const g = (a / 18) * 6.283 + t * 0.12; poli([[cx, 118], [cx + Math.cos(g) * 460, 118 + Math.sin(g) * 460], [cx + Math.cos(g + 0.17) * 460, 118 + Math.sin(g + 0.17) * 460]], e); } } pontos(x, 150, x + l + 60, h, f ? C.noite : m, (u, v) => (f ? v * 4 - 0.4 : 2 - v * 2.4)); });
    const cx = x + (f ? 150 : l / 2 + 26); if (f) { disco(cx, 118, 62, C.marfim); disco(cx, 118, 57, e); } img(c.icone, cx, f ? 118 : 130, { e: f ? 5 : 3, a: f ? 1 : 0.75 });
    if (f) {
      tx(c.nome, x + 60, 186, { e: 2, inclina: 0.2, cor: C.marfim, contorno: C.noite }); tx(c.antes ? `Nível ${c.depois}` : 'Nova!', x + 226, 50, { e: 4, inclina: 0.2, cor: C.sol, contorno: C.noite });
      tx(c.texto, x + 54, 216, { cor: C.marfim, contorno: C.noite, l: 270 }); faixa(x + 38, 254, 236, 30, C.noite); img(c.leva, x + 66, 269); tx(`Abre caminho para ${c.fusao}`, x + 82, 262, { cor: C.sol });
    } else { tx(c.antes ? `Nível ${c.depois}` : 'Nova', cx - 12, 172, { e: 2, o: 0.5, inclina: 0.2, cor: C.marfim, contorno: C.noite }); }
    x += l;
  });
  cachecol(t, 660, 336, -30, 318, 40); tx('Subiu de nível!', 24, 304, { e: 2, inclina: 0.2, cor: C.marfim, contorno: C.escuro }); tx('Enter: escolher   R: outras três   B: banir   F: seguir a fusão', 622, 326, { o: 1, cor: C.marfim, contorno: C.escuro });
}

export const cachecol3 = {
  nome: 'O cachecol', frase: 'Energia de abertura de anime: cortes inclinados, letras grandes, Asahi enorme e o cachecol atravessando a tela.',
  telas: [
    { desenhar: titulo, n: 4, linha: 1, zona: (i) => [0, 148 + i * 44, 300, 40] },
    { desenhar: preparo, n: 8, linha: 3, zona: (i) => (i < 3 ? [268 - i * 21, 26 + i * 54, 320, 48] : i < 7 ? [232 + (i - 3) * 74, 200, 66, 58] : [440, 300, 200, 48]) },
    { desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { desenhar: cartas, n: 3, linha: 3, zona: (i, foco) => [-16 + i * 168 + (i > foco ? 204 : 0), 0, i === foco ? 372 : 168, 304] },
  ],
};
