// O peso dos golpes: um clarão por elemento onde o golpe entra, a marca que ele deixa no chão
// e as formas extras das magias no último nível. Tons chapados: tudo se rompe e some, sem esmaecer.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { MARCAS_GRANDES } from '../dados/impacto.js';

const { sin, cos, abs, min, max, floor, hypot, atan2, sqrt, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
/** Vai e vem em linha reta, de -1 a 1: quebra onde o seno faria curva. */
const zigue = (x) => abs(mod(x, 2) - 1) * 2 - 1;
/** Sorte fixa por posição, para rasgos que não tremem. */
const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);

const AGUA = ['#eaf6ff', '#9ad0ff', '#5a94ff', '#2c58c0'];
const VINHO = ['#ffdce0', '#cc3c58', '#941a3c', '#5c1030'];
const PRATA = ['#f2f6ff', '#c4d0e8', '#98a4c0', '#66708e'];

/** Quão longe do meio de um risco está o ponto: menos de 1 é dentro. O risco sai do centro no ângulo "a". */
function risco(dx, dy, a, de, ate, grossa, cauda = 0.2) {
  const u = dx * cos(a) + dy * sin(a);
  if (u < de || u > ate) return 9;
  const f = (u - de) / (ate - de);
  return abs(dy * cos(a) - dx * sin(a)) / max(0.3, grossa * sin(PI * min(1, cauda + f * (1 - cauda))));
}
const tom = (m, cores) => (m < 0.3 ? cores[0] : m < 0.6 ? cores[1] : m < 0.85 ? cores[2] : cores[3]);

/** Clarões de 48 px. O golpe vem da esquerda e segue para a direita. */
function acertos(cena) {
  const criar = (elemento, pintar) => folha(cena, `acerto_${elemento}`, 5, 48, 48, (q, dx, dy) => (q > 2 && grao(dx / 2, dy / 2, q) < (q - 2) * 0.3 ? null : pintar(q, dx, dy, hypot(dx, dy), atan2(dy, dx))));

  // Línguas de fogo abertas em leque para a frente.
  criar('fogo', (q, dx, dy, r) => {
    if (q < 2 && r < 8 - q * 3) return P.w;
    let m = 9;
    for (let i = 0; i < 7; i++) m = min(m, risco(dx, dy, (i - 3) * 0.44 + sin(i * 5) * 0.1, q * 3 - 2, 8 + (q + 1) * (2.4 + 1.2 * abs(sin(i * 2.3 + 1))), 4.4 - q * 0.6));
    return m < 1 ? tom(m, [P.G, P.F, P.f, P.g]) : null;
  });

  // Seis lascas de gelo que se abrem.
  criar('gelo', (q, dx, dy, r) => {
    if (q < 2 && r < 6 - q * 2) return P.w;
    let m = 9;
    for (let i = 0; i < 6; i++) m = min(m, risco(dx, dy, i * TAU / 6 + 0.2, q * 3.4, 10 + q * 3.2, 3.4 - q * 0.4, 0.45));
    if (m < 1) return dy < 0 ? tom(m, [P.w, P.i, P.I, P.J]) : tom(m, [P.i, P.I, P.J, P.J]);
    return abs(r - 6 - q * 3.4) < 0.7 && q < 3 ? P.I : null;
  });

  // Faíscas quebradas em zigue-zague.
  criar('raio', (q, dx, dy, r) => {
    if (r < 7 - q * 2.2) return P.w;
    for (let i = 0; i < 6; i++) {
      if (r < q * 3.6 || r > 11 + q * 3 + (i % 2) * 4) continue;
      const a = i * TAU / 6 + 0.3 + sin(q * 3 + i) * 0.2;
      const u = dx * cos(a) + dy * sin(a);
      const d = abs(dy * cos(a) - dx * sin(a) - zigue(u / 3.6 + i) * 2.4);
      if (u > 0 && d < 1.7 - q * 0.12) return d < 0.8 ? P.w : P.x;
    }
    return null;
  });

  // Dois cortes de ar cruzados.
  criar('vento', (q, dx, dy) => {
    let m = 9;
    for (const l of [-1, 1]) {
      const x = dx - (q * 3 - 5);
      const y = dy - l * 2;
      const r = hypot(x + 10, y - l * 9);
      const a = atan2(y - l * 9, x + 10) * l;
      if (a > -1.5 && a < 0.5) m = min(m, abs(r - 15 - q * 1.6) / (3 * sin(PI * (a + 1.5) / 2) * (1 - q * 0.14) + 0.2));
    }
    return m < 1 ? tom(m, [P.w, P.W, P.B, P.D]) : null;
  });

  // Três garras.
  criar('sombra', (q, dx, dy) => {
    let m = 9;
    for (const i of [-1, 0, 1]) {
      const u = (dy + dx * 0.35 + 17 - abs(i) * 3) / 34; // de cima para baixo
      if (u < q * 0.2 - 0.15 || u > (q + 1) * 0.42) continue;
      m = min(m, abs(dx - dy * 0.35 - i * 8 - sin(u * PI) * 4) / (2.9 * sin(PI * min(1, max(0.02, u))) + 0.2));
    }
    return m < 1 ? tom(m, [P.w, P.P, P.P, P.U]) : null;
  });

  // Estrela de quatro pontas.
  criar('luz', (q, dx, dy, r) => {
    const t = [13, 20, 17, 11, 6][q];
    const m = (sqrt(abs(dx)) + sqrt(abs(dy))) / sqrt(t);
    if (m < 1) return m < 0.72 ? P.w : m < 0.88 ? P.Y : P.y;
    return q > 0 && abs(r - 5 - q * 3.6) < 0.8 ? P.y : null;
  });

  // Lascas de pedra num sopro de poeira.
  criar('terra', (q, dx, dy, r, a) => {
    for (let i = 0; i < 7; i++) {
      const b = i * 0.9 - 2.7 + sin(i * 4) * 0.2;
      const d = 4 + q * (3 + (i % 3));
      const x = dx - cos(b) * d;
      const y = dy - sin(b) * d;
      const t = 3.6 - q * 0.45 - (i % 2) * 0.7;
      if (abs(x) + abs(y) < t) return y < -0.6 ? P.α : x < 0.6 ? P.β : P.γ;
    }
    return r < 8 + q * 2.8 && r > 2 + q * 3 && sin(a * 5 + q) + grao(dx / 2, dy / 2, q) > 0.9 ? (dy < 0 ? '#d2c8a8' : '#9a907c') : null;
  });

  // Respingo: gotas compridas, mais longas para a frente.
  criar('agua', (q, dx, dy, r) => {
    if (q < 2 && r < 7 - q * 3) return AGUA[0];
    let m = 9;
    for (let i = 0; i < 9; i++) {
      const b = i * TAU / 9 + sin(i * 3) * 0.16;
      const d = q * (2.8 + (i % 3) * 0.7) + cos(b) * q * 1.2;
      m = min(m, risco(dx, dy, b, d, d + 9 - q * 0.6 + (i % 2) * 3, 3.1 - q * 0.36, 0.1));
    }
    return m < 1 ? tom(m, AGUA) : null;
  });

  // Um talho e as gotas que ele solta. Vinho, nunca rosa.
  criar('sangue', (q, dx, dy) => {
    const m = risco(dx, dy, -0.5, -20 + q * 6, 20, 3.6 - q * 0.6, 0.05);
    if (m < 1) return m < 0.35 && q < 3 ? VINHO[0] : m < 0.75 ? VINHO[1] : VINHO[2];
    for (let i = 0; i < 6; i++) {
      const b = (i - 2.5) * 0.4;
      const d = 5 + q * (3 + (i % 3));
      if (hypot(dx - cos(b) * d, dy - sin(b) * d - q * q * 0.4) < 2 - q * 0.2) return i % 2 ? VINHO[1] : VINHO[2];
    }
    return null;
  });

  // Mostrador que se abre, com o ponteiro correndo.
  criar('tempo', (q, dx, dy, r, a) => {
    const R = 8 + q * 2.8;
    if (r < 3 - q * 0.4) return PRATA[0];
    if (abs(r - R) < 0.9) return q < 3 ? PRATA[0] : PRATA[1];
    if (r < R - 1 && r > R - 5 && abs(mod(a * 8 / TAU + 0.5, 1) - 0.5) * r * TAU / 8 < 0.8) return PRATA[1];
    const m = risco(dx, dy, -PI / 2 + q * 1.3, 0, R - 2, 1.6, 0.4);
    return m < 1 ? (m < 0.5 ? PRATA[0] : PRATA[2]) : null;
  });
}

/**
 * Marcas no chão, vistas de cima e achatadas. Quadros: fresca, assentada, sumindo, quase nada.
 * A de raio 26 serve quase sempre. As maiores têm uma de raio 60, com os riscos finos, para não esticar pixel.
 */
function marcas(cena) {
  let fino = 1; // quanto os riscos afinam na versão grande
  const criar = (elemento, pintar) => {
    const fazer = (chave, larg, alt, k) => folha(cena, chave, 4, larg, alt, (q, dx0, dy0) => {
      const dx = dx0 * k;
      const dy = dy0 * 1.32 * k;
      const r = hypot(dx, dy);
      if (r > 34 || (q > 1 && grao(dx0 / 2, dy0 / 2, 3) < (q === 2 ? 0.45 : 0.78))) return null;
      return pintar(q, dx, dy, r, atan2(dy, dx));
    });
    fino = 1;
    fazer(`chao_${elemento}`, 72, 56, 1);
    if (!MARCAS_GRANDES.includes(elemento)) return;
    fino = 0.6;
    fazer(`chao_${elemento}_g`, 166, 128, 26 / 60);
  };
  /** Borda irregular, sempre a mesma. */
  const borda = (a, s, forca = 4) => 24 + sin(a * 5 + s) * forca * 0.5 + sin(a * 9 + s * 2) * forca * 0.35 + sin(a * 3 - s) * forca * 0.4;
  /** Fendas que saem do centro e se dividem. */
  const fenda = (r, a, n, s) => {
    const fatia = (a + zigue(r / 6.5 + s) * 0.14 + zigue(r / 15 + s * 2) * 0.1) * n / TAU;
    return abs(mod(fatia + sin(floor(fatia) * 7 + s) * 0.25, 1) - 0.5) * r * TAU / n;
  };

  criar('fogo', (q, dx, dy, r, a) => {
    const b = borda(a, 1, 6);
    if (r > b) return null;
    if (q === 0 && fenda(r, a, 7, 1) < (1.3 - r / 34) * fino) return r < 14 ? P.F : P.f;
    if (q === 1 && fenda(r, a, 7, 1) < 0.6 * fino && r < 16 && grao(dx, dy, 2) > 0.5) return '#a8501c';
    return r < b * 0.62 ? '#0a0816b8' : grao(dx / 2, dy / 2, 1) > 0.3 ? '#14102490' : null;
  });

  criar('gelo', (q, dx, dy, r, a) => {
    const b = borda(a, 2.2, 5);
    if (r > b) return null;
    const ramo = abs(mod(a * 6 / TAU + 0.5, 1) - 0.5) * r * TAU / 6;
    const espinha = abs(mod(r + ramo * 1.1, 7) - 3.5) < 0.7 * fino && ramo < 7;
    if (ramo < 0.8 * fino || espinha) return q === 0 ? P.i : '#bfe8ff78';
    return r > b - 1.4 * fino ? '#dff8ff58' : grao(dx / 3, dy / 3, 4) > 0.45 ? '#8fd0f02c' : null;
  });

  criar('raio', (q, dx, dy, r, a) => {
    if (r > borda(a, 3, 8)) return null;
    const m = min(fenda(r, a, 5, 2), r > 9 ? fenda(r, a + 0.4, 11, 5) + 0.3 : 9);
    if (m > 1.5 - r / 40) return r < 5 ? '#0c0a18a0' : null;
    return q === 0 ? (m < 0.6 ? P.Q : P.x) : '#0c0a18a8';
  });

  criar('vento', (q, dx, dy, r, a) => {
    if (r > 25 || r < 7) return null;
    const m = abs(mod(r - a * 3.2, 6.7) - 3.3);
    return m < 0.8 * fino && sin(a * 2 + r * 0.2) > -0.3 ? (q === 0 ? '#e0fff2c0' : '#a8f0d068') : null;
  });

  criar('sombra', (q, dx, dy, r, a) => {
    const b = 17 + 8 * abs(sin(a * 3.5 + 1)) ** 3 + sin(a * 9) * 1.4;
    if (r > b) return null;
    return r > b - 1.6 * fino ? (q === 0 ? P.P : '#6a34b890') : '#160a34b4';
  });

  criar('luz', (q, dx, dy, r, a) => {
    // Estrela de quatro pontas, com um clarão curto entre elas.
    const m = (sqrt(abs(dx)) + sqrt(abs(dy))) / sqrt(27);
    if (m < 1) return q === 0 ? (m < 0.75 ? '#fffbe0c0' : P.Y) : m < 0.75 ? '#ffe08c58' : '#ffd35c78';
    return q === 0 && r > 12 && r < 17 && abs(mod(a * 4 / TAU, 1) - 0.5) < 0.05 ? P.y : null;
  });

  criar('terra', (q, dx, dy, r, a) => {
    if (r > 27) return null;
    const m = fenda(r, a, 7, 3);
    const anel = abs(r - 15 - sin(a * 5) * 3);
    const g = (2.1 * (1 - r / 31) + 0.35) * fino;
    if (m < g || (anel < 0.8 * fino && sin(a * 4) > -0.2)) return '#0c0a1ad0';
    return dy < 0 || m > g + fino ? (r < 10 && grao(dx / 2, dy / 2, 6) > 0.72 ? '#8b879180' : null) : '#a8a4ae70'; // a beirada de baixo pega luz
  });

  criar('agua', (q, dx, dy, r, a) => {
    const b = borda(a, 5, 5);
    if (r > b) return null;
    if (r > b - 1.5 * fino) return dy < 0 ? '#16285ca0' : '#9ad0ffa0';
    const onda = q === 0 ? abs(r - 13) < fino : dy < -4 && abs(r - 15) < 0.8 * fino && dx < 6;
    return onda ? '#d4ecffb0' : '#24489878';
  });

  criar('sangue', (q, dx, dy) => {
    for (let i = 0; i < 11; i++) {
      const b = i * 2.4;
      const d = i ? 5 + i * 1.8 : 0;
      const t = i ? 5.6 - i * 0.36 : 9;
      const g = hypot(dx - cos(b) * d, dy - sin(b) * d);
      if (g < t) return q === 0 && g < t * 0.4 ? '#941a3ce0' : '#3c0c20c0';
    }
    return null;
  });

  criar('tempo', (q, dx, dy, r, a) => {
    if (r > 26) return null;
    if (abs(r - 25) < 0.9 * fino || abs(r - 17) < 0.5 * fino) return q === 0 ? PRATA[0] : '#c4d0e850';
    const n = r > 19 && r < 24 && abs(mod(a * 12 / TAU + 0.5, 1) - 0.5) * r * TAU / 12 < 0.9 * fino;
    const p = min(risco(dx, dy, -2.2, 0, 15, 1.2, 0.5), risco(dx, dy, 0.4, 0, 11, 1.4, 0.5));
    return n || p < 1 ? (q === 0 ? PRATA[0] : '#c4d0e860') : null;
  });
}

/** As formas que só aparecem com a magia no último nível. */
function apices(cena) {
  // Fogo: um pilar que sobe de onde a onda explodiu. O pé fica 50 abaixo do centro.
  folha(cena, 'coluna_fogo', 7, 64, 116, (q, dx, dy) => {
    const h = 50 - dy; // altura acima do chão
    const alto = [34, 78, 104, 104, 100, 96, 90][q];
    if (h < -6 || h > alto) return null;
    // Apaga de baixo para cima, com a beirada rasgada.
    if (q > 3 && h < (q - 3) * 25 + (grao(dx / 3, 0, q) - 0.5) * 22) return null;
    if (h < 0 && (dx / 19) ** 2 + (h / 6) ** 2 > 1) return null; // pé redondo
    const u = h / alto;
    const meia = ([10, 15, 14, 12, 10, 8, 5][q]) * (1.25 - u) * (h < 12 ? 1 + (12 - h) * 0.07 : 1) + 1;
    const d = abs(dx - sin(h * 0.13 - q * 1.7) * 3.4 * u) / meia + (grao(dx / 3, h / 5 + q, 1) - 0.5) * 0.24;
    if (d > 1) return null;
    return d < 0.36 && u < 0.8 ? P.w : d < 0.6 ? P.G : d < 0.82 ? P.F : u > 0.7 ? P.g : P.f;
  });

  // Gelo: cristais em pé, em roda, com vãos para ver a horda. Raio 72.
  const cristais = Array.from({ length: 13 }, (_, i) => {
    const a = i * TAU / 13 + 0.1;
    const r = i % 2 ? 72 : 64;
    return { x: cos(a) * r, y: sin(a) * r * 0.78, alto: 17 + (i * 7) % 11, meia: 3.2 + (i % 3) * 0.7, tomba: cos(a) * 0.36 };
  }).sort((a, b) => a.y - b.y);
  folha(cena, 'cristais', 7, 184, 160, (q, dx, dy) => {
    if ((dx / 50) ** 2 + ((dy + 4) / 26) ** 2 < 1) return null; // o meio é sempre vazio
    const cresce = [0.4, 1.08, 1, 1, 0.98, 0.7, 0.35][q];
    let cor = null;
    for (const c of cristais) {
      const h = c.y + 14 - dy;
      const alto = c.alto * cresce;
      if (h < -2 || h > alto) continue;
      const u = dx - c.x - h * c.tomba;
      const meia = h > alto * 0.62 ? c.meia * (1 - (h - alto * 0.62) / (alto * 0.38)) : c.meia * (0.72 + 0.28 * h / (alto * 0.62));
      if (abs(u) > meia + 0.8) continue;
      if (q > 4 && grao(dx / 3, dy / 3, q) < (q - 4) * 0.34) continue;
      cor = abs(u) > meia ? P.J : u < -meia * 0.3 ? P.w : u < meia * 0.3 ? P.i : P.I;
    }
    return cor;
  });

  // Vento: redemoinho em pé. O pé fica 44 abaixo do centro.
  folha(cena, 'tufao', 6, 96, 104, (q, dx, dy) => {
    const h = 46 - dy;
    const alto = [40, 78, 92, 92, 88, 80][q];
    if (h < 0 || h > alto + 4) return null;
    const meia = 9 + (h / 92) ** 1.4 * 34;
    const x = (dx - sin(h * 0.09 - q) * 4) / meia;
    if (abs(x) > 1 || h > alto + sqrt(1 - x * x) * 4) return null; // boca arredondada
    const m = mod(h * 0.105 + x * 0.55 * (h < 20 ? 0.6 : 1) - q * 0.36 + sqrt(1 - x * x) * 0.5, 1);
    if (m > 0.46 - max(0, q - 3) * 0.1) return null;
    if (q > 3 && grao(dx / 3, dy / 3, q) < (q - 3) * 0.25) return null;
    return m < 0.1 ? P.w : m < 0.24 ? P.W : m < 0.37 ? P.B : P.D;
  });

  // Sombra: garras que rasgam para a direita.
  folha(cena, 'garras', 5, 76, 72, (q, dx, dy) => {
    let melhor = 9;
    for (const i of [-1.5, -0.5, 0.5, 1.5]) {
      const u = (dy + 31 - abs(i) * 3) / 62;
      if (u < max(0, q * 0.24 - 0.2) || u > (q + 1) * 0.45) continue;
      const m = abs(dx + 4 - i * 14 - sin(u * PI) * 13) / (4.4 * sin(PI * min(0.99, max(0.02, u))) + 0.2);
      melhor = min(melhor, m);
    }
    if (melhor > 1.25 || (q > 3 && grao(dx / 2, dy / 2, 1) < 0.4)) return null;
    return melhor < 0.3 ? P.w : melhor < 0.62 ? P.P : melhor < 1 ? P.U : P.Z;
  });

  // Luz: dois fios trançados em volta do feixe. O começo fica na esquerda.
  folha(cena, 'helice', 4, 264, 56, (q, dx, dy) => {
    const x = dx + 132;
    if (x < 10) return null;
    const abre = 22 * min(1, x / 40) * (x > 236 ? max(0, 1 - (x - 236) / 28) : 1);
    for (const l of [0, PI]) {
      const f = x * 0.075 - q * PI / 2 + l;
      const m = abs(dy - sin(f) * abre);
      if (m < 2.6) return cos(f) < -0.2 ? (m < 1.2 ? P.z : null) : m < 1 ? P.w : m < 1.9 ? P.Y : P.y;
    }
    return null;
  });

  // Sangue: flor que se abre em quem caiu.
  folha(cena, 'flor_sangue', 6, 52, 52, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const abre = [8, 15, 21, 23, 24, 24][q];
    const petala = abre * (0.24 + 0.76 * abs(cos(a * 2.5 + r * 0.035 + q * 0.1)) ** 2.4); // pontuda e torcida
    if (r > petala || r < (q > 2 ? (q - 2) * 6 : 0)) return null;
    if (q > 3 && grao(dx / 2, dy / 2, q) < (q - 3) * 0.3) return null;
    return r < 3 ? VINHO[0] : r > petala - 1.3 ? (q < 3 ? '#f08a98' : VINHO[1]) : r < abre * 0.5 ? VINHO[2] : VINHO[3];
  });

  // Tempo: o mostrador se parte em cacos. Raio 80.
  folha(cena, 'cacos_tempo', 6, 200, 200, (q, dx, dy) => {
    const longe = dx * dx + dy * dy;
    if (longe < 1900 || longe > 9900) return null;
    const a = atan2(dy, dx);
    const n = 12;
    const i = floor(mod(a, TAU) / TAU * n);
    const meio = (i + 0.5) * TAU / n;
    const voa = q * (2.4 + (i * 5) % 3);
    const x = dx - cos(meio) * voa;
    const y = dy - sin(meio) * voa;
    const r = hypot(x, y);
    const lado = abs(atan2(sin(atan2(y, x) - meio), cos(atan2(y, x) - meio))) * r;
    const larga = r * PI / n - 1 - q * 0.8;
    if (r < 46 + (i % 3) * 8 || r > 80 || lado > larga) return null;
    if (q > 2 && grao(dx / 3, dy / 3, q) < (q - 2) * 0.28) return null;
    if (r > 77 || lado > larga - 1.2) return q < 2 ? PRATA[0] : PRATA[1];
    return r > 68 && lado < 1.6 ? PRATA[0] : mod(x + y, 9) < 2 ? '#c4d0e8a0' : '#66708e60';
  });
}

export function gerarEfeitosDeImpacto(cena) {
  acertos(cena);
  marcas(cena);
  apices(cena);
}
