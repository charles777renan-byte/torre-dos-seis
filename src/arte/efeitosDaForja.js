// Texturas soltas da Forja: a explosão do barril, a Bigorna com o anel dela e as faíscas da Têmpera.
// Os tamanhos e a ordem dos quadros estão na lista do topo de forja.js. Lava e fogo são laranja e vinho; ouro claro é prêmio (Têmpera e Bigorna).
import { PALETA } from './paleta.js';
import { Tela, capsula, contornado, elipse, poligono, sombrear } from './boneco.js';
import { folha } from './efeitosDePoder.js';
import { estouroDaCentelha } from './efeitosDoVulcao.js';

const { sin, cos, abs, floor, max, min, sqrt, hypot, atan2, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const TINTO = { tinta: 'K' };
const COR = { ...PALETA, 1: '#fff0a02e', 2: '#ffb02e48', 3: '#5a1c22b0' }; // os números são véus de luz e de sombra

/** Pinta uma folha a partir de matrizes de letras, uma por quadro. */
function telas(cena, nome, quadros, l, a, montar) {
  const feitas = Array.from({ length: quadros }, (_, q) => montar(q));
  folha(cena, nome, quadros, l, a, (q, dx, dy) => COR[feitas[q][floor(dy + a / 2)][floor(dx + l / 2)]]);
}

/** Língua de fogo em gota. Contorno em vinho, e não em preto: no chão, várias juntas viram um fogo só. */
function lingua(t, x, y, alto, largo, vento, tinta = 'դ') {
  t.parte(Object.assign((px, py) => {
    const k = (y - py) / alto; if (k < 0 || k > 1) return null;
    const m = largo * sqrt(min(1, k * 4 + 0.3)) * (1 - k) ** 0.75; const u = abs(px - x - vento * k * k); if (u > m && u > 0.5) return null;
    return u < m * 0.5 && k < 0.46 ? 'ա' : u < m * 0.82 && k < 0.76 ? 'բ' : 'գ';
  }, { caixa: [x - largo - abs(vento) - 1, y - alto - 1, x + largo + abs(vento) + 1, y + 1] }), 'աբգ', tinta ? { tinta } : {});
}

// ---------------------------------------------------------------- Explosão do barril: raio 52 no quadro 2

function explosao(cena) {
  const TONS = ['#ffffff', PALETA.ա, PALETA.բ, PALETA.գ, PALETA.դ, PALETA.ե]; const RAIO = [26, 44, 52, 53, 53, 52, 50]; const FRIO = [-0.3, -0.12, 0.02, 0.2, 0.42, 0.64, 0.84];
  const ruido = (x, y, s) => (sin(x * 0.29 + s) + sin(y * 0.33 - s * 1.3) + sin((x + y) * 0.21 + s * 2.1) + sin((x - y) * 0.47 + s) * 0.6) / 3.6;
  // Tábuas e ferros de cada quadro: centro, giro e tamanho já prontos, porque a conta abaixo passa por cem mil pontos
  const lascas = RAIO.map((_, q) => (q === 0 || q === 6 ? [] : Array.from({ length: 9 }, (__, i) => {
    const a = (i / 9) * TAU + sin(i * 7) * 0.25; const r = (18 + q * 9.4 - q * q * 0.5) * (0.8 + (i % 3) * 0.12) + 4; const g = i * 2.1 + q * 0.9;
    return { x: cos(a) * r, y: sin(a) * r - sin((q / 6) * PI) * 5, c: cos(g), s: sin(g), l: 5 - q * 0.5, ferro: i % 3 === 0 };
  })));
  folha(cena, 'barril_explode', 7, 128, 128, (q, dx, dy) => {
    const d = sqrt(dx * dx + dy * dy); if (d > 62) return null; const a = atan2(dy, dx);
    // Tábuas e ferro voando por cima do fogo, até um pouco além dele
    for (const { x, y, c, s, l, ferro } of lascas[q]) {
      const u = dx - x; const v = dy - y; if (u > 6 || u < -6 || v > 6 || v < -6) continue;
      const p = abs(u * c + v * s); const n = u * -s + v * c;
      if (p < l && abs(n) < 1.6) return ferro ? PALETA.χ : n < 0 ? PALETA.ι : PALETA.κ; if (p < l + 1 && abs(n) < 2.6) return PALETA.K;
    }
    const R = RAIO[q]; const onda = q === 2 ? 0 : sin(a * 9 + q) * 1.2 + sin(a * 5 + q * 2) * 1.6; if (d > R + onda) return null;
    const k = d / R; const n = ruido(dx, dy, q * 0.5);
    if (q === 2 && d > 49) return d > 50.6 ? PALETA.ե : PALETA.ա; // no auge a beira é limpa: é ela que mostra até onde fere
    const furo = q < 3 ? -1 : [0.32, 0.6, 0.8, 0.93][q - 3]; if (k < furo + n * 0.3 * (q > 3 ? 1 : 0.5) || (q > 3 && n > 0.72 - (q - 3) * 0.24)) return null;
    const calor = k * 0.62 + FRIO[q] - n * 0.22; if (q > 3 && calor > 1.02) return n > 0 ? '#474058' : '#2b2639'; // fumaça
    return TONS[max(0, min(5, floor(calor * 5.4)))];
  });
}

// ---------------------------------------------------------------- Bigorna

/** Bigorna de ferro num bloco de rocha, com uma runa azul: azul é o que ajuda. */
function bigorna(q) {
  const t = new Tela(64, 64); const x = 31; const chao = 56; const acesa = q > 3 && q < 8; const usada = q === 8; const f = ((q % 4) / 4) * TAU;
  // Pedestal: bloco de rocha com um degrau
  const FERRO = acesa ? 'φχψ' : usada ? 'χψδ' : 'φχψ'; const ROCHA = usada ? 'էըթ' : 'զէը';
  t.parte((px, py) => (abs(px - x) < 20.4 && py > chao - 6 && py < chao + 1 ? (py < chao - 4 ? 1 : px > x + 12 ? -1 : 0) : null), ROCHA, TINTO);
  t.parte(poligono([[x - 16, chao - 19], [x + 16, chao - 19], [x + 17.6, chao - 5], [x - 17.6, chao - 5]], (px, py) => (py < chao - 15.6 ? 1 : px > x + 9 ? -1 : px < x - 14 ? 1 : 0)), ROCHA, TINTO);
  t.parte(capsula([x - 15, chao - 18], [x + 15, chao - 18], 1.6), ROCHA, TINTO);
  const runa = usada ? 'ըըը' : 'Aad'; const luz = !usada && (acesa || q === 1 || q === 2);
  t.parte(poligono([[x, chao - 14], [x + 4.4, chao - 10], [x, chao - 6], [x - 4.4, chao - 10]], (px, py) => (px + py < x + chao - 11 ? 1 : px + py < x + chao - 8 ? 0 : -1)), runa, TINTO); if (luz) t.parte(elipse(x - 0.4, chao - 10.4, 1.6, 1.6), 'www');
  for (const s of [-1, 1]) t.parte(capsula([x + s * 9, chao - 13], [x + s * 11.4, chao - 7], 0.6), acesa ? 'բբբ' : 'թթթ');
  // Bigorna: pé, cintura, mesa e bico
  const y = chao - 20; const lisa = (px) => (px < x - 5 ? 1 : px > x + 6 ? -1 : 0);
  t.parte(poligono([[x - 12, y], [x - 9, y - 4.6], [x + 9, y - 4.6], [x + 12, y]], (px, py) => (py < y - 3 ? 1 : lisa(px) < 0 ? -1 : 0)), FERRO, TINTO);
  t.parte((px, py) => { const v = (y - 4 - py) / 7; if (v < 0 || v > 1) return null; const m = 5 + (v - 0.45) ** 2 * 12; return abs(px - x) > m ? null : lisa(px); }, FERRO, TINTO);
  t.parte(poligono([[x + 11, y - 18], [x + 18, y - 17.4], [x + 24.6, y - 18.4], [x + 19, y - 12.4], [x + 11, y - 10]], (px, py) => (py < y - 16 ? 1 : py > y - 13.6 ? -1 : 0)), FERRO, TINTO); // bico
  t.parte(poligono([[x - 19, y - 18], [x + 13, y - 18], [x + 13, y - 10.4], [x - 11, y - 10.4], [x - 13, y - 13.4], [x - 19, y - 13.4]], (px, py) => (py < y - 15.8 ? 1 : py > y - 12 ? -1 : 0)), FERRO, TINTO);
  if (acesa) { // a mesa em brasa, com a chama correndo por cima
    t.parte((px, py) => (px > x - 18 && px < x + 20 - (py - y + 18) * 2 && py > y - 18 && py < y - 15 + sin(px * 0.8 + f) * 0.7 ? (py < y - 16.4 ? 0 : 1) : null), 'բաա');
    for (const [u, h, s] of [[-14, 7, 0], [-7, 10, 2], [1, 12, 4], [9, 9, 1], [16, 6, 3]]) lingua(t, x + u, y - 17, h * (0.86 + sin(f + s) * 0.24), 2.8, sin(f + s) * 1.6, 'K');
    for (let i = 0; i < 6; i++) { const k = mod(i / 6 + (q % 4) / 4, 1); t.ponto(x - 14 + i * 6.4 + sin(k * 5 + i) * 2, y - 24 - k * 11, k < 0.5 ? 'ա' : 'բ'); }
  } else if (!usada) { // parada: um brilho anda pela mesa e uma brasa sobe
    const u = [-13, -4, 5, 12][q]; t.parte(capsula([x + u, y - 17], [x + u + 4, y - 17], 0.9), 'www'); const k = q / 4; t.ponto(x + 6 - k * 4, y - 21 - k * 8, k < 0.5 ? 'ա' : 'բ'); t.ponto(x - 8 + k * 3, y - 22 - mod(k + 0.5, 1) * 8, 'բ');
  } else { t.parte(capsula([x - 4, y - 18], [x - 1, y - 14.4], 0.7), 'KKK'); t.parte(capsula([x - 1, y - 14.4], [x - 3.4, y - 11], 0.7), 'KKK'); for (const [a, b] of [[x + 15, chao - 1], [x - 22, chao]]) t.parte(elipse(a, b, 2.4, 1.8), 'էըթ', TINTO); } // rachada e fria
  return sombrear(contornado(t.m), x, chao + 1.4, 25, 3.4);
}
/** Brasas em roda no chão: doze, com a cauda virada para trás. Seis quadros levam cada uma ao lugar da seguinte. */
function anel(cena) {
  folha(cena, 'bigorna_anel', 6, 96, 72, (q, dx, dy) => {
    const a = mod(atan2(dy / 28, dx / 40), TAU); const d = (hypot(dx / 40, dy / 28) - 1) * 34; if (d > 3 || d < -8) return null;
    const passo = TAU / 12; const u = mod(a - (q / 6) * passo, passo) / passo; // 1 na cabeça da brasa
    const m = 0.5 + u * 1.5; if (u > 0.36 && abs(d) < m) return u > 0.88 ? '#ffffff' : u > 0.72 ? PALETA.ա : u > 0.54 ? PALETA.բ : PALETA.գ;
    if (u > 0.36 && abs(d) < m + 1) return '#12142aa0';
    return d < 0 ? (d > -4 ? '#ffb02e40' : '#ffb02e1e') : null;
  });
}

// ---------------------------------------------------------------- Têmpera

function tempera(cena) {
  telas(cena, 'tempera_faisca', 4, 13, 13, (q) => {
    const t = new Tela(13, 13); const c = 6.5;
    if (q === 3) { t.parte(poligono([[c, c - 3], [c + 3, c], [c, c + 3], [c - 3, c]], (x, y) => (x + y < 12 ? 1 : 0)), 'էըթ'); return contornado(t.m); } // brasa apagada
    const [l, m] = [[5.6, 3.4], [4.6, 4.2], [3.6, 5.2]][q];
    for (const [k, r] of [[0, l], [PI / 4, m * 0.72]]) for (let i = 0; i < 4; i++) { const a = k + i * PI / 2; t.parte(poligono([[c + cos(a) * r, c + sin(a) * r], [c + cos(a + PI / 2) * 1.6, c + sin(a + PI / 2) * 1.6], [c - cos(a + PI / 2) * 1.6, c - sin(a + PI / 2) * 1.6]], 0), k ? 'ձձձ' : 'հհհ'); }
    t.parte(elipse(c, c, 2.4, 2.4), 'YYY'); t.parte(elipse(c, c, 1.4, 1.4), 'www');
    return contornado(t.m);
  });
  telas(cena, 'tempera_pes', 4, 48, 24, (q) => {
    const t = new Tela(48, 24); const [X, Y] = [24, 14]; const f = (q / 4) * TAU;
    t.parte((x, y) => { const d = hypot((x - X) / 19, (y - Y) / 7.6); return d > 1 ? null : d > 0.88 ? (sin(atan2(y - Y, x - X) * 6 + f) > -0.3 ? 'հ' : 'ձ') : d > 0.76 ? '2' : '1'; }, 'հհհ');
    for (const [a, s] of [[0.2, 0], [1.2, 2], [2.1, 4], [3, 1], [4.1, 3], [5.2, 5]]) { const h = 5 + sin(f + s) * 2; lingua(t, X + cos(a) * 18, Y + sin(a) * 7 + 1, h, 1.6, sin(f + s), null); }
    return t.m;
  });
}

// ---------------------------------------------------------------- Peças: a chama do Cajado de Pavio e a poça do Manto de Fuligem

function pecas(cena) {
  // Ponta de corda acesa: a chama em cima, a corda torta embaixo.
  telas(cena, 'pavio_aceso', 4, 15, 19, (q) => {
    const t = new Tela(15, 19); const vento = [-0.8, 0.6, 1.2, -0.2][q];
    t.parte(capsula(7, 17, 7 + vento * 0.4, 11, 0.9, 0.9), 'ιικ');
    lingua(t, 7, 12, [10, 8.6, 9.6, 11][q], 3.4, vento, null);
    t.parte(elipse(7, 9.6, 1.4, 1.6), 'www');
    const m = contornado(t.m); const [x, y] = [[2, 3], [12, 5], [3, 7], [11, 2]][q]; m[y][x] = 'Y'; // faísca que salta
    return m;
  });
  // Poça de raio 44. A beira azulada diz que ela não fere você; a fuligem em volta a separa da lava do andar.
  folha(cena, 'poca_fuligem', 4, 98, 98, (q, dx, dy) => {
    const d = hypot(dx, dy); if (d > 48) return null; const a = atan2(dy, dx); const f = (q / 4) * TAU;
    const R = 43 + sin(a * 5 + 1) * 1 + sin(a * 9) * 0.7; if (d > R + 1.6) return null;
    if (d > R) return sin(a * 16) > -0.55 ? '#aee4ffd8' : null;
    if (d > R - 5 + sin(a * 11 + 2) * 1.4) return sin(a * 23 + d) > 0.4 ? '#474058' : '#2b2639';
    const n = sin(dx * 0.17 + f) + sin(dy * 0.21 - f) + sin((dx + dy) * 0.12 + 2) + sin((dx - dy) * 0.24 + f) * 0.6; const k = d / R;
    if (n > 1.75) return PALETA.ա; if (n > 1.2 - k * 0.2) return PALETA.բ; if (n > 0.35 - k * 0.4) return PALETA.գ;
    return n > -0.75 ? PALETA.դ : PALETA.ե;
  });
}

// ---------------------------------------------------------------- Entrega: o operário pinta enquanto o jogo abre, e a partida só copia os pontos

/** Todas as folhas em pontos: [{ solta, l, a, px, quadros }]. A cena de mentira só guarda o que "folha" pinta. */
export function pontosDaForja() {
  const feitas = [];
  const cena = { textures: { createCanvas(solta, l, a) {
    const f = { solta, l, a, px: null, quadros: [] }; feitas.push(f);
    return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (i) => { f.px = i.data; } }), add: (q, _, x, y, w, h) => f.quadros.push([q, x, y, w, h]), refresh() {} };
  } } };
  explosao(cena);
  telas(cena, 'bigorna', 9, 64, 64, bigorna);
  anel(cena);
  tempera(cena);
  pecas(cena);
  estouroDaCentelha(cena);
  return feitas;
}

let recebidas = null;
export const receberEfeitosDaForja = (lista) => { recebidas = lista; };

/** Cria as texturas uma vez só, no começo da primeira partida. Se o operário ainda não entregou, pinta aqui. */
export function gerarEfeitosDaForja(cena) {
  if (cena.textures.exists('barril_explode')) return;
  for (const { solta, l, a, px, quadros } of recebidas ?? pontosDaForja()) {
    const tex = cena.textures.createCanvas(solta, l, a); const ctx = tex.getContext(); const imagem = ctx.createImageData(l, a);
    imagem.data.set(px); ctx.putImageData(imagem, 0, 0);
    for (const [q, x, y, w, h] of quadros) tex.add(q, 0, x, y, w, h);
    tex.refresh();
  }
  recebidas = null;
}
