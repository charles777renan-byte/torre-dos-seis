// Fênix Negra, "a que Não Termina": penas de carvão roxo com o fio da borda em brasa. Toda pena e toda chama é uma "fita": uma linha curva com largura e cor próprias.
// Para animar, mude as poses em POSES: nada aqui depende do quadro anterior.
//
// QUADROS DO CORPO (todos de 208 x 184, olhando para a direita, com o peito no meio do quadro)
//   fenix_anda_0..7              bate as asas no ar (ciclo): desce depressa, sobe dobrada, e o corpo sobe e desce junto
//   fenix_rasante2_aviso_0..1    recua, com as asas juntas no alto e as garras à frente (ciclo)     fenix_rasante2_0..2    deitada no ar, asas abertas em lâmina (ciclo)
//   fenix_penas_aviso_0..1       fechada nas próprias asas, com as pontas acesas (ciclo)            fenix_penas_0..2       abre de uma vez e as penas saem. Toca UMA vez
//   fenix_mergulho3_aviso_0..1   de cabeça para baixo, parada no ar (ciclo)                         fenix_mergulho3_0..2   em ponta de seta, com o fogo atrás (ciclo)
//   fenix_grito_aviso_0..1       peito cheio, cabeça para trás (ciclo)                              fenix_grito_0..2       bico aberto e crista em leque (ciclo)
//   fenix_ovo_<trinca>_<pulso>   trinca 0..3 (inteiro, risco, racha, quase aberto) e pulso 0..3 (ciclo). nomesDaPose('fenix', 'ovo_2') acha os quatro
//   fenix_ovo_<trinca>           o mesmo ovo, sem pulsar: nomesDaPose('fenix', 'ovo')                fenix_presa_0..2       de bico preso na pedra depois do mergulho, batendo as asas (ciclo): a brecha
//   fenix_nasce_0..3             a casca abre e ela sai do fogo. Toca UMA vez                        fenix_morte_0..4       ferida e inteira, cai, dobra e vira cinza. Toca UMA vez
// PEÇAS SOLTAS (meio do quadro no meio da peça)
//   fenix_pena_0..3 (26 x 26)    a pena que cai, girando (ciclo)          fenix_fincada_0..1 (20 x 30)   a pena fincada no chão, base em (0, 12)
//   fenix_fogo_0..3 (30 x 34)    fogo negro da linha do mergulho (ciclo): ponha um a cada 14 px, base em (0, 12)      fenix_fogo_nasce_0..1 e fenix_fogo_some_0..1
//   fenix_sombra_0..1 (120 x 26) a sombra dela no chão: asas abertas e fechadas. No corpo não há sombra, porque ela voa; no ovo, no nasce e nas cinzas há
// PONTOS, contados do meio do quadro na escala 1: chão do ovo, das cinzas e da ave presa (0, 45). Com sobe = 30, ele fica 12 abaixo de (x, y).
//   No ar a cauda passa desse chão: a sombra vai uns 34 abaixo de (x, y).
//   fenixEm(quadro) → { cabeca: [x, y], peito: [x, y], garras: [x, y] }, sem espelhar. Sempre o mesmo objeto; null nas peças, no ovo e nas cinzas.
import { Tela, capsula, elipse, poligono, trocarCores, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';

const { sin, cos, abs, floor, round, max, min, hypot, sqrt, PI, sign } = Math;
const LARGURA = 208; const ALTURA = 184; const MEIO = 104; const CY = 92; const CHAO = 137;
/** Contado do meio do quadro, na escala 1. */
export const MEDIDAS_DA_FENIX = { largura: LARGURA, altura: ALTURA, pes: [0, CHAO - CY], passoDoFogo: 14 };
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
/** Pontos de uma curva de a até b puxada por c. */
const curva = (a, c, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => entre(entre(a, c, i / n), entre(c, b, i / n), i / n));
/** Eixo local: em(u, v) é um ponto a u para a frente e v para baixo de "o", com o giro e o tamanho da peça. */
const eixo = (o, g = 0, e = 1) => { const c = cos(g) * e; const s = sin(g) * e; return (u, v) => [o[0] + u * c - v * s, o[1] + u * s + v * c]; };

/** Fita: linha de pontos com raio(k) e cor(k, s, luz). k vai de 0 a 1 no comprimento, s de -1 a 1 na largura; luz é s contado do lado do sol. */
function fita(linha, raio, cor) {
  const n = linha.length - 1; const ax = []; const ay = []; const dx = []; const dy = []; const c = []; const de = []; let total = 0;
  for (let i = 0; i < n; i++) { const [a, b] = [linha[i], linha[i + 1]]; const l = hypot(b[0] - a[0], b[1] - a[1]) || 0.01; ax.push(a[0]); ay.push(a[1]); dx.push((b[0] - a[0]) / l); dy.push((b[1] - a[1]) / l); c.push(l); de.push(total); total += l; }
  let folga = 0; for (let i = 0; i <= 10; i++) folga = max(folga, raio(i / 10)); folga += 0.6;
  let x0 = 1e9; let y0 = 1e9; let x1 = -1e9; let y1 = -1e9; for (const p of linha) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); }
  return Object.assign((x, y) => {
    let perto = folga * folga; let q = -1; let ql = 0;
    for (let i = 0; i < n; i++) {
      const px = x - ax[i]; const py = y - ay[i]; let l = px * dx[i] + py * dy[i]; l = l < 0 ? 0 : l > c[i] ? c[i] : l;
      const ex = px - dx[i] * l; const ey = py - dy[i] * l; const d = ex * ex + ey * ey; if (d < perto) { perto = d; q = i; ql = l; }
    }
    if (q < 0) return null;
    const k = (de[q] + ql) / total; const r = raio(k); const d = sqrt(perto); if (d > r || r <= 0) return null;
    const s = ((y - ay[q]) * dx[q] - (x - ax[q]) * dy[q] >= 0 ? 1 : -1) * d / r; // positivo à direita de quem anda na linha
    return cor(k, s, s * (sign(dy[q] * 0.5 - dx[q] * 0.87) || 1));
  }, { caixa: [x0 - folga, y0 - folga, x1 + folga, y1 + folga] });
}

// ---------------------------------------------------------------- Penas, chamas e osso

const PENAS = [['ω', 'X', 'X'], ['υ', 'ω', 'X'], ['τ', 'υ', 'ω']];
/** Pena: carvão roxo, com o fio da borda em brasa. brasa: calor da borda (0 a 1); de: onde a borda começa a acender; tom: 0 funda, 1 meia, 2 clara. */
function pena(t, base, meio, pontaDaPena, larg, { brasa = 1, tom = 1, de = 0.2, n = 7, dentada = false } = {}) {
  const [claro, corpo, fundo] = PENAS[tom];
  const perfil = (k) => larg * min(1, 0.55 + k * 1.6) * (k > 0.58 ? max(0, 1 - ((k - 0.58) / 0.42) ** 1.7) : 1) * (dentada && k > 0.66 && k < 0.73 ? 0.74 : 1) + 0.25;
  t.parte(fita(curva(base, meio, pontaDaPena, n), perfil, (k, s, l) => {
    const r = perfil(k); const beira = (1 - abs(s)) * r; const q = k < de ? 0 : brasa * misto(0.35, 1, (k - de) / (1 - de));
    if (k > 0.95 && brasa > 0.9) return 'ա';
    if (beira < 1.1 && q) return q > 0.72 ? 'բ' : q > 0.42 ? 'գ' : 'դ';
    if (beira < 2.1 && q > 0.5) return q > 0.84 ? 'գ' : q > 0.62 ? 'դ' : 'ե';
    if (larg > 3 && abs(s) * r < 0.6 && k < 0.84) return claro; // cano
    return l > 0.2 ? corpo : fundo;
  }), '', { tinta: 'K' });
}
/** Chama em fita: crosta vinho, laranja, âmbar e miolo claro. */
const chama = (t, linha, r, { tinta = 'K', frio = 0 } = {}) => t.parte(fita(linha, (k) => r * min(1, 0.5 + k * 2.4) * (1 - k) ** 0.75 + 0.3, (k, s) => { const q = abs(s) + k * 0.55 + frio; return abs(s) < 0.34 && k < 0.5 - frio ? 'ա' : q < 0.74 ? 'բ' : q < 1.12 ? 'գ' : 'դ'; }), '', { tinta });
/** Linha em S: vai de a até c puxada por b e segue até d. */
const emS = (em, a, b, c, d) => [...curva(em(...a), em(...b), em(...c), 5), ...curva(em(...c), em(c[0] * 2 - b[0], c[1] * 2 - b[1]), em(...d), 5).slice(1)];
const OSSO = 'ДЖk';
const tuboDeOsso = (t, a, b, e = 1) => t.parte(capsula(a, b, 2.4 * e, 1.7 * e), OSSO, { tinta: 'K' });

/**
 * Asa aberta. o, j, p: ombro, cotovelo e punho; rumo(a): para onde aponta o ângulo a, com 0 para fora e PI / 2 para baixo.
 * de/ate: leque da mão; dentro: ângulo das últimas penas do braço; l: comprimento; arco: quanto as pontas ficam para trás no ar; fio: a beira da frente acende dos dois lados.
 */
function asa(t, o, j, p, rumo, { de, ate, dentro, l, arco = 0.16, n = 6, w = 7, escura = false, calor = 1, fio = false }) {
  const ir = (a, c, q) => { const [x, y] = rumo(a); return [q[0] + x * c, q[1] + y * c]; };
  const solta = (q, a, c, larg, op) => pena(t, q, ir(a - arco * 1.6, c * 0.55, q), ir(a + arco * 0.2, c, q), larg, op);
  const braco = (k) => (k < 0.5 ? entre(p, j, k * 2) : entre(j, o, k * 2 - 1)); const t0 = escura ? 0 : 1;
  // Rêmiges: grandes, com a borda toda acesa. Primeiro as do braço, de dentro para fora; depois o leque da mão
  for (let i = 3; i >= 0; i--) { const k = (i + 0.8) / 4; solta(braco(k), misto(ate, dentro, k), l * misto(0.84, 0.5, k), w, { tom: 0 }); }
  for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1); solta(entre(p, braco(0.08), k), misto(de, ate, k), l * (1 - abs(k - 0.22) * 0.22), w, { tom: 0, dentada: true }); }
  // Coberteiras: só a ponta acende, para a camada de baixo aparecer
  for (let i = 3; i >= 0; i--) { const k = (i + 0.6) / 4; solta(braco(k), misto(ate, dentro, k), l * misto(0.48, 0.32, k), w * 0.94, { tom: t0, brasa: 0.7 * calor, de: 0.45, n: 5 }); }
  for (let i = 4; i >= 0; i--) { const k = i / 4; solta(entre(p, braco(0.06), k), misto(de, ate, k), l * 0.5, w * 0.86, { tom: t0, brasa: 0.7 * calor, de: 0.45, n: 5 }); }
  for (let i = 5; i >= 0; i--) { const k = (i + 0.3) / 6; solta(braco(k), misto(de * 0.3 + ate * 0.7, dentro, k), l * 0.27, w * 0.84, { tom: t0 + 1, brasa: 0.5 * calor, de: 0.6, n: 3 }); }
  // Dobra da asa: penugem lisa com o fio de fogo por cima
  const q = w / 7; t.parte(fita(curva(o, [j[0] * 2 - (o[0] + p[0]) / 2, j[1] * 2 - (o[1] + p[1]) / 2], p), (k) => misto(6, 3, k) * q, (k, s, z) => ((1 - abs(s)) * misto(6, 3, k) * q < 1.1 && (fio || z > 0) ? (k > 0.55 ? 'բ' : 'գ') : z > 0.3 ? (escura ? 'υ' : 'τ') : z > -0.35 ? (escura ? 'ω' : 'υ') : 'ω')), '', { tinta: 'K' });
  if (!escura) for (let i = 4; i >= 0; i--) { const k = (i + 0.5) / 5; const b = braco(k); solta([b[0], b[1] - 1], misto(ate, dentro, 0.2 + k * 0.6), l * 0.17, w * 0.62, { tom: 2, brasa: 0.4 * calor, de: 0.6, n: 3 }); }
}

/** Asa dobrada do mergulho: poucas penas compridas, empilhadas de fora para dentro. em: eixo do corpo; m: 1 perto, -1 longe; f: tremor do vento. */
function asaDobrada(t, em, m, f = 0) {
  const longe = m < 0; let i = 0;
  const pe = (a, b, c, w, op) => { const s = sin(f + i++ * 1.7) * 1.6; pena(t, em(a[0], a[1] * m), em(b[0], b[1] * m), em(c[0], (c[1] + s) * m), w, op); };
  for (const [y, x, l, w] of [[10, 0, 46, 6.4], [17, 0, 58, 7], [24, -4, 64, 7.4]]) pe([x, y], [x - l * 0.5, y + 4], [x - l, y + (y - 9) * 0.55 - 2], w, { tom: 0, dentada: true });
  for (const [y, x, l] of [[10, 6, 28], [17, 4, 33], [24, -2, 34]]) pe([x, y], [x - l * 0.5, y + 2], [x - l, y + (y - 14) * 0.3], 6.2, { tom: longe ? 0 : 1, brasa: 0.72, de: 0.4 });
  for (const [y, x, l] of [[8, 16, 20], [14, 14, 21], [20.4, 8, 20]]) pe([x, y], [x - l * 0.5, y + 1], [x - l, y + 1], 6, { tom: longe ? 1 : 2, brasa: 0.55, de: 0.5, n: 4 });
  t.parte(fita(curva(em(25, 4 * m), em(20, 18 * m), em(-6, 30 * m), 8), (k) => misto(4, 1.8, k), (k, s, z) => { const fora = s * -m; return fora > 0.42 ? (k > 0.4 ? 'բ' : 'գ') : longe ? 'ω' : z > 0 ? 'τ' : 'υ'; }), '', { tinta: 'K' });
}

const CRISTA = { // línguas da crista, da mais baixa à mais alta
  solta: [[[-3, 2], [-10, 6], [-16, 2], [-26, 3], 3], [[-3, 0], [-12, 1], [-18, -6], [-33, -9], 3.8], [[-2, -3], [-10, -6], [-13, -14], [-27, -25], 4.2], [[1, -4], [-5, -10], [-3, -18], [-12, -34], 3.6]],
  vento: [[[-3, 2], [-10, 6], [-17, 4], [-32, 7], 3], [[-2, -3], [-12, -8], [-21, -5], [-40, -9], 4], [[-3, 0], [-12, 2], [-20, -1], [-46, -1], 3.8]],
  leque: [[[-3, 3], [-14, 8], [-20, 6], [-38, 14], 3.4], [[-3, 1], [-14, 1], [-22, -2], [-44, -4], 4.4], [[-3, -2], [-12, -6], [-18, -14], [-38, -22], 4.8], [[-1, -4], [-7, -12], [-9, -22], [-24, -38], 4.8], [[2, -4], [-1, -13], [1, -22], [-6, -42], 4]],
};
/** Cabeça em perfil: máscara de osso que sobra para trás em dois espinhos, bico fino e crista de chama. boca: quanto o bico abre; olho: false é fechado. */
function cabecaDaFenix(t, c, g, e, { crista = 'solta', fase = 0, boca = 0, olho = true, forca = 1 } = {}) {
  const em = eixo(c, g, e); const mexe = (p, i, q) => [p[0] * forca, p[1] * forca + sin(fase + i * 1.3 - q) * q * 1.5];
  if (forca > 0.1) CRISTA[crista].forEach(([a, b, c1, d, r], i) => chama(t, emS(em, a, b, mexe(c1, i, 0.8), mexe(d, i, 2.2)), r * e * min(1, forca + 0.2)));
  t.parte(elipse(...em(-0.6, 0.6), 6.4 * e, 5.8 * e, g), 'υωX', { tinta: 'K' });
  // Bico de baixo, que gira na dobra; a garganta é fogo
  const b = eixo(em(3, 2.6), g + boca * 0.75, e);
  if (boca > 0.2) t.parte(poligono([em(3, 1), em(15, 3), b(9, 1), b(0, 2.6)], (x, y) => (hypot(x - em(5, 3)[0], y - em(5, 3)[1]) < 4.2 * e ? 'ա' : 'գ')), '', { tinta: 'K' });
  t.parte(poligono([b(0, -0.6), b(9, 0.8), b(6.6, 2.6), b(-1, 2.4)]), boca > 0.2 ? 'ДДД' : 'ЖЖЖ', { tinta: 'K' });
  const alto = eixo(c, g - boca * 0.22, e);
  t.parte(poligono([alto(-11, -6.6), alto(-3, -5.4), alto(4, -5.8), alto(11, -2.4), alto(17, 2.2), alto(17.4, 5.6), alto(13, 3.4), alto(4, 2.6), alto(1, 4.6), alto(-1.4, 1.4), alto(-8, 0.6), alto(-3, -1.6)], (x, y) => { const v = (-(x - c[0]) * sin(g) + (y - c[1]) * cos(g)) / e; return v < -3 ? 1 : v < 1 ? 0 : -1; }), 'БДЖ', { tinta: 'K' });
  if (olho) { t.parte(poligono([alto(-0.6, -3.4), alto(7, -1.6), alto(5, 1.4), alto(0.6, 0.6)]), 'KKK'); t.parte(poligono([alto(0.8, -2.2), alto(5.4, -1), alto(3.8, 0.6), alto(1.6, 0)]), 'www'); } else t.parte(capsula(alto(0.4, -0.6), alto(5.4, 0.6), 0.8 * e), 'KKK');
  t.ponto(...alto(11, -0.4), 'K');
}
/** Pescoço e peito: escamas grandes de pena; as do meio guardam mais calor, as do lado do sol são mais claras. */
function plumagem(t, linha, raio, passo = 8, calor = 0.75) {
  t.parte(fita(linha, raio, (k, s, l) => (l > 0.4 ? 'υ' : l > -0.3 ? 'ω' : 'X')), '', { tinta: 'K' });
  const n = linha.length - 1; const total = linha.slice(1).reduce((v, p, i) => v + hypot(p[0] - linha[i][0], p[1] - linha[i][1]), 0);
  const em = (k) => { const q = min(n - 0.001, k * n); const i = floor(q); const [a, b] = [linha[i], linha[i + 1]]; const c = hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: entre(a, b, q - i), d: [(b[0] - a[0]) / c, (b[1] - a[1]) / c] }; };
  const filas = max(1, floor(total / passo));
  for (let f = filas - 1; f >= 0; f--) { // da ponta para a base: cada fila cobre a de baixo
    const { p, d } = em((f + 0.15) / filas); const r = raio((f + 0.15) / filas); const m = r > 9 ? 3 : 2; const q = f % 2 ? m - 1 : m;
    for (const i of Array.from({ length: q }, (_, i) => i).sort((a, b) => abs(b - (q - 1) / 2) - abs(a - (q - 1) / 2))) {
      const s = q > 1 ? (i / (q - 1)) * 2 - 1 : 0; const z = s * (sign(-d[1] * 0.5 + d[0] * 0.87) || 1) * -1;
      const b = [p[0] - d[1] * s * r * 0.62, p[1] + d[0] * s * r * 0.62]; const e = [b[0] + d[0] * passo * 1.75 - d[1] * s * 1.2, b[1] + d[1] * passo * 1.75 + d[0] * s * 1.2];
      pena(t, b, entre(b, e, 0.5), e, max(3, r / m + 1.2), { tom: z > 0.3 ? 2 : z > -0.5 ? 1 : 0, brasa: calor * (1 - abs(s) * 0.3), de: 0.5, n: 3 });
    }
  }
}
function garra(t, o, p, g, e = 1) {
  tuboDeOsso(t, o, p, e); const em = eixo(p, g, e);
  for (const [a, b] of [[[8, -3], [10, 4]], [[4, 4], [5, 10]], [[-5, 2], [-6, 8]]]) t.parte(fita(curva(p, em(...a), em(...b), 5), (k) => (2.2 * (1 - k) + 0.5) * e, (k, s, l) => (k > 0.55 ? (l > 0 ? 'Б' : 'Д') : l > 0 ? 'Д' : 'Ж')), '', { tinta: 'K' });
}
/** Cauda: a pluma acaba enrolada num anel que não fecha. É a marca dela: a que não termina. */
function plumaAnel(t, o, meio, fim, r, lado, w = 3.6, gira = 0) {
  const c = [fim[0] - r * lado * cos(gira), fim[1] - r * sin(gira) * lado]; const anel = Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * TAU * 0.8 + gira * lado; const q = r * (1 - i * 0.035); return [c[0] + cos(a) * q * lado, c[1] + sin(a) * q]; });
  const linha = [...curva(o, meio, fim, 9), ...anel.slice(1)];
  const perfil = (k) => (k < 0.1 ? misto(1.6, w, k / 0.1) : misto(w, 1.1, ((k - 0.1) / 0.9) ** 1.3));
  t.parte(fita(linha, perfil, (k, s) => { const b = (1 - abs(s)) * perfil(k); if (k > 0.86) return 'ա'; if (k > 0.66) return b < 1 ? 'գ' : 'բ'; if (b < 1.1) return k > 0.35 ? 'բ' : 'գ'; if (b < 2.1) return k > 0.3 ? 'գ' : 'դ'; return k > 0.5 ? 'դ' : k > 0.3 ? 'ե' : 'ω'; }), '', { tinta: 'K' });
}
/** Brasa solta: um ponto claro com a cauda para onde ela veio. */
const brasa = (t, x, y, dx, dy, c = 'աբգ') => { t.ponto(x - dx * 2, y - dy * 2, c[2]); t.ponto(x - dx, y - dy, c[1]); t.ponto(x, y, c[0]); };

// ---------------------------------------------------------------- A ave de frente

const PONTOS = new Map();
const anotar = (nome, o) => { PONTOS.set(nome, Object.fromEntries(Object.entries(o).map(([k, [x, y]]) => [k, [round(x - MEIO), round(y - CY)]]))); };
/** A cauda. vai: quanto a ponta foge para o lado; abre: quanto o leque se separa; curto: 1 é inteira. */
function cauda(t, em, e, { vai = 0, abre = 1, curto = 1, gira = 0 } = {}) {
  const q = (x, y) => { const k = max(0, y - 16) / 66; return em(x * (1 + (abre - 1) * k) + vai * k * k, 16 + (y - 16) * curto); };
  plumaAnel(t, q(-3, 18), q(-23, 26), q(-23, 60), 10 * e, 1, 4.4 * e, gira); plumaAnel(t, q(4, 18), q(22, 24), q(22, 54), 9 * e, -1, 4.2 * e, gira);
  chama(t, curva(q(-4, 30), q(-15, 52), q(-9, 80)), 5.4 * e); chama(t, curva(q(5, 30), q(15, 50), q(12, 74)), 5 * e);
  pena(t, q(-3, 18), q(-12, 40), q(-15, 64), 6.4 * e, { tom: 0 }); pena(t, q(4, 18), q(10, 38), q(15, 60), 6.4 * e, { tom: 0 }); pena(t, q(1, 16), q(-2, 46), q(3, 82), 7 * e, { tom: 1 });
}
/**
 * De frente, com a cabeça em perfil. x, y: do meio do quadro ao peito; g: giro do corpo; e: tamanho.
 * asas: [direita, esquerda], cada uma { a, b: ângulos do braço e do antebraço, ...o que asa() pede }; frente: as asas passam por cima do corpo.
 * cab: [x, y, giro]; peito: quanto ele incha; garras: [[x, y, giro], ...].
 */
function deFrente(t, nome, { x = 0, y = 0, g = 0, e = 1, asas, cab = [9, -45, 0.2], pesc = [-12, -34], cabeca = {}, rabo = {}, garras = [[-10, 30, 0.1], [13, 28, -0.1]], peito = 1, calor = 0.75, frente = false, semCauda = false }) {
  const o = [MEIO + x, CY + y]; const em = eixo(o, g, e);
  const abrir = (m, i) => {
    const lado = i ? -1 : 1; const [bx, l0, l1] = i ? [[-8, -7], 20.6, 14.4] : [[8, -8], 19, 14.2]; const { a, b, l = i ? 49 : 46, w = i ? 7.4 : 6.8, ...resto } = m;
    const rumo = (n) => { const c = cos(n) * lado; const s = sin(n); return [c * cos(g) - s * sin(g), c * sin(g) + s * cos(g)]; };
    const j = [bx[0] + cos(a) * l0 * lado, bx[1] + sin(a) * l0]; const p = [j[0] + cos(b) * l1 * lado, j[1] + sin(b) * l1];
    asa(t, em(...bx), em(...j), em(...p), rumo, { ...resto, l: l * e, w: w * e });
  };
  if (!semCauda) cauda(t, em, e, rabo);
  if (!frente) asas.forEach(abrir);
  garras.forEach(([gx, gy, gg], i) => garra(t, em(i ? 8 : -6, 17), em(gx, gy), gg + g, e));
  plumagem(t, [em(0, -14), em(0, 0), em(1, 14), em(1, 25)], (k) => (k < 0.4 ? misto(9, 13 * peito, k / 0.4) : misto(13 * peito, 5, (k - 0.4) / 0.6)) * e, 8 * e, calor);
  plumagem(t, curva(em(cab[0] - 1, cab[1] + 3), em(...pesc), em(1, -10), 6), (k) => misto(4, 8.4 * peito, k ** 1.4) * e, 7 * e, calor * 0.8);
  if (frente) asas.forEach(abrir);
  cabecaDaFenix(t, em(cab[0], cab[1]), g + cab[2], e, cabeca);
  if (nome) anotar(nome, { cabeca: em(cab[0] + 12, cab[1] + 3), peito: em(0, 2), garras: em(3, 32) });
}

/** Asas do voo. f: 0 no alto, PI embaixo. A mão atrasa em relação ao braço, e as pontas ficam para trás no ar: é isso que dá o peso. */
const bater = (f, esq) => {
  const braco = -cos(f); const mao = -cos(f - 0.75); const forca = sin(f); const recolhe = max(0, -forca);
  return { a: -0.3 + braco * 0.62 - (esq ? 0.02 : 0), b: -0.12 + mao * 0.78 + recolhe * 0.35, de: -0.58 + mao * 0.84 + recolhe * 0.3, ate: 0.88 + mao * 0.5 + recolhe * 0.12, dentro: 1.42 + mao * 0.14, l: (esq ? 49 : 46) * (1 - recolhe * 0.12), arco: 0.12 - forca * 0.26 };
};

// ---------------------------------------------------------------- A ave de lado: rasante e mergulho

/** O corpo é um eixo só, g. asas: 'dobradas' ou [longe, perto], cada uma { j, p (no eixo do corpo), ...o que asa() pede }; fogo: tamanho das línguas que ficam para trás. */
function deLado(t, nome, { x = 0, y = 0, g = 0, f = 0, asas = 'dobradas', fogo = 1, cab = [48, 0, -0.02], pesc = [32, -3], cabeca = {}, garras = null }) {
  const o = [MEIO + x, CY + y]; const em = eixo(o, g);
  const lingua = (a, b, c, d, r, i) => chama(t, emS(em, a, b, [c[0], c[1] + sin(f + i) * 3], [d[0] * fogo, d[1] + sin(f + i - 1) * 6]), r);
  if (fogo) {
    lingua([-20, -20], [-46, -32], [-66, -27], [-96, -33], 6, 0); lingua([-20, 22], [-44, 36], [-62, 31], [-92, 40], 6, 2);
    lingua([-16, -10], [-50, -20], [-74, -12], [-116, -19], 8, 4); lingua([-16, 10], [-48, 22], [-70, 15], [-110, 22], 8, 1); lingua([-20, 0], [-54, 6], [-80, 0], [-130, 2], 11, 3);
  } else { // no ar parado, a cauda de sempre
    plumaAnel(t, em(-24, -3), em(-48, -10 + sin(f) * 2), em(-74, -12 + sin(f) * 4), 8, -1, 4.2, 1.2); plumaAnel(t, em(-24, 4), em(-48, 14 + sin(f + 1) * 2), em(-70, 17 + sin(f + 1) * 4), 8, -1, 4.2, 1.9);
    chama(t, curva(em(-26, 0), em(-56, 5 + sin(f) * 3), em(-92, 2 + sin(f + 2) * 5)), 5.6);
  }
  pena(t, em(-16, -3), em(-40, -6), em(-72, -5 + sin(f) * 2), 6, { tom: 0 }); pena(t, em(-16, 3), em(-40, 7), em(-70, 8 + sin(f + 1) * 2), 6, { tom: 0 });
  const abrir = (m, perto) => { const { j, p, ...resto } = m; asa(t, em(perto ? 12 : 14, perto ? 5 : -6), em(...j), em(...p), (n) => { const c = -cos(n); const s = sin(n); return [c * cos(g) - s * sin(g), c * sin(g) + s * cos(g)]; }, { ...resto, escura: !perto, fio: true }); };
  if (asas === 'dobradas') asaDobrada(t, em, -1, f); else abrir(asas[0], false);
  if (garras) garras.forEach(([a, b], i) => garra(t, em(-8 + i * 7, 7), em(a, b), g + 0.5));
  plumagem(t, [em(24, 0), em(8, 0), em(-8, 0), em(-34, 0)], (k) => (k < 0.4 ? misto(6.4, 11, k / 0.4) : misto(11, 4, (k - 0.4) / 0.6)), 8);
  if (asas === 'dobradas') asaDobrada(t, em, 1, f + 1);
  plumagem(t, curva(em(cab[0] - 3, cab[1]), em(...pesc), em(15, 0), 5), (k) => misto(4.4, 8.6, k), 7, 0.6);
  if (asas !== 'dobradas') abrir(asas[1], true);
  cabecaDaFenix(t, em(cab[0], cab[1]), g + cab[2], 1, { crista: 'vento', fase: f, ...cabeca });
  if (nome) anotar(nome, { cabeca: em(cab[0] + 12, cab[1] + 3), peito: em(8, 0), garras: em(0, 14) });
}

// ---------------------------------------------------------------- O ovo

const RACHAS = [ // cada passo soma as suas às dos anteriores
  [[[35, 12], [31, 19], [38, 25]]],
  [[[38, 25], [34, 32], [41, 38]], [[38, 25], [45, 28]]],
  [[[41, 38], [37, 52]], [[45, 28], [48, 36]], [[34, 32], [26, 35], [21, 43]], [[41, 38], [46, 44]], [[26, 35], [27, 42]]],
  [[[31, 19], [23, 22], [19, 30]], [[21, 43], [24, 51], [31, 55]], [[46, 44], [44, 52]], [[45, 28], [47, 20]]],
];
/** Desenha o ovo com o canto do esboço (64 x 72) em (ox, oy). trinca: 0 a 3; pulso: 0 a 1; treme: giro da casca; sem: só o ninho; corte: a casca só existe abaixo desta altura. */
function ovo(t, ox, oy, { trinca = 0, pulso = 0, treme = 0, casca = true, corte = null }) {
  const L = (x, y) => [x + ox, y + oy]; const cabo = (p, r, cores) => t.parte(fita(p, () => r, (k, s, l) => cores[l > 0.2 ? 0 : 1]), '', { tinta: 'K' });
  const cabos = (l) => l.forEach(([a, b, c, k]) => cabo(curva(...[a, b, c].map(([x, y]) => L(x + 2, y + 10)), 9), 1.9, k ? ['8', '7'] : ['Ю', 'Я']));
  t.parte(elipse(...L(32, 60), 26, 6.4), 'էըթ', { tinta: 'K' });
  cabos([[[6, 46], [18, 36], [32, 41], 0], [[54, 45], [42, 35], [28, 41], 1]]);
  if (casca) {
    const inchar = 1 + pulso * 0.035; const [cx, cy] = L(32, 36); const pe = cy + 24; const rx = 18 * inchar; const ry = 24 * inchar; const [co, se] = [cos(treme), sin(treme)];
    const linhas = RACHAS.slice(0, trinca + 1).flatMap((l, i) => l.map((p) => ({ p: p.map(([x, y]) => [x - 32, y - 36]), fina: i === trinca && trinca < 3 ? 0.25 : 0 })));
    const longe = (x, y) => { let d = 99; for (const { p, fina } of linhas) for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]]; const dx = b[0] - a[0]; const dy = b[1] - a[1]; const k = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); d = min(d, hypot(x - a[0] - dx * k, y - a[1] - dy * k) + fina); } return d; };
    const luz = pulso * 0.55 + (trinca === 3 ? 0.35 : 0); const borda = pulso > 0.7 ? 'բ' : pulso > 0.3 ? 'գ' : 'դ';
    t.parte(Object.assign((px, py) => {
      const qx = px - cx; const qy = py - pe; const x = qx * co + qy * se; const y = -qx * se + qy * co + 24; // gira em cima do ninho
      if (corte && y < corte(x)) return null;
      const v = (y + (ry - 24)) / ry; if (abs(v) > 1) return null; const m = rx * sqrt(1 - v * v) * (1 + v * 0.17); const u = x / m; if (abs(u) > 1) return null;
      const d = longe(x, y) - luz; if (d < 0.62) return 'ա'; if (d < 1.2) return 'բ'; if (d < 1.9) return 'գ'; if (d < 2.8 + pulso) return 'ե';
      if (corte && y < corte(x) + 1.6) return 'բ';
      const b = hypot(u + 0.46, v + 0.46); const beira = 1 - hypot(u, v * 0.98);
      if (beira < 0.075) return borda; // o fio claro que a separa do chão do vulcão acende junto com o pulso
      return b < 0.13 ? 'V' : b < 0.26 ? 'τ' : b < 0.5 ? 'υ' : b < 0.92 ? (pulso > 0.7 && b > 0.74 ? 'υ' : 'ω') : beira < 0.17 && u > 0 ? 'υ' : pulso > 0.7 && v > 0.35 ? 'ե' : 'X';
    }, { caixa: [cx - 24, cy - 28, cx + 24, pe + 2] }), '', { tinta: 'K' });
    if (!corte) { const alto = 7 + trinca * 2.4 + pulso * 4; const s = treme * -24; chama(t, curva(L(35 + s, 14), L(31 + s - pulso * 2, 14 - alto * 0.5), L(36 + s + pulso * 2, 14 - alto)), 2.2 + trinca * 0.4 + pulso * 0.5); }
  }
  cabos([[[4, 50], [16, 41], [34, 50], 1], [[56, 50], [46, 40], [24, 49], 0], [[8, 54], [28, 44], [52, 53], 0], [[3, 47], [20, 58], [44, 52], 0], [[57, 47], [42, 58], [16, 53], 1]]);
  for (const [a, b, c] of [[[6, 60], [2, 56], [5, 50]], [[58, 60], [62, 55], [58, 49]]]) cabo(curva(L(...a), L(...b), L(...c), 5), 1.3, ['Ю', 'Я']);
  for (const [x, y, rx, ry] of [[16, 65, 8, 2.6], [34, 66, 9, 2.6], [50, 65, 7, 2.4]]) t.parte(elipse(...L(x, y), rx, ry), 'զէը', { tinta: 'K', cortes: [0.3, -0.4] });
  for (const [x, y] of [[14, 63], [27, 65], [39, 64], [51, 64]]) { t.ponto(...L(x, y), pulso > 0.5 ? 'ա' : 'բ'); t.ponto(...L(x + 1, y), 'գ'); }
}
const NINHO = [MEIO - 32, CHAO - 64];
/** Caco da casca, com o fio aceso por dentro. */
const caco = (t, x, y, g, r) => { const em = eixo([x, y], g); t.parte(poligono([em(-r, r * 0.3), em(-r * 0.4, -r * 0.7), em(r * 0.7, -r * 0.6), em(r, r * 0.5), em(0, r * 0.7)], (px, py) => { const v = -(px - x) * sin(g) + (py - y) * cos(g); return v > r * 0.22 ? 'բ' : v > -r * 0.2 ? 'ω' : 'υ'; }), '', { tinta: 'K' }); };

// ---------------------------------------------------------------- As poses

const POSES = {};
for (let i = 0; i < 8; i++) {
  const f = (i / 8) * TAU;
  POSES[`anda_${i}`] = (t, n) => deFrente(t, n, {
    y: 6 * cos(f - 0.7), x: -1, g: 0.05 * sin(f), asas: [bater(f), bater(f, true)], cab: [9, -45 - 2 * cos(f - 1.2), 0.2 - 0.06 * cos(f - 1)], cabeca: { fase: f },
    rabo: { vai: 5 * sin(f - 1.1), abre: 1 + 0.16 * sin(f + 0.4), curto: 1 - 0.05 * cos(f - 0.7), gira: 0.25 * sin(f - 1.6) }, garras: [[-10, 30 + 1.4 * cos(f), 0.1], [13, 28 + 1.4 * cos(f), -0.1]],
  });
}
for (let i = 0; i < 2; i++) {
  const s = i ? 1 : -1;
  // Recua: o corpo empina, as duas asas se juntam no alto e as garras vão à frente
  POSES[`rasante2_aviso_${i}`] = (t, n) => deLado(t, n, { x: -4, y: 14 + s * 0.6, g: -0.62, f: i * 2, fogo: 0, asas: [
    { j: [13, -24], p: [2, -38], de: -1.12 - s * 0.03, ate: -0.4, dentro: -0.1, l: 46, w: 6.6 }, { j: [2, -10], p: [-8, -24], de: -0.92 + s * 0.03, ate: -0.2, dentro: 0.2, l: 46, w: 7 }],
  cab: [40, 8, 0.75], pesc: [36, -6], garras: [[6, 26], [19, 25]] });
  // Fechada nas próprias asas: um casulo de penas, com as pontas acesas
  POSES[`penas_aviso_${i}`] = (t, n) => deFrente(t, n, { y: 4, frente: true, peito: 0.9 + i * 0.04, asas: [
    { a: -0.35, b: 1.9, de: 1.72 - s * 0.03, ate: 2.05, dentro: 1.75, l: 50 + i * 2, w: 7.4, arco: -0.1, calor: 1.3 }, { a: -0.35, b: 1.9, de: 1.66 - s * 0.03, ate: 1.98, dentro: 1.7, l: 52 + i * 2, w: 7.8, arco: -0.1, calor: 1.3 }],
  cab: [5, -30, 0.62], pesc: [-10, -26], cabeca: { fase: i * 2, forca: 0.8 }, rabo: { abre: 0.8, curto: 0.9 } });
  // De ponta-cabeça, parada no ar: já se vê para onde ela vai
  POSES[`mergulho3_aviso_${i}`] = (t, n) => deLado(t, n, { x: -6, y: 6 + s * 0.6, g: 1.22, f: i * 2, fogo: 0, asas: [
    { j: [24, -20], p: [14, -34], de: -0.62 - s * 0.03, ate: 0.02, dentro: 0.1, l: 50, w: 6.8 }, { j: [24, 18], p: [14, 32], de: 0.62 + s * 0.03, ate: -0.02, dentro: -0.1, l: 50, w: 7 }], cab: [46, -2, -0.3], pesc: [34, 3] });
  // Peito cheio, cabeça para trás, asas baixas
  POSES[`grito_aviso_${i}`] = (t, n) => deFrente(t, n, { y: 2 + s * 0.6, x: -3, g: -0.16, peito: 1.2 + i * 0.07, calor: 1, asas: [
    { a: 0.1, b: 0.75, de: 0.62 + s * 0.03, ate: 1.5, dentro: 1.62, arco: 0.26 }, { a: 0.1, b: 0.75, de: 0.66 + s * 0.03, ate: 1.52, dentro: 1.64, arco: 0.26 }],
  cab: [-4, -45, -0.75], pesc: [-6, -30], cabeca: { fase: i * 2, forca: 0.85 }, rabo: { abre: 0.8, vai: -4 } });
}
for (let i = 0; i < 3; i++) {
  const f = (i / 3) * TAU;
  POSES[`rasante2_${i}`] = (t, n) => deLado(t, n, { x: 8, y: 2 + sin(f), g: 0.08, f, fogo: 0, asas: [
    { j: [8, -24], p: [-6, -40], de: -0.8 + 0.05 * sin(f), ate: -0.12, dentro: 0.02, l: 52, w: 6.8, arco: -0.12 }, { j: [8, 22], p: [-5, 38], de: 0.8 - 0.05 * sin(f + 1), ate: 0.14, dentro: 0, l: 54, w: 7.4, arco: 0.12 }], garras: null });
  POSES[`mergulho3_${i}`] = (t, n) => deLado(t, n, { x: 14, y: 10, g: 0.6, f });
  // Abre de uma vez: as penas acesas saem voando dela
  const k = [0.55, 1, 0.92][i];
  POSES[`penas_${i}`] = (t, n) => {
    deFrente(t, n, { y: -2 + i * 2, asas: [0, 1].map((e) => ({ a: misto(0.2, -0.08, k), b: misto(0.6, 0, k), de: misto(0.5, -0.5, k), ate: misto(1.4, 0.95, k), dentro: 1.4, l: (e ? 50 : 47) * misto(0.9, 1.04, k), arco: [-0.3, -0.12, 0.1][i], calor: 1.35 })), cab: [10, -46, 0.02], cabeca: { crista: 'leque', fase: f, forca: 0.86 }, rabo: { abre: 1.3 }, calor: 1 });
    for (let q = 0; q < [0, 7, 6][i]; q++) { const a = i === 1 ? -PI * (0.1 + (q / 6) * 0.8) : -PI * (0.05 + (q / 5) * 0.9); const r = i === 1 ? 58 : 73; const c = [MEIO + cos(a) * r * 1.2, CY - 6 + sin(a) * r]; const d = [cos(a) * 11, sin(a) * 11]; pena(t, [c[0] - d[0], c[1] - d[1]], c, [c[0] + d[0], c[1] + d[1]], 3.8, { tom: 2, de: 0, n: 2 }); }
  };
  POSES[`grito_${i}`] = (t, n) => deFrente(t, n, { x: -8 + (i === 1 ? 1 : 0), y: 6, g: 0.2, peito: 1.04, calor: 1, asas: [0, 1].map((e) => ({ a: e ? -0.75 : -1.2, b: e ? -1 : -1.45, de: (e ? -1.45 : -1.9) + 0.06 * sin(f), ate: e ? 0 : -0.5, dentro: e ? 0.9 : 0.4, l: 45, arco: -0.06 + 0.08 * sin(f), calor: 1.2 })),
    cab: [30, -31, -0.3 + 0.05 * sin(f)], pesc: [6, -36], cabeca: { crista: 'leque', fase: f * 1.0, boca: 1, forca: 1 + 0.05 * sin(f) }, rabo: { abre: 1.35, vai: -6 }, garras: [[-12, 30, 0.3], [15, 26, -0.4]] });
}

for (let i = 0; i < 3; i++) {
  const f = (i / 3) * TAU; const a = 0.24 * sin(f);
  // O bico entrou na pedra: ela puxa, e as asas batem sem acertar o ritmo
  POSES[`presa_${i}`] = (t, n) => {
    deLado(t, n, { x: -18 - cos(f), y: -8 - sin(f), g: 1.02, f, fogo: 0, asas: [
      { j: [14, -26], p: [2, -38], de: -0.95 + a, ate: -0.15 + a, dentro: 0.05, l: 46, w: 6.6 }, { j: [16, 22], p: [4, 36], de: 0.95 + a, ate: 0.2 + a, dentro: 0, l: 46, w: 7 }],
    cab: [46, 0, 0.12], pesc: [32, 3 * sin(f)], cabeca: { olho: false, forca: 0.75 } });
    const [x, y] = [MEIO + 14, CHAO]; // a pedra que ela levantou esconde o bico
    for (const [u, v, r, h] of [[-9, 0, 6, 9], [8, 0, 7, 10], [0, 3, 7, 7], [-17, 3, 4, 5], [17, 3, 4, 5]]) t.parte(poligono([[x + u - r, y + v + 1], [x + u - r * 0.5, y + v - h * 0.8], [x + u + r * 0.3, y + v - h], [x + u + r, y + v + 1]], (px) => (px - x - u) * -0.16), 'զէը', { tinta: 'K' });
    for (const [u, v] of [[-24, -10 - i * 4], [22, -14 - i * 3], [4, -20 - i * 5]]) t.parte(elipse(x + u, y + v, 1.8, 1.6), 'զէը', { tinta: 'K' });
  };
}

const FOGO = { X: 'ե', ω: 'դ', υ: 'գ', τ: 'բ' }; // recém-nascida, ela ainda é toda brasa
const MORNA = { X: 'X', ω: 'ե', υ: 'դ', τ: 'գ' };
/** Coluna de fogo que sai do ninho. */
const labareda = (t, x, y, alto, largo, f) => { for (const [d, k, i] of [[-1, 0.62, 0], [1, 0.66, 1], [-0.45, 0.86, 2], [0.45, 0.8, 3], [0, 1, 4]]) { const v = sin(f + i * 2) * 5; chama(t, curva([x + d * largo, y], [x + d * largo * 1.5 - v, y - alto * k * 0.5], [x + d * largo * 0.5 + v, y - alto * k]), largo * 0.55); } };
Object.assign(POSES, {
  nasce_0(t) { ovo(t, ...NINHO, { trinca: 3, pulso: 1, corte: (x) => -8 + sin(x * 0.9) * 3.4 }); labareda(t, MEIO, CHAO - 34, 62, 9, 1); for (const [x, y, g, r] of [[-26, -58, 0.6, 7], [24, -64, -0.7, 7], [-10, -92, 2, 5], [14, -98, 1, 4]]) caco(t, MEIO + x, CHAO + y, g, r); ninhoPorCima(t); },
  nasce_1(t) { ovo(t, ...NINHO, { trinca: 3, pulso: 1, corte: (x) => 4 + sin(x * 0.9) * 3 }); labareda(t, MEIO, CHAO - 26, 74, 13, 3); const c = new Tela(LARGURA, ALTURA); deFrente(c, null, { y: -8, e: 0.62, semCauda: true, garras: [], asas: [0, 1].map(() => ({ a: -1.05, b: -1.25, de: -1.6, ate: -0.5, dentro: 0.4, arco: 0.1 })), cab: [8, -44, -0.2], cabeca: { boca: 0.7, forca: 0.9 } }); colar(t, trocarCores(c.m, FOGO)); for (const [x, y, g, r] of [[-46, -40, 1.2, 7], [44, -46, -1.3, 7], [-34, -96, 2.4, 5], [36, -104, 1.6, 4]]) caco(t, MEIO + x, CHAO + y, g, r); ninhoPorCima(t); },
  nasce_2(t) { ovo(t, ...NINHO, { casca: false, pulso: 1 }); const c = new Tela(LARGURA, ALTURA); deFrente(c, null, { y: -8, e: 0.82, asas: [0, 1].map(() => ({ a: -0.8, b: -0.9, de: -1.45, ate: 0.1, dentro: 1, arco: 0.2 })), cab: [9, -45, -0.1], cabeca: { boca: 0.8 }, rabo: { curto: 0.42, abre: 0.7 } }); colar(t, trocarCores(c.m, MORNA)); labareda(t, MEIO, CHAO - 8, 40, 14, 5); ninhoPorCima(t); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; brasa(t, MEIO + cos(a) * (50 + (i % 3) * 12), CY + 24 - abs(sin(a)) * 50, cos(a), -abs(sin(a))); } },
  nasce_3(t, n) { deFrente(t, n, { y: -2, asas: [0, 1].map((e) => ({ a: -0.45, b: -0.3, de: -1.08, ate: 0.68, dentro: 1.38, l: e ? 50 : 47, arco: -0.12, calor: 1.3 })), cab: [10, -46, -0.05], cabeca: { crista: 'leque', boca: 0.9, forca: 0.9 }, rabo: { abre: 1.2 }, calor: 1 }); for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.2; brasa(t, MEIO + cos(a) * (76 + (i % 3) * 9), CY + 6 + sin(a) * 68, cos(a), sin(a)); } },
  // Ferida e inteira: é este quadro que fica na tela na queda do guardião
  morte_0(t, n) { deFrente(t, n, { y: 2, x: -2, g: -0.12, asas: [{ a: -0.62, b: -0.2, de: -0.85, ate: 0.75, dentro: 1.4, arco: 0.3 }, { a: -0.5, b: 0.1, de: -0.6, ate: 0.95, dentro: 1.45, arco: 0.3 }], cab: [4, -46, -0.5], pesc: [-12, -34], cabeca: { boca: 0.9, fase: 2 }, rabo: { vai: 6, abre: 1.1, gira: 0.3 }, garras: [[-13, 29, 0.5], [15, 25, -0.5]] }); },
  morte_1(t, n) { deFrente(t, n, { y: 24, x: 2, g: 0.34, asas: [{ a: -0.95, b: -1.2, de: -1.62, ate: -0.2, dentro: 0.7, l: 42, arco: 0.35 }, { a: -0.9, b: -1.1, de: -1.5, ate: -0.1, dentro: 0.8, l: 44, arco: 0.35 }], cab: [17, -32, 0.9], pesc: [4, -36], cabeca: { olho: false, fase: 1, forca: 0.7 }, rabo: { vai: -10, curto: 0.72, abre: 0.8 }, calor: 0.55 }); },
  morte_2(t) { caida(t); },
  morte_3(t) { cinzas(t, 0); },
  morte_4(t) { cinzas(t, 1); },
});
function colar(t, m) { m.forEach((l, y) => l.forEach((c, x) => { if (c !== '.') t.m[y][x] = c; })); }
/** Os cabos da frente do ninho, por cima do fogo. */
function ninhoPorCima(t) {
  const [ox, oy] = NINHO; const cabo = (a, b, c, cores) => t.parte(fita(curva(...[a, b, c].map(([x, y]) => [x + ox + 2, y + oy + 10]), 9), () => 1.9, (k, s, l) => cores[l > 0.2 ? 0 : 1]), '', { tinta: 'K' });
  cabo([8, 54], [28, 44], [52, 53], ['Ю', 'Я']); cabo([3, 47], [20, 58], [44, 52], ['Ю', 'Я']); cabo([57, 47], [42, 58], [16, 53], ['8', '7']);
}
/** No chão: as asas cobrem o corpo e a cabeça descansa em cima delas. */
function caida(t) {
  const em = eixo([MEIO, CHAO - 12]); const sol = (lado) => (n) => [cos(n) * lado, sin(n) * 0.5];
  plumaAnel(t, em(-16, 2), em(-40, -10), em(-58, 2), 7, -1, 4, 0.4); chama(t, curva(em(-14, 4), em(-40, 8), em(-66, -2)), 4.4, { frio: 0.3 });
  asa(t, em(-4, -8), em(-20, -20), em(-38, -14), sol(-1), { de: -0.1, ate: 0.95, dentro: 1.4, l: 44, w: 7, calor: 0.8 });
  plumagem(t, [em(-14, -2), em(0, -8), em(14, -8), em(24, -4)], (k) => 9 + sin(k * PI) * 5, 8, 0.6);
  asa(t, em(6, -8), em(22, -18), em(38, -10), sol(1), { de: 0, ate: 1, dentro: 1.5, l: 42, w: 6.8, calor: 0.8 });
  plumagem(t, curva(em(34, -14), em(24, -28), em(8, -12), 6), (k) => misto(4, 8, k), 7, 0.5);
  cabecaDaFenix(t, em(38, -12), 0.5, 1, { olho: false, forca: 0.55, fase: 2 });
  for (const [x, y] of [[-30, -34], [-8, -40], [20, -38], [48, -30], [-50, -24]]) brasa(t, MEIO + x, CHAO + y, 0.4, -1);
}
/** Sobra um monte de cinza com uma pena em pé e o anel aceso: a que não termina. */
function cinzas(t, q) {
  const alto = q ? 11 : 20; const R = q ? 34 : 42;
  t.parte(Object.assign((x, y) => { const u = (x - MEIO) / R; if (abs(u) > 1) return null; const topo = CHAO - 2 - (1 - u * u) * alto * (1 + sin(x * 0.31) * 0.16 + sin(x * 0.13 + 1) * 0.12); if (y < topo || y > CHAO + 3 * sqrt(1 - u * u)) return null; const v = sin(x * 0.23 + sin(y * 0.5) * 1.8); const d = y - topo; return d < 1.6 ? 'զ' : v > 0.72 && d > 4 && !q ? (v > 0.92 ? 'բ' : 'դ') : d < 5 + v * 2 ? 'է' : 'ը'; }, { caixa: [MEIO - R, CHAO - alto * 1.4 - 2, MEIO + R, CHAO + 4] }), '', { tinta: 'K' });
  const pe = (x, y, a, l, op) => pena(t, [MEIO + x, CHAO + y], [MEIO + x + sin(a) * l * 0.5 - 1.5, CHAO + y - cos(a) * l * 0.5], [MEIO + x + sin(a) * l, CHAO + y - cos(a) * l], 5, op);
  if (!q) { pe(-14, -10, -0.7, 30, { tom: 0 }); pe(16, -10, 0.75, 32, { tom: 0 }); pe(26, -4, 1.2, 26, { tom: 1 }); }
  pe(-24, -2, -1.15, 26, { tom: 1, brasa: q ? 0.7 : 1 }); pe(2, -alto + 4, 0.16, q ? 26 : 36, { tom: 1, brasa: q ? 0.8 : 1 });
  plumaAnel(t, [MEIO + 14, CHAO - 5], [MEIO + 26, CHAO - 14], [MEIO + 40, CHAO - 8], 6, -1, 3.2, 0.6);
  for (const [x, y] of q ? [[-10, -26], [8, -46], [18, -30]] : [[-28, -36], [-10, -52], [12, -58], [30, -42], [4, -70], [-20, -66]]) brasa(t, MEIO + x, CHAO + y, 0.4, -1);
}

// ---------------------------------------------------------------- Peças soltas

/** A pena que cai: gira e mostra ora a face, ora o fio. */
function penaSolta(i) {
  const t = new Tela(26, 26); const a = [-0.5, 0.1, 0.62, 0.1][i]; const w = [4.2, 3, 4.2, 2.4][i]; const c = [13, 13]; const d = [sin(a) * 10.5, cos(a) * 10.5]; const v = [-3, 2, 3, -2][i];
  pena(t, [c[0] - d[0], c[1] - d[1]], [c[0] + v, c[1]], [c[0] + d[0], c[1] + d[1]], w, { tom: i % 2 ? 0 : 1, de: 0, brasa: 1.1, n: 6 }); return acabar(t.m);
}
/** A pena fincada no chão, ainda quente. */
function penaCravada(i) {
  const t = new Tela(20, 30); pena(t, [10, 27], [8.4, 15], [11.6, 4], 4, { tom: 1, de: 0, brasa: 1.1 }); t.parte(elipse(10, 27, 5, 1.7), i ? 'գդե' : 'բգդ', { tinta: 'K' });
  acabar(t.m); return sombrearChao(t.m, [10, 27.4, 8, 2]);
}
/** Fogo negro: a língua é carvão por dentro e laranja na beira, o contrário do fogo dos heróis. forca: 0 a 1. */
function fogoNegro(f, forca = 1) {
  const t = new Tela(30, 34); const chao = 29;
  t.parte(elipse(15, chao, 12.5 * misto(0.6, 1, forca), 3.6), (forca > 0.5 ? 'դեե' : 'եթթ'), { tinta: 'K' });
  for (const [x, a, w, i] of [[8.4, 15, 4, 0], [21.6, 16, 4.2, 1], [15, 24, 5.4, 2]]) {
    const alto = a * forca * (0.86 + 0.16 * sin(f + i * 2.1)); const v = 4.6 * sin(f + i * 1.7); const r = w * misto(0.6, 1, forca); const perfil = (k) => r * min(1, 0.62 + k * 2) * (1 - k) ** 0.8 + 0.35;
    t.parte(fita(curva([x, chao], [x - v, chao - alto * 0.55], [x + v, chao - alto], 6), perfil, (k, s) => { const b = (1 - abs(s)) * perfil(k); return k > 0.86 ? 'ա' : b < 1.1 ? (k > 0.2 ? 'բ' : 'գ') : b < 2 ? (k > 0.55 ? 'գ' : 'դ') : k > 0.6 ? 'ե' : 'X'; }), '', { tinta: 'K' });
  }
  return acabar(t.m);
}
/** A sombra no chão, vista de cima: corpo, asas e cauda. */
function sombra(fechada) {
  const t = new Tela(120, 26); const L = fechada ? 26 : 56;
  t.parte(elipse(60, 13, fechada ? 24 : 18, 8), '___'); for (const s of [-1, 1]) t.parte(poligono([[60, 6], [60 + s * L * 0.6, 4], [60 + s * L, 12], [60 + s * L * 0.7, 18], [60, 20]]), '___');
  return t.m;
}

const NO_CHAO = { presa_0: [34, 5], presa_1: [34, 5], presa_2: [34, 5], nasce_0: [30, 5], nasce_1: [30, 5], nasce_2: [30, 5], morte_2: [62, 8], morte_3: [44, 5], morte_4: [36, 4] };

/** Onde estão a cabeça, o peito e as garras em cada quadro, na escala 1 e sem espelhar. O mesmo objeto a cada chamada; null se o quadro não tem corpo. */
export function fenixEm(quadro) {
  if (PONTOS.has(quadro)) return PONTOS.get(quadro);
  const pose = POSES[quadro?.slice(6)]; if (pose && quadro.startsWith('fenix_')) pose(new Tela(LARGURA, ALTURA), quadro); // o operário desenhou em outra linha: aqui só se quer a conta
  if (!PONTOS.has(quadro)) PONTOS.set(quadro, null);
  return PONTOS.get(quadro);
}

export function quadrosDaFenix() {
  const d = {};
  for (const [nome, pose] of Object.entries(POSES)) {
    const t = new Tela(LARGURA, ALTURA); pose(t, `fenix_${nome}`); acabar(t.m);
    d[`fenix_${nome}`] = NO_CHAO[nome] ? sombrearChao(t.m, [MEIO, CHAO + 2, ...NO_CHAO[nome]]) : t.m;
  }
  for (let trinca = 0; trinca < 4; trinca++) for (let p = 0; p < 4; p++) {
    const t = new Tela(LARGURA, ALTURA); ovo(t, ...NINHO, { trinca, pulso: [0, 0.45, 1, 0.65][p], treme: [0, 0, 0.02, 0.05][trinca] * [0, 1, 0, -1][p] }); acabar(t.m);
    d[`fenix_ovo_${trinca}_${p}`] = sombrearChao(t.m, [MEIO, CHAO + 2, 30, 5]); if (!p) d[`fenix_ovo_${trinca}`] = d[`fenix_ovo_${trinca}_0`];
  }
  for (let i = 0; i < 4; i++) { d[`fenix_pena_${i}`] = penaSolta(i); d[`fenix_fogo_${i}`] = fogoNegro((i / 4) * TAU); }
  for (let i = 0; i < 2; i++) { d[`fenix_fincada_${i}`] = penaCravada(i); d[`fenix_fogo_nasce_${i}`] = fogoNegro(i * 2, [0.35, 0.7][i]); d[`fenix_fogo_some_${i}`] = fogoNegro(i * 2 + 1, [0.55, 0.22][i]); d[`fenix_sombra_${i}`] = sombra(i === 1); }
  return d;
}
