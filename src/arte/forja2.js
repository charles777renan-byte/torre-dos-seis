// A Forja, andares 11 e 12: Autômato, Torreta, a prensa e os cabos na Oficina; Cavaleiro de Cinza, Centelha e a pedra da Erupção no Vulcão.
// Nascem em duas folhas à parte, "oficina" e "vulcao" (ver folhas.js).
//
// QUADROS (textura 'arte'). Todos olham para a direita. "Pé" é a linha do chão no quadro; "sobe" é o que a ficha usa para o pé cair no lugar certo.
// Todo quadro de bicho tem a versão de elite com "_e" no fim, menos os de sombra (_s) e os de luz. O nome com "_anda_" ou "_parada_" é o mesmo desenho do nome curto.
//
// | Bicho (tela, pé, sobe)          | visual()                | Poses com nome                                                                              |
// | automato 56x48, pé 41, sobe 3   | visual('automato', 8)   | automato_frente_0..7 (desce a tela), automato_costas_0..7 (sobe a tela), automato_vira_0..3 (freia, salta, gira a corda, pousa) |
// | torreta 72x64, pé 48, sobe 2    | visual('torreta', 4)    | canos em cruz: torreta_carrega_0..3, torreta_atira_0..2. Canos em xis: torreta_xis_0..3, torreta_xis_carrega_0..3, torreta_xis_atira_0..2. |
// |                                 |                         | torreta_gira_0..2 leva da cruz ao xis; de trás para a frente, do xis à cruz                  |
// | cinza 76x72, pé 66, sobe 14     | visual('cinza', 8, 5)   | cinza_golpe_0..4 (o mesmo do ataque; o corte é o 2), cinza_r<1 a 5>_<0 a 7> e cinza_r<1 a 5>_golpe_<0 a 4> (com tantos rebites acesos), |
// |                                 |                         | cinza_quebra_0..3 (o escudo estoura no 1), cinza_nu_0..7 (sem escudo, corre), cinza_nu_golpe_0..4 |
// | centelha 42x42, pé 34, sobe 2   | visual('centelha', 6, 3) | centelha_incha_0..2 (o mesmo do ataque; o último é branco: vai estourar)                   |
//
// Só a luz, na mesma tela e no mesmo lugar do bicho, para o apagão: automato_luz_0..7, automato_frente_luz_0..7, automato_vira_luz_0..3 (sem _e).
//
// OBJETOS (sem _e):
// | prensa 84x88, pé 80, sobe 18    | prensa_<dano 0 a 2>_<golpe 0 a 3>: 0 no alto, 1 desce, 2 bate, 3 sobe e mostra o que fez (prensa_0..2 é a inteira). prensa_quebra_0..2, prensa_quebrada |
// | cabo 24x32                      | cabo_0..3 (emenda em cima e embaixo; o pulso sobe), cabo_pe_0..3 (40x32, a caixa de onde ele sai) |
// | tiro da torreta 32x32           | torreta_tiro_0..2 (deitado) e torreta_tirox_0..2 (na diagonal que desce): emendam a cada 32 px. |
// | pedra_erupcao                   | pedra_erupcao_cai_0..3 (48x64, pé 58), pedra_erupcao_pousa_0..3 (96x64, meio em 48, 42), pedra_erupcao_laje_0..2 (72x48, no meio; 0 quente, 2 fria) |
import { Tela, capsula, contornado, elipse, poligono, ponta, sombrear, trocarCores, TAU } from './boneco.js';
import { montarQuadros } from './ruinas.js';

const { sin, cos, abs, floor, round, max, min, sqrt, hypot, PI } = Math;
const DESFAZ = [0.12, 0.35, 0.58, 0.8];
const LATAO = '8z9'; const LATAO_LONGE = 'z99'; const OURO = 'Yyz'; const FERRO = 'φχψ'; const ROCHA = 'զէը'; const CINZA = 'էըթ'; const LONGE = 'ըթթ'; const BRASA = 'աբգ'; const TINTO = { tinta: 'K' };
/** Vai e vem de máquina: sem a maciez do seno. */
const tri = (f) => (2 / PI) * Math.asin(sin(f));
const misto = (a, b, k) => a + (b - a) * k;
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
const acabar = (t, morte, semente) => (morte > 0 ? t.desfazer(morte, semente) : t).contornar().m;
/** Uma forma cortada por uma condição: pinta só onde "vale(x, y)". */
const corte = (forma, vale) => Object.assign((x, y) => { const v = forma(x, y); return v === null || !vale(x, y) ? null : v; }, { caixa: forma.caixa });

/** Chapa retangular em pixels inteiros: luz em cima e à esquerda, sombra embaixo e à direita. */
const chapa = (x, y, l, a, fundo = 2) => Object.assign((px, py) => {
  const u = floor(px) - round(x); const v = floor(py) - round(y); if (u < 0 || v < 0 || u >= l || v >= a) return null;
  return v < 1 || u < 1 ? 1 : v >= a - fundo || u >= l - fundo ? -1 : 0;
}, { caixa: [x - 1, y - 1, x + l + 1, y + a + 1] });
const anel = (cx, cy, rx, ry, furo) => Object.assign((x, y) => { const d = hypot((x - cx) / rx, (y - cy) / ry); return d > 1 || hypot((x - cx) / max(0.1, rx - furo), (y - cy) / max(0.1, ry - furo)) < 1 ? null : ((cx - x) * 0.5 + (cy - y)) / ry; }, { caixa: [cx - rx, cy - ry, cx + rx, cy + ry] });
const pontos = (t, x, y, linhas) => linhas.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') t.ponto(x + i, y + j, c); }));
/** Estrela de quatro pontas: faísca ou clarão de cano. */
const estrela = (t, x, y, r, cor, giro = 0) => { for (let i = 0; i < 4; i++) { const a = giro + (i * PI) / 2; const n = [cos(a + PI / 2) * r * 0.26, sin(a + PI / 2) * r * 0.26]; t.parte(poligono([[x + n[0], y + n[1]], [x + cos(a) * r, y + sin(a) * r], [x - n[0], y - n[1]]], 0), cor.repeat(3)); } };

// ---------------------------------------------------------------- Autômato

const CHAO_A = 41;
/** O lugar do corpo em cada quadro do gesto de virar: freia agachado, salta, gira no ar, pousa. */
const VIRA = [{ y: 2, ar: 0, br: 0.25, giro: 0.1, abre: 1 }, { y: -2, ar: 2, br: 0.9, giro: 0.7, abre: 0 }, { y: -4, ar: 4, br: 1.35, giro: 1.6, abre: -0.6 }, { y: 2, ar: 0, br: 0.5, giro: 2.5, abre: 1.4 }];

/** Chave de corda. De lado as argolas ficam uma sobre a outra e afinam ao girar; de frente e de costas giram como hélice. */
function chave(t, x, y, giro, helice, r = 12) {
  const k = cos(giro);
  for (const s of [-1, 1]) {
    const [cx, cy] = helice ? [x + s * r * k, y + s * r * 0.8 * sin(giro)] : [x, y + s * 4.4 * k];
    t.parte(anel(cx, cy, helice ? 4.6 : 3.7, helice ? 4.2 : max(1.7, 4.3 * abs(k)), 1.9), OURO, { tinta: 'K', cortes: [0.5, -0.5] });
  }
}

/** Boneco de corda. vista: lado, frente ou costas; vira: quadro do gesto. A passada é dura: a perna vai reta e o corpo bate no chão a cada pé. */
function automato(f, { vista = 'lado', vira = null, morte = 0, luz = false } = {}) {
  const t = new Tela(56, 48); const gesto = vira === null ? null : VIRA[vira]; const deLado = vista === 'lado'; const chao = CHAO_A;
  const passo = gesto ? 0 : tri(f); const x = 29 + (deLado || gesto ? 0 : round(tri(f) * 1.2)); const y = 24 + (gesto ? gesto.y : abs(passo) > 0.6 ? 1 : 0); // y: alto da caixa
  const oy = y - 4.9; const hx = deLado ? x + 0.5 : x - 0.5; const ox = deLado ? hx + 4 : hx;
  if (luz) { t.parte(elipse(ox, oy, 4.2, 4.2), 'GFF'); t.parte(elipse(ox, oy, 2.9, 2.9), 'wGG'); t.parte(elipse(ox - 0.6, oy - 0.6, 1.6, 1.6), 'www'); return t.m; }
  /** Perna: um pistão reto e um pé de chapa. */
  const perna = (px, dx, alto, longe, l = 7) => {
    const pe = [px + dx, chao - 3 - alto];
    t.parte(capsula([px, y + 10], [pe[0] + (l < 7 ? 0.6 : 0), pe[1]], 1.7), longe ? '990' : 'z99', TINTO); t.parte(chapa(pe[0] - 2, pe[1], l, 3, 1), longe ? '799' : LATAO, TINTO);
  };
  /** Braço reto que gira no ombro, com pinça na ponta. */
  const braco = (o, ang, longe, c = 7.4) => {
    const m = ponta(o, ang, c); t.parte(capsula(o, m, 1.5), longe ? '990' : 'z99', TINTO); t.parte(elipse(m[0], m[1], 2.8, 2.6), longe ? '799' : LATAO, TINTO);
    t.ponto(...ponta(m, ang, 2), 'K'); t.ponto(...ponta(m, ang, 1), 'K'); t.parte(elipse(o[0], o[1], 2.6, 2.6), longe ? '799' : OURO, TINTO);
  };
  if (deLado) {
    const giro = f / 2;
    t.parte(capsula([x - 13, y + 5.5], [x - 6, y + 5.5], 1.2), '799', TINTO); chave(t, x - 13, y + 5.5, giro);
    braco([x + 2, y + 4], PI / 2 - 0.12 - passo * 0.22, true, 11);
    perna(x + 1, passo * 4.6 + 1, max(0, cos(f)) * 3.4, true); perna(x - 3, -passo * 4.6, max(0, -cos(f)) * 3.4, false);
    t.parte(chapa(x - 8, y, 14, 10), LATAO, TINTO);
    pontos(t, x - 1, y + 4, ['00000', ['zyzy0', 'yzyz0'][floor(f / PI * 2) % 2], '00000']); for (const v of [2, 7]) t.ponto(x + 3, y + v, '9');
  } else {
    const giro = gesto ? gesto.giro : -f / 2; const costas = vista === 'costas'; const sobe = (s) => (gesto ? gesto.ar : max(0, cos(f) * s) * 3.4); const abre = gesto ? gesto.abre : 0;
    if (!costas) chave(t, x - 1, y - 1, giro, true);
    perna(x - 5 - abre, 0, sobe(1), false, 6); perna(x + 3 + abre, 0, sobe(-1), false, 6);
    if (costas) for (const s of [-1, 1]) braco([x - 0.5 + s * 8.5, y + 3], s * (0.1 + tri(f) * s * 0.16), true);
    t.parte(chapa(x - 8, y, 15, 10), LATAO, TINTO);
    if (costas) { pontos(t, x - 5, y + 2, ['999999999', '9.......9', '9.......9', '9.......9', '9.......9', '999999999']); } else {
      pontos(t, x - 4, y + 4, ['0000000', ['0zyzyz0', '0yzyzy0'][gesto ? vira % 2 : floor(f / PI * 2) % 2], '0000000']); for (const [a, b] of [[-7, 2], [4, 2], [-7, 7], [4, 7]]) t.ponto(x + a, y + b, '9');
      for (const s of [-1, 1]) braco([x - 0.5 + s * 8.5, y + 3], s * (gesto ? gesto.br : 0.1 + tri(f) * s * 0.16));
    }
  }
  // Cabeça: uma tampa redonda; o olho é uma luneta
  const hy = y - 1; t.parte(chapa(hx - 4, hy - 1, 8, 2, 1), '990', TINTO);
  t.parte(Object.assign((px, py) => { const u = (px - hx) / 7.4; const v = (hy - py) / 8.6; return v < 0.08 || v > 1 || abs(u) > 1 || u * u + max(0, v - 0.35) ** 2 * 2.3 > 1 ? null : -u * 0.7 + (v - 0.5) * 1.1; }, { caixa: [hx - 8, hy - 9, hx + 8, hy + 1] }), LATAO, { tinta: 'K', cortes: [0.4, -0.45] });
  t.parte(capsula([hx - 1, hy - 8.6], [hx - 1, hy - 9.4], 1.1), OURO, TINTO);
  if (vista === 'costas') { // a corda fica nas costas: aqui ela é o que mais aparece
    t.parte(capsula([hx - 4, hy - 3], [hx + 4, hy - 3], 0.6), '999'); chave(t, x - 0.5, y + 4.6, -f / 2, true, 6.4); t.parte(elipse(x - 0.5, y + 4.6, 2, 2), OURO, TINTO);
  } else {
    t.parte(elipse(ox, oy, 4.2, 4.2), OURO, TINTO); t.parte(elipse(ox, oy, 2.9, 2.9), 'wGF'); t.parte(elipse(ox - 0.6, oy - 0.6, 1.5, 1.5), 'www'); // luz de lampião: o ciano é do cristal de mana, que se confundiria com ela
  }
  if (deLado) braco([x - 4, y + 2.6], -0.06 + passo * 0.6, false);
  return acabar(t, morte, 7);
}

// ---------------------------------------------------------------- Torreta

const CHAO_T = 48;
const BOCA = [FERRO, 'գդե', 'բգդ', 'աբգ']; const MIOLO = ['բգդ', 'աբգ', 'Gաբ', 'wwG'];
/** calor: 0 a 3; sai: quanto os canos saem (negativo recolhe); fogo: quadro do tiro; xis: canos nas diagonais. */
function torreta({ calor = 0, sai = 0, fogo = -1, xis = false, olha = 0, pulso = 0, luz = false, morte = 0 } = {}) {
  const t = new Tela(72, 64); const x = 36; const y = 31; const chao = CHAO_T; const boca = BOCA[calor];
  const olho = () => { t.parte(elipse(x + olha, y - 2, 3.4 + pulso * 0.4, 3 + pulso * 0.4), MIOLO[calor]); if (!calor) t.ponto(x - 2 + olha, y - 4, 'ա'); };
  if (luz) { olho(); return t.m; }
  const pontas = []; // de onde sai o fogo: [x, y, para onde]
  /** Cano na diagonal: tubo, boca atravessada e, nos da frente, o furo. */
  const deitado = (sx, sy) => {
    const d = [sx * 0.8, sy * 0.6]; const em = (a, b = 0) => [x + d[0] * a - d[1] * b, y + 1 + d[1] * a + d[0] * b * 0.9];
    t.parte(capsula(em(6), em(14 + sai), 3), calor > 1 ? 'φχդ' : FERRO, TINTO); t.parte(capsula(em(15.4 + sai, -3), em(15.4 + sai, 3), 1.7), boca, TINTO);
    if (sy > 0) t.parte(capsula(em(16.4 + sai, -1.4), em(16.4 + sai, 1.4), 1), calor > 1 ? 'wGG' : 'KKK');
    pontas.push([...em(17 + sai), Math.atan2(d[1], d[0])]);
  };
  if (xis) { deitado(-1, -1); deitado(1, -1); } else { // cano de trás
    t.parte(chapa(x - 3, y - 10 - sai, 6, 6 + sai, 1), 'χψδ', TINTO); t.parte(chapa(x - 4, y - 12 - sai, 8, 3, 1), boca, TINTO); pontas.push([x, y - 13 - sai, -PI / 2]);
  }
  for (const s of [-1, 1]) { // garras dos lados
    t.parte(poligono([[x + s * 4, y + 9], [x + s * 11, y + 7.6], [x + s * 15, y + 12], [x + s * 14.4, chao - 0.6], [x + s * 11, y + 13], [x + s * 5, y + 14]], (px, py) => (py < y + 10.4 ? 1 : s > 0 ? (px > x + 12 ? -1 : 0) : px < x - 12 ? 1 : 0)), FERRO, TINTO);
    t.ponto(x + s * 9 - (s < 0 ? 1 : 0), y + 11, 'ψ');
  }
  t.parte(Object.assign((px, py) => { const v = (py - y - 3) / 12; if (v < 0 || v > 1) return null; const u = (px - x) / (6 + v * 2); return abs(u) > 1 ? null : -u; }, { caixa: [x - 9, y + 2, x + 9, y + 16] }), FERRO, { tinta: 'K', cortes: [0.45, -0.35] });
  t.parte(chapa(x - 8, y + 12, 16, 3, 1), FERRO, TINTO);
  if (!xis) for (const s of [-1, 1]) { // canos dos lados
    const e = s < 0 ? x - 14 - sai : x + 6;
    t.parte(chapa(e, y - 3, 8 + sai, 6), calor > 1 ? 'φχդ' : FERRO, TINTO); t.parte(chapa(s < 0 ? x - 17 - sai : x + 14 + sai, y - 4, 3, 8, 1), boca, TINTO); pontas.push([x + s * (18 + sai), y, s < 0 ? PI : 0]);
  }
  t.parte(elipse(x, y, 8.4, 7.6), FERRO, { tinta: 'K', cortes: [0.3, -0.4] }); t.parte(elipse(x, y - 2, 4.9, 4.5), 'ψψδ', TINTO); olho();
  if (xis) { deitado(-1, 1); deitado(1, 1); } else { // o cano da frente aponta para você
    t.parte(capsula([x, y + 5], [x, y + 9 + sai * 0.5], 4), FERRO, TINTO); t.parte(elipse(x, y + 9 + sai * 0.5, 5, 4.6), boca, { tinta: 'K', cortes: [0.3, -0.5] }); t.parte(elipse(x, y + 9.4 + sai * 0.5, 3, 2.7), calor > 1 ? 'wGG' : 'δKK'); pontas.push([x, y + 13, PI / 2]);
  }
  t.parte(poligono([[x - 3, y + 13], [x + 3, y + 13], [x + 2.4, chao - 1], [x, chao + 2], [x - 2.4, chao - 1]], (px) => (px < x - 1 ? 1 : px < x + 1 ? 0 : -1)), FERRO, TINTO); // garra da frente
  const m = acabar(t, morte, 2); if (morte) return m;
  const s = new Tela(72, 64); // o fogo entra depois do contorno, sem beira escura
  for (const [a, b, g] of pontas) {
    if (fogo === 0 || fogo === 1) for (const [r, l, cor] of fogo ? [[2.2, 6, 'գ'], [1.4, 4, 'բ']] : [[4.4, 12, 'գ'], [3.4, 10, 'բ'], [2.2, 7.4, 'ա'], [1.2, 5, 'w']]) s.parte(poligono([[a + cos(g + PI / 2) * r, b + sin(g + PI / 2) * r], [a + cos(g + 0.5) * r * 1.5, b + sin(g + 0.5) * r * 1.5], [a + cos(g) * l, b + sin(g) * l], [a + cos(g - 0.5) * r * 1.5, b + sin(g - 0.5) * r * 1.5], [a - cos(g + PI / 2) * r, b - sin(g + PI / 2) * r]], 0), cor.repeat(3));
    if (fogo > 0) for (const [k, r] of fogo === 1 ? [[7, 1.6]] : [[4, 2.4], [8, 1.7]]) s.parte(elipse(a + cos(g) * k, b + sin(g) * k - fogo * 1.4, r, r), 'φαβ');
  }
  if (calor === 3 && fogo < 0) for (const [a, b] of [[-21, -4], [20, 2], [-20, 5], [21, -6], [3, -17], [-7, -15]]) s.ponto(x + a, y + b, 'ա');
  return Object.assign(m, { soltas: s.m });
}

/** Trecho do tiro, para emendar: deitado ou na diagonal que desce. Miolo claro que rareia. */
function tiro(q, xis) {
  const t = new Tela(32, 32); const l = [5, 3.4, 1.6][q];
  t.parte((x, y) => { const d = xis ? (y - x) * 0.7071 : y - 16; const u = xis ? x : x; const v = abs(d) / (l + sin((u / 32) * TAU * 2 + q) * 0.7); return v > 1 ? null : q === 2 ? (floor(u / 4) % 2 ? null : 'գ') : v < 0.34 ? 'w' : v < 0.6 ? 'ա' : v < 0.82 ? 'բ' : 'գ'; }, BRASA);
  return t.m;
}
// ---------------------------------------------------------------- Prensa

/** A máquina que faz autômatos. dano: 0 a 2; golpe: 0 no alto, 1 descendo, 2 no fundo, 3 subindo. */
function prensa(dano, golpe) {
  const t = new Tela(84, 88); const chao = 80; const x = 42; const topo = 18; const torta = dano === 2 ? 2 : 0;
  const mao = [topo + 17, topo + 25, topo + 38, topo + 26][golpe]; // o alto da placa que bate
  for (const [s, h] of [[-1, 11], [1, 7]]) { // chaminés
    t.parte(chapa(x + s * 20 - 4, topo - h, 8, h + 2), FERRO, TINTO); t.parte(chapa(x + s * 20 - 5, topo - h - 2, 10, 3, 1), FERRO, TINTO);
  }
  t.parte(chapa(x - 19, topo + 12, 38, 46), 'δXX', TINTO); // o fundo, escuro
  t.parte(chapa(x - 3, topo + 10, 6, mao - topo - 8, 1), 'wφχ', TINTO); // o pistão
  // Esteira na boca, com o que ela está fazendo
  t.parte(chapa(x - 19, chao - 16, 38, 5, 1), 'ψδδ', TINTO);
  if (golpe === 3) { t.parte(chapa(x - 7, chao - 25, 14, 9), LATAO, TINTO); t.parte(elipse(x, chao - 26, 6, 5), 'աբգ', TINTO); t.parte(elipse(x + 1, chao - 26, 2.4, 2.4), 'KKK'); } else if (golpe < 2) { t.parte(chapa(x - 8, chao - 20, 16, 4, 1), BRASA, TINTO); }
  t.parte(chapa(x - 16, mao, 32, 8, 2), FERRO, TINTO); t.parte(chapa(x - 14, mao + 8, 28, 3, 1), golpe === 1 ? 'բգդ' : golpe === 2 ? 'wաբ' : 'գդե', TINTO); // a placa, com a face em brasa
  for (const a of [-12, -4, 4, 11]) t.ponto(x + a, mao + 3, 'w');
  for (const s of [-1, 1]) { // colunas
    const c = s < 0 ? x - 30 : x + 19; t.parte(chapa(c, topo + 10, 11, chao - topo - 12), FERRO, TINTO); for (let i = 0; i < 4; i++) { t.ponto(c + 3, topo + 18 + i * 11, 'ψ'); t.ponto(c + 7, topo + 18 + i * 11, 'ψ'); t.ponto(c + 3, topo + 17 + i * 11, 'w'); }
    t.parte(chapa(c - 2, chao - 7, 15, 7), FERRO, TINTO);
  }
  // A viga de cima, com a faixa de listras das máquinas perigosas
  t.parte(Object.assign((px, py) => { const k = (px - x) / 34; const v = py - topo - k * torta; if (abs(k) > 1 || v < 0 || v > 13) return null; if (v > 4 && v < 10 && abs(k) < 0.93) return (floor((px + v) / 5) % 2 ? 'ձ' : 'δ'); return v < 1.4 ? 1 : v > 11 || k > 0.95 ? -1 : 0; }, { caixa: [x - 35, topo - 3, x + 35, topo + 17] }), FERRO, TINTO);
  t.parte(elipse(x, topo + 7, 5.4, 5.4), OURO, TINTO); t.parte(elipse(x, topo + 7, 3.4, 3.4), golpe === 2 ? 'wGա' : dano ? 'աբգ' : 'բգդ', TINTO); // o mostrador
  t.parte(chapa(x - 19, chao - 11, 38, 9), FERRO, TINTO); for (let i = 0; i < 5; i++) t.parte(chapa(x - 16 + i * 7, chao - 8, 4, 3, 1), 'δKK');
  const fenda = (p) => { for (let i = 1; i < p.length; i++) t.parte(capsula(p[i - 1], p[i], 1.1), dano === 2 ? 'գգդ' : 'KKK'); for (let i = 1; i < p.length; i++) if (dano === 2) t.parte(capsula(p[i - 1], p[i], 0.5), 'աաա'); };
  if (dano) { fenda([[x - 27, topo + 30], [x - 23, topo + 35], [x - 26, topo + 41], [x - 22, topo + 46]]); fenda([[x + 24, topo], [x + 20, topo + 5], [x + 23, topo + 10]]); t.parte(poligono([[x - 34, topo - 1], [x - 26, topo - 1], [x - 34, topo + 7]], 0), '...'); }
  if (dano === 2) { fenda([[x + 27, topo + 22], [x + 22, topo + 29], [x + 27, topo + 36], [x + 23, topo + 43]]); fenda([[x - 14, topo + 1], [x - 18, topo + 7], [x - 13, topo + 12]]); }
  const m = t.contornar().m; const s = new Tela(84, 88);
  if (golpe === 2) for (const d of [-1, 1]) for (const [a, b, r] of [[21, 3, 6], [27, -3, 3.4], [18, -5, 3]]) estrela(s, x + d * a, chao - 18 + b, r, r > 5 ? 'ա' : 'բ', r);
  if (dano) for (let i = 0; i < dano * 2; i++) { const k = ((golpe + i * 1.7) % 4) / 4; s.parte(elipse(x + (i % 2 ? 20 : -20) + sin(k * 5 + i) * 2, topo - 9.5 - k * 4, 2 + k * 1.8, 2 + k * 1.4), 'αβγ'); }
  return sombrear(por2(m, s.m), x, chao, 36, 3.4);
}
/** Quebra: 0 o estouro, 1 a viga cai, 2 assenta. O último é o que fica no chão. */
function prensaQuebra(q) {
  const t = new Tela(84, 88); const chao = 80; const x = 42; const cai = [0.15, 0.7, 1][q];
  t.parte(chapa(x - 19, chao - 14, 38, 12), 'δXX', TINTO);
  t.parte(poligono([[x + 19, chao - 2], [x + 19, chao - misto(46, 26, cai)], [x + 23, chao - misto(52, 30, cai)], [x + 26, chao - misto(48, 25, cai)], [x + 30, chao - misto(50, 28, cai)], [x + 30, chao - 2]], (px) => (px < x + 21 ? 1 : px > x + 27 ? -1 : 0)), FERRO, TINTO);
  t.parte(poligono([[x - 30, chao - 2], [x - 30, chao - misto(48, 38, cai)], [x - 26, chao - misto(50, 34, cai)], [x - 22, chao - misto(48, 40, cai)], [x - 19, chao - misto(46, 36, cai)], [x - 19, chao - 2]], (px) => (px < x - 28 ? 1 : px > x - 22 ? -1 : 0)), FERRO, TINTO);
  t.parte(poligono([[x - 14, chao - 9], [x + 12, chao - 14], [x + 14, chao - 5], [x - 12, chao - 2]], (px, py) => (py < chao - 10 ? 1 : 0)), FERRO, TINTO); // a placa, solta no meio
  // A viga despenca atravessada
  const a = [x - 30, chao - misto(58, 40, cai)]; const b = [x + 28, chao - misto(56, 8, cai)]; const d = hypot(b[0] - a[0], b[1] - a[1]); const e = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  t.parte(Object.assign((px, py) => { const u = (px - a[0]) * e[0] + (py - a[1]) * e[1]; const v = (py - a[1]) * e[0] - (px - a[0]) * e[1]; if (u < 0 || u > d || abs(v) > 6) return null; return abs(v) < 3 && u > 2 && u < d - 2 ? (floor((u + v) / 5) % 2 ? 'ձ' : 'δ') : v < -4.6 ? 1 : v > 4 ? -1 : 0; }, { caixa: [0, 0, 84, 88] }), FERRO, TINTO);
  const g = [x - 4, chao - misto(48, 23, cai)]; t.parte(elipse(g[0], g[1], 5.4, 5.4), OURO, TINTO); t.parte(elipse(g[0], g[1], 3.4, 3.4), q ? '0KK' : 'wGա', TINTO); if (q) { t.parte(capsula([g[0] - 2, g[1] - 2], [g[0] + 2, g[1] + 1], 0.5), 'φφφ'); }
  const roda = (cx, cy, r) => { for (let i = 0; i < 8; i++) { const h = (i * PI) / 4 + 0.2; t.parte(capsula([cx, cy], [cx + cos(h) * (r + 1.6), cy + sin(h) * (r + 1.6) * 0.8], 1.2), LATAO, TINTO); } t.parte(elipse(cx, cy, r, r * 0.8), LATAO, TINTO); t.parte(elipse(cx, cy, r * 0.4, r * 0.32), '00K'); };
  if (q) { roda(x - 8, chao - 4, 5.4); roda(x + 34, chao - 3, 3.4); t.parte(chapa(x - 38, chao - 6, 9, 5), FERRO, TINTO); }
  const m = t.contornar().m; const s = new Tela(84, 88);
  if (q === 0) { for (const [c, h, r] of [[x, chao - 34, 22], [x - 18, chao - 46, 12], [x + 20, chao - 22, 14]]) { estrela(s, c, h, r, 'բ', 0.3); estrela(s, c, h, r * 0.8, 'ա', 1.1); s.parte(elipse(c, h, r * 0.36, r * 0.36), 'www'); } }
  if (q) for (const [c, h, r] of q === 1 ? [[x - 12, chao - 52, 6], [x + 10, chao - 46, 7], [x + 20, chao - 40, 4.6]] : [[x - 26, chao - 48, 3.6], [x - 23, chao - 56, 2.6], [x + 22, chao - 36, 3]]) s.parte(elipse(c, h, r, r * 0.9), 'αβγ');
  return sombrear(por2(m, s.m), x, chao, 38, 3.4);
}
/** Põe uma camada sem contorno por cima da outra. */
function por2(m, cima) { cima.forEach((l, y) => l.forEach((c, x) => { if (c !== '.') m[y][x] = c; })); return m; }

// ---------------------------------------------------------------- Cabos

/** Três fios trançados que sobem a tela, com um pulso de luz. Emenda em cima e embaixo a cada 32 px. desvio: quanto ele anda para o lado no trecho. */
function cabo(q, desvio = 0) {
  const l = desvio ? 40 : 24; const t = new Tela(l, 32);
  const meio = (y) => 12 + desvio * (1 - (cos((min(1, max(0, 1 - y / 32))) * PI) + 1) / 2);
  const fio = (s, cor, r) => t.parte((x, y) => { const c = meio(y) + s * 4.4 + sin((y / 32) * TAU) * 0; const u = (x - c) / r; return abs(u) > 1 ? null : u < -0.3 ? 1 : u < 0.4 ? 0 : -1; }, cor, TINTO);
  fio(-1, 'ψδX', 2.4); fio(1, 'λN0', 2.4); fio(0, 'χψδ', 2.8);
  for (const y0 of [4, 20]) t.parte((x, y) => { const c = meio(y); return abs(x - c) < 8 && y >= y0 && y < y0 + 4 ? (y < y0 + 1 ? 1 : y > y0 + 3 ? -1 : 0) : null; }, FERRO, TINTO); // braçadeiras
  const p = 32 - ((q * 8 + 4) % 32); t.parte((x, y) => { const d = min(abs(y - p), 32 - abs(y - p)); return d < 4.4 && abs(x - meio(y)) < 1.4 ? (d < 2 ? 'w' : 'հ') : null; }, 'հհհ');
  // Contorno só dos lados: nas emendas ele faria um risco
  for (let y = 0; y < 32; y++) { const c = t.m[y]; const a = c.findIndex((k) => k !== '.'); const b = c.findLastIndex((k) => k !== '.'); if (a > 0) c[a - 1] = 'K'; if (b < l - 1) c[b + 1] = 'K'; }
  return t.m;
}
function caboPe(q) {
  const t = new Tela(40, 32); const x = 20;
  t.m.splice(0, 12, ...cabo(q).slice(20).map((l) => ['.', '.', '.', '.', '.', '.', '.', '.', ...l, '.', '.', '.', '.', '.', '.', '.', '.']));
  t.parte(chapa(x - 13, 11, 26, 16), FERRO, TINTO); t.parte(chapa(x - 9, 15, 18, 8, 1), 'ձձղ', TINTO); t.parte(chapa(x - 16, 25, 32, 4, 1), FERRO, TINTO);
  pontos(t, x - 2, 16, ['..KK', '.KK.', 'KKKK', '.KK.', 'KK..']); for (const a of [-11, 10]) { t.ponto(x + a, 13, 'w'); t.ponto(x + a, 24, 'ψ'); }
  t.ponto(x + 10, 18, q % 2 ? 'հ' : 'ղ'); t.ponto(x + 10, 20, q % 2 ? 'ղ' : 'հ');
  return sombrear(t.contornar().m, x, 29, 19, 2.4);
}

// ---------------------------------------------------------------- Cavaleiro de Cinza

const CHAO_C = 66;
const RODA = [[0, -6], [5, -3], [5, 3], [0, 6], [-5, 3], [-5, -3]]; // acendem na ordem do relógio
/** Cada rebite do escudo é pintado com letras só dele; "rebites" as troca pelas do apagado ou do aceso, e um desenho serve para as sete contagens. */
const marca = (i, k) => String.fromCharCode(0xe000 + i * 4 + k);
const APAGADO = 'գդթը'; const ACESO = 'wաբգ';
const rebites = (m, n) => trocarCores(m, Object.fromEntries(RODA.flatMap((_, i) => [0, 1, 2, 3].map((k) => [marca(i, k), (i < n ? ACESO : APAGADO)[k]]))));

/** Disco de carvão, centro em (12, 12). gasto: só o que sobrou dele. rachas: 0 a 1. */
function telaDoEscudo(gasto = false, racha = false) {
  const t = new Tela(25, 25); const c = 12.5; const some = (x, y) => gasto && ((x - y > 11.5 && x > 16.5 && x + y > 22) || hypot(x - 3.5, y - 19.5) < 2.8);
  t.parte((x, y) => { const d = hypot(x - c, y - c); return d > 10.2 || some(x, y) ? null : d > 8.6 ? (c - x + (c - y) * 1.4 > 0 ? 1 : 0) : 'ը'; }, 'αզէ');
  t.parte((x, y) => { const d = hypot(x - c, y - c); return d > 8.6 || some(x, y) ? null : d > 7.7 ? 'թ' : (c - x) + (c - y) * 1.4 > 7 ? 'է' : (c - x) + (c - y) * 1.4 < -8 ? 'թ' : 'ը'; }, CINZA);
  t.parte(elipse(c, c, 2.6, 2.6), 'զէը', { tinta: 'թ' });
  if (gasto) { for (const [a, b] of RODA) pontos(t, 11 + a, 11 + b, ['.K.', 'KKK', '.K.']); for (const [a, b] of [[18, 6], [17, 6], [16, 7], [15, 7], [14, 8], [14, 9], [6, 18], [7, 18], [8, 17]]) t.ponto(a, b, 'K'); return t; }
  RODA.forEach(([a, b], i) => { const [x, y] = [12 + a, 12 + b]; for (const [u, v] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.ponto(x + u, y + v, marca(i, 3)); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) t.ponto(x + u, y + v, marca(i, u && v ? 2 : u || v ? 1 : 0)); });
  if (racha) for (const p of [[[12, 12], [16, 8], [15, 4], [18, 1]], [[12, 12], [7, 13], [4, 10], [1, 11]], [[12, 12], [14, 17], [12, 20], [14, 24]], [[15, 14], [20, 15], [23, 18]]]) for (let i = 1; i < p.length; i++) { t.parte(capsula(p[i - 1], p[i], 1), 'գգգ'); t.parte(capsula(p[i - 1], p[i], 0.55), 'www'); }
  return t;
}
const INTEIRO = telaDoEscudo(); const RACHADO = telaDoEscudo(false, true); const GASTO = telaDoEscudo(true);

/** Luz de beira: quem é escuro ganha um tom a mais onde encosta no vazio, em cima e à esquerda. */
function beira(m) {
  const sobe = { թ: 'է', ը: 'զ', է: 'α', զ: 'α' }; const vazio = (y, x) => (m[y]?.[x] ?? '.') === '.'; const troca = [];
  m.forEach((l, y) => l.forEach((c, x) => { if (sobe[c] && (vazio(y - 1, x) || (c !== 'թ' && vazio(y, x - 1) && vazio(y + 1, x - 1)))) troca.push([y, x, sobe[c]]); }));
  for (const [y, x, c] of troca) m[y][x] = c;
}
/** Espada larga de carvão, com o fio em brasa. */
function espada(t, m, ang, c) {
  const u = [sin(ang), cos(ang)]; const n = [u[1], -u[0]]; const em = (a, b) => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b];
  t.parte(capsula(em(-4, 0), em(3, 0), 1.2), 'ծկկ', TINTO); t.parte(elipse(...em(-4.6, 0), 1.8, 1.8), CINZA, TINTO);
  t.parte(poligono([em(3, -3.4), em(c - 6, -4), em(c, 0), em(c - 2, 3.6), em(3, 3.4)], (x, y) => { const b = (x - m[0]) * n[0] + (y - m[1]) * n[1]; return b > 2.2 ? 'բ' : b > 1.2 ? 'դ' : b < -1.8 ? 1 : 0; }), 'զէը', TINTO);
  t.parte(capsula(em(3, -4.8), em(3, 4.8), 1.3), 'զէը', TINTO);
}
/** O corte: ergue por trás, passa por cima da cabeça e desce na frente. m: mão a partir do ombro; j: cotovelo. */
const CORTE = [
  { incl: 0, m: [-12, -5], j: [-12, 3], ang: -2.3 }, { incl: -1.6, m: [-7, -13], j: [-12, -6], ang: -3.0 },
  { incl: 5, m: [11, -5], j: [4, -4], ang: 1.75, arco: 1 }, { incl: 6, m: [12, 6], j: [5, 4], ang: 0.95, bate: 1 }, { incl: 3, m: [-7, 5], j: [-10, -1], ang: -0.75 },
];
/** Quebra: o tranco, o estouro, os braços abertos e o arranque. */
const QUEBRA = [
  { incl: -2.4, m: [-10, 6], j: [-12, 0], ang: -1.2, pe: [-4, 4] }, { incl: -4, m: [-13, -2], j: [-12, 3], ang: -2.6, pe: [-5, 5], estilhaco: 0.35 },
  { incl: -2, m: [-10, -10], j: [-12, -2], ang: PI + 0.35, pe: [-4, 5], estilhaco: 0.75 }, { incl: 2, m: [-11, -8], j: [-12, -1], ang: PI + 0.6, pe: [-5, 6], estilhaco: 0.95 },
];

function cavaleiro(f, { nu = false, golpe = null, quebra = null, morte = 0 } = {}) {
  const t = new Tela(76, 72); const chao = CHAO_C; const x = 35; const s = sin(f); const g = golpe === null ? null : CORTE[golpe]; const q = quebra === null ? null : QUEBRA[quebra]; const p = g ?? q;
  const semEscudo = nu || quebra > 0; const y = 53 + (p ? (g?.bate ? 1.6 : g ? 0.4 : 0.6) : nu ? 0.4 - abs(cos(f)) * 2 : abs(s) * 1.4);
  const incl = p ? p.incl + (nu ? 1 : 0) : nu ? 4.6 : 2 + cos(f * 2) * 0.4;
  const perna = (px, pe, longe) => {
    const o = [px, y]; const j = [(o[0] + pe[0]) / 2 + 1.6 + (nu && !p ? 1 : 0), (o[1] + pe[1]) / 2 - 0.4]; const cor = longe ? LONGE : CINZA;
    t.parte(capsula(o, j, 3.2, 2.8), cor, TINTO); t.parte(capsula([j[0] - 0.4, j[1] + 1.6], [pe[0], pe[1] - 1], 2.8, 2.6), cor, TINTO); t.parte(elipse(pe[0] + 1.6, pe[1] + 0.4, 4.2, 2.2), cor, TINTO);
    t.parte(capsula([j[0] - 1.6, j[1] + 0.8], [j[0] + 2, j[1] + 0.8], 0.9), longe ? 'գդդ' : 'բբգ'); // brasa no joelho
  };
  const passada = nu ? 8.4 : 5; const alto = nu ? 5.4 : 3;
  const pe = (d) => (p ? [x + (d > 0 ? 3 : -3.6) + (g ? d * (golpe > 1 && golpe < 4 ? 6 : 4.4) : p.pe[d > 0 ? 1 : 0]), chao - 2] : [x + (d > 0 ? 2 : -2.6) + s * d * passada, chao - 2 - max(0, cos(f) * d) * alto]);
  const ombro = [x + incl, y - 11];
  /** Braço em duas peças ocas, com a brasa no cotovelo. */
  const braco = (o, j, m, longe) => {
    const cor = longe ? LONGE : CINZA; t.parte(capsula(o, j, 2.6, 2.3), cor, TINTO); t.parte(capsula(j, m, 2.4, 2.8), cor, TINTO); t.parte(elipse(j[0], j[1], 1.5, 1.5), longe ? 'գդդ' : 'աբգ'); t.parte(elipse(m[0], m[1], 2.8, 2.6), cor, TINTO);
  };
  const vai = nu && !p ? s * 2 : 0; const e = nu ? [ombro[0] + 13 - vai, ombro[1] + 9 - abs(vai) * 0.5] : [ombro[0] + 17, ombro[1] + 9]; // o lugar do resto de escudo
  if (semEscudo) braco([ombro[0] + 6, ombro[1] + 2], [ombro[0] + 10 - vai * 0.5, ombro[1] + 7], [e[0] - 1, e[1] + 1], true);
  // Arrastada atrás, a espada fica por baixo do corpo
  const mao = p ? [ombro[0] + p.m[0], ombro[1] + p.m[1]] : nu ? [ombro[0] - 11 + s * 1.6, ombro[1] - 6 + abs(cos(f)) * 1.4] : [x - 10 - s * 1.4, y + 1 - abs(s) * 0.5]; const ang = p ? p.ang : nu ? PI + 0.75 + s * 0.1 : -1.05 + s * 0.05;
  if (!p && !nu) espada(t, mao, ang, 21);
  perna(x + 3, pe(1), true); perna(x - 3.6, pe(-1), false);
  // Saia de placas e couraça
  t.parte(poligono([[x - 7, y - 3], [x + 6, y - 3], [x + 8, y + 4], [x + 3, y + 3], [x, y + 5], [x - 4, y + 3], [x - 8.6, y + 5]], (px) => (px < x - 3 ? 1 : px < x + 3 ? 0 : -1)), CINZA, TINTO);
  t.parte(Object.assign((px, py) => { const k = (py - ombro[1] + 2) / 12; if (k < 0 || k > 1) return null; const u = (px - ombro[0] - (x - ombro[0]) * k) / (8.6 - k * 2.6); return abs(u) > 1 ? null : -u * 0.8 + (0.4 - k) * 0.5; }, { caixa: [x - 14, y - 15, x + 18, y] }), CINZA, { tinta: 'K', cortes: [0.4, -0.35] });
  t.parte(capsula([x - 5, y - 2.4], [x + 5, y - 2.4], 0.8), 'բգգ', TINTO); // brasa na cintura
  if (semEscudo) { // rachado: o fogo de dentro aparece
    pontos(t, ombro[0] - 5, ombro[1] - 1, ['.....բ...', '.....աբ..', '..բ.բաա..', '...բաաաբ.', '...աաաբ.բ', '.բբաաբ...', '.գ.բաբ...', '....գ....']); pontos(t, x - 5, y, ['..բ...', '..աբ..', '.բբ...', '.գ....']);
  }
  // Elmo oco e aberto em cima, como um braseiro. Sem escudo, o fogo salta e deita para trás na corrida
  const hx = ombro[0] + 1.6; const hy = ombro[1] - 5; const vento = nu ? (p ? -1.4 : -4.4) : -1; const viva = quebra === 0 ? 0.5 : 1; const oscila = sin(f * 2) * 1.2;
  t.parte(elipse(hx, hy + 4.4, 4, 1.6), 'բգգ', TINTO);
  const lingua = (a, b, h, cor) => t.parte(poligono([[hx + a - b, hy - 4], [hx + a - b * 0.6 + vento * 0.4, hy - 5 - h * 0.5], [hx + a - 1 + vento, hy - 4.6 - h], [hx + a + b * 0.7 + vento * 0.2, hy - 5 - h * 0.3], [hx + a + b, hy - 4]], 0), cor.repeat(3));
  /** Labareda: larga no pé, a ponta serpenteia e deita com o vento. */
  const labareda = (a, b, h, fase, cor) => t.parte(Object.assign((px, py) => { const k = (hy - 3.6 - py) / h; if (k < 0 || k > 1) return null; return abs(px - hx - a - vento * k ** 1.4 - sin(k * 5.4 - f * 2 + fase) * 1.5 * k) > b * sqrt(min(1, k * 3 + 0.5)) * (1 - k) ** 0.7 ? null : 0; }, { caixa: [hx - 16, hy - 5 - h, hx + 12, hy - 3] }), cor.repeat(3));
  if (semEscudo) { const h = quebra === 1 ? 1.25 : 1; for (const [k, w, cor] of [[1, 1, 'գ'], [0.7, 0.66, 'բ'], [0.42, 0.4, 'ա']]) { labareda(-3.4, 2.6 * w, (8 - oscila) * k, 2, cor); labareda(3.2, 2.4 * w, (6.4 + oscila) * k, 4, cor); labareda(0, 3.6 * w, (13 + oscila) * h * k, 0, cor); } } else { lingua(-0.2, 5, 1.6 + max(0, oscila) * viva, 'գ'); lingua(0, 3.4, 0.8 + max(0, oscila) * 0.6, 'բ'); }
  t.parte(poligono([[hx - 6, hy - 5], [hx - 3.4, hy - 3.4], [hx - 1, hy - 5], [hx + 1.6, hy - 3.2], [hx + 4.4, hy - 5.4], [hx + 6.4, hy - 3], [hx + 7, hy + 2], [hx + 3, hy + 5], [hx - 4, hy + 5], [hx - 6.6, hy + 2]], (px) => (px < hx - 2.6 || px > hx + 5.4 ? 1 : px < hx + 3 ? 0 : -1)), CINZA, TINTO);
  t.parte(poligono([[hx - 2, hy - 2], [hx + 6, hy - 2], [hx + 6, hy + 1], [hx + 4, hy + 1], [hx + 4, hy + 5], [hx + 2, hy + 5], [hx + 2, hy + 1], [hx - 2, hy + 1]].map((k) => k.map(round)), 0), 'KKK');
  pontos(t, round(hx) - 1, round(hy) - 2, semEscudo ? ['բա..աբ', 'աwբ.wա'] : ['.բ..բ.', 'գաբ.աբ']); // duas brasas soltas no escuro do elmo
  if (semEscudo) pontos(t, hx - 5, hy - 2, ['..բ', '.բ.', '.աբ', '..բ', '..գ']);
  // Escudo ou o que sobrou dele
  if (semEscudo) t.parte(Object.assign((px, py) => { const a = floor(px - e[0] + 12); const b = floor(py - e[1] + 12); if (a + b * 0.5 > (nu && !p ? 13.6 : 17) + sin(b * 1.9) * 1.8) return null; const l = GASTO.m[b]?.[a]; return l && l !== '.' ? l : null; }, { caixa: [e[0] - 12, e[1] - 12, e[0] + 12, e[1] + 12] }), '', TINTO);
  else { const na = p ? [x + 1 + incl * 0.8 - 1.6 + (golpe === 2 || golpe === 3 ? -5 : 0), y - 14] : [x + 1 + cos(f * 2) * 0.5, y - 14]; t.carimbar((quebra === 0 ? RACHADO : INTEIRO).m, na[0], na[1], TINTO); }
  // Braço da espada
  if (p || nu) espada(t, mao, ang, 22);
  const cot = p ? [ombro[0] + p.j[0], ombro[1] + p.j[1]] : nu ? [ombro[0] - 12 + s, ombro[1]] : [x - 11 - s * 0.7, y - 5]; braco([ombro[0] - 7.4, ombro[1] + 1], cot, mao, false);
  t.parte(elipse(ombro[0] - 7, ombro[1] - 0.4, 4.6, 4), CINZA, { tinta: 'K', cortes: [0.3, -0.4] });
  if (q?.estilhaco) for (let i = 0; i < 9; i++) { // os cacos saem do lugar do escudo, em leque
    const a = -1.9 + i * 0.44; const d = q.estilhaco * (15 + (i % 3) * 5); const c = [x + 14 + cos(a) * d, y - 2 + sin(a) * d + q.estilhaco ** 2 * 6]; const r = (3.4 - (i % 3) * 0.7) * (1.15 - q.estilhaco * 0.4); const h = i * 1.3 + q.estilhaco * 3;
    t.parte(poligono([0, 2.2, 4.1].map((v) => [c[0] + cos(h + v) * r, c[1] + sin(h + v) * r]), i % 2 ? 1 : 0), 'αզէ', TINTO);
  }
  beira(t.m);
  const m = acabar(t, morte, 5); if (morte) return rebites(m, 0);
  const l = new Tela(76, 72); const solta = (a, b, c) => l.ponto(a, b, c);
  if (g?.arco) l.parte(Object.assign((px, py) => { const dx = px - ombro[0]; const dy = py - ombro[1] - 1; const d = hypot(dx, dy); const a = Math.atan2(dy, dx); const k = (a + 2.5) / 2.6; return !'._'.includes(m[floor(py)][floor(px)]) || k < 0 || k > 0.86 || d > 31 || d < 31 - k * 9 ? null : d > 29.4 ? 'ա' : d > 27 ? 'բ' : 'գ'; }, { caixa: [0, 0, 76, 72] }), BRASA);
  if (g?.bate) for (const [a, b, c] of [[26, 0, 'ա'], [30, -5, 'բ'], [22, -4, 'բ'], [32, -1, 'գ'], [28, -10, 'գ'], [18, -1, 'գ']]) solta(x + a, chao - 1 + b, c);
  if (quebra === 1) { estrela(l, x + 14, y - 2, 13, 'ա', 0.4); l.parte(elipse(x + 14, y - 2, 4, 4), 'www'); }
  if (nu && !p) for (let i = 0; i < 4; i++) { const k = (f / TAU + i / 4) % 1; solta(hx - 7 - k * 12, hy - 8 - sin(k * 3 + i) * 4 - i, k < 0.5 ? 'բ' : 'գ'); } // brasas que ficam para trás
  if (!nu && !p) for (let i = 0; i < 3; i++) { const k = (f / TAU + i / 3) % 1; solta(x - 28 - k * 5, chao - 3 - sin(k * PI) * 4, k < 0.4 ? 'ա' : 'գ'); } // a ponta da espada risca o chão
  return Object.assign(rebites(m, quebra === 0 ? 6 : 0), { soltas: l.m, cru: m });
}

// ---------------------------------------------------------------- Centelha

const CHAO_L = 34;
/** Bolota de fogo com pernas. No passo ela saltita e o topete deita para trás; incha: 0 a 2, até ficar branca. */
function centelha(f, { incha = null, morte = 0 } = {}) {
  const t = new Tela(42, 42); const chao = CHAO_L; const w = incha ?? -1; const cheia = w === 2; const x = 21 + (w >= 0 ? [-0.6, 0.6, 0][w] : 0); const pulo = w >= 0 ? 0 : abs(sin(f)); const s = sin(f);
  const r = w >= 0 ? [5.6, 6.2, 6.8][w] : 5; const y = chao - 3 - r + (w >= 0 ? 0.4 : 0.4 - pulo * 2.6); const amassa = w >= 0 ? 0.92 : 0.86 + pulo * 0.14;
  for (const d of [-1, 1]) {
    const pe = w >= 0 ? [x + d * (4 + w * 0.6), chao - 1] : [x + d * 1.4 + cos(f) * d * 4.4, chao - 1 - max(0, s * d) * 3.4];
    t.parte(capsula([x + d * 2.4, y + r - 1], pe, 1), 'fff', TINTO); t.parte(elipse(pe[0] + 0.6, pe[1], 1.8, 1.2), 'Fff', TINTO);
  }
  const cai = -2.8 - s * 0.6; const alto = 5.4 - pulo * 1.4 + abs(cos(f)) * 0.8;
  const fogo = (a, b, h, c, cor) => t.parte(poligono([[x + a - b, y - r * 0.6], [x + a - b * 0.8 + c * 0.4, y - r - h * 0.4], [x + a + c, y - r - h], [x + a + b * 0.8 + c * 0.2, y - r + h * 0.1], [x + a + b, y - r * 0.6]], 0), cor.repeat(3));
  if (w >= 0) for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.52; const p = ponta([x, y], a, r + (i % 2 ? 1 + w * 0.6 : 1.8 + w * 1.1)); const u = [cos(a) * 2.6, -sin(a) * 2.6]; const b = ponta([x, y], a, r - 2); t.parte(poligono([[b[0] - u[0], b[1] - u[1]], p, [b[0] + u[0], b[1] + u[1]]], 0), cheia ? 'FFF' : 'fff'); } else { fogo(-2.4, 1.8, 2.2, cai, 'f'); fogo(0.6, 3.2, alto, cai, 'f'); fogo(0.8, 2, alto - 2, cai * 0.6, 'F'); }
  t.parte(elipse(x, y, r + (w >= 0 ? 0.4 : 0.3 - pulo * 0.3), r * amassa), ['Qxy', 'GQx', 'wwG'][max(0, w)], { cortes: cheia ? [0.2, -0.45] : [0.35, -0.55] });
  t.parte(Object.assign((px, py) => { const d = hypot(px - x, py - y); return d <= r && d > r - 1.2 && (px - x) + (py - y) > r * 0.6 ? 0 : null; }, { caixa: [x - r, y - r, x + r, y + r] }), w > 0 ? 'xxx' : 'FFF');
  if (cheia) pontos(t, x - 4, y - 2, ['K.....K', '.K...K.', 'K.....K', '.......', '.KKKKK.', '..fff..']); else pontos(t, x - 3, y - 2, w >= 0 ? ['.K...K.', '.KK.KK.', '.KK.KK.', '.......', '.KKKKK.', '..fff..'] : ['KK...KK', '.KK.KK.', '.wK.wK.', '.......', '..K..K.', '...KK..']);
  const m = acabar(t, morte, 3); if (morte || w < 1) return m;
  const l = new Tela(42, 42); for (const [a, b, c] of [[-12, -3, 'Q'], [11, -5, 'Q'], [-10, 5, 'F'], [11, 4, 'F'], [-8, -10, 'F'], [8, -9, 'F']]) l.ponto(x + a * (cheia ? 1 : 0.86), y + b * (cheia ? 1 : 0.86), c);
  return Object.assign(m, { soltas: l.m });
}
// ---------------------------------------------------------------- Pedra da Erupção

/** Pedra de lava em facetas, girando. */
function pedregulho(t, x, y, r, giro, quente) {
  const p = Array.from({ length: 7 }, (_, i) => { const a = giro + (i / 7) * TAU; const d = r * (0.84 + acaso(i + 2) * 0.28); return [x + cos(a) * d, y + sin(a) * d * 0.92]; });
  t.parte(poligono(p, (px, py) => { const k = ((x - px) * 0.5 + (y - py)) / r; return k > 0.42 ? 1 : k > -0.3 ? 0 : -1; }), ROCHA, TINTO);
  for (let i = 0; i < 3; i++) { const a = giro + i * 2.1 + 0.5; const o = [x + cos(a) * r * 0.2, y + sin(a) * r * 0.2]; const b = [x + cos(a + 0.4) * r * 0.76, y + sin(a + 0.4) * r * 0.7]; t.parte(capsula(o, b, r * 0.15), quente ? 'գգգ' : 'եեե'); if (quente) t.parte(capsula(o, b, r * 0.07), 'աաա'); }
}
/** No ar: vem de cima, com a cauda de fogo para o alto. */
function pedraCai(q) {
  const t = new Tela(48, 64); const x = 24; const y = 46; const g = (q * PI) / 2; const b = sin(q * PI / 2 + 0.6);
  for (const [l, h, cor] of [[11, 40, 'դ'], [9, 33, 'գ'], [6.6, 25, 'բ'], [4, 17, 'ա']]) t.parte(Object.assign((px, py) => { const k = (y - py) / h; if (k < 0 || k > 1) return null; const m = l * (1 - k) ** 0.7; const v = sin(k * 7 - q * 1.6 + l) * 2.4 * k; return abs(px - x - v - b * k) > m ? null : 0; }, { caixa: [x - 16, y - h, x + 16, y] }), cor.repeat(3));
  pedregulho(t, x, y, 11.4, g, true);
  for (let i = 0; i < 5; i++) { const k = ((q / 4 + i / 5) % 1); t.ponto(x + sin(i * 2.4) * 12, y - 6 - k * 36, k < 0.5 ? 'ա' : 'գ'); }
  return t.m;
}
/** O baque: clarão rente ao chão, lascas para os lados e a pedra que se abre em laje. */
function pedraPousa(q) {
  const t = new Tela(96, 64); const onda = new Tela(96, 64); const [cx, cy] = [48, 42]; const k = [0.2, 0.5, 0.8, 1][q];
  if (q < 3) onda.parte(Object.assign((px, py) => { const d = hypot((px - cx) / (26 + q * 9), (py - cy) / (10 + q * 3.6)); return d > 1 || d < [0, 0.62, 0.84][q] ? null : d > 0.86 ? 'դ' : d > 0.66 ? 'գ' : d > 0.4 ? 'բ' : 'ա'; }, { caixa: [0, 0, 96, 64] }), BRASA);
  if (q < 2) pedregulho(t, cx, cy - 5 + q * 3, 11.4 + q * 2, 0.4, true); else laje(t, cx, cy, q === 2 ? 0.86 : 1, 0);
  for (let i = 0; i < 8; i++) { const a = -0.2 - ((i + acaso(i) * 0.8) / 7.8) * 2.75; const d = 8 + k * (20 + acaso(i + 9) * 22); const r = (1.8 + acaso(i + 4) * 2.2) * (1.25 - k * 0.6); const p = [cx + cos(a) * d * 1.15, cy - 4 + sin(a) * d * 0.95 + k * k * 24]; if (p[1] < cy + 12 && p[1] > 6 && abs(p[0] - cx) < 42) t.parte(poligono([[p[0] - r, p[1]], [p[0], p[1] - r], [p[0] + r, p[1] + r * 0.3], [p[0], p[1] + r]], i % 2 ? 1 : 0), i % 3 ? ROCHA : 'բգդ', TINTO); }
  const m = t.contornar().m; onda.m.forEach((l, y) => l.forEach((c, x) => { if (c !== '.' && m[y][x] === '.') m[y][x] = c; })); // a onda de fogo não tem contorno: é luz
  return m;
}
/** Chão novo: laje de basalto com a beira grossa. frio: 0 com brasas nas fendas, 2 azulada e fria. */
function laje(t, cx, cy, k, frio) {
  const p = [[-29, 3], [-24, -9], [-9, -15], [10, -14], [25, -8], [30, 4], [18, 13], [-4, 16], [-21, 12]].map(([a, b]) => [cx + a * k, cy + b * k]);
  t.parte(poligono(p.map(([a, b]) => [a, b + 4]), 0), 'թթթ', TINTO); // a grossura
  t.parte(poligono(p, (x, y) => { const u = (x - cx) / (29 * k); const v = (y - cy) / (15 * k); return u * 0.4 + v < -0.62 ? 1 : 0; }), ['էըը', 'էըը', 'Иըը'][frio], { tinta: ['գ', 'K', 'K'][frio] });
  const forma = poligono(p, 0); const dentro = (x, y) => forma(x, y) !== null;
  for (const [a, b, c, d] of [[-25, -2, -7, -3], [-7, -3, 2, -15], [-7, -3, -2, 6], [-2, 6, -10, 16], [-2, 6, 14, 3], [14, 3, 12, -13], [14, 3, 22, 11]]) { const q = [[cx + a * k, cy + b * k], [cx + c * k, cy + d * k]]; t.parte(corte(capsula(...q, frio ? 0.7 : 1), dentro), frio === 0 ? 'գգգ' : frio === 1 ? 'դդդ' : 'թթթ'); if (!frio) t.parte(corte(capsula(...q, 0.5), dentro), 'աաա'); }
  for (let i = 0; i < p.length; i++) { const [a, b] = [p[i], p[(i + 1) % p.length]]; if (b[1] < a[1] || (a[1] < cy - 4 * k && b[0] > a[0])) t.parte(capsula(a, b, 0.6), ['բբբ', 'զզզ', 'ЧЧЧ'][frio]); } // o fio de luz na beira
}
const pedraLaje = (frio) => { const t = new Tela(72, 48); laje(t, 36, 22, 1, frio); return t.contornar().m; };

// ---------------------------------------------------------------- As duas folhas

const OFICINA = {
  automato: { pintar: automato, anda: 8, chao: [28, 41.6, 11], ataque: [], morte: DESFAZ },
};
const VULCAO = {
  cinza: { pintar: cavaleiro, anda: 8, chao: [36, 66.6, 14, 2.6], ataque: [], morte: DESFAZ },
  centelha: { pintar: centelha, anda: 6, chao: [21, 34.4, 5.4, 1.8], ataque: [], morte: DESFAZ },
};
const CHAO_DA_TORRETA = [36, 48.6, 17, 3];
/** O Séquito ergue todos em roxo: aqui entram as letras que a tabela das Ruínas não conhece. */
const SOMBRA = Object.fromEntries([...[...'աբGwYyաQxAαφ'].map((c) => [c, 'P']), ...[...'գզէz8FfaχC'].map((c) => [c, 'U']), ...[...'դեըթ970dψδծկ'].map((c) => [c, 'Z'])]);
const erguer = (d) => { for (const n in d) if (/_s\d$/.test(n)) d[n] = trocarCores(d[n], SOMBRA); return d; };

/** Põe em d um quadro com a versão de elite. As faíscas soltas entram por último: o contorno não as engorda, e elas passam por cima. */
function por(d, nome, m, chao = null, elite = true) {
  const fechar = (q) => { const s = chao ? sombrear(q, ...chao) : q; m.soltas?.forEach((l, y) => l.forEach((c, x) => { if (c !== '.' && s[y]) s[y][x] = c; })); return s; };
  if (elite) d[`${nome}_e`] = fechar(contornado(m, 'y')); d[nome] = fechar(m.map((l) => [...l]));
}
/** Dá um segundo nome ao mesmo desenho: não ocupa lugar na folha. */
const tambem = (d, de, para, n) => { for (let i = 0; i < n; i++) for (const e of ['', '_e']) if (d[`${de}${i}${e}`]) d[`${para}${i}${e}`] = d[`${de}${i}${e}`]; };

export function quadrosDaOficina() {
  const d = erguer(montarQuadros(OFICINA)); const C = OFICINA.automato.chao; const T = CHAO_DA_TORRETA;
  for (let i = 0; i < 8; i++) { const f = (i / 8) * TAU; for (const vista of ['frente', 'costas']) por(d, `automato_${vista}_${i}`, automato(f, { vista }), C); d[`automato_luz_${i}`] = automato(f, { luz: true }); d[`automato_frente_luz_${i}`] = automato(f, { vista: 'frente', luz: true }); }
  for (let i = 0; i < 4; i++) { por(d, `automato_vira_${i}`, automato(0, { vista: 'frente', vira: i }), C); d[`automato_vira_luz_${i}`] = automato(0, { vista: 'frente', vira: i, luz: true }); }
  const olhar = [{ olha: 0 }, { olha: 1, pulso: 1 }, { olha: 0, pulso: 1 }, { olha: -1 }];
  for (const xis of [false, true]) {
    const n = xis ? 'torreta_xis_' : 'torreta_';
    for (let i = 0; i < 4; i++) { por(d, `${n}${i}`, torreta({ xis, ...olhar[i] }), T); por(d, `${n}carrega_${i}`, torreta({ xis, calor: i, sai: [-1, 0, 1, 2][i], pulso: i / 2 }), T); }
    for (let i = 0; i < 3; i++) por(d, `${n}atira_${i}`, torreta({ xis, calor: [3, 2, 1][i], sai: [-3, -2, -1][i], fogo: i }), T);
  }
  for (let i = 0; i < 3; i++) por(d, `torreta_gira_${i}`, torreta({ xis: i > 0, sai: [-3, -5, -2][i] }), T);
  for (let i = 0; i < 4; i++) { d[`torreta_m${i}`] = torreta({ morte: DESFAZ[i] }); d[`torreta_m${i}_e`] = contornado(d[`torreta_m${i}`], 'y'); }
  for (let i = 0; i < 2; i++) d[`torreta_s${i}`] = trocarCores(torreta(olhar[i * 2]), { ...SOMBRA, ...{ K: 'K' } });
  for (let i = 0; i < 3; i++) { d[`torreta_tiro_${i}`] = tiro(i, false); d[`torreta_tirox_${i}`] = tiro(i, true); }
  for (let a = 0; a < 3; a++) for (let i = 0; i < 4; i++) d[`prensa_${a}_${i}`] = prensa(a, i);
  for (let i = 0; i < 3; i++) d[`prensa_quebra_${i}`] = prensaQuebra(i);
  for (let i = 0; i < 3; i++) d[`prensa_${i}`] = d[`prensa_0_${i}`];
  d.prensa_quebrada = d.prensa_quebra_2;
  for (let i = 0; i < 4; i++) { d[`cabo_${i}`] = cabo(i); d[`cabo_pe_${i}`] = caboPe(i); }
  return d;
}

export function quadrosDoVulcao() {
  const d = erguer(montarQuadros({ centelha: VULCAO.centelha })); const { cinza: { chao: C }, centelha: { chao: L } } = VULCAO;
  tambem(d, 'centelha_', 'centelha_anda_', 6);
  for (let i = 0; i < 3; i++) por(d, `centelha_incha_${i}`, centelha(0, { incha: i }), L);
  tambem(d, 'centelha_incha_', 'centelha_a', 3);
  /** O mesmo desenho com 0 a 5 rebites acesos. */
  const comRebites = (sufixo, m) => { for (let n = 0; n < 6; n++) por(d, n ? `cinza_r${n}_${sufixo}` : `cinza_${sufixo}`, Object.assign(rebites(m.cru, n), { soltas: m.soltas }), C); };
  for (let i = 0; i < 8; i++) {
    const f = (i / 8) * TAU; const m = cavaleiro(f); comRebites(i, m); if (i % 2 === 0) d[`cinza_s${i / 2}`] = trocarCores(m, SOMBRA);
    por(d, `cinza_nu_${i}`, cavaleiro(f, { nu: true }), C);
  }
  for (let i = 0; i < 5; i++) { comRebites(`golpe_${i}`, cavaleiro(0, { golpe: i })); por(d, `cinza_nu_golpe_${i}`, cavaleiro(0, { golpe: i, nu: true }), C); }
  for (let i = 0; i < 4; i++) { por(d, `cinza_quebra_${i}`, cavaleiro(0, { quebra: i }), C); por(d, `cinza_m${i}`, cavaleiro(0.6, { morte: DESFAZ[i], nu: true })); }
  tambem(d, 'cinza_', 'cinza_anda_', 8); tambem(d, 'cinza_golpe_', 'cinza_a', 5); tambem(d, 'cinza_nu_', 'cinza_nu_anda_', 8);
  for (let i = 0; i < 4; i++) { d[`pedra_erupcao_cai_${i}`] = pedraCai(i); d[`pedra_erupcao_pousa_${i}`] = pedraPousa(i); }
  for (let i = 0; i < 3; i++) d[`pedra_erupcao_laje_${i}`] = pedraLaje(i);
  return d;
}
