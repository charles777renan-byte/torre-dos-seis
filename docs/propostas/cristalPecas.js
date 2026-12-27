// Peças do estilo Pedra e cristal: painel, bloco, cantos de foco, vaga, barra e símbolos.
import { k, ret, disco, tx, alfa, poli, luz, semente, img, L, A } from './base.js';

export const C = { ardosia: '#1b1a2c', funda: '#100f1c', pedra: '#6f7090', clara: '#a9abc6', junta: '#3a3a56', bronze: '#d89a4c', brilho: '#ffe0a0', pano: '#8c2340', panoLuz: '#b8365a', texto: '#f4f0ff', fraco: '#a8a6c4', ouro: '#ffd35c', sobe: '#7cf08c', cai: '#ff8a8a' };
export const TOM = { fogo: ['#4a2014', '#ff9a4c'], sangue: ['#4a1428', '#ff6a8c'], agua: ['#142f5a', '#5cb0ff'], tempo: ['#2c3150', '#c4d0e8'] };
export const ACAO = { azul: ['#3a7ce0', '#1f4a9c', '#8cc0ff'], verm: ['#d8404c', '#8c1f30', '#ff9a9a'], ouro: ['#d89a2c', '#8c5a14', '#ffe08c'], pedra: ['#55566f', '#2e2e44', '#8e90ac'] };

/** Painel de ardósia com moldura de pedra e rebites de bronze. A faixa do título é o pano do cachecol. */
export function painel(x, y, l, a, titulo = '') {
  alfa(0.45, () => ret(x + 3, y + 4, l, a, '#05050c')); ret(x, y, l, a, C.funda); ret(x + 1, y + 1, l - 2, a - 2, C.pedra); ret(x + 1, y + 1, l - 2, 1, C.clara); ret(x + 1, y + 1, 1, a - 2, C.clara); ret(x + 3, y + 3, l - 6, a - 6, C.junta); ret(x + 4, y + 4, l - 8, a - 8, C.ardosia);
  for (const [cx, cy] of [[x - 1, y - 1], [x + l - 6, y - 1], [x - 1, y + a - 6], [x + l - 6, y + a - 6]]) { ret(cx, cy, 7, 7, C.funda); ret(cx + 1, cy + 1, 5, 5, C.bronze); ret(cx + 1, cy + 1, 4, 1, C.brilho); ret(cx + 1, cy + 1, 1, 4, C.brilho); }
  if (titulo) { ret(x + 4, y + 4, l - 8, 20, C.pano); ret(x + 4, y + 4, l - 8, 2, C.panoLuz); for (let i = x + 6; i < x + l - 6; i += 4) ret(i, y + 21, 2, 1, C.bronze); tx(titulo, x + 14, y + 7, { cor: C.texto }); }
}
/** Bloco de pedra que afunda: usado em todo botão. */
export function bloco(x, y, l, a, [cor, sombra, topo], foco) { const d = foco ? 1 : 0; ret(x - 1, y - 1 + d, l + 2, a + 5 - d, C.funda); ret(x, y + a, l, 3, sombra); ret(x, y + d, l, a, cor); ret(x, y + d, l, 2, topo); ret(x, y + d, 2, a, topo); ret(x + l - 2, y + d, 2, a, sombra); }
/** Foco: quatro cantos de bronze que respiram. */
export function cantos(x, y, l, a, t) { const d = 4 + (Math.sin(t * 6) > 0 ? 1 : 0); const [x0, y0, x1, y1] = [x - d, y - d, x + l + d, y + a + d]; for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) for (const [g, cor] of [[4, C.funda], [2, C.ouro]]) { const f = g === 4 ? 1 : 0; ret(sx > 0 ? cx - f : cx - 9 - f, sy > 0 ? cy - f : cy - 2 - f, 9 + f * 2, g, cor); ret(sx > 0 ? cx - f : cx - 2 - f, sy > 0 ? cy - f : cy - 9 - f, g, 9 + f * 2, cor); } }
export const vaga = (x, y, l, cor = C.junta, fundo = C.funda) => { ret(x, y, l, l, cor); ret(x + 1, y + 1, l - 2, l - 2, fundo); };
export const cadeado = (x, y) => { ret(x - 3, y - 5, 6, 1, C.pedra); ret(x - 4, y - 4, 2, 4, C.pedra); ret(x + 2, y - 4, 2, 4, C.pedra); ret(x - 5, y, 10, 7, C.pedra); ret(x - 1, y + 2, 2, 3, C.funda); };
export const moeda = (x, y) => { disco(x, y, 5, C.funda); disco(x, y, 4, C.ouro); ret(x, y - 2, 1, 5, '#a86c1c'); };
export const caveira = (x, y) => { ret(x - 5, y - 5, 11, 9, C.funda); ret(x - 3, y + 3, 7, 3, C.funda); ret(x - 4, y - 4, 9, 7, C.texto); ret(x - 2, y + 2, 5, 3, C.texto); ret(x - 2, y - 1, 2, 2, C.funda); ret(x + 1, y - 1, 2, 2, C.funda); };
export const barra = (x, y, l, a, p, cor, claro) => { ret(x - 1, y - 1, l + 2, a + 2, C.funda); ret(x, y, l, a, '#34233a'); ret(x, y, l * p, a, cor); ret(x, y, l * p, 1, claro); };
/** A festa: raios girando e cristais de mana caindo. "calma" deixa tudo parado e mais fraco. */
export function festa(cx, cy, t, cores, { forca = 0.62, cristais = 46 } = {}) {
  alfa(forca, () => { for (let i = 0; i < 18; i++) { const g = (i / 18) * 6.283 + t * 0.12; poli([[cx, cy], [cx + Math.cos(g) * 520, cy + Math.sin(g) * 520], [cx + Math.cos(g + 0.17) * 520, cy + Math.sin(g + 0.17) * 520]], cores[i % cores.length]); } });
  const r = semente(5); for (let i = 0; i < cristais; i++) { const x = r() * L; const v = 50 + r() * 70; const y = ((r() * 400 + t * v) % 400) - 20; img(`cristal_${i % 3}`, x + Math.sin(t * 2 + i) * 4, y, { e: i % 4 ? 1 : 2, vira: Math.sin(t * 5 + i) > 0 }); }
}
/** Faixa de pano do cachecol, com a ponta para a direita. */
export function pano(x, y, l, a = 22) { poli([[x, y + 4], [x + l, y], [x + l + 14, y + a / 2], [x + l, y + a], [x, y + a + 4]], C.pano); poli([[x, y + 4], [x + l, y], [x + l + 2, y + 3], [x, y + 7]], C.panoLuz); }
/** Botão com a tecla dentro e, se preciso, a conta no canto. */
export function botao(x, y, l, tecla, nome, cor, { foco = false, conta = '', t = 0, a = 24 } = {}) { bloco(x, y, l, a, ACAO[cor], foco); const lt = tecla ? tecla.length * 7 + 8 : 0; const d = foco ? 1 : 0; if (tecla) { ret(x + 5, y + 4 + d, lt, a - 8, C.funda); tx(tecla, x + 5 + lt / 2, y + a / 2 - 7 + d, { o: 0.5, cor: C.texto }); } tx(nome, x + 5 + lt + (l - lt - 10) / 2, y + a / 2 - 7 + d, { o: 0.5, cor: C.texto, contorno: ACAO[cor][1] }); if (conta) { disco(x + l - 3, y - 1, 8, C.funda); disco(x + l - 3, y - 1, 7, C.ouro); tx(conta, x + l - 2, y - 8, { o: 0.5, cor: C.funda }); } if (foco) cantos(x, y, l, a + 3, t); }
