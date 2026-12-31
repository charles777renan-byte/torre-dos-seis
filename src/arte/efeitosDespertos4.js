// Desenhos da quarta e última leva de formas despertas. Mesmas regras das outras: silhueta própria, nada de rosa, pintados só quando a forma acorda.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { capsula, elipse, poligono } from './boneco.js';
import { pintar, relampago } from './efeitosDeRai.js';
import { OURO, VAZIO, TAU, mod, grao, xadrez } from './tintaDesperta.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const GELO = ['#1c3a78', P.J, P.I, P.i, '#ffffff'];
const PEDRA = [P.δ, P.γ, P.β, P.α, '#e4e0d8'];
const RUBRO = ['#2a0810', '#6a0c1c', '#b81c2c', '#e8283c', '#fff2b0'];
const LIMA = ['#24400a', '#5a8a14', '#a8e03a', '#e4ff9a', '#ffffff'];
const AREIA = ['#5a3c22', '#94683a', '#c89a58', '#ecca8a', '#fff0c4'];
const FUNDO = ['#0c0e2a', '#23246a', '#4a44b4', '#7a78e8', '#c0c4ff'];
const BRASA = [P.ե, P.դ, P.գ, P.բ, P.ա];

export const PINTURAS_4 = {
  // Mil Cortes: a faísca de quem foi cortado, uma cruz torta que se abre.
  dancaTrovao(cena) {
    folha(cena, 'mil_faisca', 6, 84, 84, (q, dx, dy) => {
      const r = hypot(dx, dy); const R = [18, 32, 39, 40, 40, 40][q]; const oco = [0, 0, 4, 12, 20, 28][q]; if (r > R || r < oco) return null;
      const longo = abs(dx * 0.94 + dy * 0.34); const fino = abs(dy * 0.94 - dx * 0.34); // dois eixos: um comprido, outro curto
      const a = (R - longo) * 0.16 - fino; const b = (R * 0.6 - fino) * 0.2 - longo; const m = max(a, b); if (m < 0) return r < 11 - q * 2 ? P.F : null;
      return m > 2.4 ? '#ffffff' : m > 1.1 ? OURO[3] : P.f;
    });
  },

  // Caveira Errante: crânio de chama roxa, com chifres de fogo e mandíbula que se solta.
  pira(cena) {
    folha(cena, 'caveira_fatua', 4, 84, 100, (q, dx, dy) => {
      const abre = q > 1 ? 13 : 0; const cy = dy + 2; const x = abs(dx);
      // a coroa de fogo sobe por trás
      const lingua = 25 + 15 * abs(sin(dx * 0.17 + q * 1.3)) + 7 * sin(dx * 0.36 - q * 2.1); const topo = -4 - lingua * (1 - (x / 33) ** 2);
      const osso = hypot(dx / 25, (cy + 4) / 22) < 1 || (x < 15 && cy > 0 && cy < 22);
      if (osso) {
        const borda = hypot(dx / 23.4, (cy + 4) / 20.4) > 1 && !(x < 13.5 && cy > 0 && cy < 20.8); if (borda) return P.K;
        const olho = hypot((x - 10) / 7, (cy + 1 + (x - 10) * 0.25) / 7.4); if (olho < 1) return olho < 0.42 ? '#ffffff' : olho < 0.66 ? '#e0a0ff' : '#2a0c4a';
        if (cy > 5 && cy < 12 && x < (cy - 4) * 0.55) return P.K; // nariz
        if (cy > 14) return mod(dx + 2.5, 5) < 1.2 ? P.K : cy > 19 ? '#c8b8e8' : '#f6f0ff'; // dentes de cima
        if (abs(dx - 6 - (cy + 20) * 0.35) < 0.9 && cy < -8) return '#6a34b8'; // rachadura
        const l = -dx * 0.03 - cy * 0.035; return l > 0.55 ? '#ffffff' : l > -0.2 ? '#e8dcff' : '#b8a0e0';
      }
      const my = cy - 21 - abre; // a mandíbula
      if (my > 0 && my < 12 && x < 14 - my * 0.35) return x > 12.6 - my * 0.35 || my > 10.6 ? P.K : my < 5 ? (mod(dx, 5) < 1.2 ? P.K : '#f6f0ff') : '#b8a0e0';
      if (abre && my <= 0 && cy > 20 && x < 11) return my > -5 ? '#e0a0ff' : '#6a1c9a'; // brasa na garganta
      if (dy < topo || dy > 24 || x > 33) return null;
      const u = (dy - topo) / 36; if (dy > 6 && x > 33 - dy * 0.5) return null; return u < 0.12 ? '#ffffff' : u < 0.36 ? '#e0a0ff' : u < 0.68 ? '#a050f0' : '#5a1c9a';
    });
    folha(cena, 'bafo_fatuo', 4, 128, 132, (q, dx, dy) => { // sai da esquerda, 118 px
      const x = dx + 64; const y = dy; const r = hypot(x, y); const a = atan2(y, x); const onda = sin(r * 0.11 - q * 1.57) * 0.07; const u = abs(a + onda) / 0.5;
      const fim = 118 - 16 * abs(sin(a * 9 + q * 1.57)); if (r > fim || u > 1 || r < 5) return null;
      const fio = mod(r / 27 - q / 4 + abs(sin(a * 11)) * 0.35, 1); if (u > 0.78 && fio > 0.5) return null; if (r > 84 && fio > 0.62) return null;
      return u < 0.24 && r < 82 ? '#ffffff' : fio < 0.22 ? '#e8b8ff' : fio < 0.55 ? '#a85cf4' : xadrez(dx / 2, dy / 2) ? '#5a1c9a' : u < 0.6 ? '#7a34c8' : null;
    });
    folha(cena, 'fatuo_estoura', 6, 100, 100, (q, dx, dy) => { // raio 40: quatro almas que saem gritando
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [16, 28, 36, 41, 44, 46][q];
      const k = mod((a / TAU) * 4 + r / 130 + 0.5, 1) - 0.5; const px = k * r * 1.57; const cab = hypot(px, r - R + 9) / (9 - q * 0.8);
      if (cab < 1) return abs(abs(px) - 3) < 1.5 && abs(r - R + 8) < 1.8 ? '#2a0c4a' : cab < 0.6 ? '#ffffff' : '#e0a0ff';
      if (r < R - 6 && r > q * 6 - 4 && abs(px) < 6.5 * (r / R)) return abs(px) < 2 ? '#e0a0ff' : '#8a3ce0'; return q < 2 && r < 13 ? '#ffffff' : null;
    });
  },

  // Pião do Inverno: cone de gelo de lâminas, com cinta de ouro branco. Os quadros 4 a 7 estão rachados.
  coroa(cena) {
    folha(cena, 'piao_gelo', 8, 88, 100, (q, dx, dy) => { // a ponta em 0.88
      const h = 38 - dy; const gira = (q % 4) / 4; const rachado = q > 3; const x = abs(dx);
      if (h < 0 || h > 82) return null;
      if (h > 66) return x < 3.6 ? (x > 2.4 || h > 80.5 ? P.K : dx < 0 ? '#ffffff' : P.I) : null; // o cabo
      const l = h < 34 ? 2 + h * 0.72 : h < 46 ? 27 + 5 * sin(((h - 34) / 12) * PI) : 27 - ((h - 46) / 20) ** 2 * 21; const elo = h > 33 && h < 47; // a cinta de lâminas salta para fora
      if (elo && x > l) { const lam = 12 * abs(cos(gira * PI + (dx > 0 ? 0.6 : 0))) + 2; const u = (x - l) / lam; return u < 1 && abs(h - 40) < 6 * (1 - u) ? (abs(h - 40) > 6 * (1 - u) - 1.4 ? P.K : h > 40 ? '#ffffff' : P.I) : null; }
      if (x > l) return null; if (x > l - 1.5) return P.K; if (abs(h - 33) < 0.8 || abs(h - 47) < 0.8) return P.K;
      if (rachado && (abs(dx + 5 - sin(h * 0.5) * 3) < 0.9 || (h < 30 && abs(dx - 6 + h * 0.2 - sin(h * 0.7) * 2) < 0.8))) return P.K;
      const f = mod((Math.asin(max(-1, min(1, dx / l))) / PI) * 2.5 - gira + h * 0.022, 1); if (elo) return f < 0.4 ? '#ffffff' : f < 0.7 ? OURO[3] : OURO[2];
      return f < 0.16 ? '#ffffff' : f < 0.45 ? GELO[3] : f < 0.75 ? GELO[2] : GELO[1];
    });
    folha(cena, 'piao_bate', 5, 84, 84, (q, dx, dy) => { // raio 34: lascas em catavento
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [20, 32, 37, 39, 40][q]; const oco = [6, 14, 22, 29, 34][q]; if (r > R || r < oco) return null;
      const k = mod((a / TAU) * 7 - r / 42, 1); const l = 0.42 * (1 - (r - oco) / (R - oco)) + 0.06; return k > l ? null : k < l * 0.4 ? '#ffffff' : k < l * 0.75 ? GELO[2] : GELO[1];
    });
    folha(cena, 'lanca_piao', 1, 60, 18, (_, dx, dy) => { const y = abs(dy); const l = dx > 6 ? (29 - dx) * 0.29 : 4 + sin(dx * 0.5) * 0.8; if (dx < -28 || dx > 29 || y > l * (dx < -10 ? 1 + (dx + 10) / 24 : 1)) return null; return y > l - 1.4 ? GELO[0] : dy < -0.5 ? '#ffffff' : dx > 6 ? GELO[3] : GELO[2]; });
  },

  // Casa dos Espelhos: espelho de pé, com moldura de prata. O quadro 2 é o aceso.
  prisma(cena) {
    folha(cena, 'espelho_prisma', 3, 36, 54, (q, dx, dy) => {
      const r = hypot(dx / 11.5, (dy + 3) / 18); if (dy > 14 && dy < 24) { if (abs(dx) < 2) return P.φ; if (dy > 20 && abs(dx) < 9) return dy > 22.5 ? P.K : P.φ; }
      if (r > 1.28) return abs(dx) < 3 && dy < -24 && dy > -27 ? '#ffffff' : null; if (r > 1.17) return P.K; if (r > 1) return mod((atan2(dy + 3, dx) / TAU) * 14, 1) < 0.22 ? '#ffffff' : q === 2 ? OURO[3] : P.φ; if (r > 0.92) return P.K;
      if (q === 2) return r < 0.6 ? '#ffffff' : '#e4f8ff'; const brilho = mod(dx * 0.7 + dy + q * 13, 26); return brilho < 3 ? '#ffffff' : brilho < 6 ? P.i : dy < -6 ? P.I : dy < 6 ? '#6ab4e8' : P.J;
    });
    const CORES = ['#ff8a5a', '#ffd860', '#7affb8', '#7ad8ff', '#b090ff', '#ffffff'];
    folha(cena, 'estrela_prisma', 6, 244, 244, (q, dx, dy) => { // raio 108: a estrela cheia, que se apaga do meio para fora
      const r = hypot(dx, dy); const a = atan2(dy, dx); if (r > 118) return null; const seis = abs(mod((a / TAU) * 6 + 0.5, 1) - 0.5) * (TAU / 6); const borda = 108 / (cos(seis) + sin(seis) * 1.732); // a borda de uma estrela de seis pontas
      const oco = [0, 0, 22, 46, 66, 84][q]; const cresce = min(1, 0.6 + q * 0.25); if (r > borda * cresce || r < oco) return null; const u = borda * cresce - r; const cor = CORES[floor(mod((a / TAU) * 6 + 0.5, 6))];
      if (u < 3) return cor; if (u < 6) return '#ffffff'; if (q < 1 && r < 30) return '#ffffff'; const t = mod(r / 15 - q * 0.4, 1); return t < 0.3 ? cor : t < 0.4 ? '#ffffff' : xadrez(dx / 2, dy / 2) && q < 4 ? cor : null;
    });
  },

  // Matilha do Trovão: lobo de raio verde-limão, de pelo em pontas. O quadro 4 é o uivo.
  passoTrovao(cena) {
    pintar(cena, 'lobo_raio', 5, 76, 56, (t, q) => {
      const uiva = q === 4; const passo = [[-1, 1], [-0.3, 0.4], [1, -1], [0.3, -0.4]][q] ?? [0, 0]; const y = uiva ? 28 : 27 + (q % 2 ? -2 : 1);
      const perna = (x, k, atras) => { const px = x + k * 11; t.parte(capsula([x, y + 5], [(x + px) / 2 + (atras ? -3 : 2), y + 12], 3, 2.2), 'eeZ'); t.parte(capsula([(x + px) / 2 + (atras ? -3 : 2), y + 12], [px, y + 18 - abs(k) * 2], 2, 1.4), 'xeZ'); };
      if (uiva) { t.parte(capsula([24, 42], [40, 25], 9, 8), 'xeZ'); for (const x of [38, 44]) t.parte(capsula([x - 2, 32], [x, 46], 2.6, 1.8), 'xeZ'); t.parte(capsula([20, 42], [30, 45], 4, 3), 'eeZ'); } else {
        perna(25, passo[0], true); perna(47, passo[1], false); t.parte(capsula([24, y + 1], [48, y - 1], 7.5, 9), 'xeZ'); perna(22, passo[1] * 0.9, true); perna(50, passo[0] * 0.9, false); }
      const [cx, cy] = uiva ? [46, 16] : [59, y - 7]; const [fx, fy] = uiva ? [52, 3] : [72, y - 3]; // cabeça e focinho
      t.parte(capsula(uiva ? [40, 24] : [50, y - 3], [cx, cy], 8, 6), 'xeZ'); t.parte(elipse(cx, cy, 6.5, 6), 'Qxe'); t.parte(capsula([cx, cy], [fx, fy], 4.4, 2), 'Qxe');
      for (const k of [0, 5]) t.parte(poligono(uiva ? [[cx - 6 - k * 0.6, cy + 3], [cx - 14 - k, cy - 1 + k], [cx - 4, cy + 7]] : [[cx - 4 + k, cy - 4], [cx - 7 + k, cy - 15], [cx + 1 + k, cy - 5]], () => (k ? 'x' : 'e')), '');
      for (let i = 0; i < 5; i++) { const x = uiva ? 38 - i * 4 : 50 - i * 7; const yy = uiva ? 17 + i * 5 : y - 7 + i * 0.6; t.parte(poligono([[x + 3, yy + 2], [x - 7, yy - 6 - (i % 2) * 3], [x - 4, yy + 4]], () => (i % 2 ? 'Q' : 'x')), ''); } // crina
      relampago(t, uiva ? [18, 42] : [18, y - 1], uiva ? [4, 32] : [1, y - 10 + (q % 2) * 6], 3, 4, 2.4, q, 'wQe'); // cauda
      t.ponto(cx + 2, cy - 1, 'K'); t.ponto(cx + 3, cy - 1, 'K'); t.ponto(fx, fy, 'K');
    });
    folha(cena, 'lobo_morde', 5, 60, 60, (q, dx, dy) => { // três garras
      for (const [i, o] of [[0, -9], [1, 0], [2, 9]]) { const l = 26 - abs(i - 1) * 6; const u = (dx + q * 3) / l; if (abs(u) > 1) continue; const y = dy - o - u * u * 5; const g = (1 - u * u) * (3.4 - q * 0.6); if (abs(y) < g) return abs(y) < g * 0.4 ? '#ffffff' : abs(y) < g * 0.75 ? LIMA[2] : LIMA[1]; } return null;
    });
  },

  // General sem Rosto: armadura de sombra com o elmo vazio, capa rasgada e uma alabarda de raio.
  legiao(cena) {
    pintar(cena, 'general_raio', 4, 112, 112, (t, q) => {
      const y = q === 1 ? 1 : 0; const c = 54; const ergue = q === 2; const baixa = q === 3; const mao = ergue ? [78, 34] : baixa ? [84, 66] : [80, 56 + y]; const cima = ergue ? [94, 6] : baixa ? [108, 88] : [83, 10 + y]; const base = ergue ? [54, 70] : baixa ? [56, 48] : [78, 96];
      t.parte(poligono([[c - 16, 40 + y], [c + 12, 40 + y], [c + 18, 94], [c + 8, 88], [c + 1, 97], [c - 7, 89], [c - 16, 98], [c - 22, 88], [c - 31, 92]], (x) => (mod(x, 11) < 2 ? 'K' : x < c - 8 ? 'U' : 'Z')), ''); // capa
      for (const x of [c - 8, c + 9]) { t.parte(capsula([x, 70 + y], [x + (x < c ? -2 : 3), 94], 7, 5), 'υωX'); t.parte(elipse(x + (x < c ? -1 : 5), 96, 7.5, 3.4), 'VvX'); }
      t.parte(poligono([[c - 17, 42 + y], [c + 17, 42 + y], [c + 12, 72 + y], [c - 12, 72 + y]], (x, yy) => (mod(yy - y, 10) < 1.6 ? 'K' : x < c - 7 ? 'v' : x < c + 6 ? 'u' : 'X')), ''); // couraça em lâminas
      t.parte(poligono([[c - 3, 47 + y], [c + 4, 47 + y], [c + 1, 55 + y], [c + 5, 55 + y], [c - 3, 66 + y], [c - 1, 58 + y], [c - 5, 58 + y]], () => 'x'), '');
      t.parte(capsula([c - 17, 47 + y], [c - 24, 64 + y], 6, 5), 'VvX'); t.parte(elipse(c - 24, 67 + y, 5, 5), 'vuX');
      t.parte(capsula(base, cima, 1.7, 1.5), 'yzN'); // haste
      const a = atan2(cima[1] - base[1], cima[0] - base[0]); const ponto = (d, l) => [cima[0] + cos(a) * d - sin(a) * l, cima[1] + sin(a) * d + cos(a) * l]; // a lâmina, na ponta da haste
      t.parte(poligono([ponto(-14, -2), ponto(-19, -15), ponto(-8, -18), ponto(1, -13), ponto(-3, -2)], (x, yy) => (mod(x + yy, 7) < 2 ? 'w' : 'Q')), ''); t.parte(poligono([ponto(-12, 2), ponto(-9, 9), ponto(-6, 2)], () => 'x'), ''); t.parte(poligono([ponto(-3, -3), ponto(9, 0), ponto(-3, 3)], () => 'w'), '');
      t.parte(capsula([c + 17, 47 + y], mao, 6, 4.6), 'VvX'); t.parte(elipse(mao[0], mao[1], 5, 5), 'vuX');
      for (const s of [-1, 1]) t.parte(elipse(c + s * 18, 43 + y, 10, 7.5, s * 0.4), 'VvX'); // ombreiras
      t.parte(elipse(c, 27 + y, 12, 13), 'VvX'); t.parte(poligono([[c - 8, 24 + y], [c + 11, 24 + y], [c + 9, 37 + y], [c - 5, 37 + y]], () => 'K'), ''); // o elmo, vazio por dentro
      for (const s of [-1, 1]) t.parte(poligono([[c + s * 9, 21 + y], [c + s * 24, 6 + y], [c + s * 27, 10 + y], [c + s * 12, 28 + y]], () => 'y'), ''); // galhada
      t.parte(elipse(c, 14 + y, 3.4, 3.4), 'wQx'); for (const x of [c - 1, c + 6]) for (const k of [0, 1, 2]) t.ponto(x + k, 29 + y, 'P');
    });
    folha(cena, 'alabarda_gira', 6, 172, 172, (q, dx, dy) => { // raio 74: um giro inteiro, com a cauda do golpe
      const y = dy * 1.18; const r = hypot(dx, y); const a = atan2(y, dx); if (r > 78 || r < 26) return null;
      const frente = [0.32, 0.7, 1, 1, 1, 1][q]; const cauda = [0, 0, 0.1, 0.36, 0.6, 0.82][q]; const u = mod(a / TAU + 0.6, 1); if (u > frente || u < cauda) return null; const k = (u - cauda) / max(0.05, frente - cauda);
      const dentro = 74 - 30 * k ** 0.8; if (r < dentro) return r > dentro - 9 && k > 0.4 && xadrez(dx / 2, dy / 2) ? '#5a34b0' : null; const f = r > 74 ? 2 : (r - dentro) / max(1, 74 - dentro);
      if (f === 2) return sin(a * 23 + q) > 0.5 && k > 0.3 ? '#ffe14a' : null; return f > 0.84 ? '#ffffff' : f > 0.62 ? '#ffe98a' : f > 0.36 ? '#c090ff' : '#6a34b8';
    });
  },

  // Verme das Dunas: montes que correm, o poço que gira e o corpo de anéis com a boca redonda.
  areia(cena) {
    folha(cena, 'duna_monte', 3, 52, 30, (q, dx, dy) => { const u = dx / 22; if (abs(u) > 1) return null; const topo = 7 - 15 * (1 - u * u) - sin(dx * 0.6 + q * 2) * 1.2; const chao = 8 + 3 * (1 - u * u); if (dy < topo || dy > chao) return null; const k = (dy - topo) / (chao - topo); return k < 0.14 ? AREIA[4] : abs(dx + sin(dy) * 2) < 2 && k < 0.6 ? AREIA[0] : k < 0.45 ? AREIA[3] : k < 0.78 ? AREIA[2] : AREIA[1]; });
    folha(cena, 'duna_poco', 4, 144, 144, (q, dx, dy) => { // raio 62: areia escorrendo para o buraco
      const y = dy * 1.25; const r = hypot(dx, y); const a = atan2(y, dx); const R = 63 + sin(a * 9 + q) * 3; if (r > R) return null; if (r < 20) return r > 17 ? AREIA[0] : '#1c120c';
      const f = mod((a / TAU) * 6 + r / 34 + q / 4, 1); if (r > R - 3) return AREIA[4]; return f < 0.16 ? AREIA[4] : f < 0.4 ? AREIA[3] : f < 0.62 ? AREIA[2] : r > 44 && xadrez(dx, dy) ? null : AREIA[1];
    });
    folha(cena, 'verme_dunas', 4, 108, 136, (q, dx, dy) => { // o pé em 0.9. Quadros 0 e 1: saindo; 2 e 3: a boca abre e fecha
      const h = 54 - dy; const alto = [34, 66, 88, 88][q]; const curva = (k) => sin(k / 34) * 8 * (q > 1 ? 1 : 0.4) + (q === 3 ? k * 0.04 : 0); if (h < -6) return null;
      const bx = curva(alto); const bocaX = dx - bx; const bocaY = h - alto; const R = q === 3 ? 25 : q === 0 ? 20 : 28; const ry = R * 0.62; // a boca vista de cima
      const b = hypot(bocaX / R, bocaY / ry); const ang = atan2(bocaY / ry, bocaX / R);
      if (b < 1.34) { const pet = 1.06 + 0.26 * max(0, cos(ang * 6)); if (b < pet && b > 0.98) return b > pet - 0.1 ? P.K : AREIA[2]; // lábios em pontas
        if (b < 0.98) { if (b > 0.88) return P.K; for (const [e, n] of [[0.74, 14], [0.44, 9]]) { const k = abs(mod((ang / TAU) * n + e, 1) - 0.5) * 2; if (b < e + 0.14 && b > e + 0.14 - 0.24 * (1 - k)) return b > e + 0.06 ? '#ffffff' : P.Б; } return b > 0.52 ? '#a8342a' : b > 0.26 ? '#5a141c' : '#1c0810'; } }
      if (h > alto) return null; if (h < 5) { const m = 31 - abs(h) * 1.2 + sin(dx * 0.7) * 2; if (abs(dx) < m && abs(dx) > 14) return grao(dx / 3, dy / 3) > 0.5 ? AREIA[3] : AREIA[2]; } if (h < 0) return null;
      const anel = mod(h, 13) / 13; const l = 17 + (h / alto) * 6 + sin(anel * PI) * 3.4; const x = dx - curva(h); if (abs(x) > l) { const esp = mod(h, 13); return esp > 4 && esp < 8 && abs(x) < l + 5 - abs(esp - 6) * 2 ? P.K : null; } if (abs(x) > l - 1.6 || anel < 0.12) return P.K;
      const luz = -x / l + (anel - 0.4) * 0.5; return luz > 0.62 ? AREIA[4] : luz > 0.18 ? AREIA[3] : luz > -0.35 ? AREIA[2] : AREIA[1];
    });
    folha(cena, 'verme_cauda', 3, 38, 30, (q, dx, dy) => { // uma placa da cauda, andando para a direita. 0: meio enterrada; 1: por cima da areia; 2: a ponta
      if (q === 2) { const l = 9 * (1 - (15 - dx) / 32); if (dx > 15 || l < 0 || abs(dy) > l) return null; return abs(dy) > l - 1.5 || dx > 13.6 ? P.K : dy < -l * 0.3 ? AREIA[4] : dy < l * 0.35 ? AREIA[3] : AREIA[1]; }
      const l = (q ? 11.5 : 8.5) * Math.sqrt(max(0, 1 - (dx / 17) ** 4)); const y = abs(dy); // o casco
      if (y > l) { const e = hypot(dx / 18, dy / (l + 4)); if (abs(dx) < 4 && y < l + 3 - abs(dx) * 0.6 && q) return P.K; return e < 1 && grao(dx / 2, dy / 2) > (q ? 0.62 : 0.35) ? AREIA[2] : null; }
      if (y > l - 1.5 || dx > 15.4 || abs(dx + 5 + y * 0.3) < 0.9) return P.K; const luz = -dy / l + (dx > -5 ? 0.25 : 0); return luz > 0.7 ? AREIA[4] : luz > 0.05 ? AREIA[3] : luz > -0.5 ? AREIA[2] : AREIA[1];
    });
    folha(cena, 'duna_estoura', 6, 152, 152, (q, dx, dy) => { // raio 62: jatos de areia para fora
      const r = hypot(dx, dy); const a = atan2(dy, dx); const n = floor((a / TAU) * 18); const R = [24, 44, 58, 66, 71, 74][q] * (0.74 + 0.28 * grao(n, 3)); const oco = [0, 6, 20, 36, 50, 60][q]; if (r > R || r < oco) return null;
      const k = abs(mod((a / TAU) * 18, 1) - 0.5) * 2; if (k > 1.05 - (r / R) * 0.55) return null; if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.28) return null; const u = (r - oco) / (R - oco); return u > 0.82 ? AREIA[4] : u > 0.5 ? AREIA[3] : u > 0.22 ? AREIA[2] : AREIA[1];
    });
  },

  // Queda dos Gigantes: obelisco com sinais acesos e ponta de ouro. O quadro 2 está rachado no chão.
  obelisco(cena) {
    folha(cena, 'gigante_sol', 3, 60, 130, (q, dx, dy) => { // o pé em 0.94, 112 de altura
      const h = 57 - dy; const x = abs(dx); if (h < -5 || h > 118) return null; if (h < 5) return x > 24 ? null : x > 22.4 || h < -3.6 ? P.K : h > 3 ? PEDRA[4] : PEDRA[2]; if (h < 8) return x < 19 ? P.K : null;
      const l = h < 96 ? 17 - (h - 8) * 0.045 : 13 * (1 - (h - 96) / 22); if (x > l) return null; if (x > l - 1.6) return P.K; if (h > 96) return h < 98 ? P.K : dx < -l * 0.2 ? '#ffffff' : dx < l * 0.4 ? OURO[2] : OURO[1];
      if (q === 2 && (abs(dx - 3 - sin(h * 0.35) * 5) < 1 || abs(h - 46 - dx * 0.5 - sin(dx) * 1.5) < 1)) return P.K;
      const s = floor((h - 14) / 16); const v = mod(h - 14, 16) - 8; if (s >= 0 && s < 5 && x < 8 && abs(v) < 6) { const u = mod(s, 5); const dentro = u === 0 ? abs(hypot(dx, v) - 4) < 1.2 || hypot(dx, v) < 1.4 : u === 1 ? abs(abs(v) - 3) < 1 && x < 6 : u === 2 ? abs(v + x * 0.8 - 3) < 1.2 : u === 3 ? x < 1.1 || (abs(v - 2) < 1 && x < 5) : abs(v - sin(dx) * 2) < 1.1 && x < 7; if (dentro) return q === 1 ? '#ffffff' : q === 2 ? OURO[1] : OURO[2]; }
      return dx < -l * 0.45 ? PEDRA[4] : dx < l * 0.25 ? '#d8c8a0' : '#a89068';
    });
    folha(cena, 'gigante_bate', 6, 116, 116, (q, dx, dy) => { // raio 46: sol quebrado em lascas de pedra
      const r = hypot(dx, dy); const a = atan2(dy, dx); const n = (a / TAU) * 11; const i = floor(n); const R = [18, 34, 44, 50, 53, 55][q]; const d = hypot(r - R * (0.7 + 0.3 * grao(i, 2)), (mod(n, 1) - 0.5) * r * 0.5); if (q && d < 5.4 - q * 0.5) return d > 3.8 - q * 0.4 ? P.K : grao(i, 5) > 0.5 ? PEDRA[4] : PEDRA[2];
      const o = R - 15 + q * 1.4; if (r > R - 5 || r < o - 5 + q) return q < 2 && r < R - 5 ? '#ffffff' : null; return r > o + 2 ? OURO[3] : OURO[2];
    });
  },

  // Kraken: cabeça de bulbo com um olho só de cada lado, e braços de ventosas que se esticam no chão.
  abismo(cena) {
    folha(cena, 'kraken_cabeca', 3, 104, 108, (q, dx, dy) => { // o pé em 0.8. Quadro 2: pisca
      const h = 32 - dy; const x = abs(dx); const incha = q === 1 ? 1.5 : 0;
      for (const s of [-1, 0, 1]) { const by = 3 + (s ? 0 : -4); if (h < 15 && h > -14) { const o = dx - s * (13 + ((15 - h) / 29) ** 0.7 * 26) - sin(h * 0.3 + q) * 2.4; const g = 8.5 - (15 - h) * 0.17; if (abs(o) < g && h > by - 17) return abs(o) > g - 1.4 ? P.K : o < 0 ? FUNDO[2] : FUNDO[1]; } }
      const l = h < 22 ? 21 + h * 0.18 : 25 + incha + 7 * sin(((h - 22) / 56) * PI) - ((h - 22) / 56) ** 3 * 27; if (h < 0 || h > 78 || x > l) return null; if (x > l - 1.7 || h > 76.4) return P.K;
      const ox = x - 12; const oy = h - 21; const o = hypot(ox / 8, oy / (q === 2 ? 2 : 7)); if (o < 1.24) return o > 1 ? P.K : q === 2 ? FUNDO[0] : abs(ox) < 1.6 ? P.K : hypot(ox + 3, oy - 3) < 1.6 ? '#ffffff' : o < 0.72 ? '#ffe14a' : '#ff9a2c'; // pupila em fenda
      if (h > 27 && h < 32 && abs(h - 33 + x * 0.35) < 1.3 && x > 4 && x < 21) return P.K; // cenho
      const pinta = hypot(mod(dx + (floor(h / 11) % 2) * 6, 13) - 6.5, mod(h, 11) - 5.5); if (h > 38 && pinta < 2.6) return '#8ae8ff'; const luz = -dx / l + (h - 34) / 60; return luz > 0.75 ? FUNDO[4] : luz > 0.2 ? FUNDO[3] : luz > -0.45 ? FUNDO[2] : FUNDO[1];
    });
    folha(cena, 'kraken_braco', 5, 144, 60, (q, dx, dy) => { // sai da esquerda; no quadro 3 bate no chão
      const x = dx + 68; const longo = [56, 96, 124, 134, 128][q]; if (x < 0 || x >= longo) return null; const u = x / longo; const arco = [22, 20, 12, 0, 0][q]; const eixo = -sin(u * PI) * arco + sin(u * 7 + q) * (q > 2 ? 3.5 : 2) + (u > 0.86 ? ((u - 0.86) / 0.14) ** 2 * 7 : 0);
      const g = 9.5 * (1 - u) ** 0.65 + 2; const y = dy - eixo; if (abs(y) > g || (q === 4 && grao(dx / 3, dy / 3) < 0.25)) return q === 3 && abs(dy) < 19 - abs(u - 0.6) * 14 && abs(dy) > 13 - abs(u - 0.6) * 10 && u > 0.2 && mod(dx, 9) < 5 ? (abs(dy) > 16 ? '#ffffff' : '#8ae8ff') : null;
      if (abs(y) > g - 1.5) return P.K; const v = mod(x, 11 - u * 4) - (5.5 - u * 2); if (y > g * 0.05 && hypot(v, y - g * 0.45) < g * 0.34) return hypot(v, y - g * 0.45) < g * 0.15 ? FUNDO[1] : '#c8f0ff'; return y < -g * 0.4 ? FUNDO[4] : y < g * 0.1 ? FUNDO[3] : FUNDO[2];
    });
    folha(cena, 'kraken_sobe', 6, 160, 160, (q, dx, dy) => { // anéis de água escura com crista
      const y = dy * 1.2; const r = hypot(dx, y); const a = atan2(y, dx); const R = 22 + q * 11; const c = R + 6 * sin(a * 8 + q) * (1 - q * 0.12); const g = 16 - q * 2; if (r > c || r < c - g) return q < 2 && r < R - 8 ? FUNDO[0] : null; const u = (c - r) / g; if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.3) return null; return u < 0.2 ? '#ffffff' : u < 0.5 ? '#8ae8ff' : u < 0.75 ? FUNDO[2] : FUNDO[1];
    });
  },

  // Sete Céus: sete anéis partidos em arcos, um a mais em cada quadro.
  arcoIris(cena) {
    const CORES = ['#e83a2c', '#ff8a2c', '#ffe14a', '#5ad86a', '#4ab4ff', '#4a5cf0', '#8a4ae0'];
    folha(cena, 'sete_ceus', 7, 340, 340, (q, dx, dy) => { // de 20 a 167, faixas de 21
      const r = hypot(dx, dy); const i = floor((r - 20) / 21); if (r < 20 || i > q || i > 6) return null; const u = mod(r - 20, 21) / 21; const a = atan2(dy, dx) / TAU; const nuvem = i === q ? 0.08 * sin(a * TAU * (9 + i)) : 0;
      const vao = mod(a * (3 + (i % 3)) + i * 0.29, 1); if (vao < 0.16) return null; const ponta = min(vao - 0.16, 1 - vao) * r * 1.4; // arcos de ponta fina, com o chão à mostra entre eles
      const meia = min(0.3, ponta / 21); const d = abs(u - 0.5 + nuvem); if (d > meia) return null; return d > meia - 0.075 ? '#fff8e0' : u < 0.42 ? CORES[i] : xadrez(dx, dy) || u < 0.62 ? CORES[i] : null;
    });
    folha(cena, 'ceus_fecham', 7, 340, 340, (q, dx, dy) => { // raio 167: as sete cores correm do meio para fora, em pontas
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [50, 100, 138, 156, 164, 168, 169][q]; const oco = [0, 42, 88, 118, 136, 150, 160][q]; const n = (a / TAU) * 14; const ponta = R * (1 - 0.2 * abs(mod(n, 1) - 0.5) * 2); if (r > ponta || r < oco) return null;
      if (q > 4 && grao(dx / 4, dy / 4) < (q - 4) * 0.3) return null; const u = (ponta - r) / max(20, ponta - oco); return u < 0.07 ? '#ffffff' : q < 1 && r < R * 0.35 ? '#ffffff' : xadrez(dx / 3, dy / 3) && u > 0.55 ? null : CORES[min(6, max(0, 6 - floor(u * 7)))];
    });
  },

  // Valsa de Rubi: o oito no chão, a pétala lapidada como pedra e a flor que crava. O quadro 3 da pétala é o dardo.
  rosa(cena) {
    folha(cena, 'valsa_chao', 4, 292, 180, (q, dx, dy) => { // 128 por 74
      const s = dx / 128; if (abs(s) > 1.04) return null; const k = min(1, abs(s)); const y = 2 * k * Math.sqrt(1 - k * k) * 74; const d = abs(abs(dy) - y); const inclina = Math.sqrt(1 + ((2 * (1 - 2 * k * k)) / max(0.12, Math.sqrt(1 - k * k)) * 0.578) ** 2); const f = d / inclina;
      if (f > 5) return null; const corre = mod(dx / 17 + (dy > 0 ? q / 4 : -q / 4), 1); return f < 1.1 ? (corre < 0.5 ? '#ffb090' : RUBRO[3]) : f > 3.6 ? RUBRO[1] : corre < 0.3 ? RUBRO[2] : null;
    });
    folha(cena, 'petala_rubi', 4, 34, 24, (q, dx, dy) => {
      if (q === 3) { const l = dx > 2 ? (16 - dx) * 0.4 : (dx + 15) * 0.32; if (abs(dy) > l) return null; return abs(dy) > l - 1.3 ? RUBRO[0] : dy < 0 ? (dx > 5 ? '#ffffff' : '#ff8a6a') : RUBRO[2]; }
      const giro = [1, 0.72, 0.42][q]; const u = (dx + 13) / 27; if (u < 0 || u > 1) return null; const l = 10 * sin(u ** 0.8 * PI) * giro + 0.6; const y = dy - sin(u * 3) * 1.5; if (abs(y) > l) return null; if (abs(y) > l - 1.4) return RUBRO[0]; const f = abs(y) / l; return dx > 6 && y < 0 ? '#ffffff' : f < 0.18 ? '#ff9a7a' : y < 0 ? (dx > -3 ? '#ff5a48' : RUBRO[3]) : dx > 2 ? RUBRO[2] : RUBRO[1];
    });
    folha(cena, 'rubi_crava', 6, 76, 76, (q, dx, dy) => { // raio 28: rosa de cristal vista de cima, com geada em volta
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [12, 22, 28, 31, 32, 33][q]; const oco = q > 3 ? (q - 3) * 9 : 0; if (r > R + 4 || r < oco) return null; const p = R * (0.72 + 0.28 * abs(cos(a * 2.5 + r * 0.03))); if (r > p) return abs(mod((a / TAU) * 10, 1) - 0.5) < 0.09 ? P.i : null;
      if (r > p - 2) return '#fff0e0'; const v = mod((a / TAU) * 5 + r / 15 - q * 0.08, 1); return r < 4 ? '#ffffff' : v < 0.14 ? '#ffb090' : v < 0.5 ? RUBRO[3] : v < 0.8 ? RUBRO[2] : RUBRO[1];
    });
  },

  // Mar de Tubarões: água de sangue, barbatanas, o bote e o gigante de barriga clara.
  mareRubra(cena) {
    folha(cena, 'mar_rubro', 4, 236, 236, (q, dx, dy) => { // raio 105
      const r = hypot(dx, dy * 1.08); const a = atan2(dy, dx); const R = 105 + 4 * sin(a * 7 + q * 1.57) + 2 * sin(a * 13 - q); if (r > R) return null; if (r > R - 2.4) return '#ffb090'; if (r > R - 6) return RUBRO[3];
      const o = mod(dy / 15 + sin(dx * 0.07 + q * 1.57) * 0.32, 1); const risco = o < 0.13 && mod(dx / 46 + floor(dy / 15) * 0.37 + q * 0.05, 1) < 0.55; if (risco) return o < 0.05 ? '#ff8a6a' : RUBRO[2]; return r > 78 ? (xadrez(dx, dy) ? RUBRO[1] : '#8a1424') : xadrez(dx, dy) ? '#4a0a18' : r > 50 ? RUBRO[1] : null;
    });
    const tubarao = (t, x0, y0, s, boca) => { // corpo inteiro, virado para a direita
      const p = (x, y) => [x0 + x * s, y0 + y * s]; t.parte(poligono([p(-24, 0), p(-37, -13), p(-31, 0), p(-36, 10)], () => 'й'), ''); t.parte(poligono([p(-4, -8), p(-10, -21), p(6, -9)], () => 'й'), ''); t.parte(poligono([p(2, 7), p(-7, 18), p(9, 9)], () => 'ц'), '');
      const casco = (x, y) => { const u = (x - x0) / s; const v = (y - y0) / s; if (u < -28 || u > 34) return null; const l = 10.5 * (1 - (abs(u - 3) / 31) ** (u > 3 ? 2.6 : 2.2)); if (abs(v) > l) return null; if (u > 13 && boca && v > 0 && abs(v - 4.5) < (u - 11) * 0.36) return abs(v - 4.5) > (u - 11) * 0.36 - 2.4 && mod(u, 3.4) < 1.9 ? 'w' : 'g'; if (abs(u - 6) < 5 && mod(u, 3) < 0.9 && abs(v - 1) < 3.6) return 'K'; return v > 3.4 ? (v > 6.5 ? 'T' : 't') : v < -4 ? 'и' : 'й'; };
      t.parte(casco, ''); t.ponto(floor(x0 + 14 * s), floor(y0 - 4 * s), 'x'); if (s > 1) for (const [i, j] of [[1, 0], [0, 1], [1, 1]]) t.ponto(floor(x0 + 14 * s) + i, floor(y0 - 4 * s) + j, 'x');
    };
    pintar(cena, 'tubarao_rubro', 5, 84, 52, (t, q) => {
      if (q > 1) { tubarao(t, 42, 27, 1, q !== 2); return; } t.parte(poligono([[34, 34], [40 + q, 14], [46 + q, 11], [48, 22], [54, 34]], (x) => (x < 42 ? 'и' : 'й')), ''); // só a barbatana
      for (let i = 0; i < 4; i++) t.parte(elipse(24 + i * 11 + q * 2, 36 + (i % 2), 7, 2), i % 2 ? 'wqr' : 'qrg');
    });
    pintar(cena, 'megalodonte', 2, 208, 128, (t, q) => { tubarao(t, 102, 66, 2.5, q === 1); for (const [x, y] of [[84, 44], [94, 48], [70, 50]]) t.parte(capsula([x, y], [x + 16, y + 5], 1.1, 0.5), 'rrg'); });
    folha(cena, 'mordida_rubra', 6, 88, 88, (q, dx, dy) => { // raio 34: duas fileiras de dentes que se fecham
      const vao = [26, 14, 2, 0, 0, 0][q]; const x = abs(dx); if (q > 2) { const r = hypot(dx, dy); const n = (atan2(dy, dx) / TAU) * 12; const R = 22 + q * 4; const k = abs(mod(n, 1) - 0.5) * 2; return r < R && r > (q - 2) * 9 && k > 0.35 + (q - 3) * 0.15 ? (r > R - 5 ? '#ff8a6a' : RUBRO[3]) : null; }
      const arco = Math.sqrt(max(0, 1 - (x / 34) ** 2)) * 15; if (x > 34) return null; const y = abs(dy) - vao; const dente = 11 * (1 - abs(mod(dx, 9.7) / 9.7 - 0.5) * 2); if (y < 11 - dente || y > 11 + arco * 0.5) return null; return y < 11 ? (y < 12.5 - dente ? P.K : '#ffffff') : y > 9.5 + arco * 0.5 ? P.K : RUBRO[3];
    });
    folha(cena, 'mega_agua', 6, 150, 110, (q, dx, dy) => { // coroa de água vermelha, de lado: línguas que se abrem e caem em gotas
      const h = 30 - dy; const alto = [20, 44, 60, 58, 40, 18][q]; const larg = 22 + q * 8;
      for (let i = 0; i < 7; i++) { const k = (i - 3) / 3; const a = alto * (0.62 + 0.38 * abs(sin(i * 2.3 + 1))); const topo = k * (larg + 14); // cada língua curva para fora
        if (q > 1 && hypot(dx - topo * 1.12, h - a - 5 - (i % 3) * 3 + (q - 2) * 5) < 3.4 - q * 0.3) return i % 2 ? '#ff8a6a' : '#ffffff';
        if (h < 0 || h > a || (q > 3 && h < (q - 3) * 7)) continue; const u = h / a; const x = dx - k * larg * 0.55 - (topo - k * larg * 0.55) * u * u; const g = 7.5 * (1 - u) ** 0.6 + 1; if (abs(x) < g) return abs(x) > g - 1.3 ? RUBRO[1] : x < -g * 0.2 ? '#ffb090' : u > 0.8 ? '#ffffff' : RUBRO[3]; }
      const e = hypot(dx / (larg + 8), h / 8); return e < 1 && e > 0.55 + q * 0.06 ? (e > 0.86 ? '#ffffff' : RUBRO[3]) : e < 1 && q < 4 ? RUBRO[2] : null;
    });
  },

  // Passos do Titã: a sola no chão, o pé de rocha e lava que desce do céu e o fogo no feitio da pegada.
  brasaEterna(cena) {
    const sola = (dx, dy, s = 1) => { const x = dx / s; const y = dy / s; // menor que 1 dentro. Os dedos ficam para cima
      let d = min(hypot((x + 1) / 15, (y - 26) / 14), hypot((x - 3) / 12, (y - 6) / 19), hypot(x / 19, (y + 10) / 14)); for (const [a, b, r] of [[-14, -29, 7], [-3, -34, 6], [6, -33, 5.2], [14, -29, 4.6], [20, -23, 4]]) d = min(d, hypot(x - a, y - b) / r); return d; };
    folha(cena, 'pegada_tita', 4, 60, 100, (q, dx, dy) => { const d = sola(dx, dy); if (q === 3) return d < 1 && xadrez(dx, dy) ? '#12142a' : null; if (d > 1.12) return null; if (d > 1) return P.թ; if (d > 0.86) return q === 2 ? BRASA[4] : BRASA[1]; const g = grao(floor(dx / 4), floor(dy / 4), q % 2); return q === 2 ? (g > 0.5 ? BRASA[4] : BRASA[3]) : g > 0.82 ? BRASA[3] : g > 0.6 ? BRASA[2] : g > 0.35 ? BRASA[0] : P.թ; });
    folha(cena, 'pe_tita', 2, 100, 150, (q, dx, dy) => { // de lado, virado para a direita, com o pé em 0.86
      const h = 54 - dy; if (h < 0 || h > 128) return null; let d = 9; const perna = 17 + (h > 60 ? (h - 60) * 0.12 : (60 - h) * 0.02); if (h > 18) d = abs(dx + 13) / perna; if (h < 34) { const fim = 40 - (h / 34) ** 1.6 * 48; const l = dx < fim && dx > -32 + (h < 6 ? 0 : 0) ? 0.5 : 9; d = min(d, l === 0.5 ? max(0.2, 1 - min(fim - dx, dx + 32, h + 1.6) / 10) : 9); }
      if (d > 1) return null; if (h > 116 && grao(dx / 4, dy / 4) < (h - 116) / 13) return null; if (d > 0.88 || (h < 13 && dx > 15 && mod(dx, 9) < 1.4)) return P.K; const c = min(abs(sin(dx * 0.17 + h * 0.09) * 9 + sin(h * 0.23) * 5), abs(sin(h * 0.13 - dx * 0.11) * 8)); if (c < (q ? 1.8 : 1.1)) return q ? BRASA[4] : BRASA[3]; if (c < 2.4) return BRASA[1]; if (h < 9 && dx > 16) return '#d8b890'; const luz = -(dx + 13) / 20 + h / 160; return luz > 0.75 ? P.զ : luz > 0.05 ? P.է : P.ը;
    });
    folha(cena, 'pegada_fogo', 6, 132, 132, (q, dx, dy) => { // raio 46
      const s = [0.75, 1.02, 1.2, 1.3, 1.36, 1.4][q]; const d = sola(dx, dy, s) + sin(atan2(dy, dx) * 11 + q * 1.3) * 0.09; const oco = [0, 0, 0.3, 0.6, 0.82, 0.96][q]; if (d > 1.12 || d < oco) return null; if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.25) return null; const u = (d - oco) / (1.12 - oco); return u > 0.9 ? BRASA[1] : u > 0.7 ? BRASA[2] : u > 0.36 ? BRASA[3] : q < 3 ? '#ffffff' : BRASA[4];
    });
  },

  // Olhar da Medusa: rosto de pedra com cobras vivas no lugar do cabelo. O quadro 3 está de olhos fechados.
  eraDePedra(cena) {
    pintar(cena, 'medusa', 4, 88, 76, (t, q) => {
      const c = 44; const y = 46; for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; const o = sin(q * 2.1 + i * 1.7) * 3.4; let [px, py] = [c + cos(a) * 14, y - 5 + sin(a) * 13]; for (let k = 1; k < 5; k++) { const b = a + sin(k * 1.5 + i * 2 + q * 2.1) * 0.55; const x = px + cos(b) * 5.6; const yy = py + sin(b) * 5.4 - (k > 2 ? 0.8 : 0) + o * 0.12; t.parte(capsula([px, py], [x, yy], 3.4 - k * 0.3, 3.1 - k * 0.3), i % 2 ? 'leD' : 'Lle'); px = x; py = yy; } t.parte(elipse(px, py, 3.4, 2.7, a), i % 2 ? 'Lle' : 'Lll'); t.ponto(floor(px + cos(a)), floor(py - 1), 'r'); }
      t.parte(elipse(c, y, 14.5, 16.5), 'αβγ'); t.parte(poligono([[c - 9, y + 9], [c + 9, y + 9], [c + 4, y + 20], [c - 4, y + 20]], () => 'β'), '');
      for (const s of [-1, 1]) { t.parte(capsula([c + s * 2, y - 5], [c + s * 11, y - 8], 1.5, 1), 'δδδ'); if (q === 3) t.parte(capsula([c + s * 3, y - 1], [c + s * 9, y - 1], 1, 0.8), 'KKK'); else { t.parte(elipse(c + s * 6, y - 1, 4.6, 3.6), 'QQx'); t.parte(elipse(c + s * 6, y - 1, 1.2, 3), 'KKK'); } }
      t.parte(poligono([[c - 1, y], [c + 2, y], [c + 3, y + 6], [c - 2, y + 6]], () => 'γ'), ''); t.parte(capsula([c - 5, y + 10], [c + 5, y + 10], q === 3 ? 0.9 : 1.8, q === 3 ? 0.9 : 1.8), 'KKK'); if (q !== 3) for (const x of [c - 4, c + 4]) { t.ponto(x, y + 10, 'w'); t.ponto(x, y + 11, 'w'); }
    });
    folha(cena, 'estatua_parte', 6, 92, 92, (q, dx, dy) => { // raio 36: placas grandes que voam, com luz verde no meio
      const r = hypot(dx, dy); const a = atan2(dy, dx); for (let i = 0; i < 9; i++) { const b = i * 0.698 + 0.3; const D = [6, 16, 25, 31, 35, 37][q] * (0.75 + 0.35 * grao(i, 3)); const g = b + q * 0.5 * (i % 2 ? 1 : -1); const x = dx - cos(b) * D; const y = dy - sin(b) * D; const u = x * cos(g) + y * sin(g); const v = y * cos(g) - x * sin(g); const s = (11 - q * 1.2) * (0.7 + 0.5 * grao(i, 7)); if (abs(u) < s && abs(v) < s * 0.62 && abs(u) + abs(v) < s * 1.25) return abs(u) > s - 1.3 || abs(v) > s * 0.62 - 1.2 ? P.K : v < 0 ? (i % 3 ? '#c8c0a8' : PEDRA[4]) : i % 2 ? '#8a8470' : PEDRA[2]; }
      const R = [14, 26, 34, 38, 40, 40][q]; const g = 7 - q; return r < R && r > R - g - 1 && mod((a / TAU) * 12 + q * 0.3, 1) < 0.7 ? (q < 2 ? '#ffffff' : '#d8ffa0') : q === 0 && r < 12 ? '#ffffff' : null;
    });
  },

  // Balança de Sangue: três posições do fiel, o peso de ferro e o recibo rasgado de quem pagou.
  divida(cena) {
    pintar(cena, 'balanca_sangue', 3, 104, 72, (t, q) => {
      const c = 52; const k = [7, 0, -10][q]; t.parte(capsula([c, 12], [c, 58], 2, 2.6), 'Yyz'); t.parte(elipse(c, 61, 12, 4), 'Yyz'); t.parte(poligono([[c, 1], [c + 5, 8], [c, 15], [c - 5, 8]], (x) => (x < c ? 'q' : 'R')), ''); t.parte(capsula([c - 36, 17 + k], [c + 36, 17 - k], 1.8), 'Yyz');
      for (const [s, cheio] of [[-1, true], [1, false]]) { const x = c + s * 35; const y = 17 - s * k; for (const o of [-10, 10]) t.parte(capsula([x, y], [x + o, y + 22], 0.7), 'zzC'); t.parte((px, py) => { const v = py - y - 22; const l = 13 * Math.sqrt(max(0, 1 - (v / 9) ** 2)); return v < 0 || v > 9 || abs(px - x) > l ? null : v < 2 ? 'Y' : px < x ? 'y' : 'z'; }, ''); if (cheio) t.parte(elipse(x, y + 21, 9.5, 5 + q), 'qrR'); else t.parte(elipse(x, y + 19, 4, 4), 'tTV'); }
    });
    folha(cena, 'peso_sangue', 1, 64, 80, (_, dx, dy) => { // o pé em 0.92
      const h = 33 - dy; const x = abs(dx); if (h < 0) return null; if (h > 46) { const r = hypot(dx, h - 54); return r < 11 && r > 5.5 ? (r > 9.6 || r < 7 ? P.K : dx < 0 ? P.φ : P.χ) : null; } const l = 28 - h * 0.24; if (x > l) return null; if (x > l - 1.8 || h < 1.8 || h > 44.2) return P.K;
      const gota = h > 12 && h < 34 ? (h < 21 ? hypot(dx, h - 21) < 8 : x < 8 * (1 - (h - 21) / 13)) : false; if (gota) return dx < -2 && h > 16 && h < 24 ? '#ff9a7a' : RUBRO[3]; if (hypot(dx, (h - 21) * 0.8) < 11.5 && hypot(dx, (h - 21) * 0.8) > 10) return OURO[2]; return dx < -l * 0.55 ? '#dfe4f0' : dx < l * 0.2 ? P.χ : P.ψ;
    });
    folha(cena, 'conta_paga', 6, 64, 64, (q, dx, dy) => { // duas metades de um selo que se separam
      const s = dx - dy * 0.3 > 0 ? 1 : -1; const abre = q * 4.4; const x = dx - s * abre; const y = dy + q * q * 0.35 * (s > 0 ? 1 : -0.4); const r = hypot(x, y); if ((x - y * 0.3) * s < sin(y * 1.4) * 1.6 || r > 17 - q * 1.4) return q < 3 && hypot(dx, dy) < 26 && abs(mod((atan2(dy, dx) / TAU) * 8, 1) - 0.5) < 0.07 && hypot(dx, dy) > 18 ? OURO[3] : null; const dente = 17 - q * 1.4; return r > dente - 2 ? RUBRO[0] : r > dente - 5 ? RUBRO[3] : abs(x) < 1.6 || abs(y) < 1.6 ? OURO[3] : RUBRO[2];
    });
    folha(cena, 'peso_cai', 6, 172, 172, (q, dx, dy) => { // raio 72: chão rachado com sangue nas fendas
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [28, 52, 66, 73, 76, 78][q]; const n = (a / TAU) * 9 + sin(r * 0.13) * 0.16; const k = abs(mod(n, 1) - 0.5) * r * 0.7; const fenda = (R * (0.7 + 0.3 * grao(floor(n + 0.5), 1)) - r) * 0.09; const some = q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.3; if (some) return null;
      if (r > 8 && k < fenda) return k < fenda * 0.5 ? RUBRO[4] : RUBRO[3]; const g = 11 - q * 1.5; if (r < R && r > R - g) return r > R - 2.4 ? '#ffffff' : r > R - g * 0.6 ? OURO[2] : RUBRO[2]; return q < 2 && r < 20 ? '#ffffff' : r < R - g && r > R - g - 9 && xadrez(dx / 2, dy / 2) ? RUBRO[1] : null;
    });
  },
};
