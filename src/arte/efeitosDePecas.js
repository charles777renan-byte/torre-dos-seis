// Efeitos das peças que são só de um herói, em tons chapados e soltos do corpo, para servirem com qualquer roupa.
import { PALETA as P } from './paleta.js';
import { folha, rastro } from './efeitosDePoder.js';
import { gerarEfeitosDeSetsu } from './efeitosDeSetsu.js';
import { gerarEfeitosDeRai } from './efeitosDeRai.js';

export function gerarEfeitosDePecas(cena) {
  rastro(cena, 'arco_sol', 1.15, ['#ffffff', '#fff6c0', '#ffe070', '#f4a838', '#a8601c']);
  rastro(cena, 'arco_lamina', 1.6, ['#ffffff', '#fff0a0', '#ff9a3c', '#f0582c', '#981c1c']);

  // Lâmina de fogo presa ao cajado, apontada para a direita: fio reto embaixo, chama em cima.
  folha(cena, 'lamina_sol', 4, 66, 28, (q, dx, dy) => {
    const u = (dx + 33) / 64; // 0 no cajado, 1 na ponta
    if (u < 0 || u > 1) return null;
    const curva = -Math.sin(u * Math.PI * 0.8) * 5 + u * 2;
    const v = dy - curva;
    const larga = 6.5 * Math.min(1, u * 8) * Math.pow(1 - u, 0.45) + 0.4;
    if (v > larga * 0.45) return null;
    if (v > -larga) return v > larga * 0.1 ? P.w : v > -larga * 0.35 ? P.G : v > -larga * 0.72 ? P.F : P.f;
    // Línguas que correm para a ponta.
    const lingua = larga + 4.5 * Math.max(0, Math.sin(u * 17 - q * 1.57)) * (1 - u * 0.6);
    return v > -lingua ? P.f : null;
  });

  // A lâmina cai: 190 de comprimento, larga no meio, e se quebra em faíscas.
  folha(cena, 'lamina_cai', 6, 196, 64, (q, dx, dy) => {
    const u = (dx + 95) / 190;
    if (u < 0 || u > 1) return null;
    const ate = Math.min(1, (q + 1) / 2);
    if (u > ate) return null;
    const forma = Math.min(1, u * 9) * Math.pow(Math.min(1, (1 - u) * 3.2), 0.7);
    const meia = [17, 21, 18, 12, 6, 2.5][q] * forma;
    const d = Math.abs(dy + Math.sin(u * 5) * 2);
    if (q > 2 && Math.sin(dx * 0.31 + q * 1.7) + Math.sin(dy * 0.6 - q) > 1.9 - (q - 2) * 0.5) return null;
    if (d < meia) return d < meia * 0.36 ? P.w : d < meia * 0.62 ? P.G : d < meia * 0.84 ? P.F : P.f;
    // Chamas que espirram para os lados.
    const alto = meia + 9 * Math.max(0, Math.sin(dx * 0.24 + q * 2.1)) * forma * (1 - q * 0.12);
    return q < 5 && d < alto ? (d < (meia + alto) / 2 ? P.f : P.g) : null;
  });

  // Asa direita de fogo, de ombro no canto de baixo à esquerda. Bate de aberta (0) a baixa e volta.
  folha(cena, 'asa_fogo', 5, 52, 60, (q, dx, dy0) => {
    const x = dx + 26;
    const sobe = [0.62, 0.2, -0.35, 0.1, 0.45][q]; // inclinação da asa
    const y = dy0 - 15; // 0 no ombro
    const a = Math.atan2(-y, x);
    const r = Math.hypot(x, y);
    let cor = null;
    for (let i = 0; i < 6; i++) {
      const rumo = sobe + 0.72 - i * 0.29;
      const longo = 47 - i * 5.6 + Math.sin(q * 1.9 + i * 2.1) * 1.6;
      if (r > longo) continue;
      const larga = (4.6 - i * 0.25) * Math.sin(Math.min(1, (r / longo) * 0.86 + 0.14) * Math.PI) ** 0.6;
      const desvio = Math.abs(a - rumo - (r / longo) * -0.18) * r;
      if (desvio > larga) continue;
      const t = r / longo;
      cor = desvio < larga * 0.3 && t < 0.72 ? P.w : t < 0.4 ? P.G : t < 0.74 ? P.F : P.f;
      if (desvio > larga * 0.74) cor = t < 0.5 ? P.F : P.g;
      break;
    }
    return cor;
  });

  // Asinha de luz, fechada junto das costas.
  folha(cena, 'asinha', 2, 16, 20, (q, dx, dy) => {
    const x = dx + 8;
    const y = dy - 5;
    for (let i = 0; i < 3; i++) {
      const t = (x - 0.5) / (9 - i * 2);
      if (t < 0 || t > 1) continue;
      const meio = -t * (9 - i * 4.2) + i * 1.6;
      if (Math.abs(y - meio) < 1.7 * (1 - t * 0.6)) return i === 0 && t > 0.35 ? (q ? P.w : P.G) : q ? P.G : P.F;
    }
    return null;
  });

  // Lufada de fogo que sai da asa para a direita.
  folha(cena, 'lufada_fogo', 5, 92, 116, (q, dx, dy) => {
    const x = dx + 46;
    const r = Math.hypot(x, dy);
    const a = Math.abs(Math.atan2(dy, x));
    if (a > 0.9) return null;
    const frente = 34 + q * 14;
    const f = (frente - r) / (20 - q * 2.2);
    if (f < 0 || f > 1) return null;
    const onda = Math.sin(Math.atan2(dy, x) * 11 + q * 1.4 + r * 0.12);
    if (onda < -1.05 + q * 0.24 + f * 0.4) return null;
    return f < 0.18 ? P.G : f < 0.46 ? P.F : f < 0.76 ? P.f : P.g;
  });

  // Pena em brasa: cai reta de ponta para baixo e se espalha no chão.
  folha(cena, 'pena_cai', 6, 30, 60, (q, dx, dy) => {
    if (q < 4) {
      const topo = -28 + q * 11;
      const u = (dy - topo) / 20;
      if (u >= 0 && u <= 1) {
        const meia = 3.6 * Math.sin(Math.min(1, u * 0.92 + 0.08) * Math.PI) ** 0.7;
        if (Math.abs(dx) < meia) return Math.abs(dx) < 0.8 ? P.w : u > 0.6 ? P.G : Math.sin(dy * 1.6 + dx * 1.4) > 0.5 ? P.f : P.F;
      }
      return q > 0 && Math.abs(dx) < 0.7 && dy < topo && dy > topo - 12 ? P.f : null;
    }
    const r = Math.hypot(dx, (dy - 22) * 1.9);
    const anel = 6 + (q - 4) * 7;
    if (Math.abs(r - anel) < 2.4 - (q - 4) * 0.8) return q === 4 ? P.G : P.f;
    return q === 4 && r < 4 ? P.w : null;
  });

  // Anel do cajado: vazio, meio e aceso.
  folha(cena, 'anel_sol', 3, 7, 7, (q, dx, dy) => {
    const r = Math.abs(dx) + Math.abs(dy);
    if (r > 3.6) return null;
    if (r > 2.4) return q === 2 ? P.F : q ? P.z : P.K;
    return q === 2 ? P.w : q ? P.F : P.δ;
  });

  gerarDeNagi(cena);
  gerarEfeitosDeSetsu(cena);
  gerarEfeitosDeRai(cena);
}

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

function gerarDeNagi(cena) {
  // Giro do chute com três pás de vela.
  folha(cena, 'giro_vela', 6, 128, 128, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > 60 || r < 12) return null;
    const a = Math.atan2(dy, dx);
    const some = q > 3 ? (q - 3) * 7 : 0;
    // Fio de vento na borda, aberto em três.
    const u = mod(a - q * 0.55, TAU / 3) / (TAU / 3);
    const grossa = (1 - u) * (13 - q * 1.4);
    if (60 - r < grossa && u < 0.8) return 60 - r < grossa * 0.3 ? P.w : 60 - r < grossa * 0.65 ? P.W : P.B;
    // Pás: triângulos de pano, com a frente reta e a barriga curva.
    const de = 15 + some;
    if (r < de || r > 52) return null;
    const t = (r - de) / (52 - de);
    const atras = mod(q * 0.55 + t * 0.35 - a, TAU / 3) * r;
    const larga = 17 * Math.sin(Math.min(1, t * 1.05) * Math.PI) ** 0.8 * (1 - q * 0.1);
    if (atras > larga) return null;
    return atras < 1.4 ? P.n : atras < larga * 0.45 ? P.w : atras < larga * 0.8 ? P.W : P.D;
  });

  // Velinha ao lado do corpo: enrolada, inflando e cheia.
  folha(cena, 'velinha', 5, 16, 20, (q, dx, dy) => {
    if (Math.abs(dx + 3) < 0.8 && dy > -9 && dy < 9) return dy > 6 ? P.N : P.n;
    const t = (dy + 8) / 13;
    if (t < 0 || t > 1) return null;
    const x = dx + 2;
    const infla = [1.4, 3, 5, 7, 8.6][q] * Math.sin(Math.min(1, t * 0.8 + 0.12) * Math.PI) ** 0.8;
    if (x < 0 || x > infla) return null;
    return x > infla - 1.2 ? P.D : q === 4 ? (x > infla * 0.55 ? P.W : P.w) : x > infla * 0.5 ? P.B : P.W;
  });

  // Prancha: o cajado deitado, a vela aberta atrás e o risco no chão. Vai para a direita.
  folha(cena, 'prancha', 3, 76, 60, (q, dx, dy) => {
    const y = dy - 15;
    if (Math.abs(y) < 1.6 && dx > -24 && dx < 24) return y < -0.4 ? P.κ : P.λ;
    if (Math.hypot(dx - 26, y + 0.5) < 3.4) return dx > 26 ? P.W : P.B;
    if (y > 1.6 && y < 6.4) {
      const linha = Math.abs(y - 3) < 0.6 ? 0 : Math.abs(y - 5.6) < 0.6 ? 1 : -1;
      return linha >= 0 && dx < 18 - linha * 14 && mod(dx + q * 5 + linha * 7, 15) < 10 ? P.w : null;
    }
    if (Math.abs(dx + 9) < 0.9 && y < 0 && y > -41) return P.κ;
    const t = (y + 40) / 36;
    if (t < 0 || t > 1) return null;
    const x = -10 - dx;
    const infla = (24 + Math.sin(q * TAU / 3 + t * 5) * 1.8) * Math.sin(Math.min(1, t * 0.72 + 0.1) * Math.PI) ** 0.9;
    if (x < 0 || x > infla) return null;
    if (x > infla - 1.6) return P.D;
    if (Math.abs(mod(t * 4, 1) - 0.5) < 0.07) return P.B;
    return x > infla * 0.7 ? P.B : x > infla * 0.36 ? P.W : P.w;
  });

  // O cajado que segue sozinho, com a ponta de vento.
  folha(cena, 'cajado_solto', 3, 76, 34, (q, dx, dy) => {
    if (Math.abs(dy) < 1.4 && dx > -18 && dx < 20) return dy < 0 ? P.κ : P.λ;
    const f = (34 - dx) / 26;
    if (f > 0 && f < 1) {
      const meia = 14 * Math.sqrt(f);
      const d = Math.abs(dy) / meia;
      if (d < 1 && d > 0.45 + f * 0.25) return d > 0.86 ? P.w : d > 0.7 ? P.W : P.B;
    }
    const linha = [-10, -5, 5, 10].findIndex((l) => Math.abs(dy - l - Math.sin(dx * 0.12 + q * 2) * 1.2) < 0.7);
    return linha >= 0 && dx < 6 && dx > -32 && mod(dx + q * 7 + linha * 9, 22) < 13 ? (linha % 3 ? P.W : P.B) : null;
  });

  // Corpo do dragão: seis grossuras, da nuca à cauda; de 6 em diante, aceso.
  const R = [8.5, 8, 7, 5.6, 4, 2.4];
  folha(cena, 'dragao_corpo', 12, 28, 28, (q, dx, dy) => {
    const raio = R[q % 6];
    const aceso = q > 5;
    const r = Math.hypot(dx * 0.86, dy);
    if (r <= raio) {
      if (r > raio - 1.1) return aceso ? P.W : P.D;
      const v = dy / raio;
      return v < -0.25 ? (aceso ? P.w : P.W) : v < 0.4 ? (aceso ? P.w : P.B) : aceso ? P.W : P.D;
    }
    // Crina para cima, tombada para trás.
    const h = -dy - raio + 2;
    const alta = raio * 0.8;
    return h > 0 && h < alta && Math.abs(dx + h * 0.7) < (1 - h / alta) * raio * 0.42 ? P.w : null;
  });

  // Cabeça virada para a direita: focinho, chifres, olho e bigodes de vento.
  folha(cena, 'dragao_cabeca', 4, 52, 40, (q, dx, dy) => {
    const abre = q % 2;
    const aceso = q > 1;
    const olho = Math.hypot(dx - 6, dy + 3);
    if (olho < 2.4) return olho < 1.2 ? P.K : P.y;
    const cranio = Math.hypot((dx - 1) / 11, dy / 8.6);
    const nariz = dx > 4 && dx < 20 && Math.abs(dy - 0.5) < 5.6 - (dx - 4) * 0.13 && !(dx > 9 && dy > 1.4 && dy < 2.6 + abre * 1.4);
    if (cranio < 1 || nariz) {
      if (dx > 17 && dy < -0.5 && dy > -2.6) return P.K;
      const borda = nariz ? Math.abs(dy - 0.5) > 4.4 - (dx - 4) * 0.13 && dx > 9 : cranio > 0.87;
      if (borda) return aceso ? P.W : P.D;
      return dy < -1.5 ? (aceso ? P.w : P.W) : dy < 3 ? (aceso ? P.w : P.B) : aceso ? P.W : P.D;
    }
    // Chifres e bigodes.
    const c = (-2 - dx) / 17;
    if (c > 0 && c < 1 && Math.abs(dy + 7 + c * 9) < 2.1 * (1 - c) + 0.4) return P.w;
    const b = (15 - dx) / 32;
    const curva = 6 + Math.sin(b * 4 + q * 1.5) * 3 + b * 6;
    return b > 0 && b < 1 && Math.abs(dy - curva) < 0.9 && dy < 19 ? P.W : null;
  });

  // Olho na gola: fechado e aceso.
  folha(cena, 'olho_dragao', 2, 9, 7, (q, dx, dy) => {
    const f = Math.abs(dx) / 4.2 + Math.abs(dy) / (q ? 3 : 1.6);
    if (f > 1) return null;
    return q ? (Math.abs(dx) < 0.8 ? P.K : f < 0.62 ? P.y : P.w) : P.D;
  });

  // O laço se fecha: um anel de vento que aperta e estoura no meio.
  folha(cena, 'laco_vento', 6, 132, 132, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    if (q === 5) return r < 20 && Math.sin(a * 8) > r / 20 - 0.4 ? (r < 9 ? P.w : P.W) : null;
    const anel = 60 - q * q * 2.6;
    const grossa = 7 + q * 1.6 + Math.sin(a * 6 + q * 1.7) * 2.4;
    const f = (anel + Math.sin(a * 9 - q * 2) * 1.6 - r) / grossa;
    if (f >= 0 && f <= 1) return f < 0.25 ? P.w : f < 0.55 ? P.W : f < 0.82 ? P.B : P.D;
    // Riscos puxados para dentro.
    return r < anel && r > anel * 0.45 && Math.abs(mod(a + r * 0.02, TAU / 10) - TAU / 20) * r < 0.8 ? P.B : null;
  });

  // Selo de carta com um relógio em volta; de 8 em diante, dobrado, com borda dourada.
  folha(cena, 'selo', 16, 17, 17, (q, dx, dy) => {
    const dobro = q > 7;
    const r = Math.hypot(dx, dy);
    const passou = mod(Math.atan2(dy, dx) + Math.PI / 2, TAU) / TAU;
    if (r > 6.4 && r < 8.2) return passou >= (q % 8) / 8 ? (dobro ? P.y : P.B) : dobro ? P.z : P.D;
    if (Math.abs(dx) > 4.6 || Math.abs(dy) > 3.1) return null;
    if (Math.abs(Math.abs(dx) - (dy + 3) * 1.1 - 0.4) < 0.75 && dy < 1) return dobro ? P.z : P.D;
    return P.w;
  });

  // Corte que abre o selo.
  folha(cena, 'corte_selo', 5, 76, 16, (q, dx, dy) => {
    const u = (dx + 36) / 72;
    if (u < 0 || u > Math.min(1, (q + 1) / 2) || u < (q - 2) * 0.3) return null;
    const d = Math.abs(dy) / ([3, 5, 4, 2.6, 1.4][q] * Math.sin(u * Math.PI) ** 0.7 + 0.2);
    return d > 1 ? null : d < 0.45 ? P.w : d < 0.8 ? P.W : P.B;
  });

  // Marca nos pés de quem está na rota: um anel deitado com três setas que giram.
  folha(cena, 'marca_rota', 4, 48, 28, (q, dx, dy) => {
    const r = Math.hypot(dx, dy * 1.75);
    if (r > 23 || r < 15) return null;
    const u = mod(Math.atan2(dy * 1.75, dx) - (q * TAU) / 12, TAU / 3) / (TAU / 3);
    if (u > 0.82) return null;
    const meio = Math.abs(r - 19);
    // A ponta da seta é larga e se afina; o rabo é um fio.
    if (u > 0.55) return meio < 4 * (1 - (u - 0.55) / 0.27) + 0.3 ? P.w : null;
    return meio < 1.5 ? (u > 0.28 ? P.W : P.B) : null;
  });

  // Um pé gigante de vento cai de cima: chega, amassa o chão e se desfaz em riscos. Virado para a direita.
  folha(cena, 'pe_de_vento', 6, 104, 116, (q, dx, dy) => {
    const y = dy - 32 + [44, 14, 0, 0, 0, 0][q]; // 0 na sola
    const some = q > 3 ? (q - 3) * 0.38 : 0;
    // Riscos no chão, para os dois lados.
    if (q > 1 && dy > 24 && dy < 38) {
      const longe = Math.abs(dx - 6);
      const de = 30 + (q - 2) * 5;
      if (longe > de && longe < de + 16 - q * 2 && Math.abs(mod(dy + longe * 0.25, 5) - 2) < 0.7) return P.w;
    }
    if (y > 0 || y < -88) return null;
    // Contorno: canela que sobe, calcanhar redondo, peito do pé e dedos.
    const sobe = Math.max(0, -y - 26);
    let de = -21 - sobe * 0.05 + (y > -7 ? (y + 7) ** 2 * 0.07 : 0);
    let ate = 9 + sobe * 0.09;
    if (y > -30) ate = 9 + 33 * Math.pow(Math.min(1, (30 + y) / 21), 0.85);
    if (y > -9) ate = 42 - ((y + 4.5) / 4.5) ** 2 * 2.4;
    if (dx < de || dx > ate) return null;
    // A canela vira riscos de vento no alto; no fim, o pé inteiro se desfaz.
    const falha = Math.max(some, Math.min(0.9, Math.max(0, (sobe - 14) / 40)));
    if (mod(dx * 0.19 + Math.sin(y * 0.09 + q) * 0.35, 1) < falha) return null;
    const borda = Math.min(dx - de, ate - dx, -y + 0.5);
    if (borda < 1.6) return y > -30 || dx - de < 1.6 ? P.D : P.B;
    // Dedos.
    if (dx > 25 && y > -9 && mod(dx - 25, 5.6) < 1.1) return P.D;
    const luz = (dx - de) / (ate - de);
    return luz < 0.3 ? P.B : luz < 0.55 || y > -4 ? P.W : P.w;
  });
}
