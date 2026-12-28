// Ícones dos equipamentos: cajados, mantos e pares de luvas. Mesmas ferramentas de icones.js.
const { hypot, abs, sin } = Math;

/** Haste em diagonal, com a cabeça no alto à direita. */
const haste = (t, claro, escuro) => { t.l(1, 15, 9, 7, claro); t.l(2, 15, 10, 7, escuro); t.l(1, 14, 8, 7, claro); };

/** Capa vista de costas: gola, corpo que abre e dobras. a: luz, b: base, c: sombra, g: gola. */
const capa = (t, a, b, c, g, barra = c) => {
  t.pintar((x, y) => {
    if (y < 3 || y > 14) return null;
    const m = 3 + (y - 3) * 0.42;
    const fim = 14 - (sin(x * 1.5) > 0.4 ? 1 : 0);
    if (abs(x - 7.5) > m || y > fim) return null;
    if (y >= fim - 1) return barra;
    const dobra = (x + (y > 8 ? 1 : 0)) % 4;
    return x < 5 ? (dobra === 1 ? b : a) : x < 10 ? (dobra === 3 ? c : b) : dobra === 0 ? b : c;
  });
  t.r(4, 1, 8, 3, g); t.r(5, 1, 6, 1, a); t.p(7, 4, 'y'); t.p(8, 4, 'z');
};

/** Um par de luvas: a de trás aparece pela metade. a: luz, b: base, c: sombra, p: punho. */
const luvas = (t, a, b, c, p, q = p) => {
  const uma = (x, y) => {
    t.g(x, y, `.${a}.${a}.${b}..
${a}${b}${a}${b}${b}${b}.
${a}${b}${a}${b}${b}${b}.
${a}${b}${b}${b}${b}${b}${b}
${a}${b}${b}${b}${b}${b}${c}
${a}${b}${b}${b}${b}${c}${c}
.${b}${b}${b}${c}${c}.`);
    t.r(x, y + 7, 6, 3, p); t.r(x, y + 7, 6, 1, q);
  };
  uma(8, 1); uma(1, 5);
};

export const PINTORES_DE_PECAS = {
  peca_forja: (t) => {
    haste(t, 'n', 'N');
    t.pintar((x, y) => { const r = hypot(x - 11, y - 4.5); return r > 4.4 ? null : r > 3.3 ? (x + y < 14 ? 'φ' : 'χ') : y > 5 ? 'F' : 'f'; });
    t.g(9, 1, '..F..\n.FG..\n.FGF.\nfGGGf\n.fFf.'); t.p(14, 0, 'x'); t.p(7, 1, 'x'); t.p(15, 7, 'x');
  },
  peca_raiz: (t) => {
    haste(t, 'κ', 'λ');
    t.l(9, 7, 7, 3, 'κ'); t.l(7, 3, 9, 1, 'κ'); t.l(10, 8, 14, 7, 'λ'); t.l(14, 7, 15, 4, 'λ'); t.l(5, 12, 8, 13, 'λ');
    t.d(11.5, 4, 2.4, 'H'); t.d(11, 3.5, 1.4, 'I'); t.p(10, 3, 'w');
    for (const [x, y] of [[8, 0], [9, 0], [7, 2], [15, 3], [14, 3], [4, 11], [3, 10]]) t.p(x, y, 'ε');
    for (const [x, y] of [[10, 0], [6, 2], [15, 2], [3, 11]]) t.p(x, y, 'ζ');
  },
  peca_juramento: (t) => {
    haste(t, 'R', '6');
    t.d(11, 4.5, 4.6, 'χ'); t.d(11, 4.5, 3.5, 't'); t.d(11, 4.5, 2.6, 'T');
    t.l(11, 5, 11, 2, 'K'); t.l(11, 5, 13, 5, 'K');
    for (const [x, y] of [[11, 1], [15, 5], [7, 5]]) t.p(x, y, 'w');
    t.g(12, 9, '.q.\nqrR\nrrR\n.R.'); t.p(5, 8, 'q'); t.p(4, 9, 'R');
  },
  peca_crepusculo: (t) => {
    haste(t, 'U', 'Z');
    t.pintar((x, y) => { const r = hypot(x - 10.5, y - 5); if (r > 5) return null; const lua = hypot(x - 12.4, y - 3.6) > 4; return lua ? (r > 4 ? 'U' : 'P') : r > 4.3 ? null : hypot(x - 12, y - 4) < 2.2 ? (x < 12 ? 'Y' : 'y') : null; });
    t.p(11, 3, 'w'); t.p(15, 0, 'Y'); t.p(15, 8, 'M'); t.p(5, 1, 'M');
  },
  peca_inverno: (t) => {
    haste(t, 'φ', 'χ');
    t.l(11, 0, 11, 9, 'i'); t.l(7, 4, 15, 4, 'i'); t.l(8, 1, 14, 7, 'I'); t.l(14, 1, 8, 7, 'I');
    t.d(11, 4, 1.5, 'w'); for (const [x, y] of [[9, 0], [13, 0], [7, 2], [15, 2], [7, 6], [15, 6], [9, 8], [13, 8]]) t.p(x, y, 'J');
    t.l(1, 5, 4, 5, 'B'); t.l(0, 7, 3, 7, 'W'); t.l(9, 13, 14, 13, 'B'); t.l(11, 11, 15, 11, 'W');
  },
  peca_penas: (t) => {
    capa(t, 'w', 't', 'T', 'T', 'v');
    for (const [y, d] of [[5, 0], [8, 1], [11, 0]]) for (let x = 3 + d; x < 13; x += 3) { t.p(x, y, 'V'); t.p(x + 1, y + 1, 'V'); }
    t.g(12, 0, '..w\n.wT\nwT.'); t.g(0, 1, 'w..\nTw.\n.Tw');
  },
  peca_viagem: (t) => {
    capa(t, 'ι', 'κ', 'λ', 'n', 'N');
    t.r(9, 8, 3, 3, 'z'); t.p(9, 8, 'y'); t.p(11, 10, 'C'); t.l(4, 6, 11, 12, 'N');
  },
  peca_musgo: (t) => {
    capa(t, 'ε', 'ζ', 'σ', 'κ', 'ν');
    for (const [x, y] of [[4, 6], [9, 5], [6, 9], [11, 10], [3, 11], [8, 12]]) { t.p(x, y, 'η'); t.p(x + 1, y, 'ε'); }
    t.p(5, 7, 'M'); t.p(10, 8, 'Y'); t.p(4, 13, 'M');
  },
  peca_brasas: (t) => {
    capa(t, 'q', 'r', 'R', 'δ', 'f');
    for (const [x, y] of [[3, 13], [6, 12], [9, 13], [12, 12]]) { t.p(x, y, 'F'); t.p(x, y - 1, 'f'); t.p(x + 1, y, 'G'); }
    t.p(2, 9, 'F'); t.p(14, 7, 'f'); t.p(13, 3, 'F'); t.p(1, 5, 'f');
  },
  peca_ferreiro: (t) => { luvas(t, '8', '7', '9', 'χ', 'φ'); t.p(2, 14, 'ψ'); t.p(5, 14, 'ψ'); t.p(13, 3, 'x'); },
  peca_escriba: (t) => { luvas(t, 'm', 'I', 'J', 'H', 'y'); t.l(15, 0, 8, 7, 'w'); t.l(15, 1, 10, 6, 'T'); t.p(7, 8, 'K'); },
  peca_aprendiz: (t) => { luvas(t, 'W', 'B', 'D', 'n', 'ι'); t.g(12, 11, '.A.\nAaa\n.a.'); },
  peca_colecionadora: (t) => { luvas(t, 'M', 'P', 'U', 'z', 'y'); t.p(4, 9, 'Y'); t.r(3, 10, 2, 2, 'r'); t.p(3, 10, 'q'); t.r(11, 6, 2, 2, 'a'); t.p(11, 6, 'A'); },
  // Capa de neve: floco no meio das costas e a barra que vira pista de gelo.
  peca_nevisco: (t) => {
    capa(t, 'I', 'J', 'h', 'i', 'w');
    t.l(7, 6, 7, 12, 'w'); t.l(4, 9, 10, 9, 'w'); t.l(5, 7, 9, 11, 'w'); t.l(9, 7, 5, 11, 'w'); t.p(7, 9, 'I');
    t.l(0, 15, 15, 15, 'a'); t.l(2, 14, 4, 14, 'A'); t.l(11, 14, 13, 14, 'A');
    for (const [x, y] of [[1, 3], [14, 2], [0, 9], [15, 8]]) t.p(x, y, 'w');
  },
  // Luvas de escama com um anzol preso na linha.
  peca_anzol: (t) => {
    luvas(t, 'A', 'a', 'd', 'h', 'H');
    t.p(3, 10, 'd'); t.p(5, 9, 'd'); t.p(10, 6, 'd');
    t.l(13, 5, 13, 12, 'w'); t.l(14, 5, 14, 12, 'φ'); t.g(7, 9, '.w......\nwwφ.....\n.wφ.....\n.wφ.....\n.wwφ..wφ\n..wwwwφ.\n...φφφ..'); t.a(13.5, 3.5, 1.5, 1, 'φ'); t.l(14, 1, 15, 0, 'Y');
  },
  // Cajado com um barrilete na ponta: aduelas, duas cintas de ferro e o pavio aceso.
  peca_pavio: (t) => {
    haste(t, 'κ', 'λ');
    t.g(6, 3, '.ιιλιικλ.\n.φφφφχχψ.\nιιλιιλκκλ\nιmλιιλκκλ\nιmλιιλκκλ\nιιλιιλκκλ\n.φφφφχχψ.\n.ικλκκλλ.');
    t.p(10, 2, 'κ'); t.p(11, 1, 'ι'); t.p(10, 1, 'κ');
    t.g(11, 0, '..f.\n.FGf\n.fwF\n..f.'); t.p(15, 4, 'x'); t.p(9, 0, 'F');
  },
  // Manto preto de fuligem: a barra ainda queima e pinga numa poça.
  peca_fuligem: (t) => {
    capa(t, 'χ', 'ψ', 'δ', 'φ', 'g');
    t.l(5, 5, 4, 9, 'φ'); t.l(9, 5, 10, 11, 'K'); t.l(12, 8, 12, 11, 'K');
    for (const [x, y] of [[4, 9], [7, 8], [10, 10], [6, 11]]) { t.p(x, y, 'f'); t.p(x, y + 1, 'g'); }
    for (const [x, y] of [[3, 12], [6, 13], [9, 12], [12, 13]]) { t.p(x, y, 'F'); t.p(x + 1, y, 'f'); }
    t.l(3, 15, 12, 15, 'f'); t.l(5, 15, 9, 15, 'G'); t.p(1, 15, 'g'); t.p(14, 15, 'g');
    for (const [x, y] of [[1, 5], [14, 3], [0, 9], [15, 8]]) t.p(x, y, 'φ');
  },
  // Haste escura com um sol partido na ponta e uma lâmina de fogo.
  peca_amanhecer: (t) => {
    haste(t, 'χ', 'ψ');
    t.pintar((x, y) => { const r = hypot(x - 9.5, y - 6.5); return x + y < 17 && r < 4.6 ? (r < 1.8 ? 'w' : r < 3.2 ? 'G' : 'y') : null; });
    t.l(9, 0, 9, 1, 'y'); t.l(4, 2, 5, 3, 'y'); t.l(3, 6, 4, 6, 'y');
    t.l(11, 6, 15, 1, 'f'); t.l(11, 7, 15, 2, 'F'); t.l(12, 7, 15, 3, 'w'); t.l(12, 8, 15, 5, 'F'); t.p(15, 7, 'f');
  },
  // Capa de fogo com a barra cortada em penas.
  peca_aveSolar: (t) => {
    capa(t, 'G', 'F', 'f', 'n', 'f');
    for (const [x, y] of [[3, 13], [6, 14], [9, 14], [12, 13]]) { t.p(x, y, 'g'); t.p(x + 1, y, 'F'); t.p(x, y + 1, 'f'); }
    t.l(1, 9, 3, 6, 'F'); t.l(0, 12, 2, 9, 'f'); t.l(14, 9, 12, 6, 'F'); t.l(15, 12, 13, 9, 'f'); t.l(7, 7, 7, 11, 'w'); t.p(6, 8, 'w'); t.p(8, 8, 'w');
  },
  // Couro chamuscado, pontas dos dedos acesas e um risco de fogo no chão.
  peca_rasteiras: (t) => {
    luvas(t, '9', '0', 'K', 'κ', 'λ');
    for (const [x, y] of [[2, 6], [4, 6], [6, 7], [9, 2], [11, 2]]) { t.p(x, y, 'G'); t.p(x, y - 1, 'f'); }
    t.l(3, 15, 14, 15, 'f'); t.l(8, 14, 14, 14, 'F'); t.p(11, 13, 'G'); t.p(14, 12, 'f'); t.p(13, 13, 'F');
  },
  // Haste com uma vela triangular inflada e uma corda enrolada.
  peca_veleiro: (t) => {
    haste(t, 'κ', 'λ'); t.l(9, 7, 12, 1, 'κ');
    t.pintar((x, y) => {
      if (y < 1 || y > 9) return null;
      const de = 12.5 - (y - 1) * 0.5;
      const ate = de + sin((y / 10.5) * Math.PI) * 5;
      return x < de || x > ate ? null : x > ate - 1.2 ? 'D' : x > de + 2.4 ? 'B' : y < 5 ? 'w' : 'W';
    });
    t.l(3, 11, 6, 14, 'ι'); t.l(4, 10, 7, 13, 'z'); t.l(9, 10, 15, 10, 'D'); t.p(1, 3, 'W'); t.l(2, 5, 5, 5, 'W'); t.l(0, 7, 4, 7, 'B');
  },
  // Capa verde-água com a barra em ondas e um olho de dragão na gola.
  peca_vendaval: (t) => {
    capa(t, 'W', 'B', 'D', 'D', 'W');
    for (const x of [2, 6, 10, 13]) { t.p(x, 14, 'w'); t.p(x + 1, 15, 'W'); }
    t.l(4, 8, 7, 11, 'w'); t.l(8, 11, 11, 8, 'w'); t.p(5, 12, 'D'); t.p(10, 12, 'D');
    t.g(5, 2, '.yyyy.\nyYKKYy\n.yyyy.'); t.l(0, 6, 2, 5, 'W'); t.l(15, 6, 13, 5, 'W');
  },
  // Luvas cor de areia, com tira verde e um selo de carta.
  peca_mensageiro: (t) => {
    luvas(t, '8', 'ι', 'κ', 'D', 'B');
    t.g(8, 9, 'wwwwwww\nwDwwwDw\nwwDwDww\nwwwDwww\nwwwwwww'); t.p(11, 13, 'y'); t.p(11, 14, 'z');
  },
  // Cabo de madeira com um bloco de gelo atravessado e pontas nas duas faces.
  peca_quebraGelo: (t) => {
    haste(t, 'κ', 'λ');
    t.pintar((x, y) => {
      const u = (x - 10.2 + (y - 5.2)) / 1.414; // ao longo do bloco: do alto à esquerda ao pé, à direita
      const v = (x - 10.2 - (y - 5.2)) / 1.414; // para fora do cabo
      if (abs(u) > 4.8 || abs(v) > 2.7) return null;
      return abs(u) > 4 ? 'J' : v > 1.5 ? 'w' : v > 0.2 ? 'i' : v > -1.4 ? 'I' : 'J';
    });
    t.g(4, 0, 'w..\niw.\n.Ii'); t.g(13, 9, 'w.\nIi\n.w'); t.g(12, 0, '..w\n.wi\nwiI');
    t.l(9, 3, 12, 6, 'w'); t.p(8, 5, 'w'); t.p(3, 5, 'i'); t.p(9, 13, 'i'); t.p(12, 13, 'w');
  },
  // Manto branco de capuz, com um bloco de gelo em cada ombro e um broche na gola.
  peca_giganteBranco: (t) => {
    t.g(1, 1, `
....wwwwww....
...wwwwwttT...
...wthhhhtT...
...whjjjjhT...
.wwwhjjjjhTwi.
wiIhwhjjhtThIJ
iIIJhwyywThIJJ
iIIJhtYytTVJJh
iIJJhwtTtThJJh
.JJhwwtTttThh.
...wwttTttTT..
..wwtttTttTTT.
.wwttttTtttTT.
.IJIIJIIJIIJI.`);
  },
  // Luvas de lã com um boneco de neve na mão.
  peca_bolaDeNeve: (t) => {
    luvas(t, 'I', 'J', 'h', 't', 'w');
    for (const [x, y] of [[9, 4], [11, 4], [13, 5], [2, 8], [4, 8]]) t.p(x, y, 'i');
    t.g(8, 6, '..www..\n.wKwKt.\n.wwfft.\n..rrr..\n.wwwrt.\nwwKwwtt\nwwwwwtT\nwwKwttT\n.wttTT.');
  },
  // Conjunto de Asahi: o sol nascendo, com três raios altos.
  conjunto_asahi: (t) => {
    t.pintar((x, y) => {
      const r = hypot(x - 7.5, y - 10.5);
      if (y > 10) return null;
      return r > 5.2 ? null : r > 4.2 ? 'F' : r > 2.8 ? 'y' : 'G';
    });
    t.l(7, 1, 7, 4, 'F'); t.l(8, 1, 8, 4, 'y'); t.l(2, 3, 4, 6, 'F'); t.l(3, 3, 5, 6, 'y'); t.l(13, 3, 11, 6, 'F'); t.l(12, 3, 10, 6, 'y');
    t.l(0, 9, 1, 9, 'f'); t.l(14, 9, 15, 9, 'f'); t.l(0, 11, 15, 11, 'F'); t.l(2, 13, 13, 13, 'f'); t.l(5, 15, 10, 15, 'g'); t.p(6, 7, 'w'); t.p(7, 7, 'w');
  },
  // Conjunto de Nagi: três rajadas que se enrolam e partem do mesmo ponto.
  conjunto_nagi: (t) => {
    t.pintar((x, y) => {
      const dx = x - 7.5;
      const dy = y - 7.5;
      const r = hypot(dx, dy);
      if (r > 7.6) return null;
      if (r < 1.7) return 'w';
      const volta = (Math.PI * 2) / 3;
      const u = (((Math.atan2(dy, dx) - r * 0.34) % volta) + volta) % volta / volta;
      return u < 0.2 ? 'w' : u < 0.42 ? 'W' : u < 0.6 ? 'B' : u < 0.7 ? 'D' : null;
    });
  },
  // Conjunto de Setsu: três flocos que saem do mesmo ponto.
  // Haste de cobre com três espirais e o raio que desce nela.
  peca_paraRaios: (t) => {
    haste(t, 'Ю', 'Я');
    for (const [x, y] of [[4, 11], [6, 9], [8, 7]]) { t.l(x - 1, y - 1, x + 2, y + 2, '8'); t.p(x - 1, y - 1, 'П'); t.p(x + 2, y + 2, '9'); }
    t.d(11, 4, 2.4, 'C'); t.d(11, 4, 1.6, 'x'); t.p(10, 3, 'w');
    t.l(15, 0, 13, 2, 'Q'); t.l(13, 2, 14, 3, 'x'); t.l(14, 3, 12, 4, 'Q');
    for (const [x, y] of [[7, 1], [8, 2], [14, 7], [13, 8]]) t.p(x, y, 'x');
  },
  // Manto escuro com duas bobinas acesas nos ombros e um arco entre elas.
  peca_bobinas: (t) => {
    capa(t, 'υ', 'ω', 'X', 'ձ', 'հ');
    for (const x of [1, 11]) { t.r(x, 2, 4, 6, 'Я'); for (const y of [2, 4, 6]) { t.r(x, y, 4, 1, 'П'); t.p(x + 3, y, 'Ю'); } t.d(x + 1.5, 1, 1.5, 'x'); t.p(x + 1, 0, 'w'); }
    t.l(4, 1, 6, 3, 'Q'); t.l(6, 3, 8, 0, 'x'); t.l(8, 0, 11, 2, 'Q');
  },
  // Luvas de cobre com um fio esticado de uma à outra.
  peca_cobre: (t) => {
    luvas(t, 'П', 'Ю', 'Я', 'x', 'C');
    t.l(1, 13, 5, 10, 'Q'); t.l(5, 10, 9, 11, 'x'); t.l(9, 11, 14, 2, 'Q'); t.p(9, 5, 'w'); t.p(3, 11, 'w'); t.p(14, 1, 'w'); t.p(13, 4, 'x');
  },
  // Um fio de luz que se fecha numa volta, com o raio no meio.
  conjunto_rai: (t) => {
    t.pintar((x, y) => { const d = hypot(x - 7.5, y - 7.5); return d > 7.4 || d < 4.6 ? null : d > 6.6 ? 'C' : d > 5.4 ? ((x + y) % 5 ? 'x' : 'w') : 'Я'; });
    t.g(5, 3, '...QQ.\n..QQ..\n.QQ...\nwwwww.\n..QQ..\n.QQ...\n.Q....\nQ.....');
    t.r(11, 11, 3, 3, 'Ю'); t.p(11, 11, 'П'); t.p(13, 13, '9'); t.p(12, 12, 'w');
  },
  conjunto_setsu: (t) => {
    t.l(7, 9, 7, 7, 'I'); t.l(6, 10, 5, 10, 'I'); t.l(8, 10, 10, 10, 'I'); t.g(6, 8, '.w.\nwww\n.w.');
    const floco = (x, y) => t.g(x - 2, y - 3, '..w..\nw.w.w\nwwIww\n.IJI.\nwwIww\nw.w.w\n..w..');
    floco(7, 4); floco(3, 11); floco(12, 11);
    for (const [x, y] of [[2, 5], [12, 5], [7, 13]]) t.p(x, y, 'I');
  },
  peca_coracao: (t) => {
    capa(t, 'α', 'β', 'γ', 'δ', 'δ');
    for (const [x, y] of [[4, 7], [11, 6], [3, 11], [12, 11], [9, 13]]) { t.p(x, y, 'ε'); t.p(x, y + 1, 'γ'); }
    t.d(7.5, 8.5, 2.6, 'C'); t.d(7.5, 8.5, 1.8, 'y'); t.r(7, 8, 2, 2, 'w');
    t.l(7, 4, 7, 6, 'C'); t.l(5, 11, 4, 13, 'C'); t.l(10, 10, 12, 13, 'C');
  },
  peca_tear: (t) => {
    luvas(t, 'w', 't', 'T', 'υ', 'τ');
    t.l(2, 6, 9, 2, 'a'); t.l(4, 7, 11, 3, 'a'); t.l(6, 9, 14, 5, 'A'); t.p(2, 6, 'w'); t.p(14, 5, 'w');
    t.l(12, 11, 15, 14, 'a'); t.l(15, 11, 12, 14, 'a'); t.p(13, 12, 'r'); t.p(14, 13, 'r');
  },
  peca_quinta: (t) => {
    haste(t, 'δ', 'K');
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      t.l(10.5, 5, 10.5 + Math.cos(a) * 4.8, 5 + sin(a) * 4.8, ['f', 'a', 'l', 'P', 'y'][i]);
      t.p(10.5 + Math.cos(a) * 4.8, 5 + sin(a) * 4.8, 'w');
    }
    t.d(10.5, 5, 1.6, 'X'); t.p(10, 5, 'w'); t.p(11, 5, 'M');
  },
  peca_veu: (t) => {
    capa(t, 'u', 'X', 'K', 'v', 'O');
    t.a(7.5, 8.5, 2.6, 1, 'O'); t.l(7, 8, 7, 7, 'w'); t.l(7, 8, 9, 8, 'w');
    t.p(3, 12, 'c'); t.p(12, 9, 'c'); t.p(5, 6, 'c'); t.p(11, 13, 'O');
  },
  peca_avesso: (t) => {
    luvas(t, 'v', 'u', 'X', 'R', 'r');
    for (const [x, y] of [[10, 4], [12, 6], [3, 8], [5, 10]]) { t.p(x, y, 'M'); t.p(x + 1, y + 1, 'M'); }
    t.p(13, 3, 'w'); t.p(6, 7, 'w');
  },
  // Haste azul-noite com um pedaço de céu na ponta: três estrelas ligadas.
  peca_estelar: (t) => {
    haste(t, 'З', 'Ы');
    t.d(10, 5, 5.6, 'Ы'); t.d(10, 5, 4.7, 'Л');
    t.l(7, 6, 10, 2, 'ю'); t.l(10, 2, 13, 5, 'ю'); t.l(13, 5, 10, 8, 'ю'); t.l(10, 8, 7, 6, 'ю');
    for (const [x, y] of [[7, 6], [10, 2], [13, 5], [10, 8]]) t.p(x, y, 'w');
    t.g(9, 1, '.w.\nwYw\n.w.'); t.p(8, 3, 'П'); t.p(12, 7, 'Y'); t.p(14, 0, 'Y'); t.p(4, 3, 'ю'); t.p(3, 9, 'w'); t.p(13, 12, 'ю'); t.p(14, 12, 'w');
  },
  // Manto grande demais para o quadro: a barra passa dos lados e engole um par de botas pequenas.
  peca_desmedido: (t) => {
    t.pintar((x, y) => {
      if (y < 1 || y > 13) return null;
      const m = 4 + (y - 1) * 0.36;
      if (abs(x - 7.5) > m) return null;
      if (y > 11) return (x + y) % 3 ? 'z' : 'y';
      const dobra = (x + (y > 7 ? 1 : 0)) % 4;
      return x < 5 ? (dobra === 1 ? 'κ' : 'ι') : x < 10 ? (dobra === 3 ? 'λ' : 'κ') : dobra === 0 ? 'κ' : 'λ';
    });
    t.r(3, 1, 10, 3, 'Γ'); t.r(4, 1, 8, 1, 'Б'); t.p(7, 4, 'Y'); t.p(8, 4, 'y');
    t.l(7, 6, 7, 10, 'Y'); t.l(8, 6, 8, 10, 'y'); t.l(5, 8, 7, 6, 'Y'); t.l(10, 8, 8, 6, 'y');
    t.r(6, 14, 2, 1, 'N'); t.r(9, 14, 2, 1, 'N'); t.r(5, 15, 3, 1, '0'); t.r(9, 15, 3, 1, '0');
  },
  // Manto de cristal com três setas de ouro que sobem.
  peca_prodigio: (t) => {
    capa(t, 'e', 'l', 'ν', 'Y', 'y');
    for (const [y, c] of [[5, 'w'], [8, 'Y'], [11, 'y']]) { t.l(7, y, 4, y + 3, c); t.l(8, y, 11, y + 3, c); }
    for (const [x, y] of [[1, 5], [14, 3], [0, 10], [15, 9]]) { t.p(x, y, 'a'); t.p(x, y + 1, 'A'); }
  },
  // Luvas verdes de carteado com um dado na palma.
  peca_dado: (t) => {
    luvas(t, 'l', 'e', 'ν', 'z', 'y');
    t.g(8, 7, '.wwwwww.\nwББББББД\nwБKББKБД\nwББББББД'); t.g(8, 11, 'wБББKББД\nwББББББД\nwБKББKБД\n.ДДДДДД.');
    t.p(3, 2, 'Y'); t.p(2, 3, 'y'); t.p(4, 3, 'y'); t.p(3, 4, 'y');
  },
  // Haste de osso com uma boca redonda cheia de dentes.
  peca_goela: (t) => {
    haste(t, 'Б', 'Д');
    t.d(10, 5, 5.6, '9'); t.d(10, 5, 4.8, '7'); t.d(9.6, 4.6, 3.9, '8'); t.d(10, 5, 3.6, '0'); t.d(10, 5, 2, 'K');
    for (const [x, y, a, b] of [[10, 1, 10, 3], [10, 9, 10, 7], [6, 5, 8, 5], [14, 5, 12, 5]]) t.l(x, y, a, b, 'w');
    for (const [x, y] of [[7, 2], [13, 2], [7, 8], [13, 8]]) t.p(x, y, 'w');
    t.p(8, 3, 'Б'); t.p(12, 3, 'Б'); t.p(8, 7, 'Б'); t.p(12, 7, 'Б'); t.p(4, 14, 'Γ'); t.p(13, 13, 'Γ'); t.p(14, 14, 'Δ'); t.p(12, 14, 'Δ');
  },
  // Manto de cinza com um ovo trincado aceso nas costas.
  peca_ninho: (t) => {
    capa(t, 'φ', 'է', 'ը', 'թ', 'գ');
    t.pintar((x, y) => { const v = (y - 9) / (y < 9 ? 4.6 : 3.7); const u = (x - 7.5) / 3.3; const d = u * u + v * v; return d > 1 ? null : d > 0.68 ? 'թ' : u + v < -0.3 ? 'ը' : 'թ'; });
    t.l(7, 6, 8, 8, 'ա'); t.l(8, 8, 6, 10, 'ա'); t.l(6, 10, 8, 12, 'բ'); t.l(8, 8, 10, 9, 'բ');
    t.p(1, 13, 'բ'); t.p(14, 12, 'գ'); t.p(2, 3, 'գ'); t.p(13, 2, 'բ'); t.p(15, 7, 'ա'); t.p(0, 8, 'գ');
  },
  // Luvas de vidro: a de trás é o reflexo da outra.
  peca_outroLado: (t) => {
    luvas(t, 'Ф', 'Ч', 'Ш', 'χ', 'φ');
    t.l(15, 1, 1, 15, 'w'); t.l(14, 1, 0, 15, 'Э');
    t.p(10, 3, 'w'); t.p(11, 4, 'w'); t.p(3, 8, 'w'); t.p(13, 12, 'Ч'); t.p(14, 11, 'w'); t.p(12, 13, 'Ш');
  },
  // Haste com uma etiqueta para cada nome.
  peca_milNomes: (t) => {
    haste(t, 'υ', 'ω');
    t.g(7, 0, '.fffff.\nfFFFFFf\n.fffff.'); t.g(9, 4, '.aaaaa.\naAAAAAa\n.aaaaa.'); t.g(6, 8, '.eeeee.\nelllLLe\n.eeeee.');
    t.g(1, 4, '.PPP.\nPMMMP\n.PPP.'); t.l(8, 1, 11, 1, 'K'); t.l(10, 5, 13, 5, 'K'); t.l(7, 9, 9, 9, 'K'); t.l(2, 5, 3, 5, 'K');
    t.p(14, 9, 'w'); t.p(3, 1, 'w'); t.p(15, 2, 'Y');
  },
  // Manto azul com o ponteiro parado nas costas e a areia que não cai.
  peca_horaParada: (t) => {
    capa(t, 'З', 'Л', 'Ы', 'φ', 'ю');
    t.d(7.5, 9, 3.6, 'φ'); t.d(7.5, 9, 2.7, 'w'); t.l(7, 9, 7, 7, 'K'); t.l(7, 9, 9, 9, 'K');
    for (const [x, y] of [[1, 3], [14, 4], [0, 9], [15, 10], [2, 1], [13, 1]]) t.p(x, y, 'ю');
  },
  // Duas mãos, uma clara e uma escura, cada uma com a sua carta.
  peca_outraMao: (t) => {
    luvas(t, 'v', 'u', 'X', 'y', 'Y');
    t.g(10, 0, 'wwwww\nwTTTw\nwTMTw\nwMMMw\nwTMTw\nwwwww'); t.g(4, 9, 'wwwww\nwTTTw\nwTaTw\nwaaaw\nwTaTw\nwwwww');
    t.p(1, 3, 'M'); t.p(14, 13, 'a');
  },
  icone_moeda: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 7.5); return r > 6.6 ? null : r > 5.4 ? (x + y < 14 ? 'Y' : 'C') : r > 4.6 ? 'z' : 'y'; });
    t.g(5, 4, '.C..C.\n.CCCC.\n..CC..\n..CC..\n..CC..\n.CCCC.\n.CCCC.'); t.p(5, 5, 'Y'); t.p(4, 6, 'Y');
  },
};
