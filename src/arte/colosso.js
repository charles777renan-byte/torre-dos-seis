// Colosso Sete, "a Obra sem Dono": um autômato feito de sete peças. Cada peça nasce sozinha, e o corpo é montado por cima com elas.
// Para animar, mude os pontos em POSES: nada aqui depende do quadro anterior.
//
// CORPO INTEIRO, "colosso_<pose>_<q>": 264 x 176, olhando para a direita, com o meio dos pés no meio do quadro.
//   anda_0..7              passo pesado (ciclo)
//   martelada_aviso_0..2   o martelo no alto, tremendo (ciclo)       martelada_0..2   a face do martelo no chão, 87 à ESQUERDA dele, sem espelhar. UMA vez
//   morsa_aviso_0..2       a morsa no alto, abrindo e fechando (ciclo)   morsa_0..2   bote à DIREITA (a boca fecha em 111), puxão. UMA vez
//   rebites_aviso_0..2     a ombreira em brasa (ciclo)               rebites_0..2     tiros para o alto (ciclo)
//   giro2_aviso_0..2       torce a cintura, de braços abertos (ciclo)    giro2_0..7   da cintura para cima ele roda (ciclo)
//   vapor_aviso_0..2       incha, com as válvulas acesas (ciclo)     vapor_0..2       solta o jato dos dois lados (ciclo)
//   abala_0..1             tranco de quando uma peça cai, ou de quando ele pousa. UMA vez
//   morte_0..4             morte_0 é o Colosso inteiro, de braços no ar; depois ele desmonta. UMA vez
// CORPO SEM PEÇAS: new CorpoDoColosso(cena).montar(quadro, faltam, rachada) devolve o nome a pôr em e.quadroFixo.
//   faltam: Set com nomes de PECAS_DO_COLOSSO. rachada: a peça que vai cair, ou null. Com nada faltando nem rachado, devolve o próprio quadro.
//   Serve para qualquer quadro do corpo e qualquer combinação: no lugar da peça ficam fios e faíscas, e sem as pernas ele anda nos cabos.
//   ENCAIXES[quadro] diz as camadas, de trás para a frente; colossoEm(quadro) diz onde está cada peça.
// PEÇAS SOLTAS: 112 x 112, pés em (0, 44) a partir do meio. Quantos quadros há em GESTOS_DAS_PECAS.
//   No aviso, o olho e as juntas da peça passam de ciano a laranja.
//   "colosso_s_<peca>_<gesto>_0..": anda (ciclo), aviso (ciclo), ataca (UMA vez; a engrenagem roda em ciclo), cansa (ciclo, a hora de quebrá-la), quebra (UMA vez).
//   cabeca e martelo: ataca_0 é no ar, sem sombra (a altura é de quem pula), ataca_1 é a batida e ataca_2 a volta.
//   A engrenagem já vem rodando para a frente nos quadros: não precisa girar o sprite.
// O CORAÇÃO: "colosso_coracao_corre_0..5" (ciclo), "colosso_coracao_cansa_0..1" (ciclo) e "colosso_coracao_quebra_0..3", na medida das peças soltas.
// MAIS: "colosso_racha_0..1" (a marca da peça que vai cair, 24 x 24).
import { Tela, capsula, elipse, poligono, trocarCores, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';

const { sin, cos, abs, floor, round, max, min, hypot, atan2, sqrt, PI, sign } = Math;
export const LARGURA = 264; export const ALTURA = 176; const MEIO = 132; const CHAO = 160;
const LADO = 112; const PE = 100;
/** Contado do meio do quadro. */
export const MEDIDAS_DO_COLOSSO = { largura: LARGURA, altura: ALTURA, pes: [0, CHAO - ALTURA / 2], solta: LADO, pesDaSolta: [0, PE - LADO / 2] };
export const PECAS_DO_COLOSSO = ['cabeca', 'ombro', 'martelo', 'morsa', 'engrenagem', 'pernas', 'coracao'];
/** Quantos quadros tem cada gesto das peças soltas. */
export const GESTOS_DAS_PECAS = {
  cabeca: { anda: 4, aviso: 2, ataca: 3, cansa: 2, quebra: 4 }, ombro: { anda: 4, aviso: 2, ataca: 2, cansa: 2, quebra: 4 }, martelo: { anda: 4, aviso: 2, ataca: 3, cansa: 2, quebra: 4 },
  morsa: { anda: 4, aviso: 2, ataca: 3, cansa: 2, quebra: 4 }, engrenagem: { anda: 4, aviso: 3, ataca: 4, cansa: 2, quebra: 4 }, pernas: { anda: 6, aviso: 2, ataca: 3, cansa: 2, quebra: 4 },
};

const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const mais = (a, x, y) => [a[0] + x, a[1] + y];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
/** Pontos de uma curva de a até b puxada por c. */
const curva = (a, c, b, n = 7) => Array.from({ length: n + 1 }, (_, i) => entre(entre(a, c, i / n), entre(c, b, i / n), i / n));
/** Eixo local: em(u, v) é um ponto a u para a frente e v para baixo de "o", com o giro da peça. */
const eixo = (o, g = 0) => (u, v) => [o[0] + u * cos(g) - v * sin(g), o[1] + u * sin(g) + v * cos(g)];

/** Fita: linha de pontos com raio(k) e cor(k, luz). k vai de 0 a 1 no comprimento; a luz vai de -1 a 1 na largura, contada do lado do sol. */
function fita(linha, raio, cor) {
  const seg = []; let total = 0;
  for (let i = 0; i + 1 < linha.length; i++) { const [a, b] = [linha[i], linha[i + 1]]; const c = hypot(b[0] - a[0], b[1] - a[1]) || 0.01; const d = [(b[0] - a[0]) / c, (b[1] - a[1]) / c]; seg.push({ a, d, c, de: total, sol: sign(d[1] * 0.5 - d[0] * 0.87) || 1 }); total += c; }
  const folga = max(raio(0), raio(0.5), raio(1)) + 1;
  const xs = linha.map((p) => p[0]); const ys = linha.map((p) => p[1]);
  return Object.assign((x, y) => {
    let perto = 1e9; let g = null; let l = 0; let lado = 0;
    for (const s of seg) {
      const px = x - s.a[0]; const py = y - s.a[1]; const q = max(0, min(s.c, px * s.d[0] + py * s.d[1]));
      const dx = px - s.d[0] * q; const dy = py - s.d[1] * q; const d = dx * dx + dy * dy; if (d < perto) { perto = d; g = s; l = q; lado = py * s.d[0] - px * s.d[1]; }
    }
    const k = (g.de + l) / total; const r = raio(k); const dist = sqrt(perto); if (dist > r) return null;
    return cor(k, ((lado >= 0 ? 1 : -1) * dist / r) * g.sol);
  }, { caixa: [min(...xs) - folga, min(...ys) - folga, max(...xs) + folga, max(...ys) + folga] });
}

// ---------------------------------------------------------------- Metais

const LATAO = ['Y', '8', '7', '9', '0']; const LATAO_LONGE = ['8', '7', '9', '0', '0'];
const FERRO = ['t', 'φ', 'χ', 'ψ', 'δ']; const FERRO_LONGE = ['φ', 'χ', 'ψ', 'δ', 'δ'];
const OURO = ['Y', 'y', 'z', '9', '0'];
const COBRE = ['Ю', 'Я']; const ACO = ['χ', 'ψ'];
const TINTA = { tinta: 'K' };
/** Reflexo de metal curvo: meio-tom na quina, faixa clara, fio de brilho, sombra e a luz que volta do chão. */
const reflexo = (l, r, fio = true) => (l > 0.84 ? r[2] : l > 0.56 ? r[1] : l > 0.36 ? (fio ? r[0] : r[1]) : l > -0.12 ? r[2] : l > -0.58 ? r[3] : l > -0.88 ? r[4] : r[3]);
const tubo = (t, a, b, r0, r1, rampa, fio = [0.15, 0.7]) => t.parte(fita([a, b], (k) => misto(r0, r1, k), (k, l) => reflexo(l, rampa, k > fio[0] && k < fio[1])), '', TINTA);
const esfera = (t, [x, y], r, rampa) => t.parte(Object.assign((px, py) => {
  const u = (px - x) / r; const v = (py - y) / r; const d = hypot(u, v); if (d > 1) return null;
  const b = hypot(u + 0.36, v + 0.42); return b < 0.2 ? rampa[0] : b < 0.55 ? rampa[1] : b < 0.95 ? rampa[2] : b < 1.24 || d > 0.88 ? rampa[3] : rampa[4];
}, { caixa: [x - r, y - r, x + r, y + r] }), '', TINTA);
/** Chapa chanfrada: "tom" dá o índice da rampa por dentro; a quina do sol clareia e a de baixo escurece. */
function chapa(t, pontos, rampa, tom = () => 2, q = 1.4) {
  const f = poligono(pontos);
  t.parte(Object.assign((x, y) => {
    if (f(x, y) === null) return null; const i = tom(x, y);
    if (f(x - q * 0.6, y - q) === null) return rampa[max(0, i - 1)];
    if (f(x + q * 0.6, y + q) === null) return rampa[min(4, i + 1)];
    return rampa[i];
  }, { caixa: f.caixa }), '', TINTA);
}
const rebite = (t, [x, y], c = '8', e = '0') => { t.ponto(x, y, c); t.ponto(x + 1, y + 1, e); };
/** Junta: anel de ferro com o fluido ciano aceso no meio. É onde a peça se solta. */
function junta(t, c, r, longe) {
  esfera(t, c, r, longe ? FERRO_LONGE : FERRO);
  t.parte(elipse(c[0], c[1], r * 0.56, r * 0.56), 'KKK'); t.parte(elipse(c[0], c[1], r * 0.4, r * 0.4), longe ? 'add' : 'Aad');
}
const cabo = (t, pontos, r, cores) => t.parte(fita(pontos, () => r, (k, l) => cores[l > 0.2 ? 0 : 1]), '', TINTA);
/** Roda dentada. */
function dentada(t, [x, y], r, n, giro, cor, furo = 0) {
  t.parte(Object.assign((px, py) => { const d = hypot(px - x, py - y); if (d > r) return null; const a = atan2(py - y, px - x) - giro; return d > (cos(a * n) > 0.1 ? r : r * 0.76) ? null : d < r * furo ? '.' : cor((px - x) / r, (py - y) / r, d / r, a); }, { caixa: [x - r, y - r, x + r, y + r] }), '', TINTA);
}
/** Faísca de quatro pontas. */
const faisca = (t, [x, y], r, c = 'YFf') => { for (let i = 1; i <= r; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.ponto(x + a * i, y + b * i, i === r ? c[2] : c[1]); t.ponto(x, y, c[0]); };
/** Fagulhas: tracinhos que saem de um corte e caem com o peso. */
function fagulhas(t, [x, y], de, ate, n, l, sem) {
  for (let i = 0; i < n; i++) {
    const a = misto(de, ate, (i + 0.5) / n); const r = l * (0.45 + 0.6 * abs(sin(i * 2.4 + sem))); const c = r > l * 0.8 ? 'գդ' : r > l * 0.6 ? 'Fգ' : 'YF'; const q = [x + cos(a) * r, y + sin(a) * r + r * r * 0.008];
    t.ponto(...q, c[0]); t.ponto(q[0] - cos(a), q[1] - sin(a), c[0]); for (const k of [2, 3]) t.ponto(q[0] - cos(a) * k, q[1] - sin(a) * k, c[1]);
  }
}
/** Nuvem de vapor: bolas claras, sem contorno. [x, y, raio] */
function nuvem(t, bolas) {
  for (const cor of [0, 1, 2]) for (const [x, y, r] of bolas) {
    const R = r * (1 - cor * 0.28); if (R < 1) continue;
    t.parte(Object.assign((px, py) => { const u = (px - x + cor * r * 0.16) / R; const v = (py - y + cor * r * 0.2) / R; return u * u + v * v > 1 ? null : 'Tmw'[cor]; }, { caixa: [x - r - 1, y - r - 1, x + r + 1, y + r + 1] }), '');
  }
}

// ---------------------------------------------------------------- As sete peças

/** Cabeça de bigorna: mesa e chifre de ferro, um olho só na cintura e a base que faz de queixo. "olho": 1 aberto, 0 apagado. */
function cabeca(t, c, giro = 0, olho = 1) {
  const em = eixo(c, giro); const [S, C] = [sin(giro), cos(giro)];
  const v = (x, y) => -(x - c[0]) * S + (y - c[1]) * C; const u = (x, y) => (x - c[0]) * C + (y - c[1]) * S;
  chapa(t, [em(-14, -7), em(16, -7), em(13.4, 0), em(14.4, 9), em(-12.6, 9), em(-11, 0)], LATAO, (x, y) => (u(x, y) < -7 ? 1 : u(x, y) < 7 ? 2 : 3)); // o rosto
  chapa(t, [em(-16, 8), em(15, 7), em(19.4, 10), em(17.6, 16.4), em(-14, 17), em(-17.4, 12)], FERRO, (x, y) => (v(x, y) < 10 ? 1 : u(x, y) < -4 ? 2 : 3)); // o queixo, com a grelha da voz
  for (const k of [-3, 1, 5, 9]) { const q = em(k, 11); for (let i = 0; i < 8; i++) t.ponto(floor(q[0]) + (i % 2), floor(q[1]) + (i >> 1), 'K'); }
  chapa(t, [em(-22, -18), em(13, -18.6), em(22, -16.6), em(32, -11.4), em(31, -10), em(22, -7.4), em(15, -4.6), em(-15, -4.6), em(-22, -9)], FERRO, (x, y) => (v(x, y) < -14.6 ? 1 : v(x, y) < -9 ? 2 : 3), 1.8);
  t.parte(capsula(em(-19, -16.4), em(4, -16.9), 0.7), 'ttt'); t.parte(capsula(em(14.6, -17), em(14, -6), 0.7), 'ψψψ');
  t.parte(poligono([em(-17, -14), em(-12.6, -14), em(-12.6, -10.4), em(-17, -10.4)]), 'KKK'); // o furo quadrado da mesa
  t.parte(elipse(...em(5, 1.4), 7.4, 6.6), 'yz9', { tinta: '0' }); t.parte(elipse(...em(5.4, 1.6), 5.8, 5.2), 'KKK');
  if (olho) { t.parte(elipse(...em(5.8, 1.8), 4.6, 4.2), 'aad', { cortes: [0.2, -0.5] }); t.parte(elipse(...em(6.2, 1.8), 2.6, 2.4), 'AAA'); t.parte(elipse(...em(5.6, 1), 1.2, 1.2), 'www'); } else t.parte(elipse(...em(5.8, 1.8), 4.2, 3.8), 'ЭЦЦ');
  if (olho < 2) t.parte(poligono([em(-4.4, -5.4), em(15.4, -5.4), em(14.6, 1.8), em(11, 0.4), em(-3.4, -4.6)]), 'ψψψ', { tinta: '0' }); // pálpebra: olhar pesado; no 2, arregalado
  rebite(t, em(-8.4, -2), 'Y'); rebite(t, em(-8.4, 5.4), 'Y');
}
const pescoco = (t, a) => { for (let i = 0; i < 2; i++) tubo(t, mais(a, -11, 10 - i * 3), mais(a, 3, 10 - i * 3), 2.4, 2.4, FERRO, [0.1, 0.4]); };

/** Martelo: a mesma peça pendurada no ombro ou de pé no chão. o: ombro; j: cotovelo; p: punho; a cabeça do martelo segue o antebraço, com "torce" a mais. */
function bracoMartelo(t, o, j, p, torce = 0) {
  tubo(t, o, j, 7.4, 6.4, FERRO); // braço: pistão de ferro
  { const n = [-(j[1] - o[1]), j[0] - o[0]]; const l = hypot(...n) || 1; for (const k of [0.5, 0.72]) { const q = entre(o, j, k); t.parte(capsula([q[0] + n[0] / l * 6, q[1] + n[1] / l * 6], [q[0] - n[0] / l * 6, q[1] - n[1] / l * 6], 0.7), 'ψψψ'); } }
  const d = [(p[0] - j[0]), (p[1] - j[1])]; const l = hypot(...d); const a = atan2(d[1], d[0]); const em = eixo(j, a);
  t.parte(fita([em(1, 0), em(l - 2, 0)], (k) => (k < 0.16 ? 8.4 : misto(10.6, 7.6, k)), (k, z) => (k < 0.16 || abs(k - 0.8) < 0.07 ? reflexo(z, OURO) : reflexo(z, LATAO, k > 0.24 && k < 0.6))), '', TINTA);
  for (const s of [-4.4, 1.6]) rebite(t, em(l * 0.3, s), 'Y');
  junta(t, j, 6.4);
  // Cabeça do martelo: bloco de ferro com cinta de latão e as duas faces gastas. A luz vem sempre do alto do mundo.
  const g = a - PI / 2 + torce; const h = eixo(p, g); const m = h(0, 9.5); const alto = 9.5 + abs(sin(g)) * 8;
  const tom = (x, y) => { const k = (y - m[1]) / alto; return k < -0.7 ? 1 : k < 0 ? 2 : k < 0.62 ? 3 : 4; };
  chapa(t, [h(-15, 0), h(15, 0), h(16, 3), h(16, 16), h(14, 19), h(-14, 19), h(-16, 16), h(-16, 3)], FERRO, tom);
  for (const s of [-1, 1]) { const sol = (h(s * 17, 9)[0] - m[0]) * 0.5 + (h(s * 17, 9)[1] - m[1]) * 0.9 < 0; chapa(t, [h(s * 13, -2), h(s * 18, -2), h(s * 20.6, 1), h(s * 20.6, 18), h(s * 18, 21), h(s * 13, 21)], FERRO, (x, y) => max(sol ? 0 : 1, tom(x, y) - (sol ? 1 : 0))); }
  chapa(t, [h(-6, -3), h(6, -3), h(6.6, 20.4), h(-6.6, 20.4)], OURO, tom);
  t.parte(poligono([h(0, 4), h(3.6, 9), h(0, 14), h(-3.6, 9)]), '999', { tinta: '0' }); t.parte(poligono([h(0, 6), h(2, 9), h(0, 12), h(-2, 9)]), 'zzz');
}
/** Ombreira redonda de latão: cobre a junta do ombro. giro só na peça solta. */
function ombreira(t, o, giro = 0) {
  const [S, C] = [sin(giro), cos(giro)];
  t.parte(Object.assign((x, y) => { const px = x - o[0]; const py = y - o[1]; const U = (px * C + py * S) / 14.6; const V = (py * C - px * S) / 13.6; if (V > 0.42 || U * U + V * V > 1) return null; const b = hypot(px / 14.6 + 0.34, py / 13.6 + 0.5); return V > 0.2 ? (U < -0.5 ? 'y' : U < 0.3 ? 'z' : '9') : V > 0.13 ? '0' : b < 0.16 ? 'Y' : b < 0.44 ? '8' : b < 0.84 ? '7' : b < 1.14 ? '9' : '0'; }, { caixa: [o[0] - 16, o[1] - 16, o[0] + 16, o[1] + 16] }), '', TINTA);
  const em = eixo(o, giro); for (const d of [-9, -3, 3, 9]) t.ponto(...em(d, 4), d < 0 ? 'Y' : '8');
}
/** A ombreira no corpo. brasa: os rebites acendem; tiro: três canos cospem para o alto. */
function ombroArmado(t, o, brasa, tiro) {
  if (brasa) for (const [d, a] of [[-8, -0.42], [0, 0], [8, 0.42]]) { const p = mais(o, d + sin(a) * 9, -11 - cos(a) * 7); tubo(t, mais(o, d, -6), p, 3, 3, FERRO); t.parte(elipse(...p, 2.6, 1.8, a), 'աբգ', TINTA); }
  ombreira(t, o); if (brasa) for (const d of [-9, -3, 3, 9]) t.parte(elipse(o[0] + d, o[1] + 4, 1.6, 1.6), brasa > 1 ? 'աաբ' : 'բբգ');
  return tiro ? () => { const d = [-8, 0, 8][tiro - 1]; const p = mais(o, d * 1.6, -23); faisca(t, p, 4); fagulhas(t, mais(p, 0, 2), -2.3, -0.8, 5, 9, tiro); } : null;
}
/** Engrenagem do ombro de longe: oito dentes, quatro furos e o eixo aceso. */
function roda(t, c, r, giro, perto) {
  const cor = perto ? FERRO : FERRO_LONGE;
  dentada(t, c, r, 8, giro, (u, v, d, a) => (d > 0.7 ? (u + v < -0.5 ? cor[1] : u + v < 0.6 ? cor[2] : cor[3]) : d > 0.6 ? (perto ? (u + v < 0.3 ? 'y' : 'z') : cor[4]) : d > 0.36 && cos(a * 4) > 0.62 ? 'K' : u + v < 0 ? cor[2] : cor[3]));
  if (perto) junta(t, c, r * 0.36);
}

/** Morsa: braço de armação nua (nunca puseram a chapa) que acaba num torno em C com fuso. abre: 0 fechada, 1 aberta. */
function bracoMorsa(t, o, j, p, g = 0, abre = 1, perto = false) {
  tubo(t, o, j, 6, 5, LATAO); junta(t, o, 6, !perto);
  const n = (a, b, k) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * k, (b[0] - a[0]) / l * k]; };
  for (const s of [-1, 1]) { const w = n(j, p, 4.4 * s); tubo(t, [j[0] + w[0], j[1] + w[1]], [p[0] + w[0], p[1] + w[1]], 2.6, 2.6, FERRO); } // duas hastes
  junta(t, j, 6.6, !perto);
  const h = eixo(p, g); const [S, C] = [sin(g), cos(g)]; const v = (x, y) => -(x - p[0]) * S + (y - p[1]) * C; const u = (x, y) => (x - p[0]) * C + (y - p[1]) * S;
  const quina = (x, y) => (v(x, y) < -13 ? 1 : v(x, y) > 14 ? 3 : u(x, y) < 2 ? 1 : u(x, y) < 5 ? 2 : 3);
  chapa(t, [h(-3, -13), h(2, -19), h(21, -19), h(23, -16), h(23, -11), h(9, -11), h(8, 11), h(25, 11), h(26, 15), h(24, 19), h(2, 19), h(-3, 13)], LATAO, quina);
  chapa(t, [h(8, 6), h(27, 5), h(27, 11.4), h(8, 11.4)], FERRO, (x, y) => (v(x, y) < 8 ? 1 : 3)); // mordente de baixo
  const y = -9 + (1 - abre) * 10; const sobe = (1 - abre) * 6;
  tubo(t, h(17, -28 + sobe), h(17, y), 2.6, 2.6, OURO); for (let k = -25 + sobe; k < y - 1; k += 3) t.parte(capsula(h(15, k), h(19, k + 1), 0.5), '999'); // fuso
  tubo(t, h(10, -28 + sobe), h(24, -28 + sobe), 2, 2, FERRO); // manivela
  chapa(t, [h(8, y - 2), h(27, y - 2), h(27, y + 4), h(24, y + 5), h(11, y + 5), h(8, y + 4)], FERRO, (px, py) => (v(px, py) < y ? 1 : 2));
  for (const k of [11, 15, 19, 23]) { t.parte(capsula(h(k, y + 5), h(k + 2, y + 5), 0.8), 'δδδ'); t.parte(capsula(h(k, 4.8), h(k + 2, 4.8), 0.8), 'φφφ'); }
}

/** Perna de perto: coxa de latão, pistão e um pé de sino. */
function pernaSino(t, q, p) {
  const j = [misto(q[0], p[0], 0.5) - 2, misto(q[1], p[1], 0.46)];
  tubo(t, j, mais(p, -1, -9), 5, 5, FERRO); tubo(t, q, j, 11, 9, LATAO);
  chapa(t, [mais(p, -10, -19), mais(p, 8, -19), mais(p, 11, -11), mais(p, 18, -7), mais(p, 18, -2), mais(p, -17, -2), mais(p, -17, -6), mais(p, -13, -11)], LATAO, (x) => { const u = x - p[0]; return u < -12 ? 2 : u < -4 ? 1 : u < 5 ? 2 : 3; });
  chapa(t, [mais(p, -11.4, -20.4), mais(p, 9.4, -20.4), mais(p, 10, -16), mais(p, -12, -16)], OURO, (x) => (x < p[0] - 3 ? 1 : x < p[0] + 4 ? 2 : 3));
  chapa(t, [mais(p, -18, -5), mais(p, 17, -5), mais(p, 21, -2.4), mais(p, 21, 0), mais(p, -19, 0)], FERRO, (x) => (x < p[0] - 3 ? 1 : x < p[0] + 9 ? 2 : 3));
  junta(t, j, 7.6);
}
/** Perna de longe: armação com mola e um pé de três dedos. */
function pernaMola(t, q, p) {
  const j = [misto(q[0], p[0], 0.5) + 3, misto(q[1], p[1], 0.46)];
  tubo(t, q, j, 8.6, 7.4, FERRO_LONGE); tubo(t, j, mais(p, 0, -8), 3, 3, FERRO_LONGE);
  for (let i = 0; i < 4; i++) { const y = misto(j[1] + 5, p[1] - 8, i / 3); const x = p[0] + (j[0] - p[0]) * (1 - i / 3); t.parte(capsula([x - 7, y + 1.2], [x + 7.4, y - 1], 1.7), '899', TINTA); }
  chapa(t, [mais(p, -9, -10), mais(p, 8, -10), mais(p, 14, -5), mais(p, 15, 0), mais(p, -11, 0), mais(p, -11, -4)], LATAO_LONGE, (x) => (x < p[0] - 2 ? 1 : 2));
  for (const d of [-11, -2.6, 6]) chapa(t, [mais(p, d, -4.4), mais(p, d + 6, -5), mais(p, d + 9, 0), mais(p, d, 0)], FERRO_LONGE, () => 1);
  junta(t, j, 6.6, true);
}

const vao = (x) => sqrt(max(0, 11.4 * 11.4 - x * x));
const ACESO = ['w', 'A', 'd', 'A', 'a', 'd']; const FERVENDO = ['w', 'w', 'a', 'w', 'A', 'a']; const APAGADO = ['Щ', 'Э', 'Ц', 'Э', 'Ц', 'Ы'];
/** Coração: engrenagem ciano de sete dentes no fundo do peito, atrás da grade. grade: 2 fechada, 1 arrebentada, 0 sem ela. */
function coracao(t, c, { grade = 2, giro = 0.3, cor = ACESO } = {}) {
  t.parte(elipse(...c, 15, 15), 'yz9', TINTA); t.parte(elipse(...c, 12.4, 12.4), 'ψδδ', { tinta: '0' }); t.parte(elipse(...c, 11, 11), 'XXX');
  t.parte(Object.assign((x, y) => { const d = hypot(x - c[0], y - c[1]); return d < 11 && d > 9.2 ? cor[2] : null; }, { caixa: [c[0] - 12, c[1] - 12, c[0] + 12, c[1] + 12] }), '');
  dentada(t, c, 10, 7, giro, (u, v, d) => (d < 0.26 ? cor[0] : d < 0.46 ? cor[1] : d < 0.62 ? cor[2] : u + v < -0.5 ? cor[3] : u + v < 0.6 ? cor[4] : cor[5]));
  const barra = (x, a, b) => { for (let y = a; y <= b; y++) { t.ponto(c[0] + x, c[1] + y, 'φ'); t.ponto(c[0] + x + 1, c[1] + y, 'ψ'); t.ponto(c[0] + x + 2, c[1] + y, 'K'); } };
  if (grade === 2) for (const x of [-7, -1, 5]) barra(x, -vao(x + 0.6), vao(x + 0.6)); else if (grade) { barra(-7, -8, -4); barra(5, 5, 9); barra(-1, -11, -8); }
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU - PI / 2; rebite(t, [c[0] + cos(a) * 13.6, c[1] + sin(a) * 13.6], sin(a) + cos(a) < 0.4 ? 'Y' : '8', '9'); }
}

/** Tronco: o fole da cintura, a bacia e a caldeira. o: onde o quadril fica; tomba: inclina; vira: quanto a cintura rodou; incha: cresce de lado. */
function tronco(t, [ox, oy], { tomba = 0, vira = 0, incha = 1, calor = 0 }) {
  const no = (x, y) => [ox + x - y * tomba, oy + y];
  chapa(t, [no(-17, -46), no(17, -46), no(19, -41), no(9, -34), no(-8, -34), no(-19, -40)], LATAO, (x) => (x < ox - 9 ? 1 : x < ox + 5 ? 2 : 3));
  chapa(t, [no(-5, -44), no(9, -44), no(9, -38), no(-5, -38)], OURO, (x, y) => (x + y < ox + oy - 38 ? 1 : 2)); // a placa do autor, em branco
  for (let i = 0; i < 4; i++) tubo(t, no(-11 + i * 0.6, -54 + i * 3), no(12 - i * 0.6, -54 + i * 3), 2.6, 2.6, FERRO, [0.1, 0.4]);
  const topo = -91; const fundo = -53; const meia = (y) => { const k = (y - topo) / (fundo - topo); return incha * (k < 0.12 ? misto(21, 29, k / 0.12) : k < 0.42 ? 29 + sin((k - 0.12) / 0.3 * PI) * 1.4 : misto(29, 17, ((k - 0.42) / 0.58) ** 1.1)); };
  t.parte(Object.assign((x, y) => {
    const py = y - oy; const px = x - ox + py * tomba; if (py < topo || py > fundo) return null; const u = px / meia(py); if (abs(u) > 1) return null;
    if (py > -57 || (py > -90 && py < -86)) return u < -0.8 ? 'z' : u < -0.35 ? 'y' : u < -0.2 ? 'Y' : u < 0.35 ? 'z' : '9'; // cintas
    if (abs(py + 85.4) < 0.6 || abs(py + 57.4) < 0.6) return '0';
    if (py < -90) return u < 0 ? '8' : '7';
    return u < -0.86 ? '7' : u < -0.6 ? '8' : u < -0.5 ? 'Y' : u < -0.4 ? '8' : u < 0.12 ? '7' : u < 0.7 ? '9' : u < 0.93 ? '0' : '9';
  }, { caixa: [ox - 46, oy + topo, ox + 60, oy + fundo] }), '', TINTA);
  const naPele = (a) => (cos(a) > 0.15 ? sin(a) : null); // o que está na chapa roda com ela
  const s = naPele(-0.62 + vira); if (s !== null) { t.parte(capsula(no(s * 29, -84), no(s * 23, -58), 0.6), '999'); for (const y of [-82, -76, -70, -64]) rebite(t, no(s * 29 - 3.4 - (y + 82) * s * 0.2, y), 'Y', '9'); } // emenda
  const costas = cos(vira + 0.17 + PI); // nas costas, a tampa com o número da série
  if (costas > 0.2) { const x = sin(vira + 0.17 + PI) * 25; const l = 10 * costas; chapa(t, [no(x - l, -81), no(x + l, -81), no(x + l, -62), no(x - l, -62)], OURO, () => 2); t.parte(capsula(no(x - l * 0.5, -77), no(x + l * 0.45, -77), 1.1), '000'); t.parte(capsula(no(x + l * 0.45, -77), no(x - l * 0.1, -66), 1.1), '000'); }
  // As válvulas: duas bocas de cada lado, que acendem antes do vapor
  if (calor) for (const v of [-1, 1]) for (const y of [-80, -66]) { const q = no(v * (y < -70 ? 24 : 20) * incha, y); t.parte(elipse(...q, 4, 3.2), 'ψψδ', TINTA); t.parte(elipse(...q, 2.8, 2.2), calor > 0.6 ? 'աբգ' : 'գդդ'); }
}

// ---------------------------------------------------------------- O que fica no lugar delas

/** Fios de um braço arrancado. dir: para que lado caem; puxa: de 0 (pendem) a 1 (o giro os estica). */
function fiosDoBraco(t, o, dir, v, puxa = 0, longe = false) {
  const sopra = v ? 2 : -1; const q = (x, y, l) => [o[0] + dir * misto(x + sopra, l, puxa), o[1] + misto(y, 3 + (y % 5), puxa)];
  cabo(t, curva(mais(o, dir * 4, 2), q(14, 4, 14), q(13, 16, 26)), 1.4, COBRE); cabo(t, curva(mais(o, dir * 2, 5), q(8, 14, 12), q(4, 23, 21)), 1.4, ACO); cabo(t, curva(mais(o, -dir, 5), q(-3, 12, 9), q(-4 - sopra, 16, 17)), 1.2, longe ? ACO : COBRE);
  return () => { const p = q(13, 16, 26); fagulhas(t, mais(p, 0, 1), dir > 0 ? -0.6 : PI - 1.4, dir > 0 ? 1.4 : PI + 0.6, 5, 11, v * 2 + 1); faisca(t, v ? p : q(4, 23, 21), v ? 3 : 2, v ? 'YFf' : 'Aad'); };
}
/** Colarinho vazio: o soquete aceso e três cabos em pé. */
function fiosDoPescoco(t, a, v) {
  chapa(t, [mais(a, -14, 7), mais(a, 6, 7), mais(a, 8, 11), mais(a, -16, 11)], FERRO, (x) => (x < a[0] - 5 ? 1 : 2));
  t.parte(elipse(a[0] - 4, a[1] + 7, 8, 2.4), 'KKK', { tinta: 'ψ' }); t.parte(elipse(a[0] - 4, a[1] + 7.4, 5, 1.4), 'aad'); const s = v ? 3 : 0;
  cabo(t, curva(mais(a, -8, 7), mais(a, -11 - s, -5), mais(a, -19, 1 + s)), 1.3, COBRE); cabo(t, curva(mais(a, -2, 7), mais(a, -1 + s, -8), mais(a, 6 + s, -4)), 1.3, ACO); cabo(t, curva(mais(a, 1, 7), mais(a, 9, 0 - s), mais(a, 15, 7 - s)), 1.3, COBRE);
  return () => { fagulhas(t, mais(a, -4, 4), -2.7, -0.4, 8, 18, v * 2 + 1); faisca(t, v ? mais(a, 6 + s, -5) : mais(a, -20, 0), 3, v ? 'Aad' : 'YFf'); };
}
/** Ombro sem a ombreira: a coroa de parafusos quebrada em volta da junta. */
function fiosDoOmbro(t, o, v) {
  junta(t, o, 8.4); for (const a of [-2.7, -1.9, -1.1]) t.parte(capsula(mais(o, cos(a) * 7.5, sin(a) * 7.5), mais(o, cos(a) * 11, sin(a) * 11), 1.5), '799', TINTA);
  cabo(t, curva(mais(o, -3, -6), mais(o, -12, -15 - v * 2), mais(o, -16, -5 + v * 3)), 1.3, COBRE); cabo(t, curva(mais(o, 2, -7), mais(o, 1, -17), mais(o, 9 - v * 2, -14)), 1.2, ACO);
  return () => { faisca(t, v ? mais(o, 9, -16) : mais(o, -17, -5), 2, v ? 'Aad' : 'YFf'); fagulhas(t, mais(o, -2, -8), -2.6, -0.8, 4, 13, v + 3); };
}
/** Eixo sem a engrenagem: o cubo com três tocos de raio. */
function fiosDaRoda(t, o, v) {
  for (const a of [-2.2, -0.9, 0.3]) t.parte(capsula(o, mais(o, cos(a) * 11, sin(a) * 11), 2), 'χψδ', TINTA); esfera(t, o, 7, FERRO_LONGE);
  cabo(t, curva(mais(o, 2, -6), mais(o, 8, -17), mais(o, 15, -10 + v * 3)), 1.2, COBRE); return () => { faisca(t, mais(o, 15, -11 + v * 3), 2 + v); fagulhas(t, mais(o, 5, -8), -1.6, 0, 3, 12, v); };
}
/** Sem as pernas, ele anda nos cabos que ficaram: cinco, cada um com o seu passo. */
function fiosDasPernas(t, [x, y], f, parado) {
  const pes = [];
  for (const [i, b, cor, r] of [[0, -22, ACO, 2], [1, 24, ACO, 2], [2, -9, COBRE, 2.3], [3, 12, COBRE, 2.3], [4, 1, ACO, 2.5]]) {
    const g = f + i * 2.5; const p = [x + b + (parado ? 0 : sin(g) * 7), y - (parado ? 0 : max(0, cos(g)) * 6) - (i < 2 ? 3 : 1)]; const q = [x + b * 0.5, y - 36]; const k = [x + b * 1.5 + sign(b) * 5, y - 24 + sin(g) * 2];
    cabo(t, curva(q, k, mais(p, 0, -4)), r, cor); chapa(t, [mais(p, -3.4, -6), mais(p, 3.4, -6), mais(p, 4.4, 0), mais(p, -4.4, 0)], OURO, (u) => (u < p[0] ? 1 : 3)); pes.push(p);
  }
  return () => { const p = pes[floor(((f / TAU) * 5 + 50) % 5)]; faisca(t, mais(p, 6, -5), 2); fagulhas(t, mais(p, 0, -2), -2.4, -0.7, 4, 10, f); faisca(t, [x - 12, y - 31], 2, 'Aad'); };
}
/** O peito vazio, depois que o coração foge. */
function peitoVazio(t, c, v) {
  t.parte(elipse(...c, 15, 15), 'yz9', TINTA); t.parte(elipse(...c, 12.4, 12.4), 'ψδδ', { tinta: '0' }); t.parte(elipse(...c, 11, 11), 'XXX');
  cabo(t, curva(mais(c, -6, -5), mais(c, 2, 2), mais(c, -2, 14 + v)), 1.4, COBRE); cabo(t, curva(mais(c, 5, -6), mais(c, 9, 6), mais(c, 14, 9 - v)), 1.4, ACO); return () => { faisca(t, mais(c, v ? 14 : -2, v ? 8 : 15), 3); fagulhas(t, c, -0.4, 2.4, 5, 15, v); };
}

// ---------------------------------------------------------------- Montagem

/** Os desenhos das camadas: nome → { l, a, faz }. Só o plano nasce aqui; quem pinta é quadrosDoColosso. */
const MOLDES = new Map(); const NOMES = new Map(); const quantos = {};
/** Quadro do corpo → { camadas, pontos }. As camadas vêm de trás para a frente: { peca, falta, desde, ate, quadro, x, y }. x, y: canto da camada na tela do corpo. */
export const ENCAIXES = {};

/** Uma camada presa em "pts" (contados do meio dos pés). Se já houver uma igual, só muda de lugar. */
function camada(lista, tipo, pts, extra, margem, faz, onde = {}) {
  const P = pts.map(([x, y]) => [round(x), round(y)]); const x0 = min(...P.map((p) => p[0])) - margem; const y0 = min(...P.map((p) => p[1])) - margem; const Q = P.map(([x, y]) => [x - x0, y - y0]);
  const chave = `${tipo}|${Q.join(' ')}|${extra}`; let quadro = NOMES.get(chave);
  if (!quadro) {
    quantos[tipo] = (quantos[tipo] ?? -1) + 1; quadro = `colosso_p_${tipo}_${quantos[tipo]}`; NOMES.set(chave, quadro);
    MOLDES.set(quadro, { l: max(...Q.map((p) => p[0])) + margem, a: max(...Q.map((p) => p[1])) + margem, faz: (t) => faz(t, ...Q) });
  }
  lista.push({ peca: null, falta: false, desde: 0, ate: 7, ...onde, quadro, x: MEIO + x0, y: CHAO + y0 });
}

const PADRAO = { corpo: [0, 0], tomba: 0, vira: 0, incha: 1, calor: 0, pes: [[-11, 0], [18, -2]], cab: [0, 0, 0.05], m: [[-46, -57], [-47, -24]], p: [[46, -64], [57, -46]], torce: 0, gp: -0.06, abre: 1, roda: 0.2, puxa: 0, f: 0, parado: true, coracao: 0.3, brilho: ACESO, v: 0, vapor: null, olho: 1, olha: 1, brasa: 0, tiro: 0 };
/** Onde cada coisa fica nesta pose. */
function esqueleto(p) {
  const [dx, dy] = p.corpo; const no = (x, y) => [x + dx - y * p.tomba, y + dy]; const [S, C] = [sin(p.vira), cos(p.vira)];
  return { no, oM: no(-27 * C, -79 + 5 * S), oP: no(33 * C, -83 - 5 * S), cab: mais(no(5, -101), p.cab[0], p.cab[1]), cor: no(p.vira ? 29 * sin(0.17 + p.vira) : 5, -71), frente: cos(0.17 + p.vira) };
}

function montagem(nome, q) {
  const p = { ...PADRAO, ...q }; p.coracao = (round((p.coracao / TAU) * 28) % 4) * (TAU / 28); // quatro posições bastam: a roda tem sete dentes
  p.roda = (round((p.roda / PI) * 16) % 8) * (PI / 16);
  const { no, oM, oP, cab, cor, frente } = esqueleto(p); const l = []; const v = p.v % 2;
  const [jm, pm] = p.m; const [jp, pp] = p.p; const C = cos(p.vira); const dirM = p.vira ? sign(-C) : -1; const troca = sin(p.vira) < -0.1; // no giro, o braço de trás passa para a frente
  const deLonge = () => {
    const E = { peca: 'engrenagem' }; const M = { peca: 'morsa' };
    camada(l, 'engrenagem', [oP], p.roda, 18, (t, o) => roda(t, o, 15, p.roda), E); camada(l, 'semEngrenagem', [oP], v, 32, (t, o) => fiosDaRoda(t, o, v), { ...E, falta: true });
    camada(l, 'morsa', [oP, jp, pp], [p.gp, p.abre], 42, (t, o, j, m) => bracoMorsa(t, o, j, m, p.gp, p.abre), M); camada(l, 'semMorsa', [oP], [v, p.puxa, -dirM], 44, (t, o) => { const f = fiosDoBraco(t, o, -dirM, v, p.puxa, true); junta(t, o, 6, true); return f; }, { ...M, falta: true });
  };
  const dePerto = () => {
    const M = { peca: 'martelo' }; const O = { peca: 'ombro' }; const oO = mais(oM, -5 * C, -3);
    camada(l, 'martelo', [oM, jm, pm], p.torce, 32, (t, o, j, m) => bracoMartelo(t, o, j, m, p.torce), M); camada(l, 'semMartelo', [oM], [v, p.puxa, dirM], 44, (t, o) => { junta(t, o, 9); return fiosDoBraco(t, o, dirM, v, p.puxa); }, { ...M, falta: true });
    camada(l, 'ombro', [oO], [p.brasa, p.tiro], 30, (t, o) => ombroArmado(t, o, p.brasa, p.tiro), O); camada(l, 'semOmbro', [oM], v, 32, (t, o) => fiosDoOmbro(t, o, v), { ...O, falta: true });
  };
  camada(l, 'sombra', [[p.corpo[0] - 2, 0]], '', 64, (t, c) => { sombrearChao(t.m, [...c, 56, 5]); });
  if (p.vapor) camada(l, 'vapor', [no(0, -72)], p.vapor, 114, (t, c) => { jatos(t, c, p.vapor); });
  if (troca) dePerto(); else deLonge();
  const quadril = [p.corpo[0], p.corpo[1]]; const L = { peca: 'pernas' };
  camada(l, 'pernas', [mais(no(11, -42), 0, 0), p.pes[1], no(-9, -42), p.pes[0]], '', 26, (t, a, b, c, d) => { pernaMola(t, a, b); pernaSino(t, c, d); }, L);
  camada(l, 'semPernas', [[quadril[0], 0]], [p.f, p.parado, p.parado && v], 48, (t, c) => fiosDasPernas(t, c, p.f + (p.parado ? v * 2 : 0), p.parado), { ...L, falta: true });
  camada(l, 'tronco', [quadril], [p.tomba, p.vira, p.incha, p.calor], 100, (t, o) => tronco(t, o, p));
  if (frente > 0.2) {
    const K = { peca: 'coracao' }; const e = p.vira && frente < 0.95 ? round(frente * 50) / 50 : 1; const no1 = (grade) => (t, c) => { if (e === 1) { coracao(t, c, { grade, giro: p.coracao, cor: p.brilho }); return; } const s = new Tela(40, 40); coracao(s, [20, 20], { grade, giro: p.coracao, cor: p.brilho }); achatar(t, s.m, c, e); };
    camada(l, 'coracao', [cor], [p.coracao, e, 2, p.brilho], 20, no1(2), { ...K, ate: 2 }); camada(l, 'coracao', [cor], [p.coracao, e, 1, p.brilho], 20, no1(1), { ...K, desde: 3 }); // sem três peças, a grade já arrebentou
    camada(l, 'semCoracao', [cor], [v, e], 32, (t, c) => { if (e === 1) return peitoVazio(t, c, v); const s = new Tela(64, 64); peitoVazio(s, [32, 32], v); achatar(t, s.m, c, e, 32, 32); return null; }, { ...K, falta: true });
  }
  { const K = { peca: 'cabeca' }; const e = p.vira ? sign(C || 1) * max(0.5, round(abs(C) * 50) / 50) : p.olha; // no giro a cabeça roda junto
    camada(l, 'cabeca', [cab], [p.cab[2], e, p.olho], 38, (t, c) => { if (e === 1) { pescoco(t, c); cabeca(t, c, p.cab[2], p.olho); return; } const s = new Tela(80, 60); pescoco(s, [36, 32]); cabeca(s, [36, 32], p.cab[2], p.olho); achatar(t, s.m, c, e, 36, 32); }, K);
    camada(l, 'semCabeca', [no(5, -101)], v, 32, (t, c) => fiosDoPescoco(t, c, v), { ...K, falta: true }); }
  if (troca) deLonge(); else dePerto();
  const g = atan2(pm[1] - jm[1], pm[0] - jm[0]); const meio = ([x, y]) => [round(x), round(CHAO + y - ALTURA / 2)];
  ENCAIXES[nome] = { camadas: l, pontos: { cabeca: meio(cab), ombro: meio(mais(oM, -5 * C, -8)), martelo: meio([pm[0] + cos(g) * 9, pm[1] + sin(g) * 9]), morsa: meio(eixo(pp, p.gp)(13, 0)), engrenagem: meio(mais(oP, 6 * C, -6)), pernas: meio([(p.pes[0][0] - 13) / 2, (p.pes[0][1] - 40 + p.corpo[1]) / 2]), coracao: meio(cor) } };
}
/** Estampa um desenho mais estreito, ou espelhado: é como uma peça roda em volta da cintura. */
function achatar(t, m, [x, y], e, mx = 20, my = 20) {
  t.parte((px, py) => { const c = m[floor(py - y + my)]?.[floor((px - x) / e + mx)]; return c && c !== '.' ? c : null; }, '', TINTA);
}
/** Os dois jatos de vapor, das válvulas para fora. */
function jatos(t, [x, y], k) {
  // Cada jato é um cone de bolas que crescem; na ponta elas se separam e encolhem
  const bolas = []; for (const s of [-1, 1]) for (const [sobe, de] of [[-0.24, -8], [0.1, 6]]) for (let i = 0; i < 13; i++) { const g = (i + k / 3) / 13; const d = 26 + g * 74; const r = g < 0.62 ? 2.6 + g * 11 : 9.4 * (1 - (g - 0.62) * 2); bolas.push([x + s * d, y + de + d * sobe + sin(i * 2.1 + de) * g * 7, r]); }
  nuvem(t, bolas);
}

// ---------------------------------------------------------------- Poses do corpo (medidas a partir do meio dos pés)

function passo(i) {
  const f = (i / 8) * TAU; const s = sin(f); const pisa = round(abs(s) * 2.4); const lado = cos(f); const sobe = max(0, cos(f)) * 7; const desce = max(0, -cos(f)) * 7;
  return { corpo: [round(lado * 2), pisa], tomba: lado > 0.5 ? 0.02 : lado < -0.5 ? -0.02 : 0, f, parado: false, v: i >> 1, pes: [[-11 + s * 8, -round(sobe)], [18 - s * 8, -2 - round(desce)]], cab: [round(lado), round(pisa * 0.6), 0.05],
    m: [[-46 - s * 3 + lado * 2, -57 + pisa], [-47 - s * 7 + lado * 2, -24 + pisa - max(0, -s) * 4]], p: [[46 + s * 2 + lado * 2, -64 + pisa], [57 + s * 5 + lado * 2, -46 + pisa]], gp: -0.06 + s * 0.06, roda: 0.2 + i * (PI / 16), coracao: 0.3 + (i % 4) * (TAU / 28) };
}
function giro(i) {
  const a = (i / 8) * TAU; const [S, C] = [sin(a), cos(a)]; const em = (r, y, k) => [-C * r * k, y + S * 9 * k]; const vai = i % 2;
  return { corpo: [0, 5 + vai], vira: a, pes: [[-20, 0], [26, -2]], v: i, puxa: 1, roda: i * (PI / 8), coracao: 0.3 + i * 0.1, cab: [0, 0, 0],
    m: [em(52, -70, 1), em(82, -62, 1)], p: [em(52, -76, -1), em(74, -68, -1)], gp: C > 0 ? 0 : PI, abre: 1 };
}
const ALTO = { corpo: [2, 1], tomba: 0.05, cab: [0, 0, 0.1], olha: -1, pes: [[-17, 0], [20, -2]], p: [[50, -60], [62, -42]] };
const RECUA = { corpo: [-4, 1], tomba: -0.08, cab: [0, 0, -0.14], pes: [[-15, 0], [22, -2]], m: [[-50, -58], [-56, -26]] };
const BATE = { corpo: [-8, 8], tomba: -0.22, cab: [-2, 4, 0.2], olha: -1, pes: [[-28, 0], [20, -2]], p: [[34, -92], [54, -92]], gp: -0.4, olho: 2 };
const ATIRA = { corpo: [2, 5], tomba: 0.07, cab: [0, 2, 0.12], pes: [[-18, 0], [22, -2]], m: [[-44, -52], [-50, -21]], p: [[48, -58], [60, -40]] };
const BOTE = { corpo: [6, 5], tomba: 0.2, cab: [2, 2, 0.16], pes: [[-20, 0], [26, -2]], m: [[-42, -58], [-58, -32]] };
const TORCE = (d) => ({ corpo: [d, 6], tomba: -0.03, vira: -0.42, pes: [[-20, 0], [26, -2]], cab: [0, 1, 0.05], m: [[-60 + d, -66], [-84 + d, -46]], p: [[62 + d, -74], [84 + d, -58]], abre: 0.6 });
const POSES = {
  martelada_aviso_0: { ...ALTO, m: [[-56, -96], [-52, -127]] }, martelada_aviso_1: { ...ALTO, tomba: 0.07, m: [[-54, -99], [-47, -130]], v: 1, roda: 0.6 }, martelada_aviso_2: { ...ALTO, tomba: 0.07, m: [[-56, -98], [-49, -129]], v: 2, roda: 1 },
  martelada_0: { ...BATE, m: [[-58, -43], [-78, -21]], torce: 0.74 }, martelada_1: { ...BATE, corpo: [-8, 7], m: [[-58, -45], [-78, -23]], torce: 0.6, v: 1 }, martelada_2: { corpo: [-4, 3], tomba: -0.08, cab: [-1, 1, 0.1], olha: -1, pes: [[-20, 0], [20, -2]], m: [[-56, -52], [-68, -24]] },
  rebites_aviso_0: { ...ATIRA, brasa: 1 }, rebites_aviso_1: { ...ATIRA, corpo: [3, 5], brasa: 2, v: 1, roda: 0.6 }, rebites_aviso_2: { ...ATIRA, corpo: [1, 5], brasa: 1, v: 2, roda: 1, coracao: 0.6 },
  morsa_aviso_0: { ...RECUA, p: [[58, -98], [62, -112]], gp: -0.3, abre: 1.1, roda: 0.4 }, morsa_aviso_1: { ...RECUA, p: [[58, -99], [61, -114]], gp: -0.36, abre: 0.35, roda: 0.7, v: 1 }, morsa_aviso_2: { ...RECUA, p: [[58, -98], [63, -113]], gp: -0.32, abre: 1.1, roda: 1, v: 2 },
  morsa_0: { ...BOTE, p: [[76, -62], [96, -42]], gp: 0.1, abre: 1.15, roda: 1.2 }, morsa_1: { ...BOTE, p: [[77, -62], [98, -41]], gp: 0.12, abre: 0, roda: 1.5, v: 1 }, morsa_2: { corpo: [-2, 3], tomba: -0.04, pes: [[-18, 0], [22, -2]], p: [[62, -72], [70, -50]], gp: 0, abre: 0.1, roda: 0.6 },
  giro2_aviso_0: TORCE(0), giro2_aviso_1: { ...TORCE(-1), v: 1, roda: 0.6 }, giro2_aviso_2: { ...TORCE(1), v: 2, roda: 1 },
  abala_0: { corpo: [-6, 4], tomba: -0.14, cab: [-3, 1, -0.3], pes: [[-20, 0], [24, -2]], m: [[-62, -70], [-80, -48]], p: [[56, -88], [76, -84]], gp: -0.4, abre: 1.1, v: 1, olho: 2 }, abala_1: { corpo: [-2, 6], tomba: 0.04, cab: [1, 3, 0.18], pes: [[-18, 0], [22, -2]], m: [[-52, -54], [-58, -22]], p: [[48, -60], [62, -40]], v: 2 },
  morte_0: { corpo: [-3, 2], tomba: -0.08, cab: [-2, -1, -0.22], pes: [[-19, 0], [24, -2]], m: [[-64, -80], [-82, -106]], p: [[60, -98], [78, -108]], gp: -0.5, abre: 1.1, olho: 2, brilho: FERVENDO, v: 1 },
};
for (let i = 0; i < 8; i++) { POSES[`anda_${i}`] = passo(i); POSES[`giro2_${i}`] = giro(i); }
for (let i = 0; i < 3; i++) {
  POSES[`rebites_${i}`] = { ...ATIRA, corpo: [2, 7 - (i % 2)], brasa: 2, tiro: i + 1, v: i, coracao: 0.3 + i * 0.3 };
  POSES[`vapor_aviso_${i}`] = { corpo: [i === 1 ? 1 : 0, 4], incha: 1.04 + i * 0.05, calor: i ? 1 : 0.5, tomba: 0.04, cab: [1, 3, 0.2], pes: [[-17, 0], [23, -2]], m: [[-50, -58], [-34, -36]], p: [[56, -64], [48, -44]], gp: 0.1, abre: 0.4, brilho: i ? FERVENDO : ACESO, v: i };
  POSES[`vapor_${i}`] = { corpo: [0, i ? 2 : 1], calor: 1, tomba: -0.05, cab: [-1, i, -0.24], pes: [[-19, 0], [25, -2]], m: [[-60, -90 + i], [-72, -118 + i]], p: [[58, -98], [66, -114 + i]], gp: -0.5, abre: 1, vapor: i + 1, brilho: FERVENDO, v: i, coracao: 0.3 + i * 0.3 };
}
for (const [nome, p] of Object.entries(POSES)) montagem(`colosso_${nome}`, p);

/** Onde está cada peça neste quadro do corpo, contado do meio dele e sem espelhar: { cabeca: [x, y], ... }. O mesmo objeto a cada chamada; null se não há corpo. */
export const colossoEm = (quadro) => ENCAIXES[quadro]?.pontos ?? null;

const serve = (c, faltam) => c.peca === null || (c.falta === faltam.has(c.peca) && faltam.size >= c.desde && faltam.size <= c.ate);

const LUGARES = 3; let vez = 0; // quantos Colossos remendados cabem na tela ao mesmo tempo
/** O corpo com peças faltando, pintado numa tela só dele. Só repinta quando a pose muda: cerca de dez carimbos pequenos. */
export class CorpoDoColosso {
  constructor(cena) {
    this.arte = typeof document === 'undefined' ? null : cena.textures.get('arte');
    this.nome = `colosso_vivo_${vez++ % LUGARES}`;
    this.quadro = null; this.quantas = 0; this.rachada = null; this.fonte = null;
  }

  /** O nome do quadro a mostrar. */
  montar(quadro, faltam, rachada = null) {
    const e = ENCAIXES[quadro];
    if (!this.arte?.source || !e || (!faltam.size && !rachada)) return quadro;
    if (this.quadro === quadro && this.quantas === faltam.size && this.rachada === rachada) return this.nome;
    this.quadro = quadro; this.quantas = faltam.size; this.rachada = rachada;
    if (!this.fonte) this.preparar();
    this.pincel.clearRect(0, 0, LARGURA, ALTURA);
    for (const c of e.camadas) if (serve(c, faltam)) this.carimbar(c.quadro, c.x, c.y);
    if (rachada && !faltam.has(rachada)) { const [x, y] = e.pontos[rachada]; this.carimbar(`colosso_racha_${this.pisca = 1 - (this.pisca ?? 0)}`, LARGURA / 2 + x - 12, ALTURA / 2 + y - 12); }
    this.fonte.update();
    return this.nome;
  }

  carimbar(nome, x, y) {
    const f = this.arte.get(nome);
    this.pincel.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, x + f.x, y + f.y, f.cutWidth, f.cutHeight);
  }

  /** Uma folha pequena a mais na textura do jogo. Fica para a próxima luta. */
  preparar() {
    const { arte, nome } = this;
    if (!Object.hasOwn(arte.frames, nome)) {
      const tela = document.createElement('canvas'); tela.width = LARGURA; tela.height = ALTURA;
      arte.add(nome, arte.source.push(new Phaser.Textures.TextureSource(arte, tela, LARGURA, ALTURA)) - 1, 0, 0, LARGURA, ALTURA).customData.sombra = CHAO - 5;
    }
    this.fonte = arte.frames[nome].source; this.pincel = this.fonte.image.getContext('2d');
  }
}

// ---------------------------------------------------------------- Peças soltas

/** Começa uma peça solta: meio dos pés em [56, 100]. */
const X = LADO / 2;
function solta(desenha, sombra = 24) {
  const t = new Tela(LADO, LADO); const depois = desenha(t); acabar(t.m); depois?.();
  return sombra ? sombrearChao(t.m, [X, PE, sombra, 4.6]) : t.m;
}
/** Terra e faíscas de quem bate no chão. k: 0 na batida, 1 logo depois. */
const batida = (t, x, l, k = 0) => { fagulhas(t, [x - l, PE - 1], PI - 0.2, PI + 1, 5, 12 + k * 5, 1 + k); fagulhas(t, [x + l, PE - 1], -1, 0.2, 5, 12 + k * 5, 3 + k); if (!k) { faisca(t, [x - l - 6, PE - 6], 3); faisca(t, [x + l + 6, PE - 7], 3); } };

/** O bafo de quem se cansou: é a hora de quebrar a peça. */
const bafo = (t, x, y, v) => nuvem(t, [[x + v, y - v * 3, 5], [x + 6 - v * 2, y - 8 - v * 4, 3.4], [x + 2 + v * 3, y - 15 - v * 3, 2.2]]);

function cabecaSolta({ y = 0, giro = 0.12, v = 0, olho = 1, ar = false, bate = 0, cansa = false }) {
  return solta((t) => {
    const c = [X - 2, PE - 21 + y]; const s = v ? 3 : 0; const b = eixo(c, giro);
    if (ar) { cabo(t, curva(b(-10, 15), b(-16, 24), b(-9 - s, 34)), 1.5, COBRE); cabo(t, curva(b(0, 16), b(5, 26), b(-1 + s, 36)), 1.5, ACO); cabo(t, curva(b(9, 15), b(16, 23), b(9 + s, 31)), 1.5, COBRE); } else {
      cabo(t, curva(b(-10, 14), [X - 26, PE - 12 + s], [X - 31, PE - 2]), 1.5, COBRE); cabo(t, curva(b(-6, 16), [X - 16, PE + 1], [X - 22 - s, PE]), 1.5, ACO);
    }
    for (const i of [0, 1]) tubo(t, b(-11 + i, 21 - i * 3), b(8 - i, 21 - i * 3), 2.6, 2.6, FERRO, [0.1, 0.4]);
    cabeca(t, c, giro, olho); if (!ar) cabo(t, curva(b(6, 19), [X + 14, PE + 1], [X + 23 + s, PE - 2]), 1.5, COBRE);
    return () => { if (ar) { faisca(t, b(-9 - s, 35), 2); faisca(t, b(9 + s, 32), 2, 'Aad'); return; } faisca(t, v ? [X + 27, PE - 4] : [X - 32, PE - 6], 2, v ? 'Aad' : 'YFf'); if (bate) batida(t, X, 18, bate - 1); if (cansa) bafo(t, c[0] + 14, c[1] - 20, v); };
  }, ar ? 0 : 27);
}

/** De pé na cabeça do martelo. topo: onde o ombro fica; joelho: o cotovelo. */
function marteloSolto({ topo = [3, -60], joelho = [9, -44], y = 0, torce = 0, v = 0, ar = false, bate = 0, x = 0, cansa = false }) {
  return solta((t) => {
    const p = [X + x, PE - 21 + y]; const o = mais([X, PE], ...topo); const j = mais([X, PE], ...joelho); const s = v ? 3 : 0; const cai = ar ? 14 : 0;
    cabo(t, curva(mais(o, 3, -4), mais(o, 13, -14 + cai), mais(o, 19 + s, -4 + cai)), 1.3, COBRE); cabo(t, curva(mais(o, 0, -6), mais(o, 0, -17), mais(o, -9 + s, -13 + cai * 0.6)), 1.3, ACO); cabo(t, curva(mais(o, -4, -3), mais(o, -15, -9 + cai), mais(o, -18, 2 + s + cai)), 1.3, COBRE);
    bracoMartelo(t, o, j, p, torce - atan2(p[1] - j[1], p[0] - j[0]) + PI / 2); junta(t, o, 8);
    return () => { faisca(t, mais(o, 19 + s, -5 + cai), 2); faisca(t, mais(o, -19, 3 + s + cai), 2, 'Aad'); if (bate) batida(t, X + x, 20, bate - 1); if (cansa) bafo(t, j[0] + 6, j[1] - 14, v); };
  }, ar ? 0 : 26);
}

/** Rasteja de queixo no chão: a boca vai na frente e o ombro vem de arrasto. */
function morsaSolta({ o = [-32, -9], j = [-16, -28], p = [4, -19], g = 0, abre = 1, v = 0, morde = false, cansa = false }) {
  return solta((t) => {
    const [O, J, P] = [o, j, p].map((q) => mais([X, PE], ...q)); const s = v ? 3 : 0;
    cabo(t, curva(mais(O, -4, 0), mais(O, -12, -8 - s), mais(O, -17, 4)), 1.4, COBRE); cabo(t, curva(mais(O, -4, 4), mais(O, -9, 9), mais(O, -15 - s, 8)), 1.3, ACO);
    bracoMorsa(t, O, J, P, g, abre, true);
    return () => { faisca(t, mais(O, -17, v ? -2 : 5), 2, v ? 'Aad' : 'YFf'); if (morde) { const b = eixo(P, g); faisca(t, b(31, 3), 4); fagulhas(t, b(27, 3), -1.2, 1.2, 6, 12, 2); } if (cansa) bafo(t, J[0], J[1] - 14, v); };
  }, 34);
}

function rodaSolta({ giro = 0, y = 0, x = 0, v = 0, raspa = 0, corre = false, cansa = false }) {
  return solta((t) => {
    const c = [X + x, PE - 17 + y]; if (corre) for (const [i, l] of [[0, 15], [1, 11], [2, 17]]) t.parte(capsula([c[0] - 20 - i, c[1] - 9 + i * 8], [c[0] - 20 - i - l, c[1] - 9 + i * 8], 0.8, 0.4), 'φφφ');
    roda(t, c, 17, giro, true);
    return () => { if (raspa) { fagulhas(t, [c[0] - 4, PE - 2], PI - 0.1, PI + 0.9, 8, 14 + raspa * 4, v * 1.3); faisca(t, [c[0] - 14 - v * 3, PE - 5 - v * 2], 2 + (v % 2)); } else faisca(t, [c[0] - 12, PE - 3], 1); if (cansa) bafo(t, c[0] + 4, c[1] - 22, v); };
  }, 17);
}

/** Tartaruga de latão: anda nos cabos e atira rebites pela fresta. */
function ombroSolto({ y = 0, giro = 0, f = 0, anda = false, brasa = 0, tiro = 0, v = 0, x = 0, cansa = false }) {
  return solta((t) => {
    const c = [X + x, PE - 14 + y]; const pes = [[-17, ACO], [-7, COBRE], [6, ACO], [16, COBRE]];
    pes.forEach(([b, cor], i) => { const g = f + i * PI * 0.75; const p = [X + b + (anda ? sin(g) * 4 : sign(b) * 2), PE - 1 - (anda ? max(0, cos(g)) * 4 : 0)]; cabo(t, curva([c[0] + b * 0.6, c[1] + 4], [c[0] + b * 1.25, c[1] + 2], p), 1.9, cor); });
    const b = eixo(c, giro); tubo(t, b(4, 1), b(21 - (tiro ? 4 : 0), 1), 4.6, 4, FERRO); t.parte(elipse(...b(21 - (tiro ? 4 : 0), 1), 2, 3.4, giro), brasa ? 'աբգ' : 'KKK', TINTA); // o cano
    t.parte(capsula(b(-11, 5), b(11, 5), 3), 'χψδ', TINTA); ombreira(t, c, giro);
    if (brasa) for (const d of [-9, -3, 3, 9]) t.parte(elipse(...b(d, 4), 1.5, 1.5), brasa > 1 ? 'աաբ' : 'բբգ');
    return () => { if (tiro) { faisca(t, b(27, 1), tiro === 1 ? 5 : 2); if (tiro === 1) fagulhas(t, b(22, 1), -0.7, 0.7, 6, 14, 1); } else faisca(t, v ? b(-12, -10) : [X - 21, PE - 6], 2, v ? 'YFf' : 'Aad'); if (cansa) bafo(t, ...b(26, -6), v); };
  }, 23);
}

/** As pernas sozinhas: a bacia, com os fios da cintura para cima. */
function pernasSoltas({ pes = [[-13, 0], [16, -2]], y = 0, v = 0, bate = 0, tomba = 0, cansa = false }) {
  return solta((t) => {
    const b = [X, PE + y]; const no = (px, py) => mais(b, px - py * tomba, py); const s = v ? 3 : 0; const [a, c] = pes.map((p) => mais([X, PE], ...p));
    cabo(t, curva(no(-8, -46), no(-11, -60 - s), no(-20, -52)), 1.4, COBRE); cabo(t, curva(no(8, -46), no(10, -59), no(19 + s, -51 + s)), 1.4, COBRE); cabo(t, curva(no(0, -46), no(2 - s, -62), no(-5 + s, -61)), 1.4, ACO);
    pernaMola(t, no(11, -41), c); pernaSino(t, no(-9, -41), a);
    for (const i of [1, 0]) tubo(t, no(-11, -50 + i * 3), no(11, -50 + i * 3), 2.6, 2.6, FERRO, [0.1, 0.4]);
    chapa(t, [no(-17, -46), no(17, -46), no(19, -41), no(9, -34), no(-8, -34), no(-19, -40)], LATAO, (x) => (x < b[0] - 9 ? 1 : x < b[0] + 5 ? 2 : 3)); chapa(t, [no(-5, -44), no(9, -44), no(9, -38), no(-5, -38)], OURO, () => 2);
    return () => { faisca(t, v ? no(20 + s, -52) : no(-21, -53), 2, v ? 'Aad' : 'YFf'); fagulhas(t, no(1, -52), -2.4, -0.8, 5, 12, v); if (bate) batida(t, X + pes[0][0], 18, bate - 1); if (cansa) bafo(t, X + 26, PE - 44, v); };
  }, 30);
}

/** O coração em fuga: a caixa redonda do peito com duas perninhas de mola e os fios ao vento. */
function coracaoSolto({ f = 0, y = 0, tomba = 0, cansa = false, giro = 0.3, v = 0 }) {
  return solta((t) => {
    const c = [X + 2 + tomba * 12, PE - 25 + y]; const s = sin(f);
    const perna = (lado, g, r) => { const p = cansa ? [X + lado * 9, PE] : [X + sin(g) * 11, PE - max(0, cos(g)) * 7]; const j = [misto(c[0], p[0], 0.5) + (cansa ? lado * 4 : 4), misto(c[1] + 12, p[1], 0.5)]; tubo(t, [c[0] + lado * 5, c[1] + 11], j, 2.6, 2.4, r); tubo(t, j, mais(p, 0, -3), 2.4, 2.2, r); chapa(t, [mais(p, -4, -4), mais(p, 3, -4.4), mais(p, 8, -1.6), mais(p, 8, 0), mais(p, -5, 0)], r === FERRO ? LATAO : LATAO_LONGE, () => 1); };
    perna(1, f + PI, FERRO_LONGE);
    const voa = cansa ? 0 : 1; const w = (x, yy, l) => [c[0] - misto(x, l, voa), c[1] + misto(yy, yy * 0.25 - 5 + s * 3, voa)];
    cabo(t, curva([c[0] - 9, c[1] - 9], w(16, -12, 20), w(20, 6 + v * 2, 30)), 1.5, COBRE); cabo(t, curva([c[0] - 12, c[1] - 2], w(20, 2, 22), w(18, 18, 28)), 1.4, ACO); cabo(t, curva([c[0] - 10, c[1] + 6], w(14, 16, 18), w(12, 26 - v, 25)), 1.3, COBRE);
    coracao(t, c, { grade: 0, giro, cor: cansa && v ? ['A', 'a', 'd', 'a', 'd', 'Щ'] : ACESO });
    chapa(t, [mais(c, -6, -19), mais(c, 6, -19), mais(c, 7, -14), mais(c, -7, -14)], FERRO, (x) => (x < c[0] ? 1 : 2)); tubo(t, mais(c, 3, -18), mais(c, 4, -24), 2, 2.6, OURO); // a tampa e o apito
    perna(-1, f, FERRO);
    return () => { faisca(t, w(20, 6 + v * 2, 31), 2); faisca(t, w(12, 26 - v, 26), 2, 'Aad'); if (cansa) nuvem(t, [[c[0] + 5 + v, c[1] - 29 - v * 3, 3.4], [c[0] + 9, c[1] - 35 - v * 4, 2.4]]); };
  }, 17);
}

const PULO = [[0, 0.12, 0], [-7, -0.04, 1], [-10, -0.12, 0], [-4, 0.06, 1]];
const SOLTAS = {
  cabeca: { anda: PULO.map(([y, giro, v]) => cabecaSolta.bind(null, { y, giro, v })), aviso: [0, 1].map((v) => cabecaSolta.bind(null, { y: 4 + v, giro: -0.2 - v * 0.05, v, olho: 2 })),
    cansa: [0, 1].map((v) => cabecaSolta.bind(null, { y: 6 - v, giro: 0.3, v, olho: 0, cansa: true })),
    ataca: [cabecaSolta.bind(null, { y: -8, giro: -0.3, ar: true, olho: 2 }), cabecaSolta.bind(null, { y: 5, giro: 0.2, bate: 1 }), cabecaSolta.bind(null, { y: 2, giro: 0.16, v: 1, bate: 2 })] },
  martelo: { anda: [{ topo: [0, -62], joelho: [8, -45] }, { topo: [8, -61], joelho: [13, -44], y: -4, torce: 0.14, v: 1 }, { topo: [6, -60], joelho: [12, -43], x: 2 }, { topo: [-3, -62], joelho: [6, -46], y: -4, torce: -0.14, v: 1 }].map((p) => marteloSolto.bind(null, p)),
    aviso: [0, 1].map((v) => marteloSolto.bind(null, { topo: [-10 + v, -47 + v], joelho: [19 + v, -37], v })),
    cansa: [0, 1].map((v) => marteloSolto.bind(null, { topo: [27, -26 - v], joelho: [20, -42 - v], v, torce: 0.08, cansa: true })),
    ataca: [marteloSolto.bind(null, { topo: [1, -76], joelho: [4, -54], y: -8, ar: true }), marteloSolto.bind(null, { topo: [-6, -44], joelho: [16, -35], bate: 1 }), marteloSolto.bind(null, { topo: [-1, -54], joelho: [12, -40], v: 1, bate: 2 })] },
  morsa: { anda: [{}, { o: [-26, -9], j: [-14, -36], abre: 0.6, v: 1 }, { o: [-22, -9], j: [-12, -39], p: [6, -19], abre: 0.35 }, { o: [-29, -9], j: [-13, -31], p: [8, -20], abre: 0.75, v: 1 }].map((p) => morsaSolta.bind(null, p)),
    aviso: [0, 1].map((v) => morsaSolta.bind(null, { o: [-28, -9], j: [-26, -40], p: [-10 - v, -50 - v], g: -0.32 - v * 0.06, abre: v ? 0.8 : 1.15, v })),
    cansa: [0, 1].map((v) => morsaSolta.bind(null, { o: [-36, -9], j: [-17, -17 - v], p: [8, -19], g: 0.06, abre: 0.25 + v * 0.1, v, cansa: true })),
    ataca: [morsaSolta.bind(null, { o: [-35, -9], j: [-16, -23], p: [13, -19], abre: 1.15 }), morsaSolta.bind(null, { o: [-34, -9], j: [-14, -22], p: [15, -19], abre: 0, morde: true, v: 1 }), morsaSolta.bind(null, { o: [-31, -9], j: [-15, -31], p: [8, -19], abre: 0.1 })] },
  engrenagem: { anda: [0, 1, 2, 3].map((i) => rodaSolta.bind(null, { giro: i * PI / 8 + 0.2, y: i % 2 ? -1 : 0 })), aviso: [0, 1, 2].map((i) => rodaSolta.bind(null, { giro: 0.2 - i * 0.5, x: 2 - (i % 2), v: i, raspa: 1 })), cansa: [0, 1].map((v) => rodaSolta.bind(null, { giro: 0.3 - v * 0.12, v, cansa: true })), ataca: [0, 1, 2, 3].map((i) => rodaSolta.bind(null, { giro: 0.2 + i * PI / 8, v: i, raspa: 0.4, corre: true })) },
  ombro: { anda: [0, 1, 2, 3].map((i) => ombroSolto.bind(null, { f: (i / 4) * TAU, anda: true, y: i % 2 ? -1 : 0, giro: i % 2 ? 0.05 : -0.03, v: i % 2 })), aviso: [0, 1].map((v) => ombroSolto.bind(null, { y: 1, x: -v, giro: -0.16, brasa: 1 + v, v })), cansa: [0, 1].map((v) => ombroSolto.bind(null, { y: 4 - v, giro: 0.26, v, cansa: true })), ataca: [ombroSolto.bind(null, { x: -4, giro: -0.24, brasa: 2, tiro: 1 }), ombroSolto.bind(null, { x: -2, giro: -0.1, brasa: 1, tiro: 2 })] },
  pernas: { anda: [0, 1, 2, 3, 4, 5].map((i) => { const f = (i / 6) * TAU; const s = sin(f); return pernasSoltas.bind(null, { y: round(abs(s) * 2), v: i % 2, tomba: cos(f) * 0.05, pes: [[-13 + s * 8, -round(max(0, cos(f)) * 7)], [16 - s * 8, -2 - round(max(0, -cos(f)) * 7)]] }); }),
    aviso: [0, 1].map((v) => pernasSoltas.bind(null, { y: 0, v, tomba: -0.1, pes: [[-8 + v, -20 - v], [14, -2]] })), cansa: [0, 1].map((v) => pernasSoltas.bind(null, { y: 11 - v, tomba: 0.16, v, pes: [[-20, 0], [22, -2]], cansa: true })), ataca: [pernasSoltas.bind(null, { y: 7, tomba: 0.12, pes: [[-12, 0], [19, -2]], bate: 1 }), pernasSoltas.bind(null, { y: 6, tomba: 0.09, v: 1, pes: [[-12, 0], [19, -2]], bate: 2 }), pernasSoltas.bind(null, { y: 2, tomba: 0.03, pes: [[-13, 0], [17, -2]] })] },
};

/** A peça se parte: os pedaços abrem, caem e assentam no chão. k: 0 a rachadura, 1 e 2 a queda, 3 o monte. */
function partir(m, k, sem = 0) {
  if (!k) { const t = new Tela(LADO, LADO); t.m = m.map((l) => l.map((c) => (c === '_' ? '.' : c))); const y = PE - 22; for (const [a, b, c] of [[[X - 12, y - 14], [X - 2, y - 3], [X - 8, y + 10]], [[X - 2, y - 3], [X + 7, y - 1], [X + 14, y - 12]]]) for (const [p, q] of [[a, b], [b, c]]) { t.parte(capsula(p, q, 1.9), 'KKK'); t.parte(capsula(p, q, 0.8), 'YYY'); } fagulhas(t, [X, y], 0, TAU, 14, 26, sem); faisca(t, [X - 2, y - 3], 5); return sombrearChao(t.m, [X, PE, 26, 4.6]); }
  const t = new Tela(LADO, LADO); const donos = []; for (let i = 0; i < 9; i++) donos.push([X - 26 + (i % 3) * 26 + acaso(i + sem) * 12 - 6, PE - 62 + floor(i / 3) * 24 + acaso(i * 3 + sem) * 10]);
  const partes = donos.map(() => ({ p: [], fundo: 0, x: 0 }));
  m.forEach((l, y) => l.forEach((c, x) => { if (c === '.' || c === '_') return; let d = 1e9; let q = 0; donos.forEach(([a, b], i) => { const e = (x - a) ** 2 + (y - b) ** 2; if (e < d) { d = e; q = i; } }); partes[q].p.push([x, y, c]); partes[q].fundo = max(partes[q].fundo, y); partes[q].x += x; }));
  const vai = [0, 0.45, 0.85, 1][k];
  for (const [i, { p, fundo, x }] of partes.entries()) {
    if (p.length < 12) continue; const meio = x / p.length; const xs = p.map((q) => q[0]); const dx = max(3 - min(...xs), min(LADO - 4 - max(...xs), round((meio - X) * 0.55 * vai + (acaso(i + 5) - 0.5) * 8 * vai))); const dy = round((PE - fundo) * vai * vai - (k === 1 ? 7 : k === 2 ? 2 : 0)); const pedaco = new Set();
    for (const [a, b] of p) pedaco.add((b + dy) * LADO + a + dx);
    for (const n of pedaco) for (const d of [1, -1, LADO, -LADO]) if (!pedaco.has(n + d)) { const v = n + d; const [b, a] = [floor(v / LADO), v % LADO]; if (t.m[b]?.[a] !== undefined && t.m[b][a] !== '.') t.m[b][a] = 'K'; }
    for (const [a, b, c] of p) if (t.m[b + dy]?.[a + dx] !== undefined) t.m[b + dy][a + dx] = k === 3 ? (ESFRIA[c] ?? c) : c;
  }
  acabar(t.m); if (k < 3) fagulhas(t, [X, PE - 20], PI, TAU, 10, 22 + k * 8, sem + k); else faisca(t, [X - 9, PE - 15], 2, 'Aad');
  return sombrearChao(t.m, [X, PE, 32, 5]);
}
const EM_BRASA = { w: 'Y', A: 'ա', a: 'բ', d: 'գ' }; // no aviso, o fluido das juntas ferve: laranja quer dizer que ela vai atacar
const ESFRIA = { w: 'Щ', A: 'Щ', a: 'Э', d: 'Ц', ա: 'գ', բ: 'դ' }; // o que era luz se apaga

// ---------------------------------------------------------------- O corpo desmonta

/** Fim da queda sem a cena: as peças se soltam e assentam em volta da caldeira. */
function desmonte(k) {
  const t = new Tela(LARGURA, ALTURA); const cai = [0.35, 0.8, 1, 1][k]; const no = (x, y) => [MEIO + x, CHAO + y]; const p = (de, ate) => no(misto(de[0], ate[0], cai), misto(de[1], ate[1], cai * cai));
  roda(t, p([42, -92], [34, -15]), 15, cai * 2.4, false);
  { const [o, j, m] = [p([48, -92], [58, -9]), p([62, -76], [74, -21]), p([84, -62], [92, -19])]; bracoMorsa(t, o, j, m, 0, 0.4); }
  if (k < 1) { pernaMola(t, no(13, -30), no(28, -2)); pernaSino(t, no(-11, -30), no(-21, 0)); }
  const base = no(0, misto(0, 35, cai * cai)); tronco(t, base, { tomba: 0.1 * cai }); coracao(t, [base[0] + 5 + 7 * cai, base[1] - 71], { grade: 1, giro: 0.3 + k * 0.2, cor: k > 1 ? APAGADO : k ? ['A', 'a', 'd', 'a', 'd', 'Щ'] : FERVENDO });
  if (k) { pernaSino(t, no(-34, -26), no(-30, 0)); fiosDoPescoco(t, [base[0] + 13, base[1] - 101], k % 2); }
  { const q = p([-60, -86], [-62, -21]); bracoMartelo(t, mais(q, 2, misto(-52, -38, cai)), mais(q, misto(8, 14, cai), -24), q, atan2(24, -misto(8, 14, cai)) * -1 + PI / 2); }
  ombreira(t, p([-34, -92], [-92, -7]), -0.5 * cai); cabeca(t, p([4, -112], [44, -19]), 0.1 + cai * 0.22, k > 1 ? 0 : 1);
  acabar(t.m);
  if (k < 2) { fagulhas(t, [base[0] + 2, base[1] - 92], -2.8, -0.3, 11, 28, k); fagulhas(t, no(-34, -60 + k * 30), 2.2, 4.2, 8, 22, k + 2); fagulhas(t, no(40, -64 + k * 30), -1, 1, 8, 22, k + 4); faisca(t, no(20, -104 + k * 30), 4); faisca(t, no(-52, -70 + k * 30), 3); } else nuvem(t, [[-8, 0], [14, 1]].flatMap(([x, d]) => [0, 1, 2, 3].map((n) => [base[0] + x + sin(n * 1.4 + k) * 3, base[1] - 94 - n * 7 - (k - 2) * 5 - d * 4, 5 - n * 0.7 - (k - 2) * 1.2])));
  return sombrearChao(t.m, [MEIO - 2, CHAO, misto(62, 104, cai), 6]);
}

/** A marca da peça que vai cair: três rachas acesas saindo de um ponto. */
function racha(v) { const t = new Tela(24, 24); for (const [a, b, c] of [[[12, 12], [7, 8], [5, 2]], [[12, 12], [18, 9], [21, 4]], [[12, 12], [11, 17], [15, 22]], [[12, 12], [6, 15], [2, 14]]]) for (const [p, q] of [[a, b], [b, c]]) t.parte(capsula(p, q, 1.6), 'KKK'); for (const [a, b, c] of [[[12, 12], [7, 8], [5, 2]], [[12, 12], [18, 9], [21, 4]], [[12, 12], [11, 17], [15, 22]], [[12, 12], [6, 15], [2, 14]]]) for (const [p, q] of [[a, b], [b, c]]) t.parte(capsula(p, q, 0.6), v ? 'FFF' : 'YYY'); return t.m; }

/** Põe uma camada pronta sobre a tela do corpo. */
function estampar(m, c, x0, y0) { for (let y = 0; y < c.length; y++) { const l = c[y]; const d = m[y0 + y]; if (d) for (let x = 0; x < l.length; x++) if (l[x] !== '.' && x0 + x >= 0 && x0 + x < d.length && (l[x] !== '_' || d[x0 + x] === '.')) d[x0 + x] = l[x]; } }

let guardadas = null; // o operário desenha as duas famílias em seguida: a segunda aproveita as camadas da primeira
function camadasProntas() {
  if (guardadas) { const d = guardadas; guardadas = null; return d; }
  const d = {};
  for (const [nome, { l, a, faz }] of MOLDES) { const t = new Tela(l, a); const depois = faz(t); if (!nome.includes('sombra') && !nome.includes('vapor')) acabar(t.m); depois?.(); d[nome] = t.m; }
  return (guardadas = d);
}
/** As camadas do corpo, "colosso_p_...": uma folha só delas. */
export const camadasDoColosso = () => camadasProntas();

export function quadrosDoColosso() {
  const d = {}; const NADA = new Set(); const pronta = camadasProntas();
  for (const [nome, e] of Object.entries(ENCAIXES)) { const m = Array.from({ length: ALTURA }, () => Array(LARGURA).fill('.')); for (const c of e.camadas) if (serve(c, NADA)) estampar(m, pronta[c.quadro], c.x, c.y); d[nome] = m; }
  for (let k = 0; k < 4; k++) d[`colosso_morte_${k + 1}`] = desmonte(k);
  for (const [peca, gestos] of Object.entries(SOLTAS)) {
    for (const [gesto, l] of Object.entries(gestos)) l.forEach((faz, q) => { const m = faz(); d[`colosso_s_${peca}_${gesto}_${q}`] = gesto === 'aviso' ? trocarCores(m, EM_BRASA) : m; });
    for (let k = 0; k < 4; k++) d[`colosso_s_${peca}_quebra_${k}`] = partir(d[`colosso_s_${peca}_anda_0`], k, peca.length);
  }
  for (let i = 0; i < 6; i++) { const f = (i / 6) * TAU; d[`colosso_coracao_corre_${i}`] = coracaoSolto({ f, y: round(-abs(sin(f)) * 3), tomba: 0.12, giro: 0.3 + (i % 3) * TAU / 21, v: i % 2 }); }
  for (let v = 0; v < 2; v++) { d[`colosso_coracao_cansa_${v}`] = coracaoSolto({ cansa: true, y: 5 + v, v }); d[`colosso_racha_${v}`] = racha(v); }
  for (let k = 0; k < 4; k++) d[`colosso_coracao_quebra_${k}`] = partir(d.colosso_coracao_cansa_0, k, 7);
  return d;
}
