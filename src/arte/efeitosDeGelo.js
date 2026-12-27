// Texturas soltas das Geleiras: pistas, faixas do Degelo, ilhas partidas e o vulto da Serpente.
// Tudo aqui é chão: azul e claro, nunca rosa. As faixas se repetem na horizontal e correm para a direita.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { semente } from './pisos.js';

const { sin, cos, abs, hypot, atan2, max, min, PI, floor } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const FAIXA = 128; const ALTO = 70;
const volta = TAU / FAIXA; // uma onda inteira por textura: múltiplos inteiros emendam sozinhos

const BORDA = '#c4e4f4'; const BORDA2 = '#86b8d4'; const FUNDO = '#112740'; const TRINCA = '#3f7499';
const GELO = ['#18334f', '#1c3a58', '#204263']; const LUZ = ['#2a5274', '#2f5c82', '#4f86ac'];

/** Gelo com reflexos na diagonal. "passo" precisa dividir a largura para a textura emendar. */
function gelo(x, y, passo = 64) {
  const u = mod(x + y, passo); const onda = sin(x * volta * 2 + sin(y * 0.13)) + sin(y * 0.09 + 1);
  if (u < 5) return u < 1.5 ? LUZ[2] : LUZ[1];
  if (u > 8.5 && u < 10) return LUZ[0];
  return GELO[onda > 0.7 ? 2 : onda > -0.5 ? 1 : 0];
}

/** Linhas quebradas já em pontos: cada uma vira um conjunto "x,y" para o pintor consultar. */
function trincas(lista, l) {
  const pontos = new Set();
  for (const caminho of lista) for (let i = 1; i < caminho.length; i++) {
    const [x0, y0] = caminho[i - 1]; const [x1, y1] = caminho[i]; const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)));
    for (let k = 0; k <= n; k++) pontos.add(`${mod(floor(x0 + ((x1 - x0) * k) / n), l)},${floor(y0 + ((y1 - y0) * k) / n)}`);
  }
  return (x, y) => pontos.has(`${mod(floor(x), l)},${floor(y)}`);
}

/** Beira irregular da faixa: quanto o desenho entra, em px, neste x. */
const beira = (x, s) => 1.6 + sin(x * volta * 3 + s) * 0.9 + sin(x * volta * 7 + s * 2) * 0.6;

function pista(cena) {
  folha(cena, 'pista', 1, 160, 36, (_, dx, dy) => {
    const x = dx + 80; const fim = 80 - abs(dx);
    const meia = min(17.6 + sin(x * 0.21) * 0.7 - sin(x * 0.47) * 0.5, 4 + Math.sqrt(max(0, fim)) * 4.4 + sin(dy * 0.9) * 1.2); // pontas arredondadas
    const d = min(meia - abs(dy), fim - 0.5);
    if (d < 0) return null;
    if (d < 1.2) return BORDA;
    if (d < 2.2) return BORDA2;
    if (dy < 0 && d < 4.2) return FUNDO;
    // Riscos ao comprido: a pista foi aberta por um corpo que passou
    if (abs(abs(dy + sin(x * 0.05)) - 6) < 0.55 && mod(x * 1.7 + (dy > 0 ? 40 : 0), 74) < 48) return LUZ[2];
    return gelo(x, dy + 18, 40);
  });
}

function racha(cena) {
  const r = semente(5); const caminhos = [];
  for (const lado of [0, 1]) for (let i = 0; i < 8; i++) { // o gelo se abre das beiras para dentro
    const x = i * 16 + r() * 8; const y = lado ? 67 : 2; const s = lado ? -1 : 1;
    caminhos.push([[x, y], [x + 5 + r() * 6, y + s * (4 + r() * 5)], [x + 2 + r() * 10, y + s * (11 + r() * 8)]]);
    caminhos.push([[x, y], [x + 16, y + (r() - 0.5) * 3]]);
  }
  const risca = trincas(caminhos, FAIXA);
  folha(cena, 'faixa_racha', 1, FAIXA, ALTO, (_, dx, dy) => {
    const x = dx + 64; const y = dy + 35;
    const u = mod(x, 64) - 22 + abs(dy) * 0.9; // seta: aponta para onde a água vai correr
    if (abs(dy) < 13 && u > 0 && u < 9) return u > 7.6 || abs(dy) > 11.6 ? '#7fb6d8' : u < 1.4 ? '#9fd0ea' : P.w;
    if (abs(dy) < 14.6 && u > -1.6 && u < 10.6) return '#16304cc0';
    if (risca(x, y)) return '#dff4ff';
    if (risca(x, y - 1)) return '#0c1c30c0';
    return abs(dy) > 33.6 ? '#8fd0ee90' : '#2c5f8630';
  });
}

/** Água de uma faixa: corre para a direita quando quem usa anda com o tilePosition. "acesa": parada e brilhando, logo antes de congelar. */
function agua(cena, chave, acesa) {
  const TONS = acesa ? ['#276a92', '#3487ad', '#6cc4dc', '#dffaff'] : ['#1c4f74', '#27648a', '#3f8db2', '#c8f0fa'];
  folha(cena, chave, 1, FAIXA, ALTO, (_, dx, dy) => {
    const x = dx + 64; const y = dy + 35; const lado = dy < 0 ? 0 : 3; const d = 35 - abs(dy) - beira(x, lado);
    if (d < 0) return null;
    if (d < 1.4) return acesa ? '#ffffff' : TONS[3];
    if (d < 5 + sin(x * volta * 5 + lado) * 1.8) return sin(x * volta * 9 + y) > 0.35 ? TONS[3] : TONS[2]; // espuma na beira
    if (acesa) { // rede de luz, parada
      const a = sin(x * volta * 4 + sin(y * 0.2) * 1.6) + sin(y * 0.33 + sin(x * volta * 3) * 1.4);
      return abs(a) < 0.16 ? TONS[3] : abs(a) < 0.4 ? TONS[2] : a > 0 ? TONS[1] : TONS[0];
    }
    // Riscos compridos na direção da corrente, mais longos no meio
    const fila = floor(y / 5); const passo = mod(x + sin(fila * 7.3) * 60 + 200, 64); const longo = 16 + abs(sin(fila * 3.1)) * 26;
    const meio = abs(mod(y, 5) - 2.5 - sin(x * volta * 2 + fila) * 0.9);
    if (passo < longo && meio < 0.55 + (passo / longo) * 0.4) return passo > longo - 5 ? TONS[3] : TONS[2];
    return sin(x * volta * 2 + y * 0.16) + sin(y * 0.31 + 1) > 0.4 ? TONS[1] : TONS[0];
  });
}

function corredor(cena) {
  folha(cena, 'faixa_gelo', 1, FAIXA, ALTO, (_, dx, dy) => {
    const x = dx + 64; const y = dy + 35; const d = 35 - abs(dy) - beira(x, dy < 0 ? 0 : 3);
    if (d < 0) return null;
    if (d < 1.3) return BORDA;
    if (d < 2.4) return BORDA2;
    if (dy < 0 && d < 5) return FUNDO;
    // A corrente ficou presa no gelo: riscos claros ao comprido
    const fila = floor(y / 9); const passo = mod(x + sin(fila * 5.1) * 50 + 200, 64);
    if (passo < 30 && abs(mod(y, 9) - 4.5 - sin(x * volta * 2 + fila) * 1.1) < 0.6) return TRINCA;
    return gelo(x, y, 128);
  });
}

function ilhaPartida(cena) {
  const N = 9; const angulos = Array.from({ length: N }, (_, i) => (i / N) * TAU + sin(i * 5) * 0.2);
  const caminhos = angulos.map((a, i) => Array.from({ length: 6 }, (_, k) => { const q = k / 5; const b = a + sin(k * 2.6 + i) * 0.12 * (k > 0 ? 1 : 0); return [72 + cos(b) * 66 * q, 52 + sin(b) * 46 * q]; }));
  for (const q of [0.38, 0.7]) caminhos.push(...angulos.map((a, i) => { const b = angulos[(i + 1) % N] + (i === N - 1 ? TAU : 0); const s = q + sin(i * 3 + q * 9) * 0.07; return (i + floor(q * 10)) % 3 ? [[72 + cos(a) * 66 * s, 52 + sin(a) * 46 * s], [72 + cos(b) * 66 * (s + 0.05), 52 + sin(b) * 46 * (s + 0.05)]] : [[72, 52], [72, 52]]; }));
  const risca = trincas(caminhos, 144);
  folha(cena, 'ilha_partida', 1, 144, 104, (_, dx, dy) => {
    const x = dx + 72; const y = dy + 52; const a = atan2(dy / 48, dx / 68);
    const d = hypot(dx / 68, dy / 48) + sin(a * 7) * 0.012 + sin(a * 11 + 2) * 0.01;
    if (d > 1) return null;
    if (d > 0.965) return BORDA;
    if (d > 0.935) return BORDA2;
    if (risca(x, y)) return '#dff4ff';
    if (risca(x, y - 1) || risca(x - 1, y)) return FUNDO;
    // Placas soltas: cada pedaço reflete num tom, e restos de neve ficam na beira
    const placa = floor(mod(a, TAU) / (TAU / N)); const anel = d < 0.38 ? 0 : d < 0.7 ? 1 : 2;
    if (anel === 2 && sin(placa * 3.7) > 0.2 && d > 0.8 + sin(a * 23) * 0.05) return sin(x * 0.7 + y) > 0 ? '#707d9f' : '#657295';
    const u = mod(x + y + placa * 17, 46);
    if (u < 3) return LUZ[1];
    return ['#1c3a58', '#204263', '#27507a'][mod(placa * 2 + anel, 3)];
  });
}

function vulto(cena) {
  // Cabeça à direita, corpo em onda e barbatanas. As bordas somem em pontos, para parecer fundo.
  const PONTOS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  folha(cena, 'sombra_serpente', 1, 260, 56, (_, dx, dy) => {
    const x = dx + 130; const k = x / 260;
    const eixo = sin(k * 9.5) * 9 * (1 - k * 0.6);
    let meia = 3 + 12 * Math.sqrt(min(1, k / 0.6)) - max(0, k - 0.68) * 44; // o corpo engrossa até o peito e afina no pescoço
    if (k > 0.82) { const q = (k - 0.82) / 0.18; meia = 9 + sin(min(1, q * 1.9) * PI * 0.5) * 9 - max(0, q - 0.4) ** 1.4 * 33; } // cabeça larga atrás e fina no focinho
    for (const [em, tam] of [[0.66, 10], [0.36, 7]]) { const q = (em - k) / 0.1; if (q > 0 && q < 1) meia += tam * sin(q ** 1.5 * PI) * (abs(dy) % 5 < 3.6 ? 1 : 0.7); } // barbatanas viradas para trás
    if (k < 0.09) meia = 3 + (0.09 - k) * 130; // leque do rabo
    const d = 1 - abs(dy - eixo) / meia;
    if (!(d > 0)) return null;
    const px = floor(x); const py = floor(dy + 28);
    if (d * 2.6 < (PONTOS[(py % 4) * 4 + (px % 4)] + 0.5) / 16) return null;
    return d > 0.6 && k < 0.86 && sin(x * 0.42) > 0.1 ? '#103050' : '#050d1b'; // placas mais claras no dorso
  });
}

export function gerarEfeitosDeGelo(cena) {
  pista(cena);
  racha(cena);
  agua(cena, 'faixa_agua', false);
  agua(cena, 'faixa_brilha', true);
  corredor(cena);
  ilhaPartida(cena);
  vulto(cena);
}
