// Desenhos da terceira leva de formas despertas. Mesmas regras das outras: silhueta própria, nada de rosa, pintados só quando a forma acorda.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { capsula, elipse, poligono } from './boneco.js';
import { pintar } from './efeitosDeRai.js';
import { OURO, VAZIO, TAU, mod, grao, xadrez } from './tintaDesperta.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const GELO = ['#1c3a78', P.J, P.I, P.i, '#ffffff'];
const PEDRA = [P.δ, P.γ, P.β, P.α, '#e4e0d8'];
const AGUA = ['#123a5c', '#1c8ab0', '#4ac8e0', '#a8f4f8', '#ffffff'];
const BREU = ['#141a34', '#26305a', '#43528a', '#7088c0', '#b8ccf0'];
const RUBRO = ['#2a0810', '#6a0c1c', '#b81c2c', '#e8283c', '#fff2b0'];
const TEMPO = ['#143c3c', '#2a8a7c', '#6fe8d0', '#c8fff0', '#ffffff'];
const ultimo = (l, k) => l[max(0, min(l.length - 1, floor(k)))];

export const PINTURAS_3 = {
  // Costa em Chamas: torre de pedra de faixas, com varanda e a sala da luz acesa.
  farol(cena) {
    folha(cena, 'torre_farol', 3, 52, 92, (q, dx, dy) => { // o pé em 0.93
      const h = 40 - dy; const x = abs(dx);
      if (h < -4 || h > 82) return null;
      if (h < 5) { const l = 21 - h * 0.9; return x > l ? null : x > l - 1.6 || h < -2.6 ? PEDRA[0] : grao(dx / 5, dy / 3) > 0.5 ? PEDRA[2] : PEDRA[1]; }
      if (h < 44) { // o corpo afina, em faixas de pedra clara e telha
        const l = 14.5 - (h - 5) * 0.14; if (x > l) return null; if (x > l - 1.5) return P.K;
        if (h > 7 && h < 18 && x < 3.4 && (h < 15 || hypot(dx, h - 15) < 3.4)) return x > 2.2 ? P.λ : P.K; // a porta
        const telha = mod(h + dx * 0.12, 19) > 10; if (mod(h, 4.75) < 0.9) return telha ? '#8a2c1c' : PEDRA[2];
        return telha ? (dx < -l * 0.35 ? '#ff8a4a' : dx < l * 0.4 ? '#d85a2c' : '#a83c1c') : dx < -l * 0.35 ? '#ffffff' : dx < l * 0.4 ? PEDRA[4] : PEDRA[3];
      }
      if (h < 48) return x > 14 ? null : h > 46.4 || x > 12.6 ? P.K : P.ψ; // a varanda
      if (h < 64) { // a sala da luz
        if (x > 9.5) return x < 13.6 && x > 12 && h < 53 ? P.K : null; if (x > 8) return P.K; const r = hypot(dx, h - 56);
        return r < 4 + q * 0.8 ? '#ffffff' : r < 6.4 + q * 0.6 ? OURO[3] : OURO[2];
      }
      const l = 11 * (1 - (h - 64) / 12); if (h < 76) return x > l ? null : x > l - 1.5 || h < 65.4 ? P.K : dx < 0 ? '#ff8a4a' : '#b8401c';
      return x < 1 ? (h > 79 ? OURO[2] : P.K) : null;
    });
    folha(cena, 'costa_fim', 7, 176, 176, (q, dx, dy) => { // raio 78: um sol que abre e deixa três riscos
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [30, 54, 70, 77, 80, 82, 83][q]; const oco = [0, 0, 14, 34, 50, 62, 72][q];
      const k = abs(mod((a / TAU) * 3 + 0.25, 1) - 0.5) * 2; const feixe = (1 - k) * r * 1.05; // três feixes que se cruzam
      if (feixe < 9 - q * 1.2 && r < 86) return feixe < 3.5 - q * 0.4 ? '#ffffff' : OURO[3];
      const dente = R - 5 * abs(sin(a * 12 + q)); if (r > dente || r < oco) return null;
      if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.24) return null;
      const u = (r - oco) / (dente - oco); return u > 0.93 ? P.f : u > 0.8 ? OURO[2] : u > 0.5 ? OURO[3] : '#ffffff';
    });
  },

  // Fenda Fervente: coluna de água com vapor em cima e pedra em brasa no pé.
  geiser(cena) {
    folha(cena, 'fenda_jato', 7, 92, 152, (q, dx, dy) => { // o pé a 66 px do meio
      const h = 66 - dy; const sobe = [40, 92, 128, 134, 126, 104, 70][q]; const chao = [0, 0, 0, 0, 14, 42, 60][q];
      if (h < -8) return null;
      if (h < 7 && hypot(dx / (30 - q * 1.5), (h - 0) / 7) < 1) return hypot(dx / 20, h / 4.6) < 1 && q < 5 ? (hypot(dx / 10, h / 2.6) < 1 ? AGUA[4] : P.F) : q < 5 && grao(dx / 3, dy / 2, q) > 0.45 ? P.f : P.թ;
      if (h > sobe || h < chao) return null;
      const u = h / sobe; const meia = 11 + 4 * sin(h * 0.16 - q * 1.6) + (u > 0.68 ? ((u - 0.68) / 0.32) ** 0.7 * 25 : 0); // abre em leque no alto
      const eixo = sin(h * 0.06 + q * 1.3) * 3; const x = dx - eixo; const v = abs(x) / meia;
      if (v > 1) return null;
      if (u > 0.68) { const bola = grao(floor(dx / 5), floor((h + q * 7) / 5), 2); if (bola < 0.22 + max(0, q - 3) * 0.16) return null; return bola > 0.7 ? '#ffffff' : v > 0.72 ? AGUA[2] : AGUA[3]; }
      if (q > 3 && grao(dx / 3, dy / 4) < (q - 3) * 0.22) return null;
      const fio = mod(x * 0.23 + h * 0.035 + q * 0.4, 1); return v > 0.88 ? AGUA[1] : h < 22 && v < 0.6 ? (fio < 0.5 ? P.F : AGUA[4]) : fio < 0.28 ? '#ffffff' : fio < 0.62 ? AGUA[3] : AGUA[2];
    });
    folha(cena, 'fenda_fim', 7, 176, 176, (q, dx, dy) => { // raio 78: coroa de água com pedras quentes voando
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [24, 46, 62, 72, 77, 80, 82][q];
      const n = (a / TAU) * 14; const i = floor(n); const d = hypot(r - R * (0.78 + 0.26 * grao(i, 4)), (mod(n, 1) - 0.5) * r * 0.44); // as pedras
      if (q > 0 && d < 6 - q * 0.6) return d < 2.6 ? P.F : d < 4 ? P.f : P.թ;
      const lingua = R - 2 + 7 * sin(a * 9 + q) * (1 - q * 0.1); const g = 26 - q * 3.2; if (r > lingua || r < lingua - g) return q === 0 && r < R ? '#ffffff' : null;
      if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.26) return null;
      const u = (lingua - r) / g; return u < 0.14 ? '#ffffff' : u < 0.42 ? AGUA[3] : u < 0.72 ? AGUA[2] : AGUA[1];
    });
  },

  // Garganta Branca: blocos altos de geleira, com neve em cima e fissuras azuis.
  glaciar(cena) {
    folha(cena, 'paredao_gelo', 3, 48, 96, (q, dx, dy) => { // o pé em 0.86
      const h = 34.5 - dy; const picos = [[-13, 52, 12], [3, 70, 15], [15, 44, 10]].map(([x, a, l], i) => [x + (q - 1) * (i - 1) * 3, a - ((q * 7 + i * 5) % 11), l]);
      if (h < -4) return null;
      let melhor = null;
      for (const [x, a, l] of picos) { // cada pico é um prisma de três faces
        if (h > a) continue; const ponta = min(1, (a - h) / 15); const meia = l * ponta; const u = (dx - x) / max(1, meia); if (abs(u) > 1 || meia < 0.6) continue;
        const borda = abs(dx - x) > meia - 1.4; const neve = a - h < 9 + sin(dx) * 1.5;
        melhor = borda ? (melhor ?? GELO[0]) : neve ? '#ffffff' : u < -0.3 ? GELO[3] : u < 0.36 ? (mod(h + dx * 0.8, 17) < 1.5 ? '#ffffff' : GELO[2]) : mod(h * 0.7 - dx, 13) < 1.5 ? GELO[0] : GELO[1];
      }
      if (h < 6 && abs(dx) < 23 - max(0, h) * 0.8) { const m = grao(floor(dx / 4), floor(dy / 3), q); return h < -2.4 ? GELO[1] : m > 0.55 ? '#ffffff' : melhor ?? GELO[3]; } // neve no pé
      return melhor;
    });
    folha(cena, 'garganta_bate', 6, 112, 112, (q, dx, dy) => { // estilhaços compridos para os lados
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [22, 40, 50, 53, 54, 55][q];
      const n = (a / TAU) * 16; const longo = R * (floor(mod(n, 2)) ? 0.62 : 1); const oco = q * 7 - 4; const k = abs(mod(n, 1) - 0.5) * 2;
      if (r > longo || r < oco) return q < 2 && r < 14 ? '#ffffff' : null;
      const larg = (1 - (r - max(0, oco)) / (longo - max(0, oco))) * 0.9; if (k > larg) return null;
      return k < larg * 0.35 ? '#ffffff' : k < larg * 0.75 ? GELO[3] : GELO[1];
    });
  },

  // Nau dos Afogados: casco de gelo de costelas à mostra, velas rasgadas e a tripulação no convés. Quadros 3 a 5: canhões acesos.
  guarda(cena) {
    pintar(cena, 'nau_afogados', 6, 144, 124, (t, q) => {
      const onda = (q % 3) * 2.1; const y = 84; const tiro = q > 2;
      const madeira = (x, yy) => (mod(yy + (x > 100 ? (x - 100) * 0.3 : 0), 7) < 1.3 ? 'ц' : yy < 82 ? 'ю' : yy < 92 ? 'и' : 'й');
      for (const [x, alto] of [[48, 66], [84, 74]]) t.parte(capsula([x, y - 6], [x + 1, y - 6 - alto], 2.2, 1.4), 'χψψ'); // mastros
      for (const [x, topo, l, a] of [[48, 24, 19, 34], [84, 15, 22, 42]]) t.parte((px, py) => { // velas: cheias para a proa, rasgadas embaixo
        const v = (py - topo) / a; if (v < 0 || v > 1) return null; const enche = sin(v * PI) * (9 + sin(onda) * 2);
        const u = (px - x - enche) / l; if (abs(u) > 1) return null; if (v > 0.74 - 0.14 * sin(px * 0.8 + x) || hypot(u * l - 5, (v - 0.4) * a - 2) < 3.4) return null;
        return abs(u) > 0.93 || v < 0.05 ? 'Й' : hypot(u * l + 5, (v - 0.36) * a) < 6 ? 'x' : mod(px - enche, 9) < 1.4 ? 'Ш' : u < 0 ? 'Ф' : 'Ч'; }, '');
      t.parte(poligono([[14, y - 18], [36, y - 14], [38, y - 5], [104, y - 4], [132, y - 16], [118, y + 12], [104, y + 22], [36, y + 22], [22, y + 10]], madeira), ''); // casco
      t.parte(poligono([[14, y - 22], [38, y - 18], [38, y - 14], [14, y - 18]], () => 'x'), ''); // a popa, com lanterna
      t.parte(elipse(16, y - 28, 3.4, 4), 'wQx');
      t.parte(capsula([128, y - 14], [142, y - 24], 2, 1), 'φχψ'); // gurupés
      for (let i = 0; i < 4; i++) t.parte(poligono([[122 - i * 7, y + 2 + i * 6], [134 - i * 6, y + 8 + i * 5], [118 - i * 7, y + 9 + i * 5]], () => (i % 2 ? 'i' : 'w')), ''); // gelo na proa
      for (const x of [46, 66, 86]) { t.parte(elipse(x, y + 6, 4.4, 4), 'KKK'); if (tiro) { t.parte(elipse(x, y + 6, 3, 3), 'wQx'); } else t.parte(elipse(x, y + 7, 2, 1.6), 'gcD'); }
      for (const x of [30, 60, 74, 100]) { t.parte(capsula([x, y - 8], [x, y - 14], 3.6, 3), 'ШЩЭ'); t.parte(elipse(x, y - 19 + sin(onda + x) * 0.8, 3.6, 3.8), 'wiI'); t.ponto(x + 1, y - 19, 'K'); t.ponto(x + 3, y - 19, 'K'); } // afogados
      for (let x = 20; x < 116; x += 6) t.parte(elipse(x + sin(onda + x) * 2, y + 21 + cos(onda + x * 0.4) * 2, 5, 3.4), x % 4 ? 'wiI' : 'iIJ'); // espuma congelada
    });
    folha(cena, 'bala_afogada', 2, 18, 18, (q, dx, dy) => { const r = hypot(dx, dy); return r > 7.5 ? null : r > 6 ? VAZIO[1] : hypot(dx + 2, dy + 2) < 2 + q ? '#ffffff' : r > 3.8 ? GELO[1] : GELO[2]; });
    folha(cena, 'nau_estoura', 6, 100, 100, (q, dx, dy) => { // raio 42: onda de gelo escuro com cristas
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [16, 30, 39, 43, 45, 46][q]; const oco = [0, 0, 12, 24, 33, 39][q];
      const crista = R - 7 * mod((a / TAU) * 9 + r * 0.01, 1); if (r > crista || r < oco) return null;
      if (q > 3 && grao(dx / 3, dy / 3) < (q - 3) * 0.3) return null;
      const u = (r - oco) / (crista - oco); return u > 0.86 ? '#ffffff' : u > 0.62 ? GELO[2] : u > 0.35 ? GELO[1] : VAZIO[1];
    });
  },

  // Estrela de Ferro: esfera com uma metade de cada polo, cinta de ferro e pontas. O quadro 1 é o aviso.
  ferro(cena) {
    folha(cena, 'esfera_ima', 2, 80, 80, (q, dx, dy) => { // raio 27
      const r = hypot(dx, dy); const a = atan2(dy, dx); const k = abs(mod((a / TAU) * 8 + 0.5, 1) - 0.5) * r * 0.785;
      if (r > 27) { const l = (37 - r) * 0.55; return r < 37 && k < l ? (k > l - 1.3 ? P.K : dy < 0 ? '#ffffff' : P.φ) : null; }
      if (r > 25) return P.K; const luz = hypot(dx + 8, dy + 9);
      if (abs(dx) < 5) return abs(dx) > 3.6 ? P.K : mod(dy + 3, 9) < 2.4 ? P.ψ : luz < 18 ? '#ffffff' : P.φ;
      if (luz < 5) return '#ffffff'; const quente = dx > 0;
      if (q) return quente ? '#ffb090' : '#c8e0ff';
      return quente ? (luz < 20 ? '#ff6a50' : luz < 30 ? '#d83828' : '#941c1c') : luz < 14 ? '#8ab8ff' : luz < 24 ? '#4a7ae8' : '#2848a8';
    });
    folha(cena, 'polo_inverte', 7, 188, 188, (q, dx, dy) => { // raio 84: linhas de campo que se abrem em dois lados
      const r = hypot(dx, dy); const R = [28, 50, 68, 78, 84, 87, 89][q]; if (r > R) return null;
      const g = 2.6 - q * 0.25; if (r > R - 5 + q * 0.4) return dx > 0 ? '#ff6a50' : '#6a9aff';
      if (q < 2 && r < 22) return '#ffffff';
      for (let i = 1; i < 6; i++) { const c = (R * i) / 6.2; const d = abs(hypot(dx, (abs(dy) - c * 0.62) * 1.25) - c * 0.7); if (d < g && r > q * 9) return d < g * 0.4 ? '#ffffff' : dx > 0 ? '#ff6a50' : '#6a9aff'; }
      return null;
    });
  },

  // Linha da Vida: um coração de verdade, de veias acesas, e a faísca em cruz de cada pico.
  batimento(cena) {
    pintar(cena, 'coracao_raio', 3, 52, 52, (t, q) => {
      const s = [1, 1.1, 1.24][q]; const c = 27;
      t.parte(capsula([c - 3, c - 9 * s], [c - 6, c - 18 * s], 4 * s, 3.4 * s), 'qrg'); t.parte(capsula([c + 3, c - 9 * s], [c + 9 * s, c - 16 * s], 3.4 * s, 2.8 * s), 'IJo'); // artéria e veia
      t.parte(elipse(c - 5 * s, c - 4 * s, 9 * s, 9 * s), 'qrR'); t.parte(elipse(c + 6 * s, c - 3 * s, 8 * s, 8.4 * s), 'rrR');
      t.parte(poligono([[c - 14 * s, c - 2 * s], [c + 14 * s, c - 1 * s], [c + 8 * s, c + 10 * s], [c + 1 * s, c + 17 * s], [c - 9 * s, c + 9 * s]], (x) => (x < c - 4 ? 'q' : x < c + 6 ? 'r' : 'R')), '');
      for (const p of [[[-9, -6], [-3, 0], [-6, 6]], [[-3, 0], [4, 5], [2, 12]], [[7, -6], [4, 5]]]) for (let i = 1; i < p.length; i++) t.parte(capsula([c + p[i - 1][0] * s, c + p[i - 1][1] * s], [c + p[i][0] * s, c + p[i][1] * s], 1, 0.8), q ? 'wQx' : 'xxC');
      if (q === 2) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; t.parte(capsula([c + cos(a) * 21, c + sin(a) * 21], [c + cos(a) * 25, c + sin(a) * 25], 1.2, 0.8), 'wQx'); }
    });
    folha(cena, 'pulso_vida', 6, 112, 112, (q, dx, dy) => { // dois anéis colados: tum, tum
      const r = hypot(dx, dy); for (const [R, g] of [[14 + q * 8, 4], [4 + q * 8, 2.4]]) { const d = abs(r - R); if (R > 6 && d < g * (1 - q * 0.12)) return d < 1 ? RUBRO[4] : d < g * 0.6 ? RUBRO[3] : RUBRO[1]; } return null;
    });
    folha(cena, 'vida_salta', 5, 72, 72, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [16, 28, 33, 34, 34][q]; const k = abs(mod((a / TAU) * 4 + 0.5, 1) - 0.5) * r * 1.57; const m = abs(mod((a / TAU) * 4, 1) - 0.5) * r * 1.57;
      const l = (R - r) * 0.26 - q * 0.4; if (r < q * 6 - 5) return null; if (k < l) return k < l * 0.45 ? '#ffffff' : k < l * 0.75 ? RUBRO[4] : RUBRO[3];
      return m < (R * 0.55 - r) * 0.34 ? RUBRO[3] : null;
    });
  },

  // Céu Fechado: bigorna de tempestade, quase preta, com raio por dentro; e a tromba que desce dela.
  moncao(cena) {
    folha(cena, 'nuvem_breu', 4, 164, 92, (q, dx, dy) => {
      const bolas = [[-52, 10, 20], [-26, 14, 24], [4, 16, 26], [34, 13, 23], [56, 8, 18], [-36, -12, 21], [-4, -18, 26], [28, -14, 23], [48, -10, 16], [-60, -4, 14]];
      let u = -1; let alto = 0; for (const [i, [x, y, r]] of bolas.entries()) { const s = r + sin(q * 1.57 + i * 1.9) * 1.4; const d = 1 - hypot(dx - x, (dy - y) * 1.12) / s; if (d > u) { u = d; alto = (dy - y) / s; } }
      if (u < 0) return null; if (u < 0.07) return alto < -0.2 ? BREU[4] : BREU[0];
      const raio = q === 1 || q === 2; const z = -18 + (dy + 24) * 0.5 + (mod(floor((dy + 40) / 9), 2) ? 8 : -6) * (1 - mod(dy + 40, 9) / 9); if (raio && abs(dx - (q === 1 ? z : z + 44)) < 2 && dy > -20) return '#ffffff';
      const l = u * 1.2 - alto * 1.6 + (raio ? 0.5 : 0) + (grao(dx / 3, dy / 3) - 0.5) * 0.35; return ultimo(BREU, 1 + l * 1.3);
    });
    folha(cena, 'tromba', 8, 132, 200, (q, dx, dy) => { // o pé a 84 px do meio
      const h = 84 - dy; if (h < -6 || h > 184) return null; const desce = [120, 40, -6, -6, -6, -6, -6, -6][q]; const some = [184, 184, 184, 184, 184, 132, 80, 34][q];
      if (h < desce || h > some) return null;
      const u = h / 184; const meia = 25 + u ** 2 * 32 + (h < 26 ? ((26 - h) / 26) ** 2 * 34 : 0) + sin(h * 0.13 + q * 1.9) * 2.5; const x = dx - sin(h * 0.03 + q) * 4; const v = x / meia; if (abs(v) > 1) return null;
      const fio = mod(v * 2.6 + sin(v * 3) * 0.3 + grao(floor(x / 4), 3) * 0.7 + h * 0.004, 1); const cai = mod(h / 46 + q * 0.55 + grao(floor(x / 4), 5), 1);
      if (q > 4 && grao(dx / 3, dy / 5) < (q - 4) * 0.2) return null;
      if (abs(v) > 0.93) return BREU[1]; if (h < 14 && grao(dx / 4, dy / 3, q) > 0.45) return '#ffffff';
      return cai < 0.24 ? '#ffffff' : fio < 0.3 ? AGUA[3] : fio < 0.65 ? '#6aa8e8' : BREU[2];
    });
    folha(cena, 'tromba_chao', 7, 188, 188, (q, dx, dy) => { // raio 84: anéis de onda com respingos
      const r = hypot(dx, dy); const a = atan2(dy, dx); for (const [i, atras] of [[0, 0], [1, 24]].entries()) {
        const R = 30 + q * 10 - atras[1]; const g = (9 - q) * (i ? 0.7 : 1); const o = R + sin(a * 11 + i * 2 + q) * 2.5; const d = o - r; if (R < 12 || d < 0 || d > g) continue;
        if (q > 4 && grao(dx / 3, dy / 3) < (q - 4) * 0.3) return null; return d < 2.4 ? '#ffffff' : d < g * 0.6 ? AGUA[3] : '#4a8ad8'; }
      const n = (a / TAU) * 20; const p = hypot(r - (36 + q * 9) * (0.9 + 0.3 * grao(floor(n), 7)), (mod(n, 1) - 0.5) * r * 0.3); return q < 6 && p < 3 - q * 0.3 ? AGUA[3] : null;
    });
  },

  // Eterno Retorno: anel de setas que correm para trás, com as marcas de um relógio.
  retrocesso(cena) {
    folha(cena, 'anel_retorno', 4, 184, 184, (q, dx, dy) => { // raio 84
      const r = hypot(dx, dy); const a = atan2(dy, dx); if (r > 89 || r < 58) return null;
      if (abs(r - 87) < 1.2 || abs(r - 70) < 0.9) return TEMPO[2];
      if (r > 72 && r < 85) { const u = mod((a / TAU) * 18 + abs(r - 78.5) * 0.045 + q / 4, 1); return u < 0.2 ? '#ffffff' : u < 0.5 ? TEMPO[2] : u < 0.62 ? TEMPO[1] : null; } // setas ao contrário
      const m = abs(mod((a / TAU) * 12 + 0.5, 1) - 0.5) * r * 0.52; const fundo = floor(mod((a / TAU) * 12 + 0.5, 12)) % 3 ? 64 : 59; return r < 69 && r > fundo && m < 1.3 ? TEMPO[3] : null;
    });
    folha(cena, 'eco_retorno', 4, 36, 40, (q, dx, dy) => { // ampulheta que esvazia
      const y = abs(dy); if (y > 17) return null; if (y > 14) return abs(dx) < 12 ? (y > 16 ? P.K : TEMPO[2]) : null; const l = 2 + (y / 14) ** 1.3 * 9; if (abs(dx) > l) return null; if (abs(dx) > l - 1.5) return TEMPO[2];
      const nivel = dy < 0 ? y < 12 - q * 3.6 : y > 13 - q * 3.4; return nivel ? (mod(dx + dy, 3) < 1 ? '#ffffff' : OURO[2]) : TEMPO[0];
    });
    folha(cena, 'retorno_estoura', 6, 88, 88, (q, dx, dy) => { // raio 36: espiral que gira ao contrário
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = [14, 26, 34, 38, 40, 41][q]; const oco = q * 5 - 5; if (r > R || r < oco) return null;
      const b = mod((a / TAU) * 5 + r / 26 + q * 0.17, 1); const larg = 0.55 - q * 0.07; return b > larg ? (r > R - 2 ? TEMPO[2] : null) : b < larg * 0.35 ? '#ffffff' : b < larg * 0.7 ? TEMPO[3] : TEMPO[1];
    });
  },

  // Noite sem Fim: lua que enche de sangue, morcegos de asa rasgada e o redemoinho do mergulho.
  bando(cena) {
    folha(cena, 'lua_noite', 5, 52, 52, (q, dx, dy) => {
      const r = hypot(dx, dy); if (r > 20) return r < 22 ? P.K : q === 4 && r < 25 && mod((atan2(dy, dx) / TAU) * 16, 1) < 0.5 ? RUBRO[3] : null;
      const cheia = dy > 20 - (q + 1) * 8.2 + sin(dx * 0.4 + q) * 1.6; const cratera = [[-8, -6, 5], [6, 4, 6], [-4, 10, 4], [9, -9, 3]].some(([x, y, s]) => hypot(dx - x, dy - y) < s); const luz = hypot(dx + 7, dy + 8);
      return cheia ? (cratera ? RUBRO[1] : luz < 15 ? '#ff6a50' : luz < 24 ? RUBRO[3] : RUBRO[2]) : cratera ? '#a8a0b8' : luz < 16 ? '#fff6e8' : '#d8d0dc';
    });
    folha(cena, 'morcego_rei', 4, 44, 32, (q, dx, dy) => {
      const x = abs(dx); const bate = [-9, -3, 5, 0][q]; if (hypot(dx / 5, (dy - 1) / 6.5) < 1) return x > 1 && x < 3.4 && dy > -3 && dy < -0.8 ? '#ffd35c' : hypot(dx / 3.4, (dy - 1) / 5) < 1 ? '#3a1a3c' : P.K;
      if (x > 1.4 && x < 5 && dy < -3 && dy > -10 + (x - 1.4) * 0.6 && abs(x - 3.4) < (dy + 11) * 0.3) return '#3a1a3c'; // orelhas
      if (x < 4 || x > 20.5) return null; const u = (x - 4) / 16.5; const alto = bate * u + -5 * sin(u * PI); const baixo = alto + 11 * (1 - u * 0.55) - 4.5 * abs(sin(u * PI * 3)); if (dy < alto || dy > baixo) return null;
      return dy < alto + 1.6 ? P.K : mod(x, 5.5) < 1.1 ? RUBRO[1] : dy < alto + 5 ? '#7a1c34' : RUBRO[2];
    });
    folha(cena, 'noite_gira', 6, 176, 176, (q, dx, dy) => { // raio 78: asas em espiral
      const y = dy * 1.15; const r = hypot(dx, y); const a = atan2(y, dx); if (r > 78 || r < 9) return null; const b = mod((a / TAU) * 4 - r / 46 - q / 6, 1); const larg = 0.5 * (1 - abs(r - 42) / 48) + 0.06;
      if (b > larg) return null; const dente = mod(r / 9, 1); if (b > larg * 0.72 && dente > 0.45) return null; return b < larg * 0.14 ? RUBRO[3] : b < larg * 0.3 ? RUBRO[1] : r < 24 ? P.K : '#2c1430';
    });
  },

  // Relógio do Sol: disco de pedra com doze horas de ouro. Os quadros 2 e 3 do sol são os das doze badaladas.
  meioDia(cena) {
    folha(cena, 'mostrador_sol', 1, 340, 340, (_, dx, dy) => { // raio 160
      const r = hypot(dx, dy); if (r > 168) return null; const a = atan2(dy, dx); const n = mod((a / TAU) * 12 + 0.5, 12); const h = floor(n); const k = (mod(n, 1) - 0.5) * r * 0.5236; const quarto = h % 3 === 0;
      if (r > 165) return P.K; if (r > 158) return mod((a / TAU) * 60 + 0.5, 1) < 0.16 ? P.K : r > 162.5 ? OURO[1] : OURO[2]; if (r > 156) return P.K;
      if (r > 126 && r < 151) { const m = quarto ? 5.5 : 2; const l = m * (1 - abs(r - 138.5) / 13); if (abs(k) < l) return abs(k) < l * 0.4 ? OURO[3] : OURO[2]; } // as horas
      if (abs(r - 121) < 1.3) return OURO[1]; if (r < 34) return r > 31.5 ? OURO[1] : abs(k) < (32 - r) * 0.2 ? OURO[2] : null;
      const linha = abs(mod(n, 1) - 0) * r * 0.5236; if (min(linha, r * 0.5236 - linha) < 0.8 && r < 121) return OURO[0];
      return xadrez(dx / 2, dy / 2) && r > 121 ? '#3c3450' : null; // o meio fica vazado: o chão aparece
    });
    folha(cena, 'sol_relogio', 4, 72, 72, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx); const doze = q > 1; const R = doze ? 15 : 12; if (r < R) return r < R - 5 ? '#ffffff' : r < R - 2 ? OURO[3] : OURO[2]; if (r < R + 1.5) return P.f;
      const n = (a / TAU) * 12 + (q % 2) * 0.5; const longo = (floor(mod(n, 2)) ? 9 : 14) + (doze ? 6 : 0); const l = 0.42 * (1 - (r - R - 2) / longo); const k = abs(mod(n, 1) - 0.5); return r > R + 2.5 && k < l ? (k < l * 0.5 ? OURO[3] : OURO[2]) : null;
    });
  },
};
