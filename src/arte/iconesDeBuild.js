// Ícones de Terra, Água, das fusões delas, dos Emblemas e das relíquias novas. Mesmas ferramentas de icones.js.
const { sin, cos, abs, hypot, atan2, PI } = Math;

export const PINTORES_DE_BUILD = {
  // ── Magias ──
  icone_terra: (t) => {
    t.pintar((x, y) => {
      const topo = 5 + abs(x - 9) * 0.75 + (x < 6 ? -1 : 0);
      if (y < topo || y > 13) return null;
      return y < topo + 1.6 ? 'ε' : x < 7 ? 'β' : x < 11 ? 'γ' : 'δ';
    });
    t.l(9, 6, 7, 10, 'α'); t.l(7, 10, 8, 13, 'δ'); t.r(0, 13, 16, 2, 'ζ'); t.r(1, 13, 14, 1, 'ε');
    t.g(1, 1, '.αβ.\nαββγ\n.βγ.'); t.g(12, 0, 'αβ\nβγ'); t.g(13, 5, 'αβ\n.γ');
  },
  icone_agua: (t) => {
    t.pintar((x, y) => {
      const r = hypot(x - 8, y - 8.5);
      if (y > 9 + sin(x * 0.9) && y < 15) return y > 13 ? 'h' : y > 11 ? 'H' : 'b';
      if (r < 7.4 && r > 3 && x < 12) return r > 6.2 ? 'w' : r > 5 ? 'I' : r > 4 ? 'b' : 'H';
      return null;
    });
    t.g(9, 3, 'ww..\nIwww\n.bIw\n..bb'); t.l(1, 10, 14, 10, 'I'); t.p(13, 7, 'w'); t.p(14, 4, 'w'); t.p(4, 12, 'w'); t.p(10, 12, 'w');
  },
  // ── Fusões de Terra ──
  icone_magma: (t) => {
    t.pintar((x, y) => { const m = 1.6 + (y - 5) * 0.68; return y < 5 || y > 14 || abs(x - 7.5) > m ? null : x < 6 ? 'γ' : x < 10 ? 'δ' : 'X'; });
    t.r(5, 4, 6, 2, 'F'); t.l(7, 5, 6, 9, 'F'); t.l(6, 9, 8, 14, 'f'); t.l(9, 6, 11, 14, 'f'); t.l(8, 5, 8, 8, 'G');
    for (const [x, y, c] of [[7, 1, 'G'], [8, 2, 'F'], [4, 2, 'f'], [11, 1, 'F'], [3, 0, 'F'], [12, 3, 'f']]) t.p(x, y, c);
    t.r(1, 5, 2, 2, 'f'); t.p(1, 5, 'F'); t.r(13, 6, 2, 2, 'f'); t.p(13, 6, 'F');
  },
  icone_glaciar: (t) => {
    const cristal = (x, y, a) => { for (let j = 0; j < a; j++) { const l = Math.min(1, j) + (j > 1 ? 1 : 0); for (let i = -l; i <= l; i++) t.p(x + i, y + j, i < 0 ? 'i' : i === 0 ? 'I' : 'J'); } };
    cristal(7.5, 0, 6); cristal(2, 3, 7); cristal(13, 3, 7); cristal(4.5, 8, 8); cristal(10.5, 8, 8);
    t.r(7, 7, 2, 2, 'q'); t.p(7, 7, 'w');
  },
  icone_ferro: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 6.5); return (y < 7 ? r > 3 && r < 6.8 : y < 14 && abs(x - 7.5) > 3 && abs(x - 7.5) < 6.8) ? (y > 11 ? (x < 7 ? 'w' : 'φ') : x < 4 ? 'q' : x < 10 ? 'r' : 'R') : null; });
    t.l(5, 14, 7, 11, 'x'); t.l(7, 11, 7, 14, 'x'); t.l(7, 14, 10, 11, 'x');
  },
  icone_areia: (t) => {
    t.pintar((x, y) => {
      const r = hypot(x - 7.5, y - 7.5);
      const b = (((atan2(y - 7.5, x - 7.5) / (PI * 2)) * 3 + r * 0.11) % 1 + 1) % 1;
      return r < 7.6 && r > 1.6 && b < 0.55 ? (b < 0.18 ? 'Y' : b < 0.38 ? 'ι' : 'κ') : null;
    });
    for (const [x, y] of [[1, 2], [14, 4], [12, 14], [2, 13], [8, 7]]) t.p(x, y, 'Y');
  },
  icone_tumular: (t) => {
    t.pintar((x, y) => { const d = abs(x - 7.5); const dentro = y < 6 ? hypot(x - 7.5, y - 6) < 5.4 : y < 14 && d < 5.4; return dentro ? (d > 4 || (y < 6 && hypot(x - 7.5, y - 6) > 4.2) ? (x < 8 ? 'α' : 'γ') : 'β') : null; });
    t.r(4, 5, 3, 3, 'Z'); t.r(9, 5, 3, 3, 'Z'); t.p(5, 6, 'M'); t.p(10, 6, 'M'); t.l(5, 10, 10, 10, 'Z');
    t.r(0, 9, 3, 4, 'β'); t.r(13, 9, 3, 4, 'γ'); t.r(3, 14, 4, 2, 'γ'); t.r(9, 14, 4, 2, 'δ'); t.p(3, 4, 'ε'); t.p(4, 3, 'ε');
  },
  icone_obelisco: (t) => {
    t.pintar((x, y) => { const m = y < 4 ? y * 0.6 : 2.2 + (y - 4) * 0.12; return y > 12 || abs(x - 7.5) > m ? null : y < 4 ? (x < 8 ? 'Y' : 'y') : x < 7 ? 'Y' : x < 9 ? 't' : 'T'; });
    t.r(3, 13, 10, 2, 'β'); t.r(3, 13, 10, 1, 'α'); for (const y of [6, 9]) { t.p(7, y, 'z'); t.p(8, y, 'z'); }
    t.l(1, 3, 3, 5, 'y'); t.l(14, 3, 12, 5, 'y'); t.l(0, 8, 3, 8, 'y'); t.l(15, 8, 12, 8, 'y');
  },
  // ── Fusões de Água ──
  icone_geiser: (t) => {
    t.pintar((x, y) => (y > 5 && y < 13 && abs(x - 7.5 - sin(y) * 0.5) < 2 ? (x < 7 ? 'w' : x < 9 ? 'i' : 'I') : null));
    for (const [x, y, r] of [[4.5, 4, 2.6], [10.5, 4, 2.6], [7.5, 2.4, 2.6]]) { t.d(x, y, r, 'i'); t.d(x - 0.5, y - 0.5, r - 1.2, 'w'); }
    t.pintar((x, y) => { const r = hypot((x - 7.5) / 1.9, y - 13.5); return r < 2.4 && y > 12 ? (r > 1.6 ? 'F' : 'f') : null; }); t.p(2, 8, 'I'); t.p(13, 8, 'I'); t.p(3, 10, 'w'); t.p(12, 10, 'w');
  },
  icone_marCongelado: (t) => {
    t.pintar((x, y) => { const topo = 6 + abs((x % 5) - 2); return y < topo || y > 14 ? null : y < topo + 1.5 ? 'w' : y < 11 ? 'I' : 'J'; });
    t.l(3, 8, 6, 12, 'w'); t.l(6, 12, 5, 14, 'w'); t.l(10, 8, 9, 12, 'i'); t.l(9, 12, 12, 14, 'i');
    t.g(9, 0, '..w..\nw.w.w\n.www.\nw.w.w\n..w..'); t.p(3, 2, 'i'); t.p(5, 4, 'i');
  },
  icone_enguias: (t) => {
    for (let i = 0; i < 15; i++) { const y = 8 + sin(i * 0.75) * 3.6; for (let k = -1; k <= 1; k++) t.p(i, y + k, k < 0 ? 'I' : k ? 'H' : 'b'); if (i % 3 === 1) t.p(i, y, 'x'); }
    t.g(11, 3, '.bbI.\nbwKbb\nbbbbb\nHHww.\n.HHHH'); t.l(1, 2, 4, 1, 'x'); t.l(4, 1, 3, 4, 'x'); t.l(10, 14, 13, 12, 'x'); t.l(13, 12, 13, 15, 'x');
  },
  icone_moncao: (t) => {
    for (const [x, y, r] of [[4, 5, 3.4], [8, 3.6, 3.6], [12, 5.4, 3]]) t.d(x, y, r, 'V');
    t.pintar((x, y) => (t.m[y][x] === 'V' ? (y > 6 ? 'v' : y < 3 || (x < 6 && y < 4) ? 'i' : 'V') : null));
    for (const [x, y] of [[3, 10], [7, 9], [11, 10], [5, 13], [9, 12], [13, 13]]) { t.l(x + 1, y, x, y + 2, 'b'); t.p(x, y + 2, 'w'); }
  },
  icone_abismo: (t) => {
    t.pintar((x, y) => { const r = hypot((x - 7.5) / 1.6, y - 12); return r < 4.4 && y > 7 ? (r > 3.7 ? 'M' : r > 2.9 ? 'U' : 'X') : null; });
    const curva = [[5, 12], [4, 9], [4, 6], [6, 3], [9, 2], [11, 4], [10, 6]];
    for (let i = 0; i < 6; i++) for (const [d, c] of [[0, 'P'], [1, 'U']]) t.l(curva[i][0] + d, curva[i][1], curva[i + 1][0] + (i < 4 ? d : 0), curva[i + 1][1] + (i < 4 ? 0 : d), c);
    t.p(5, 7, 'M'); t.p(6, 5, 'M'); t.p(8, 4, 'M'); t.g(12, 8, '.P\nPU\nPU\nU.');
  },
  icone_arcoIris: (t) => {
    ['r', 'f', 'x', 'l', 'b', 'H', 'P'].forEach((c, i) => t.pintar((x, y) => { const r = hypot(x - 7.5, y - 12); return y < 13 && r <= 9 - i && r > 8 - i ? c : null; }));
    for (const x of [2.5, 12.5]) { t.d(x, 13, 2.4, 'w'); t.d(x, 14, 1.8, 'i'); }
  },
  icone_bosque: (t) => {
    t.l(7, 14, 6, 8, 'ε'); t.l(8, 14, 7, 8, 'ζ'); t.l(6, 8, 8, 5, 'ε');
    t.g(8, 0, '.MMMw..\nMPPPPw.\nPPP....\nPU.....\nUUUUUw.\n.UUUw..');
    t.g(0, 9, '.LL...\nLll..\n.llεε.\n...εεε'); t.g(9, 10, '...LL\n.lllL\nεεll.\nεε...'); t.r(2, 14, 12, 1, 'ζ'); t.r(4, 15, 8, 1, 'e');
    t.p(3, 5, 'L'); t.p(2, 6, 'l'); t.p(13, 8, 'L');
  },
  // ── Emblemas: todos sobre a mesma insígnia ──
  ...Object.fromEntries(Object.entries({
    vidro: ['aA', (t) => { t.g(4, 3, '...w....\n..wi....\n..iIw...\n.wiII...\n.iIIJw..\n.iIJJI..\n..IJI...\n...J....'); t.p(11, 4, 'w'); t.p(4, 10, 'w'); }],
    muralha: ['αφ', (t) => { t.g(4, 4, 'φ.φφ.φφ.\nφφφφφφφφ\nχψχχψχχψ\nφφψφφψφφ\nχχψχχψχχ\nχψχχψχχψ\n.φφψφφψ.'); }],
    invocador: ['PM', (t) => { t.g(4, 3, '..MMMM..\n.MPPPPM.\n.PwPPwP.\n.PZPPZP.\n.PPPPPP.\n.PPUUPP.\n.PP..PP.\n.P.PP.P.'); }],
    andarilho: ['DB', (t) => { t.g(4, 4, 'BBB.....\n.κκκ....\n.κκκ....\n.κκκκ...\n.κκκκκκ.\n.NNNNNNN'); t.l(3, 11, 9, 11, 'W'); t.p(3, 7, 'W'); t.p(4, 9, 'W'); }],
    raiz: ['ζε', (t) => { t.g(4, 3, '...LL...\n..LllL..\n..llll..\n...ll...\n...nn...\n..nnnn..\n.n.nn.n.\nn..n...n'); }],
    carrasco: ['Rq', (t) => { t.l(5, 12, 10, 3, 'n'); t.g(6, 2, '.φφφ..\nwφχχφ.\nwφχχχφ\nwφχχφ.\n.φφφ..'); t.l(5, 11, 9, 4, 'N'); }],
    ceifador: ['vV', (t) => { t.l(5, 13, 10, 4, 'n'); t.l(4, 13, 9, 4, 'N'); t.g(3, 2, '..wφφφφ.\n.wφφφφφφ\nwφ...φφ.\nw.......'); }],
    falcao: ['zy', (t) => { t.g(3, 3, '...wwww...\n..wttttw..\n.yytKtttw.\nyyyttttTw.\nyz.tttTTT.\n...tTTTT..\n..tTTTT...\n..tT.T....'); }],
    alquimista: ['eL', (t) => { t.g(4, 2, '...nn...\n...ii...\n...ii...\n..iLli..\n.iLlLli.\n.illlLi.\n.ilLlei.\n..iiii..'); }],
    sanguessuga: ['6q', (t) => { t.g(5, 2, '..q...\n..r...\n.qrr..\n.qrrR.\nqwrrRR\nqrrrRR\n.rrRR.\n..RR..'); }],
    eremita: ['κι', (t) => { t.g(4, 3, '..κκκκ..\n.κιιικκ.\n.κKKKKκ.\n.κKyKyκ.\n.κKKKKκ.\nκκικκιλκ\nκκικκιλλ\nκκικκιλλ'); }],
    forjador: ['gF', (t) => { t.g(3, 4, '..φφφχ....\n..φφφχ.x..\n....n..x..\nψχφφφφφφφ.\n.ψχχχχχψ..\n...ψχχψ...\n..ψχχχχψ..'); t.p(9, 3, 'F'); t.p(12, 4, 'F'); t.p(11, 6, 'G'); }],
  }).map(([id, [cores, miolo]]) => [`icone_${id}`, (t) => {
    // Medalhão com a cor do emblema na borda
    t.pintar((x, y) => {
      const d = Math.max(abs(x - 7.5), abs(y - 7.5)) + Math.max(0, abs(x - 7.5) + abs(y - 7.5) - 11);
      return d > 7.6 ? null : d > 6.4 ? (x + y < 15 ? cores[1] : cores[0]) : d > 5.6 ? 'K' : 'o';
    });
    miolo(t);
  }])),
  // ── Relíquias ──
  icone_semente: (t) => {
    t.pintar((x, y) => { const r = hypot((x - 7.5) * 1.15, y - 10); return r < 5.2 ? (r > 4.2 && x > 7 ? 'δ' : x < 6 && y < 10 ? 'α' : x < 9 ? 'β' : 'γ') : null; });
    t.l(5, 8, 9, 13, 'δ'); t.l(7, 5, 7, 2, 'ε'); t.g(8, 0, '.lL\nllL\nll.'); t.g(3, 1, 'Ll..\nLll.\n.lle'); t.p(4, 10, 'ε'); t.p(5, 11, 'ε');
  },
  icone_concha: (t) => {
    t.pintar((x, y) => {
      const dx = x - 7.5; const r = hypot(dx, y - 13);
      if (r > 11.4 || y > 13 || abs(dx) > (14 - y) * 1.1 + 0.6) return null;
      const f = ((atan2(dx, 14 - y) / 0.22) % 1 + 1) % 1;
      return r > 10.4 ? 'w' : f < 0.25 ? 'H' : f < 0.65 ? 'I' : 'b';
    });
    t.r(5, 13, 6, 2, 'I'); t.r(6, 14, 4, 1, 'H'); t.d(7.5, 11, 1.4, 'w');
  },
};
