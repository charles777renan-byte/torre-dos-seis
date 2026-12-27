// Estilo 8. Pedra e cristal: a lógica de tela do gênero (cenário vivo, painéis nos lados, escolha em festa) com a pedra, o cachecol e a mana da torre.
import { k, L, A, ret, poli, disco, aro, linha, luz, alfa, img, asahi, parada, tx, larguraDe, textura, pintar, recortar, semente, luta, CARTAS, PODERES, PECAS, HABILIDADES } from './base.js';

import { C, TOM, ACAO, painel, bloco, cantos, vaga, cadeado, moeda, caveira, barra, festa } from './cristalPecas.js';
import { outras } from './cristalTelas.js';

const MENU = ['Subir', 'Arsenal', 'Grimório', 'Opções'];
const METAS = [['icone_arcoIris', 'Grimório', '12 de 45 fusões', 12 / 45], ['icone_concha', 'Relíquias', '9 de 12 achadas', 0.75], ['icone_ceifador', 'Emblemas', '7 de 12 usados', 7 / 12]];
function titulo(t, foco) {
  k.drawImage(textura('paisagem'), 0, 0); luz(96, 250, 90, '#ffb04c', 0.05, 5);
  METAS.forEach(([ic, n, d, p], i) => { const y = 12 + i * 40; ret(12, y, 158, 36, C.funda); ret(13, y + 1, 156, 34, C.pedra); ret(14, y + 2, 154, 32, C.ardosia); vaga(16, y + 4, 28); img(ic, 30, y + 18); tx(n, 50, y + 3, { cor: C.ouro }); tx(d, 50, y + 14, { cor: C.texto }); ret(50, y + 29, 112, 2, C.junta); ret(50, y + 29, 112 * p, 2, C.sobe); });
  // Letreiro em pedra, com o cachecol passando por trás
  poli([[196, 66], [462, 54], [478, 66], [464, 78], [196, 88]], C.pano); poli([[196, 66], [462, 54], [464, 57], [196, 69]], C.panoLuz);
  for (const [dx, dy, c] of [[0, 5, C.funda], [0, 3, '#c06a2c'], [0, 0, C.texto]]) tx('Torre dos Seis', 326 + dx, 18 + dy, { e: 4, o: 0.5, cor: c, contorno: dy === 0 ? '' : C.funda });
  tx('Suba. Morra. Suba de novo.', 328, 66, { o: 0.5, cor: C.brilho });
  MENU.forEach((s, i) => { const f = i === foco; const l = i ? 104 : 128; const a = i ? 28 : 38; const x = 326 - l / 2; const y = i ? 104 + 14 + i * 42 - 0 : 108; bloco(x, y, l, a, i ? ACAO.pedra : ACAO.azul, f); if (f) cantos(x, y, l, a + 3, t); tx(s, 326, y + (i ? 1 : 6) + (f ? 1 : 0), { e: 2, o: 0.5, cor: C.texto, contorno: C.funda }); if (i === 1) { ret(x + l - 9, y - 6, 13, 15, C.funda); ret(x + l - 8, y - 5, 11, 13, C.ouro); tx('!', x + l - 2, y - 6, { o: 0.5, cor: C.funda }); } });
  img(`slime_${Math.floor(t * 8) % 8}`, 190, 311, { e: 2 }); asahi(96, 338, 4, parada(t));
  painel(470, 196, 158, 112, 'Seus recordes'); [['Andar', '2'], ['Tempo', '14:08'], ['Nível', '27'], ['Abates', '2.316']].forEach(([n, v], i) => { const y = 225 + i * 19; if (i % 2 === 0) ret(476, y - 2, 146, 18, '#25243a'); tx(n, 484, y, { cor: C.fraco }); tx(v, 614, y, { o: 1, cor: C.ouro }); });
  ret(560, 10, 68, 20, C.funda); moeda(572, 20); tx('1.284', 622, 13, { o: 1, cor: C.ouro });
}

const NOMES = ['Asahi', '?', '?', '?', '?', '?'];
function preparo(t, foco) {
  pintar('x-f', () => { const p = textura('paisagem'); k.drawImage(p, -186, 0); k.save(); k.translate(908 + 186 - 0, 0); k.scale(-1, 1); k.drawImage(p, 0, 0); k.restore(); });
  luz(320, 250, 100, '#ffb04c', 0.05, 5); asahi(322, 334, 5, parada(t));
  painel(10, 12, 200, 334, 'Quem vai subir');
  NOMES.forEach((n, i) => { const x = 20 + (i % 3) * 61; const y = 42 + Math.floor(i / 3) * 68; const usa = i === 0; ret(x, y, 57, 62, usa ? C.ouro : C.junta); ret(x + 2, y + 2, 53, 58, C.funda); recortar([[x + 2, y + 2], [x + 55, y + 2], [x + 55, y + 46], [x + 2, y + 46]], () => { ret(x + 2, y + 2, 53, 44, usa ? '#3a5a9c' : '#18172a'); if (usa) asahi(x + 29, y + 108, 3, 'asahi_parada_0'); else { disco(x + 28, y + 22, 9, '#2c2b44'); poli([[x + 12, y + 46], [x + 18, y + 33], [x + 38, y + 33], [x + 45, y + 46]], '#2c2b44'); cadeado(x + 28, y + 24); } }); tx(n, x + 28, y + 46, { o: 0.5, cor: usa ? C.texto : C.pedra }); });
  ret(18, 182, 184, 1, C.junta); tx('Habilidade', 22, 187, { cor: C.ouro });
  HABILIDADES.forEach((h, i) => { const x = 20 + (i % 2) * 91; const y = 206 + Math.floor(i / 2) * 64; const usa = i === 0; const f = foco === 3 + i; ret(x, y, 87, 58, usa ? C.ouro : C.junta); ret(x + 1, y + 1, 85, 56, usa ? '#33304a' : C.funda); img(h.icone, x + 43, y + 22, { e: 2 }); tx(h.nome, x + 43, y + 43, { o: 0.5, cor: usa ? C.texto : C.fraco }); if (f) cantos(x + 3, y + 3, 81, 52, t); });
  painel(430, 12, 200, 334, 'Asahi');
  tx('Feiticeira do cachecol. Fogo é o primeiro poder dela.', 444, 40, { cor: C.fraco, l: 172 });
  [['Vida', '92'], ['Velocidade', '90']].forEach(([n, v], i) => { const x = 444 + i * 88; ret(x, 72, 84, 20, C.funda); tx(n, x + 6, 75, { cor: C.fraco }); tx(v, x + 78, 75, { o: 1, cor: C.texto }); });
  tx('Equipamento', 444, 98, { cor: C.ouro });
  PECAS.forEach((p, i) => { const y = 116 + i * 58; const f = foco === i; const cor = ['#6ab8ff', '#7ae07c', '#b4bacb'][i]; ret(442, y, 176, 54, f ? '#33304a' : '#232238'); ret(442, y, 2, 54, cor); vaga(449, y + 7, 40, cor, ['#17304e', '#1c3c24', '#2c2e3c'][i]); img(p.icone, 469, y + 27, { e: 2 }); tx(p.nome, 496, y + 3, { cor }); tx(['+12% Fogo e Raio', '-0,6 s na esquiva', '+1 troca de cartas'][i], 496, y + 19, { cor: C.sobe }); tx(['-3% nas outras', '-8 de vida', '-1 banimento'][i], 496, y + 34, { cor: C.cai }); if (f) cantos(446, y + 3, 168, 48, t); });
  const f = foco === 7; bloco(452, 297, 156, 36, ACAO.azul, f); if (f) cantos(452, 297, 156, 39, t); tx('Subir', 530, 302 + (f ? 1 : 0), { e: 2, o: 0.5, cor: C.texto, contorno: C.funda });
  if (foco >= 3 && foco < 7) { const h = HABILIDADES[foco - 3]; const l = larguraDe(h.texto) + 20; ret(320 - l / 2, 14, l, 22, C.funda); tx(h.texto, 320, 18, { o: 0.5, cor: C.texto }); }
}

const PONTOS = [[-9, -14], [12, -7], [17, 6], [-18, 5], [4, 19], [-12, 16], [20, -15], [-21, -8]];
export function radar(cx, cy, r, t) { disco(cx, cy, r + 3, C.funda); disco(cx, cy, r + 2, C.pedra); disco(cx, cy, r, C.funda); aro(cx, cy, r * 0.55, '#2c2b44', 2); PONTOS.forEach(([x, y], i) => ret(cx + x + Math.sin(t + i) * 1.5, cy + y, 2, 2, C.cai)); ret(cx + 9, cy - 21, 4, 4, C.ouro); ret(cx - 23, cy + 12, 4, 4, '#6ff0e0'); poli([[cx, cy - 4], [cx + 4, cy + 3], [cx - 3, cy + 3]], '#7ab8ff'); }
function topo(t, nivel) {
  let x = 14; for (const [d, s] of [[caveira, '1.034 abates']]) { d(x, 17); tx(s, x + 9, 10, { contorno: C.funda }); x += 24 + larguraDe(s); }
  tx('03:42', 320, 7, { e: 2, o: 0.5, contorno: C.funda }); tx(`Nível ${nivel}`, 630, 7, { e: 2, o: 1, contorno: C.funda });
}
function partida(t) {
  luta(t); ret(0, 0, L, 5, C.funda); ret(0, 0, L * 0.64, 4, '#4cc8f0'); ret(0, 0, L * 0.64, 1, '#c4f4ff'); topo(t, 14);
  barra(10, 29, 116, 10, 0.78, '#e0384c', '#ff9aa4'); tx('72/92', 68, 27, { o: 0.5, contorno: C.funda });
  PODERES.concat([null]).forEach((p, i) => { const px = 10 + i * 24; alfa(p ? 1 : 0.55, () => vaga(px, 45, 22, p ? p[2] : C.junta)); if (p) { img(p[0], px + 11, 56); tx(String(p[1]), px + 21, 58, { o: 1, contorno: C.funda, cor: C.ouro }); } });
  [['icone_ima'], ['icone_concha'], null, null].forEach((r, i) => { const px = 10 + i * 24; alfa(r ? 1 : 0.55, () => vaga(px, 72, 22)); if (r) img(r[0], px + 11, 83); });
  ret(10, 100, 118, 18, C.funda); ret(15, 105, 8, 8, C.texto); ret(16, 106, 6, 6, C.funda); tx('Aguente até o chefe', 28, 102, { cor: C.texto });
  radar(597, 62, 28, t);
  // Vida e fôlego embaixo de Asahi, para nunca tirar o olho dela
  barra(300, 214, 40, 4, 0.78, '#e0384c', '#ff9aa4'); barra(300, 220, 40, 2, 0.85, '#ffd35c', C.brilho);
  [['Q', 'icone_esquiva', 1, 34], ['Espaço', 'icone_pulsoArcano', 0.6, 40], ['E', 'icone_coroa', 0.35, 34]].forEach(([s, ic, p, l], i) => { const cx = 270 + i * 50; const y = 334 - l; vaga(cx - l / 2, y, l, p === 1 ? C.ouro : C.pedra); img(ic, cx, y + l / 2, { e: 1 }); if (p < 1) alfa(0.65, () => ret(cx - l / 2 + 1, y + 1, l - 2, (l - 2) * (1 - p), C.funda)); const w = larguraDe(s) + 8; bloco(cx - w / 2, 336, w, 13, ACAO.pedra, false); tx(s, cx, 335, { o: 0.5 }); });
}

const MUDA = [[['Dano', '17', '20'], ['Ritmo', '1,8', '1,4 s']], [['Dano', '18', '22'], ['Gota cura', '1', '2']], [['Dano', '', '11'], ['Ritmo', '', '2,6 s']]];
function cartas(t, foco) {
  luta(t * 0); alfa(0.5, () => ret(0, 0, L, A, '#141030'));
  // A festa: raios girando e chuva de cristais de mana
  festa(320, 184, t, ['#ff9ab0', '#ffe7a0']);
  const cores = ['#ff7a2c', '#ffd35c', '#7ae07c', '#4cc8f0', '#8a7cf0', '#ff6a8c']; for (let i = 0; i < 24; i++) ret(i * 27, 0, 27, 5, cores[(i + Math.floor(t * 8)) % 6]); topo(t, 14);
  painel(10, 40, 146, 214, 'Com você'); tx('Poderes', 22, 68, { cor: C.ouro }); PODERES.concat([null]).forEach((p, i) => { const x = 20 + i * 25; vaga(x, 84, 23, p ? p[2] : C.junta); if (p) { img(p[0], x + 11, 95); tx(String(p[1]), x + 22, 97, { o: 1, contorno: C.funda, cor: C.ouro }); } else if (i === 4) cadeado(x + 11, 95); }); tx('Relíquias', 22, 114, { cor: C.ouro }); ['icone_ima', 'icone_concha', null, null].forEach((n, i) => { const x = 20 + i * 25; vaga(x, 130, 23); if (n) img(n, x + 11, 141); });
  tx('Fusão mais perto', 22, 162, { cor: C.ouro }); vaga(20, 178, 30, '#ff6a8c'); img('icone_furia', 35, 193); tx('Fúria Rubra', 56, 177, { cor: C.texto }); [['icone_fogo', 4, '#ff9a4c'], ['icone_sangue', 3, '#ff6a8c']].forEach(([, n, cor], i) => { for (let q = 0; q < 5; q++) { const prev = foco === i && q === n; ret(56 + q * 17, 193 + i * 8, 15, 5, q < n || (prev && Math.sin(t * 7) > 0) ? (prev ? '#ffffff' : cor) : C.junta); } }); tx('Leve os dois ao 5', 22, 216, { cor: C.fraco }); tx('para fundir.', 22, 229, { cor: C.fraco });
  painel(484, 40, 146, 214, 'Atributos'); [['Vida', '72/92'], ['Cura por segundo', '0,3'], ['Velocidade', '90'], ['Dano', '+8%'], ['Área', '+12%'], ['Ritmo', '+5%'], ['Coleta', '+20%'], ['Mana', '+10%'], ['Defesa', '4%'], ['Esquiva', '1,4 s']].forEach(([n, v], i) => { const y = 68 + i * 18; if (i % 2 === 0) ret(490, y - 2, 134, 17, '#25243a'); tx(n, 496, y, { cor: C.fraco }); tx(v, 618, y, { o: 1, cor: C.texto }); });
  painel(166, 40, 308, 294, 'Escolha um poder');
  CARTAS.forEach((c, i) => { const f = i === foco; const y = 72 + i * 68; const [fundo, cor] = TOM[c.elemento]; const novo = !c.antes; ret(180, y, 280, 60, f ? cor : C.junta); ret(181, y + 1, 278, 58, f ? fundo : '#25243a'); if (f) alfa(0.16, () => poli([[181 + ((t * 160) % 380) - 60, y + 1], [181 + ((t * 160) % 380) - 30, y + 1], [181 + ((t * 160) % 380) - 60, y + 59], [181 + ((t * 160) % 380) - 90, y + 59]].map(([px, py]) => [Math.max(181, Math.min(459, px)), py]), '#ffffff')); vaga(186, y + 7, 46, cor, fundo); img(c.icone, 209, y + 30, { e: 2 });
    tx(c.nome, 240, y + 1, { e: 2, cor: f ? '#ffffff' : C.texto }); let x = 240; for (const [n, a, b] of MUDA[i]) { tx(n, x, y + 27, { cor: C.fraco }); x += larguraDe(n) + 5; if (a) { tx(a, x, y + 27); x += larguraDe(a) + 4; tx('→', x, y + 27, { cor: C.fraco }); x += larguraDe('→') + 4; } tx(b, x, y + 27, { cor: C.sobe }); x += larguraDe(b) + 12; }
    tx(novo ? 'Novo!' : `Nível ${c.depois}`, 240, y + 43, { cor: C.ouro }); const s = `rumo a ${c.fusao}`; tx(s, 452, y + 43, { o: 1, cor }); if (f) cantos(180, y, 280, 60, t); });
  [['B', 'Banir', '1', 'verm'], ['F', 'Seguir', '', 'ouro'], ['R', 'Trocar', '2', 'azul']].forEach(([tc, s, n, cor], i) => { const x = 180 + i * 96; bloco(x, 290, 88, 26, ACAO[cor], false); ret(x + 6, 295, 15, 16, C.funda); tx(tc, x + 14, 296, { o: 0.5, cor: C.texto }); tx(s, x + 27, 296, { cor: C.texto, contorno: ACAO[cor][1] }); if (n) { disco(x + 85, 289, 8, C.funda); disco(x + 85, 289, 7, C.ouro); tx(n, x + 86, 282, { o: 0.5, cor: C.funda }); } });
}

export const cristal = {
  nome: 'Pedra e cristal', frase: 'Inspirado na lógica do Megabonk: cenário vivo com painéis nos lados, luta com a tela limpa e subir de nível em clima de festa.',
  telas: [
    { nome: 'Início', desenhar: titulo, n: 4, linha: 1, zona: (i) => (i ? [274, 118 + i * 42, 104, 31] : [262, 108, 128, 41]) },
    { nome: 'Preparação', desenhar: preparo, n: 8, linha: 2, zona: (i) => (i < 3 ? [442, 116 + i * 58, 176, 54] : i < 7 ? [20 + ((i - 3) % 2) * 91, 206 + Math.floor((i - 3) / 2) * 64, 87, 58] : [452, 297, 156, 39]) },
    { nome: 'Luta', desenhar: partida, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
    { nome: 'Subir de nível', desenhar: cartas, n: 3, linha: 1, zona: (i) => [180, 72 + i * 68, 280, 60] },
    ...outras,
  ],
};
