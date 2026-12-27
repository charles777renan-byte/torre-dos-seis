// Enfeites do chão de cada andar. Nada aqui tem colisão; as cores são apagadas para não competir com a luta.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';

const { sin, cos, abs, max } = Math;
const PEDRA = 'βγδ';
const PRATA = 'χψδ';
const VIDRO = 'ЩЭЦ';

/** Vidro escuro de espelho: dois reflexos em diagonal e o pé mais fundo. */
const vidro = (forma) => (x, y) => { if (forma(x, y) === null) return null; const s = x + y * 0.55; return (s > 19 && s < 23) || (s > 24.4 && s < 25.8) ? 1 : y > 27 + sin(x * 0.8) ? -1 : 0; };

/** Montinho de neve velha no pé de um enfeite. */
const monte = (t, x, y, l, a) => t.parte((px, py) => { const k = abs(px - x) / l; const topo = y - a * Math.sqrt(max(0, 1 - k * k)) + sin(px * 0.9) * 0.5; return k < 1 && py > topo && py < y + 1.6 ? (py < topo + 1.3 ? 1 : py > y ? -1 : 0) : null; }, 'φχψ', { tinta: 'K' });

const DESENHOS = {
  // ── Masmorra ──
  ossos() {
    const t = new Tela(26, 14);
    for (const [a, b] of [[[4, 10], [14, 12]], [[13, 8], [22, 11]], [[18, 5], [23, 8]]]) { t.parte(capsula(a, b, 0.9), 'TTo'); for (const [p, s] of [[a, -1], [b, 1]]) t.parte(elipse(p[0] + s * 0.6, p[1], 1.5, 1.6), 'TTo'); }
    t.parte(elipse(8, 6, 4.4, 4), 'tTo', { tinta: 'K' }); t.parte(elipse(9.6, 9.4, 2.8, 1.8), 'TTo');
    t.parte(elipse(7.4, 6.6, 1.1, 1.3), 'KKK'); t.parte(elipse(11, 6.6, 0.9, 1.2), 'KKK'); t.ponto(9.4, 8.6, 'K');
    return t.contornar().m;
  },
  pilar() {
    const t = new Tela(28, 42);
    t.parte((x, y) => (abs(x - 14) < 11.5 && y > 35 && y < 40 ? (x < 9 ? 1 : x > 19 ? -1 : 0) : null), PEDRA);
    t.parte((x, y) => (abs(x - 14) < 9.5 && y > 31 && y < 36 ? (y < 32.6 ? 1 : x > 18 ? -1 : 0) : null), PEDRA, { tinta: 'K' });
    t.parte((x, y) => {
      if (abs(x - 14) > 7 || y > 32 || y < 9 + sin(x * 1.3) * 2.4 + abs(x - 10) * 0.6) return null;
      return (Math.floor(x) - 7) % 4 === 3 ? -1 : x < 11 ? 1 : x > 17 ? -1 : 0;
    }, PEDRA, { tinta: 'K' });
    for (let i = 0; i < 9; i++) for (let k = 0; k < 2 + abs(sin(i * 2.1)) * 5; k++) t.ponto(8 + i * 0.8, 24 + k + (i % 3), k < 1 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  entulho() {
    const t = new Tela(30, 16);
    for (const [x, y, l, a, g] of [[8, 11, 5.6, 3.4, 0.2], [18, 12, 6.6, 2.8, -0.1], [13, 6.6, 4.6, 3, -0.3], [25, 13, 3, 1.8, 0.1]]) {
      const c = cos(g); const s = sin(g);
      t.parte((px, py) => { const u = (px - x) * c + (py - y) * s; const v = (py - y) * c - (px - x) * s; return abs(u) < l && abs(v) < a ? (v < -a + 1.4 ? 1 : u > l - 2 ? -1 : 0) : null; }, PEDRA, { tinta: 'K' });
    }
    t.ponto(6, 8, 'ε'); t.ponto(7, 8, 'ζ'); t.ponto(8, 9, 'ζ');
    return t.contornar().m;
  },
  grade() {
    const t = new Tela(30, 16);
    t.parte((x, y) => (abs(x - 15) < 13 && abs(y - 8) < 6 ? 0 : null), 'XXX');
    t.parte((x, y) => (abs(x - 15) < 13 && abs(y - 8) < 6 && (abs(x - 15) > 11 || abs(y - 8) > 4.4 || Math.floor(x) % 5 === 0) ? (y < 4 ? 1 : 0) : null), 'χψψ');
    return t.contornar().m;
  },
  braseiro() {
    const t = new Tela(22, 34);
    for (const s of [-1, 0, 1]) t.parte(capsula([11 + s * 3, 20], [11 + s * 7, 31], 1), 'χψψ', { tinta: 'K' });
    t.parte((x, y) => (y > 15 && y < 22 && abs(x - 11) < 8.4 - (y - 15) * 0.7 ? (x < 7 ? 1 : x > 15 ? -1 : 0) : null), 'φχψ', { tinta: 'K' });
    t.parte((x, y) => { const h = 15.6 - y; const m = 6 - h * 0.42 + sin(h * 0.9) * 1.1; return h > 0 && h < 12 && abs(x - 11 + sin(h * 0.6) * 1.2) < m ? (abs(x - 11) < m * 0.45 && h < 7 ? 1 : h < 9 ? 0 : -1) : null; }, 'Ffg', { tinta: 'K' });
    return t.contornar().m;
  },
  corrente() {
    const t = new Tela(34, 14);
    for (let i = 0; i < 6; i++) t.parte((x, y) => { const d = Math.hypot((x - 5 - i * 4.4) / 2.9, (y - 7 - sin(i * 1.1) * 3) / 1.9); return d < 1 && d > 0.45 ? (y < 7 ? 1 : -1) : null; }, 'χψψ');
    t.parte((x, y) => { const d = Math.hypot(x - 29, y - 8); return d < 4 && d > 2 ? (y < 8 ? 1 : 0) : null; }, 'φχψ');
    return t.contornar().m;
  },
  // ── Floresta Interna ──
  samambaia() {
    const t = new Tela(34, 22);
    for (let i = 0; i < 7; i++) {
      const a = -1.35 + i * 0.45; const c = 13 - abs(a) * 1.4;
      for (let k = 0; k <= c; k++) { const q = k / c; const x = 17 + sin(a) * k * 1.05; const y = 20 - cos(a) * k + q * q * 5; const l = 2.2 * sin(q * 3) + 0.4; for (let j = -l; j <= l; j++) t.ponto(x + j * cos(a), y + j * abs(sin(a)) + abs(j) * 0.5, abs(j) < 0.6 ? 'ε' : a < 0 ? 'ζ' : 'e'); }
    }
    return t.contornar().m;
  },
  toco() {
    const t = new Tela(36, 26);
    for (const [x, y] of [[4, 23], [12, 24], [25, 24], [32, 22]]) t.parte(capsula([18, 17], [x, y], 3.4, 1), 'ΓΔΛ', { tinta: 'K' });
    t.parte((x, y) => (y > 8 && y < 22 && abs(x - 18) < 9 + max(0, y - 16) * 0.5 ? (x < 13 ? 1 : x > 22 ? -1 : 0) : null), 'ΓΔΛ', { tinta: 'K' });
    t.parte(elipse(18, 8, 9, 4), 'κκκ', { tinta: 'K' });
    t.parte((x, y) => { const d = Math.hypot((x - 18) / 9, (y - 8) / 4); return d < 0.9 && Math.floor(d * 4.4) % 2 ? 0 : null; }, 'ιιι');
    for (let i = 0; i < 8; i++) for (let k = 0; k < 1 + abs(sin(i * 1.9)) * 4; k++) t.ponto(10 + i, 11 + k, k < 1 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  cogumelos() {
    const t = new Tela(26, 22);
    for (const [x, h, r] of [[7, 9, 4.6], [16, 13, 6], [22, 6, 3]]) {
      t.parte(capsula([x, 19], [x, 19 - h], 1.5, 1.2), 'tTo', { tinta: 'K' });
      t.parte((px, py) => (py < 20 - h ? elipse(x, 20 - h, r, r * 0.82)(px, py) : null), 'BDυ', { tinta: 'K', cortes: [0.45, -0.3] });
      t.ponto(x - 1.6, 18 - h - r * 0.3, 'W'); t.ponto(x + 1.6, 18.6 - h - r * 0.2, 'W');
    }
    return t.contornar().m;
  },
  tronco() {
    const t = new Tela(48, 20);
    t.parte(capsula([9, 11], [40, 12], 6.4, 5.6), 'ΓΔΛ');
    for (let i = 0; i < 6; i++) t.parte(capsula([12 + i * 4.6, 8 + (i % 3) * 3], [15 + i * 4.6, 8 + (i % 3) * 3], 0.5), 'ΛΛΛ');
    t.parte(elipse(8.4, 11, 4, 6), 'ιικ', { tinta: 'K' }); t.parte(elipse(8.4, 11, 2.4, 3.8), 'ΛΛk'); // oco
    t.parte(capsula([27, 7], [31, 2.4], 1.8, 0.9), 'ΓΔΛ', { tinta: 'K' });
    for (let i = 0; i < 15; i++) for (let k = 0; k < 1 + abs(sin(i * 1.3)) * 3.4; k++) t.ponto(17 + i, 5.6 + k, k < 1 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  menir() {
    const t = new Tela(24, 32);
    t.parte(poligono([[4, 30], [5, 10], [9, 3], [15, 2], [19, 9], [20, 30]], (x, y) => (x < 8 || y < 5 ? 1 : x > 16 ? -1 : 0)), PEDRA);
    for (const [x, y] of [[11, 10], [12, 11], [11, 12], [13, 10], [13, 13], [11, 16], [12, 17], [13, 16], [12, 20], [11, 21], [13, 21]]) t.ponto(x, y, 'D');
    for (let i = 0; i < 14; i++) for (let k = 0; k < 2 + abs(sin(i * 1.7)) * 4; k++) t.ponto(5 + i, 28 - k, k > 3 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  teia() {
    const t = new Tela(34, 28);
    for (const [a, b] of [[[5, 27], [8, 4]], [[29, 27], [25, 6]]]) t.parte(capsula(a, b, 1.7, 0.8), 'ΓΔΛ', { tinta: 'K' });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; for (let k = 0; k < (i % 4 ? 8.4 : 11); k++) t.ponto(16.5 + cos(a) * k * 1.05, 14 + sin(a) * k, 'T'); }
    for (const r of [3.4, 6, 8]) for (let a = 0; a < TAU; a += 0.09) t.ponto(16.5 + cos(a) * r * 1.05 * (1 - 0.07 * abs(sin(a * 4))), 14 + sin(a) * r * (1 - 0.07 * abs(sin(a * 4))), 'T');
    return t.m;
  },
  flores() {
    const t = new Tela(24, 12);
    for (const [x, y, c] of [[4, 5, 'p'], [11, 3, 't'], [18, 6, 'p'], [14, 8, 't']]) { for (let k = 0; k < 11 - y; k++) t.ponto(x, y + k, 'ζ'); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.ponto(x + i, y + j, c); t.ponto(x, y, 'y'); }
    return t.contornar().m;
  },
  // ── Cripta ──
  lapide() {
    const t = new Tela(30, 36);
    const torta = (x, y) => x - 15 - (31 - y) * 0.16; // quanto mais alto, mais tomba para a direita
    const pedra = (u, y) => abs(u) < 8.6 && y > 4 + max(0, abs(u) - 2) ** 2 * 0.13 && y < 32;
    t.parte((x, y) => (pedra(torta(x, y) - 2.6, y + 1) ? -1 : null), PEDRA); // a grossura
    t.parte((x, y) => { const u = torta(x, y); if (!pedra(u, y)) return null; return !pedra(u - 1.4, y) || !pedra(u, y - 1.4) ? 1 : sin(x * 2.3 + y * 1.7) * sin(y * 0.9 - x) > 0.86 ? -1 : 0; }, PEDRA, { tinta: 'K' });
    for (const [y, c] of [[12, 4], [15, 5], [18, 5], [21, 3]]) for (let u = -c; u <= c; u++) if ((u * 7 + y) % 5) t.ponto(15 + u + (31 - y) * 0.16, y, 'δ');
    for (const [y, k] of [[14, 0.5], [18, 0.36], [22, 0.44]]) for (let u = -6; u < 6; u++) { t.ponto(15.5 + u + (31 - y) * 0.16, y - u * k, 'K'); t.ponto(15.5 + u + (31 - y) * 0.16, y + 1 - u * k, 'β'); }
    t.parte((x, y) => (y > 30.4 + abs(x - 15) ** 2 * 0.021 + sin(x * 1.4) * 0.6 && y < 34.6 && abs(x - 15) < 13.5 ? (y < 33 ? 1 : 0) : null), 'γδδ', { tinta: 'K' });
    for (let i = 0; i < 9; i++) for (let k = 0; k < 1 + abs(sin(i * 1.7)) * 4; k++) t.ponto(6 + i, 31 - k, k > 2 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  sarcofago() {
    const t = new Tela(54, 30);
    const caixa = (x0, x1, y0, y1) => (x, y) => (x > x0 && x < x1 && y > y0 && y < y1 ? (y < y0 + 1.2 ? 1 : x > x1 - 5 ? -1 : 0) : null);
    t.parte(caixa(3, 51, 24, 28), PEDRA);
    t.parte(caixa(5, 49, 14, 25), PEDRA, { tinta: 'K' });
    for (let i = 0; i < 4; i++) t.parte((x, y) => { const u = abs(x - 11.5 - i * 10.4); return u < 3.6 && y > 16.4 + max(0, u - 1.6) * 0.9 && y < 23.4 ? (u > 2.7 && x < 11.5 + i * 10.4 ? -1 : 0) : null; }, 'δδK'); // nichos
    t.parte(poligono([[8, 4], [46, 4], [51, 11], [51, 15], [3, 15], [3, 11]], (x, y) => (y > 11 ? (y < 12.2 ? 1 : -1) : x < 8 + (11 - y) * 0.7 || y < 5.2 ? 1 : x > 46 - (y - 4) * 0.2 ? -1 : 0)), PEDRA, { tinta: 'K' });
    t.parte(poligono([[14, 7], [40, 7], [43, 9.6], [11, 9.6]], (x, y) => (y < 8 ? -1 : 1)), 'βδδ'); // faixa do nome, também riscada
    for (let i = 0; i < 7; i++) { t.ponto(18 + i, 10 - i * 0.6, 'K'); t.ponto(26 + i, 10 - i * 0.6, 'K'); t.ponto(31 + i, 10 - i * 0.6, 'K'); }
    for (const [x, y] of [[44, 12], [43, 13], [43, 14], [42, 15], [42, 16], [43, 17], [42, 18]]) t.ponto(x, y, 'K');
    for (let i = 0; i < 8; i++) for (let k = 0; k < 1 + abs(sin(i * 2.3)) * 4; k++) t.ponto(4 + i, 12 + k, k < 1 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  velas() {
    const t = new Tela(28, 26);
    for (const s of [-1, 1]) t.parte(capsula([14 + s * 3, 20], [14 + s * 8, 24], 1), 'χψδ', { tinta: 'K' });
    t.parte((x, y) => (y > 17 && y < 21 && abs(x - 14) < 11.4 - (y - 17) * 1.2 ? (y < 18.2 ? 1 : x > 18 ? -1 : 0) : null), 'χψδ', { tinta: 'K' });
    for (const [x, h, l] of [[6, 5, 1.6], [11, 9, 2], [16.4, 6, 1.6], [21.6, 3.4, 1.6]]) {
      t.parte((px, py) => (abs(px - x) < l && py > 17.4 - h && py < 18 ? (px < x - 0.4 ? 1 : px > x + 0.8 ? -1 : 0) : null), 'ДДЖ', { tinta: 'K' });
      t.ponto(x - 1, 18.4, 'Ж'); t.ponto(x - 1, 19.2, 'Ж');
      t.ponto(x - 0.5, 16.4 - h, 'F'); t.ponto(x - 0.5, 15.4 - h, 'G'); t.ponto(x - 0.5, 14.4 - h, 'F'); t.ponto(x + 0.5, 15.8 - h, 'f');
    }
    return t.contornar().m;
  },
  cranios() {
    const t = new Tela(36, 26);
    const cranio = (x, y, lado) => {
      t.parte(elipse(x + lado * 0.8, y + 4, 2.9, 2.1), 'ΔΛΛ', { tinta: 'K' });
      t.parte(elipse(x, y, 4.7, 4.3), 'ЖΔΛ', { tinta: 'K', cortes: [0.1, -0.55] }); // osso velho e escuro: o claro é dos Esqueletos
      const o = Math.floor(x) + lado; const a = Math.floor(y);
      for (const d of [-2, 1]) for (let k = 0; k < 4; k++) t.ponto(o + d + (k & 1), a + (k >> 1), 'K');
      t.ponto(o, a + 3, 'K'); for (const d of [-2, 0, 2]) t.ponto(o + d, a + 5, 'K');
    };
    cranio(12, 11.6, 0); cranio(23.6, 11.2, 0); cranio(17.4, 6, -1);
    cranio(6.4, 17.6, -1); cranio(29.4, 18, 1); cranio(18, 17.6, 0);
    return t.contornar().m;
  },
  estatua() {
    const t = new Tela(30, 54);
    const PALIDA = 'βγδ';
    t.parte((x, y) => (abs(x - 15) < 12 && y > 47 && y < 52 ? (y < 48.2 ? 1 : x > 21 ? -1 : 0) : null), PALIDA);
    t.parte((x, y) => (abs(x - 15) < 9.6 && y > 41 && y < 48 ? (y < 42.2 || x < 7 ? 1 : x > 20 ? -1 : 0) : null), PALIDA, { tinta: 'K' });
    t.parte((x, y) => { // a túnica, com as dobras caindo
      const l = y < 22 ? 6.4 - (22 - y) * 0.06 : 5.8 + (y - 22) * 0.13; const u = (x - 15) / l;
      return y > 14 + abs(x - 15) * 0.32 && y < 42 && abs(u) < 1 ? (y > 24 && Math.floor(x + sin(y * 0.2)) % 4 === 0 ? -1 : u < -0.45 ? 1 : u > 0.4 ? -1 : 0) : null;
    }, PALIDA, { tinta: 'K' });
    t.parte(capsula([10, 18], [9, 25], 2.6, 2.2), PALIDA, { tinta: 'K' }); t.parte(capsula([9, 25.4], [15, 24], 2.1, 1.7), PALIDA, { tinta: 'K' }); // um braço dobrado; do outro ficou o toco
    t.parte(capsula([20.4, 18], [21.4, 21.4], 2.5, 2), PALIDA, { tinta: 'K' }); t.parte(elipse(21.6, 22.6, 1.6, 0.9), 'δδδ');
    t.parte(capsula([15, 12], [15, 15], 2), PALIDA, { tinta: 'K' });
    t.parte(elipse(15, 7.6, 4.6, 5.6), PALIDA, { tinta: 'K' });
    t.parte(elipse(15.4, 8.6, 3, 3.8), 'δδδ', { cortes: [2, -2] }); // rosto arrancado a cinzel
    for (const [x, y] of [[13, 8], [14, 7], [15, 6], [14, 10], [15, 9], [16, 8], [16, 11], [17, 10]]) t.ponto(x, y, 'γ');
    for (const [x, y] of [[17, 26], [16, 27], [17, 28], [16, 29], [16, 30], [15, 31]]) t.ponto(x, y, 'K');
    for (let i = 0; i < 8; i++) for (let k = 0; k < 1 + abs(sin(i * 1.7)) * 4; k++) t.ponto(6 + i, 43 + k, k < 1 ? 'ε' : 'ζ');
    return t.contornar().m;
  },
  // ── Salão dos Espelhos ── (vidro sempre escuro: o claro é dos Estilhaços, que ferem)
  espelho() {
    const t = new Tela(30, 48);
    for (const s of [-1, 1]) { t.parte(capsula([15 + s * 10, 20], [15 + s * 10, 43], 1.3), PRATA, { tinta: 'K' }); t.parte(capsula([15 + s * 7.6, 45], [15 + s * 12, 45], 1.4), PRATA, { tinta: 'K' }); t.parte(elipse(15 + s * 10, 19, 2, 2), PRATA, { tinta: 'K' }); }
    t.parte((x, y) => (abs(x - 15) < 9.6 && abs(y - 41) < 1.3 ? (y < 41 ? 1 : -1) : null), PRATA, { tinta: 'K' });
    t.parte(elipse(15, 21, 9.4, 17), PRATA, { tinta: 'K' });
    t.parte(vidro(elipse(15, 21, 7, 14.4)), VIDRO, { tinta: 'K' });
    t.parte(elipse(15, 3.6, 2.4, 2.2), PRATA, { tinta: 'K' }); t.ponto(14, 3, 'Щ');
    return t.contornar().m;
  },
  espelhoRachado() {
    const t = new Tela(32, 42);
    const torto = (forma) => (x, y) => forma(x - (38 - y) * 0.14, y);
    const arco = (l, y0, y1) => (x, y) => { const u = abs(x - 13); return u < l && y > y0 + max(0, u - 2) ** 2 * 0.12 && y < y1 ? 0 : null; };
    t.parte(capsula([24, 12], [29, 39], 1.2), 'ψψδ');
    t.parte(torto((x, y) => (arco(10.6, 3, 39)(x, y) === null ? null : x < 5 || y < 6 ? 1 : x > 21 ? -1 : 0)), PRATA, { tinta: 'K' });
    t.parte(torto(vidro(arco(8, 6, 36.4))), VIDRO, { tinta: 'K' });
    t.parte(poligono([[11, 36], [13, 28], [17, 31], [21, 27], [22.5, 36]]), 'KKK'); // pedaço que caiu
    for (const [x, y] of [[8, 13], [16, 8], [24, 15], [6, 24], [13, 28], [21, 27], [22, 21]]) for (let k = 0; k <= 20; k++) { const q = k / 20; const px = 15.4 + (x - 15.4) * q; const py = 19 + (y - 19) * q + sin(q * 6.3) * 0.8; t.ponto(px, py, 'K'); if (k % 3) t.ponto(px, py - 1, 'Щ'); }
    t.ponto(15, 18, 'Ш');
    return t.contornar().m;
  },
  moldura() {
    const t = new Tela(34, 40);
    const torto = (x, y) => [x - 15 - (37 - y) * 0.1, y - 20 + (x - 15) * 0.1];
    t.parte(capsula([25, 12], [31, 37], 1.2), 'ψψδ');
    t.parte((x, y) => { const [u, v] = torto(x, y); if (abs(u) > 11.6 || abs(v) > 16 || (abs(u) < 8 && abs(v) < 12.4)) return null; return abs(u) > 10.4 && u < 0 || v < -14.8 || (v > 12 && v < 13.4 && abs(u) < 8.4) || (u > 7 && u < 9 && abs(v) < 12.4) ? 1 : u > 10 || v > 14.6 ? -1 : 0; }, 'ΓΔΛ');
    for (const [u, v] of [[-10, -14.4], [10, -14.4], [-10, 14.4], [10, 14.4]]) t.parte((x, y) => { const [a, b] = torto(x, y); const d = Math.hypot(a - u, b - v); return d < 2.6 ? (d < 1 ? 'z' : b < v ? 1 : 0) : null; }, 'ΓΔΛ');
    t.parte(poligono([[7.4, 32.6], [8, 27], [11, 32.4]], (x, y) => (x < 9 ? 1 : 0)), VIDRO); t.parte(poligono([[24.6, 8], [25.4, 13], [21, 8.4]]), VIDRO); // restos presos nos cantos
    return t.contornar().m;
  },
  cacos() {
    const t = new Tela(38, 18);
    for (const [p, g] of [[[[2, 12], [11, 4], [13, 10], [8, 14]], 8], [[[13, 6], [22, 1], [21, 7]], 18], [[[14, 15], [18, 8.6], [28, 11], [24, 16]], 20], [[[25, 7], [32, 3], [36, 10], [30, 9.6]], 31]]) {
      t.parte(poligono(p, (x, y) => (x - g + (y - 8) * 0.6 < -1 ? 1 : x - g > 3 ? -1 : 0)), VIDRO, { tinta: 'K' });
      for (let k = 0; k < 9; k++) t.ponto(p[0][0] + (p[1][0] - p[0][0]) * (0.15 + k * 0.085), p[0][1] + (p[1][1] - p[0][1]) * (0.15 + k * 0.085), 'Щ'); // a quina que pega luz
    }
    return t.contornar().m;
  },
  coluna() {
    const t = new Tela(22, 58);
    const anel = (l, y0, y1) => t.parte((x, y) => (abs(x - 11) < l && y > y0 && y < y1 ? (y < y0 + 1.2 || x < 11 - l * 0.5 ? 1 : x > 11 + l * 0.4 ? -1 : 0) : null), PRATA, { tinta: 'K' });
    t.parte((x, y) => (abs(x - 11) < 3.6 && y > 8 && y < 50 ? (Math.floor(y + x * 0.9) % 9 < 1.4 ? -1 : x < 9.6 ? 1 : x > 12.6 ? -1 : 0) : null), PRATA);
    anel(6, 47, 52); anel(9, 51.4, 56); anel(4.8, 27, 30); anel(5.4, 8, 12); anel(8, 3.6, 8.4);
    for (let y = 13; y < 47; y++) if (y % 9 > 2 && (y < 26 || y > 30)) t.ponto(9, y, 'φ');
    return t.contornar().m;
  },
  cortina() {
    const t = new Tela(50, 32);
    t.parte(capsula([4, 17], [45, 5], 1.2), PRATA); for (const [x, y] of [[4, 17], [45.4, 5]]) t.parte(elipse(x, y, 2.3, 2.3), PRATA, { tinta: 'K' });
    t.parte((x, y) => { // o pano escorre da vara e se espalha no chão, com as dobras abrindo em leque
      const vara = 19.2 - x * 0.27; const baixo = 28.4 - abs(x - 24) * 0.05 + sin(x * 0.62) * 1.1; const v = (y - vara) / (baixo - vara);
      if (v < 0 || v > 1) return null;
      const u = (x - 25 + v * 1.5) / (10 + 11.5 * v ** 1.6 + sin(y * 1.1) * 0.6);
      if (abs(u) > 1) return null;
      const dobra = sin(u * 9.6 + sin(v * 5) * 0.7 + 0.8);
      return y > baixo - 1.2 ? (Math.floor(x) % 3 ? 'z' : 'κ') : v > 0.72 && sin(u * 14 + v * 9) > 0.55 ? 1 : dobra > 0.5 ? 1 : dobra > -0.55 ? 0 : -1;
    }, 'υωX', { tinta: 'K' });
    for (const x of [17, 22, 27, 32]) t.ponto(x, 19 - x * 0.27, 'z'); // argolas
    return t.contornar().m;
  },
  // ── Gruta de Gelo ── (neve apagada: o branco vivo é dos Lobos)
  estalagmite() {
    const t = new Tela(34, 44);
    for (const [x, topo, l, torto] of [[26, 22, 4.6, 2], [7, 26, 4.2, -2], [16, 3, 7, 1.4]]) {
      t.parte((px, py) => { // cone de pedra em anéis, com a ponta coberta de gelo
        const k = (py - topo) / (40 - topo); if (k < 0 || k > 1) return null;
        const u = (px - x - torto * (1 - k)) / (0.7 + l * k ** 0.8 + sin(py * 0.9 + x) * 0.5);
        if (abs(u) > 1) return null;
        if (k < 0.3 + sin(px * 1.3) * 0.07) return u < -0.2 ? 'Ш' : u < 0.45 ? 'Щ' : 'Э';
        return Math.floor(py + u * 2) % 6 === 0 ? 'Ц' : u < -0.35 ? 1 : u > 0.4 ? -1 : 0;
      }, 'χψЦ', { tinta: 'K' });
    }
    monte(t, 17, 40.6, 14, 3);
    return t.contornar().m;
  },
  ossadaNoGelo() {
    const t = new Tela(50, 28);
    const laje = [[3, 21], [8, 9], [20, 4], [36, 5], [46, 13], [46, 22], [34, 26], [12, 26]];
    t.parte(poligono(laje, (x, y) => (y > 21 + sin(x * 0.4) ? -1 : Math.floor(x + y * 0.8) % 17 < 3 ? 1 : 0)), VIDRO);
    // Um bicho grande, inteiro, visto através do gelo
    t.parte(capsula([14, 13], [36, 10], 1), 'ЖЖЖ');
    for (let i = 0; i < 6; i++) { const x = 17 + i * 3.4; for (let k = 0; k < 9 - abs(i - 2.5); k++) t.ponto(x + sin(k * 0.32) * 2.6, 13 - i * 0.4 + k, k < 6 ? 'Ж' : 'Щ'); }
    t.parte(elipse(39, 13, 4.6, 3.8), 'ЖЖΔ'); t.parte(capsula([41, 15.4], [44, 16.4], 1.7), 'ЖЖΔ'); t.ponto(40, 12, 'Ц'); t.ponto(41, 12, 'Ц'); t.ponto(40, 13, 'Ц');
    for (const [a, b] of [[[9, 9], [14, 14]], [[14, 14], [11, 20]], [[30, 5], [33, 10]]]) for (let k = 0; k <= 8; k++) t.ponto(a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8, 'Ш');
    for (let i = 0; i + 1 < 5; i++) t.parte(capsula(laje[i], laje[i + 1], 0.6), 'ШШЩ'); // quina que pega luz
    return t.contornar().m;
  },
  treno() {
    const t = new Tela(56, 32);
    const MADEIRA = 'ΔΛk';
    t.parte(capsula([8, 26], [44, 23], 1.1), 'χψδ'); t.parte(capsula([44, 23], [50, 16], 1.1), 'χψδ'); t.parte(capsula([50, 16], [47, 12], 1), 'χψδ'); // lâmina de trás
    for (const x of [15, 27, 39]) t.parte(capsula([x, 16], [x + 1, 25 - x * 0.05], 1.1), MADEIRA, { tinta: 'K' });
    for (let i = 0; i < 4; i++) { const falta = i === 2 ? 20 : 45 - i * 1.4; t.parte(poligono([[8 - i, 13 + i * 2.6], [falta, 10 + i * 2.6], [falta - 1.6, 12.4 + i * 2.6], [7 - i, 15.4 + i * 2.6]], (x, y) => (y < 14 + i * 2.6 - x * 0.07 ? 1 : 0)), MADEIRA, { tinta: 'K' }); } // tábuas, uma partida
    t.parte(capsula([11, 13], [6, 3], 1.2), MADEIRA, { tinta: 'K' }); t.parte(capsula([6, 3], [13, 2], 1.1), MADEIRA, { tinta: 'K' }); // guidão
    t.parte(capsula([22, 10], [30, 8], 3), 'ψψδ', { tinta: 'K' }); for (const x of [23, 29]) for (let y = 5; y < 13; y++) t.ponto(x, y, 'κ'); // a carga, ainda amarrada
    monte(t, 12, 28, 11, 4); monte(t, 40, 27, 13, 3.4);
    for (let i = 0; i < 12; i++) t.ponto(15 + i * 2.4, 11.6 - i * 0.1, 'φ');
    return t.contornar().m;
  },
  mochila() {
    const t = new Tela(28, 30);
    t.parte(capsula([5, 7], [21, 5], 3.2), 'ИЙЦ'); for (const x of [8, 17]) for (let y = 1; y < 11; y++) if (t.m[y][x] !== '.') t.ponto(x, y, 'κ'); // cobertor enrolado
    t.parte((x, y) => (abs(x - 13) < 9 - max(0, 11 - y) * 0.4 && y > 8 && y < 26 ? (x < 8 ? 1 : x > 18 ? -1 : 0) : null), 'κλΛ', { tinta: 'K' });
    t.parte((x, y) => (abs(x - 13) < 9 && y > 8 && y < 15 - abs(x - 13) * 0.16 ? (y < 10 ? 1 : 0) : null), 'κλΛ', { tinta: 'K' }); // aba
    t.parte((x, y) => (abs(x - 13) < 4.6 && y > 18 && y < 24 ? 0 : null), 'λλλ', { tinta: 'Λ' });
    for (const x of [9, 16]) { for (let y = 12; y < 18; y++) t.ponto(x, y, 'Λ'); t.ponto(x, 16, 'ι'); t.ponto(x + 1, 16, 'ι'); }
    t.parte(capsula([22, 13], [25, 22], 1), 'λΛΛ', { tinta: 'K' });
    monte(t, 13, 26.4, 13, 4.4);
    for (const [x, y] of [[6, 4], [7, 3], [8, 3], [12, 9], [13, 9], [14, 9]]) t.ponto(x, y, 'φ');
    return t.contornar().m;
  },
  // ── Lago Congelado ── (o que está sob o gelo não tem contorno)
  bolhas() {
    const t = new Tela(38, 24);
    for (const [x, y, r] of [[10, 9, 6], [21, 14, 7.4], [30, 7, 4.4], [5, 18, 2.6], [13, 19, 2], [32, 17, 2.8], [21, 3, 1.8], [36, 12, 1.4]]) {
      t.parte((px, py) => { const d = Math.hypot(px - x, (py - y) / 0.72); return d > r ? null : d > r - 1.2 ? (py < y ? 'Ш' : 'Щ') : 'Э'; }, 'ЭЭЭ');
      if (r > 3) { t.ponto(x - r * 0.4, y - r * 0.3, 'Ч'); t.ponto(x - r * 0.4 + 1, y - r * 0.3, 'Ч'); }
    }
    return t.m;
  },
  peixesParados() {
    const t = new Tela(48, 28);
    for (const [x, y, l, g] of [[15, 8, 9, 0.2], [33, 14, 11, -0.16], [14, 21, 7.4, 0.05]]) { // param no meio do nado, todos para o mesmo lado
      const c = cos(g); const s = sin(g); const em = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      t.parte(poligono([em(-l * 0.7, 0), em(-l * 1.3, -4), em(-l * 1.1, 0), em(-l * 1.3, 4)], 0), 'ЭЭЭ');
      t.parte(poligono([em(-1, -2), em(-l * 0.4, -6), em(l * 0.3, -2)], 0), 'ЭЭЭ');
      t.parte(elipse(x, y, l, l * 0.36, g), 'ШЩЭ', { cortes: [0.5, -0.5] });
      t.ponto(...em(l * 0.66, -0.6), 'Ц'); for (const v of [-1, 0, 1]) t.ponto(...em(l * 0.36, v), 'Э');
    }
    for (const [x, y] of [[27, 5], [29, 3], [46, 9], [24, 22]]) t.ponto(x, y, 'Ш');
    return t.m;
  },
  remo() {
    const t = new Tela(50, 18);
    t.parte(capsula([3, 13], [34, 6], 1.1), 'ΔΛk');
    t.parte(poligono([[31, 5], [38, 1.6], [47, 1.4], [48, 4], [40, 7.4], [33, 8.4]], (x, y) => (y < 5.4 - (x - 38) * 0.16 ? 1 : 0)), 'ΓΔΛ', { tinta: 'K' });
    for (const [x, y] of [[42, 3], [43, 3], [44, 4], [38, 5]]) t.ponto(x, y, 'Λ');
    t.parte((x, y) => { const d = Math.hypot((x - 13) / 11, (y - 12.6) / 3.8) + sin(x) * 0.05; return d < 1 && y > 11.4 - (x - 13) * 0.2 ? (d > 0.8 ? 'Ш' : 'Щ') : null; }, VIDRO); // metade ficou no gelo
    return t.contornar().m;
  },
  barco() {
    const t = new Tela(68, 34);
    const casco = (x, y) => { const u = (x - 34) / 30; const topo = 27 - 20 * Math.sqrt(max(0, 1 - abs(u) ** 2.6)) - (x > 50 ? (x - 50) * 0.12 : 0); return abs(u) < 1 && y > topo && y < 28 ? y - topo : null; };
    t.parte((x, y) => { const v = casco(x, y); if (v === null) return null; const tabua = Math.floor(v + abs(x - 34) * 0.05) % 5; return tabua === 4 ? 'k' : v < 5 ? 1 : v > 13 ? -1 : 0; }, 'ΓΔΛ'); // virado: as tábuas do casco para cima
    t.parte((x, y) => (casco(x, y) !== null && abs(y - 25.6) < 1.2 ? 1 : null), 'ΔΛk', { tinta: 'K' }); // borda
    t.parte(poligono([[38, 13], [43, 11], [48, 14], [46, 20], [41, 21], [37, 18]], 0), 'kKK', { tinta: 'K' }); for (const [a, b] of [[[41, 11], [42, 15]], [[46, 21], [45, 17]]]) t.parte(capsula(a, b, 0.9), 'ΔΛk'); // o rombo
    t.parte((x, y) => { const v = casco(x, y); return v !== null && v < 2.6 + sin(x * 0.5) * 1.3 + sin(x * 0.21) && x < 58 ? (v < 1.4 ? 1 : 0) : null; }, 'φχψ'); // neve na quilha
    t.parte((x, y) => { const d = Math.hypot((x - 34) / 33, (y - 28.6) / 4) + sin(x * 0.8) * 0.04; return d < 1 && y > 27 + sin(x * 0.6) * 0.8 ? (d > 0.86 ? 'Ш' : 'Щ') : null; }, VIDRO); // preso no lago
    return t.contornar().m;
  },
  // ── Forte dos Gigantes ── (tudo grande demais para quem está aqui)
  bancoGigante() {
    const t = new Tela(74, 44);
    const perna = (x, y, longe) => t.parte(poligono([[x - 4, y], [x + 4, y], [x + 6, y + 21], [x - 2, y + 21]], (px) => (px < x ? 1 : px > x + 3 ? -1 : 0)), longe ? 'Λkk' : 'ΔΛk', { tinta: 'K' });
    perna(20, 13, true); perna(60, 13, true);
    t.parte(capsula([16, 30], [58, 30], 1.6), 'ΛkK', { tinta: 'K' });
    perna(10, 17, false); perna(50, 17, false);
    t.parte(poligono([[4, 12], [14, 5], [70, 5], [61, 13]], (x, y) => (Math.floor(x * 0.5 + y * 1.4) % 9 === 0 ? -1 : (y - 5) / 8 < 0.5 ? 1 : 0)), 'ΓΔΛ', { tinta: 'K' }); // tampo
    t.parte(poligono([[4, 12], [61, 13], [61, 18], [4, 17]], (x) => (Math.floor(x / 7) % 4 === 1 ? -1 : 0)), 'ΔΛk', { tinta: 'K' }); t.parte(poligono([[61, 13], [70, 5], [70, 9.6], [61, 18]], -1), 'ΔΛk', { tinta: 'K' });
    for (let x = 12; x < 40; x++) { const y = 6 + sin(x * 0.4) * 1.2 + (x < 18 ? (18 - x) * 0.5 : 0); t.ponto(x, y, 'φ'); t.ponto(x, y + 1, 'φ'); t.ponto(x + 2, y + 2, 'χ'); } // neve no tampo
    monte(t, 12, 39.4, 11, 4); monte(t, 54, 39.6, 14, 3.6);
    return t.contornar().m;
  },
  canecaGigante() {
    const t = new Tela(46, 40);
    t.parte((x, y) => { const d = Math.hypot((x - 35) / 8, (y - 20) / 9.4); return d < 1 && d > 0.56 ? (y < 18 ? 1 : 0) : null; }, 'χψδ', { tinta: 'K' }); // asa
    t.parte((x, y) => (abs(x - 19) < 13.6 - (y - 8) * 0.05 && y > 8 && y < 35 - ((x - 19) / 13.6) ** 2 * 3 ? (Math.floor(x - 5) % 7 === 0 ? -1 : x < 12 ? 1 : x > 26 ? -1 : 0) : null), 'ΓΔΛ', { tinta: 'K' });
    for (const y of [13, 28]) t.parte((px, py) => { const c = y + (1 - ((px - 19) / 13.6) ** 2) * 2.6; return abs(px - 19) < 13.8 && abs(py - c) < 1.8 ? (px < 12 ? 1 : px > 26 ? -1 : 0) : null; }, 'φχψ', { tinta: 'K' }); // aros
    t.parte(elipse(19, 8, 13.6, 4.4), 'ψδδ', { tinta: 'K' }); t.parte(elipse(19, 8.6, 11, 3), 'ЩЭЦ', { cortes: [0.3, -0.5] }); // a bebida congelou
    for (const [x, y] of [[12, 8], [13, 8], [20, 9], [21, 9], [25, 8]]) t.ponto(x, y, 'Ш');
    monte(t, 18, 36, 17, 3.4);
    return t.contornar().m;
  },
  correnteGrossa() {
    const t = new Tela(78, 26);
    for (const de of [1, 0]) for (let i = de; i < 7; i += 2) { // elos deitados e de pé, um dentro do outro
      const x = 10 + i * 9.6; const y = 13 + sin(i * 1.1) * 4; const g = cos(i * 1.1) * 0.35; const c = cos(g); const s = sin(g);
      t.parte((px, py) => { const u = (px - x) * c + (py - y) * s; const v = (py - y) * c - (px - x) * s; const d = Math.hypot(u / 8.4, v / 6.2); return de ? (abs(u) < 7.4 && abs(v) < 2 ? (v < -0.4 ? 1 : 0) : null) : d < 1 && Math.hypot(u / 4.4, v / 2.6) > 1 ? (v < -1.4 ? 1 : v > 2.4 ? -1 : 0) : null; }, 'χψδ', { tinta: 'K' });
      if (!de) for (const k of [-3, -2, -1, 0, 1]) t.ponto(x + k, y - 5 + (k < -2 ? 1 : 0), 'φ');
    }
    for (const [x, y] of [[14, 17], [52, 10]]) if (t.m[y][x] !== '.') t.ponto(x, y, 'λ');
    return t.contornar().m;
  },
  portaCaida() {
    const t = new Tela(84, 46);
    const em = (u, v) => [8 + u * 58 + v * 14, 8 + v * 27 - u * 3]; // deitada no chão, vista de cima
    t.parte(poligono([em(0, 0), em(1, 0), em(1, 1), em(0.94, 1.02), em(0.9, 0.9), em(0.8, 1.04), em(0, 1)], (x, y) => { const v = (y - 8 + ((x - 8) / 58) * 3) / 27; const k = (v * 5) % 1; return k < 0.12 ? -1 : (Math.floor(v * 5) + Math.floor(x / 17)) % 2 ? 0 : 1; }), 'ΔΛk', { tinta: 'K' });
    for (const u of [0.17, 0.72]) { t.parte(capsula(em(u, -0.02), em(u, 1), 2.6), 'χψδ', { tinta: 'K' }); for (const v of [0.12, 0.5, 0.86]) t.ponto(...em(u, v), 'φ'); }
    t.parte((x, y) => { const [a, b] = em(0.47, 0.5); const d = Math.hypot((x - a) / 1.3, y - b); return d < 5.4 && d > 3 ? (y < b ? 1 : 0) : null; }, 'χψδ', { tinta: 'K' }); // argola
    t.parte(poligono([em(0, 1), em(0.8, 1.04), em(0.8, 1.16), em(0, 1.12)], 0), 'Λkk', { tinta: 'K' });
    monte(t, 20, 41, 17, 5); monte(t, 72, 36, 11, 5);
    for (let i = 0; i < 16; i++) { const [x, y] = em(0.24 + i * 0.026, 0.1 + sin(i * 0.8) * 0.05); t.ponto(x, y, 'φ'); t.ponto(x, y + 1, 'χ'); }
    return t.contornar().m;
  },
  lancaGigante() { // do tamanho de uma árvore, fincada e tombada
    const t = new Tela(104, 40);
    t.parte(capsula([10, 32], [76, 13], 2.5), 'ΓΔΛ', { tinta: 'K' });
    for (const k of [0.16, 0.3, 0.78, 0.86]) { const p = [10 + 66 * k, 32 - 19 * k]; t.parte(capsula([p[0] - 1.6, p[1] - 3.2], [p[0] + 1.6, p[1] + 3.2], 1.5), 'κλN', { tinta: 'K' }); }
    t.parte(poligono([[73, 8.4], [84, 4], [100, 5.6], [86, 14], [77, 18.4]], (x, y) => (y < 13 - (x - 74) * 0.24 ? 1 : 0)), 'φχψ', { tinta: 'K' }); t.parte(capsula([76, 13], [94, 7.4], 0.6), 'ψψψ');
    t.parte(poligono([[66, 17], [74, 15], [72, 27], [68, 24], [65, 30], [62, 21]], (x) => (Math.floor(x) % 4 ? 0 : -1)), 'ИЙЦ', { tinta: 'K' }); // flâmula, sem cor de herói
    monte(t, 14, 35.6, 14, 6); monte(t, 40, 28, 8, 2.4);
    return t.contornar().m;
  },
  pilhaDePedras() { // munição da muralha
    const t = new Tela(48, 36);
    for (const [x, y, r] of [[10, 26, 8], [38, 27, 7.4], [24, 27, 8.4], [17, 16, 7.4], [31, 16.6, 7.6], [24, 8, 6.4]]) {
      t.parte(poligono([0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9 + x; const k = r * (0.94 + sin(i * 3 + x) * 0.08); return [x + cos(a) * k, y + sin(a) * k * 0.94]; }), (px, py) => { const v = (x - px) * 0.5 + (y - py) * 0.87; return v > r * 0.35 ? 1 : v > -r * 0.4 ? 0 : -1; }), PEDRA, { tinta: 'K' });
      t.parte((px, py) => (Math.hypot(px - x + 1, (py - y + r * 0.7) * 1.9) < r * 0.56 ? 0 : null), 'φφφ');
    }
    monte(t, 10, 33.4, 8, 3); monte(t, 37, 33.6, 8.4, 3);
    return t.contornar().m;
  },
  // ── Ninho do Dragão ──
  galhada() {
    const t = new Tela(62, 28);
    for (let i = 0; i < 16; i++) { const k = i / 15; const x = 13 + k * 36; const y = 20 - sin(k * 3.1) * 7 + (i % 3) * 2.4; const g = (i % 2 ? -0.4 : 0.34) + (k - 0.5) * 1.2; const l = 7 + (i % 4) * 2.2; t.parte(capsula([x - cos(g) * l, y - sin(g) * l * 0.5], [x + cos(g) * l, y + sin(g) * l * 0.5], 1.7, 0.8), i % 3 === 0 ? 'ΓΔΛ' : 'ΔΛk', { tinta: 'K' }); }
    monte(t, 12, 25, 10, 3); monte(t, 48, 25, 11, 3.4);
    return t.contornar().m;
  },
  cascaPartida() {
    const t = new Tela(44, 32);
    t.parte((x, y) => { const u = (x - 19) / 13; const v = (y - 18) / 11.4; if (u * u + v * v > 1 || y < 13 + abs(((x * 0.36) % 2) - 1) * 6) return null; return u < -0.35 ? 1 : u > 0.4 || v > 0.62 ? -1 : 0; }, 'ШЩЭ', { tinta: 'K' });
    t.parte((x, y) => { const d = Math.hypot((x - 19) / 11, (y - 15.6) / 4.4); return d < 1 && y > 13 + abs(((x * 0.36) % 2) - 1) * 6 - 3 && y < 18 ? 0 : null; }, 'ЭЭЦ');
    for (const [x, y] of [[12, 22], [15, 25], [20, 21], [24, 24], [27, 20]]) { t.ponto(x, y, 'Э'); t.ponto(x + 1, y + 1, 'Э'); }
    t.parte(poligono([[32, 27], [35, 19], [41, 22], [39, 28]], (x) => (x < 36 ? 1 : 0)), 'ШЩЭ', { tinta: 'K' }); t.parte(poligono([[2, 28], [4, 23], [8, 27]], 0), 'ШЩЭ', { tinta: 'K' });
    monte(t, 20, 29.4, 14, 2.6);
    return t.contornar().m;
  },
  ossoGrande() {
    const t = new Tela(70, 26);
    for (const [x, y] of [[9, 13], [8, 20], [60, 6.6], [62, 13]]) t.parte(elipse(x, y, 5.6, 5), 'ДЖΔ', { tinta: 'K' });
    t.parte(capsula([10, 17], [60, 10], 4), 'ДЖΔ', { tinta: 'K', cortes: [0.2, -0.4] });
    for (const [a, b] of [[[24, 12], [28, 16]], [[28, 16], [27, 20]], [[42, 8], [45, 13]]]) t.parte(capsula(a, b, 0.6), 'ΔΔΔ');
    for (let i = 0; i < 18; i++) { t.ponto(22 + i * 1.7, 11.4 - i * 0.27, 'φ'); if (i % 3) t.ponto(22 + i * 1.7, 12.4 - i * 0.27, 'φ'); }
    monte(t, 14, 23.6, 13, 2.6);
    return t.contornar().m;
  },
  costelas() { // o que um dragão comeu inteiro
    const t = new Tela(66, 46);
    t.parte(capsula([6, 37], [60, 31], 2.4), 'ДЖΔ', { tinta: 'K' });
    for (let i = 0; i < 5; i++) { const x = 13 + i * 10; const l = 26 - abs(i - 1.6) * 4.6; let p = [x, 36 - i * 0.7]; for (let k = 1; k <= 6; k++) { const q = [x + 3 + sin(k * 0.44) * 8, 36 - i * 0.7 - l * sin(k * 0.27)]; if (i !== 3 || k < 4) t.parte(capsula(p, q, 2.4 - k * 0.24, 2.2 - k * 0.24), 'ДЖΔ', { tinta: k === 1 ? 'K' : null }); p = q; } }
    for (const [x, y] of [[22, 14], [23, 13], [32, 12], [33, 12], [53, 20]]) t.ponto(x, y, 'φ');
    monte(t, 14, 42, 13, 4.6); monte(t, 46, 41, 17, 5);
    return t.contornar().m;
  },
  escamaCravada() {
    const t = new Tela(28, 36);
    t.parte(poligono([[16, 3], [23, 12], [21, 26], [15, 32], [8, 24], [9, 11]], (x, y) => (x < 13 + (y - 18) * 0.06 ? 1 : x < 18 ? 0 : -1)), 'φχИ', { tinta: 'K' });
    t.parte(capsula([16, 6], [15, 28], 0.7), 'ψψψ'); for (const [x, y] of [[11, 14], [12, 15], [19, 18], [18, 19]]) t.ponto(x, y, 'ψ');
    monte(t, 14, 32.6, 12, 5);
    return t.contornar().m;
  },
  // ── Oficina dos Autômatos: o que as esteiras deixaram cair ──
  engrenagemCaida() {
    const t = new Tela(36, 26); const [cx, cy] = [17, 14];
    const roda = (r, dentes, alto) => (x, y) => { const dx = x - cx; const dy = (y - cy) / 0.62; const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); return d < r + (sin(a * dentes) > 0 ? alto : 0) && d > 4 ? (dx + dy < -5 ? 1 : dx + dy > 8 ? -1 : 0) : null; };
    t.parte((x, y) => roda(12, 9, 3)(x, y - 3), '00K'); t.parte(roda(12, 9, 3), '790', { tinta: 'K' });
    t.parte((x, y) => { const d = Math.hypot(x - cx, (y - cy) / 0.62); return d < 8.4 && d > 6.8 ? 0 : null; }, '000');
    return t.contornar().m;
  },
  caixoteDePecas() {
    const t = new Tela(32, 28);
    for (const [x, y, r] of [[9, 9, 3.4], [16, 7, 4], [23, 9, 3.2]]) t.parte((px, py) => { const d = Math.hypot(px - x, py - y); return d < r && d > 1.2 ? (px + py < x + y - 1 ? 1 : 0) : null; }, '790', { tinta: 'K' });
    t.parte((x, y) => (abs(x - 16) < 13 && y > 10 && y < 25 ? ((y - 10) % 5 < 1.1 ? -1 : x < 8 ? 1 : 0) : null), 'κλΛ', { tinta: 'K' });
    for (const s of [-1, 1]) t.parte((x, y) => (abs(x - 16 - s * 11) < 1.9 && y > 9 && y < 25.4 ? (s < 0 ? 1 : 0) : null), 'χψδ', { tinta: 'K' });
    return t.contornar().m;
  },
  canoPartido() {
    const t = new Tela(40, 18);
    t.parte((x, y) => (x > 3 && x < 25 + sin(y * 2) * 2 && abs(y - 9) < 4.2 ? (y < 7 ? 1 : y > 11 ? -1 : 0) : null), 'χψδ', { tinta: 'K' });
    t.parte((x, y) => (abs(x - 7) < 2 && abs(y - 9) < 6 ? (y < 6 ? 1 : y > 12 ? -1 : 0) : null), 'χψδ', { tinta: 'K' });
    t.parte(capsula([30, 12], [36, 10], 3), 'χψδ', { tinta: 'K' }); t.parte(elipse(26, 9, 1.4, 3), 'δδδ');
    return t.contornar().m;
  },
  automatoParado() { // desmontado, com o olho apagado
    const t = new Tela(34, 28);
    t.parte((x, y) => (abs(x - 15) < 8 && y > 12 && y < 24 ? (x < 10 ? 1 : x > 19 ? -1 : 0) : null), '790', { tinta: 'K' });
    t.parte(elipse(19, 9, 6, 5.4, 0.4), '790', { tinta: 'K' }); t.parte(elipse(21, 9.4, 2.6, 2.6), 'ψψδ', { tinta: 'K' }); t.ponto(20, 8, 'χ');
    t.parte(capsula([5, 20], [3, 25], 1.8), 'χψδ', { tinta: 'K' }); t.parte(capsula([25, 23], [31, 25], 1.8), 'χψδ', { tinta: 'K' });
    for (let i = 0; i < 4; i++) t.ponto(10 + i * 3, 18, '9');
    return t.contornar().m;
  },
  // ── Coração do Vulcão ──
  vidroNegro() { // lascas de obsidiana, com o reflexo só na quina
    const t = new Tela(36, 34);
    const lasca = (pts, meio, tinta = 'K') => t.parte(poligono(pts, (x, y) => (x < meio - 1.4 + (y - 16) * 0.1 ? 1 : x < meio + 1 ? 0 : -1)), 'էըթ', { tinta });
    lasca([[20, 9], [25, 14], [27, 28], [19, 28]], 22); lasca([[9, 14], [14, 18], [14, 29], [6, 29]], 10); lasca([[15, 2], [20, 10], [21, 30], [11, 30], [12, 10]], 16);
    for (const [x, y] of [[13, 13], [13, 14], [14, 11], [14, 12], [8, 19], [8, 20], [21, 15], [21, 16]]) t.ponto(x, y, 'զ');
    t.parte(capsula([26, 29], [31, 28], 1.8), 'էըթ', { tinta: 'K' }); t.parte(capsula([3, 30], [7, 30.6], 1.3), 'էըթ', { tinta: 'K' });
    return t.contornar().m;
  },
  fumarola() { // um monte de cinza com a boca ainda quente
    const t = new Tela(40, 24);
    t.parte((x, y) => { const k = abs(x - 20) / 17; const topo = 21 - 15 * (1 - k) ** 0.8 + sin(x * 1.1) * 0.7; return k < 1 && y > max(topo, 7) && y < 21.6 ? (x + y * 0.4 < 20 ? (y < topo + 3 ? 1 : 0) : x > 28 ? -1 : 0) : null; }, 'էըթ', { tinta: 'K' });
    t.parte(elipse(20, 8, 4.6, 1.8), 'եեե', { tinta: 'K' }); t.parte(elipse(20, 8.3, 2.8, 0.9), 'դդդ'); t.ponto(19, 8, 'գ'); t.ponto(20, 8, 'գ');
    for (const [x, y] of [[17, 11], [16, 13], [17, 14], [24, 12], [25, 14], [25, 15], [24, 17]]) t.ponto(x, y, 'ե');
    return t.contornar().m;
  },
  lavaEscorrida() { // pingou do teto, uma gota em cima da outra
    const t = new Tela(28, 38);
    for (const [x, y, a, b] of [[14, 32, 10, 3.6], [13.4, 27, 7.4, 3.6], [14.4, 22, 5.6, 3.8], [13.6, 16.6, 4, 4], [14.2, 11, 2.8, 4.2], [14, 6.4, 1.6, 3.4]]) t.parte(elipse(x, y, a, b), 'էըթ', { tinta: 'K' });
    for (const [x, y] of [[14, 24], [15, 24], [13, 29], [14, 29], [15, 29], [14, 19]]) t.ponto(x, y, 'ե'); t.ponto(14, 29, 'դ');
    return t.contornar().m;
  },
  penaNegra() { // grande demais para qualquer pássaro que você conheça
    const t = new Tela(46, 22);
    t.parte((x, y) => { const u = (x - 4) / 37; if (u < 0 || u > 1) return null; const meio = 15 - sin(u * 2.4) * 7; const l = sin(Math.min(1, u * 1.15 + 0.1) * Math.PI) * 4.6 + 0.4; const d = y - meio; return abs(d) < l && !(Math.floor(x + d * 1.4) % 9 === 0 && abs(d) > l * 0.45) ? (d < -0.6 ? 1 : d < 1 ? 0 : -1) : null; }, 'ըթX', { tinta: 'K' });
    for (let i = 0; i < 19; i++) { const u = i / 18; t.ponto(Math.round(4 + u * 37), Math.round(15 - sin(u * 2.4) * 7), i > 13 ? 'դ' : 'է'); }
    t.ponto(41, 10, 'գ'); t.ponto(40, 9, 'գ');
    return t.contornar().m;
  },
};

/** Quais enfeites aparecem em cada andar; repetir um deixa ele mais comum. */
export const ENFEITES_DO_ANDAR = { // os de minas e rio são desenhados em forja.js, na folha dos bichos deles
  masmorra: ['ossos', 'ossos', 'entulho', 'entulho', 'grade', 'corrente', 'pilar', 'braseiro'],
  floresta: ['samambaia', 'samambaia', 'samambaia', 'flores', 'cogumelos', 'tronco', 'toco', 'menir', 'teia'],
  cripta: ['lapide', 'lapide', 'lapide', 'cranios', 'cranios', 'velas', 'sarcofago', 'estatua', 'corrente', 'grade'],
  espelhos: ['espelho', 'espelho', 'espelhoRachado', 'espelhoRachado', 'moldura', 'cacos', 'cacos', 'coluna', 'cortina'],
  gruta: ['estalagmite', 'estalagmite', 'estalagmite', 'estalagmite', 'ossadaNoGelo', 'ossadaNoGelo', 'treno', 'mochila'],
  lago: ['bolhas', 'bolhas', 'bolhas', 'bolhas', 'peixesParados', 'peixesParados', 'remo', 'barco'],
  forte: ['bancoGigante', 'canecaGigante', 'correnteGrossa', 'correnteGrossa', 'portaCaida', 'lancaGigante', 'pilhaDePedras', 'pilhaDePedras'],
  ninho: ['galhada', 'galhada', 'galhada', 'cascaPartida', 'cascaPartida', 'ossoGrande', 'costelas', 'escamaCravada'],
  minas: ['cristaisDaMina', 'cristaisDaMina', 'cristaisDaMina', 'picareta', 'picareta', 'lampiao', 'escora', 'carrinhoTombado'],
  rio: ['basaltoQuebrado', 'basaltoQuebrado', 'basaltoQuebrado', 'basaltoQuebrado', 'pedraComBrasa', 'pedraComBrasa', 'pedraComBrasa', 'cranioDeLagarto'],
  oficina: ['engrenagemCaida', 'engrenagemCaida', 'engrenagemCaida', 'caixoteDePecas', 'caixoteDePecas', 'canoPartido', 'canoPartido', 'automatoParado'],
  vulcao: ['vidroNegro', 'vidroNegro', 'vidroNegro', 'fumarola', 'fumarola', 'lavaEscorrida', 'lavaEscorrida', 'penaNegra'],
};

export const quadrosDosEnfeites = () => Object.fromEntries(Object.entries(DESENHOS).map(([nome, desenhar]) => [`chao_${nome}`, desenhar()]));
