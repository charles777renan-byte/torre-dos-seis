// Desenhos das fusões refeitas: cada uma com forma e movimento só dela. Nascem quando a fusão nasce, e não na abertura do jogo.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { capsula, contornado, elipse, poligono } from './boneco.js';
import { pintar, relampago } from './efeitosDeRai.js';
import { PINTURAS_DO_TEMPO } from './efeitosDeFusaoRefeita2.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, sqrt, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);
const xadrez = (x, y) => (floor(x) + floor(y)) % 2 === 0;
const LILAS = '#d8b8ff';

/** Labareda em pé: x e y contam do meio da base, para cima. Devolve quanto falta para a borda, de 0 (borda) a 1 (miolo), ou -1. */
function labareda(x, y, alto, meia, fase) {
  if (y < 0 || y > alto) return -1;
  const t = y / alto;
  const centro = sin(t * 5 + fase) * meia * 0.42 * t;
  const larg = meia * (t < 0.25 ? 0.62 + t * 1.5 : (1 - t) ** 0.75 * 1.24) + sin(y * 0.9 + fase * 2) * 0.6;
  return abs(x - centro) > larg ? -1 : 1 - abs(x - centro) / max(0.6, larg);
}

const PINTURAS = {
  // Relâmpago em Brasa: o raio cai grosso, já em fogo, e o corte esfria no ar como ferro em brasa.
  dancaTrovao(cena) {
    pintar(cena, 'brasa_raio', 5, 52, 132, (t, q) => {
      const r = [4.2, 3.6, 2.4, 1.2, 0.6][q]; const tons = ['wGF', 'wFf', 'Ffg', 'fgg', 'ggg'][q];
      const p = relampago(t, [30, 2], [26, 116], 7, 7, r, 3 + (q > 1), tons);
      if (q < 3) { relampago(t, p[2], [p[2][0] + 11, p[2][1] + 24], 3, 3, r * 0.4, 9, tons); relampago(t, p[4], [p[4][0] - 11, p[4][1] + 22], 3, 3, r * 0.4, 13, tons); }
      for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; const k = 5 + q * 2.6 + (i % 3) * 2; t.ponto(26 + cos(a) * k * 1.4, 118 + sin(a) * k, tons[1 + (i % 2)]); t.ponto(27 + cos(a) * k * 1.4, 118 + sin(a) * k, tons[1]); }
    });
    folha(cena, 'brasa_corte', 6, 84, 44, (q, dx, dy) => { // comprimento 38 para cada lado
      const u = dx / (38 * min(1, 0.6 + q * 0.3));
      if (abs(u) > 1) return null;
      const larg = 8.5 * (1 - u * u) * [0.8, 1, 0.9, 0.72, 0.5, 0.3][q] + sin(dx * 0.9 + q) * 0.9;
      const d = abs(dy + (1 - u * u) * 7 - 4);
      if (d > larg) return q > 1 && d < larg + 8 && grao(dx / 2, (dy - q * 2) / 2, q) > 0.94 ? P.F : null; // fagulhas que caem
      if (q > 3 && grao(dx / 2, dy / 2, q) < (q - 3) * 0.3) return null;
      const f = d / larg;
      const tons = [['#ffffff', '#ffffff', P.G], ['#ffffff', P.G, P.F], [P.G, P.F, P.f], [P.F, P.f, P.g], [P.f, P.g, '#7a2414'], [P.g, '#7a2414', '#4a1812']][q];
      return f < 0.4 ? tons[0] : f < 0.72 ? tons[1] : tons[2];
    });
  },

  // Fogo-Fátuo: chama roxa com rosto. Os olhos são brasa.
  pira(cena) {
    const rosto = (x, y, q) => { // x e y do meio do rosto
      const boca = hypot(x, (y - 5.4) * 0.8) < 1.9 + (q % 2) * 0.7;
      const olho = min(hypot((x - 3.1) * 1.1, y * 0.85), hypot((x + 3.1) * 1.1, y * 0.85));
      return olho < 1.3 ? P.F : olho < 2.5 || boca ? '#1a0c30' : null;
    };
    folha(cena, 'fatuo', 6, 34, 46, (q, dx, dy) => {
      const f = max(labareda(dx, 20 - dy, 36 + (q % 2) * 3, 8.8, (q * TAU) / 6), labareda(dx - 7, 19 - dy, 15 + ((q + 1) % 3) * 3, 4, q * 1.9), labareda(dx + 7, 19 - dy, 13 + (q % 3) * 3, 4, q * 2.3));
      if (f < 0) return null;
      return rosto(dx, dy - 8, q) ?? (f < 0.16 ? '#3a1c70' : f < 0.42 ? P.P : f < 0.72 ? LILAS : '#ffffff');
    });
    folha(cena, 'cranio_fatuo', 4, 58, 28, (q, dx, dy) => { // voa para a direita
      const x = dx - 16; const r = hypot(x, dy * 1.05);
      if (r < 9.6) return (hypot(x - 3.4, dy + 1.6) < 2.8 ? (hypot(x - 3.8, dy + 1.4) < 1.4 ? P.F : '#1a0c30') : hypot(x + 2.4, dy + 1.6) < 2.4 ? '#1a0c30' : x > -2 && dy > 4.4 && mod(floor(x), 3) === 0 ? '#1a0c30' : r > 8.3 ? '#3a1c70' : dy < -1 ? '#ffffff' : LILAS);
      const u = (x + 6) / -36; // cauda
      if (u < 0 || u > 1) return null;
      const larg = 10 * (1 - u) ** 0.8 + sin(dx * 0.5 + (q * TAU) / 4) * 1.8; const d = abs(dy - sin(dx * 0.24 + (q * TAU) / 4) * 3 * u);
      return d > larg ? null : d > larg * 0.72 ? P.U : d > larg * 0.4 ? P.P : LILAS;
    });
    folha(cena, 'fatuo_salta', 6, 76, 76, (q, dx, dy) => { // a vítima cai, e seis chamas saem dela
      const r = hypot(dx, dy); const a = atan2(dy, dx); const k = mod((a / TAU) * 6 + 0.5, 1) - 0.5;
      const longe = 8 + q * 5; const u = (r - longe + 6) / 13;
      if (q < 2 && r < 9 - q * 3) return '#ffffff';
      if (u < 0 || u > 1) return null;
      const d = abs(k) * r * 1.05; const larg = 5 * sin(u * PI) * (1 - q * 0.1);
      return d > larg ? null : d > larg * 0.6 ? P.U : u > 0.5 ? P.F : LILAS;
    });
  },

  // Passo do Trovão: rajada em roda, com seis raios tortos nas frestas do vento.
  passoTrovao(cena) {
    pintar(cena, 'estouro_passo', 6, 104, 104, (t, q) => {
      const R = 46 * min(1, 0.5 + q * 0.2); const dentro = [0, 4, 12, 22, 30, 38][q];
      for (let i = 0; i < 3; i++) {
        const base = (i / 3) * TAU + q * 0.42;
        t.parte((x, y) => {
          const r = hypot(x - 52, y - 52); const u = mod(atan2(y - 52, x - 52) - base - r * 0.022, TAU) / 1.35;
          if (u > 1 || r > R || r < dentro) return null;
          const larg = 9 * u * (1 - q * 0.12); const d = abs(r - R + larg);
          return d > larg ? null : d < larg * 0.35 ? 'w' : d < larg * 0.7 ? 'L' : 'l';
        }, '');
      }
      if (q < 5) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; relampago(t, [52 + cos(a) * dentro, 52 + sin(a) * dentro], [52 + cos(a) * R * 0.96, 52 + sin(a) * R * 0.96], 4, 3.4, [2.6, 2.2, 1.6, 1, 0.5][q], i * 7 + q, 'wQx'); }
      if (q < 2) t.parte(elipse(52, 52, 11 - q * 4, 11 - q * 4), 'wwQ');
    });
    folha(cena, 'poca_passo', 3, 50, 26, (q, dx, dy) => {
      const r = hypot(dx, dy * 2); const a = atan2(dy * 2, dx);
      const borda = 19 + sin(a * 7 + q * 2.1) * 2.4 + (grao(a * 4, q) - 0.5) * 3;
      return abs(r - borda) < 1.3 ? '#ffffff' : abs(r - borda) < 2.7 ? P.x : r < borda && xadrez(dx, dy) ? '#5a8a2c' : null;
    });
  },

  // Legião Voltaica: garra roxa no chão e raios que sobem no lugar em que o soldado chega.
  legiao(cena) {
    pintar(cena, 'pouso_legiao', 6, 76, 72, (t, q) => {
      const [cx, cy] = [38, 48];
      for (let i = 0; i < 5; i++) {
        const a = -PI * (0.06 + i * 0.22); const R = [16, 30, 33, 34, 35, 35][q]; const de = [2, 5, 11, 18, 25, 31][q];
        const [ux, uy] = [cos(a), sin(a) * 1.15]; const larg = [5, 5.4, 4.4, 3.2, 2.2, 1.2][q];
        t.parte(poligono([[cx + ux * de - uy * larg, cy + uy * de + ux * larg], [cx + ux * R, cy + uy * R], [cx + ux * de + uy * larg * 0.4, cy + uy * de - ux * larg * 0.4]], () => (q < 2 ? 'P' : 'U')), '');
        if (q < 4) relampago(t, [cx + ux * de, cy + uy * de], [cx + ux * R * 0.9, cy + uy * R * 0.9], 3, 2, [1.5, 1.2, 0.7, 0.3][q], i * 5 + q, 'wQx');
      }
      t.parte((x, y) => { const r = hypot(x - cx, (y - cy - 4) * 2.4); const R = 10 + q * 5; return abs(r - R) < 3 - q * 0.4 ? (abs(r - R) < 1.2 ? 'w' : 'P') : null; }, '');
    });
  },

  // Revoada Clara: andorinhas de luz de asa comprida, e penas no acerto.
  revoada(cena) {
    pintar(cena, 'ave_clara', 4, 40, 34, (t, q) => {
      const bate = [-11, -4, 6, -2][q]; const [cx, cy] = [21, 17];
      t.parte(poligono([[cx - 6, cy], [cx - 19, cy - 5], [cx - 13, cy], [cx - 19, cy + 5]], () => 'B'), ''); // cauda em tesoura
      t.parte(poligono([[cx + 5, cy - 1], [cx - 1, cy + bate], [cx - 12, cy + bate * 1.35], [cx - 5, cy + 1]], (x) => (x < cx - 6 ? 'B' : 'W')), '');
      t.parte(poligono([[cx + 5, cy + 1], [cx + 1, cy - bate * 0.8], [cx - 9, cy - bate * 1.1], [cx - 4, cy]], (x) => (x < cx - 4 ? 'y' : 'Y')), '');
      t.parte(elipse(cx + 1, cy, 8, 3.4), 'wwY');
      t.parte(poligono([[cx + 7, cy - 2], [cx + 14, cy + 0.5], [cx + 7, cy + 2]], () => 'y'), '');
      t.ponto(cx + 6, cy - 1, 'K');
    });
    folha(cena, 'penas_claras', 6, 72, 72, (q, dx, dy) => {
      const r = hypot(dx, dy); const a = atan2(dy, dx) - q * 0.16; const k = (mod((a / TAU) * 7 + 0.5, 1) - 0.5) * r * 0.9;
      const de = 4 + q * 4.6; const u = (r - de) / 15;
      if (q < 2 && r < 8 - q * 3) return '#ffffff';
      if (u < 0 || u > 1) return null;
      const larg = 4.2 * sin(min(1, u * 1.1) * PI) * (1 - q * 0.1);
      return abs(k) > larg ? null : abs(k) < 0.7 ? P.B : k < 0 ? '#ffffff' : u > 0.6 ? P.W : P.Y;
    });
    pintar(cena, 'asas_clone', 2, 66, 40, (t, q) => {
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
        const a = -0.95 + i * 0.36 + q * 0.12; const l = 27 - i * 3.6;
        t.parte(capsula([33 + s * 5, 21], [33 + s * (5 + cos(a) * l), 21 + sin(a) * l * 0.85], 3, 1.2), i % 2 ? 'wWB' : 'wYy');
      }
    });
  },

  // Ferro Magnético: ímãs grandes, e a limalha em pé desenhando o campo no choque.
  ferro(cena) {
    pintar(cena, 'ima', 2, 30, 30, (t, q) => {
      t.parte((x, y) => { const r = hypot(x - 15, y - 12); const em = y < 12 ? r > 4 && r < 10.4 : y < 23 && abs(x - 15) > 4 && abs(x - 15) < 10.4; return em ? (y > 18 ? (x < 13 ? 'w' : 'φ') : x < 15 ? (r > 8.6 ? 'q' : 'r') : r > 8.6 ? 'H' : 'h') : null; }, '');
      if (q) for (const s of [0, 13]) relampago(t, [8 + s, 24], [9 + s, 29], 2, 2, 0.3, s, 'wQx');
    });
    folha(cena, 'batida_ferro', 6, 124, 92, (q, dx, dy) => { // raio 30 no miolo; o campo passa dele
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      if (q < 2 && r < 9 - q * 3) return '#ffffff';
      const bate = abs(dy) * 0.7 + abs(dx) * 0.16; // estrela larga e baixa
      if (q < 3 && bate < 5.4 - q * 1.6 && abs(dx) < 34 + q * 10) return bate < 2.4 - q * 0.5 ? '#ffffff' : P.x;
      const linha = r / max(0.12, sin(a) ** 2); // linhas de campo de um ímã
      const abre = 34 + q * 13;
      if (r > 44 || r < q * 6) return null;
      for (const k of [0.75, 1.35, 2.2]) if (abs(linha - abre * k) < (3.4 + q * 0.5) * k && mod(a * 11 + k * 4, 1) < 0.8 - q * 0.08) return mod(a * 11 + k * 4, 1) < 0.34 ? P.w : k > 2 ? P.χ : P.φ;
      return null;
    });
  },

  // Gêiser: a boca racha em brasa, e a coluna fervendo sobe por trás de quem é lançado.
  geiser(cena) {
    folha(cena, 'geiser_boca', 4, 66, 38, (q, dx, dy) => {
      const r = hypot(dx, dy * 1.8); const a = atan2(dy * 1.8, dx);
      const borda = 25 + sin(a * 5) * 2 + sin(a * 9 + 1) * 1.4;
      if (r < 11 + q * 1.6) return r > 9 + q * 1.6 ? P.f : grao(dx / 2, dy / 2, q) > 0.55 ? '#ffffff' : P.I;
      const racha = abs(sin(a * 4.5 + sin(r * 0.4) * 0.5)) * r;
      if (r < borda + 5 && racha < 2.6) return r < borda - 3 ? P.F : P.f;
      if (r > borda) return null;
      return r > borda - 2 ? P.γ : dy < 0 ? '#46384c' : '#35293c';
    });
    folha(cena, 'geiser_coluna', 8, 84, 168, (q, dx, dy) => {
      const y = dy + 84; const pe = 150; // y: 0 no alto
      const topo = [104, 44, 20, 14, 18, 34, 62, 92][q]; const some = max(0, q - 4) * 0.24;
      if (y > pe + 8 || y < topo - 14) return null;
      const f = (y - topo) / (pe - topo); // 0 na copa, 1 no chão
      const furo = some && grao(dx / 3, y / 5, q) < some;
      for (let i = 0; i < 9; i++) { // copa: gomos de vapor que se abrem
        const a = (i / 9) * TAU + q * 0.2; const R = 9 + q * 2.1; const b = hypot(dx - cos(a) * R * 1.35, y - topo - 6 - sin(a) * R * 0.62) - (9.5 - abs(q - 3) * 0.8);
        if (b < 0) return furo ? null : b > -1.7 ? P.I : dx + (y - topo) * 0.8 < 3 ? '#ffffff' : P.i;
      }
      if (f < 0 || furo) return null;
      const larg = 9 + (1 - f) ** 2 * 7 + max(0, f - 0.8) * 26 + sin(y * 0.16 - q * 2.2) * 2.2 - some * 9;
      const d = abs(dx + sin(y * 0.07 + q) * 1.6);
      if (d > larg) return null;
      if (f > 0.86) return d > larg - 2 ? P.f : d > larg - 5 ? P.F : P.G; // água que sai quente
      if (d > larg - 2) return P.J;
      const veio = sin(dx * 0.75 + sin(y * 0.1 + q * 2) * 1.4 + q);
      return veio > 0.55 ? '#ffffff' : veio > -0.25 ? P.i : P.I;
    });
    folha(cena, 'queda_quente', 6, 76, 44, (q, dx, dy) => {
      const y = dy - 8; const r = hypot(dx, y * 1.9); const R = 9 + q * 3.6;
      if (abs(r - R) < 3 - q * 0.4) return abs(r - R) < 1.3 ? '#ffffff' : P.I;
      const a = atan2(y, dx); // coroa de pingos
      const k = mod((dx / max(6, R)) * 3.5 + 0.5, 1) - 0.5;
      if (abs(dx) < R && q < 5) { const alto = (15 - abs(q - 1.5) * 4) * sqrt(max(0, 1 - (dx / R) ** 2)) * (1 - abs(k) * 1.7); if (y < 0 && -y < alto) return -y > alto - 2 ? '#ffffff' : P.i; }
      return q < 2 && r < R && a < 9 && xadrez(dx, dy) ? P.F : null;
    });
  },

  // Enguias de Raio: cabeça comprida, com mandíbula; o corpo é uma fita contínua, desenhada pelo poder.
  enguias(cena) {
    pintar(cena, 'enguia_grande', 2, 44, 28, (t, q) => {
      const abre = q ? 6 : 1.6;
      t.parte(poligono([[4, 9], [12, 1], [21, 8]], () => 'x'), ''); t.parte(poligono([[7, 19], [13, 26], [19, 19]], () => 'C'), '');
      t.parte(poligono([[14, 17], [38, 15 + abre], [36, 17.5 + abre], [16, 21]], () => 'h'), '');
      t.parte(elipse(14, 14, 11, 7.6), 'IbH');
      t.parte(poligono([[14, 7], [30, 9 - abre * 0.4], [41, 14 - abre * 0.5], [16, 16]], (x, y) => (y < 10 ? 'I' : 'b')), '');
      if (q) { for (let i = 0; i < 4; i++) { t.ponto(26 + i * 3, 14.6 - i * 0.2, 'w'); t.ponto(26 + i * 3, 15.6, 'w'); t.ponto(25 + i * 3, 18 + i, 'w'); } }
      t.parte(elipse(20, 10, 2.4, 2.2), 'xxx'); t.ponto(20.6, 10, 'K'); t.ponto(20.6, 9, 'K');
    });
    pintar(cena, 'mordida_agua', 5, 60, 60, (t, q) => {
      const R = 9 + q * 3.6;
      t.parte((x, y) => { const r = hypot(x - 30, y - 30); const a = atan2(y - 30, x - 30); const b = R + sin(a * 8 + q) * 2.4; return abs(r - b) < 2.6 - q * 0.4 ? (abs(r - b) < 1 ? 'w' : 'b') : null; }, '');
      if (q < 4) for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.5 + q * 0.3; relampago(t, [30 + cos(a) * q * 4, 30 + sin(a) * q * 4], [30 + cos(a) * (R + 9), 30 + sin(a) * (R + 9)], 3, 3, [2, 1.5, 0.9, 0.3][q], i + q * 4, 'wQx'); }
    });
  },

  // Monção: nuvem de tempestade em espiral, chão que gira e pingos que abrem coroa.
  moncao(cena) {
    const gomos = [[-62, 8, 17], [-42, -4, 21], [-17, -13, 24], [12, -12, 25], [38, -4, 22], [60, 8, 17], [-28, 11, 18], [2, 12, 20], [30, 12, 18]];
    folha(cena, 'nuvem_moncao', 4, 176, 80, (q, dx, dy) => {
      let borda = -99; let dono = 0;
      for (const [i, [x, y, r]] of gomos.entries()) { const b = r + sin(q * 1.57 + i * 1.9) * 1.3 - hypot(dx - x, (dy - y) * 1.1); if (b > borda) { borda = b; dono = i; } }
      if (borda < 0) return null;
      if (borda < 1.6) return dy < -4 ? '#d8ecff' : '#222c50';
      const [gx, gy, gr] = gomos[dono]; const luz = -(dy - gy) - (dx - gx) * 0.35;
      const giro = mod(atan2(dy - gy, dx - gx) / TAU + hypot(dx - gx, dy - gy) / 20 - q / 4, 1); // redemoinho em cada gomo
      if (giro < 0.1 && borda > 4) return '#86a4d8';
      return luz > gr * 0.5 ? '#a8c0e8' : luz > 0 ? '#6884bc' : luz > -gr * 0.5 ? '#48609a' : '#324478';
    });
    folha(cena, 'moncao_chao', 4, 124, 124, (q, dx, dy) => { // raio 58
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      if (r > 59) return null;
      const b = mod((a / TAU) * 4 + r / 30 - q / 4, 1);
      if (r > 56.4) return b < 0.7 ? '#dff2ff' : null;
      if (b < 0.09 + r * 0.0012) return b < 0.045 ? P.I : P.H;
      return b < 0.4 && xadrez(dx, dy) ? P.h : (floor(dx) + floor(dy) * 3) % 5 === 0 ? P.h : null;
    });
    folha(cena, 'coroa_agua', 5, 46, 34, (q, dx, dy) => {
      const y = dy - 8; const R = 7 + q * 3; const r = hypot(dx, y * 2.1);
      if (abs(r - R) < 2 - q * 0.25) return '#ffffff';
      const k = abs(mod((dx / R) * 2.5 + 0.5, 1) - 0.5) * 2; const alto = [9, 17, 15, 9, 0][q] * (1 - k * 0.8) * sqrt(max(0, 1 - (dx / (R + 1)) ** 2));
      return y < 0 && -y < alto ? (-y > alto - 3 ? '#ffffff' : P.I) : null;
    });
  },

  // Abismo: um olho abre no fundo da poça, e braços grossos se fecham sobre a presa.
  abismo(cena) {
    folha(cena, 'olho_abissal', 6, 60, 36, (q, dx, dy) => {
      const abre = [0.06, 0.35, 0.7, 1, 1, 0.9][q]; const meia = 14.5 * abre * (1 - (dx / 27) ** 2);
      if (abs(dx) > 27 || abs(dy) > meia + 1.6) return null;
      if (abs(dy) > meia) return '#9a8cff';
      const x = dx - [0, 0, 0, 0, 5, -5][q]; const r = hypot(x, dy);
      if (abs(x) < 2.4 - abs(dy) * 0.16 && r < 10) return '#0a0618';
      return r < 5 ? P.x : r < 10 ? (mod(atan2(dy, x) * 3, 1) < 0.4 ? P.a : '#3c4cc0') : r < 11.4 ? '#0a0618' : dy < -meia * 0.4 ? '#6a5cc8' : '#c8c4f4';
    });
    pintar(cena, 'tentaculo_abissal', 7, 64, 92, (t, q) => {
      const alto = [20, 52, 72, 76, 66, 40, 16][q]; const curva = [0.1, 0.35, 0.8, 1.7, 2.9, 2.6, 1.2][q];
      let [x, y, a] = [24, 86, -PI / 2 - 0.2]; const n = 22; const ventosas = [];
      for (let i = 0; i < n; i++) {
        const r = 8.6 * (1 - i / n) ** 0.8 + 1.3; const p = alto / n; const [nx, ny] = [x + cos(a) * p * 1.12, y + sin(a) * p * 1.12];
        t.parte(capsula([x, y], [nx, ny], r, r - 0.3), 'PUZ');
        if (i % 3 === 1 && r > 2.6) ventosas.push(elipse(nx + cos(a + PI / 2) * r * 0.5, ny + sin(a + PI / 2) * r * 0.5, r * 0.36, r * 0.36));
        a += (curva * (i / n)) / 6.5; [x, y] = [nx, ny];
      }
      for (const v of ventosas) t.parte(v, 'Aaa');
      t.parte((px, py) => { const r = hypot(px - 24, (py - 82) * 3); return abs(r - 13) < 2 ? 'I' : null; }, '');
    });
  },
};

const FEITAS = { ...PINTURAS, ...PINTURAS_DO_TEMPO };
export const REFEITAS = Object.keys(FEITAS);
const prontas = new WeakMap(); // texturas do jogo → fusões já pintadas

/** Pinta os desenhos de uma fusão, uma vez só. Sem texturas (nos testes), não faz nada. */
export function prepararFusao(cena, id) {
  if (!FEITAS[id] || !cena.textures?.createCanvas) return;
  if (!prontas.has(cena.textures)) prontas.set(cena.textures, new Set());
  const feitas = prontas.get(cena.textures);
  if (feitas.has(id)) return;
  feitas.add(id);
  FEITAS[id](cena);
}

/** Todas de uma vez: só para os testes e as folhas de prova. */
export function gerarEfeitosDasRefeitas(cena) { for (const id of REFEITAS) FEITAS[id](cena); }
