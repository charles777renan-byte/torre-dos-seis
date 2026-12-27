// Efeitos das técnicas, em tons chapados: explosão do Estopim, bota de vento, lascas, raio da moeda, nomes e anéis.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

export function gerarEfeitosDeTecnica(cena) {
  // Estrela de fogo com pontas desiguais que se soltam do meio. Raio 64.
  folha(cena, 'estopim', 7, 140, 140, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const abre = 66 * Math.min(1, 0.42 + q * 0.2);
    const k = a * 11 / TAU;
    const ponta = Math.abs(mod(k, 1) - 0.5) * 2; // 0 no meio da ponta
    const desigual = 0.78 + 0.22 * Math.sin(Math.floor(k) * 4.7 + 1);
    const borda = abre * desigual * (1 - ponta * 0.42) + Math.sin(a * 23 + q) * 1.5;
    const furo = q < 2 ? 0 : (q - 1.4) * 14 + Math.sin(a * 7 + q * 2) * 5;
    if (r > borda || r < furo) return null;
    if (q > 4 && Math.sin(dx * 0.5 + q) + Math.sin(dy * 0.6 - q) > 0.7 - (q - 5) * 0.5) return null;
    const v = (r - furo) / Math.max(1, borda - furo);
    const calor = 1.1 - v - q * 0.09;
    return calor > 0.72 ? P.w : calor > 0.45 ? P.G : calor > 0.2 ? P.F : calor > -0.05 ? P.f : P.g;
  });

  // Bota feita de vento, apontada para a direita, com riscos atrás da sola.
  folha(cena, 'bota_vento', 4, 44, 36, (q, dx, dy) => {
    const pe = dx > -2 && dx < 15 && dy > -9 && dy < 9 - Math.max(0, dx - 9) * 0.2; // sola virada para a frente
    const cano = dx <= -2 && dx > -14 && dy > -6 && dy < 4;
    const bico = Math.hypot(dx - 10, dy - 7) < 6;
    if (pe || cano || bico) {
      if (dx > 11.5) return P.w;
      if (dy < -7 || dy > 11 || dx < -12 || (cano && (dy < -4.5 || dy > 2.5))) return P.D;
      return dy < -2 || dx > 8 ? P.W : dy < 5 ? P.B : P.D;
    }
    const arco = Math.hypot((dx - 4) * 0.8, dy);
    if (dx > 6 && arco > 13 && arco < 15.5 && Math.abs(dy) < 13 && Math.sin(dy * 0.8 + q * 1.6) > -0.3) return arco < 14.2 ? P.w : P.W;
    return null;
  });

  // Lasca de gelo girando: oito direções.
  folha(cena, 'lasca', 8, 14, 14, (q, dx, dy) => {
    const a = q * Math.PI / 8;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    const meia = 1.9 * (1 - Math.abs(u) / 6.4);
    if (Math.abs(u) > 6 || Math.abs(v) > meia + 0.45) return null;
    return q % 4 === 0 && u > 0 ? P.w : v < -0.2 ? P.w : v < 0.9 ? P.I : P.J;
  });

  // Moeda que gira no ar: larga, estreita, de perfil e de volta.
  folha(cena, 'moeda_gira', 6, 14, 14, (q, dx, dy) => {
    const largo = [5.4, 4, 1.6, 0.9, 1.6, 4][q];
    const d = Math.hypot(dx / largo, dy / 5.4);
    if (d > 1) return null;
    return d > 0.8 ? P.C : dx / largo < -0.2 ? P.Q : Math.abs(dx) < 1 && Math.abs(dy) < 2.5 && largo > 3 ? P.C : P.x;
  });

  // Raio da moeda: feixe reto que sai da esquerda, com arcos em volta e uma ponta em lança. Largura 20 na escala 1.
  folha(cena, 'raio_moeda', 5, 376, 56, (q, dx0, dy) => {
    const x = dx0 + 188;
    const ponta = Math.min(1, (376 - x) / 30);
    const boca = Math.min(1, (x + 4) / 18);
    const meia = [11, 9.5, 7, 4, 1.8][q] * ponta * boca;
    const d = Math.abs(dy);
    const some = q > 2 && Math.sin(x * 0.11 + q * 2) > 1.7 - q * 0.42;
    if (d < meia && !some) return d < meia * 0.42 ? P.w : d < meia * 0.7 ? P.Q : d < meia * 0.88 ? P.x : P.C;
    if (q < 4) {
      for (const [fase, abre] of [[0, 15], [2.6, 19]]) {
        const passo = Math.floor(x / 9);
        const f = x / 9 - passo;
        const alto = (i) => Math.sin(i * 2.3 + fase + q * 1.9) * abre * ponta;
        const y = alto(passo) * (1 - f) + alto(passo + 1) * f;
        if (Math.abs(dy - y) < 1.1 && Math.sin(passo * 1.7 + q * 2.4 + fase) > -0.2) return q < 2 ? P.Q : P.x;
      }
      // Anel de choque perto da mão.
      const anel = Math.hypot((x - 26) * 2.4, dy);
      if (Math.abs(anel - 13 - q * 4) < 1.4) return P.w;
    }
    return null;
  });

  // Página solta com um nome riscado. O segundo quadro clareia, no aperto do fim.
  folha(cena, 'pagina_nome', 2, 14, 16, (q, dx, dy) => {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (ax > 5.5 || ay > 7 || (dx > 2.5 && dy < -4.5 && dx - dy > 8.5)) return null;
    if (ax > 4.5 || ay > 6) return P.K;
    const linha = [-3.5, -0.5, 2.5].findIndex((y) => Math.abs(dy - y) < 0.6);
    if (linha >= 0 && dx < [2, 3, 0][linha]) return q ? P.w : P.Z;
    return q ? P.P : dx > 3 ? P.T : P.t;
  });

  // O nome é cobrado: um risco de tinta desce, abre e escorre.
  folha(cena, 'nome_cai', 6, 64, 92, (q, dx, dy) => {
    const topo = -44;
    const fundo = [-6, 34, 40, 42, 42, 42][q];
    if (dy < topo || dy > fundo) return null;
    const t = (dy - topo) / (fundo - topo);
    const meia = [3, 7, 9, 6, 3.4, 1.4][q] * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** 0.6;
    const x = dx - dy * 0.22 + Math.sin(dy * 0.3 + q) * 0.8;
    const d = Math.abs(x);
    if (q > 2 && Math.sin(dy * 0.45 + q * 1.7) > 1.7 - (q - 2) * 0.45) return null;
    if (d < meia) return d < meia * 0.3 ? P.w : d < meia * 0.6 ? P.P : d < meia * 0.85 ? P.U : P.Z;
    // Respingos de tinta para os lados.
    if (q > 0) for (let i = 0; i < 9; i++) {
      const lado = i % 2 ? 1 : -1;
      const px = lado * (6 + ((i * 7) % 11) + q * 3.4);
      const py = -20 + ((i * 13) % 44) + q * 2;
      if (Math.hypot(dx - px, dy - py) < 2.6 - q * 0.36) return i % 3 ? P.U : P.P;
    }
    return null;
  });

  // Anéis finos que se apertam em direção ao corpo, vistos de cima. Raio 64. Pontilhados, para não esconder o chão.
  folha(cena, 'limite', 6, 136, 116, (q, dx, dy0) => {
    const dy = dy0 * 1.18;
    const r = Math.hypot(dx, dy);
    if (r > 65 || r < 12) return null;
    const a = Math.atan2(dy, dx);
    if (r > 63) return mod(a * 24 / TAU + q / 6, 1) < 0.62 ? P.Y : null;
    // Os vãos entre os anéis diminuem perto do meio: é o espaço esticando.
    const u = Math.log(r / 10) / Math.log(6.4);
    const fase = mod(u * 5 + q / 6, 1);
    const fio = 1.05 / (r * 0.54);
    if (fase > fio * 1.6) return null;
    return mod(a * 40 / TAU + Math.floor(u * 5 + q / 6) * 0.5, 1) < 0.55 ? (r < 30 ? P.w : P.Y) : null;
  });

  segundaLeva(cena);
}

const { abs, hypot, atan2, sin, cos, min, max, floor, PI } = Math;
/** Um raio reto que afina até a ponta: verdadeiro se (dx, dy) está dentro dele. */
const raioReto = (dx, dy, angulo, longe, meia) => {
  const u = dx * cos(angulo) + dy * sin(angulo);
  return u > 0 && u < longe && abs(-dx * sin(angulo) + dy * cos(angulo)) < meia * (1 - u / longe) + 0.35;
};
/** Buracos que comem a borda no fim do efeito. */
const furado = (dx, dy, q, desde, forca = 0.5) => q > desde && sin(dx * 0.5 + q) + sin(dy * 0.6 - q) > 0.8 - (q - desde) * forca;

/** Devolução, Vento Contrário, Voto de Gelo, Adagas-Farol, Devorar, Arsenal Celeste e as formas finais. */
function segundaLeva(cena) {
  // A técnica muda de forma: uma estrela de oito pontas que se abre em anel. Raio 62.
  folha(cena, 'forma_final', 8, 132, 132, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const anel = 62 * min(1, 0.3 + q * 0.17);
    const meia = [6, 6, 5, 4, 3, 2, 1.4, 0.8][q];
    if (abs(r - anel) < meia) return r < anel - meia * 0.3 ? P.w : r < anel + meia * 0.4 ? P.Y : P.y;
    if (q > 5) return null;
    for (let i = 0; i < 8; i++) {
      const longa = i % 2 === 0;
      if (raioReto(dx, dy, i * PI / 4 + q * 0.05, (longa ? 64 : 40) * (1 - q * 0.12), (longa ? 5 : 3.4) * (1 - q * 0.13))) return r < 26 - q * 3 ? P.w : r < 42 ? P.Y : P.y;
    }
    return null;
  });

  // O golpe guardado: um sinal em brasa atrás do corpo, com quatro setas para fora.
  folha(cena, 'sinal_devolve', 3, 48, 48, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    if (abs(r - 17) < 1.3) return mod(a * 16 / TAU + q / 3, 1) < 0.7 ? P.F : P.f;
    if (abs(r - 13.5) < 0.6) return P.f;
    const lado = abs(mod(a + PI / 4, PI / 2) - PI / 4); // 0 no meio de cada lado
    const bico = 23 - lado * 26;
    return r > 17 && r < bico ? (r > bico - 2 ? P.G : P.F) : null;
  });

  // Tudo o que entrou sai: um anel de dentes largos voltados para fora. Raio 64.
  folha(cena, 'devolucao', 7, 140, 140, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const abre = 66 * min(1, 0.34 + q * 0.2);
    const k = a * 14 / TAU + (q % 2) * 0.12;
    const dente = 1 - abs(mod(k, 1) - 0.5) * 2;
    const fora = abre * (0.8 + 0.2 * dente);
    const dentro = abre * (0.36 + q * 0.085) + sin(a * 9 + q) * 2;
    if (r > fora || r < dentro || furado(dx, dy, q, 4)) return q < 2 && r < 12 ? P.w : null;
    const v = (r - dentro) / max(1, fora - dentro);
    const calor = v - q * 0.07; // mais quente na frente da onda
    return calor > 0.74 ? P.w : calor > 0.5 ? P.G : calor > 0.26 ? P.F : calor > 0 ? P.f : P.g;
  });

  // Um arco de vento de guarda, com a barriga para a direita.
  folha(cena, 'vento_guarda', 4, 16, 30, (q, dx, dy) => {
    const d = hypot(dx + 12, dy);
    const meia = 2.3 * (1 - (abs(dy) / 14) ** 2);
    if (meia <= 0 || abs(d - 14 - sin(dy * 0.5 + q * 1.6) * 0.7) > meia) return null;
    return d > 14.4 ? P.w : d > 13.2 ? P.W : P.B;
  });

  // O que veio volta: três arcos que saem empurrando para a direita.
  folha(cena, 'contravento', 5, 60, 48, (q, dx, dy) => {
    for (let i = 0; i < 3; i++) {
      const frente = -14 + q * 7 - i * 8;
      const d = hypot((dx - frente) + 16, dy);
      const meia = (3 - i * 0.6 - q * 0.42) * (1 - (abs(dy) / (18 - i * 3)) ** 2);
      if (meia > 0.2 && dx > frente - 12 && abs(d - 16) < meia) return d > 16.4 ? P.w : i ? P.B : P.W;
    }
    if (q < 3 && abs(dy) < 1 && dx > -24 + q * 8 && dx < -10 + q * 8) return P.W;
    return null;
  });

  // Projétil que mudou de lado: uma gota de vento que voa para a direita.
  folha(cena, 'projetil_vento', 3, 20, 12, (q, dx, dy) => {
    const cauda = dx < 2;
    const meia = cauda ? 3.4 * max(0, (dx + 9) / 11) : 3.4 * Math.sqrt(max(0, 1 - ((dx - 2) / 4.4) ** 2));
    const y = dy + (cauda ? sin(dx * 0.9 + q * 2.1) * 1.1 : 0);
    if (abs(y) > meia) return null;
    return abs(y) < meia * 0.45 && dx > -3 ? P.w : abs(y) < meia * 0.8 ? P.W : P.B;
  });

  // Cristal do voto; o segundo quadro é o brilho.
  folha(cena, 'cristal_voto', 2, 9, 15, (q, dx, dy) => {
    const d = abs(dx) / 3.6 + abs(dy) / 7;
    if (d > 1) return null;
    if (q) return d > 0.75 ? P.I : P.w;
    return d > 0.78 ? P.J : dx < -0.4 ? P.w : dy < 1 ? P.i : P.I;
  });

  // O voto se quebra: lanças de gelo que saltam em volta. Raio 64.
  folha(cena, 'voto_quebra', 7, 140, 140, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const abre = 66 * min(1, 0.36 + q * 0.24);
    const some = max(0, (q - 2) * 11);
    const i = Math.round(atan2(dy, dx) * 14 / TAU); // a lança mais próxima deste ponto
    const a = i * TAU / 14;
    const vivo = r >= some && !furado(dx, dy, q, 4, 0.3);
    if (vivo && r < 7 && q < 3) return P.w;
    if (vivo && raioReto(dx, dy, a, abre * (i % 2 ? 0.74 : 1), 7.4 - q * 0.6)) {
      const v = -dx * sin(a) + dy * cos(a);
      return v < -1.2 ? P.w : v < 0.6 ? P.i : v < 2.2 ? P.I : P.J;
    }
    if (q > 0 && q < 6 && abs(r - abre * 0.72) < 1.8 - q * 0.22) return q < 4 ? P.w : P.i;
    return null;
  });

  // Quadros 0 a 3: a adaga cravada, com a pedra pulsando e a fita ao vento. Quadro 4: em voo, para a direita.
  folha(cena, 'adaga_farol', 5, 26, 26, (q, dx, dy) => {
    if (q === 4) {
      if (dx > 0 && dx < 12 && abs(dy) < 2.3 * (1 - dx / 12.5)) return dy < 0 ? P.w : P.t;
      if (abs(dx + 0.5) < 1.1 && abs(dy) < 4) return P.y;
      if (dx < -1 && dx > -8 && abs(dy) < 1.2) return P.N;
      if (hypot(dx + 9, dy) < 2) return P.x;
      return dx < -9 && dx > -13 && abs(dy - sin(dx) * 1.2) < 0.8 ? P.Q : null;
    }
    const pulso = [0, 1, 2, 1][q];
    if (dy > -1 && dy < 9 && abs(dx) < 2.4 * (1 - (dy - 1) / 11)) return dx < 0 ? P.w : P.T;
    if (abs(dy + 1.5) < 1.1 && abs(dx) < 4.6) return abs(dx) > 3.4 ? P.z : P.y;
    if (dy < -2 && dy > -8 && abs(dx) < 1.2) return floor(dy) % 2 ? P.N : P.n;
    if (hypot(dx, dy + 9) < 1.8 + pulso * 0.5) return pulso ? P.w : P.x;
    if (pulso && abs(hypot(dx, dy + 9) - 3 - pulso) < 0.5 && mod(atan2(dy + 9, dx) * 8 / TAU, 1) < 0.5) return P.Q;
    const fita = -9 + sin(dx * 0.8 + q * 1.6) * 1.3 + dx * 0.25;
    if (dx > 2 && dx < 10 && abs(dy - fita) < 0.9) return P.x;
    // O chão rachado onde ela entrou.
    return dy > 8 && dy < 10.5 && abs(dx) < 6 - (dy - 8) && mod(floor(dx) + floor(dy), 3) ? P.C : null;
  });

  // Para onde a esquiva vai: um aro deitado no chão que gira em volta da adaga.
  folha(cena, 'farol_alvo', 4, 52, 34, (q, dx, dy) => {
    const r = hypot(dx / 23, dy / 14);
    const a = atan2(dy / 14, dx / 23);
    if (abs(r - 0.92) < 0.055) return mod(a * 6 / TAU + q / 4, 1) < 0.62 ? P.x : null;
    return abs(r - 0.66) < 0.05 && mod(a * 10 / TAU - q / 4, 1) < 0.4 ? P.Q : null;
  });

  // A chegada do salto: raios tortos que saem do ponto. Raio 44.
  folha(cena, 'farol_salto', 6, 104, 104, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const miolo = [16, 18, 13, 8, 0, 0][q];
    if (r < miolo + sin(a * 7 + q) * 3) return r < miolo * 0.6 ? P.w : r < miolo * 0.85 ? P.Q : P.x;
    const longe = 50 * min(1, 0.5 + q * 0.25);
    const some = max(0, (q - 2) * 14);
    if (r < some || r > longe) return null;
    for (let i = 0; i < 9; i++) {
      const passo = floor(r / 8);
      const f = r / 8 - passo;
      const torto = (n) => sin(n * 2.7 + i * 1.9 + q * 1.3) * 0.22;
      const alvo = i * TAU / 9 + (i % 2) * 0.2 + torto(passo) * (1 - f) + torto(passo + 1) * f;
      const d = abs(mod(a - alvo + PI, TAU) - PI) * r;
      const meia = (2.6 - q * 0.3) * (1 - r / 58);
      if (d < meia) return d < meia * 0.45 ? P.w : d < meia * 0.75 ? P.Q : P.C;
    }
    return null;
  });

  // Presa de sombra que voa para a direita.
  folha(cena, 'dente_sombra', 2, 14, 10, (q, dx, dy) => {
    const y = dy - (dx * dx) * 0.03 + 1;
    const meia = 3.2 * (1 - (dx + 6) / 12.5);
    if (dx < -6 || dx > 6.4 || abs(y) > meia) return null;
    return dx < -4 ? P.U : y < -meia * 0.1 ? P.w : q ? P.P : P.T;
  });

  // Duas mandíbulas de sombra: abertas, fechando, fechadas, desfeitas. Raio 34.
  folha(cena, 'boca_sombra', 7, 80, 108, (q, dx, dy) => {
    const vao = [24, 15, 6, 0, 0, 0, 0][q];
    const lado = dy < 0 ? -1 : 1;
    const y = abs(dy) - vao;
    const serra = (1 - abs(mod(dx / 9 + (lado > 0 ? 0.5 : 0), 1) - 0.5) * 2) * 9; // dentes de cima e de baixo se encaixam
    const casco = Math.sqrt(max(0, 1 - (dx / 35) ** 2)) * 27;
    if (abs(dx) > 34 || y > casco) return null;
    if (y < 0) return y > -serra * (vao ? 1 : 0) && abs(dx) < 30 ? (y > -serra * 0.35 ? P.t : P.w) : null;
    if (q > 3 && (furado(dx * 0.6, dy * 0.6, q, 4, 0.7) || y > casco * (1.3 - (q - 3) * 0.24))) return null;
    if (!vao && y < 1.6) return P.w; // a linha dos dentes cerrados
    if (!vao && y < 6 && mod(dx / 9, 1) < 0.16) return P.T;
    // Um olho rasgado de cada lado, só em cima.
    if (lado < 0 && abs(abs(dx) - 15) < 5 && abs(y - 12 + (abs(dx) - 15) * 0.4) < 2 - abs(abs(dx) - 15) * 0.3) return P.P;
    return y > casco - 2 ? P.P : y > casco - 6 ? P.U : P.Z;
  });

  // Portal, em cinzas para receber a cor do elemento: abre no primeiro quadro e gira nos outros.
  folha(cena, 'portal_luz', 4, 32, 32, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    if (!q) return abs(r - 6) < 1.6 ? P.w : r < 4 ? '#3a3f7a' : null;
    if (r > 14.5) return null;
    if (r > 11.4) return mod(a * 9 / TAU + q / 3, 1) < 0.72 || r < 12.6 ? (r < 13 ? P.w : P.t) : null;
    if (r > 10) return P.T;
    return abs(mod(a * 3 / TAU + r * 0.12 - q / 3, 1) - 0.5) < 0.12 ? '#8b90c8' : '#2a2c5ad0';
  });

  // Espada, lança, machado e adaga dupla, de ponta para a direita, em cinzas.
  folha(cena, 'arma_celeste', 4, 36, 18, (q, dx, dy) => {
    const y = abs(dy);
    if (q === 0) {
      if (dx > -5 && dx < 16 && y < 2.6 * min(1, (16.5 - dx) / 6)) return dy < 0 ? P.w : P.T;
      if (abs(dx + 6) < 1.3 && y < 5.5) return P.t;
      return dx < -7 && dx > -13 && y < 1.3 ? '#6a6e9c' : hypot(dx + 14, dy) < 1.9 ? P.w : null;
    }
    if (q === 1) {
      if (dx > 6 && dx < 17 && y < 3.6 * min((dx - 5) / 3, (17.2 - dx) / 8)) return dy < 0 ? P.w : P.T;
      return dx > -16 && dx <= 6 && y < 1.1 ? (dy < 0 ? P.t : '#6a6e9c') : dx > 3 && dx < 5.5 && y < 3 ? P.w : null;
    }
    if (q === 2) {
      if (dx > 3 && dx < 13 && y < 8.4 && hypot(dx - 1, dy) < 11.8 && y > (9 - dx) * 0.5 - 2) return hypot(dx - 1, dy) > 9.4 ? P.w : dy < 0 ? P.t : P.T;
      return dx > -16 && dx < 9 && y < 1.2 ? (dy < 0 ? P.t : '#6a6e9c') : null;
    }
    if (dx > 0 && dx < 14 && y < 3.2 * (1 - dx / 14.5)) return dy < 0 ? P.w : P.T;
    if (dx < -2 && dx > -14 && y < 2.4 * (1 + dx / 14.5)) return dy < 0 ? P.t : P.T;
    return abs(dx + 1) < 1.4 && y < 5 ? P.w : null;
  });

  // Onde a arma cai: um clarão de quatro pontas.
  folha(cena, 'arma_cai', 5, 48, 48, (q, dx, dy) => {
    for (let i = 0; i < 4; i++) if (raioReto(dx, dy, i * PI / 2 + 0.3, 23 - q * 3.4, 4.6 - q * 0.9)) return hypot(dx, dy) < 9 - q ? P.w : P.Y;
    const r = hypot(dx, dy);
    return abs(r - 6 - q * 4) < 1.7 - q * 0.3 ? P.y : null;
  });

  // Arma cravada que estoura em luz. Raio 32.
  folha(cena, 'arma_estoura', 6, 72, 72, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const abre = 33 * min(1, 0.45 + q * 0.22) * (0.88 + 0.12 * cos(a * 12));
    const furo = max(0, (q - 1) * 7.5);
    if (r > abre || r < furo || furado(dx, dy, q, 3)) return null;
    const v = (r - furo) / max(1, abre - furo);
    return v < 0.4 ? P.w : v < 0.68 ? P.Y : v < 0.88 ? P.y : P.z;
  });

  // Pólvora no chão; nos outros quadros, já com faíscas.
  folha(cena, 'monte_polvora', 3, 14, 8, (q, dx, dy) => {
    if (dy < 3.5 && dy > abs(dx) * 0.7 - 2.4) return q && mod(floor(dx * 1.7) + floor(dy) * 2 + q, 5) === 0 ? P.G : (floor(dx) + floor(dy)) % 2 ? P.K : P.N;
    return q && hypot(dx - (q === 1 ? -3 : 3), dy + 2.6) < 0.9 ? P.F : null;
  });

  // O chão vira céu por um instante: um disco escuro com estrelas, cercado de anéis. Raio 100.
  folha(cena, 'ceu_abre', 8, 208, 180, (q, dx, dy0) => {
    const dy = dy0 * 1.16;
    const r = hypot(dx, dy);
    const abre = 100 * min(1, 0.34 + q * 0.22);
    if (r > abre + 1) return null;
    const a = atan2(dy, dx);
    const meia = [5, 5, 4, 3.4, 2.8, 2.2, 1.6, 1][q];
    if (r > abre - meia) return r > abre - meia * 0.5 ? P.w : P.Y;
    if (abs(r - abre * 0.72) < 0.9 && mod(a * 30 / TAU + q / 4, 1) < 0.6) return P.Y;
    if (abs(r - abre * 0.42) < 0.9 && mod(a * 18 / TAU - q / 4, 1) < 0.6) return P.w;
    if (q > 4 && furado(dx, dy, q, 4, 0.4)) return null;
    const x = floor((dx + 104) / 2);
    const y = floor((dy0 + 90) / 2);
    const acaso = mod(sin(x * 12.9 + y * 78.2) * 43758.5, 1);
    return acaso > 0.985 ? P.w : acaso > 0.965 ? P.Y : ['#1c1e58b0', '#1c1e58b0', '#1c1e58a8', '#1c1e58a0', '#1c1e5890', '#1c1e5870', '#1c1e5850', '#1c1e5830'][q];
  });
}
