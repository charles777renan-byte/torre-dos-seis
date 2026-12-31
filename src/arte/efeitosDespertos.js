// Desenhos das formas despertas: cada uma com silhueta e cor que a fusão comum não tem. Nascem quando a forma acorda.
import { PALETA as P } from './paleta.js';
import { adiar, folha } from './efeitosDePoder.js';
import { capsula, elipse, poligono } from './boneco.js';
import { pintar } from './efeitosDeRai.js';
import { PINTURAS_2 } from './efeitosDespertos2.js';
import { PINTURAS_3 } from './efeitosDespertos3.js';
import { PINTURAS_4 } from './efeitosDespertos4.js';
import { AZUL, OURO, VAZIO, TAU, mod, grao, xadrez } from './tintaDesperta.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;

const PINTURAS = {
  // Coração do Incêndio: funil de fogo azul, com a boca laranja só na borda.
  tornado(cena) {
    folha(cena, 'tornado_azul', 6, 148, 150, (q, dx, dy) => { // a base fica em 0.9 da altura
      const h = 60 - dy;
      if (h < 0 || h > 128) return null;
      const t = h / 128;
      const eixo = sin(t * 5 + (q * TAU) / 6) * 5 * t;
      const meia = 10 + 54 * t ** 1.25 + sin(h * 0.42 + q * 2.1) * 2;
      const u = (dx - eixo) / meia;
      if (abs(u) > 1) return null;
      if (t > 0.86 && sin(dx * 0.35 + q * 1.4) * 0.07 + 0.93 < t) return null; // a boca em labaredas
      const faixa = mod(h / 21 + u * 0.55 + u * u * 0.35 - q / 6, 1);
      if (faixa > 0.8 && abs(u) < 0.94) return null; // frestas: a horda aparece por dentro
      if (abs(u) > 0.9 || t > 0.9) return grao(dx / 3, dy / 3, q) > 0.5 ? P.F : P.f;
      const luz = 1 - abs(u + 0.2);
      return AZUL[max(0, min(4, floor(faixa * 3.2 + luz * 2.6 - 0.4)))];
    });
    folha(cena, 'azul_chao', 4, 132, 132, (q, dx, dy) => { // raio 60
      const r = hypot(dx, dy);
      const b = mod((atan2(dy, dx) / TAU) * 5 + r / 32 - q / 4, 1);
      if (r > 60 + (b < 0.3 ? 4 : 0)) return null;
      if (r > 56) return b < 0.45 ? P.f : AZUL[2];
      return b < 0.09 ? AZUL[3] : b < 0.2 ? AZUL[2] : b < 0.32 && xadrez(dx, dy) ? AZUL[1] : null;
    });
    folha(cena, 'azul_onda', 6, 168, 168, (q, dx, dy) => { // raio 74
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      const R = 26 + q * 9.6;
      const lingua = abs(sin(a * 9 + q * 0.7)) ** 2 * (13 - q);
      const d = r - R;
      if (d > lingua || d < -(15 - q * 2.2)) return null;
      if (d > lingua - 2.6) return P.f;
      if (d > lingua - 5) return P.F;
      return d > 0 ? AZUL[4] : d > -5 ? AZUL[3] : d > -9 ? AZUL[2] : AZUL[1];
    });
  },

  // Solstício: uma roda com metade de cristal e metade de chama. A metade fria aponta para a direita.
  choque(cena) {
    folha(cena, 'solsticio', 6, 136, 136, (q, dx, dy) => { // raio 60
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      const abre = min(1, 0.45 + q * 0.2); const R = 60 * abre; const dentro = [6, 14, 26, 38, 47, 54][q];
      if (r < dentro - 3) return null;
      if (abs(a) < PI / 2 - 0.06) {
        const k = mod((a / PI) * 9, 1) - 0.5; const longa = mod(floor((a / PI) * 9), 2); // cristais compridos
        const ponta = R + (longa ? 6 : -3); const larg = ((ponta - r) / 26) * 0.5;
        if (r > ponta || (r > R - 16 && abs(k) > larg)) return null;
        if (q > 3 && grao(dx / 3, dy / 3, q) < (q - 3) * 0.28) return null;
        return abs(k) < 0.07 || r > ponta - 5 ? '#ffffff' : k < 0 ? P.I : r < dentro + 5 ? P.i : P.J;
      }
      if (abs(a) < PI / 2 + 0.06) return r < R && q < 5 ? '#ffffff' : null; // o risco onde as duas se encontram
      const lingua = R + sin(a * 11 + q * 1.7) * 5 + sin(a * 5 - q) * 3; const d = lingua - r;
      if (d < 0 || (q > 3 && grao(dx / 3, dy / 3, q + 9) < (q - 3) * 0.28)) return null;
      return d < 3 ? P.g : d < 8 ? P.f : d < 14 ? P.F : r < dentro + 4 ? P.g : P.G;
    });
    const gomos = [[-18, 4, 13], [-6, -8, 15], [9, -5, 14], [19, 6, 12], [2, 9, 14], [-12, 13, 10], [13, 14, 10]];
    folha(cena, 'nuvem_vapor', 4, 76, 64, (q, dx, dy) => { // raio 34
      let borda = -99; let dono = 0;
      for (const [i, [x, y, r]] of gomos.entries()) { const b = r + sin(q * 1.57 + i * 2.1) * 1.6 - hypot(dx - x, (dy - y) * 1.1); if (b > borda) { borda = b; dono = i; } }
      if (borda < 0) return null;
      const quente = gomos[dono][1] > 7; // por baixo ela ainda brilha de calor
      if (borda < 1.5) return quente ? P.F : '#ffffff';
      if (borda > 5 && xadrez(dx, dy)) return null; // o miolo deixa ver quem está dentro
      return quente ? '#ffd9a8' : dy < -4 ? '#f4fbff' : '#c4dcec';
    });
  },

  // Leviatã: cabeça de dragão do mar, com chifres e crista. O corpo é desenhado pelo poder.
  enguias(cena) {
    pintar(cena, 'leviata', 2, 72, 56, (t, q) => {
      const abre = q ? 8 : 3;
      t.parte(poligono([[4, 18], [22, 2], [34, 16]], (x) => (mod(x, 6) < 2 ? 'C' : 'x')), ''); // crista
      t.parte(poligono([[6, 40], [20, 54], [32, 40]], (x) => (mod(x, 6) < 2 ? 'C' : 'x')), '');
      t.parte(poligono([[30, 14], [12, 2], [38, 10]], () => 'w'), ''); t.parte(poligono([[28, 40], [10, 52], [36, 44]], () => 'T'), ''); // chifres
      t.parte(poligono([[22, 32], [62, 28 + abre], [58, 33 + abre], [24, 42]], () => 'h'), '');
      t.parte(elipse(24, 27, 18, 13), 'IbH');
      t.parte(poligono([[24, 14], [48, 16 - abre * 0.3], [67, 25 - abre * 0.5], [62, 29 - abre * 0.4], [26, 32]], (x, y) => (y < 20 ? 'I' : y < 25 ? 'b' : 'H')), '');
      for (let i = 0; i < 5; i++) { const x = 40 + i * 5; t.parte(poligono([[x, 28 - abre * 0.3], [x + 4, 28 - abre * 0.35], [x + 2, 33 - abre * 0.2]], () => 'w'), ''); if (q) t.parte(poligono([[x - 1, 31 + abre * 0.7], [x + 3, 31 + abre * 0.75], [x + 1, 27 + abre * 0.6]], () => 'w'), ''); }
      t.parte(elipse(36, 20, 4, 3.4), 'xxx'); t.parte(elipse(37, 20, 1.4, 2.6), 'KKK');
      t.ponto(60, 23 - abre * 0.4, 'K'); t.ponto(61, 23 - abre * 0.4, 'K');
      for (const [x, y] of [[14, 24], [19, 31], [26, 26]]) t.parte(elipse(x, y, 2, 2), 'QQQ');
    });
  },

  // Juízo Final: coluna larga com beira de asas, selo de runas no chão e cruz de quatro braços no fim.
  sentenca(cena) {
    folha(cena, 'juizo', 4, 104, 236, (q, dx, dy) => { // meia-largura 40 no pé
      const h = 111 - dy; const topo = h / 229;
      if (h < 0) return hypot(dx / 40, (h + 0.1) / 7) < 1 ? OURO[3] : null;
      const meia = 40 - topo * 12 + sin(h * 0.16 + q * 1.57) * 1.6; const d = abs(dx) / meia;
      if (d > 1) { const p = mod(h + q * 6, 24); return d < 1.22 && p < 9 && (d - 1) * 60 < 9 - p ? OURO[2] : null; } // penas de luz na beira
      if (d > 0.93) return OURO[1];
      if (d > 0.8) return OURO[2];
      const risco = mod(dx * 0.11 + 0.5, 1) < 0.16 && mod(h / 40 + grao(floor(dx * 0.11 + 0.5), 0) * 5 + q / 4, 1) < 0.55;
      if (d > 0.42) return risco ? '#ffffff' : xadrez(dx, dy) ? OURO[3] : null; // vazado: dá para ver a horda
      return d < 0.16 ? '#ffffff' : risco ? OURO[2] : OURO[3];
    });
    folha(cena, 'selo_juizo', 4, 108, 108, (q, dx, dy) => { // raio 44
      const r = hypot(dx, dy); const a = atan2(dy, dx) + (q * TAU) / 48;
      if (abs(r - 50) < 1.3 || abs(r - 37) < 1) return OURO[2];
      const k = mod((a / TAU) * 12, 1);
      if (r > 39 && r < 48) return k > 0.3 && k < 0.7 && (abs(r - 43.5) < 1.1 || abs(k - 0.5) < 0.05) ? '#ffffff' : null;
      const raio = abs(mod((a / TAU) * 8 + 0.5, 1) - 0.5) * r * 0.785;
      return r < 37 && raio < (37 - r) * 0.16 ? OURO[raio < 1 ? 4 : 2] : null;
    });
    folha(cena, 'juizo_fim', 7, 176, 176, (q, dx, dy) => { // raio 84
      const r = hypot(dx, dy); const longe = [30, 62, 84, 84, 80, 74, 66][q]; const larg = [9, 14, 13, 9, 6, 3.4, 1.4][q];
      const braco = min(abs(dx) / larg + abs(dy) / longe, abs(dy) / larg + abs(dx) / longe);
      if (braco < 1) return braco < 0.5 ? '#ffffff' : braco < 0.8 ? OURO[3] : OURO[2];
      const R = 14 + q * 11; const d = abs(r - R);
      if (d < 3.4 - q * 0.4) return d < 1.2 ? OURO[3] : OURO[2];
      const u = abs(dx) - abs(dy); // quatro riscos nas diagonais
      return q > 0 && q < 5 && abs(u) < 2.4 - q * 0.3 && r < R - 6 ? OURO[2] : null;
    });
  },

  // Horizonte Final: disco inclinado de luz em volta de um círculo preto.
  vazio(cena) {
    folha(cena, 'horizonte', 8, 184, 132, (q, dx, dy) => { // raio 88
      const r = hypot(dx, dy);
      const miolo = 27;
      const gira = (rx, ry) => mod((atan2(ry, rx) / TAU) * 6 - hypot(rx, ry) / 26 + q / 8, 1);
      const y = (dy - dx * 0.22) * 3.1; const rd = hypot(dx, y); // o disco, visto quase de lado
      const frente = dy - dx * 0.22 > 0;
      const disco = rd > 38 && rd < 88;
      const tom = () => { const g = gira(dx, y); const u = (rd - 38) / 50; return u < 0.16 ? '#ffffff' : g < 0.16 ? OURO[3] : u < 0.42 ? OURO[2] : u < 0.7 ? (g < 0.6 ? VAZIO[3] : P.f) : g < 0.5 ? VAZIO[2] : null; };
      if (disco && frente) { const c = tom(); if (c) return c; }
      if (r < miolo) return VAZIO[0];
      if (r < miolo + 2.2) return '#ffffff';
      if (r < miolo + 6) return OURO[2];
      if (r < miolo + 11 && dy < 0) return gira(dx, dy) < 0.6 ? VAZIO[3] : P.f; // a luz de trás dobra por cima
      if (disco) return tom();
      const g = gira(dx, dy * 1.4);
      return r > 44 && hypot(dx, dy * 1.4) < 88 && g < 0.1 ? VAZIO[2] : null;
    });
    folha(cena, 'horizonte_fim', 7, 172, 172, (q, dx, dy) => { // raio 78
      const r = hypot(dx, dy); const a = atan2(dy, dx);
      if (q < 2) { const R = 34 - q * 14; return r < R - 5 ? VAZIO[0] : r < R ? '#ffffff' : abs(sin(a * 7)) < 0.12 && r < R + 34 ? VAZIO[3] : null; } // encolhe
      const R = [0, 0, 34, 56, 70, 77, 81][q]; const g = [0, 0, 20, 17, 12, 7, 3][q];
      const d = R - r;
      if (d >= 0 && d < g) return d < 2.4 ? '#ffffff' : d < g * 0.4 ? OURO[2] : d < g * 0.7 ? VAZIO[3] : VAZIO[2];
      if (q < 5 && r < 12 - q * 2) return VAZIO[0];
      const k = abs(mod((a / TAU) * 14 + 0.5, 1) - 0.5) * r * 0.45;
      return d >= g && r > R * 0.45 && k < 1.1 ? VAZIO[3] : null;
    });
  },

  // Rei dos Túmulos: o golem coroado, de manto verde-alma e ombros de lápide.
  tumular(cena) {
    const ALMA = 'LlB';
    pintar(cena, 'rei_tumular', 6, 84, 84, (t, q) => {
      const passo = q < 4 ? sin((q / 4) * TAU) : 0;
      const sobe = q < 4 ? abs(passo) * 1.6 : q === 4 ? 3 : -3;
      const cx = 42; const base = 74; const topo = 28 - sobe;
      const pedra = (x, y, rx, ry, f = 'αβγ') => t.parte(elipse(x, y, rx, ry), f);
      t.parte(poligono([[cx - 14, topo + 10], [cx + 14, topo + 10], [cx + 23 - passo * 2, base + 1], [cx - 23 - passo * 2, base + 1]], (x, y) => (y > base - 3 ? 'B' : mod(x + passo * 2, 9) < 3 ? '3' : 'ν')), ''); // manto
      pedra(cx - 8, base - max(0, passo) * 3, 6, 5, 'βγδ'); pedra(cx + 8, base - max(0, -passo) * 3, 6, 5);
      const maos = q === 4 ? [16, 18] : q === 5 ? [70, 70] : [56 + passo * 2, 56 - passo * 2];
      for (const [i, s] of [[1, 1], [0, -1]]) {
        const o = [cx + s * 15, topo + 14]; const m = [cx + s * (q > 3 ? 23 : 27), maos[i]];
        t.parte(capsula(o, m, 2.4), 'LBD');
        pedra((o[0] + m[0]) / 2 + s * 1.5, (o[1] + m[1]) / 2, 5, 5.4, s > 0 ? 'βγδ' : 'αβγ'); pedra(m[0], m[1], 7.4, 7, s > 0 ? 'βγδ' : 'αβγ');
        t.parte((x, y) => { const ax = abs(x - cx - s * 16); const d = y - topo - 6; return ax < 6.4 && d < 9 && d > -5 + max(0, ax - 2) * 0.9 ? (ax > 4.6 ? 'α' : 'γ') : null; }, ''); // ombro de lápide
      }
      t.parte((x, y) => { const d = abs(x - cx); if (d > 13 || y < topo || y > base - 5) return null; return d > 11 ? (x < cx ? 'α' : 'γ') : grao(x / 2, (y + sobe) / 2, 4) > 0.86 ? 'γ' : x < cx + 4 ? 'β' : 'γ'; }, '');
      for (const s of [-1, 1]) { t.parte(elipse(cx + s * 5.4, topo + 9, 3.4, 3.4), 'KKK'); t.parte(elipse(cx + s * 5.4, topo + 9, 2, 2.2), ALMA); }
      for (let i = -6; i <= 6; i++) { t.ponto(cx + i, topo + 17 + (abs(i) % 2), 'K'); if (abs(i) % 2) t.ponto(cx + i, topo + 16, 'B'); }
      t.parte(elipse(cx, topo + 27, 4.4, 5), 'wLl'); // a alma no peito
      // Coroa de cinco pontas
      t.parte(poligono([[cx - 14, topo + 3], [cx - 16, topo - 10], [cx - 9, topo - 4], [cx - 6, topo - 14], [cx, topo - 5], [cx + 6, topo - 14], [cx + 9, topo - 4], [cx + 16, topo - 10], [cx + 14, topo + 3]], (x, y) => (y > topo ? 'z' : x < cx ? 'Y' : 'y')), '');
      for (const x of [-15, -6, 6, 15]) t.parte(elipse(cx + x, topo - (abs(x) > 9 ? 10 : 14), 1.8, 1.8), ALMA);
    });
    pintar(cena, 'lapide_real', 6, 48, 56, (t, q) => { // pé no meio da base; raio 20
      const alto = [14, 34, 38, 38, 30, 12][q]; const pe = 50; const topo = pe - alto;
      t.parte(elipse(24, pe, [10, 19, 20, 19, 16, 12][q], 4), q < 4 ? 'BDν' : 'νν3');
      if (alto > 4) t.parte((x, y) => { const d = abs(x - 24); if (y > pe || y < topo || d > 11 || (y < topo + 10 && hypot(x - 24, y - topo - 10) > 10.6)) return null; if (q > 3 && grao(x / 3, y / 3, q) < (q - 3) * 0.3) return null; return d > 9 ? (x < 24 ? 'α' : 'γ') : grao(x / 2, y / 2, 7) > 0.88 ? 'δ' : x < 27 ? 'β' : 'γ'; }, '');
      if (q > 0 && q < 5) { for (let i = 0; i < 12; i++) t.ponto(24, topo + 7 + i, 'L'); for (let i = -4; i <= 4; i++) t.ponto(24 + i, topo + 11, 'L'); }
      if (q > 0 && q < 4) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) t.parte(elipse(24 + s * (12 + q * 2 + i * 1.4), pe - 5 - q * 5 - i * 5, 2 - i * 0.4, 3 - i * 0.6), 'LlB'); // almas que sobem
    });
  },

  // Hora Partida: mostrador de gelo com doze marcas, ponteiros parados e rachaduras que crescem.
  instante(cena) {
    const racha = (dx, dy, q) => { const r = hypot(dx, dy); const a = atan2(dy, dx); for (let i = 0; i < 3 + q * 2; i++) { const b = i * 2.399 + sin(r * 0.16 + i * 3) * 0.16; let d = abs(mod(a - b + PI, TAU) - PI) * r; d += r < 6 ? 3 : 0; if (d < 1.3 && r < 22 + q * 19) return true; } return false; };
    const reta = (dx, dy, ang, l, g) => { const u = dx * cos(ang) + dy * sin(ang); const v = abs(-dx * sin(ang) + dy * cos(ang)); return u > -8 && u < l && v < g * (1 - max(0, u) / l) + 0.8; };
    folha(cena, 'hora_partida', 4, 168, 168, (q, dx, dy) => { // raio 80
      const r = hypot(dx, dy);
      if (r > 80) return null;
      const k = mod((atan2(dy, dx) / TAU) * 12 + 0.5, 1) - 0.5; const n = mod(floor((atan2(dy, dx) / TAU) * 12 + 0.5), 3);
      if (racha(dx, dy, q)) return '#ffffff';
      if (reta(dx, dy, -PI / 2 + q * 0.09, 58, 3.4) || reta(dx, dy, -PI / 2 - 0.55 + q * 0.03, 38, 4.4)) return OURO[2];
      if (r < 5) return OURO[3];
      if (r > 58 && r < 74 && abs(k) * r * 0.52 < (n ? 1.4 : 3)) return n ? P.i : '#ffffff';
      if (abs(r - 55) < 0.8) return P.I;
      return xadrez(dx, dy) ? (r < 55 ? '#1c3a78' : '#3a78c8') : null;
    });
    folha(cena, 'hora_aro', 1, 176, 176, (_, dx, dy) => {
      const r = hypot(dx, dy); const k = abs(mod((atan2(dy, dx) / TAU) * 12 + 0.5, 1) - 0.5) * r * 0.52;
      if (abs(r - 79) < 1.6) return '#ffffff';
      if (abs(r - 82) < 1.6) return P.I;
      return r > 80 && r < 87 && k < 87 - r ? '#ffffff' : null; // doze pontas de gelo
    });
    folha(cena, 'hora_cacos', 7, 208, 208, (q, dx, dy) => { // raio 80; doze fatias do mostrador que se afastam
      const a = atan2(dy, dx); const i = floor((a / TAU) * 12); const meio = ((i + 0.5) / 12) * TAU; const vai = q * q * 0.75 + q * 1.5;
      const x = dx - cos(meio) * vai; const y = dy - sin(meio) * vai; const r = hypot(x, y); const b = atan2(y, x);
      const d = abs(mod(b - meio + PI, TAU) - PI) * r; const meia = r * 0.262 - 1 - q * 0.9;
      const dentro = 8 + q * 9; const fora = 80 - q * 2.5;
      if (d > meia || r < dentro || r > fora) return null;
      if (q > 4 && grao(x / 3, y / 3, i) < (q - 4) * 0.3) return null;
      if (d > meia - 1.6 || r > fora - 2 || r < dentro + 2) return '#ffffff';
      if (d >= 2 && xadrez(dx, dy)) return null; // vidro: a horda aparece por trás
      return mod(i, 2) ? (d < 2 ? OURO[2] : P.I) : r > 58 ? P.i : '#4a90dc';
    });
  },

  // Cem Velas: lança dourada de cabo comprido, que fincada vira vela acesa.
  martirio(cena) {
    folha(cena, 'lanca_santa', 1, 66, 17, (_, dx, dy) => {
      const u = dx + 32; const d = abs(dy);
      if (u < 0) return null;
      if (u < 40) return d < 1.2 ? OURO[3] : d < 2.3 ? OURO[1] : (u > 34 && d < 7 - (40 - u) * 0.8) ? OURO[2] : null; // cabo e guarda
      const larg = 6.4 * (1 - (u - 40) / 24);
      return d > larg ? null : d < larg * 0.45 ? '#ffffff' : OURO[2];
    });
    folha(cena, 'vela_santa', 4, 44, 60, (q, dx, dy) => { // o pé em 0.88
      const h = 22 - dy;
      const anel = hypot(dx, (dy - 22) * 2.3);
      if (h > 0 && h < 26 && abs(dx) < 2.4) return dx < -0.6 ? OURO[4] : dx < 1 ? OURO[3] : OURO[1];
      if (h > 22 && h < 27 && abs(dx) < 6 - abs(h - 24)) return OURO[2]; // o prato
      const f = h - 27; const x = dx - sin(f * 0.4 + q * 1.57) * f * 0.1; const larg = f < 0 ? -1 : f < 6 ? 2.4 + f * 0.45 : 5.1 * (1 - (f - 6) / (13 + (q % 2) * 3));
      if (abs(x) < larg) return abs(x) < larg * 0.5 ? '#ffffff' : abs(x) < larg * 0.8 ? P.F : P.f;
      if (abs(anel - 19) < 1.3) return OURO[2];
      return anel < 18 && mod((atan2((dy - 22) * 2.3, dx) / TAU) * 8 + q / 4, 1) < 0.22 ? OURO[3] : null;
    });
    folha(cena, 'aureola_velas', 2, 112, 112, (q, dx, dy) => {
      const r = hypot(dx, dy); const n = (atan2(dy, dx) / TAU) * 12; const k = mod(n + 0.5, 1) - 0.5; const x = k * r * 0.52;
      if (abs(r - 27) < 1.3) return '#ffffff'; if (abs(r - 30) < 1.2) return OURO[2]; if (abs(r - 23.5) < 0.8) return OURO[1];
      if (r > 32 && r < 42) return abs(x) < 1.3 ? OURO[3] : null; // doze velinhas em volta
      const f = r - 42; const larg = f < 0 || f > 11 ? -1 : f < 4 ? 1 + f * 0.6 : 3.4 * (1 - (f - 4) / (6 + ((floor(n + 0.5) + q) % 2) * 1.6));
      return abs(x) < larg ? (abs(x) < larg * 0.5 ? '#ffffff' : P.F) : null;
    });
  },

  // Jardim do Rei: espinhos negros de ponta dourada, rosas de ouro e o trono.
  trono(cena) {
    folha(cena, 'espinho_real', 3, 26, 44, (q, dx, dy) => {
      const alto = [14, 27, 37][q]; const h = 18 - dy;
      if (h < 0 || h > alto) return h < 0 && h > -2.5 && abs(dx) < 7 ? '#3a2c24' : null;
      const u = dx - (h / alto) ** 2 * 6 + sin(h * 0.3) * 0.8; const meia = 5 * (1 - h / alto) + 0.6;
      if (abs(u) > meia + 0.8) { const k = mod(h, 9); return h > 4 && h < alto - 7 && k < 3 && abs(u) < meia + 4.4 - k ? OURO[2] : null; }
      if (h > alto * 0.72) return u < 0 ? OURO[3] : OURO[2];
      return abs(u) > meia - 0.1 ? '#120a10' : u < -meia * 0.3 ? '#8a3a40' : u < meia * 0.3 ? '#54202a' : '#30121c';
    });
    folha(cena, 'rosa_real', 2, 34, 40, (q, dx, dy) => { // fechada e aberta
      const h = 14 - dy; const r = hypot(dx, dy + 7) ; const R = q ? 12 : 6.5;
      if (r < R) {
        const g = mod(atan2(dy + 7, dx) / TAU + r / 9, 1); const petala = R - 1.4 + sin(atan2(dy + 7, dx) * 5) * 1.4;
        if (r > petala) return OURO[0];
        return g < 0.16 ? OURO[0] : g < 0.45 ? OURO[1] : g < 0.8 ? OURO[2] : OURO[3];
      }
      if (h > 0 && h < 14 && abs(dx) < 1.6) return '#2c5a34';
      return h > 2 && h < 9 && abs(h - 5 - abs(dx) * 0.4) < 2 && abs(dx) < 9 ? '#3f7a44' : null;
    });
    pintar(cena, 'trono_real', 1, 72, 84, (t) => {
      t.parte(poligono([[14, 74], [18, 20], [54, 20], [58, 74]], (x, y) => (x < 22 || x > 50 ? (x < 36 ? 'y' : 'z') : y < 27 ? 'z' : mod(x + y, 12) < 2 || mod(x - y, 12) < 2 ? 'k' : 'R')), ''); // encosto
      for (const [x, y] of [[18, 20], [27, 12], [36, 6], [45, 12], [54, 20]]) { t.parte(poligono([[x - 4, 24], [x, y - 5], [x + 4, 24]], (a) => (a < x ? 'Y' : 'y')), ''); t.parte(elipse(x, y - 4, 2, 2), 'qrR'); }
      for (const s of [-1, 1]) { t.parte(capsula([36 + s * 24, 52], [36 + s * 24, 74], 4), s < 0 ? 'Yyz' : 'yzz'); t.parte(elipse(36 + s * 24, 50, 5.6, 4.6), 'Yyz'); }
      t.parte(poligono([[8, 80], [12, 73], [60, 73], [64, 80]], () => 'z'), '');
    });
  },

  // Dois Rios: o de fora é areia de ampulheta, e a cheia joga água e areia para o alto.
  rio(cena) {
    folha(cena, 'rio_dourado', 6, 308, 308, (q, dx, dy) => { // raio 130, leito de 34
      const r = hypot(dx, dy); const u = (r - 130) / 17; const a = atan2(dy, dx) / TAU;
      const margem = 1 + sin(a * TAU * 17 + (q * TAU) / 6) * 0.07;
      if (abs(u) > margem) return null;
      if (abs(u) > margem - 0.14) return OURO[3];
      const hora = abs(mod(a * 24 + 0.5, 1) - 0.5) * r * 0.262; // as horas correm com ele
      if (hora < (mod(floor(a * 24 + 0.5), 2) ? 0.9 : 1.9) && abs(u) < 0.55) return '#ffffff';
      const corre = mod(a * 32 + q / 6 + u * u * 0.9, 1);
      if (corre < 0.12) return OURO[3];
      if (corre < 0.3) return OURO[2];
      return grao(dx / 2, dy / 2, q) > 0.8 ? OURO[2] : xadrez(dx, dy) ? OURO[1] : corre < 0.65 ? OURO[1] : null;
    });
    folha(cena, 'rio_cheia', 7, 240, 240, (q, dx, dy) => { // raio 78 no começo
      const r = hypot(dx, dy); const a = atan2(dy, dx); const R = 60 + q * 7.4; const alto = [10, 18, 22, 19, 14, 9, 5][q];
      const crista = R + abs(sin(a * 8 + q * 0.5)) * alto * 0.7; const d = crista - r;
      if (d < 0) { const k = mod((a / TAU) * 26 + q * 0.3, 1) - 0.5; return hypot(k * r * 0.24, d + 5) < 2.2 - q * 0.2 ? (floor((a / TAU) * 26) % 2 ? OURO[3] : '#ffffff') : null; }
      if (d > alto) return null;
      if (d < 2.4) return '#ffffff';
      return d < alto * 0.45 ? P.I : mod((a / TAU) * 16 + d / 14, 1) < 0.5 ? OURO[2] : P.J;
    });
  },
  ...PINTURAS_2,
  ...PINTURAS_3,
  ...PINTURAS_4,
};
export const DESENHADAS = Object.keys(PINTURAS);

const prontas = new WeakMap(); // texturas do jogo → forma → as folhas que faltam

function folhasDe(cena, id) {
  if (!PINTURAS[id] || !cena.textures?.createCanvas) return null;
  if (!prontas.has(cena.textures)) prontas.set(cena.textures, new Map());
  const formas = prontas.get(cena.textures);
  if (!formas.has(id)) formas.set(id, adiar(() => PINTURAS[id](cena)));
  return formas.get(id);
}

/** Pinta um pouco da forma por quadro, com a prova em andamento: tudo de uma vez travava o jogo no instante em que ela acordava. */
export function adiantarDesperta(cena, id, ms = 2) {
  const faltam = folhasDe(cena, id);
  if (!faltam?.length) return;
  const ate = performance.now() + ms;
  while (faltam.length && performance.now() < ate) if (faltam[0].next().done) faltam.shift();
}

/** Termina as folhas da forma desta fusão, uma vez só por jogo aberto. */
export function prepararDesperta(cena, id) { adiantarDesperta(cena, id, Infinity); }
