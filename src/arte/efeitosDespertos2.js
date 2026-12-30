// Desenhos da segunda leva de formas despertas. Mesmas regras da primeira: silhueta própria, nada de rosa, pintados só quando a forma acorda.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { capsula, elipse, poligono } from './boneco.js';
import { pintar } from './efeitosDeRai.js';
import { AZUL, OURO, VAZIO, TAU, mod, grao, xadrez } from './tintaDesperta.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const LAVA = [P.ե, P.դ, P.գ, P.բ, P.ա];
const GELO = ['#1c3a78', P.J, P.I, P.i, '#ffffff'];
const SANGUE = ['#3a0a14', '#8a1420', '#e02c28', '#ff8a2c', '#fff0b0'];
const ONTEM = ['#241c48', '#4a3f88', '#8a80d0', '#c8c0ff', '#ffffff'];

export const PINTURAS_2 = {
  // Caldeira Viva: monte largo e rachado, de boca aberta, com lava correndo pelos vincos.
  magma(cena) {
    folha(cena, 'caldeira', 4, 128, 108, (q, dx, dy) => { // o pé em 0.78 da altura
      const h = 30 - dy; const alto = 52;
      if (h < 0) return hypot(dx / 52, h / 8) < 1 ? (grao(dx / 3, dy / 2) > 0.5 ? P.թ : P.ը) : null;
      if (h > alto) { // a labareda da boca
        const f = h - alto; const larg = 17 - f * 0.75 + sin(f * 0.5 + q * 1.57) * 3;
        return abs(dx + sin(f * 0.3 + q * 1.57) * 3) < larg && f < 24 ? LAVA[f < 5 ? 4 : f < 12 ? 3 : 2] : null;
      }
      const meia = 20 + (1 - h / alto) ** 1.6 * 32 + (grao(floor(h / 4), dx > 0 ? 1 : 2) - 0.5) * 5;
      if (abs(dx) > meia) return null;
      if (h > alto - 6) return abs(dx) < meia - 5 ? LAVA[4] : P.է; // a borda da boca
      const veio = abs(mod(dx + sin(h * 0.22) * 7 + 9, 18) - 9);
      const desce = mod(h / 12 + q / 4 + floor((dx + 9) / 18) * 0.4, 1);
      if (veio < 1.2 + (1 - h / alto) * 1.8) return desce < 0.4 ? LAVA[4] : LAVA[3];
      if (veio < 3 + (1 - h / alto) * 1.8) return LAVA[1];
      if (abs(dx) > meia - 2) return P.թ;
      return grao(dx / 4, dy / 3) > 0.62 ? P.զ : dx < 0 ? P.է : P.ը;
    });
    folha(cena, 'caldeira_fim', 7, 188, 188, (q, dx, dy) => { // raio 84
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [26, 50, 68, 78, 84, 86, 88][q];
      const lasca = mod((a / TAU) * 15, 1); const i = floor((a / TAU) * 15); // quinze lascas de pedra voam
      const longe = R + (grao(i, 3) - 0.5) * 16; const d = hypot(r - longe, (lasca - 0.5) * r * 0.42);
      if (q > 0 && d < 6.5 - q * 0.6) return d < 3 ? P.է : P.թ;
      if (r > R - 6) return null;
      const oco = [0, 8, 26, 46, 60, 70, 78][q]; if (r < oco) return null;
      const k = (r - oco) / (R - oco); const dente = sin(a * 13 + r * 0.13) * 0.15;
      if (q > 4 && xadrez(dx / 2, dy / 2)) return null;
      return LAVA[max(0, min(4, floor((1 - k + dente) * 5)))];
    });
  },

  // Mãe da Mata: tronco grosso com boca de dentes, copa de folhas e flores amarelas.
  bosque(cena) {
    pintar(cena, 'mae_da_mata', 5, 124, 132, (t, q) => {
      const pe = 112; const alto = [30, 66, 92, 94, 88][q]; const topo = pe - alto; const cx = 62; const abre = q === 4 ? 13 : q < 2 ? 3 : 6;
      const casca = (x, y) => (mod(x + sin(y * 0.2) * 3, 7) < 2 ? 'Λ' : x < cx - 5 ? 'ι' : x < cx + 7 ? 'κ' : 'λ');
      for (const [a, b] of [[-40, 8], [-22, 13], [24, 13], [42, 7]]) t.parte(capsula([cx + a * 0.4, pe - 12], [cx + a, pe + b * 0.3], 7, 2.5), 'κλΛ'); // raízes
      if (q > 1) for (const [x, y, r] of [[-34, 26, 19], [34, 24, 20], [-18, 10, 21], [18, 9, 21], [0, 4, 18], [0, 24, 22]]) t.parte((px, py) => { const d = hypot(px - cx - x, (py - topo - y) * 1.1) - sin(atan2(py - topo - y, px - cx - x) * 7 + q) * 1.6; return d > r ? null : d > r - 2.5 ? 'ν' : py - topo - y < -r * 0.25 && grao(px / 2, py / 2) > 0.35 ? 'η' : grao(px / 3, py / 3, 5) > 0.5 ? 'θ' : 'μ'; }, '');
      t.parte(poligono([[cx - 24, pe], [cx - 15, pe - alto * 0.35], [cx - 19, topo + alto * 0.3], [cx + 19, topo + alto * 0.3], [cx + 16, pe - alto * 0.35], [cx + 25, pe]], casca), '');
      if (q === 0) return;
      const by = pe - alto * 0.3;
      t.parte(elipse(cx, by, 15, abre + 1.5), 'KKK'); t.parte(elipse(cx, by + 2, 10, max(1, abre - 3)), 'gRR'); // a boca
      for (let i = -3; i <= 3; i++) { const x = cx + i * 4.3; const b = sin(((i + 3.5) / 7) * PI) * abre; t.parte(poligono([[x - 2.3, by - b], [x + 2.3, by - b], [x, by - b + abre * 0.75 + 1]], () => 'w'), ''); t.parte(poligono([[x - 2, by + b], [x + 2, by + b], [x, by + b - abre * 0.6 - 1]], () => 'Б'), ''); }
      for (const s of [-1, 1]) { t.parte(elipse(cx + s * 9, by - abre - 9, 5, 4.4), 'KKK'); t.parte(elipse(cx + s * 9, by - abre - 9, 2.8, 2.8), 'Qxx'); }
      if (q > 1) for (const [x, y] of [[-40, 24], [-20, 4], [6, -4], [28, 8], [44, 28], [-6, 20]]) { for (let k = 0; k < 5; k++) t.parte(elipse(cx + x + cos(k * 1.257) * 3, topo + y + sin(k * 1.257) * 3, 2, 2), 'Yyz'); t.ponto(cx + x, topo + y, 'f'); }
    });
    folha(cena, 'fruto_mata', 2, 22, 22, (q, dx, dy) => {
      const r = hypot(dx, dy); if (dy < -6 && abs(dx - 2) < 3 && dy > -10) return P.θ;
      return r > 8 ? null : r > 6.6 ? '#5a2410' : hypot(dx + 2.5, dy + 2.5) < 2.2 ? '#ffffff' : (q ? r > 4 : dx > 1) ? P.f : P.y;
    });
    folha(cena, 'fruto_estoura', 6, 96, 96, (q, dx, dy) => { // raio 40: uma flor que abre
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [14, 28, 38, 41, 42, 42][q];
      const borda = R * (0.62 + 0.38 * abs(cos(a * 3 + q * 0.12))); if (r > borda) return null;
      if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.33) return null;
      if (r > borda - 2.4) return P.ν; if (r < R * 0.24) return q < 4 ? P.y : P.z;
      return abs(cos(a * 3 + q * 0.12)) > 0.95 ? P.η : r < borda * 0.6 ? (xadrez(dx, dy) && q > 1 ? null : P.μ) : P.θ;
    });
  },

  // Inverno Inteiro: um braço de floco com galhos; o jogo põe seis em volta. Quadros 0 a 4 crescem, o 5 brilha.
  marCongelado(cena) {
    folha(cena, 'floco_braco', 6, 172, 100, (q, dx, dy) => {
      const x = dx + 86; const y = abs(dy); const chega = [54, 80, 106, 132, 164, 164][q]; const brilha = q === 5;
      if (x < 22 || x > chega) return null;
      const ponta = min(1, (chega - x) / 16); const meia = 11 * ponta;
      if (y < meia) return y > meia - 2 ? '#ffffff' : y < 1.2 ? (brilha ? OURO[3] : '#ffffff') : mod(x + y * 1.6, 13) < 1.6 ? GELO[3] : brilha ? GELO[3] : y < meia * 0.55 ? GELO[2] : GELO[1];
      for (const [de, longo] of [[50, 24], [82, 34], [114, 24]]) { // galhos a 60 graus
        const u = (x - de) * 0.5 + (y - 5) * 0.866; const v = abs((x - de) * 0.866 - (y - 5) * 0.5);
        const l = min(longo, chega - de - 6); if (u < 0 || u > l) continue;
        const g = 6 * min(1, (l - u) / 8); if (v < g) return v > g - 1.8 ? '#ffffff' : v < 1 ? GELO[3] : brilha ? GELO[3] : GELO[1];
      }
      return null;
    });
    folha(cena, 'floco_miolo', 2, 92, 92, (q, dx, dy) => { // anel hexagonal: você fica livre no meio
      const a = atan2(dy, dx); const r = hypot(dx, dy) * cos(mod(a, PI / 3) - PI / 6);
      if (r > 34 || r < 25) return null;
      if (r > 32 || r < 26.6) return '#ffffff';
      return mod((a / TAU) * 36, 1) < 0.2 ? GELO[4] : q ? OURO[3] : r > 29.5 ? GELO[2] : GELO[1];
    });
    folha(cena, 'floco_fim', 7, 188, 188, (q, dx, dy) => { // raio 84: estilhaços em estrela de seis pontas
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [24, 48, 68, 80, 86, 88, 90][q]; const oco = [0, 0, 18, 38, 52, 60, 66][q];
      const seis = abs(mod((a / TAU) * 6 + 0.5, 1) - 0.5) * 2; const doze = abs(mod((a / TAU) * 12, 1) - 0.5) * 2;
      const borda = max(R * (1 - seis * 1.5), R * 0.72 * (1 - doze * 1.2), R * 0.42);
      if (r > borda || r < oco * (1 - seis * 0.5)) return null;
      if (q > 4 && grao(dx / 3, dy / 3) < (q - 4) * 0.25) return null;
      return r > borda - 3 ? '#ffffff' : seis < 0.12 ? GELO[3] : mod(r - q * 5, 16) < 3 ? GELO[3] : seis < 0.45 ? GELO[2] : GELO[1];
    });
  },

  // Teia Polar: lâmina de gelo alta, presa numa base de ferro, com o raio correndo por dentro.
  cerca(cena) {
    folha(cena, 'lamina_polar', 3, 36, 70, (q, dx, dy) => { // o pé em 0.86
      const h = 25 - dy; const x = dx;
      if (h < -3 || h > 58) return null;
      if (h < 5) { const l = 15 - h * 1.2; return abs(x) > l ? null : abs(x) > l - 1.6 || h < -1.4 ? P.K : h > 2.6 ? P.φ : P.ψ; }
      for (const s of [-1, 1]) { const g = h - 12 - abs(x) * 1.1; if (s * x > 3 && abs(x) < 13 && abs(g) < 3.4 - abs(x) * 0.18) return g > 1 ? '#ffffff' : GELO[2]; } // duas farpas
      const larg = h < 40 ? 6.5 : 6.5 * (1 - (h - 40) / 18); if (abs(x) > larg) return null;
      if (abs(x) > larg - 1.4) return GELO[0];
      const raio = sin(h * 0.9 + q * 2.1) * 2; if (abs(x - raio) < 1.1) return OURO[2];
      return x < -1.5 ? '#ffffff' : x < 2 ? GELO[3] : GELO[2];
    });
    folha(cena, 'teia_no', 6, 60, 60, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = 8 + q * 4;
      const ponta = abs(mod((a / TAU) * 8 + 0.5, 1) - 0.5) * r * 0.785;
      if (ponta < (R + 8 - r) * 0.14 && r > q * 3.4) return ponta < 0.9 ? '#ffffff' : OURO[2];
      return abs(r - R) < 1.7 - q * 0.15 ? AZUL[3] : null;
    });
  },

  // Último Trovão: um sol de raios preso num aro, e a queda de tronco grosso.
  adiado(cena) {
    folha(cena, 'orbe_trovao', 4, 80, 80, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      if (r < 21) { const v = mod((a / TAU) * 3 + r / 15 - q / 4, 1); return r < 7 ? '#ffffff' : v < 0.22 ? '#ffffff' : v < 0.5 ? OURO[3] : v < 0.75 ? OURO[2] : '#5a48c0'; }
      if (r < 23.4) return '#2a2068';
      const aro = hypot(dx * cos(0.5) + dy * sin(0.5), (-dx * sin(0.5) + dy * cos(0.5)) * 3); // o anel do tempo, inclinado
      if (abs(aro - 33) < 3) return mod((atan2(-dx * sin(0.5) + dy * cos(0.5), dx) / TAU) * 12 + q / 4, 1) < 0.3 ? '#ffffff' : OURO[1];
      for (let i = 0; i < 5; i++) { const b = i * 1.257 + q * 0.8; let d = abs(mod(a - b - sin(r * 0.55 + i + q * 2) * 0.16 + PI, TAU) - PI) * r; if (d < 1.4 && r < 31 + ((i * 7 + q * 3) % 7)) return d < 0.7 ? '#ffffff' : OURO[2]; }
      return null;
    });
    folha(cena, 'selo_trovao', 2, 76, 46, (q, dx, dy) => {
      const y = dy * 1.75; const r = hypot(dx, y); const k = mod((atan2(y, dx) / TAU) * 8 + q * 0.5, 1);
      if (abs(r - 34) < 1.5) return OURO[2];
      if (r > 22 && r < 31 && abs(k - 0.5) * (r - 18) < 1.8) return '#ffffff';
      return null;
    });
    folha(cena, 'trovao_rei', 6, 132, 224, (q, dx, dy) => { // cai do alto; o pé fica 4 px acima da base
      const h = 108 - dy; if (h < 0) return null;
      const grosso = [15, 13, 10, 7, 4, 2][q]; let melhor = 99;
      const quebra = (y, s) => { const n = floor(y / 27); const u = mod(y / 27, 1); const p = (i) => (i <= 0 ? 0 : (grao(i, s) - 0.5) * 38); return p(n) + (p(n + 1) - p(n)) * u; };
      const tronco = abs(dx - quebra(h, 7)); melhor = tronco / grosso;
      if (q < 5) for (const [de, s, lado] of [[36, 11, 1], [72, 23, -1], [118, 31, 1]]) { // galhos que descem do tronco
        const v = de - h; if (v < 0 || v > 46) continue;
        const x = quebra(de, 7) + lado * v * 0.9 + (grao(floor(v / 11), s) - 0.5) * 9; melhor = min(melhor, abs(dx - x) / (grosso * 0.42 * (1 - v / 50)));
      }
      if (melhor > 1 || (q > 3 && grao(dx / 3, dy / 3, q) < (q - 3) * 0.3)) return null;
      return melhor < 0.42 ? '#ffffff' : melhor < 0.7 ? OURO[3] : melhor < 0.88 ? OURO[2] : '#5a48c0';
    });
    folha(cena, 'trovao_chao', 6, 140, 140, (q, dx, dy) => { // raio 60
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = 24 + q * 8;
      if (abs(r - R) < 4 - q * 0.6) return r < R ? OURO[3] : '#5a48c0';
      for (let i = 0; i < 9; i++) { const b = i * 0.698 + 0.2; const d = abs(mod(a - b - (grao(floor(r / 9), i) - 0.5) * 0.36 + PI, TAU) - PI) * r; if (d < 2.4 - q * 0.3 && r < 56 && r > q * 7) return d < 1 ? '#ffffff' : OURO[1]; }
      return q < 2 && r < 14 ? '#ffffff' : null;
    });
  },

  // Carga dos Séculos: cavalo e cavaleiro de osso e névoa, com lança e bandeira.
  exercito(cena) {
    pintar(cena, 'cavaleiro_ontem', 4, 76, 60, (t, q) => {
      const g = (q / 4) * TAU; const y = 34 + abs(sin(g)) * -1.5; const tom = 'VvU';
      for (const [x, f, atras] of [[22, 0.6, 1], [44, 2.2, 1], [25, 0, 0], [47, 1.6, 0]]) { // patas a galope
        const s = sin(g + f) * 9; const j = [x + s * 0.5, y + 11]; t.parte(capsula([x, y + 4], j, 2.8, 2), atras ? 'uuo' : tom); t.parte(capsula(j, [x + s, y + 19 - max(0, cos(g + f)) * 5], 1.9, 1.5), atras ? 'uuo' : 'OVv');
      }
      t.parte(capsula([22, y], [46, y - 1], 8, 7.4), 'OVv'); // corpo
      t.parte(capsula([47, y - 3], [57, y - 14], 5.4, 4), 'OVv'); t.parte(capsula([57, y - 14], [66, y - 9], 4, 2.6), 'wOV'); // pescoço e crânio
      t.parte(elipse(59, y - 14, 1.5, 1.5), 'BBB');
      for (let i = 0; i < 6; i++) t.parte(elipse(53 - i * 2.6 + sin(g + i) * 1.2, y - 16 + i * 2.8, 3.2, 2.2), 'PPU'); // crina de névoa
      for (let i = 0; i < 5; i++) t.parte(elipse(13 - i * 2.6, y - 2 + sin(g + i * 0.9) * 2.6, 3.6 - i * 0.5, 2.8 - i * 0.35), 'PUU'); // cauda
      t.parte(poligono([[24, y - 8], [38, y - 8], [42, y + 5], [24, y + 5]], (x) => (mod(x, 6) < 2 ? 'x' : 'U')), ''); // manta
      t.parte(capsula([32, y - 8], [34, y - 19], 5, 4.4), 'φχψ'); t.parte(elipse(35, y - 25, 5, 5), 'wφχ'); // cavaleiro
      t.parte(poligono([[36, y - 27], [41, y - 26], [41, y - 23], [36, y - 23]], () => 'K'), ''); t.ponto(38, y - 25, 'B'); t.ponto(40, y - 25, 'B');
      t.parte(poligono([[31, y - 29], [26, y - 36], [35, y - 31]], () => 'P'), ''); // penacho
      t.parte(capsula([26, y - 10], [70, y - 17], 1.3, 1), 'YYz'); t.parte(poligono([[66, y - 20], [75, y - 18], [66, y - 14]], () => 'w'), ''); // lança
    });
  },

  // Eclipse Total: sol de labaredas curvas, lua lascada de luz fria, e a coroa quando se cobrem.
  eclipse(cena) {
    folha(cena, 'sol_total', 4, 124, 124, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      if (r < 27) return r < 17 ? '#ffffff' : r < 23 ? OURO[3] : OURO[2];
      const k = mod((a / TAU) * 12 - (r - 27) * 0.012 + q / 12, 1); const longo = floor((a / TAU) * 12 - (r - 27) * 0.012 + q / 12) % 2 ? 34 : 22;
      const larg = 0.5 * (1 - (r - 27) / longo); const d = abs(k - 0.5);
      return d > larg ? null : d < larg * 0.4 ? OURO[3] : d < larg * 0.8 ? OURO[2] : P.f;
    });
    folha(cena, 'lua_total', 4, 92, 92, (q, dx, dy) => {
      const r = hypot(dx, dy);
      if (r < 28) { const claro = hypot(dx + 10, dy + 7); if (claro > 27) return VAZIO[3]; const cratera = [[-8, -9, 6], [7, 5, 8], [-6, 11, 4], [12, -10, 4]].find(([x, y, s]) => hypot(dx - x, dy - y) < s); return cratera ? (hypot(dx - cratera[0] - 1.5, dy - cratera[1] - 1.5) < cratera[2] - 1.5 ? VAZIO[0] : VAZIO[2]) : VAZIO[1]; }
      if (r < 30) return VAZIO[4];
      const b = mod((atan2(dy, dx) / TAU) * 4 + r / 34 + q / 4, 1); return r < 43 && b < 0.22 * (1 - (r - 30) / 15) + 0.05 ? VAZIO[3] : null;
    });
    folha(cena, 'totalidade', 7, 252, 252, (q, dx, dy) => { // raio 110
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [46, 84, 108, 114, 116, 118, 120][q]; const disco = [30, 32, 30, 24, 16, 8, 0][q];
      if (r < disco) return VAZIO[0];
      if (r < disco + 4 && q < 6) return '#ffffff';
      const n = (a / TAU) * 16; const i = floor(n); const k = abs(mod(n, 1) - 0.5) * 2; const longo = R * (0.62 + 0.38 * grao(i, 9)); // coroa de dezesseis feixes
      const u = (r - disco) / (longo - disco); if (u > 1 || k > (1 - u) ** 0.6 || (q > 2 && u < (q - 2) * 0.2)) { const an = abs(r - R + 4); return an < 2.4 - q * 0.25 ? OURO[2] : null; }
      return k < 0.3 * (1 - u) + 0.1 ? '#ffffff' : k < 0.6 * (1 - u) + 0.12 ? OURO[3] : i % 2 ? OURO[2] : VAZIO[3];
    });
  },

  // Ave da Alvorada, vista de cima, de bico para a direita: asas longas de penas, crista e cauda.
  revoada(cena) {
    folha(cena, 'ave_alvorada', 3, 124, 152, (q, dx, dy) => {
      const y = abs(dy); const bate = [1, 0.78, 0.52][q]; const s = y / (70 * bate); // 0 no corpo, 1 na ponta da asa
      const corpo = hypot((dx - 2) / 27, y / 9.5);
      if (hypot(dx - 33, y / 1.05) < 8) return dx > 37 && y < 2 ? '#ffffff' : hypot(dx - 35, y - 4) < 1.6 ? P.K : dx < 30 ? OURO[2] : OURO[4];
      if (dx > 39 && dx < 51 && y < (51 - dx) * 0.42) return P.f; // bico
      if (corpo < 1) return corpo > 0.82 ? OURO[1] : mod(dx + y, 7) < 2 ? OURO[2] : OURO[4];
      if (s <= 1) {
        const frente = 17 + sin(s * PI) * 13 - s * s * 26; const fundo = -12 - s * 20 + s * s * 4; // bordo de ataque e de fuga
        const pena = abs(mod(y / (7.6 * bate), 1) - 0.5) * 2; const barra = fundo + pena * 9;
        if (dx < frente && dx > barra) {
          const u = (frente - dx) / (frente - barra);
          if (u < 0.09) return OURO[1]; if (u < 0.34) return mod(y, 6) < 1.4 ? OURO[2] : OURO[3];
          return pena > 0.86 ? P.D : u < 0.6 ? '#ffffff' : u < 0.84 ? P.W : P.B;
        }
      }
      if (dx < -20 && dx > -58) { const abre = (-20 - dx) * 0.5 + 5; const n = mod(dy / max(4, abre * 0.62) + 0.5, 1); return y < abre && abs(n - 0.5) < 0.42 ? (dx < -52 ? OURO[2] : abs(n - 0.5) < 0.14 ? '#ffffff' : P.B) : null; }
      return null;
    });
    folha(cena, 'sombra_ave', 1, 100, 34, (_, dx, dy) => (hypot(dx / 48, dy / 13) < 1 && xadrez(dx, dy) ? '#0c0e20' : null));
    folha(cena, 'pena_acesa', 2, 16, 26, (q, dx, dy) => {
      const l = 5 * sin(max(0, min(1, (dy + 12) / 22)) * PI) ** 0.7; if (abs(dx) < 0.8) return dy > 9 && dy < 13 ? OURO[1] : dy > -12 && dy < 12 ? OURO[2] : null;
      return dy < -12 || dy > 10 || abs(dx) > l ? null : abs(dx) > l - 1.2 ? P.B : q ? '#ffffff' : OURO[3];
    });
    folha(cena, 'pena_estoura', 5, 64, 64, (q, dx, dy) => { // raio 26
      const r = hypot(dx, dy); const k = abs(mod((atan2(dy, dx) / TAU) * 6 + 0.5, 1) - 0.5) * r * 1.05; const R = [12, 21, 26, 28, 29][q];
      if (r < R && r > q * 5 - 4 && k < sin((r / R) * PI) * (4.6 - q * 0.6)) return k < 1.1 ? '#ffffff' : q < 3 ? OURO[3] : P.B;
      return abs(r - R) < 1.1 ? P.B : null;
    });
  },

  // Luas Ceifadoras: meia-lua de fio branco e costas vermelhas. O comprido vai de dentro para fora; o fio olha para baixo.
  foices(cena) {
    folha(cena, 'lua_ceifa', 2, 92, 72, (q, dx, dy) => {
      const fora = hypot(dx, dy + 8); const dentro = hypot(dx, dy + 25);
      if (hypot(dx, (dy - 8) * 1.2) < 5) return hypot(dx + 1, dy - 7) < 2 ? '#ffffff' : SANGUE[2]; // a pedra no cabo
      if (fora > 34 || dentro < 34) return null;
      const u = fora - (dentro - 34); // sombreia do cabo ao fio
      if (fora > 31.6) return '#ffffff';
      if (fora > 28) return '#ffe8e0';
      if (dentro < 36.4) return '#3a0a14';
      return mod(dx + dy * 0.6, 15) < 2.4 ? SANGUE[3] : u > 24 ? SANGUE[2] : SANGUE[1];
    });
  },

  // Inferno Rubro: asas de labareda, onda de línguas negras e vermelhas, e a caveira de fogo que salta.
  furia(cena) {
    folha(cena, 'asas_inferno', 4, 140, 92, (q, dx, dy) => { // a raiz em 0.62
      const x = abs(dx) - 7; const y = dy - 11; if (x < 0 || x > 60) return null;
      const u = x / 60; const alto = -10 - sin(u * PI * 0.72) * (36 + sin(q * 1.57) * 5) ; // o arco de cima
      const dente = mod(x / 12 + q * 0.25, 1); const baixo = alto + 13 + (1 - u) * 30 - dente * 13;
      if (y < alto || y > baixo) return null;
      const v = (y - alto) / (baixo - alto);
      if (v < 0.13) return SANGUE[0];
      if (v > 0.55 && dente > 0.8) return null;
      return v < 0.3 ? SANGUE[1] : v < 0.62 ? SANGUE[2] : v < 0.84 ? SANGUE[3] : SANGUE[4];
    });
    folha(cena, 'inferno_onda', 6, 212, 212, (q, dx, dy) => { // raio 92
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = 38 + q * 11; const g = 24 - q * 3;
      const lingua = R + (mod((a / TAU) * 18 + r * 0.018, 1) ** 2) * (15 - q); const d = lingua - r; // línguas tortas, como serra
      if (d < 0 || d > g) return null;
      if (q > 3 && grao(dx / 4, dy / 4) < (q - 3) * 0.3) return null;
      return d < 2.4 ? SANGUE[0] : d < g * 0.34 ? SANGUE[1] : d < g * 0.62 ? SANGUE[2] : d < g * 0.86 ? SANGUE[3] : SANGUE[4];
    });
    folha(cena, 'inferno_salta', 6, 88, 96, (q, dx, dy) => { // raio 36
      const s = [0.55, 0.85, 1, 1.05, 1.1, 1.15][q]; const x = dx / s; const y = dy / s; const r = hypot(x, y * 0.95);
      const fogo = 30 + sin(atan2(y, x) * 7 + q * 1.8) * 4 - (y > 0 ? 3 : -min(8, abs(x) < 16 ? 8 - abs(x) * 0.5 : 0));
      if (r > fogo) return null;
      if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.32) return null;
      if (r > fogo - 3) return SANGUE[1]; if (r > fogo - 8) return SANGUE[2];
      for (const l of [-1, 1]) if (hypot(x - l * 8, (y + 3) * 1.1 + l * (x - l * 8) * 0.4) < 6) return SANGUE[0]; // olhos
      if (abs(x) < 2.6 - (y - 3) * -0.3 && y > 3 && y < 8) return SANGUE[0]; // nariz
      if (y > 11 && y < 18 && abs(x) < 13) return mod(x + 2, 5) < 1.6 || y < 12.4 ? SANGUE[0] : SANGUE[4]; // dentes
      return r < 22 ? SANGUE[4] : SANGUE[3];
    });
  },
};
