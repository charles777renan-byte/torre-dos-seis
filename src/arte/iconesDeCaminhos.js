// Ícones dos caminhos: os dois de cada magia usam as cores dela. Mesmas ferramentas de icones.js.
const { sin, cos, abs, min, max, hypot, atan2, PI } = Math;
const volta = (n) => ((n % 1) + 1) % 1;

/** Língua de fogo: base em (x, y), com largura e altura. */
const chama = (t, x, y, l, a) => t.pintar((px, py) => {
  const f = (y - py) / a;
  if (f < 0 || f > 1) return null;
  const m = abs(px - x - sin(f * 4 + x) * 0.9 * f) / (l * (1 - f) ** 0.7 + 0.3);
  return m > 1 ? null : m > 0.72 ? 'g' : f > 0.62 || m > 0.42 ? 'f' : f > 0.3 ? 'F' : 'G';
});
/** Ponta de lança de (x1, y1) até (x2, y2). */
const estaca = (t, x1, y1, x2, y2, grossa, cores) => t.pintar((x, y) => {
  const d = hypot(x2 - x1, y2 - y1);
  const u = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / d;
  if (u < 0 || u > d) return null;
  const m = ((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / d / (grossa * min(1, (d - u) / (d * 0.55)) * min(1, 0.4 + u / 4) + 0.2);
  return abs(m) > 1 ? null : m > 0.35 ? cores[0] : m > -0.35 ? cores[1] : cores[2];
});
/** Pedra redonda, com luz de cima. */
const pedra = (t, cx, cy, r) => t.pintar((x, y) => { const d = hypot(x - cx, y - cy); return d > r ? null : d > r - 0.9 ? 'δ' : x - cx + y - cy < -r * 0.5 ? 'α' : x - cx + y - cy < r * 0.5 ? 'β' : 'γ'; });
const gota = (t, cx, cy, r, cores) => t.pintar((x, y) => {
  const dy = y - cy;
  const m = dy > 0 ? hypot(x - cx, dy) / r : abs(x - cx) / (r * max(0, 1 + dy / (r * 2)) + 0.01);
  return m > 1 || dy < -r * 2 ? null : m > 0.72 ? cores[2] : x < cx - r * 0.1 && dy < r * 0.2 ? cores[0] : cores[1];
});

export const PINTORES_DE_CAMINHOS = {
  // ── Fogo ──
  icone_rastro: (t) => { chama(t, 2.5, 13, 2, 5); chama(t, 6.5, 13, 2.6, 8); chama(t, 11.5, 13, 3.4, 12); t.r(1, 13, 14, 1, 'g'); t.r(3, 14, 10, 1, 'N'); },
  icone_folego: (t) => {
    t.d(7.5, 7.5, 3, 'F'); t.d(7.5, 7.5, 1.8, 'G');
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.2; const x = 7.5 + cos(a) * 6; const y = 7.5 + sin(a) * 6; t.d(x, y, 1.3, 'f'); t.p(x, y, 'G'); }
  },
  // ── Gelo ──
  icone_geadaLarga: (t) => {
    t.a(7.5, 7.5, 7, 1, 'J');
    for (let i = 0; i < 3; i++) { const a = (i / 3) * PI + PI / 2; t.l(7.5 - cos(a) * 7, 7.5 - sin(a) * 7, 7.5 + cos(a) * 7, 7.5 + sin(a) * 7, 'I'); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 2; const x = 7.5 + cos(a) * 4.4; const y = 7.5 + sin(a) * 4.4; for (const l of [-0.8, 0.8]) t.l(x, y, x + cos(a + l) * 2, y + sin(a + l) * 2, 'i'); }
    t.d(7.5, 7.5, 1.6, 'w');
  },
  icone_fio: (t) => {
    estaca(t, 4, 12, 14.5, 0.5, 1.9, ['w', 'i', 'J']); t.l(2, 9, 7, 14, 'y'); t.l(1, 15, 4, 12, 'n'); t.l(0, 14, 3, 11, 'N');
    t.l(9, 13, 14, 8, 'I'); t.l(12, 14, 15, 11, 'i'); t.l(1, 6, 6, 1, 'I'); t.l(1, 3, 3, 1, 'i');
  },
  // ── Raio ──
  icone_corrente: (t) => {
    const p = [[2, 4], [8, 2], [13, 5], [12, 11], [6, 13]];
    for (let i = 0; i < 4; i++) { t.l(...p[i], ...p[i + 1], 'x'); t.l(p[i][0], p[i][1] + 1, p[i + 1][0], p[i + 1][1] + 1, 'C'); }
    for (const [x, y] of p) { t.d(x, y, 1.6, 'C'); t.d(x, y, 1, 'w'); }
    t.l(4, 10, 7, 7, 'Q'); t.l(4, 10, 4, 7, 'Q'); t.l(4, 10, 7, 10, 'Q');
  },
  icone_descarga: (t) => t.g(2, 0, '.....CxxQQC\n....CxxQwC.\n...CxxQwC..\n..CxxQwC...\n.CxxQwC....\nCxxQwxxxxC.\nCCCxQwwwC..\n...CxQwC...\n..CxQwC....\n..CxwC.....\n.CxwC......\n.CxC.......\nCxC........\nCC.........'),
  // ── Vento ──
  icone_redemoinho: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 7.5); const b = volta((atan2(y - 7.5, x - 7.5) / (PI * 2)) * 2 - r * 0.13); return r > 7.6 || r < 1.8 || b > 0.46 ? null : b < 0.14 ? 'w' : b < 0.3 ? 'B' : 'D'; });
    t.d(7.5, 7.5, 1.6, 'W');
  },
  icone_rajada: (t) => {
    t.d(11, 7.5, 4, 'D'); t.d(11.4, 7.2, 3, 'B'); t.d(12, 6.6, 1.6, 'w');
    t.r(0, 4, 8, 1, 'B'); t.r(2, 5, 5, 1, 'D'); t.r(1, 7, 6, 1, 'W'); t.r(0, 8, 7, 1, 'B'); t.r(3, 10, 5, 1, 'W'); t.r(0, 11, 8, 1, 'D');
  },
  // ── Sombra ──
  icone_multidao: (t) => {
    const vulto = (x, y, c, o) => { t.d(x, y, 2.1, c); t.pintar((px, py) => (py > y + 1 && py < y + 8 && abs(px - x) < 1.6 + (py - y) * 0.35 ? c : null)); t.p(x - 1, y, o); t.p(x + 1, y, o); };
    vulto(3, 4, 'Z', 'P'); vulto(12, 4, 'Z', 'P'); vulto(7.5, 3, 'Z', 'P'); vulto(5, 8, 'U', 'M'); vulto(11, 8, 'U', 'M');
  },
  icone_campeao: (t) => {
    t.pintar((x, y) => { const d = abs(x - 7.5); return y > 6 && d < min(7.4, 4 + (y - 6) * 1.2) ? (d > 5.4 ? 'Z' : 'U') : null; });
    t.d(7.5, 6, 4.2, 'Z'); t.d(7.5, 6, 3.3, 'U'); t.l(4, 3, 1, 0, 'P'); t.l(11, 3, 14, 0, 'P'); t.l(4, 4, 1, 1, 'U'); t.l(11, 4, 14, 1, 'U');
    t.r(5, 6, 2, 1, 'M'); t.r(9, 6, 2, 1, 'M'); t.p(5, 5, 'w'); t.p(10, 5, 'w'); t.r(6, 11, 4, 1, 'P'); t.r(7, 12, 2, 2, 'M');
  },
  // ── Luz ──
  icone_prece: (t) => {
    for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; t.l(7.5 + cos(a) * 5.4, 7.5 + sin(a) * 5.4, 7.5 + cos(a) * 7.4, 7.5 + sin(a) * 7.4, 'y'); }
    t.pintar((x, y) => { const d = abs(x - 7.5); const m = y < 4 ? 0 : y < 10 ? 0.7 + (y - 4) * 0.42 : y < 14 ? 3.2 : 0; return d < m ? (d < 0.6 ? 'S' : x < 7.5 ? 's' : 'S') : null; });
    t.r(4, 13, 8, 2, 'y'); t.r(4, 13, 8, 1, 'Y');
  },
  icone_alvorada: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 1.5, y - 14); const a = -atan2(y - 14, x - 1.5) / (PI / 2); return r > 14 || r < 3.6 || a < 0 || a > 1 ? null : r > 12.6 ? 'w' : volta(a * 3.5) < 0.5 ? 'Y' : r > 8 ? 'y' : 'z'; });
    t.d(1.5, 14, 3, 'G'); t.d(1.5, 14, 1.8, 'w');
  },
  // ── Terra ──
  icone_bastiao: (t) => { t.a(7.5, 7.5, 5.4, 0.9, 'ζ'); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6; pedra(t, 7.5 + cos(a) * 5.4, 7.5 + sin(a) * 5.4, 2.3); } t.d(7.5, 7.5, 1.3, 'Y'); },
  icone_avalanche: (t) => { pedra(t, 11, 10.5, 4.4); pedra(t, 4, 11.5, 3); pedra(t, 6.5, 5, 3); pedra(t, 12.5, 3, 1.8); t.l(0, 1, 3, 4, 'ε'); t.l(3, 0, 5, 2, 'ε'); t.l(9, 0, 11, 1, 'ε'); t.l(0, 5, 2, 7, 'ε'); },
  // ── Água ──
  icone_ressaca: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 8, y - 7); if (y > 11) return y > 14 ? null : y > 13 ? 'h' : 'H'; return r < 7 && r > 3.2 && !(x < 6 && y > 6) ? (r > 6 ? 'w' : r > 5 ? 'I' : r > 4.1 ? 'b' : 'H') : null; });
    t.l(1, 9, 5, 9, 'w'); t.l(0, 9, 3, 6, 'w'); t.l(0, 9, 3, 12, 'w'); t.r(2, 10, 5, 1, 'I');
  },
  icone_nascente: (t) => {
    for (const [r, c] of [[7, 'H'], [6, 'b'], [4, 'I']]) t.pintar((x, y) => (abs(hypot(x - 7.5, (y - 9) * 1.35) - r) < 0.62 ? c : null));
    gota(t, 7.5, 6.5, 2.6, ['w', 'I', 'b']);
  },
  // ── Sangue ──
  icone_banquete: (t) => {
    gota(t, 7.5, 3.6, 1.6, ['q', 'r', 'R']); t.p(3, 3, 'r'); t.p(12, 2, 'r');
    t.pintar((x, y) => { const d = abs(x - 7.5); return y > 5 && y < 11 && d < 5.6 - (y > 8 ? (y - 8) * 1.7 : 0) ? (y === 6 ? (d > 4.4 ? 'y' : 'r') : d > 3.6 ? 'z' : x < 7 ? 'Y' : 'y') : null; });
    t.r(7, 11, 2, 2, 'z'); t.r(4, 13, 8, 1, 'y'); t.r(4, 14, 8, 1, 'z');
  },
  icone_votoDeSangue: (t) => { const c = ['q', 'r', 'R']; estaca(t, 8, 15, 2, 1, 1.7, c); estaca(t, 8, 15, 14, 1, 1.7, c); estaca(t, 8, 15, 8, 0, 2, ['w', 'q', 'R']); t.r(6, 13, 4, 2, 'R'); t.p(2, 13, 'r'); t.p(13, 12, 'r'); t.p(1, 11, 'q'); },
  // ── Tempo ──
  icone_meiaNoite: (t) => {
    t.d(7.5, 7.5, 7.4, 'ψ'); t.d(7.5, 7.5, 6.2, 'X');
    t.pintar((x, y) => (hypot(x - 7.5, y - 8) < 4.6 && hypot(x - 9.4, y - 6.8) > 4 ? 'φ' : null));
    t.r(7, 2, 2, 6, 'Y'); t.r(7, 2, 1, 6, 'w'); for (const [x, y] of [[13, 7], [7, 13], [1, 7]]) t.r(x, y, 1, 1, 'χ'); t.p(11, 5, 'w'); t.p(11, 10, 'w');
  },
  icone_pressaAntiga: (t) => {
    t.d(9.5, 7.5, 5.9, 'χ'); t.d(9.5, 7.5, 4.6, 'φ'); t.d(9.5, 7.5, 3.4, 'w'); t.l(9, 7, 9, 4, 'ψ'); t.l(9, 8, 12, 9, 'z'); t.p(9, 8, 'K');
    t.r(0, 4, 4, 1, 'Y'); t.r(1, 7, 3, 1, 'y'); t.r(0, 10, 4, 1, 'Y'); t.r(2, 13, 4, 1, 'y'); t.r(3, 1, 3, 1, 'y');
  },
};
