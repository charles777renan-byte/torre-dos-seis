// Efeitos de Setsu: o martelo de gelo, o Bloco Eterno e o que as três peças dela põem em campo.
// Todo gelo daqui leva contorno escuro: nos andares 5 a 8 o chão é neve, e branco sobre branco some.
import { PALETA as P } from './paleta.js';
import { Tela, capsula, contornado, elipse, poligono, sombrear } from './boneco.js';
import { folha } from './efeitosDePoder.js';

const { sin, cos, abs, floor, round, max, min, hypot, atan2, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const acaso = (n) => mod(sin(n * 12.9898) * 43758.5453, 1);

/** Do claro ao escuro: w i I J e, e K no contorno. As minúsculas do fim são translúcidas: só o Bloco Eterno usa. */
const TINTA = { w: P.w, i: P.i, I: P.I, J: P.J, e: '#24599c', K: '#12203e', _: P._, a: '#b4e6ff50', d: '#4d9edc5c', b: '#eafaffb4', c: '#c4ecff80' };

/** Pinta uma folha quadro a quadro numa Tela de letras. t.sombra: [x, y, rx, ry]. t.fios: traços finos no chão, que não levam contorno. */
function gelo(cena, nome, quadros, l, a, montar) {
  const telas = Array.from({ length: quadros }, (_, q) => {
    const t = Object.assign(new Tela(l, a), { sombra: null, fios: [] });
    montar(t, q);
    const m = contornado(t.m);
    for (const [x, y] of t.fios) if (m[y]?.[x] === '.') m[y][x] = 'e';
    return t.sombra ? sombrear(m, ...t.sombra) : m;
  });
  folha(cena, nome, quadros, l, a, (q, dx, dy) => TINTA[telas[q][floor(dy + a / 2)][floor(dx + l / 2)]]);
}

/** Traço de um ponto de largura (ou dois, se grosso) que fica por baixo de tudo. */
function fio(t, [x0, y0], [x1, y1], grosso = false) {
  const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
  for (let i = 0; i <= n; i++) { const x = round(x0 + ((x1 - x0) * i) / n); const y = round(y0 + ((y1 - y0) * i) / n); t.fios.push([x, y]); if (grosso) t.fios.push([x + 1, y], [x, y + 1]); }
}

const TINTO = { tinta: 'K' };

/** Cristal em pé: ang 0 aponta para cima. Face clara à esquerda, escura à direita. */
function cristal(t, x, y, ang, alto, larg) {
  const [ex, ey] = [sin(ang), -cos(ang)];
  const em = (u, v) => [x + ex * u * alto - ey * v * larg, y + ey * u * alto + ex * v * larg];
  t.parte(poligono([em(0, -0.42), em(0.66, -0.5), em(1, -0.06), em(0.56, 0.5), em(0, 0.42)], (px, py) => {
    const v = ((py - y) * ex - (px - x) * ey) / larg; const u = ((px - x) * ex + (py - y) * ey) / alto;
    return v < -0.2 ? (u > 0.3 ? 'w' : 'i') : v < 0.1 ? 'I' : u > 0.62 ? 'I' : u > 0.14 ? 'J' : 'e';
  }), '', TINTO);
}

/** Lasca solta, de quatro lados desiguais. A luz fica em cima mesmo quando ela gira. */
function lasca(t, x, y, r, giro) {
  const p = (a, k) => [x + cos(a + giro) * r * k, y + sin(a + giro) * r * k];
  t.parte(poligono([p(0, 1.15), p(1.4, 0.72), p(2.9, 1), p(4.5, 0.62)], (px, py) => { const v = ((x - px) * 0.5 + (y - py) * 0.87) / r; return v > 0.12 ? 'w' : v > -0.24 ? 'I' : 'J'; }), '', TINTO);
}

/** Clarão de pontas desiguais. achata: 1 é redondo; menos que isso, deitado no chão. */
function clarao(t, cx, cy, R, r, n, giro, achata = 1, tons = 'wiIJ') {
  t.parte(Object.assign((x, y) => {
    const dx = x - cx; const dy = (y - cy) / achata; const a = mod(atan2(dy, dx) / TAU + giro, 1) * n;
    const bico = (1 - abs((a % 1) - 0.5) * 2) ** 1.7 * (0.72 + acaso(floor(a) + n) * 0.28);
    const f = hypot(dx, dy) / (r + (R - r) * bico);
    return f > 1 ? null : f < 0.52 ? tons[0] : f < 0.72 ? tons[1] : f < 0.88 ? tons[2] : tons[3];
  }, { caixa: [cx - R, cy - R * achata, cx + R, cy + R * achata] }), '', TINTO);
}

/** Nuvem de neve: bolas [x, y, raio] fundidas num corpo só, claras em cima e azuis embaixo. */
function nuvem(t, bolas) {
  if (!bolas.length) return;
  const caixa = [min(...bolas.map((b) => b[0] - b[2])), min(...bolas.map((b) => b[1] - b[2])), max(...bolas.map((b) => b[0] + b[2])), max(...bolas.map((b) => b[1] + b[2]))];
  const meio = (caixa[1] + caixa[3]) / 2; const meia = (caixa[3] - caixa[1]) / 2;
  t.parte(Object.assign((x, y) => {
    let alto = 0; let luz = 0;
    for (const [bx, by, r] of bolas) { const dx = x - bx; const dy = y - by; const h = r * r - dx * dx - dy * dy; if (h > 0 && Math.sqrt(h) > alto) { alto = Math.sqrt(h); luz = ((dy * 0.95 + dx * 0.3) / r) * 0.62 + ((y - meio) / meia) * 0.38; } }
    return alto ? (luz > 0.62 ? 'J' : luz > 0.36 ? 'I' : luz > 0.06 ? 'i' : 'w') : null;
  }, { caixa }), '', TINTO);
}

/** Tufos em roda, cada um de um tamanho e com folga entre eles. Devolve listas de bolas, as de trás primeiro. */
function tufos(cx, cy, d, n, r, achata, fase, falta = 0) {
  return Array.from({ length: n }, (_, i) => {
    if (acaso(i * 7 + fase * 10) < falta) return null;
    const a = ((i + acaso(i + fase) * 0.6) / n) * TAU + fase; const k = d * (0.82 + acaso(i + 30 + fase) * 0.18); const e = r * (0.7 + acaso(i + 60 + fase) * 0.5); const [x, y] = [cx + cos(a) * k, cy + sin(a) * k * achata];
    return [[x, y - e * 0.2, e], [x - e * (0.7 + acaso(i) * 0.4), y + e * 0.22, e * 0.68], [x + e * (0.8 + acaso(i + 3) * 0.3), y + e * 0.16, e * 0.58]];
  }).filter(Boolean).sort((a, b) => a[0][1] - b[0][1]);
}

/** Parte um desenho pronto em cacos: cada ponto anda com a semente mais perto. mover(i, x, y) → [dx, dy, raio que sobra]. */
function partir(t, sementes, mover, fresta = 1.6) {
  const novo = t.m.map((l) => l.map(() => '.'));
  const vai = sementes.map(([x, y], i) => mover(i, x, y));
  for (let y = 0; y < t.a; y++) for (let x = 0; x < t.l; x++) {
    const c = t.m[y][x]; if (c === '.') continue;
    let i = 0; let perto = 1e9; let outro = 1e9;
    for (let k = 0; k < sementes.length; k++) { const d = hypot(x - sementes[k][0], y - sementes[k][1]); if (d < perto) { outro = perto; perto = d; i = k; } else if (d < outro) outro = d; }
    if (outro - perto < fresta || perto > vai[i][2]) continue;
    const nx = round(x + vai[i][0]); const ny = round(y + vai[i][1]);
    if (novo[ny]?.[nx] !== undefined) novo[ny][nx] = c;
  }
  t.m = novo;
}

// ---------------------------------------------------------------- O martelo

/** Onde o chão racha, em radianos, e até onde vai cada lado de cada placa: nenhuma é igual à vizinha. */
const CORTES = [0.12, 0.8, 1.42, 2.2, 2.92, 3.55, 4.12, 4.95, 5.6];
/** Uma volta de placas de gelo arrancadas, com a borda de fora levantada e grossura embaixo. */
function placas(t, cx, cy, { de, ate, ergue, falta = 0, fresta = 0.05, tons = ['wi', 'iI', 'wI'], vira = 0 }) {
  const n = CORTES.length; const ordem = CORTES.map((a, i) => i).sort((a, b) => sin(CORTES[a]) - sin(CORTES[b])); // as de trás primeiro
  for (const i of ordem) {
    if (acaso(i + 31) < falta) continue;
    const a0 = CORTES[i] + vira + fresta; const a1 = CORTES[(i + 1) % n] + (i === n - 1 ? TAU : 0) + vira - fresta; const meio = a0 + (a1 - a0) * (0.3 + acaso(i + 2) * 0.4);
    const r = [0.8, 0.9, 0.76].map((k, j) => ate * (k + acaso(i * 3 + j) * 0.2)); const z = ergue * (0.55 + acaso(i + 50) * 0.6);
    const em = (a, k, h) => [cx + cos(a) * k, cy + sin(a) * k * 0.62 - h];
    const forma = [em(a0, de, 0), em(a0, r[0], z * 0.8), em(meio, r[1], z), em(a1, r[2], z * 0.7), em(a1, de * 1.08, 0)];
    t.parte(poligono(forma.map(([x, y], k) => [x, y + (k % 4 ? 3.4 : 2)])), 'eee', TINTO); // a grossura da placa
    const luz = -cos(meio) * 0.5 - sin(meio) * 0.87; const [claro, escuro] = tons[luz > 0.4 ? 1 : luz > -0.45 ? 2 : 0];
    const c = cos(meio + 0.5); const s = sin(meio + 0.5); // a quina que corre pela placa não aponta para o meio: é pedra lascada, não pétala
    t.parte(poligono(forma, (x, y) => ((x - cx) * c + ((y - cy) / 0.62) * s > (de + ate) * 0.47 ? claro : escuro)), '', TINTO);
  }
}

/** Rachaduras no chão, que quebram uma vez no caminho. */
function rachas(t, cx, cy, de, ate, n, some = 0) {
  for (let i = 0; i < n; i++) {
    if (acaso(i + 77) < some) continue;
    const a = ((i + acaso(i + 3) * 0.6) / n) * TAU; const b = a + (acaso(i + 9) - 0.5) * 0.8; const r = ate * (0.7 + acaso(i + 13) * 0.3); const m = de + (r - de) * 0.5;
    const em = (g, k) => [cx + cos(g) * k, cy + sin(g) * k * 0.62];
    fio(t, em(a, de), em(a, m), true); fio(t, em(a, m), em(b, r)); fio(t, em(a, m), em(a - (b - a), m + (r - m) * 0.6));
  }
}

function martelada(cena) {
  const [CX, CY] = [52, 38];
  // Cristais que saltam da borda: [ângulo no chão, altura, largura]
  const SALTAM = [[3.45, 17, 8], [4.3, 20, 9], [5.25, 18, 8], [5.95, 14, 7], [2.75, 14, 7], [0.3, 13, 7], [1.1, 12, 7], [2.05, 12, 7]];
  gelo(cena, 'martelada_gelo', 6, 104, 72, (t, q) => {
    if (q === 0) { clarao(t, CX, CY, 47, 22, 9, 0.03, 0.62, 'wwiJ'); return; } // o peso chega: tudo branco, chapado
    rachas(t, CX, CY, [0, 6, 4, 3, 5, 12][q], [0, 40, 46, 46, 42, 36][q], 8, [0, 0, 0, 0, 0.3, 0.62][q]);
    if (q === 1 || q === 2) for (const l of [-1, 1]) nuvem(t, [[CX + l * (34 + q * 4), CY + 7, 6 - q], [CX + l * (38 + q * 2.6), CY + 5, 7 - q], [CX + l * (30 + q * 3), CY + 12, 5.4 - q]]);
    if (q < 5) placas(t, CX, CY, { de: [0, 21, 24, 29, 35][q], ate: [0, 41, 44, 45, 44][q], ergue: [0, 4, 8, 6, 1][q], falta: [0, 0, 0, 0.3, 0.6][q], fresta: [0, 0.04, 0.08, 0.13, 0.2][q] });
    if (q < 4) placas(t, CX, CY + 1, { de: [0, 4, 5, 9][q], ate: [0, 21, 19, 17][q], ergue: [0, 0, -2, -2][q], falta: q === 3 ? 0.45 : 0, fresta: 0.09, vira: 0.35, tons: q === 1 ? ['iI', 'IJ', 'iJ'] : ['IJ', 'Je', 'IJ'] });
    if (q === 1) clarao(t, CX, CY, 21, 9, 7, 0.06, 0.62, 'wwiI');
    // Cristais que saltam e lascas: sobem até o quadro 3 e voltam
    SALTAM.forEach(([a, alto, larg], i) => {
      const fora = [0, 26, 31, 36, 39, 41][q]; const z = [0, 0, 7, 12, 8, 0][q] * (0.7 + acaso(i + 2) * 0.6); const x = CX + cos(a) * fora; const y = CY + sin(a) * fora * 0.62 - z;
      if (q < 3) cristal(t, x, y + 5, cos(a) * 0.62, alto * (q === 1 ? 1 : 0.86), larg);
      else if (q === 3 || i % 2 === 0) lasca(t, x, y, [0, 0, 0, 4.8, 3.6, 2.3][q], i * 1.9 + q * 0.9);
    });
  });
}

// Ponta que brota do chão, fica de pé e se quebra. O pé fica em y = 38.
function ponta(cena) {
  gelo(cena, 'ponta_gelo', 7, 26, 44, (t, q) => {
    const pe = 38; const alto = [9, 23, 35, 31, 31, 31, 31][q];
    if (q < 6) for (const [x, r] of [[-8, 2.4], [7.4, 2.7], [-4, 2], [4, 2.2]]) lasca(t, 13 + x * (q === 0 ? 0.6 : 1), pe + 1 + abs(x) * -0.12, r, x);
    if (q > 0) { cristal(t, 9, pe, -0.38, alto * 0.48, 6.4); cristal(t, 17.6, pe, 0.42, alto * 0.42, 6.4); }
    cristal(t, 13, pe + 1, 0.03, alto, q === 0 ? 8 : q === 2 ? 10 : 11);
    if (q > 0 && q < 4) t.parte(poligono([[11, pe + 1 - alto * 0.72], [12, pe + 1 - alto * 0.8], [11.6, pe - alto * 0.3], [10.6, pe - alto * 0.34]]), 'www');
    if (q > 3) partir(t, [[12, 11], [16, 17], [10, 20], [15, 27], [8, 31], [19, 33], [13, 37]], (i, x, y) => {
      const s = q - 3; const lado = max(-1.6, min(1.6, (x - 13) * 0.2)) * min(s, 2) + (i % 2 ? 1 : -1) * (s > 1 ? 1 : 0);
      return q === 4 ? [round(lado * 0.6), i === 0 ? -2 : 0, 99] : [lado, q === 5 ? (38 - y) * 0.22 - 2 : min(38 - y, (38 - y) * 0.8 + 1), [0, 0, 4.8, 2.9][s]];
    }, q === 4 ? 1.3 : 1.8);
  });
}

// ---------------------------------------------------------------- O Bloco Eterno

/**
 * Bloco de gelo visto de cima em ângulo: tampa, frente e lado direito, com a beirada lascada. oco: a frente e o lado deixam ver quem está dentro.
 * racha: 0 inteiro, 1 trincado, 2 quase abrindo. brilho: em que altura passa o reflexo (0 a 1).
 */
function bloco(t, cx, base, L, A, { oco = false, racha = 0, brilho = 0 }) {
  const e = (u, v) => [cx + u * L, base - v * A]; // u: -0,5 a 0,5. v: 0 no chão, 1 no alto
  const tom = (pontos, c) => t.parte(poligono(pontos.map((p) => e(...p))), c.repeat(3));
  const [A1, B1, C1, D1] = [[-0.46, 0.85], [-0.27, 0.99], [0.3, 1], [0.48, 0.88]]; // cantos da tampa: esquerda, fundo, fundo, direita
  const [E1, F1] = [[0.2, 0.815], [-0.4, 0.795]]; const G1 = [0.22, 0]; // quina de cá da tampa, e o pé dela
  const passo = (x, y) => mod(((x - cx) * 0.8 + (base - y)) / A - brilho, 1);
  const risco = (x, y) => { const p = passo(x, y); return p < 0.07 ? 1 : p > 0.115 && p < 0.145 ? 2 : 0; };
  t.parte(poligono([[-0.44, 0], [-0.5, 0.06], [-0.49, 0.72], F1, E1, G1].map((p) => e(...p)), (x, y) => { const k = risco(x, y); const v = (base - y) / A; return oco ? (k === 1 ? 'b' : k ? 'c' : 'a') : k ? 'w' : v > 0.4 ? 'i' : 'I'; }), '');
  t.parte(poligono([G1, E1, D1, [0.5, 0.7], [0.5, 0.07], [0.43, 0]].map((p) => e(...p)), (x, y) => (oco ? (risco(x, y) === 1 ? 'c' : 'd') : risco(x, y) === 1 ? 'I' : 'J')), '');
  tom([A1, B1, C1, D1, E1, F1], 'w'); tom([[0.02, 0.99], C1, D1, E1], 'i'); tom([A1, [-0.18, 0.92], [0.02, 0.81], F1], 'i'); // tampa
  // Beirada: lascas opacas em toda a volta, claras do lado da luz
  tom([[-0.5, 0.06], [-0.49, 0.72], A1, F1, [-0.42, 0.5], [-0.44, 0.2]], 'w'); tom([[-0.42, 0.5], [-0.41, 0.36], [-0.5, 0.3], [-0.5, 0.56]], 'i');
  tom([[-0.44, 0], [-0.5, 0.06], [-0.44, 0.2], [-0.36, 0.08], [-0.1, 0.06], G1, [0.22, 0]], 'J'); tom([[-0.44, 0], [-0.5, 0.06], [-0.44, 0.2], [-0.36, 0.08]], 'I');
  tom([[0.22, 0], [0.22, 0.09], [0.4, 0.09], [0.44, 0.24], [0.43, 0.52], [0.42, 0.72], D1, [0.5, 0.7], [0.5, 0.07], [0.43, 0]], 'e'); tom([[0.44, 0.24], [0.43, 0.52], [0.5, 0.6], [0.5, 0.3]], 'J');
  t.parte(capsula(e(...E1), e(...G1), 0.8), 'iii'); t.parte(capsula(e(...F1), e(...E1), 0.7), 'III'); t.parte(capsula(e(...E1), e(...D1), 0.7), 'III');
  const trinca = (...ps) => { for (let i = 1; i < ps.length; i++) { const [a, b] = [e(...ps[i - 1]), e(...ps[i])]; t.parte(capsula([a[0] + 1, a[1] + 1], [b[0] + 1, b[1] + 1], 0.6), 'www'); t.parte(capsula(a, b, 0.75), 'KKK'); } };
  if (racha) { trinca([0.3, 0.98], [0.18, 0.76], [0.26, 0.6], [0.06, 0.46]); trinca([-0.5, 0.36], [-0.32, 0.4], [-0.24, 0.3], [-0.1, 0.34]); }
  if (racha > 1) { trinca([0.06, 0.46], [-0.12, 0.6], [-0.08, 0.78], [-0.24, 0.95]); trinca([0.06, 0.46], [0.16, 0.26], [0.08, 0.12], [0.16, 0]); trinca([0.26, 0.6], [0.5, 0.5]); trinca([-0.24, 0.3], [-0.3, 0.12], [-0.42, 0.02]); }
}

const BASE = 51; // onde o bloco toca o chão, na folha de 56 de altura
function blocoEterno(cena) {
  gelo(cena, 'bloco_eterno', 4, 48, 56, (t, q) => {
    bloco(t, 24, BASE, 44, 48, { oco: true, racha: max(0, q - 1), brilho: [0.36, 0.66, 0.36, 0.66][q] });
    if (q > 1) for (const [x, y, r] of [[42, 8, 2.4], [6, 33, 2], [39, 28, 1.8], [10, 6, 2.2]].slice(0, q === 2 ? 2 : 4)) lasca(t, x, y, r, x);
    t.sombra = [24, BASE, 22, 4];
  });
  gelo(cena, 'bloco_menor', 2, 28, 30, (t, q) => {
    bloco(t, 14, 26, 23, 23, { brilho: q ? 0.62 : 0.32 });
    // O pano dela, amarrado em volta: sem ele, o bloco se confunde com quem congelou.
    t.parte(poligono([[2, 13], [14, 16], [25, 12], [25, 16], [14, 20], [2, 17]]), (x, y) => (y - abs(x - 14) * -0.2 > 18.5 ? 'R' : 'r'));
    t.parte(poligono(q ? [[4, 16], [0, 22], [3, 25], [8, 18]] : [[4, 16], [0, 19], [1, 24], [8, 18]]), (x) => (x < 3 ? 'R' : 'r'));
    t.sombra = [14, 26, 12, 3];
  });
}

function blocoEstoura(cena) {
  const [CX, CY] = [76, 64]; const N = 15;
  gelo(cena, 'bloco_estoura', 7, 152, 120, (t, q) => {
    if (q === 0) { clarao(t, CX, CY - 4, 46, 26, 9, 0.03, 0.9, 'wwiJ'); return; }
    rachas(t, CX, CY + 2, [0, 10, 8, 5, 5, 8, 12][q], [0, 50, 60, 62, 60, 56, 50][q], 10, [0, 0, 0, 0, 0.2, 0.45, 0.7][q]);
    if (q > 1) for (const l of tufos(CX, CY + 9, [0, 0, 49, 56, 58, 58, 57][q], 11, [0, 0, 9, 8.4, 6.4, 4.4, 2.6][q], 0.62, 0.3, [0, 0, 0, 0.12, 0.3, 0.5, 0.66][q])) nuvem(t, q > 4 ? l.slice(0, 1) : l); // geada que abre em roda e baixa
    if (q < 3) clarao(t, CX, CY, [0, 61, 48][q], [0, 33, 17][q], 11, 0.03 + q * 0.02, 0.84, q === 1 ? 'wwiJ' : 'wiIJ');
    // Os cacos do bloco: grandes, e cada um para o seu lado
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU + acaso(i) * 0.3; const v = 0.62 + acaso(i + 20) * 0.38; const d = [0, 36, 52, 61, 64, 63, 62][q] * v; const z = [0, 5, 14, 17, 9, 0, 0][q] * (0.5 + acaso(i + 8));
      const r = [0, 12, 12, 10, 7.4, 5, 3][q] * (0.55 + acaso(i + 40) * 0.6); if (q > 4 && i % 3 === 0) continue;
      const x = min(150 - r, max(2 + r, CX + cos(a) * d)); const y = max(3 + r, CY + sin(a) * d * 0.72 - z);
      if (i % 2 && q < 4) cristal(t, x - cos(a) * r, y - sin(a) * r, atan2(cos(a), -sin(a)), r * 2.2, r); else lasca(t, x, y, r, i * 1.7 + q * 0.8);
    }
  });
}

// ---------------------------------------------------------------- A bola de neve

function bolas(cena) {
  gelo(cena, 'bola_neve', 4, 44, 44, (t, q) => {
    t.parte(Object.assign((x, y) => {
      const dx = x - 22; const dy = y - 22; const r = hypot(dx, dy); const a = atan2(dy, dx); if (r > 19 + sin(a * 5 - q * PI / 4 * 5) * 0.5) return null;
      const risco = mod(a / PI - r * 0.052 - q / 4, 1); // duas voltas de caracol: meia volta em quatro quadros
      const luz = (-dx * 0.5 - dy * 0.87) / 19;
      if (r > 3 && r < 17.4 && risco < 0.13 - r * 0.002) return luz > 0 ? 'I' : 'J';
      return luz < -0.72 ? 'J' : luz < -0.44 ? 'I' : luz < -0.08 || (risco > 0.13 && risco < 0.22 && r > 4) ? 'i' : 'w';
    }, { caixa: [2, 2, 42, 42] }), '');
  });
  gelo(cena, 'bola_estoura', 6, 120, 96, (t, q) => {
    const [CX, CY] = [60, 50];
    if (q === 0) { clarao(t, CX, CY, 38, 27, 10, 0.05, 0.86, 'wwiI'); return; }
    if (q < 3) for (const l of tufos(CX, CY, [0, 29, 37][q], 12, [0, 12, 11][q], 0.8, 0.4)) nuvem(t, l);
    else for (const l of tufos(CX, CY, [42, 44, 45][q - 3], 12, [8.6, 5.8, 3.4][q - 3], 0.8, 0.4, [0.1, 0.3, 0.5][q - 3])) nuvem(t, q === 5 ? l.slice(0, 1) : l);
    if (q === 1) nuvem(t, [[CX, CY - 3, 17], [CX - 13, CY + 3, 12], [CX + 13, CY + 4, 12], [CX, CY + 9, 11]]);
    if (q === 2) for (const l of tufos(CX, CY, 19, 6, 8, 0.8, 0.9)) nuvem(t, l);
    if (q === 3) for (const l of tufos(CX, CY, 25, 6, 4.4, 0.8, 0.9, 0.3)) nuvem(t, l);
    // Flocos soltos que caem depois
    if (q > 1) for (let i = 0; i < 12; i++) { const a = i * 2.4; const d = 9 + i * 2.6; const y = CY + sin(a) * d * 0.8 - 6 + (q - 2) * 4; if (q < 5 || i % 2) t.parte(elipse(CX + cos(a) * d, y, q < 4 ? 1.7 : 1.2, q < 4 ? 1.7 : 1.2), 'www', TINTO); }
  });
}

// ---------------------------------------------------------------- O Gigante Branco

/**
 * Montanha com rosto. (x, y) é o meio do chão embaixo dele; giro tomba para a direita; vira de 0 (de frente) a 1 (de lado); e: tamanho.
 * respira: quanto os ombros sobem. Os olhos são brancos num rosto escuro, sem barba nem coroa: ele é amigo.
 */
function gigante(t, { x, y, giro = 0, vira = 0, e = 1, respira = 0, bracos = 0 }) {
  const c = cos(giro); const s = sin(giro); const largo = e * (1 - vira * 0.34);
  const em = (u, v) => [x + u * largo * c - v * e * s, y + u * largo * s + v * e * c];
  const faces = (pontos, tom) => t.parte(poligono(pontos.map((p) => em(...p))), tom.repeat(3));
  const cheio = (pontos, tom) => t.parte(poligono(pontos.map((p) => em(...p))), tom.repeat(3), TINTO);
  const alto = -respira;
  // Braços: colunas de gelo que chegam ao chão
  for (const l of [1, -1]) {
    const o = (u, v) => [l * u + (l > 0 ? vira * -10 : vira * 8), v]; const sobe = bracos * 40;
    cheio([o(30, -62), o(54, -62 + alto), o(54, -34 - sobe * 0.6), o(50, -16 - sobe), o(33, -16 - sobe), o(29, -36 - sobe * 0.5)], l < 0 ? 'I' : 'J');
    faces([o(l < 0 ? 54 : 38, -60), o(l < 0 ? 45 : 30, -60), o(l < 0 ? 44 : 33, -20 - sobe), o(l < 0 ? 50 : 36, -18 - sobe)], l < 0 ? 'i' : 'I');
    cheio([o(29, -22 - sobe), o(40, -26 - sobe), o(53, -23 - sobe), o(56, -8 - sobe), o(49, 1 - sobe), o(33, 1 - sobe), o(27, -8 - sobe)], l < 0 ? 'I' : 'J'); // punho
    faces([o(31, -20 - sobe), o(40, -24 - sobe), o(51, -21 - sobe), o(49, -14 - sobe), o(33, -13 - sobe)], l < 0 ? 'w' : 'i');
    for (const k of [36, 42.5, 48.6]) t.parte(capsula(em(...o(k, -9 - sobe)), em(...o(k, 0 - sobe)), 0.7 * e), 'eee');
  }
  // Tronco facetado
  cheio([[-32, -70 + alto], [32, -70 + alto], [30, -34], [21, 2], [-21, 2], [-30, -34]], 'I');
  faces([[-29, -34], [-12, -30], [-9, 2], [-21, 2]], 'J'); faces([[-4, -58], [16, -52], [9, -28], [-12, -30]], 'i');
  faces([[32, -70 + alto], [16, -52], [9, -28], [30, -34]], 'J'); faces([[30, -34], [9, -28], [7, 2], [21, 2]], 'e'); faces([[-12, -30], [9, -28], [7, 2], [-9, 2]], 'I');
  for (const [a, b] of [[[-4, -58], [-12, -30]], [[16, -52], [9, -28]], [[-12, -30], [9, -28]], [[9, -28], [30, -34]]]) t.parte(capsula(em(...a), em(...b), 0.6 * e), 'JJJ');
  // Ombros: dois blocos enormes com neve em cima
  for (const l of [1, -1]) {
    const o = (u, v) => [l * u + (l > 0 ? vira * -12 : vira * 10), v + alto];
    cheio([o(13, -74), o(19, -88), o(36, -95), o(52, -88), o(59.6, -72), o(55, -58), o(37, -52), o(19, -59)], l < 0 ? 'I' : 'J');
    faces(l < 0 ? [o(59.6, -72), o(52, -88), o(40, -80), o(43, -64), o(55, -58)] : [o(13, -74), o(19, -88), o(35, -80), o(33, -62), o(19, -59)], l < 0 ? 'i' : 'I');
    faces(l < 0 ? [o(43, -64), o(40, -80), o(16, -72), o(19, -59), o(37, -52)] : [o(33, -62), o(35, -80), o(58, -75), o(55, -58), o(37, -52)], l < 0 ? 'J' : 'e');
    faces([o(13, -74), o(18, -89), o(36, -97), o(53, -90), o(59.6, -76), o(53, -79), o(47, -74), o(40, -80), o(33, -74), o(26, -79), o(19, -72)], 'w');
    faces([o(59.6, -76), o(53, -79), o(47, -74), o(40, -80), o(33, -74), o(26, -79), o(19, -72), o(13, -74), o(19, -76), o(26, -83), o(33, -78), o(40, -84), o(47, -78), o(53, -83)], 'i');
  }
  // Cabeça pequena, enterrada nos ombros, com um capuz de neve
  const cab = vira * 9; const h = (u, v) => [u + cab, v + alto * 0.6];
  cheio([h(-14, -80), h(-12, -92), h(12, -92), h(14, -80), h(10, -64), h(-10, -64)], 'I');
  faces([h(-14, -80), h(-12, -92), h(-4, -92), h(-7, -66), h(-10, -64)], 'i'); faces([h(14, -80), h(12, -92), h(7, -92), h(8, -66), h(10, -64)], 'J');
  faces([h(-15, -80), h(-14, -95), h(-7, -101), h(6, -101), h(14, -95), h(15, -80), h(12, -83), h(10, -88), h(4, -87), h(1, -90), h(-3, -87), h(-9, -88), h(-12, -83)], 'w');
  // Olhos redondos, com a pálpebra de cima pesada: ele está acordado, mas sem pressa
  const olha = vira * 3;
  for (const u of [-6, 6]) { t.parte(elipse(...em(...h(u + olha, -77)), 4.6 * largo, 4.4 * e, giro), 'eee'); t.parte(elipse(...em(...h(u + olha, -76)), 2.9 * largo, 2.9 * e, giro), 'www'); t.parte(capsula(em(...h(u - 3 + olha, -79.6)), em(...h(u + 3 + olha, -79.6)), 1.2 * e), 'III'); }
  for (const [a, b] of [[-4, -1.4], [-1.4, 1.4], [1.4, 4]]) t.parte(capsula(em(...h(a + olha, abs(a) > 2 ? -70 : -68.8)), em(...h(b + olha, abs(b) > 2 ? -70 : -68.8)), 0.75 * e), 'eee');
}

/** Monte de neve remexida na linha do chão. */
function monte(t, cx, cy, l, r, n, fase = 0) { nuvem(t, Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * 2 - 1; return [cx + u * l, cy - (1 - u * u) * r * 0.45 - acaso(i + fase) * r * 0.5, r * (0.55 + acaso(i + 6 + fase) * 0.65)]; })); }

function giganteErgue(cena) {
  const CHAO = 98;
  gelo(cena, 'gigante_branco', 6, 116, 104, (t, q) => {
    gigante(t, { x: 58, y: CHAO - 1 + [72, 43, 15, -1, 0, 0][q], e: 0.94, respira: [0, 0, 0, 1, 0, 1.6][q] });
    for (let y = CHAO + 1; y < 104; y++) t.m[y].fill('.');
    monte(t, 58, CHAO - 1, q < 3 ? 46 : 44, [7, 7.6, 7, 5.8, 5.4, 5.4][q], 13);
    if (q < 3) for (let i = 0; i < 8; i++) lasca(t, 58 + (i - 3.5) * 13.6, CHAO - [14, 24, 20][q] - acaso(i + q) * 16 - (3.5 - abs(i - 3.5)) * [2, 4, 0][q], 2.4 + acaso(i) * 2, i + q);
  });
}

function punho(cena) {
  const CHAO = 76; const X = 44;
  gelo(cena, 'gigante_punho', 6, 88, 96, (t, q) => {
    const baixo = [44, 58, 70, CHAO + 1, CHAO, CHAO][q]; const larga = q === 3 ? 1.06 : 1; const braco = min(80, baixo - 3);
    const p = (u, v) => [X + u * larga, baixo + v * (q === 3 ? 0.94 : 1)]; const alto = (v) => p(0, v)[1];
    if (q === 3) clarao(t, X, CHAO, 42, 33, 11, 0.02, 0.44, 'wwiJ');
    if (q > 2) rachas(t, X, CHAO + 1, 8, 43, 9, [0.1, 0.1, 0.5][q - 3]);
    if (q === 3) for (const [u, a, h] of [[-33, -0.75, 17], [-25, -0.35, 21], [26, 0.35, 21], [34, 0.75, 17]]) cristal(t, X + u, CHAO + 2, a, h, 9);
    // Riscos da queda
    if (q < 3) for (const [u, de] of [[-31, 6], [31, 0], [-36, 20], [36, 16]]) t.parte(capsula(p(u, -38 - de), p(u, -14 - de), 0.5, 1.3), 'www', TINTO);
    // Antebraço: some para cima numa ponta quebrada
    t.parte(poligono([p(-15, -30), p(-17, 5 - braco), p(-9, -braco), p(-3, 6 - braco), p(5, 8 - braco), p(9, 15 - braco), p(16, 18 - braco), p(15, -30)], (x) => (x < X - 7 ? 'i' : x < X + 5 ? 'I' : 'J')), '', TINTO);
    t.parte(poligono([p(-26, -24), p(-23, -36), p(23, -36), p(26, -24), p(26, -14), p(-26, -14)], (x) => (x < X - 9 ? 'i' : x < X + 11 ? 'I' : 'J')), '', TINTO);
    // Quatro dedos fechados, dobrados na junta, e o polegar que os segura
    for (let i = 0; i < 4; i++) {
      const u = -27 + i * 13.5;
      t.parte(poligono([p(u, -24), p(u + 3, -29), p(u + 10.6, -29), p(u + 13.4, -24), p(u + 12.8, -4), p(u + 9.8, 0), p(u + 3.6, 0), p(u + 0.6, -4)], (x, y) => { const k = (x - p(u, 0)[0]) / 13.4; const j = y - alto(-13); return y < alto(-24.4) ? 'w' : abs(j) < 0.9 ? 'J' : j > 0 && j < 3.4 && k < 0.7 ? 'w' : k < 0.36 ? 'i' : k < 0.74 ? 'I' : 'J'; }), '', TINTO);
    }
    t.parte(poligono([p(-29, -17), p(-25, -22), p(-10, -18), p(-3, -12), p(-5, -7.4), p(-12, -7), p(-24, -10)], (_, y) => (y < alto(-15) ? 'w' : y < alto(-10.4) ? 'i' : 'I')), '', TINTO);
    nuvem(t, [-20, -13, -5, 3, 11, 19].map((u, i) => [X + u * larga, alto(-36) + abs(u) * 0.12, 5 + acaso(i) * 2.4]));
    if (q > 3) {
      partir(t, [[28, 14], [46, 8], [57, 20], [34, 30], [51, 34], [24, 47], [41, 45], [60, 49], [30, 61], [47, 59], [63, 66], [22, 70], [38, 73], [54, 74]], (i, x, y) => (q === 4 ? [(x - X) * 0.24, (CHAO - y) * 0.16, 8 + acaso(i) * 4] : [(x - X) * 0.4, (CHAO - y) * 0.76 - acaso(i) * 4, 3.4 + acaso(i + 3) * 3.4]), 2.2);
    }
    if (q === 3) nuvem(t, [[X - 37, CHAO + 8, 4], [X - 32, CHAO + 10, 5], [X - 25, CHAO + 12, 4]]), nuvem(t, [[X + 37, CHAO + 8, 4], [X + 32, CHAO + 10, 5], [X + 25, CHAO + 12, 4]]);
    if (q === 4) for (const l of [-1, 1]) nuvem(t, [[X + l * 37, CHAO + 7, 4], [X + l * 31, CHAO + 10, 5.4], [X + l * 23, CHAO + 11, 4.6], [X + l * 15, CHAO + 13, 3.4]]);
    if (q === 5) for (const u of [-34, -22, -8, 11, 24, 36]) nuvem(t, [[X + u, CHAO + 6 + acaso(u) * 4, 2.2 + acaso(u + 1) * 2]]);
    if (q > 2) for (let i = 0; i < 9; i++) { if (q === 5 && i % 2) continue; const u = (i / 8) * 2 - 1; lasca(t, X + u * 37, CHAO - 4 - (1 - u * u) * 4 - [16, 24, 2][q - 3] * (0.4 + acaso(i + 1) * 0.8) * (abs(u) > 0.3 || q === 5 ? 1 : 0), [2.8, 3.2, 2.2][q - 3], i * 2 + q); }
    if (q < 3) t.sombra = [X, CHAO, 16 + q * 7, 5 + q * 2];
  });
}

function giganteTomba(cena) {
  const CHAO = 94;
  // Sementes dos cacos, sem fila nem coluna
  const CACOS = [[48, 48], [64, 42], [57, 60], [76, 55], [69, 72], [49, 76], [90, 44], [86, 68], [104, 52], [100, 74], [116, 44], [114, 64], [128, 54], [125, 76], [82, 86], [60, 88], [110, 88], [136, 66]];
  let deitado = null;
  gelo(cena, 'gigante_cai', 7, 160, 110, (t, q) => {
    const i = min(q, 3); const giro = [0.14, 0.6, 1.14, 1.5][i];
    if (deitado && q < 6) t.m = deitado.map((l) => [...l]); // é o mesmo corpo do quadro 3, que agora se parte
    else if (q < 6) gigante(t, { x: [46, 47, 50, 54][i], y: CHAO + [-2, -6, -18, -25][i], giro, vira: [0.3, 0.7, 1, 1][i], e: 0.87, bracos: [0, 0.2, 0.3, 0][i] });
    if (q === 3) deitado = t.m.map((l) => [...l]);
    for (let y = CHAO + 7; y < 110; y++) t.m[y].fill('.');
    if (q < 3) monte(t, [47, 48, 50][q], CHAO, 30 - q * 7, 6, 8, q);
    if (q === 4) partir(t, CACOS, (k, x, y) => [(x - 90) * 0.12, (y - 74) * 0.1, 10 + acaso(k) * 5], 2.2);
    if (q === 5) partir(t, CACOS, (k, x, y) => [(x - 90) * 0.24 + acaso(k + 4) * 6 - 3, (CHAO - 4 - y) * (0.45 + acaso(k) * 0.4), 5 + acaso(k + 8) * 4], 2.2);
    // Onde ele cai, o gelo brota: é isto que congela quem estava embaixo
    if (q > 2) { const h = [18, 25, 18, 0][q - 3]; if (h) for (let k = 0; k < 11; k++) { if (q === 5 && acaso(k + 2) < 0.35) continue; const x = 27 + k * 12; cristal(t, x, CHAO + 5, (k - 5) * 0.09, h * (0.6 + acaso(k + 11) * 0.5), 7.5); } }
    if (q === 6) for (let k = 0; k < 13; k++) lasca(t, 28 + k * 9.6 + acaso(k) * 5, CHAO + 3 - acaso(k + 3) * 9, 2.4 + acaso(k + 20) * 3.4, k * 1.3);
    if (q === 3 || q === 4) for (let k = 0; k < 10; k++) lasca(t, 26 + k * 13.4, [30, 20][q - 3] + acaso(k) * 18 + abs(k - 4.5) * 6, 3 + acaso(k + 9) * 1.8, k + q);
    if (q > 2) for (const [de, ate] of [[24, 74], [76, 116], [110, 154]]) if (q < 5 || de !== 76) monte(t, (de + ate) / 2, CHAO + 6, (ate - de) / 2 - [3, 3, 6, 12][q - 3], [7.6, 7.4, 6, 3.6][q - 3], [8, 8, 7, 5][q - 3], q + de);
  });
}

// Marca de contagem: um floco vazio, meio cheio e aceso.
function floco(cena) {
  const F = ['...a...', '.a.b.a.', '..bcb..', 'abcccba', '..bcb..', '.a.b.a.', '...a...'];
  const COR = [{ a: 'e', b: 'e', c: 'K' }, { a: 'J', b: 'I', c: 'e' }, { a: 'I', b: 'w', c: 'w' }];
  gelo(cena, 'floco_carga', 3, 9, 9, (t, q) => { F.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') t.ponto(x + 1, y + 1, COR[q][c]); })); });
}

/** Acima da cabeça de quem está lento, quando Setsu joga: é nele que o martelo dói mais. */
function marcaDeLento(cena) {
  const F = ['...a...', '.a.a.a.', '..aba..', 'aabbbaa', '..aba..', '.a.a.a.', '...a...'];
  gelo(cena, 'marca_lento', 2, 11, 11, (t, q) => {
    for (let y = -5; y < 6; y++) for (let x = -5; x < 6; x++) if (abs(x) + abs(y) < 6) t.ponto(x + 5, y + 5, 'K'); // um losango escuro atrás: lê em qualquer corpo
    F.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') t.ponto(x + 2, y + 2, q || c === 'b' ? 'w' : 'i'); }));
  });
}

export function gerarEfeitosDeSetsu(cena) {
  marcaDeLento(cena);
  martelada(cena);
  ponta(cena);
  blocoEterno(cena);
  blocoEstoura(cena);
  bolas(cena);
  giganteErgue(cena);
  punho(cena);
  giganteTomba(cena);
  floco(cena);
}
