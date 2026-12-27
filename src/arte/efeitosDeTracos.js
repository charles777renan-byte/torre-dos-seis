// Efeitos dos traços que agem na luta: o clarão, a marca da análise e a explosão do Exagero.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';

const { abs, hypot, atan2, sin, cos, min, max, floor, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

export function gerarEfeitosDeTracos(cena) {
  // Clarão que escurece: estrela preta de pontas tortas, com a beirada acesa. Raio 34.
  folha(cena, 'clarao', 6, 84, 84, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const abre = 38 * min(1, 0.55 + q * 0.24) * (q > 3 ? 1 - (q - 3) * 0.16 : 1);
    const k = a * 9 / TAU + sin(r * 0.22 + q) * 0.12;
    const ponta = 1 - abs(mod(k, 1) - 0.5) * 2;
    const borda = abre * (0.32 + 0.68 * ponta ** 1.7) * (0.8 + 0.2 * sin(floor(k) * 5.3));
    if (r > borda + 1.6) return null;
    const furo = q > 2 ? (q - 2) * 8 : 0;
    if (r < furo) return null;
    if (r > borda - 1) return q < 3 ? P.w : P.P;
    if (r > borda - 3) return P.P;
    return q === 0 && r < 7 ? P.w : r > borda - 5 ? P.Z : P.K;
  });

  // Quatro cantos que fecham sobre o alvo.
  folha(cena, 'analise_marca', 6, 40, 40, (q, dx, dy) => {
    const longe = [18, 15, 12, 11, 11, 11][q];
    const x = abs(dx);
    const y = abs(dy);
    const m = max(x, y);
    if (m > longe || m < longe - 2 || min(x, y) < longe - 7) return q > 1 && q < 5 && hypot(dx, dy) < 1.6 ? P.w : null;
    return q === 3 || q === 5 ? P.w : m > longe - 1 ? P.a : P.A;
  });

  // Círculo de magia no chão, em linhas finas, para o chão continuar à vista. Raio 96.
  folha(cena, 'circulo_exagero', 4, 196, 196, (q, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 97) return null;
    const a = atan2(dy, dx) + q * TAU / 32;
    if (abs(r - 95) < 1.3) return P.F;
    if (abs(r - 88) < 0.7) return P.y;
    // Marcas de escrita entre os dois aros de fora.
    if (r > 89 && r < 93.5) return mod(a * 48 / TAU, 1) < 0.35 && mod(floor(a * 48 / TAU) * 7, 5) ? P.G : null;
    // Dois quadrados cruzados formam a estrela de oito pontas.
    for (const giro of [0, PI / 4]) {
      const b = mod(a + giro, PI / 2) - PI / 4;
      if (abs(r * cos(b) - 61) < 0.9 && r < 88) return giro ? P.F : P.y;
    }
    if (abs(r - 40) < 0.9) return P.y;
    return abs(r - 34) < 0.7 && mod(a * 16 / TAU, 1) < 0.5 ? P.F : null;
  });

  // Exagero: um pilar de luz, uma bola de fogo enorme e a fumaça que se abre. O meio do chão fica 20 pixels abaixo do meio do quadro.
  folha(cena, 'exagero', 9, 216, 236, (q, dx, dy0) => {
    const dy = dy0 - 20;
    const pilar = [15, 22, 17, 9, 3, 0, 0, 0, 0][q] * min(1, max(0, (138 + dy) / 90)); // afina até sumir no alto
    if (dy < 4 && abs(dx) < pilar) return abs(dx) < pilar * 0.55 ? P.w : abs(dx) < pilar * 0.8 ? P.G : P.y;
    const a = atan2(dy, dx);
    const abre = 98 * min(1, [0.3, 0.62, 0.86, 1, 1, 1, 1, 1, 1][q]);
    const gomos = 0.86 + 0.1 * abs(sin(a * 5 + 0.7)) + 0.05 * sin(a * 13 + q);
    const r = hypot(dx, dy * 1.06);
    const borda = abre * gomos;
    const furo = q < 4 ? 0 : (q - 4) * 16 + (q > 4 ? sin(a * 6 + q) * 6 : 0);
    if (r > borda || r < furo) return null;
    if (q > 4 && sin(dx * 0.17 + q) + sin(dy * 0.2 - q * 1.3) + sin((dx + dy) * 0.11) * 0.6 > 1.5 - (q - 4) * 0.52) return null;
    // Nuvens de fogo: manchas grandes por cima da faixa de calor.
    const mancha = sin(dx * 0.12 + q * 0.8) * sin(dy * 0.14 - q * 0.6) * 0.22;
    const calor = 1.12 - r / borda - q * 0.115 + mancha;
    return calor > 0.7 ? P.w : calor > 0.5 ? P.G : calor > 0.28 ? P.F : calor > 0.04 ? P.f : calor > -0.2 ? P.g : calor > -0.42 ? P.N : P.k;
  });
}
