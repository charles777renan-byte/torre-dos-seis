// Efeitos de Terra, Água e das fusões delas, em tons chapados. A luz vem do alto, à esquerda.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';

const { sin, cos, abs, min, max, floor, hypot, atan2, sqrt, PI } = Math;
const mod = (a, n) => ((a % n) + n) % n;
/** Sorte fixa por posição, para manchas e lascas que não tremem. */
const grao = (x, y, s = 0) => mod(sin(floor(x) * 12.9898 + floor(y) * 78.233 + s) * 43758.5453, 1);

/** Folha a partir de bonecos: cada quadro é uma tela de letras da paleta. */
function folhaDeTelas(cena, chave, quadros, larg, alt, desenhar) {
  const telas = Array.from({ length: quadros }, (_, q) => { const t = new Tela(larg, alt); desenhar(t, q); return t.m; });
  folha(cena, chave, quadros, larg, alt, (q, dx, dy) => P[telas[q][floor(dy + alt / 2)][floor(dx + larg / 2)]] ?? null);
}

function terra(cena) {
  // Rocha redonda com musgo, que gira.
  folha(cena, 'rocha', 4, 22, 22, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const giro = atan2(dy, dx) - (q * TAU) / 4;
    const raio = 8.6 + sin(giro * 3) * 0.7 + sin(giro * 5 + 1) * 0.5;
    if (r > raio + 1.1) return null;
    if (r > raio) return P.K;
    const px = cos(giro) * r;
    const py = sin(giro) * r;
    if (abs(px * 0.7 + py - 1.5) < 0.6 && px > -5) return P.δ; // rachadura
    if (hypot(px - 3.4, py + 3.6) < 3 || hypot(px + 4.6, py - 2.8) < 2.1) return dx + dy < 0 ? P.ε : P.ζ;
    const luz = (-dx * 0.5 - dy * 0.87) / 8.6;
    return luz > 0.42 ? P.α : luz > -0.3 ? P.β : P.γ;
  });

  // Espinhos de pedra que brotam em anel (raio 54).
  const lancas = Array.from({ length: 22 }, (_, i) => {
    const fora = i % 2;
    const a = (i / 22) * TAU + 0.13;
    const r = fora ? 46 : 28;
    return { x: cos(a) * r, y: sin(a) * r, alto: (fora ? 24 : 19) + grao(i, 3) * 6, meia: 4.2 + grao(i, 9) * 1.4, tomba: cos(a) * 0.34 };
  }).sort((a, b) => a.y - b.y);
  folha(cena, 'espinhos', 6, 124, 140, (q, dx, dy) => {
    const cresce = [0.45, 1, 1.06, 1, 0.8, 0.4][q];
    let cor = null;
    for (const l of lancas) {
      const h = l.y + 6 - dy; // altura acima do pé da lança
      const alto = l.alto * cresce;
      if (h < -2 || h > alto) continue;
      const u = dx - l.x - h * l.tomba;
      const meia = l.meia * (1 - h / alto);
      if (abs(u) > meia + 0.9) continue;
      cor = abs(u) > meia || h > alto - 1.4 ? P.K : h < 1 ? P.δ : u < -meia * 0.25 ? P.α : u < meia * 0.45 ? P.β : P.γ;
      if (h < 5 && u < 0 && cor !== P.K) cor = P.ε;
    }
    if (cor || q > 4) return cor;
    const r = hypot(dx, dy);
    return r < 53 && r > 49 - q * 2 && grao(dx / 2, dy / 2, q) > 0.45 ? P.γ : null; // poeira no contorno
  });

  // Vulcão: cone de basalto com lava nas fendas.
  folha(cena, 'vulcao', 4, 64, 56, (q, dx, dy) => {
    const y = dy + 24; // 0 na boca, 44 no chão
    if (y < -4 || y > 45) return null;
    if (y < 0) return abs(dx) < 7 + y && sin(dx * 1.4 + q * 1.57) + y * 0.3 > -0.8 ? (abs(dx) < 3 ? P.G : P.F) : null;
    const meia = 8 + (y ** 1.25) * 0.19 + sin(y * 0.7) * 1.1;
    if (abs(dx) > meia + 1) return null;
    if (abs(dx) > meia || y > 44) return P.K;
    if (y < 4 && abs(dx) < 6.4) return y < 2 ? P.G : P.F;
    const veio = min(abs(dx - sin(y * 0.33) * 4 - y * 0.08), abs(dx + 5 + y * 0.24 + sin(y * 0.5) * 1.6), abs(dx - 6 - y * 0.22 - sin(y * 0.41 + 1) * 1.8));
    const corre = mod(y * 0.14 - q / 4, 1);
    if (veio < 1.1 + (corre < 0.4 ? 0.7 : 0)) return corre < 0.35 ? P.G : corre < 0.7 ? P.F : P.f;
    if (veio < 2.5) return P.g;
    return dx < -meia * 0.3 ? (grao(dx / 2, dy / 2) > 0.75 ? P.β : P.γ) : dx < meia * 0.4 ? P.δ : P.X;
  });

  // Muralha de gelo: dois blocos de cristal.
  folhaDeTelas(cena, 'muralha_gelo', 2, 30, 44, (t, q) => {
    const pecas = q ? [[8, 14, 6], [21, 18, 5.4], [14.5, 3, 7]] : [[7, 17, 5.4], [22, 11, 6], [14, 5, 7]];
    for (const [x, topo, meia] of pecas) {
      t.parte(poligono([[x - meia, 38], [x - meia, topo + 7], [x - 1, topo], [x + meia, topo + 9], [x + meia, 38]], (px, py) => (px < x - meia * 0.35 ? 'i' : px < x + meia * 0.3 ? (abs(px + py * 0.6 - x - 16) < 1.6 ? 'w' : 'I') : 'J')), '', { tinta: 'h' });
      for (let y = topo + 3; y < 36; y += 1) t.ponto(x - meia * 0.35, y, 'w');
    }
    t.parte(elipse(15, 38, 13, 3), 'iIJ');
    t.contornar('h');
  });

  // Ímã de ferro sobre os marcados.
  folhaDeTelas(cena, 'ferro', 2, 18, 18, (t, q) => {
    t.parte((x, y) => { const r = hypot(x - 9, y - 8); return (y < 8 ? r > 2.4 && r < 6 : y < 14 && abs(x - 9) > 2.4 && abs(x - 9) < 6) ? (y > 11 ? 'φ' : x < 9 ? 'r' : 'R') : null; }, '');
    t.parte((x, y) => (y < 8 && y > 3 && abs(hypot(x - 9, y - 8) - 5) < 0.7 && x < 9 ? 'q' : null), '');
    t.contornar('K');
    if (q) for (const [x, y] of [[4, 16], [6, 17], [13, 16], [11, 17]]) t.ponto(x, y, 'x');
  });

  // Batida: estrela de estilhaços de ferro (raio 30).
  folha(cena, 'batida', 5, 72, 72, (q, dx, dy) => {
    const r = hypot(dx, dy);
    const a = atan2(dy, dx);
    const pontas = abs(mod((a * 10) / TAU + q * 0.05, 1) - 0.5) * 2;
    const raio = 34 * min(1, 0.45 + q * 0.22) * (0.45 + 0.55 * pontas);
    if (r > raio || r < (q - 1) * 9) return null;
    const f = r / raio;
    return f < 0.4 ? P.w : f < 0.66 ? P.Y : f < 0.86 ? P.φ : P.ψ;
  });

  // Tempestade de areia: véus de poeira rasgados e grãos que correm em volta (raio 95).
  const veu = (x, y) => (sin(x * 0.13 + 2) + sin(y * 0.17 - 1) + sin((x + y) * 0.21) + sin((x - y) * 0.29 + 3)) / 4;
  folha(cena, 'areia', 6, 196, 196, (q, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 96 || r < 18) return null;
    const giro = atan2(dy, dx) - (q * TAU) / 18; // três braços iguais: em 6 quadros o desenho volta ao começo
    const a = giro / TAU;
    const braco = mod(a * 3 + r * 0.011, 1);
    const larg = 0.5 * min(1, (r - 14) / 34) * min(1, (98 - r) / 16);
    // O véu precisa se repetir a cada terço de volta para o movimento não pular.
    const terco = mod(a * 3, 1) * 90;
    const rasgo = veu(terco, r) + sin((terco / 90) * TAU) * 0.2;
    if (braco < larg && rasgo > -0.25) {
      const f = braco / larg;
      if (f < 0.16) return P.Y;
      if (rasgo > 0.38) return P.Y;
      return f < 0.55 || rasgo > 0.12 ? '#e8cc88' : (floor(dx) + floor(dy)) % 2 ? '#c9a45c' : null;
    }
    const raia = floor(r / 4);
    const grau = mod(a * 3 + grao(raia, 1), 1);
    return grau < 0.05 && mod(r, 4) < 1.6 ? (raia % 3 ? '#e8cc88' : P.Y) : null;
  });

  // Golem Tumular: uma lápide que anda, com braços de pedra e luz roxa nas juntas.
  folhaDeTelas(cena, 'tumular', 6, 64, 60, (t, q) => {
    const passo = q < 4 ? sin((q / 4) * TAU) : 0;
    const sobe = q < 4 ? abs(passo) * 1.6 : q === 4 ? 3 : -3;
    const cx = 32; const base = 50; const topo = 12 - sobe;
    const pedra = (x, y, rx, ry, f = 'αβγ') => t.parte(elipse(x, y, rx, ry), f, { tinta: 'K' });
    // Pernas
    pedra(cx - 7, base - max(0, passo) * 3, 5, 4.6, 'βγδ'); pedra(cx + 7, base - max(0, -passo) * 3, 5, 4.6);
    const maoY = q === 4 ? 10 : q === 5 ? 48 : 38 + passo * 2;
    const maoY2 = q === 4 ? 12 : q === 5 ? 48 : 38 - passo * 2;
    const braco = (s, y, tons) => {
      const o = [cx + s * 13, topo + 15]; const m = [cx + s * (q > 3 ? 19 : 22), y];
      t.parte(capsula(o, m, 2), 'MPU');
      pedra((o[0] + m[0]) / 2 + s * 1.5, (o[1] + m[1]) / 2, 4, 4.4, tons);
      pedra(m[0], m[1], 5.8, 5.4, tons);
      for (const d of [-2, 1]) t.ponto(m[0] + d, m[1] + 2, 'δ');
    };
    braco(1, maoY2, 'βγδ');
    // Corpo: a lápide
    t.parte((x, y) => {
      const d = abs(x - cx);
      const alto = y < topo + 12 ? hypot(x - cx, (y - topo - 12) * 1.05) <= 12.6 : y < base - 2 && d <= 12.6;
      if (!alto) return null;
      const borda = y < topo + 12 ? 12.6 - hypot(x - cx, (y - topo - 12) * 1.05) : 12.6 - d;
      if (borda < 2) return x < cx ? 'α' : 'γ';
      return grao(x / 2, (y + sobe) / 2, 4) > 0.86 ? 'γ' : x < cx + 4 ? 'β' : 'γ';
    }, '', { tinta: 'K' });
    // Olhos, fenda da boca e musgo
    for (const s of [-1, 1]) { t.parte(elipse(cx + s * 5, topo + 13, 2.7, 3), 'ZZZ'); t.parte(elipse(cx + s * 5, topo + 13, 1.6, 2), 'wMM'); }
    for (let i = -5; i <= 5; i++) t.ponto(cx + i, topo + 21 + (abs(i) % 2), 'Z');
    t.parte((x, y) => { const d = abs(x - cx) + abs(y - topo - 30); return d > 3 && d < 5 ? 'P' : d < 1.2 ? 'M' : null; }, '');
    for (const [x, l] of [[-9, 4], [-6, 2], [9, 3]]) for (let k = 0; k < l; k++) t.ponto(cx + x, topo + 9 + k + abs(x) * 0.4, k ? 'ζ' : 'ε');
    braco(-1, maoY, 'αβγ');
    t.contornar('K');
  });

  // Obelisco com runas que acendem.
  folhaDeTelas(cena, 'obelisco', 4, 34, 72, (t, q) => {
    const c = 17;
    t.parte(poligono([[c - 12, 66], [c - 10, 58], [c + 10, 58], [c + 12, 66]], (x) => (x < c - 3 ? 'α' : x < c + 5 ? 'β' : 'γ')), '');
    t.parte(poligono([[c - 8, 59], [c - 5.4, 16], [c + 5.4, 16], [c + 8, 59]], (x) => (x < c - 2.4 ? 'Y' : x < c + 1 ? 't' : 'T')), '', { tinta: 'K' });
    t.parte(poligono([[c - 5.8, 17], [c, 5], [c + 5.8, 17]], (x) => (x < c - 1 ? 'Y' : x < c + 2 ? 'y' : 'z')), '', { tinta: 'K' });
    [24, 33, 42, 51].forEach((y, i) => {
      const cor = i === 3 - q ? 'w' : i === (4 - q) % 4 ? 'y' : 'z';
      for (const [x, k] of [[-2, 0], [-1, 1], [0, 2], [1, 1], [2, 0], [0, -1], [0, 3]]) t.ponto(c + x, y + k, cor);
    });
    t.contornar('K');
  });
  // Círculo de sol no chão (raio 80).
  folha(cena, 'circulo_sol', 4, 166, 166, (q, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 82) return null;
    const a = mod(atan2(dy, dx) / TAU, 1);
    if (r > 80) return P.w;
    if (r > 77) return P.y;
    if (r > 66 && r < 74) return mod(a * 24 + q / 4, 1) < 0.34 ? (r > 71 ? P.Y : P.y) : null;
    if (abs(r - 62) < 0.8 || abs(r - 26) < 0.7) return P.z;
    const raia = abs(mod(a * 8, 1) - 0.5) * 2;
    if (r > 26 && r < 62 && raia * r < (62 - r) * 0.34) return (floor(dx) + floor(dy)) % 2 ? P.y : null;
    return (floor(dx) + floor(dy) * 2) % 5 === 0 ? P.z : null;
  });
}

function agua(cena) {
  // Onda: crescente com crista de espuma (140 de largura).
  folha(cena, 'onda_agua', 4, 60, 150, (q, dx, dy) => {
    const v = dy / 70;
    if (abs(v) > 1) return null;
    const frente = 22 - v * v * 26 + sin(dy * 0.35 + q * 1.57) * 1.6 + sin(dy * 0.8 - q * 1.57) * 0.8;
    const corpo = 30 * sqrt(1 - v * v) + 3;
    const u = frente - dx; // 0 na crista, cresce para trás
    if (u < 0 || u > corpo) return null;
    const f = u / corpo;
    if (u < 2.4) return P.w;
    if (u < 6 && sin(dy * 0.55 + q * 1.57 + u) > -0.1) return P.i;
    const risco = mod(u * 0.13 + sin(dy * 0.09 + q * 0.6) * 0.5, 1);
    if (f > 0.72) return (floor(dx) + floor(dy)) % 2 ? P.h : null;
    return risco < 0.16 ? P.I : f < 0.42 ? P.b : f < 0.6 ? P.H : P.h;
  });

  folha(cena, 'respingo', 5, 48, 40, (q, dx, dy) => {
    const abre = 6 + q * 4;
    const anel = abs(hypot(dx, (dy - 8) * 2) - abre);
    if (anel < 1.6 - q * 0.2) return q < 3 ? P.w : P.I;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI + 0.2;
      const t = (q + 1) / 5;
      const gx = cos(a) * 20 * t;
      const gy = 8 - sin(a) * 26 * t + t * t * 22;
      if (hypot(dx - gx, dy - gy) < 2.3 - q * 0.3) return dy < gy ? P.w : P.b;
    }
    return null;
  });

  // Jato do gêiser: coluna de água fervente que se abre em borrifos no alto.
  folha(cena, 'jato', 7, 60, 112, (q, dx, dy) => {
    const y = dy + 56; // 0 no alto, 112 no chão
    const topo = [66, 28, 16, 14, 22, 44, 74][q];
    const pe = q > 4 ? 108 - (q - 4) * 16 : 104;
    if (y > 96 && q < 6) { const an = abs(hypot(dx, (y - 98) * 2.2) - 10 - q * 2.4); if (an < 2) return an < 1 ? P.w : P.I; }
    // Borrifo: gomos de vapor em volta da ponta, que se afastam com o tempo
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.4;
      const longe = 5 + q * 1.7;
      const d = hypot(dx - cos(a) * longe * 1.5, y - topo - 4 - sin(a) * longe * 0.7) - (7.5 - abs(q - 2.5) * 1.1);
      if (d < 0) return d > -1.4 ? P.I : y < topo + 2 ? P.w : P.i;
    }
    if (y < topo || y > pe) return null;
    const f = (y - topo) / (pe - topo);
    const meia = 6 + sin(y * 0.2 + q * 2) * 1.6 + (1 - f) ** 2 * 5;
    const cx = sin(y * 0.07 + q) * 1.6;
    const d = abs(dx - cx) / meia;
    if (d > 1) return null;
    const fio = mod(dx * 0.22 + sin(y * 0.1 + q * 1.3), 1);
    if (f > 0.86 && d < 0.7) return P.G;
    return d > 0.82 ? P.H : fio < 0.24 ? P.w : fio < 0.6 ? P.i : P.I;
  });
  folha(cena, 'bolhas', 3, 50, 34, (q, dx, dy) => {
    const r = hypot(dx, dy * 1.5);
    if (r > 23) return null;
    if (r > 21) return mod((atan2(dy, dx) / TAU) * 12 + q / 3, 1) < 0.65 ? P.F : null;
    for (let i = 0; i < 6; i++) {
      const d = hypot(dx - cos(i * 2.4) * 13, dy - sin(i * 2.4) * 8) - (2 + ((i + q) % 3) * 1.4);
      if (d < 0) return d > -1.2 ? P.w : P.I;
    }
    return (floor(dx) + floor(dy)) % 2 ? P.J : null;
  });

  // Placa do Mar Congelado: 27 de passo por 66 de largura. O quadro 1 brilha: é a ponta que se quebra ao toque.
  folha(cena, 'placa_mar', 2, 34, 74, (q, dx, dy) => {
    const borda = 33 + sin(dx * 0.6) * 2 + sin(dx * 1.7 + 1) * 1;
    if (abs(dy) > borda || abs(dx) > 15.5) return null;
    if (abs(dy) > borda - 2) return q ? P.w : P.i;
    const trinca = min(abs(dx - sin(dy * 0.21) * 5 + 3), abs(dx + dy * 0.3 - 6));
    if (trinca < 0.8) return P.w;
    if (abs(dx) > 14) return q ? P.Y : P.i;
    if (q) return (floor(dx) + floor(dy)) % 2 ? P.i : P.I;
    return mod(dx + dy * 1.4, 26) < 4 ? P.i : dy > 12 ? '#6fb4e8' : P.I;
  });

  // Enguia: 0 e 1 são a cabeça; 2 e 3, os gomos do corpo.
  folhaDeTelas(cena, 'enguia', 4, 24, 16, (t, q) => {
    if (q > 1) {
      t.parte(elipse(12, 8, 6.4, 4.6), 'IbH');
      t.parte((x, y) => (abs(y - 8) < 0.9 && abs(x - 12) < 5 ? (q === 3 ? 'w' : 'x') : null), '');
      t.contornar('j');
      return;
    }
    const abre = q ? 2.6 : 0.8;
    t.parte(elipse(8, 8, 6.6, 5), 'IbH');
    t.parte(poligono([[8, 3.4], [21, 7 - abre], [20, 8 - abre * 0.4], [9, 8.6]], 'b'), '');
    t.parte(poligono([[8, 12.4], [20, 9 + abre], [19, 8 + abre * 0.4], [9, 7.6]], 'H'), '');
    if (q) { t.ponto(16, 7, 'w'); t.ponto(18, 7, 'w'); t.ponto(16, 9, 'w'); }
    t.parte(poligono([[3, 4], [6, 0.6], [11, 4]], 'x'), '');
    t.ponto(11, 5, 'w'); t.ponto(12, 5, 'x'); t.ponto(12, 6, 'K');
    t.contornar('j');
  });

  // Nuvem de monção (raio 58).
  const gomos = [[-38, 6, 17], [-20, -4, 21], [2, -9, 24], [23, -3, 20], [40, 7, 15], [-4, 8, 20], [18, 9, 17], [-24, 10, 15]];
  folha(cena, 'nuvem', 4, 124, 62, (q, dx, dy) => {
    let borda = -99;
    for (const [i, [x, y, r]] of gomos.entries()) borda = max(borda, r + sin(q * 1.57 + i * 1.9) * 1 - hypot(dx - x, (dy - y) * 1.12));
    if (borda < 0 || dy > 21) return null;
    if (borda < 1.2 || dy > 19.6) return P.o;
    const luz = -dy * 0.8 - dx * 0.24 + sin(dx * 0.3 + dy * 0.2) * 3;
    return luz > 15 ? P.i : luz > 5 ? '#b9cce4' : luz > -8 ? '#8fa4c8' : '#66789f';
  });
  folha(cena, 'chuva_chao', 3, 120, 120, (q, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 58) return null;
    if (r > 56) return mod((atan2(dy, dx) / TAU) * 26 + q / 3, 1) < 0.6 ? P.I : null;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + q * 0.7; const d = hypot(dx - cos(a) * (12 + i * 4.4), (dy - sin(a) * (12 + i * 4.4)) * 1.9) - 2 - ((q + i) % 3) * 2;
      if (abs(d) < 0.8) return P.I;
    }
    return (floor(dx) + floor(dy) * 3) % 7 === 0 ? P.H : null;
  });
  folha(cena, 'gota', 1, 6, 18, (_, dx, dy) => (abs(dx + dy * 0.12) < (dy > 3 ? 1.6 : 0.9) ? (dy > 4 ? P.w : P.I) : null));

  // Poça do Abismo (raio 42) e o tentáculo que sobe dela.
  folha(cena, 'poca_escura', 4, 92, 92, (q, dx, dy) => {
    const a = atan2(dy, dx);
    const r = hypot(dx, dy) / (42 + sin(a * 5 + q * 1.57) * 1.6 + sin(a * 3 - q * 1.57) * 1.4);
    if (r > 1) return null;
    if (r > 0.95) return '#7a90ff';
    if (r > 0.88) return P.h;
    const onda = mod(r * 4 + (a / TAU) * 2 - q / 4, 1);
    return r < 0.3 ? P.X : onda < 0.16 ? '#3c4cc0' : onda < 0.3 ? '#241f58' : P.X;
  });
  folhaDeTelas(cena, 'tentaculo', 6, 40, 52, (t, q) => {
    const alto = [14, 30, 38, 36, 24, 10][q];
    const curva = [0.2, 0.5, 1, 1.5, 1.8, 1.4][q];
    let x = 20; let y = 48; let a = -PI / 2 - 0.35;
    const n = 14;
    for (let i = 0; i < n; i++) {
      const r = 5.2 * (1 - i / n) + 1.1;
      const nx = x + cos(a) * (alto / n) * 1.1; const ny = y + sin(a) * (alto / n) * 1.1;
      t.parte(capsula([x, y], [nx, ny], r, r - 0.3), 'PUZ');
      if (i % 3 === 1) { t.ponto(nx + r * 0.5, ny, 'M'); t.ponto(nx + r * 0.5 - 1, ny, 'M'); }
      a += (curva * 1.9 * (i / n)) / 3; x = nx; y = ny;
    }
    t.contornar('X');
  });

  // Arco-Íris: a mesma curva usada na colisão, em src/poderes/ArcoIris.js (170 de largura).
  const cores = [[P.q, P.r], [P.F, P.f], [P.Q, P.x], [P.L, P.l], [P.I, P.b], [P.H, P.h], [P.M, P.P]];
  folha(cena, 'arco_iris', 2, 156, 176, (q, dx, dy) => {
    const v = dy / 85;
    if (abs(v) > 1) return null;
    const u = 28 - v * v * 85 * 0.55 - dx;
    const k = floor(u / 8);
    if (k < 0 || k > 6) return u < 0 && u > -1.6 ? P.w : null;
    if (abs(v) > 0.86 && (floor(dx) + floor(dy)) % 2) return null;
    if (grao(dx / 2 + q * 7, dy / 2, k) > 0.965) return P.w;
    return u - k * 8 < 3 ? cores[k][0] : cores[k][1];
  });

  // Vinha faminta: 0 a 2 brota, 3 e 4 balança, 5 morde.
  folhaDeTelas(cena, 'vinha', 6, 52, 52, (t, q) => {
    const g = [0.35, 0.65, 0.9, 1, 1, 1][q];
    const bal = q === 4 ? 2 : q === 5 ? 7 : 0;
    const pe = [24, 42]; const boca = [24 + bal * 1.4, 42 - 23 * g + (q === 5 ? 7 : 0)];
    // Folhas e gavinhas rasteiras
    for (const [s, l, y] of [[-1, 17, 2], [1, 17, 3], [-1, 11, -3], [1, 12, -4]]) {
      const fim = [pe[0] + s * l * g, pe[1] + y];
      t.parte(capsula(pe, fim, 2, 1), 'lεζ');
      t.parte(elipse(fim[0], fim[1] - 1, 4.4 * g, 2.6 * g, s * 0.5), 'Llε');
    }
    t.parte(capsula(pe, [(pe[0] + boca[0]) / 2 - 3, (pe[1] + boca[1]) / 2], 2.8), 'lεζ');
    t.parte(capsula([(pe[0] + boca[0]) / 2 - 3, (pe[1] + boca[1]) / 2], boca, 2.6), 'lεζ');
    if (q === 0) { t.parte(elipse(boca[0], boca[1], 3.6, 4), 'Llε'); t.contornar('σ'); return; }
    // Botão de flor carnívora: pétalas pontudas que se fecham sobre a presa
    const abre = q === 5 ? 0.12 : 0.5;
    const [bx, by] = boca; const r = 8 * g;
    for (const [a, c] of [[-2.5, 0.9], [2.5, 0.9], [-1.7, 0.8], [1.7, 0.8]]) t.parte(capsula([bx, by], [bx + cos(a) * r * c * 1.3, by + sin(a) * r * c], 2.6 * g, 0.6), 'lεζ');
    for (const s of [1, -1]) {
      const p = [bx + cos(s * abre) * r * 1.75, by + sin(s * abre) * r * 1.5];
      t.parte(poligono([[bx - r * 0.8, by], [bx - r * 0.1, by + s * r * 0.95], [bx + r * 0.9, by + s * r * (0.35 + abre)], p, [bx + r * 0.2, by + s * abre * r * 0.3]], (x, y) => (s < 0 ? (y < by - r * 0.45 ? 'M' : 'P') : y > by + r * 0.5 ? 'U' : 'P')), '', { tinta: 'σ' });
      for (let i = 1; i < 4; i++) t.ponto(bx + r * (0.3 + i * 0.32), by + s * abre * r * (0.3 + i * 0.3), 'w');
    }
    t.contornar('σ');
  });
  folha(cena, 'semente', 1, 10, 10, (_, dx, dy) => { const d = hypot(dx * 1.2, dy); return d > 4 ? null : d > 3 ? P.K : dx + dy < -1 ? P.L : P.l; });
}

export function gerarEfeitosDeTerraEAgua(cena) {
  terra(cena);
  agua(cena);
}
