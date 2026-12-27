// Pedra e cristal: as telas além das quatro primeiras. Os textos e valores de poder, fusão e peça são os do jogo.
import { FUSOES, fusaoDoPar } from '../../src/dados/fusoes.js';
import { PODERES, ELEMENTOS } from '../../src/dados/poderes.js';
import { EMBLEMAS } from '../../src/dados/emblemas.js';
import { TRACOS } from '../../src/dados/tracos.js';
import { RELIQUIAS } from '../../src/dados/reliquias.js';
import { EFEITOS } from '../../src/dados/equipamentos.js';
import { AMULETOS } from '../../src/dados/amuletos.js';
import { k, L, A, ret, poli, disco, linha, luz, alfa, img, asahi, parada, tx, larguraDe, textura, pintar, luta } from './base.js';
import { C, ACAO, painel, bloco, cantos, vaga, cadeado, moeda, caveira, barra, festa, pano, botao } from './cristalPecas.js';
import { radar } from './cristal.js';

const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
const RAR = [['Comum', '#b4bacb', '#2c2e3c'], ['Incomum', '#7ae07c', '#1c3c24'], ['Raro', '#6ab8ff', '#17304e'], ['Épico', '#c08aff', '#32205a'], ['Lendário', '#ffc23c', '#4a3410'], ['Mítico', '#ff5a64', '#4a1420']];
const cenario = (forca = 0.62) => { k.drawImage(textura('paisagem'), 0, 0); alfa(forca, () => ret(0, 0, L, A, '#0d0b1c')); };
const estrelinhas = (x, y, n, cor) => { for (let i = 0; i < n; i++) img('estrela', x + i * 11, y, { cor }); };
const pontos = (x, y, n, total, cor, l = 8, a = 5) => { for (let i = 0; i < total; i++) ret(x + i * (l + 2), y, l, a, i < n ? cor : C.junta); };

// ---------- Arsenal ----------
const PECAS = [['forja', 4, 7], ['inverno', 3, 5], ['juramento', 3, 2], ['forja', 2, 9], ['raiz', 2, 4], ['crepusculo', 2, 1], ['juramento', 1, 6], ['inverno', 1, 3], ['raiz', 1, 1], ['crepusculo', 1, 1], ['forja', 0, 2], ['raiz', 0, 1], ['inverno', 0, 1], ['juramento', 0, 1]];
const NOMES = { forja: 'Cajado da Forja', inverno: 'Cajado do Inverno', juramento: 'Cajado do Juramento', raiz: 'Cajado de Raiz', crepusculo: 'Cajado do Crepúsculo' };
const PAR = { forja: 'Fogo e Raio', inverno: 'Gelo e Vento', juramento: 'Sangue e Tempo', raiz: 'Terra e Água', crepusculo: 'Sombra e Luz' };
const FORCA = [1, 1.15, 1.3, 1.45, 1.6, 1.8];
const pct = (r, n) => `+${String(Math.round(12 * FORCA[r] * (1 + (n - 1) * 0.05) * 10) / 10).replace('.', ',')}%`;
function arsenal(t, foco) {
  cenario(); painel(10, 12, 336, 296, 'Arsenal'); moeda(290, 26); tx('1.284', 336, 19, { o: 1, cor: C.ouro });
  [['Cajados', 14], ['Mantos', 9], ['Luvas', 11]].forEach(([n, q], i) => { bloco(22 + i * 104, 42, 100, 18, i ? ACAO.pedra : ACAO.ouro, !i); tx(`${n} ${q}`, 72 + i * 104, 45 + (i ? 0 : 1), { o: 0.5, contorno: C.funda }); });
  for (let i = 0; i < 24; i++) { const x = 22 + (i % 6) * 52; const y = 72 + Math.floor(i / 6) * 57; const p = PECAS[i]; if (!p) { alfa(0.5, () => vaga(x, y, 47)); continue; } const [, cor, fundo] = RAR[p[1]]; vaga(x, y, 47, cor, fundo); if (p[1] > 2) luz(x + 23, y + 22, 18, cor, 0.1, 3); img(`peca_${p[0]}`, x + 23, y + 21, { e: 2 }); tx(String(p[2]), x + 45, y + 34, { o: 1, contorno: C.funda, cor: C.ouro }); for (let q = 0; q <= p[1]; q++) ret(x + 3 + q * 5, y + 41, 3, 3, cor); if (!i) { ret(x, y, 13, 13, C.ouro); tx('E', x + 7, y, { o: 0.5, cor: C.funda }); } if (i === 1) cadeado(x + 39, y + 7); }
  for (let i = 0; i < 24; i++) if (i === foco) cantos(24 + (i % 6) * 52, 74 + Math.floor(i / 6) * 57, 43, 43, t);
  const [id, r, n] = PECAS[foco] ?? PECAS[0]; const [nome, cor, fundo] = RAR[r];
  painel(356, 12, 274, 296, nome); estrelinhas(618 - r * 11, 26, r + 1, cor);
  vaga(368, 42, 64, cor, fundo); if (r > 2) luz(400, 74, 34, cor, 0.1, 4); img(`peca_${id}`, 400, 74 + Math.sin(t * 2) * 2, { e: 3 });
  tx(NOMES[id], 442, 42, { cor }); tx(`Nível ${n}`, 442, 58, { e: 2, cor: C.texto }); pontos(442, 90, n, 10, C.ouro, 15, 6);
  const linhas = [[`${PAR[id]}`, pct(r, n), pct(r, n + 1)], ...(r ? [['Área', `+${3 + r}%`, `+${3.2 + r}%`.replace('.', ',')]] : [])];
  tx('Agora', 540, 116, { o: 1, cor: C.fraco }); tx(`Nível ${n + 1}`, 616, 116, { o: 1, cor: C.sobe }); linhas.forEach(([a, b, c], i) => { const y = 132 + i * 20; ret(368, y - 2, 252, 18, i % 2 ? C.ardosia : '#25243a'); tx(a, 374, y); tx(b, 540, y, { o: 1 }); tx(c, 616, y, { o: 1, cor: C.sobe }); }); tx('-3% nas outras magias', 374, 174, { cor: C.cai });
  ret(368, 194, 250, 1, C.junta); tx(r > 2 ? EFEITOS[id].nome : `No Épico: ${EFEITOS[id].nome}`, 374, 200, { cor: RAR[3][1] }); tx(`${EFEITOS[id].texto}.`, 374, 215, { cor: r > 2 ? C.texto : C.fraco, l: 240 });
  ret(368, 254, 250, 42, C.funda); [0, 1, 2].forEach((i) => { vaga(376 + i * 42, 260, 30, i ? C.junta : cor, i ? C.funda : fundo); if (!i || i < 2) img(`peca_${id}`, 391 + i * 42, 275); if (i < 2) tx('+', 412 + i * 42, 268, { o: 0.5, cor: C.fraco }); }); tx('falta 1 para', 612, 262, { o: 1, cor: C.fraco }); tx(`forjar ${RAR[Math.min(5, r + 1)][0]}`, 612, 276, { o: 1, cor: RAR[Math.min(5, r + 1)][1] });
  [['Enter', foco ? 'Equipar' : 'Tirar', 'azul'], ['U', 'Nível: 45', 'ouro'], ['F', 'Forjar', 'pedra'], ['V', 'Vender: 30', 'verm'], ['T', 'Trancar', 'pedra'], ['Esc', 'Voltar', 'pedra']].forEach(([tc, s, cor2], i) => botao(12 + i * 104, 322, 98, tc, s, cor2));
}

// ---------- Grimório ----------
const TODAS = []; for (let l = 1; l < 10; l++) for (let c = 0; c < l; c++) TODAS.push([c, l, fusaoDoPar(ELEMENTOS[c], ELEMENTOS[l])]);
const vista = (i) => (i * 7) % 11 < 5;
const ABAS = ['Fusões', 'Traços', 'Emblemas', 'Relíquias', 'Peças', 'Raras'];
const casaG = (i) => { const [c, l] = TODAS[i]; return [48 + c * 28, 88 + (l - 1) * 27, 25, 25]; };
function grimorio(t, foco) {
  cenario(); ABAS.forEach((s, i) => { bloco(12 + i * 92, 10, 86, 18, i ? ACAO.pedra : ACAO.ouro, !i); tx(s, 55 + i * 92, 13 + (i ? 0 : 1), { o: 0.5, contorno: C.funda }); }); tx('Tab', 622, 13, { o: 1, contorno: C.funda });
  painel(10, 40, 308, 308, `Fusões: ${TODAS.filter((_, i) => vista(i)).length} de 45`); const [fc, fl, id] = TODAS[foco];
  for (let e = 0; e < 10; e++) { const ic = PODERES[ELEMENTOS[e]].icone; const liga = (e === fc) || (e === fl); if (e) alfa(liga ? 1 : 0.55, () => img(ic, 32, 88 + (e - 1) * 27 + 12)); if (e < 9) alfa(liga ? 1 : 0.55, () => img(ic, 48 + e * 28 + 12, 88 + e * 27 - 14)); }
  TODAS.forEach(([c, l, f], i) => { const [x, y, q] = casaG(i); const v = vista(i); const cor = hex(FUSOES[f].cor); const cruz = c === fc || l === fl; vaga(x, y, q, i === foco ? C.ouro : v ? cor : C.junta, cruz ? '#2c2944' : C.funda); if (v) img(FUSOES[f].icone, x + 12, y + 12); else tx('?', x + 13, y + 6, { o: 0.5, cor: C.pedra }); if (i === foco) cantos(x + 2, y + 2, 21, 21, t); });
  tx('Setas: escolher', 206, 76, { cor: C.fraco }); tx('Esc: voltar', 206, 90, { cor: C.fraco });
  const f = FUSOES[id]; const v = vista(foco); const cor = v ? hex(f.cor) : C.pedra; const [a, b] = f.par.map((e) => PODERES[e]); painel(328, 40, 302, 308, v ? f.nome : 'Ainda não descoberta');
  vaga(352, 74, 46, hex(a.cor)); img(a.icone, 375, 97, { e: 2 }); vaga(560, 74, 46, hex(b.cor)); img(b.icone, 583, 97, { e: 2 }); linha(400, 97, 440, 97, hex(a.cor), 2); linha(518, 97, 558, 97, hex(b.cor), 2); tx(a.elemento, 375, 122, { o: 0.5, cor: hex(a.cor) }); tx(b.elemento, 583, 122, { o: 0.5, cor: hex(b.cor) });
  if (v) luz(479, 106, 40, cor, 0.1, 4); vaga(441, 68, 76, cor, '#2c2944'); if (v) img(f.icone, 479, 106 + Math.sin(t * 2) * 2, { e: 4 }); else tx('?', 480, 80, { e: 4, o: 0.5, cor });
  tx(v ? f.nome : '???', 479, 148, { e: larguraDe(f.nome, 2) > 280 ? 1 : 2, o: 0.5, cor: v ? C.ouro : C.pedra }); tx(v ? f.resumo : f.pista, 346, 180, { l: 268, cor: C.texto }); ret(344, 262, 270, 1, C.junta); tx(v ? 'Feita 3 vezes' : 'Leve os dois poderes ao nível 5', 479, 270, { o: 0.5, cor: C.fraco }); botao(394, 300, 170, 'Enter', 'Seguir esta fusão', 'ouro');
}

// ---------- Opções ----------
const OPC = [['Música', 7], ['Efeitos sonoros', 9], ['Som', true], ['Tremor de tela', true], ['Clarões', true], ['Festa ao subir de nível', true], ['Números de dano', true], ['Tela cheia', false]];
function opcoes(t, foco) {
  cenario(0.45); asahi(98, 338, 4, parada(t)); painel(170, 28, 300, 300, 'Opções');
  OPC.forEach(([n, v], i) => { const f = i === foco; const y = 60 + i * 29; ret(182, y, 276, 25, f ? '#33304a' : i % 2 ? '#1f1e32' : '#25243a'); tx(n, 192, y + 6, { cor: f ? C.ouro : C.texto }); if (typeof v === 'number') for (let q = 0; q < 10; q++) { const x = 330 + q * 12; poli([[x + 5, y + 5], [x + 10, y + 12], [x + 5, y + 20], [x, y + 12]], C.funda); poli([[x + 5, y + 7], [x + 8, y + 12], [x + 5, y + 18], [x + 2, y + 12]], q < v ? '#4cc8f0' : C.junta); if (q < v) ret(x + 4, y + 9, 1, 4, '#c4f4ff'); } else { ret(396, y + 5, 54, 15, C.funda); ret(397, y + 6, 52, 13, v ? '#2c6a3c' : C.junta); ret(v ? 433 : 398, y + 7, 15, 11, C.clara); tx(v ? 'Sim' : 'Não', v ? 414 : 432, y + 6, { o: 0.5, cor: C.texto }); } if (f) cantos(184, y + 2, 272, 21, t); });
  tx('Setas: mudar', 182, 302, { cor: C.fraco }); botao(372, 296, 84, 'Esc', 'Voltar', 'pedra', { a: 22 });
}

// ---------- Pausa ----------
const TEM = [['fogo', 4, 46], ['sangue', 3, 31], ['tempo', 2, 23]];
const BUSCA = [['furia', 'Fogo +1, Sangue +2'], ['brasaEterna', 'Fogo +1, Tempo +3'], ['batimento', 'Sangue +2, Tempo +3'], ['magma', 'Fogo +1, falta Terra'], ['farol', 'Fogo +1, falta Luz'], ['foices', 'Sangue +2, falta Vento']].filter(([i]) => FUSOES[i]);
const ACOES = [['Esc', 'Continuar', 'azul', 'Volta para a luta.'], ['G', 'Grimório', 'pedra', 'Todas as fusões, traços, emblemas, relíquias e equipamentos.'], ['O', 'Opções', 'pedra', 'Som, tremor de tela, números de dano e tela cheia.'], ['', 'Recomeçar', 'pedra', 'Encerra esta subida e começa outra com a mesma habilidade e as mesmas peças.'], ['', 'Desistir', 'verm', 'Encerra esta subida e volta ao início. As peças e as moedas ganhas ficam com você.']];
function pausa(t, foco) {
  luta(0); alfa(0.66, () => ret(0, 0, L, A, '#0d0b1c')); tx('Pausa', 14, 2, { e: 2, contorno: C.funda }); tx('Nível 14     1. Masmorra     03:42', 626, 9, { o: 1, contorno: C.funda });
  painel(10, 32, 212, 216, 'Com você'); tx('dano', 210, 39, { o: 1, cor: C.brilho });
  TEM.forEach(([id, n, p], i) => { const d = PODERES[id]; const y = 60 + i * 19; ret(16, y - 1, 200, 18, i % 2 ? C.ardosia : '#25243a'); img(d.icone, 27, y + 8); tx(d.nome, 40, y + 1, { cor: hex(d.cor) }); pontos(142, y + 6, n, 5, C.ouro, 6, 5); tx(`${p}%`, 212, y + 1, { o: 1 }); });
  [['Peças', [['icone_pulsoArcano'], ['peca_forja'], ['peca_penas'], ['peca_ferreiro']]], ['Traços', [[Object.values(EMBLEMAS)[0].icone], [Object.values(EMBLEMAS)[6].icone], [TRACOS.olhar.icone]]], ['Relíquias', [[RELIQUIAS.concha.icone], [RELIQUIAS.calice.icone]]], ['Amuletos', [[AMULETOS.ima.icone, 3], [AMULETOS.botas.icone, 1], [AMULETOS.coracao.icone, 2]]]].forEach(([n, l], i) => { const y = 126 + i * 29; tx(n, 18, y + 6, { cor: C.ouro }); for (let q = 0; q < 5; q++) { const x = 84 + q * 26; vaga(x, y, 24, l[q] ? C.pedra : C.junta); if (l[q]) { img(l[q][0], x + 12, y + 12); if (l[q][1]) tx(String(l[q][1]), x + 24, y + 13, { o: 1, contorno: C.funda, cor: C.ouro }); } } });
  painel(230, 32, 230, 216, 'Fusões ao seu alcance'); BUSCA.forEach(([id, s], i) => { const y = 59 + i * 30; const f = foco === 5 + i; const alvo = !i; ret(238, y, 214, 27, alvo ? C.ouro : C.junta); ret(239, y + 1, 212, 25, f ? '#3a3654' : '#25243a'); img(FUSOES[id].icone, 254, y + 14); tx(FUSOES[id].nome, 270, y + 1, { cor: hex(FUSOES[id].cor) }); tx(s, 270, y + 14, { cor: C.fraco }); img('estrela', 441, y + 14, { cor: alvo ? C.ouro : C.junta }); if (f) cantos(240, y + 2, 210, 24, t); });
  painel(468, 32, 162, 216, 'Atributos'); [['Vida', '72/92'], ['Dano', '+8%'], ['Área', '+12%'], ['Recarga', '+5%'], ['Velocidade', '+0%'], ['Crítico', '10%'], ['Trocas', '2'], ['Banimentos', '1']].forEach(([n, v], i) => { const y = 62 + i * 22; ret(474, y - 2, 150, 20, i % 2 ? C.ardosia : '#25243a'); tx(n, 480, y + 1, { cor: C.fraco }); tx(v, 618, y + 1, { o: 1 }); });
  ret(10, 256, 620, 44, C.funda); ret(10, 256, 3, 44, C.panoLuz); const [n, s] = foco < 5 ? [ACOES[foco][1], ACOES[foco][3]] : [FUSOES[BUSCA[foco - 5][0]].nome, FUSOES[BUSCA[foco - 5][0]].resumo]; tx(n, 22, 259, { cor: C.ouro }); tx(s, 22, 272, { l: 596 });
  ACOES.forEach(([tc, nome, cor], i) => botao(12 + i * 124, 314, 116, tc, nome, cor, { foco: foco === i, t, a: 26 }));
}

// ---------- Fusão ----------
function fusao(t) {
  luta(0); alfa(0.8, () => ret(0, 0, L, A, '#1a0a1c')); festa(320, 150, t * 2, ['#ff9a3c', '#e0607c'], { forca: 0.75 });
  luz(320, 128, 120, '#ffb0a0', 0.09, 6); const q = Math.sin(t * 5) > 0 ? 1 : 0; vaga(270 - q, 78 - q, 100 + q * 2, '#ff6a8c', '#4a1428'); img(FUSOES.furia.icone, 320, 128, { e: 5 }); cantos(270, 78, 100, 100, t);
  for (const [s, id] of [[-1, 'fogo'], [1, 'sangue']]) { const x = 320 + s * 130; vaga(x - 24, 104, 48, hex(PODERES[id].cor)); img(PODERES[id].icone, x, 128, { e: 2 }); tx('+', 320 + s * 78, 112, { e: 2, o: 0.5, contorno: C.funda }); }
  pano(150, 212, 340, 46); tx('Fúria Rubra', 326, 209, { e: 4, o: 0.5, contorno: C.funda }); tx('Nova página no Grimório!', 320, 272, { o: 0.5, cor: C.ouro, contorno: C.funda }); asahi(92, 340, 4, `asahi_magia_${Math.floor(t * 6) % 4}`);
}

// ---------- Luta cheia, com chefe ----------
function chefe(t) {
  luta(t); ret(0, 0, L, 5, C.funda); ret(0, 0, L * 0.36, 4, '#4cc8f0'); ret(0, 0, L * 0.36, 1, '#c4f4ff');
  // Esquerda: o que é seu
  caveira(14, 17); tx('2.310 abates', 23, 10, { contorno: C.funda }); barra(10, 29, 116, 10, 0.54, '#e0384c', '#ff9aa4'); ret(10, 29, 32, 3, '#c89aff'); tx('50/92', 68, 27, { o: 0.5, contorno: C.funda });
  [['fogo', 5, 1], ['sangue', 4, 0.6], ['tempo', 3, 0.3], ['agua', 2, 0.8]].concat([null]).forEach((p, i) => { const x = 10 + i * 24; alfa(p ? 1 : 0.55, () => vaga(x, 45, 22, p ? hex(PODERES[p[0]].cor) : C.junta)); if (!p) return; img(PODERES[p[0]].icone, x + 11, 56); tx(String(p[1]), x + 21, 56, { o: 1, contorno: C.funda, cor: C.ouro }); ret(x, 68, 22, 3, C.funda); ret(x + 1, 69, 20 * p[2], 1, p[2] === 1 ? '#ffffff' : hex(PODERES[p[0]].cor)); });
  [RELIQUIAS.concha.icone, RELIQUIAS.calice.icone, RELIQUIAS.colar.icone, null].forEach((n, i) => { const x = 10 + i * 24; alfa(n ? 1 : 0.55, () => vaga(x, 75, 22)); if (n) img(n, x + 11, 86); if (i === 2) tx('38', x + 21, 86, { o: 1, contorno: C.funda }); });
  [Object.values(EMBLEMAS)[6].icone, TRACOS.olhar.icone, TRACOS.chamado.icone].forEach((n, i) => { vaga(10 + i * 24, 100, 22, i ? C.pedra : C.bronze); img(n, 21 + i * 24, 111); });
  vaga(10, 128, 22, C.ouro); img(FUSOES.furia.icone, 21, 139); [['icone_fogo', 5], ['icone_sangue', 4]].forEach(([, n], i) => pontos(36, 131 + i * 9, n, 5, i ? '#ff6a8c' : '#ff9a4c', 14, 5)); ret(10, 156, 118, 18, C.funda); ret(15, 161, 8, 8, C.texto); ret(16, 162, 6, 6, C.funda); tx('Abates: 18/40 (22 s)', 28, 158);
  // Centro: relógio e chefe
  tx('05:12', 320, 7, { e: 2, o: 0.5, contorno: C.funda }); tx('Golem de Cerco', 320, 32, { o: 0.5, contorno: C.funda }); ret(158, 47, 324, 14, C.funda); ret(159, 48, 322, 12, C.pedra); ret(161, 50, 318, 8, C.funda); ret(161, 50, 318 * 0.62, 8, '#e0384c'); ret(161, 50, 318 * 0.62, 2, '#ff9aa4'); for (const x of [156, 478]) { ret(x, 47, 6, 14, C.funda); ret(x + 1, 48, 4, 12, C.bronze); }
  // Direita: o que vem de fora
  tx('Nível 21', 630, 7, { e: 2, o: 1, contorno: C.funda }); radar(597, 62, 28, t); ret(520, 100, 110, 18, C.funda); ret(627, 100, 3, 18, '#ff6a8c'); tx('Lua Vermelha 14 s', 622, 102, { o: 1, cor: '#ff9ab0' }); ['icone_sangue', 'icone_sombra'].forEach((n, i) => { vaga(608 - i * 24, 122, 22, C.ouro); img(n, 619 - i * 24, 133); }); tx('Frenesi +20%', 630, 148, { o: 1, contorno: C.funda, cor: '#ffb04c' }); barra(546, 163, 82, 4, 0.7, '#ffb04c', C.brilho);
  barra(300, 214, 40, 4, 0.54, '#e0384c', '#ff9aa4'); barra(300, 220, 40, 2, 0.4, '#ffd35c', C.brilho); img('seta', 618, 232, { cor: '#ff6a6a' });
  ret(170, 272, 300, 1, '#ff8a6a'); alfa(0.75, () => ret(170, 273, 300, 20, C.funda)); ret(170, 293, 300, 1, '#ff8a6a'); tx('O golem ergue os braços: saia da frente!', 320, 276, { o: 0.5, cor: C.ouro });
  [['Q', 'icone_esquiva', 0.4, 32], ['Espaço', 'icone_pulsoArcano', 1, 36], ['E', 'icone_coroa', 1, 32]].forEach(([s, ic, p, l], i) => { const cx = 270 + i * 50; const y = 338 - l; const pronto = p >= 1; vaga(cx - l / 2, y, l, pronto ? C.ouro : C.pedra, pronto ? '#33304a' : C.funda); img(ic, cx, y + l / 2); if (!pronto) alfa(0.65, () => ret(cx - l / 2 + 1, y + 1, l - 2, (l - 2) * (1 - p), C.funda)); const w = larguraDe(s) + 8; bloco(cx - w / 2, 340, w, 13, ACAO.pedra, false); tx(s, cx, 339, { o: 0.5 }); });
}

// ---------- Peça do chefe ----------
const OFERTA = [['peca_inverno', 'Cajado do Inverno', 3, '+17,4% com Gelo e Vento', '-3% nas outras magias', 'Efeito próprio'], ['peca_viagem', 'Manto de Viagem', 2, '+7,8% de velocidade', '-8% de dano', ''], ['peca_escriba', 'Luvas de Escriba', 1, '+1 banimento, +3,5% de área', '-1 troca de cartas', '']];
function achado(t, foco) {
  luta(0); alfa(0.55, () => ret(0, 0, L, A, '#141030')); const cor = RAR[OFERTA[foco][2]][1]; festa(320, 176, t, [cor, '#ffe7a0']); img('santuario_bau', 320, 34, { e: 2 });
  painel(130, 58, 380, 258, 'O Golem de Cerco deixou uma peça');
  OFERTA.forEach(([ic, n, r, g, p, e], i) => { const y = 90 + i * 64; const [rn, c, fundo] = RAR[r]; const f = i === foco; ret(144, y, 352, 56, f ? c : C.junta); ret(145, y + 1, 350, 54, f ? fundo : '#25243a'); vaga(150, y + 6, 44, c, fundo); img(ic, 172, y + 28, { e: 2 }); tx(n, 202, y + 1, { e: 2, cor: c }); tx(rn, 488, y + 40, { o: 1, cor: c }); estrelinhas(484 - r * 11, y + 14, r + 1, c); tx(g, 202, y + 26, { cor: C.sobe }); tx(p, 202, y + 40, { cor: C.cai }); if (e) tx(e, 488, y + 26, { o: 1, cor: C.texto }); if (f) cantos(144, y, 352, 56, t); });
  tx('Fica com você entre as subidas. As outras viram moedas.', 320, 290, { o: 0.5, cor: C.fraco });
}

// ---------- Vitória ----------
function vitoria(t, foco) {
  k.drawImage(textura('paisagem'), -186, 0); k.drawImage(textura('paisagem'), 454, 0); alfa(0.25, () => ret(0, 0, L, A, '#1a1030')); festa(320, 150, t, ['#ffd35c', '#fff2c8'], { forca: 0.34, cristais: 60 });
  pano(120, 30, 400, 46); tx('Andares vencidos', 326, 27, { e: 4, o: 0.5, contorno: C.funda }); asahi(320, 236, 4, parada(t));
  [['Masmorra', 'Golem de Cerco'], ['Floresta Interna', 'Rainha Aranha']].forEach(([n, c], i) => { const x = i ? 420 : 60; ret(x, 118, 160, 44, C.funda); ret(x + 1, 119, 158, 42, C.pedra); ret(x + 2, 120, 156, 40, C.ardosia); disco(x + 22, 140, 13, C.ouro); disco(x + 22, 140, 11, C.pano); tx(String(i + 1), x + 23, 128, { e: 2, o: 0.5 }); tx(n, x + 44, 125, { cor: C.ouro }); tx(c, x + 44, 141, { cor: C.fraco }); });
  tx('Cinco luzes ainda brilham no pergaminho. Os outros heróis estão mais acima.', 320, 244, { o: 0.5, contorno: C.funda });
  [['Seguir sem fim', 'azul', 'Os andares voltam misturados e cada vez mais fortes.'], ['Encerrar com vitória', 'pedra', 'Guarda o recorde e volta para a preparação.']].forEach(([s, cor], i) => { const x = 92 + i * 236; bloco(x, 272, 220, 34, ACAO[cor], foco === i); tx(s, x + 110, 276 + (foco === i ? 1 : 0), { e: 2, o: 0.5, contorno: C.funda }); if (foco === i) cantos(x, 272, 220, 37, t); });
  tx(foco ? 'Guarda o recorde e mostra o resumo da subida.' : 'Os andares voltam misturados e cada vez mais fortes.', 320, 324, { o: 0.5, cor: C.ouro, contorno: C.funda });
}

// ---------- Fim ----------
function fim(t, foco) {
  cenario(0.55); pano(14, 10, 270, 40); tx('Você caiu', 34, 4, { e: 4, contorno: C.funda }); tx('Andar 2, Floresta Interna. Quem derrubou: a Rainha Aranha.', 312, 23, { contorno: C.funda });
  painel(10, 62, 196, 194, 'Esta subida'); tx('recorde', 196, 69, { o: 1, cor: C.brilho }); [['Andar', '2', 'Novo!'], ['Tempo', '11:26', '14:08'], ['Nível', '27', 'Novo!'], ['Abates', '1.942', '2.316'], ['Chefes', '1', ''], ['Frenesi', 'Delírio', '']].forEach(([n, v, r], i) => { const y = 92 + i * 26; ret(16, y - 3, 184, 24, i % 2 ? C.ardosia : '#25243a'); tx(n, 24, y + 2, { cor: C.fraco }); tx(v, 138, y + 2, { o: 1 }); tx(r, 194, y + 2, { o: 1, cor: r === 'Novo!' ? C.sobe : C.fraco }); });
  painel(216, 62, 236, 194, 'Dano por poder'); [['fogo', 62400, 41], ['sangue', 45100, 30], ['tempo', 24300, 16], ['agua', 19800, 13]].forEach(([id, v, p], i) => { const d = PODERES[id]; const y = 90 + i * 40; vaga(224, y, 32, hex(d.cor)); img(d.icone, 240, y + 16); tx(d.nome, 262, y + 1, { cor: hex(d.cor) }); tx(`${p}%`, 444, y + 1, { o: 1 }); ret(262, y + 19, 182, 8, C.funda); ret(262, y + 19, 182 * (v / 62400), 8, hex(d.cor)); alfa(0.4, () => ret(262, y + 19, 182 * (v / 62400), 2, '#ffffff')); });
  painel(462, 62, 168, 194, 'O que fica com você'); moeda(480, 100); tx('+214', 492, 89, { e: 2, cor: C.ouro }); tx('você tem 1.498', 620, 96, { o: 1, cor: C.fraco }); [['peca_inverno', 3], ['peca_escriba', 1]].forEach(([n, r], i) => { vaga(472 + i * 52, 122, 46, RAR[r][1], RAR[r][2]); img(n, 495 + i * 52, 145, { e: 2 }); }); tx('Fusões e achados', 472, 178, { cor: C.ouro }); [FUSOES.furia.icone, Object.values(EMBLEMAS)[6].icone, TRACOS.olhar.icone, RELIQUIAS.concha.icone, RELIQUIAS.calice.icone].forEach((n, i) => { vaga(472 + i * 26, 196, 24, C.pedra); img(n, 484 + i * 26, 208); });
  img(`asahi_queda_${Math.floor(t * 2) % 2}`, 60, 306, { e: 3 });
  [['Subir de novo', 'azul', 190], ['Preparação', 'pedra', 150], ['Início', 'pedra', 110]].reduce((x, [s, cor, l], i) => { const f = foco === i; bloco(x, 280, l, 38, ACAO[cor], f); tx(s, x + l / 2, 287 + (f ? 1 : 0), { e: 2, o: 0.5, contorno: C.funda }); if (f) cantos(x, 280, l, 41, t); return x + l + 14; }, 148);
}

export const outras = [
  { nome: 'Arsenal', desenhar: arsenal, n: 14, linha: 6, zona: (i) => [22 + (i % 6) * 52, 72 + Math.floor(i / 6) * 57, 47, 47] },
  { nome: 'Grimório', desenhar: grimorio, n: 45, linha: 1, zona: casaG },
  { nome: 'Opções', desenhar: opcoes, n: 8, linha: 1, zona: (i) => [182, 60 + i * 29, 276, 25] },
  { nome: 'Pausa', desenhar: pausa, n: 5 + BUSCA.length, linha: 1, zona: (i) => (i < 5 ? [12 + i * 124, 314, 116, 29] : [238, 59 + (i - 5) * 30, 214, 28]) },
  { nome: 'Fusão', desenhar: fusao, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
  { nome: 'Luta com chefe', desenhar: chefe, n: 1, linha: 1, zona: () => [0, 0, 640, 360] },
  { nome: 'Peça do chefe', desenhar: achado, n: 3, linha: 1, zona: (i) => [144, 90 + i * 64, 352, 56] },
  { nome: 'Vitória', desenhar: vitoria, n: 2, linha: 1, zona: (i) => [92 + i * 236, 272, 220, 37] },
  { nome: 'Fim', desenhar: fim, n: 3, linha: 1, zona: (i) => [[148, 190], [352, 150], [516, 110]].map(([x, l]) => [x, 280, l, 41])[i] },
];
