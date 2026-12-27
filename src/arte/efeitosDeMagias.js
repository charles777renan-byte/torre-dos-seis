// As formas novas de Séquito, Guarda de Pedra e Passo Relâmpago. Tons chapados: tudo se rompe e some, sem esmaecer.
import { folha } from './efeitosDePoder.js';

const { sin, cos, abs, min, max, floor, hypot, atan2, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
/** Sorte fixa por posição, para lascas que não tremem. */
const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);
const ESCURO = '#120a20';
const ROXO = ['#fbf0ff', '#dcb0ff', '#a45cf0', '#5c2ca8', '#2c1458'];
const PEDRA = ['#f6eecc', '#c8b890', '#8c7a60', '#54483c'];
const VEIO = ['#f6ffb0', '#c4e04c'];
const RAIO = ['#ffffff', '#fff4a0', '#ffd23c', '#e08a1c'];

function sombra(cena) {
  // O poço: abre no chão, solta línguas de sombra e se fecha. O chão fica 18 px abaixo do meio.
  folha(cena, 'poco_sombra', 8, 72, 68, (q, dx, dy) => {
    const abre = [0.35, 0.75, 1, 1.06, 1, 0.92, 0.66, 0.3][q];
    const y = (dy - 18) / 0.42;
    const r = hypot(dx, y);
    const giro = atan2(y, dx) + q * 0.55;
    const raio = 27 * abre + sin(giro * 5) * 1.8;
    if (r < raio) {
      const beira = raio - r;
      if (beira < 2.4) return ROXO[0];
      if (beira < 5) return ROXO[1];
      if (beira < 8.5) return ROXO[2];
      return mod(giro / TAU * 3 + r * 0.07, 1) < 0.3 ? ROXO[3] : ESCURO; // o fundo gira
    }
    if (q > 6) return null;
    const alto = [10, 26, 40, 44, 36, 24, 10][q];
    for (let i = 0; i < 7; i++) {
      const pe = (i - 3) * 7.6 * abre;
      const h = 18 - dy; // altura acima do chão
      const meu = alto * (0.55 + 0.45 * abs(sin(i * 2.3 + 1)));
      if (h < 0 || h > meu) continue;
      const u = abs(dx - pe - sin(h * 0.16 + i * 2 + q) * 2.6);
      const meia = 3.6 * (1 - h / meu) + 0.4;
      if (u < meia) return u < meia * 0.35 ? ROXO[1] : u < meia * 0.75 ? ROXO[2] : ROXO[3];
    }
    return null;
  });

  // Três riscos de garra, para a direita. O do meio é o maior.
  folha(cena, 'riscos_sombra', 5, 60, 52, (q, dx, dy) => {
    let melhor = 9;
    for (const i of [-1, 0, 1]) {
      const meio = i ? 20 : 25;
      const u = (dy + meio) / (meio * 2);
      if (u < max(0, q * 0.26 - 0.3) || u > (q + 1) * 0.55) continue;
      const m = abs(dx - 3 - i * 13 + (dy * 0.34) - sin(u * PI) * 7) / (4.6 * sin(PI * min(0.98, max(0.03, u))) + 0.3);
      melhor = min(melhor, m);
    }
    if (melhor > 1.2 || (q > 3 && grao(dx / 2, dy / 2, 1) < 0.4)) return null;
    return melhor < 0.36 ? ROXO[0] : melhor < 0.66 ? ROXO[1] : melhor < 0.96 ? ROXO[2] : ROXO[4];
  });

  // A adaga em voo, de ponta para a direita, com o rasgo que ela deixa.
  folha(cena, 'adaga_voo', 3, 62, 17, (q, dx, dy) => {
    const x = dx - 14; // a lâmina começa em 0
    if (x >= 0 && x < 16) {
      const meia = 3.4 * (1 - x / 16);
      if (abs(dy) < meia) return dy < 0 ? '#ffffff' : ROXO[1];
      return abs(dy) < meia + 1.2 ? ROXO[4] : null;
    }
    if (x >= -3 && x < 0) return abs(dy) < 5 ? (abs(dy) < 4 ? ROXO[2] : ROXO[4]) : null; // a guarda
    if (x < -3) {
      const f = (x + 45) / 42; // 0 na cauda, 1 junto da guarda
      const m = abs(dy - sin(x * 0.3 + q * 2.1) * (1 - f) * 2.4) / (4 * f + 0.2);
      if (f < 0 || m > 1 || (f < 0.45 && grao(dx / 3, dy, q) < 0.35)) return null;
      return m < 0.35 ? ROXO[0] : m < 0.7 ? ROXO[2] : ROXO[3];
    }
    return null;
  });
}

function terra(cena) {
  // A rocha da guarda: maior e mais clara que a de antes, com um veio aceso. Gira em quatro quadros. Raio 12.
  folha(cena, 'rocha_viva', 4, 30, 30, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const giro = atan2(dy, dx) - (q * TAU) / 4;
    const raio = 11.6 + sin(giro * 3) * 0.9 + sin(giro * 7 + 1) * 0.6;
    if (r > raio + 1.3) return null;
    if (r > raio) return '#1c1620';
    const px = cos(giro) * r;
    const py = sin(giro) * r;
    const veio = min(abs(py - sin(px * 0.55) * 2.4), px > 1 ? abs(py + px * 0.85 - 3) : 9, px < -1 ? abs(py - px * 0.7 - 2) : 9);
    if (veio < 0.75) return VEIO[0];
    if (veio < 1.7) return VEIO[1];
    const luz = (-dx * 0.5 - dy * 0.87) / raio + (grao(px / 3, py / 3, 2) - 0.5) * 0.24;
    return luz > 0.46 ? PEDRA[0] : luz > -0.12 ? PEDRA[1] : luz > -0.6 ? PEDRA[2] : PEDRA[3];
  });

  // O chão que a rocha levanta: três lajes que saltam e tombam. O chão fica 12 px abaixo do meio.
  folha(cena, 'chao_ergue', 6, 46, 44, (q, dx, dy) => {
    const sobe = [0.5, 1, 1.1, 0.9, 0.5, 0.2][q];
    for (const [cx, alto, meia, tomba] of [[0, 27, 6.4, 0.1], [-11, 19, 5.4, -0.42], [11, 17, 5.2, 0.46]]) {
      const h = 12 - dy;
      const a = alto * sobe;
      if (h < -1 || h > a) continue;
      const u = dx - cx - h * tomba;
      const m = meia * (1 - (h / a) ** 2 * 0.7);
      if (abs(u) > m + 1) continue;
      if (abs(u) > m || h > a - 1.3) return '#1c1620';
      if (h < 2 + grao(dx / 2, 0, cx) * 4) return grao(dx / 2, dy / 2, 3) > 0.72 ? VEIO[1] : PEDRA[3]; // terra solta no pé
      return u < -m * 0.2 ? PEDRA[0] : u < m * 0.45 ? PEDRA[1] : PEDRA[2];
    }
    const r = hypot(dx, (dy - 12) / 0.45);
    return q < 5 && r < 12 + q * 2.4 && r > 7 + q * 2.6 && grao(dx / 3, dy / 2, q) > 0.45 ? PEDRA[2] : null; // poeira
  });
}

function raio(cena) {
  // Estouro em estrela: pontas quebradas que saem de um miolo branco.
  const pontas = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * TAU + grao(i, 4) * 0.4, l: i % 2 ? 0.66 : 1 }));
  folha(cena, 'estouro_raio', 6, 72, 72, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const vai = [14, 27, 33, 35, 35, 34][q];
    const some = [0, 0, 5, 13, 21, 28][q];
    if (r < [9, 11, 6, 0, 0, 0][q]) return RAIO[0];
    if (r < some) return null;
    let melhor = 9;
    for (const { a, l } of pontas) {
      const u = dx * cos(a) + dy * sin(a);
      const ate = vai * l;
      if (u < 0 || u > ate) continue;
      const v = dy * cos(a) - dx * sin(a) + (abs(mod(u * 0.16 + a, 2) - 1) - 0.5) * 5;
      melhor = min(melhor, abs(v) / (4.2 * (1 - u / ate) + 0.7));
    }
    if (melhor > 1.25 || (q > 3 && grao(dx / 2, dy / 2, q) < (q - 3) * 0.25)) return null;
    return melhor < 0.45 ? RAIO[0] : melhor < 0.75 ? RAIO[1] : melhor < 1 ? RAIO[2] : RAIO[3];
  });
}

export function gerarEfeitosDeMagias(cena) {
  sombra(cena);
  terra(cena);
  raio(cena);
}
