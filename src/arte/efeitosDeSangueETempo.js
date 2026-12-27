// Efeitos de Sangue, Tempo e das fusões deles. Sangue é vinho escuro com contorno claro, para não se confundir
// com o rosa dos perigos; Tempo é prata azulada.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';

const { sin, cos, abs, min, max, floor, round, hypot, atan2, PI } = Math;
const mod = (a, n) => ((a % n) + n) % n;
const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);

// Do mais escuro ao mais claro.
const V = ['#2e0a1a', '#5c1030', '#941a3c', '#cc3c58', '#f08a98', '#ffdce0'];
const PRATA = ['#3c4460', '#66708e', '#98a4c0', '#c4d0e8', '#f2f6ff'];

function folhaDeTelas(cena, chave, quadros, larg, alt, desenhar) {
  const telas = Array.from({ length: quadros }, (_, q) => { const t = new Tela(larg, alt); desenhar(t, q); return t.m; });
  folha(cena, chave, quadros, larg, alt, (q, dx, dy) => P[telas[q][floor(dy + alt / 2)][floor(dx + larg / 2)]] ?? null);
}

function sangue(cena) {
  // Estaca que voa para a direita.
  folha(cena, 'estaca', 1, 32, 11, (_, dx, dy) => {
    const u = (dx + 15) / 30; // 0 cauda, 1 ponta
    if (u < 0 || u > 1) return null;
    const meia = u > 0.62 ? 4.2 * (1 - (u - 0.62) / 0.38) : 1.2 + u * 2.6;
    const d = abs(dy);
    if (d > meia + 0.8) return null;
    if (u < 0.3 && mod(floor(dx) + floor(dy), 3) === 0) return null;
    if (d > meia - 0.4) return V[5];
    return dy < 0 ? V[3] : V[2];
  });
  // Gota que cura: clara no alto, com brilho que pisca.
  folha(cena, 'gota_sangue', 2, 14, 16, (q, dx, dy) => {
    const y = dy - 1.6;
    const r = y > 0 ? hypot(dx, y) : abs(dx) / max(0.05, 1 + y / 7.4);
    if (r > 5.4 || dy < -7) return null;
    if (r > 4.2) return V[5];
    if (hypot(dx + 1.6, y - 0.4) < 1.3) return q ? P.w : V[4];
    return dx + y > 2 ? V[2] : V[3];
  });
  // Labaredas de vinho que se abrem em anel (raio 82).
  folha(cena, 'furia', 6, 176, 176, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const lingua = sin(a * 9 + q * 1.3) * 6 + sin(a * 17 - q * 2.1) * 4;
    const fora = 82 * min(1, 0.36 + q * 0.22) + min(0, lingua);
    const dentro = [6, 20, 38, 56, 66, 75][q];
    if (r > fora || r < dentro) return null;
    const f = (r - dentro) / max(1, fora - dentro);
    if (q > 3 && grao(dx / 3, dy / 3, q) < (q - 3) * 0.3) return null;
    if (f > 0.93) return V[5];
    return f > 0.74 ? P.F : f > 0.5 ? P.f : f > 0.24 ? V[3] : (floor(dx) + floor(dy)) % 2 ? V[2] : null;
  });
  // Rosa de cristal: 0 a 2 nasce, 3 e 4 brilha.
  folha(cena, 'rosa', 5, 44, 46, (q, dx, dy) => {
    const g = [0.35, 0.7, 1, 1, 1][q];
    const y = dy + 5;
    const r = hypot(dx, y * 1.1) / g;
    if (dy > 4 && dy < 14 && abs(dx - sin(dy * 0.5)) < 1.4) return dx < 0 ? P.I : P.J; // haste de gelo
    if (dy > 7 && dy < 13 && abs(abs(dx) - (dy - 4) * 0.8) < 2 && abs(dx) < 9 * g) return dx < 0 ? P.i : P.I;
    if (r > 15) return null;
    const a = atan2(y, dx);
    const petala = abs(mod((a / TAU) * 6 + (r > 8 ? 0 : 0.5), 1) - 0.5) * 2;
    const borda = r > 8 ? 15 - petala * 4.5 : 8 - petala * 2;
    if (r > borda) return r > 8 ? null : V[1];
    if (r > borda - 1.5) return V[5];
    if (r < 2.4) return P.G;
    if (q === 4 && abs(dx + y * 1.4 + 6) < 1.3) return P.w;
    return petala > 0.55 ? V[2] : dx + y < 0 ? V[4] : V[3];
  });
  // Raízes de gelo que mostram onde a rosa está armada: 0 nascendo, 1 e 2 pulsando.
  folha(cena, 'rosa_chao', 3, 40, 26, (q, dx, dy) => {
    const r = hypot(dx, dy * 1.55);
    const a = atan2(dy * 1.55, dx);
    const ate = [9, 18, 16.5][q] + sin(a * 7) * 1.4;
    if (r > ate) return null;
    if (r > ate - 1.5) return mod(floor(a * 9 / PI), 3) === 0 ? null : V[3];
    return r > 5 && abs(sin(a * 4 + r * 0.12)) < 0.13 + 0.5 / r ? (q === 1 ? P.I : P.J) : null;
  });
  // A pétala inteira e as três divisões dela, cada uma menor.
  folha(cena, 'petala', 4, 15, 9, (q, dx, dy) => {
    const longo = [7.2, 5.4, 4, 3][q];
    const meia = [3.6, 2.9, 2.2, 1.7][q] * (1 - (dx / longo) ** 2);
    if (abs(dx) > longo - 0.2 || abs(dy) > meia) return null;
    if (q > 1) return dx > 0.5 ? V[5] : V[4];
    return abs(dy) > meia - 1.1 || dx > 5 ? V[5] : dy < 0 ? V[4] : V[3];
  });
  // Coração: calmo, batendo e no pico.
  folha(cena, 'coracao', 3, 26, 24, (q, dx, dy) => {
    const g = [6.4, 7.6, 9][q];
    const x = abs(dx) / g;
    const y = -(dy - 0.5) / g;
    const f = (x * x + y * y - 0.72) ** 3 - x * x * y ** 3 * 1.7;
    if (f > 0.16) return null;
    if (f > 0) return q === 2 ? P.w : V[5];
    if (hypot(dx + g * 0.42, dy + g * 0.34) < 1.7) return P.w;
    if (abs(dy + dx * 0.4 - sin(dx) * 1.6) < 0.7 && q) return P.Q;
    return dx + dy > g * 0.35 ? V[2] : V[3];
  });
  // Foice: lâmina em lua e cabo curto.
  folha(cena, 'foice', 1, 42, 42, (_, dx, dy) => {
    const fora = hypot(dx + 1, dy + 1);
    const dentro = hypot(dx - 3.4, dy - 4.2);
    if (fora < 17 && dentro > 13.6 && dx - dy < 21) {
      return fora > 15.6 ? V[5] : dentro < 15 ? V[1] : dx + dy < -14 ? V[4] : V[3];
    }
    // Cabo preso à ponta de baixo.
    const u = (dx + 7) * 0.9 + (dy - 13) * 0.44;
    const v = abs(-(dx + 7) * 0.44 + (dy - 13) * 0.9);
    return u > -1 && u < 15 && v < 2.5 ? (v > 1.5 ? P.K : u < 1.5 ? P.y : P.n) : null;
  });
  // Morcego do bando: 4 batidas de asa com fome e 4 de barriga cheia. Os olhos são claros, e o contorno também.
  folhaDeTelas(cena, 'morcego_rubro', 8, 30, 24, (t, q) => {
    const asa = [-6, -1, 5, 0][q % 4];
    const cheio = q > 3;
    const cx = 15; const cy = 13;
    for (const s of [-1, 1]) {
      t.parte(poligono([[cx + s * 2, cy - 2], [cx + s * 8, cy + asa - 2], [cx + s * 13, cy + asa * 1.3 + 1], [cx + s * 9, cy + asa * 0.7 + 3], [cx + s * 6, cy + asa * 0.5 + 2], [cx + s * 3, cy + 3]], () => (s < 0 ? 'R' : '6')), '', {});
    }
    t.parte(elipse(cx, cy, cheio ? 4 : 3, cheio ? 4.4 : 3.8), cheio ? 'qrR' : 'rR6');
    t.parte(poligono([[cx - 3, cy - 2], [cx - 3, cy - 7], [cx, cy - 3]], () => 'R'), '');
    t.parte(poligono([[cx + 3, cy - 2], [cx + 3, cy - 7], [cx, cy - 3]], () => '6'), '');
    t.ponto(cx - 2, cy - 2, 'Y'); t.ponto(cx + 1, cy - 2, 'Y');
    t.contornar('5');
  });
  // Lança de luz com sangue na cauda.
  folha(cena, 'lanca_luz', 1, 40, 11, (_, dx, dy) => {
    const u = (dx + 19) / 38;
    if (u < 0 || u > 1) return null;
    const meia = u > 0.7 ? 4.6 * (1 - (u - 0.7) / 0.3) : u > 0.6 ? 4.6 * ((u - 0.55) / 0.15) : 1.1 + u;
    if (abs(dy) > meia) return null;
    if (u < 0.3) return (floor(dx) + floor(dy)) % 2 ? V[3] : V[4];
    return abs(dy) < meia * 0.45 ? P.w : u > 0.6 ? P.y : P.Y;
  });
  // Espinho que sai do chão: broto, de pé e no golpe.
  folha(cena, 'espinho_rubro', 3, 22, 34, (q, dx, dy) => {
    const alto = [12, 21, 29][q];
    const h = 13 - dy; // altura acima do chão
    if (h < 0 || h > alto) return h < 0 && h > -2.5 && abs(dx) < 6 ? P.δ : null;
    const u = dx - (h / alto) ** 2 * 4.5;
    const meia = 4.4 * (1 - h / alto) + 0.5;
    if (abs(u) > meia + 0.8) {
      // Espinhos menores no tronco
      const k = mod(h, 8);
      return h > 4 && h < alto - 6 && k < 2.4 && abs(u) < meia + 3.4 - k ? V[4] : null;
    }
    if (abs(u) > meia - 0.1 || h > alto - 2) return V[5];
    return h < 4 ? P.γ : u < 0 ? V[3] : V[1];
  });
  // Poça e muro da maré.
  folha(cena, 'poca_rubra', 4, 92, 92, (q, dx, dy) => {
    const a = atan2(dy, dx);
    const r = hypot(dx, dy) / (42 + sin(a * 6 + q * 1.57) * 1.7 + sin(a * 4 - q * 1.57) * 1.3);
    if (r > 1) return null;
    if (r > 0.955) return V[5];
    if (r > 0.9) return V[3];
    const onda = mod(r * 3 - q / 4 + sin(a * 3) * 0.08, 1);
    return onda < 0.12 ? V[3] : onda < 0.24 ? V[2] : (floor(dx) + floor(dy)) % 2 ? V[1] : null;
  });
  folha(cena, 'mare_rubra', 4, 96, 90, (q, dx, dy) => {
    const y = ((dy + 45) / 90) * TAU; // emenda em cima e embaixo
    const frente = 32 + sin(y + (q * TAU) / 4) * 7 + sin(y * 3 - (q * TAU) / 4) * 3;
    const u = frente - dx;
    if (u < 0 || dx < -47 + sin(y * 2) * 3) return null;
    if (u < 2.4) return P.w;
    if (u < 6) return V[5];
    if (u < 11 && grao(dx / 2, dy / 2, q) > 0.45) return V[4];
    if (u > 52 && (floor(dx) + floor(dy)) % 2) return null;
    if (u > 66 && mod(floor(dy), 3)) return null;
    const veio = sin(dx * 0.16 + sin(y * 2 + (q * TAU) / 4) * 1.6);
    return veio > 0.72 ? V[3] : veio > 0.1 ? V[2] : V[1];
  });
}

function tempo(cena) {
  // Mostrador de relógio visto do chão (raio 80), com uma rachadura.
  folha(cena, 'relogio', 1, 168, 168, (_, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 81.5) return null;
    const a = atan2(dy, dx);
    const racha = abs(dx * 0.8 - dy * 0.6 - 14 - sin(dy * 0.25) * 4) < 0.9 && dx > 4 && dy < 26;
    if (racha) return null;
    if (r > 80) return PRATA[4];
    if (r > 78.4) return PRATA[2];
    if (r > 73 && r < 74.2) return PRATA[1];
    // Doze marcas, quatro maiores.
    const h = mod((a / TAU) * 12 + 0.5, 1) - 0.5;
    const grande = mod(round((a / TAU) * 12), 3) === 0;
    const lado = abs(h) * (TAU / 12) * r;
    if (r > (grande ? 58 : 65) && r < 72 && lado < (grande ? 2 : 1)) return grande ? PRATA[4] : PRATA[3];
    if (abs(r - 34) < 0.7 && mod((a / TAU) * 36, 1) < 0.5) return PRATA[2];
    if (r < 4) return PRATA[3];
    return r > 74.2 && (floor(dx) + floor(dy)) % 2 ? PRATA[0] : null;
  });
  // Ponteiro que sai do centro para a direita (80 de comprimento).
  folha(cena, 'ponteiro', 1, 88, 15, (_, dx, dy) => {
    const x = dx + 39; // 0 no eixo
    const d = abs(dy);
    if (x < -4 || x > 80) return null;
    if (hypot(x, dy) < 4.6) return hypot(x, dy) < 2 ? PRATA[0] : PRATA[3];
    const ponta = x > 60 ? 5.6 * (1 - (x - 60) / 20) : x > 54 ? 1 + (x - 54) * 0.78 : 1.1;
    if (d > ponta + 0.6) return null;
    return d > ponta - 0.6 ? PRATA[4] : dy < 0 ? PRATA[3] : PRATA[2];
  });
  // Relógio pequeno que se preenche em 8 passos (raio 40).
  folha(cena, 'mostrador', 8, 84, 84, (q, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 40.5 || r < 31) return null;
    const a = mod(atan2(dy, dx) / TAU + 0.25, 1);
    if (r > 39.2) return P.F;
    const m = mod(a * 8, 1);
    if (m < 0.08 || m > 0.92) return r > 33 ? P.Y : null;
    return a < (q + 1) / 8 && r > 34.5 && r < 38 ? ((floor(dx) + floor(dy)) % 2 ? P.f : P.F) : null;
  });
  // Chão parado no tempo (raio 80): losangos de gelo e fios que não se movem.
  folha(cena, 'instante', 1, 168, 168, (_, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 79) return null;
    const a = atan2(dy, dx);
    const teia = abs(mod((a / TAU) * 12, 1) - 0.5) * (TAU / 12) * r;
    if (teia < 0.6 && r > 12) return P.i;
    for (const k of [26, 46, 66]) if (abs(r * cos((mod((a / TAU) * 12, 1) - 0.5) * (TAU / 12)) - k) < 0.7) return P.I;
    return (floor(dx) + floor(dy)) % 2 ? '#a8d8f8' : grao(dx / 3, dy / 3) > 0.7 ? '#dff2ff' : null;
  });
  // Rachas e luz sobre uma estátua.
  folha(cena, 'racha', 1, 20, 18, (_, dx, dy) => {
    if (abs(dx - 1 - sin(dy * 0.9) * 2) < 0.8 && abs(dy) < 6) return P.ψ;
    if (abs(dy - dx * 0.7 - 1) < 0.7 && dx > 1 && dx < 6) return P.ψ;
    if (hypot(dx + 4, dy + 3) < 2.1) return '#e4dfd2';
    return hypot(dx - 4.5, dy - 4) < 2.2 && (floor(dx) + floor(dy)) % 2 ? P.γ : null;
  });
  // Marca do Trovão Adiado: ampulheta que escorre em 4 passos.
  folha(cena, 'marca_tempo', 4, 16, 18, (q, dx, dy) => {
    const y = abs(dy);
    if (y > 8 || abs(dx) > 6) return null;
    if (y > 6.4) return P.K;
    const meia = 0.8 + y * 0.72;
    if (abs(dx) > meia + 1) return null;
    if (abs(dx) > meia) return P.K;
    const cheio = dy < 0 ? y < 6 - q * 1.7 : y > 5.6 - q * 1.6;
    return cheio ? (dx < 0 ? P.x : P.C) : PRATA[4];
  });
  // Sol do Meio-Dia: disco com raios que giram meio passo.
  folha(cena, 'sol', 2, 60, 60, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    if (r < 14) return dx + dy < -8 ? P.w : r < 11 ? P.G : P.y;
    if (r < 15.6) return P.z;
    const p = abs(mod((a / TAU) * 12 + q * 0.5, 1) - 0.5) * 2; // 1 no meio do raio
    const longo = mod(floor((a / TAU) * 12 + q * 0.5), 2) ? 28 : 23;
    if (r > 17 && r < longo && (1 - p) * r * 0.26 < (longo - r) * 0.22) return r < 21 ? P.Y : P.y;
    return null;
  });
  // Rio em anel (raio 88, leito de 40): escamas de água que correm em volta.
  folha(cena, 'rio', 6, 220, 220, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const u = (r - 88) / 20; // -1 na margem de dentro, 1 na de fora
    const a = atan2(dy, dx) / TAU;
    const margem = 1 + sin(a * TAU * 11 - (q * TAU) / 6) * 0.07;
    if (abs(u) > margem) return null;
    if (abs(u) > margem - 0.1) return P.w;
    if (abs(u) > margem - 0.2) return P.I;
    const corre = mod(a * 22 - q / 6 + u * u * 0.9, 1);
    if (corre < 0.1) return P.i;
    if (corre < 0.22) return P.I;
    const faixa = mod(a * 11 - q / 12 + 0.3 * sin(u * 4), 1);
    if (faixa < 0.05) return PRATA[4];
    return corre < 0.6 ? P.H : (floor(dx) + floor(dy)) % 2 ? P.H : P.h;
  });
}

export function gerarEfeitosDeSangueETempo(cena) {
  sangue(cena);
  tempo(cena);
}
