// Texturas soltas dos andares 7 e 8: a estrada e as fatias do sopro, o olho da Nevasca e as sombras que vêm do alto.
// Tudo aqui é chão ou sombra: azul e claro, nunca rosa. Os riscos do gelo vão sempre no sentido do sopro: é assim que se lê de onde ele veio.
import { folha } from './efeitosDePoder.js';

const { sin, cos, abs, hypot, atan2, floor, max, min, sqrt, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const acaso = (n) => mod(sin(n * 12.9898) * 43758.5453, 1);
const [GEADA, GEADA2, BRANCO] = ['#e4f6ff', '#a8d4ea', '#ffffff'];
const GELO = ['#1c3a58', '#204263', '#27507a']; const LUZ = ['#2f5c82', '#3f7499', '#6fa8cc'];

const REPETE = 112; // o meio da estrada: chao.js repete este pedaço, e as pontas ficam uma de cada lado
const PONTA = 24;

/** Riscos compridos, no sentido de x, um punhado por fila. "volta": de quanto em quanto eles se repetem. */
function risco(x, y, volta, grosso = 4) {
  const fila = floor(y / grosso); const passo = mod(x + acaso(fila) * volta, volta); const longo = volta * (0.24 + acaso(fila + 40) * 0.4);
  if (mod(y, grosso) >= 1 || passo > longo || acaso(fila + 9) > 0.72) return null;
  return passo > longo - volta * 0.05 ? LUZ[2] : acaso(fila + 20) > 0.5 ? LUZ[1] : LUZ[0];
}

function estrada(cena) {
  const k = TAU / REPETE; // ondas inteiras no pedaço do meio: ele emenda nele mesmo
  folha(cena, 'estrada', 1, 160, 48, (_, dx, dy) => {
    const x = dx + 80 - PONTA; const y = dy + 24; const dentro = min(dx + 80, 80 - dx); // distância até a ponta mais perto
    const beira = 1.4 + sin(x * k * 3 + (dy > 0 ? 2 : 0)) * 0.9 + sin(x * k * 7 + (dy > 0 ? 1 : 4)) * 0.6; // quanto a geada entra
    const meia = dentro < PONTA ? sqrt(max(0, 1 - ((PONTA - dentro) / PONTA) ** 2.4)) * 24 : 24; const d = meia - abs(dy);
    if (d <= 0) return null;
    if (d < beira) return GEADA;
    if (d < beira + 1.6) return GEADA2;
    if (d < beira + 5 && mod(floor(x) * 7 + floor(y) * 13, 11) === 0) return GEADA2; // cristais soltos junto da borda
    return risco(x, y, REPETE) ?? GELO[sin(x * k + y * 0.31) + sin(x * k * 2 - y * 0.52 + 1) + sin(y * 0.9) * 0.4 > 1 ? 2 : sin(x * k * 2 + y * 0.4 + 2) + sin(x * k - y * 0.66) > -0.9 ? 1 : 0];
  });
}

/** Uma fatia de 15 graus que aponta para a direita, com a ponta no meio da borda esquerda. Quadros: do meio, primeira e última. */
function fatia(cena) {
  const MEIA = PI / 24 + 0.004; // um fio a mais, para não abrir fresta entre duas fatias
  folha(cena, 'fatia_gelo', 3, 214, 60, (q, dx, dy) => {
    const x = dx + 107; const d = hypot(x, dy); const a = atan2(dy, x);
    if (d > 210 || abs(a) > MEIA) return null;
    const fora = 210 - d; const onda = 2.4 + sin(a * 60 + q) * 1.1 + sin(a * 23) * 0.8;
    const lado = q === 1 ? (a + MEIA) * d : q === 2 ? (MEIA - a) * d : 99; const entra = 1.6 + sin(d * 0.21) * 0.8 + sin(d * 0.47 + q) * 0.5;
    if (fora < onda || lado < entra) return GEADA;
    if (fora < onda + 2 || lado < entra + 1.6) return GEADA2;
    if (d < 16) return d < 11 ? LUZ[0] : GELO[2]; // onde ele cravou as patas
    // Riscos em raio: todos apontam para quem soprou
    const n = floor((a / MEIA) * 4.5 + 9); const longe = mod(d + acaso(n) * 90, 90); const meio = abs(mod((a / MEIA) * 4.5 + 9, 1) - 0.5) * d * MEIA / 4.5;
    if (meio < 0.6 && longe < 34 + acaso(n + 5) * 30 && d > 30) return longe < 4 ? LUZ[2] : LUZ[floor(acaso(n + 2) * 2)];
    if (fora < 16 && mod(floor(x) * 7 + floor(dy + 30) * 13, 17) === 0) return GEADA2;
    return GELO[sin(d * 0.09) + sin(d * 0.031 + 1) > 0.7 ? 2 : sin(d * 0.13 + 2) > -0.5 ? 1 : 0];
  });
}

/** O olho da Nevasca: aro azul e doze riscos de vento que o contornam. Quem usa gira a imagem inteira. */
function olho(cena) {
  folha(cena, 'olho_nevasca', 1, 248, 248, (_, dx, dy) => {
    const d = hypot(dx, dy); const a = mod(atan2(dy, dx), TAU);
    if (d > 123.6) return null;
    const passo = mod(a, TAU / 12) / (TAU / 12); const fila = floor(a / (TAU / 12)); const r = 104 + (fila % 3) * 5.4 + passo * 5; // cada risco abre um pouco, como vento em volta de um ralo
    if (abs(d - r) < 0.4 + sin(min(1, passo / 0.72) * PI) * 1.3 && passo < 0.72) return passo > 0.6 ? BRANCO : passo > 0.3 ? '#c4ecff' : '#7fc0e4b0';
    if (d > 117.4 && d < 120) return '#9ff4ff';
    if (d >= 120 && d < 121.4) return '#4f86ac';
    if (d > 114 && d <= 117.4) return '#9ff4ff50';
    return d < 114 ? (d > 96 && mod(floor(dx) + floor(dy), 4) === 0 ? '#cfeaff28' : '#cfeaff1c') : null; // chão mais claro: aqui se enxerga
  });
}

/** Duas sombras sem contorno. As bordas acabam em pontos, para parecer que estão longe do chão. */
const PONTOS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const some = (borda, x, y) => borda * 16 > PONTOS[mod(floor(y), 4) * 4 + mod(floor(x), 4)] + 0.5;
const SOMBRA = '#0a1220';

/** O Dragão visto de baixo, voando para a direita: asas abertas, pescoço e rabo. */
function sombraDoDragao(cena) {
  const cunha = (x, de, ate, a, b) => (x < de || x > ate ? -1 : a + ((b - a) * (x - de)) / (ate - de));
  folha(cena, 'sombra_dragao', 1, 200, 150, (_, dx, dy) => {
    const y = abs(dy);
    let d = max(cunha(dx, -96, -20, 0.5, 9), cunha(dx, -20, 24, 9, 12), cunha(dx, 24, 62, 11, 5.4)) - y; // rabo, corpo e pescoço
    d = max(d, (1 - hypot((dx - 70) / 17, dy / 8)) * 8); // cabeça
    if (dx > 48 && dx < 68) d = max(d, 3.4 - (68 - dx) * 0.1 - abs(y - 5 - (68 - dx) * 0.4)); // chifres
    if (dx < -84) d = max(d, 5 - abs(dx + 90) * 0.9 - y * 0.5); // leque do rabo
    // Asa: a frente é o braço, dobrado no punho; atrás, o couro em três arcos entre os dedos
    const k = y / 73; if (k < 1) {
      const frente = k < 0.42 ? 18 + k * 34 : 32 - (k - 0.42) * 66; const u = ((k - 0.12) * 3.4) % 1; const tras = -24 - k * 8 + (k > 0.12 ? sin(u * PI) * 13 * (1 - k * 0.4) : 0) + max(0, k - 0.8) * 40;
      d = max(d, min(frente - dx, dx - tras, (1 - k) * 60));
    }
    return d > 0 && some(d / 3.4, dx + 100, dy + 75) ? SOMBRA : null;
  });
}

/** A sola que vem descendo: bico para a direita e salto para trás. */
function sombraDoPe(cena) {
  folha(cena, 'sombra_pe', 1, 80, 60, (_, dx, dy) => {
    const sola = 1 - hypot((dx - 9) / 27, dy / (17 + cos(dx * 0.06) * 3)); const salto = 1 - hypot((dx + 21) / 15, dy / 15); const meio = abs(dx + 8) < 14 ? 1 - abs(dy) / 13 : -1;
    const d = max(sola, salto, meio); return d > 0 && some(d * 6, dx + 40, dy + 30) ? SOMBRA : null;
  });
}

export function gerarEfeitosDeSopro(cena) {
  estrada(cena);
  fatia(cena);
  olho(cena);
  sombraDoDragao(cena);
  sombraDoPe(cena);
}
