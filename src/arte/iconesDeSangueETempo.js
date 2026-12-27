// Ícones de Sangue, Tempo, das fusões deles e das duas relíquias. Mesmas ferramentas de icones.js.
const { sin, abs, hypot, atan2, PI } = Math;

/** Mostrador de relógio: aro, fundo e quatro marcas. */
const relogio = (t, x, y, r, aro = 'T', fundo = 'o', marca = 'w') => {
  t.d(x, y, r, aro); t.d(x, y, r - 1.3, fundo);
  for (const [i, j] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t.p(Math.round(x + i * (r - 2.2)), Math.round(y + j * (r - 2.2)), marca);
};
/** Gota: ponta em cima, barriga embaixo. */
const gota = (t, x, y, r, luz = 'q', meio = 'r', sombra = 'R') => t.pintar((i, j) => {
  const v = j - y;
  const u = i - x;
  const d = v > 0 ? hypot(u, v) : abs(u) / Math.max(0.05, 1 + v / (r * 1.7));
  if (d > r || v < -r * 1.6) return null;
  return u + v * 0.6 > r * 0.45 ? sombra : u < -r * 0.2 && v < r * 0.4 && v > -r * 0.5 ? luz : meio;
});
const coracao = (t, x, y, g, luz = 'q', meio = 'r', sombra = 'R') => t.pintar((i, j) => {
  const u = (i - x) / g;
  const v = -(j - y) / g;
  if ((u * u + v * v - 0.72) ** 3 - u * u * v ** 3 * 1.7 > 0.02) return null;
  return u + -v > 0.45 ? sombra : u < -0.15 && v > 0.15 ? luz : meio;
});

export const PINTORES_DE_SANGUE_E_TEMPO = {
  // ── Magias ──
  icone_sangue: (t) => {
    t.l(1, 14, 11, 4, 'R'); t.l(2, 14, 12, 4, 'r'); t.l(1, 13, 10, 4, 'q');
    t.g(9, 1, '....ww\n..wqqw\n.wqrrw\n.wrrR.\nwwRR..');
    gota(t, 4, 5, 2.6); gota(t, 12, 12, 2.4); t.p(3, 5, 'w'); t.p(11, 12, 'w');
  },
  icone_tempo: (t) => {
    relogio(t, 7.5, 7.5, 7.4, 't', 'o'); t.pintar((x, y) => (hypot(x - 7.5, y - 7.5) < 7.4 && hypot(x - 7.5, y - 7.5) > 6.2 && x + y > 16 ? 'χ' : null));
    t.l(7, 8, 7, 3, 'w'); t.l(7, 8, 11, 10, 'y'); t.r(7, 7, 2, 2, 'y');
    t.l(12, 1, 10, 5, 'K'); t.l(10, 5, 12, 7, 'K'); // rachadura
  },
  // ── Fusões de Sangue ──
  icone_furia: (t) => {
    t.pintar((x, y) => { const m = y < 3 ? 1.2 : 2 + (y - 3) * 0.6 - (y > 11 ? (y - 11) * 1.6 : 0); return abs(x - 7.5 - sin(y * 0.8) * 0.8) < m && y > 0 && y < 15 ? (x < 6 ? 'f' : x > 10 ? 'g' : 'F') : null; });
    coracao(t, 7.5, 9.6, 4.4, 'X', 'X', 'X'); coracao(t, 7.5, 9.6, 3.4); t.p(3, 3, 'f'); t.p(12, 2, 'F'); t.p(13, 5, 'g');
  },
  icone_rosa: (t) => {
    t.pintar((x, y) => {
      const r = hypot(x - 7.5, y - 5.5);
      const a = abs(((atan2(y - 5.5, x - 7.5) / (PI * 2)) * 5 + 10) % 1 - 0.5);
      return r > 6 - a * 2 ? null : r < 1.4 ? 'G' : r > 4.6 - a * 2 ? '5' : a > 0.3 ? 'R' : x + y < 13 ? 'q' : 'r';
    });
    t.l(7, 11, 7, 15, 'J'); t.l(8, 11, 8, 15, 'I'); t.l(3, 11, 6, 14, 'i'); t.l(12, 11, 9, 14, 'I'); t.l(3, 12, 6, 15, 'I');
  },
  icone_batimento: (t) => {
    coracao(t, 7.5, 7.6, 5.7);
    t.l(0, 8, 4, 8, 'x'); t.l(4, 8, 6, 4, 'x'); t.l(6, 4, 8, 11, 'Q'); t.l(8, 11, 10, 7, 'x'); t.l(10, 7, 15, 7, 'x');
    t.p(4, 4, 'w'); t.p(5, 4, 'w');
  },
  icone_foices: (t) => {
    const lua = (x, y, r, dx, dy, c, b) => t.pintar((i, j) => { const f = hypot(i - x, j - y); return f < r && hypot(i - x - dx, j - y - dy) > r - 1 ? (f > r - 1.1 ? 'w' : i + j < x + y ? c : b) : null; });
    lua(6, 6, 6, 2.6, 2.6, 'q', 'r'); lua(9.5, 9.5, 6, -2.6, -2.6, 'B', 'D');
    t.l(3, 11, 1, 14, 'n'); t.l(12, 4, 14, 1, 'n');
  },
  icone_bando: (t) => {
    t.d(11, 4.5, 4.2, 'Y'); t.d(12.2, 3.6, 2.6, 't');
    const bicho = (x, y) => t.g(x, y, 'R..R..R..R\nRR.RRRR.RR\nRRRyRRyRRR\n.R6RRRR6R.\n..6.RR.6..');
    bicho(0, 5); t.g(8, 11, 'R.RR.R\nRRRRRR\n.6RR6.'); t.g(1, 1, '6.6.6\n.666.');
  },
  icone_martirio: (t) => {
    for (const [x, y] of [[2, 0], [7, 1], [12, 0]]) { t.r(x, y, 2, 11, 'Y'); t.r(x, y, 1, 11, 'w'); t.p(x, y + 11, 'y'); t.p(x + 1, y + 11, 'y'); t.r(x - 1, y + 2, 4, 1, 'y'); }
    gota(t, 7.5, 13, 2.2); t.p(2, 13, 'r'); t.p(3, 14, 'R'); t.p(12, 13, 'r'); t.p(13, 14, 'R');
  },
  icone_trono: (t) => {
    const espinho = (x, a, tomba) => { for (let j = 0; j < a; j++) { const l = (1 - j / a) * 1.7; for (let i = -l; i <= l; i += 0.5) t.p(Math.round(x + i + tomba * j), 13 - j, i < -0.4 ? 'q' : i < 0.7 ? 'r' : '6'); } };
    espinho(2, 8, -0.1); espinho(13, 8, 0.1); espinho(5, 12, -0.06); espinho(10, 12, 0.06); espinho(7.5, 7, 0);
    t.r(0, 13, 16, 2, 'γ'); t.r(1, 13, 14, 1, 'β'); t.p(5, 1, 'w'); t.p(11, 1, 'w');
  },
  icone_mareRubra: (t) => {
    t.pintar((x, y) => {
      const r = hypot(x - 8, y - 8.5);
      if (y > 9 + sin(x * 0.9) && y < 15) return y > 13 ? '6' : y > 11 ? 'R' : 'r';
      if (r < 7.4 && r > 3 && x < 12 && y < 11) return r > 6.2 ? 'w' : r > 5 ? 'q' : r > 4 ? 'r' : 'R';
      return null;
    });
    t.g(9, 3, 'ww..\nqwww\n.rqw\n..rr'); t.l(1, 10, 14, 10, 'q'); t.p(13, 7, 'q'); t.p(14, 4, 'q'); t.p(5, 12, 'q');
  },
  // ── Fusões de Tempo ──
  icone_brasaEterna: (t) => {
    relogio(t, 7.5, 9, 6.4, 'y', 'X', 'f');
    t.pintar((x, y) => { const m = y < 4 ? 0.8 + y * 0.3 : 3.2 - abs(y - 8) * 0.55; return abs(x - 7.5 - sin(y) * 0.7) < m && y > 0 && y < 13 ? (y > 8 && abs(x - 7.5) < 1.4 ? 'G' : abs(x - 7.5) < 1.8 ? 'F' : 'f') : null; });
    t.p(1, 3, 'f'); t.p(14, 2, 'F');
  },
  icone_instante: (t) => {
    relogio(t, 7.5, 7.5, 7.4, 'i', 'J', 'w');
    for (const [a, b, c, d] of [[7, 3, 7, 12], [3, 7, 12, 7], [4, 4, 11, 11], [11, 4, 4, 11]]) t.l(a, b, c, d, 'I');
    t.r(7, 7, 2, 2, 'w'); t.l(7, 3, 7, 6, 'w'); for (const [x, y] of [[5, 3], [10, 3], [5, 12], [10, 12]]) t.p(x, y, 'i');
  },
  icone_adiado: (t) => {
    t.r(3, 0, 10, 2, 'T'); t.r(3, 14, 10, 2, 'χ');
    t.pintar((x, y) => { const m = 0.8 + abs(y - 7.5) * 0.62; return y > 1 && y < 14 && abs(x - 7.5) < m ? (abs(x - 7.5) > m - 1 ? 'T' : 'o') : null; });
    t.l(9, 2, 6, 7, 'x'); t.l(10, 2, 7, 7, 'Q'); t.l(6, 7, 9, 7, 'x'); t.l(9, 7, 6, 13, 'x'); t.l(8, 8, 5, 13, 'C');
    t.p(1, 7, 'x'); t.p(14, 7, 'x'); t.p(0, 5, 'Q'); t.p(15, 9, 'Q');
  },
  icone_retrocesso: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 8, y - 8); const a = atan2(y - 8, x - 8); return r < 7.2 && r > 4.6 && !(a > -2.9 && a < -1.9) ? (r > 6.3 ? 'W' : r > 5.4 ? 'B' : 'D') : null; });
    t.g(0, 1, 'W....W\nWW..WW\nWBBBB.\nWBBB..\nWBBBB.'); // ponta de seta para trás
    t.l(8, 8, 8, 5, 'w'); t.l(8, 8, 10, 9, 'w'); t.p(8, 8, 'y');
  },
  icone_exercito: (t) => {
    const vulto = (x, y, a, b) => t.g(x, y, `.${a}${a}${a}.\n${a}w${a}w${a}\n${a}${a}${a}${a}${a}\n.${b}${b}${b}.\n${b}${b}${b}${b}${b}\n${b}.${b}.${b}`);
    vulto(0, 2, 'T', 'v'); vulto(11, 2, 'T', 'v'); vulto(5, 1, 'P', 'U'); vulto(2, 8, 'P', 'U'); vulto(9, 8, 'M', 'P');
    t.l(0, 15, 15, 15, 'o'); t.l(3, 14, 12, 14, 'v');
  },
  icone_meioDia: (t) => {
    t.d(7.5, 6.5, 3.8, 'y'); t.d(7, 6, 2.6, 'G');
    for (const [a, b, c, d] of [[7, 0, 7, 1], [8, 0, 8, 1], [1, 6, 2, 6], [13, 6, 14, 6], [2, 1, 3, 2], [13, 1, 12, 2], [3, 10, 2, 11], [12, 10, 13, 11]]) t.l(a, b, c, d, 'F');
    t.r(0, 13, 16, 1, 'z'); t.r(2, 14, 12, 1, 'N'); t.l(7, 11, 7, 12, 'Y'); t.l(8, 11, 8, 12, 'Y'); t.r(5, 13, 6, 1, 'Y');
  },
  icone_eraDePedra: (t) => {
    t.g(4, 1, '..ααβ...\n.ααββγ..\n.αKβKγ..\n.αββγγ..\n..βKγ...\n.αββγγ..\nααββγγγ.\nα.ββγ.γ.\nα.ββγ.γ.\n..ββγ...\n..β.γ...');
    t.r(2, 12, 12, 2, 'γ'); t.r(2, 12, 12, 1, 'α'); t.r(1, 14, 14, 1, 'δ');
    t.l(9, 2, 7, 6, 'K'); t.l(7, 6, 9, 9, 'K'); t.p(13, 9, 'β'); t.p(14, 11, 'γ'); t.p(1, 10, 'β'); t.p(2, 7, 'y'); t.p(13, 4, 'y');
  },
  icone_rio: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 7.5); if (r > 7.5 || r < 3.6) return null; const a = ((atan2(y - 7.5, x - 7.5) / (PI * 2)) * 4 + r * 0.16 + 8) % 1; return r > 6.8 || r < 4.2 ? 'I' : a < 0.18 ? 'w' : a < 0.42 ? 'b' : a < 0.75 ? 'H' : 'h'; });
    t.l(7, 7, 7, 5, 't'); t.l(7, 7, 9, 8, 't'); t.p(7, 7, 'y');
  },
  icone_divida: (t) => {
    relogio(t, 7.5, 7.5, 7.4, 'q', 'Z', 'w');
    gota(t, 7.5, 9, 3.4); t.p(6, 9, 'w'); t.l(0, 15, 4, 11, 'T'); t.l(15, 0, 11, 4, 'T'); t.p(3, 12, 'w'); t.p(12, 3, 'w');
  },
  // ── Relíquias ──
  icone_calice: (t) => {
    t.pintar((x, y) => (y > 1 && y < 9 && abs(x - 7.5) < (y < 6 ? 5.6 : 5.6 - (y - 5) * 1.2) ? (x < 4 ? 'T' : x < 10 ? 'χ' : 'ψ') : null));
    t.r(3, 2, 10, 2, 'R'); t.r(4, 2, 8, 1, 'r'); t.r(5, 2, 3, 1, 'q'); t.r(7, 9, 2, 4, 'χ'); t.p(7, 10, 'T'); t.r(4, 13, 8, 2, 'ψ'); t.r(4, 13, 8, 1, 'T');
    t.p(7, 6, 'y'); t.p(8, 6, 'z'); gota(t, 13, 6, 1.5);
  },
  icone_ponteiro: (t) => {
    t.l(2, 13, 11, 4, 'χ'); t.l(3, 13, 12, 4, 'T'); t.l(2, 12, 11, 3, 't');
    t.g(9, 0, '....ww\n..wttw\n.wtTT.\n.wTTχ.\n..wχ..'); t.d(3, 12, 2.6, 'y'); t.d(3, 12, 1.2, 'z');
    t.p(1, 5, 'A'); t.p(3, 3, 'a'); t.p(6, 2, 'A'); t.p(13, 9, 'a'); t.p(12, 12, 'A'); t.p(9, 14, 'a');
  },
};
