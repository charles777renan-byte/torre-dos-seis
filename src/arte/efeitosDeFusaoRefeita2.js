// Segunda metade das fusões refeitas: as de Sangue, as de Tempo e a Guarda Abissal. Sangue é vinho e vermelho fechado, longe do rosa dos avisos.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { capsula, elipse, poligono } from './boneco.js';
import { pintar, relampago } from './efeitosDeRai.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, sqrt, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);
const xadrez = (x, y) => (floor(x) + floor(y)) % 2 === 0;
const V = ['#2e0a1a', '#5c1030', '#941a3c', '#c82c40', '#ec5a50', '#ffe0d0'];
const PRATA = ['#3c4460', '#66708e', '#98a4c0', '#c4d0e8', '#f2f6ff'];
/** De que lado da curva do coração o ponto está: menor que 0 é dentro. */
const coracao = (dx, dy, g) => { const x = abs(dx) / g; const y = -dy / g; return (x * x + y * y - 0.72) ** 3 - x * x * y ** 3 * 1.7; };

export const PINTURAS_DO_TEMPO = {
  // Guarda Abissal: lâminas de gelo negro, poucas e compridas, com o fundo roxo.
  guarda(cena) {
    folha(cena, 'nova_abissal', 6, 176, 176, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx); const n = mod((a / TAU) * 9, 9); const k = mod(n, 1) - 0.5;
      const R = 84 * min(1, 0.42 + q * 0.26) * (floor(n) % 2 ? 0.74 : 1); const dentro = [0, 6, 20, 38, 56, 70][q];
      if (r > R || r < dentro) return null;
      if (q > 3 && grao(dx / 4, dy / 4, q) < (q - 3) * 0.3) return null;
      const meia = 13 * min(1, r / 26) * (1 - r / R) ** 0.72 + 0.8; const d = k * (TAU / 9) * r;
      if (abs(d) > meia) return r < R * 0.42 && xadrez(dx, dy) ? '#2a1a5c' : null;
      if (abs(d) > meia - 1.5) return P.i;
      return abs(d) < 1 ? '#ffffff' : d < 0 ? P.J : r < R * 0.5 ? '#3a1c70' : '#1f3274';
    });
  },

  // Batimento: o anel é um coração que cresce pelo chão.
  batimento(cena) {
    folha(cena, 'onda_coracao', 6, 184, 176, (q, dx, dy) => {
      const g = [22, 42, 57, 67, 72, 75][q]; const f = coracao(dx, dy + g * 0.02, g); const dentro = coracao(dx, dy + g * 0.02, g * [0.5, 0.72, 0.82, 0.88, 0.93, 0.96][q]);
      if (f > 0 || dentro < 0) return null;
      if (q > 3 && grao(dx / 3, dy / 3, q) < (q - 3) * 0.34) return null;
      const borda = coracao(dx, dy + g * 0.02, g - 2.4);
      return borda > 0 ? '#ffffff' : coracao(dx, dy + g * 0.02, g - 6) > 0 ? V[4] : coracao(dx, dy + g * 0.02, g - 11) > 0 ? V[3] : V[2];
    });
    folha(cena, 'coracao_vivo', 3, 40, 38, (q, dx, dy) => {
      const g = [10.4, 12.6, 15][q]; const f = coracao(dx, dy - 1, g);
      if (f > 0) return coracao(dx, dy - 1, g + 2.2) <= 0 ? (q ? '#ffffff' : V[0]) : null;
      const raio = abs(dx - (mod(floor(dy / 4), 2) ? 2.4 : -2.4) * (1 - abs(mod(dy, 4) - 2) / 2) - dy * 0.12); // rachado por um raio
      if (raio < 1.3 + q * 0.4) return q ? '#ffffff' : P.x;
      if (hypot(dx + g * 0.44, dy + g * 0.3) < 2.4) return V[5];
      return dx + dy > g * 0.4 ? V[1] : dx + dy > -g * 0.2 ? V[2] : V[3];
    });
  },

  // Dança das Foices: lâmina dupla com fio de vento, e o disco que ela risca no chão.
  foices(cena) {
    pintar(cena, 'foice_vento', 1, 72, 72, (t) => {
      t.parte(capsula([16, 60], [42, 20], 2.2, 1.8), 'nNk');
      const lua = (cx, cy, R, r, ox, oy) => (x, y) => { const f = hypot(x - cx, y - cy); const d = hypot(x - cx - ox, y - cy - oy); return f < R && d > r ? (f > R - 2.2 ? 'w' : f > R - 4 ? 'φ' : d < r + 1.6 ? 'χ' : f > R - 6 ? 'R' : 'ψ') : null; };
      t.parte(lua(36, 34, 27, 24, 7, 11), '');
      t.parte(elipse(42, 20, 4, 4), 'Yyz');
    });
    folha(cena, 'giro_foice', 3, 88, 88, (q, dx, dy) => {
      const r = hypot(dx, dy); const u = mod((atan2(dy, dx) - (q * TAU) / 6) / PI, 1); // duas caudas
      const larg = 13 * u; const d = 40 - r;
      if (d < 0 || d > larg) return null;
      return d < 1.8 ? '#ffffff' : d < larg * 0.3 ? V[3] : u > 0.5 || xadrez(dx, dy) ? (d < larg * 0.66 ? V[2] : V[1]) : null;
    });
  },

  // Bando Noturno: morcegos de asa aberta e uma mordida que se fecha na presa.
  bando(cena) {
    pintar(cena, 'morcego_noturno', 8, 52, 38, (t, q) => {
      const bate = [-12, -3, 8, 1][q % 4]; const cheio = q > 3; const [cx, cy] = [26, 20];
      for (const s of [-1, 1]) {
        const p = (x, y) => [cx + s * x, cy + y];
        t.parte(poligono([p(2, -3), p(11, bate * 0.8 - 3), p(24, bate + 1), p(19, bate * 0.6 + 4), p(17, bate * 0.5 + 8), p(12, bate * 0.35 + 5), p(9, bate * 0.2 + 9), p(3, 5)], () => (s < 0 ? 'P' : 'U')), '');
        t.parte(capsula(p(3, -2), p(11, bate * 0.8 - 2), 1, 0.7), 'PUU'); t.parte(capsula(p(11, bate * 0.8 - 2), p(23, bate + 1), 0.9, 0.5), 'PUU');
      }
      t.parte(elipse(cx, cy + 1, cheio ? 6.4 : 4.6, cheio ? 6.8 : 5.6), cheio ? 'qrR' : 'UUZ');
      for (const s of [-1, 1]) t.parte(poligono([[cx + s * 1, cy - 3], [cx + s * 4.6, cy - 11], [cx + s * 5, cy - 1]], () => (s < 0 ? 'U' : 'Z')), '');
      for (const s of [-3, 2]) { t.ponto(cx + s, cy - 2, 'x'); t.ponto(cx + s + (s < 0 ? 1 : 0), cy - 1, 'x'); }
      t.ponto(cx - 2, cy + 3, 'w'); t.ponto(cx + 1, cy + 3, 'w');
    });
    pintar(cena, 'presas', 6, 48, 48, (t, q) => {
      const abre = [13, 9, 3, 1, 5, 9][q];
      if (q === 2 || q === 3) t.parte((x, y) => (abs(y - 24) < 3.4 * (1 - abs(x - 24) / 22) ? (q === 2 ? 'w' : 'r') : null), '');
      if (q < 5) for (const s of [-1, 1]) {
        t.parte((x, y) => { const v = (24 - y) * s - abre; const d = abs(x - 24); return d < 16 && v > 4 - (d / 16) ** 2 * 7 && v < 8 - (d / 16) ** 2 * 6 ? (q > 3 ? 'R' : 'r') : null; }, ''); // gengiva
        for (const x of [-12, -5, 5, 12]) { const l = abs(x) === 5 ? 6 : 10; const y0 = 24 - s * (abre + 5 - (x / 16) ** 2 * 6); t.parte(poligono([[24 + x - 3, y0], [24 + x + 3, y0], [24 + x, y0 + s * l]], () => (q > 3 ? 'T' : 'w')), ''); }
      }
      if (q > 2) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; const k = (q - 1) * 5; t.parte(elipse(24 + cos(a) * k, 24 + sin(a) * k + (q - 2) * 2, 1.7, 2), 'qrR'); }
    });
  },

  // Martírio: auréola de pontas atrás de quem luta, lanças compridas e uma estrela de quatro pontas no acerto.
  martirio(cena) {
    folha(cena, 'aureola', 2, 88, 88, (q, dx, dy) => {
      const r = hypot(dx, dy); const k = mod((atan2(dy, dx) / TAU) * 16 + q * 0.5, 1) - 0.5; const longa = mod(floor((atan2(dy, dx) / TAU) * 16 + q * 0.5), 2);
      if (abs(r - 24) < 1.2) return '#ffffff'; if (abs(r - 26.4) < 1.2) return P.y; if (abs(r - 20.6) < 0.8) return V[3];
      const fim = longa ? 42 : 35;
      return r > 29 && r < fim && abs(k) * r * 0.39 < (fim - r) * 0.24 ? (abs(k) * r * 0.39 < 0.7 ? '#ffffff' : P.y) : null;
    });
    const lanca = (nome, l, meia) => folha(cena, nome, 1, l, meia * 2 + 5, (_, dx, dy) => {
      const u = (dx + l / 2 - 1) / (l - 2); const d = abs(dy);
      if (u < 0 || u > 1) return null;
      const larg = u > 0.72 ? meia * (1 - (u - 0.72) / 0.28) : u > 0.64 ? meia * ((u - 0.6) / 0.12) : meia * (0.14 + u * 0.45);
      if (d > larg + 0.9) return null;
      if (d > larg) return u > 0.6 ? P.z : V[1];
      return u < 0.42 ? (d < larg * 0.4 ? V[4] : V[3]) : d < larg * 0.42 ? '#ffffff' : P.y;
    });
    lanca('lanca_martirio', 78, 6); lanca('lanca_pequena', 22, 3);
    folha(cena, 'cruz_luz', 5, 68, 68, (q, dx, dy) => {
      const alto = [16, 31, 27, 17, 7][q]; const larg = [4.6, 5, 3.4, 2, 1][q];
      const f = min(abs(dx) / larg + abs(dy) / alto, abs(dy) / larg + abs(dx) / (alto * 0.7));
      if (f < 1) return f < 0.6 ? '#ffffff' : P.y;
      const r = hypot(dx, dy); const R = 8 + q * 5;
      return abs(r - R) < 1.8 - q * 0.3 && mod((atan2(dy, dx) / TAU) * 12, 1) < 0.6 ? V[3] : null;
    });
  },

  // Maré Rubra: redemoinho de vinho aos pés, e uma crista branca que não some com a tela cheia.
  mareRubra(cena) {
    folha(cena, 'poca_mare', 4, 96, 96, (q, dx, dy) => { // raio 42
      const r = hypot(dx, dy); const a = atan2(dy, dx); const b = mod((a / TAU) * 3 + r / 34 - q / 12, 1); const borda = 42 + sin(a * 3 + r - (q * TAU) / 4) * 1.2 + (b < 0.3 ? 3 : 0);
      if (r > borda) return null;
      if (r > borda - 1.8) return V[5]; if (r > borda - 4) return V[4];
      return b < 0.07 ? V[5] : b < 0.17 ? V[4] : b < 0.4 ? V[3] : b < 0.7 ? V[2] : V[1];
    });
    folha(cena, 'crista_rubra', 4, 56, 90, (q, dx, dy) => { // emenda em cima e embaixo, na mesma linha do muro
      const y = ((dy + 45) / 90) * TAU; const frente = 18 + sin(y + (q * TAU) / 4) * 7 + sin(y * 3 - (q * TAU) / 4) * 3; const u = frente - dx;
      if (u < -7) return null;
      if (u < 0) { const k = mod((y * 5) / TAU + q * 0.25, 1); return hypot(u + 3.5, (k - 0.5) * 18) < 2.6 ? '#ffffff' : null; } // pingos à frente
      if (u < 4) return '#ffffff'; if (u < 8) return V[5];
      return u < 17 && mod(y * 1.9 + u * 0.12 + sin(y * 6), 1) < 0.42 - u * 0.015 ? V[5] : null; // garras de espuma
    });
  },

  // Brasa Eterna: doze chamas de mostrador, e uma coluna no meio.
  brasaEterna(cena) {
    folha(cena, 'flor_brasa', 7, 124, 124, (q, dx, dy) => { // raio 50
      const r = hypot(dx, dy); const h = (atan2(dy, dx) / TAU) * 12; const k = mod(h + 0.5, 1) - 0.5; const n = mod(floor(h + 0.5) + 3, 12); // a hora 0 é a do alto
      const acesa = q > 2 || n < (q + 1) * 4; const some = max(0, q - 4) * 0.32;
      if (some && grao(dx / 3, dy / 3, q) < some) return null;
      const miolo = [12, 20, 24, 20, 13, 7, 0][q] * (1 + sin(atan2(dy, dx) * 6 + q) * 0.14);
      if (r < miolo) return r < miolo * 0.5 ? '#ffffff' : r < miolo * 0.75 ? P.G : P.F;
      const de = 20 + max(0, q - 3) * 5; const ate = [38, 46, 54, 58, 58, 57, 56][q] - (n % 3 ? 7 : 0); const u = (r - de) / (ate - de);
      if (acesa && u > 0 && u < 1) { const larg = 9.5 * sin(min(1, u * 1.5 + 0.24) * PI * 0.62) * (1 - u) ** 0.55; const d = abs(k * (TAU / 12) * r + sin(u * 5 + q) * 1.6 * u); if (d < larg) return d < larg * 0.32 ? P.G : d < larg * 0.66 ? P.F : P.f; }
      return abs(r - 50) < 1.4 && q > 1 ? P.g : null;
    });
  },

  // Instante Zero: a redoma racha como o vidro de um relógio, e os cacos voam.
  instante(cena) {
    folha(cena, 'quebra_tempo', 7, 184, 184, (q, dx, dy) => { // raio 80
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      if (q === 0) { // só as rachaduras
        const k = abs(sin(a * 5.5 + sin(r * 0.16) * 0.55)) * r;
        return r < 80 && (k < 2.4 || abs(r - 36 - sin(a * 7) * 5) < 1.2 || abs(r - 61 - sin(a * 5 + 1) * 5) < 1.2) ? '#ffffff' : r < 80 && xadrez(dx, dy) ? P.I : null;
      }
      for (let i = 0; i < 34; i++) {
        const an = i * 2.39996; const casa = 14 + (i / 34) * 50; const longe = casa + (q - 1) * (4 + (i % 4) * 1.6); const T = (21 - (i % 3) * 4) * (1 - (q - 1) * 0.12);
        const x = dx - cos(an) * longe; const y = dy - sin(an) * longe; if (abs(x) > T || abs(y) > T || T < 1.5) continue;
        const g = i * 1.7 + q * 0.4 * (i % 2 ? 1 : -1); const u = x * cos(g) + y * sin(g); const v = -x * sin(g) + y * cos(g);
        const f = max(-v - T * 0.42, v * 0.5 + abs(u) * 0.92 - T * 0.42); // triângulo
        if (f < 0) return f > -1.4 ? '#ffffff' : i % 5 === 0 ? PRATA[2] : u + v < 0 ? P.i : P.I;
      }
      return q < 3 && abs(r - 62 - q * 9) < 1.6 ? PRATA[4] : null;
    });
  },

  // Trovão Adiado: um reloginho enche em cima do alvo, e o raio cai quando ele fecha a volta.
  adiado(cena) {
    folha(cena, 'relogio_marca', 8, 26, 30, (q, dx, dy) => {
      const y = dy - 2; const r = hypot(dx, y);
      if (dy < -10 && abs(dx) < 2.6) return dy < -13 || abs(dx) > 1.4 ? P.K : P.x;
      if (r > 11.6) return null; if (r > 10) return P.K; if (r > 8.2) return q > 5 ? P.x : PRATA[3];
      const a = mod(atan2(y, dx) / TAU + 0.25, 1); const h = ((q + 1) / 8) * TAU - PI / 2;
      if (r < 7.6 && abs(dx * sin(h) - y * cos(h)) < 1 && dx * cos(h) + y * sin(h) > -1) return P.K;
      return a < (q + 1) / 8 ? (q > 5 ? '#ffffff' : P.x) : '#2c3454';
    });
    pintar(cena, 'raio_adiado', 6, 84, 212, (t, q) => {
      const r = [2, 6.4, 5, 3.4, 1.6, 0.5][q]; const tons = ['wQx', 'wwQ', 'wQx', 'wQx', 'QxC', 'xCC'][q]; const p = relampago(t, [50, 0], [42, 200], 9, 8, r, 5 + (q > 2 ? 40 : 0), tons);
      if (q > 0 && q < 4) for (const [i, s] of [[2, 1], [3, -1], [5, 1], [6, -1]]) relampago(t, p[i], [p[i][0] + s * 15, p[i][1] + 34], 4, 5, r * 0.42, i * 3 + q, tons);
    });
    folha(cena, 'relogio_raio', 6, 92, 52, (q, dx, dy) => { // mostrador deitado, que se abre em pedaços
      const y = dy * 1.85; const a = atan2(y, dx); const r = hypot(dx, y) - max(0, q - 1) * 2.4 * (0.6 + grao(floor((a / TAU) * 12), 3)); const h = mod((a / TAU) * 12, 1);
      if (q > 1 && h < 0.08 * q) return null;
      if (r > 32 || r < 0) return null;
      if (r > 29.6) return '#ffffff'; if (r > 26.6) return P.x;
      if (r > 19 && r < 25 && abs(h - 0.5) < 0.12) return PRATA[4];
      if (q < 3 && r < 20 && abs(dx) < 2 && y < 0) return P.x;
      return q < 4 && xadrez(dx, dy) ? '#4a5078' : null;
    });
  },

  // Retrocesso: setas duplas giram ao contrário, puxadas para trás.
  retrocesso(cena) {
    folha(cena, 'rebobina', 6, 176, 176, (q, dx, dy) => { // raio 80
      const r = hypot(dx, dy); const a = atan2(dy, dx); let cor = null;
      for (const [R, n, larg] of [[72, 12, 11], [48, 8, 9], [27, 6, 7]]) {
        const v = (r - R) / larg; if (abs(v) > 1) continue;
        const u = mod((a / TAU) * n + q / 6 + (R / 40) - abs(v) * 0.34, 1); // a ponta corre contra o relógio
        const some = q > 3 && grao(dx / 3, dy / 3, q) < (q - 3) * 0.28;
        if (some) continue;
        if (u < 0.07) cor = '#ffffff'; else if (u < 0.2) cor = P.B; else if (u < 0.26) cor = P.D; else if (u > 0.4 && u < 0.5) cor = PRATA[2]; else if (u > 0.5 && u < 0.56) cor = PRATA[0];
      }
      return cor ?? (abs(r - 85) < 1.3 && q < 5 && mod((a / TAU) * 60, 1) < 0.5 ? PRATA[4] : null);
    });
  },

  // Exército de Ontem: portão de prata deitado no chão, uma coluna para cada soldado e bandeiras.
  exercito(cena) {
    folha(cena, 'portao_ontem', 7, 232, 132, (q, dx, dy) => {
      const y = dy * 1.8; const r = hypot(dx, y); const a = atan2(y, dx); const R = 112 * min(1, 0.3 + q * 0.24);
      if (r > R || (q > 4 && grao(dx / 4, dy / 3, q) < (q - 4) * 0.34)) return null;
      if (r > R - 3) return '#ffffff'; if (r > R - 7) return '#8a7ae0';
      const h = mod((a / TAU) * 12 + 0.5, 1) - 0.5; const lado = abs(h) * 0.52 * r;
      if (r > R * 0.76 && r < R * 0.9 && lado < 3.4) return PRATA[4];
      if (abs(r - R * 0.7) < 1.4) return PRATA[3];
      const fenda = r < R * 0.66 && abs(sin(a * 4 + r * 0.05 - q * 0.5)) < 0.2;
      return fenda ? '#b8b0ff' : r < R * 0.66 ? (xadrez(dx, dy) ? '#1c1440' : '#3a2c78') : xadrez(dx, dy) ? '#2a2058' : null;
    });
    folha(cena, 'ergue_ontem', 7, 40, 92, (q, dx, dy) => { // pé em 80
      const y = dy + 46; const topo = [66, 30, 6, 2, 8, 24, 48][q]; const larg = [5, 10, 12, 10, 7, 4, 2][q];
      if (abs(hypot(dx, (y - 80) * 2.4) - 8 - q * 1.6) < 1.8) return PRATA[4];
      if (y > 80 || y < topo) return null;
      const f = (y - topo) / (80 - topo); const w = larg * min(1, 0.25 + f); const d = abs(dx);
      if (d > w || (f < 0.4 && !xadrez(dx, y)) || (q > 3 && mod(floor(y / 3) + q, 2))) return null;
      return d < w * 0.3 ? '#ffffff' : d < w * 0.7 ? '#cfc8ff' : '#8a7ae0';
    });
    pintar(cena, 'estandarte', 2, 26, 46, (t, q) => {
      t.parte(capsula([7, 4], [7, 44], 1.2), 'wTv'); t.parte(elipse(7, 3, 2.4, 2.4), 'wYy');
      t.parte((x, y) => { const u = (x - 8) / 15; const o = sin(u * 4 + q * PI) * 1.8 * u; return u > 0 && u < 1 && y > 7 + o && y < 23 + o - (u > 0.6 ? 3.5 - abs(y - 15 - o) * 0.4 : 0) ? (hypot(x - 14, y - 15 - o) < 4.4 ? (abs(x - 14) < 0.9 && y < 15.8 + o ? 'K' : 'w') : y < 9.4 + o ? 'y' : u > 0.5 ? 'U' : 'P') : null; }, '');
    });
    folha(cena, 'corte_ontem', 5, 48, 44, (q, dx, dy) => {
      const r = hypot(dx + 8, dy); const a = atan2(dy, dx + 8) / 1.25; const u = (a + 1) / 2;
      if (u < max(0, (q - 1) * 0.24) || u > min(1, 0.4 + q * 0.35)) return null;
      const larg = 9 * sin(u * PI) * (1 - q * 0.12); const d = 25 - r;
      return d < 0 || d > larg ? null : d < larg * 0.4 ? '#ffffff' : d < larg * 0.75 ? '#cfc8ff' : P.U;
    });
  },

  // Meio-Dia: um relógio de sol no chão. A sombra dele, desenhada pelo poder, mostra que horas são.
  meioDia(cena) {
    folha(cena, 'relogio_sol', 1, 148, 84, (_, dx, dy) => {
      const y = dy * 1.8; const r = hypot(dx, y); const a = atan2(y, dx); if (r > 72) return null;
      if (r > 69) return P.Y; if (r > 66) return P.z;
      const h = mod((a / TAU) * 24 + 0.5, 1) - 0.5; const cheia = mod(floor((a / TAU) * 24 + 0.5), 3) === 0; const lado = abs(h) * 0.262 * r;
      if (r > (cheia ? 48 : 56) && r < 63 && lado < (cheia ? 2.2 : 1)) return cheia ? P.y : P.z;
      if (abs(r - 44) < 1) return P.z;
      const raio = mod((a / TAU) * 12, 1); if (r > 12 && r < 40 && abs(raio - 0.5) * r * 0.52 < (40 - r) * 0.15) return xadrez(dx, dy) ? P.C : null;
      return r > 44 && xadrez(dx, dy) ? '#5a4028' : null;
    });
  },

  // Era de Pedra: camadas de rocha se abrem como os anéis de um tronco, e as estátuas desabam em blocos.
  eraDePedra(cena) {
    folha(cena, 'estratos', 7, 184, 184, (q, dx, dy) => { // raio 84
      const r = hypot(dx, dy); const a = atan2(dy, dx); const onda = sin(a * 5) * 3 + sin(a * 11 + 1) * 1.6; const R = 84 * min(1, 0.3 + q * 0.18);
      const f = r + onda; if (f > R || f < R - 38 - q * 3 || f < 0) return null;
      if (q > 4 && grao(dx / 4, dy / 4, q) < (q - 4) * 0.32) return null;
      const bloco = floor((a / TAU) * (9 + floor(f / 9) * 2) + grao(f / 9, 1)); const junta = mod((a / TAU) * (9 + floor(f / 9) * 2) + grao(f / 9, 1), 1) * (TAU / (9 + floor(f / 9) * 2)) * r;
      if (f > R - 2.4) return '#fff6dc'; if (mod(f, 9) < 1.4 || junta < 1.4) return P.δ;
      if (R - f > 26 && xadrez(dx, dy)) return null;
      const tom = grao(bloco, f / 9, 5); return mod(f, 9) > 7.4 ? '#e4dfc8' : tom > 0.72 ? P.ε : tom > 0.4 ? '#c8bc98' : '#a09478';
    });
    pintar(cena, 'desabe', 6, 96, 92, (t, q) => { // raio 34
      t.parte((x, y) => { const dx = x - 48; const dy = (y - 60) * 1.7; const r = hypot(dx, dy); const a = atan2(dy, dx); const R = 14 + q * 5.6 + sin(a * 7) * 2.4; return q < 5 && r < R && r > R - 8 + q ? (r > R - 2 ? 'w' : (floor(x) + floor(y)) % 2 ? 'Б' : null) : null; }, '');
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + 0.2; const k = (6 + (i % 3) * 3) + q * (4 + (i % 4)); const alto = sin(min(1, (q + 1) / 6) * PI) * (18 + (i % 3) * 9); const l = (7.4 - (i % 3) * 1.6) * (1 - q * 0.12); const x = 48 + cos(a) * k; const y = 58 + sin(a) * k * 0.55 - alto; const g = i + q * 0.5;
        t.parte(poligono([0, 1, 2, 3, 4].map((n) => [x + cos(g + n * 1.257) * l * (n % 2 ? 0.8 : 1.1), y + sin(g + n * 1.257) * l]), (px, py) => (py < y - l * 0.3 ? 'Б' : px < x ? 'Д' : 'Ж')), '', { tinta: 'K' });
      }
    });
  },

  // Dívida de Sangue: um selo cercado de corrente. Na cobrança, as correntes disparam com gancho na ponta.
  divida(cena) {
    const elo = (u, v) => { const k = mod(u, 13); const longo = k < 8; const c = longo ? k - 4 : k - 10.5; const meia = longo ? 4.6 : 2; const alto = longo ? 3.4 : 1.4; const f = hypot(c / meia, v / alto); return f > 1 ? null : longo && f < 0.4 ? null : v < 0 ? V[5] : V[4]; };
    folha(cena, 'selo_divida', 2, 176, 176, (q, dx, dy) => { // raio 80
      const r = hypot(dx, dy); const a = atan2(dy, dx); const c = elo(((a / TAU) * 39 + q / 2) * 13, r - 78); if (c) return c;
      if (abs(r - 70) < 1.4) return V[4]; if (r > 70) return null;
      const s = mod((a / TAU) * 3 + 0.25, 1) - 0.5; const lado = 34 / max(0.1, cos(s * (TAU / 3))); // triângulo do selo
      if (abs(r - lado) < 1.8) return V[4]; if (abs(r - 34) < 1.4) return V[4];
      return r > 34 && r < 70 && (floor(dx) + floor(dy) * 2) % 5 === 0 ? V[2] : null;
    });
    folha(cena, 'correntes', 7, 184, 184, (q, dx, dy) => { // raio 82
      const r = hypot(dx, dy); const a = atan2(dy, dx); const n = floor(mod((a / TAU) * 10 + 0.5, 10)); const k = mod((a / TAU) * 10 + 0.5, 1) - 0.5; const v = k * (TAU / 10) * r; const R = 86 * min(1, 0.3 + q * 0.28); const de = [0, 0, 6, 18, 34, 50, 66][q];
      if (q < 3 && r < 15 - q * 3) return '#ffffff';
      if (r > R || r < de || (q > 4 && grao(floor(r / 13), n, q) < (q - 4) * 0.34)) return null;
      const d = R - r; // o gancho
      if (d < 15) { if (abs(v) < d * 0.42) return abs(v) < d * 0.16 ? '#ffffff' : V[4]; const g = hypot(d - 13, abs(v) - 4); return g > 3 && g < 5.6 && d > 11 ? V[5] : null; }
      return elo(r - q * 4, v * 0.8);
    });
  },
};
