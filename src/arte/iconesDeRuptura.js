// Ícones das Rupturas, do Lume, do Brilho e das fontes de dano das Geleiras. Mesmas ferramentas de icones.js.
// Cada Ruptura é uma forma só, grande, que se reconhece mesmo no tamanho pequeno da casa do poder.
const { hypot, abs, atan2, cos, sin, PI } = Math;

export const PINTORES_DE_RUPTURA = {
  // Maré Alta: uma onda que se dobra sobre si mesma.
  icone_rupMare: (t) => {
    t.g(0, 1, `
.....wiii.......
...wiAAAAii.....
..wAAaaaaAAi....
.wAaaaaddaaAi...
.wAaadd..daaAi..
iAaad......daA..
iAaad.....w.da..
iAaad....iA.....
iAaaad.....i....
iAaaaad.........
iAaaaaadd.....ww
iAaaaaaaaddddaaA
aaaadaaaaaaaaaad
JdaaddaaaJddaadJ
.JddJJdddJJddJJ.`);
  },
  // Estouro: uma vítima que vira estrela de fogo, com quatro pedaços voando.
  icone_rupEstouro: (t) => {
    t.pintar((x, y) => {
      const [dx, dy] = [x - 7.5, y - 7.5];
      const giro = atan2(dy, dx) + 0.3;
      const longa = Math.round((giro / PI) * 4) % 2 === 0;
      const ponta = 3.9 + (longa ? 5.4 : 2.6) * (1 - abs(sin(giro * 4))) ** 1.1;
      const r = hypot(dx, dy);
      return r > ponta ? null : r < 2.2 ? 'w' : r < 3.4 ? 'G' : r < 5 ? 'F' : 'f';
    });
    for (const [x, y] of [[2, 1], [13, 3], [14, 13], [2, 12]]) { t.r(x, y, 2, 2, 'F'); t.p(x + 1, y + 1, 'g'); }
  },
  // Arremate: caveira partida ao meio, com as metades fora do lugar.
  icone_rupArremate: (t) => {
    t.g(0, 1, `
...ББББ.........
..ББББ..ББББ....
.ББББББ..БББД...
.БББББ..ББББДД..
.БББББ.ББББББД..
.БKKББ..БKKБДД..
.KPKKБ.БKKPKДД..
.KPPKБ..KPPKДЖ..
.БKKБ..ББKKДДЖ..
.ББББK.ББББДДЖ..
..ББK..KБДДДЖ...
...ББ...БДДЖ....
...ДБ.Д.ДБ.Ж....
...Д..Д.Д..Ж....`);
  },
  // Insistência: três cortes em fila, cada um maior e mais aceso que o anterior.
  icone_rupInsistencia: (t) => {
    const corte = (x, y, n, a, b, c) => { for (let i = 0; i < n; i++) { const m = Math.round(sin((i / (n - 1)) * PI) * 1.4); const cx = x + (n - 1 - i) * 0.55; t.p(cx, y + i, b); if (m) t.p(cx - 1, y + i, c); if (m > 0 && n > 8) t.p(cx + 1, y + i, a); } };
    corte(0, 9, 6, 'z', 'C', 'z'); corte(4, 5, 9, 'F', 'F', 'C'); corte(9, 1, 14, 'w', 'Y', 'F');
  },
  // Galope: uma ferradura em disparada, com o vento que entra por ela.
  icone_rupGalope: (t) => {
    t.pintar((x, y) => {
      const [dx, dy] = [x - 8.6, y - 7.5];
      const r = dx > 0 ? hypot(dx, dy) : abs(dy) + (dx < -3 ? 0.5 : 0);
      if (dx < -3.6 || r > 6.9 || r < 3.4) return null;
      return r > 5.9 ? (y < 8 ? 'φ' : 'ψ') : r > 4.3 ? (y < 8 ? 't' : 'φ') : 'χ';
    });
    for (const [x, y] of [[7, 2], [10, 3], [13, 6], [13, 9], [10, 12], [7, 13]]) t.p(x, y, 'K');
    t.l(0, 5, 6, 5, 'W'); t.l(2, 7, 9, 7, 'w'); t.l(1, 8, 8, 8, 'B'); t.l(0, 10, 5, 10, 'W'); t.l(0, 2, 3, 2, 'B'); t.l(0, 13, 3, 13, 'B');
  },
  // Trinca: uma placa de vidro com a rachadura que se abre.
  icone_rupTrinca: (t) => {
    t.pintar((x, y) => {
      const m = abs(x - 7.5) + abs(y - 7.5);
      if (m > 10.2 || abs(x - 7.5) > 7 || abs(y - 7.5) > 7) return null;
      return m > 9 || abs(x - 7.5) > 6 || abs(y - 7.5) > 6 ? (x + y < 15 ? 'i' : 'J') : x + y < 11 ? 'Ч' : x + y < 20 ? 'Ш' : 'Щ';
    });
    const risco = [[9, 0, 7, 3], [7, 3, 9, 6], [9, 6, 6, 9], [6, 9, 8, 12], [8, 12, 6, 15]];
    for (const [a, b, c, d] of risco) { t.l(a, b, c, d, 'K'); t.l(a + 1, b, c + 1, d, 'w'); }
    t.l(9, 6, 13, 8, 'K'); t.l(6, 9, 2, 7, 'K'); t.l(7, 3, 4, 2, 'K');
  },
  // Anteparo: um escudo cheio, com a faixa de luz do golpe que ele segurou.
  icone_rupAnteparo: (t) => {
    t.pintar((x, y) => {
      const dx = abs(x - 7.5);
      const m = y < 1 || y > 15 ? -1 : y < 8 ? 6.6 : 6.6 * Math.sqrt(Math.max(0, 1 - ((y - 7) / 8.4) ** 2));
      if (dx > m) return null;
      const borda = dx > m - 1.3 || y < 2;
      if (borda) return x < 8 ? 'Y' : 'z';
      return x < 8 ? 'H' : 'h';
    });
    t.l(4, 9, 10, 3, 'I'); t.l(4, 10, 11, 3, 'i'); t.l(5, 11, 11, 5, 'I'); t.l(8, 11, 11, 8, 'I');
    t.g(9, 0, '..w..\n..w..\nwwYww\n..w..\n..w..');
  },
  // Sede: uma gota que cura.
  icone_rupSede: (t) => {
    t.pintar((x, y) => {
      if (y > 15) return null;
      const m = y < 6 ? (y + 0.6) * 0.62 : Math.sqrt(Math.max(0, 5.6 ** 2 - (y - 9.6) ** 2));
      const dx = x - 7.5;
      if (abs(dx) > m) return null;
      return dx < -m + 1.6 ? 'L' : dx > m - 1.8 || y > 13 ? 'e' : 'l';
    });
    t.r(7, 7, 2, 6, 'w'); t.r(5, 9, 6, 2, 'w');
  },

  // Lume: a luz que o guardião deixa.
  icone_lume: (t) => {
    t.d(7.5, 7.5, 4.6, 'F'); t.d(7.5, 7.5, 3.7, 'Q'); t.d(7, 7, 2.2, 'w');
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; const [de, ate] = i % 2 ? [6.4, 7.2] : [6.2, 7.6]; t.l(7.5 + cos(a) * de, 7.5 + sin(a) * de, 7.5 + cos(a) * ate, 7.5 + sin(a) * ate, i % 2 ? 'C' : 'y'); }
  },
  // Brilho: a faísca pequena de quem já tem tudo.
  icone_brilho: (t) => {
    const faisca = (cx, cy, n, claro, cor) => t.pintar((x, y) => { const [dx, dy] = [abs(x - cx), abs(y - cy)]; const m = (n - Math.max(dx, dy)) * 0.36; return Math.max(dx, dy) > n || Math.min(dx, dy) > m ? null : dx + dy < n * 0.5 || Math.min(dx, dy) < 0.6 && Math.max(dx, dy) < n * 0.75 ? claro : cor; });
    faisca(6, 9, 6, 'w', 'y'); faisca(13, 3, 2, 'w', 'Y'); faisca(14, 13, 1, 'Y', 'F');
  },

  // Disparada: um risco de luz sobre o gelo e as três faíscas.
  icone_disparada: (t) => {
    t.pintar((x, y) => {
      const u = (x + (15 - y)) / 30; // do canto de baixo ao de cima
      const longe = abs((x - 15 + y) + sin(u * PI) * 2.2) / 1.41;
      const m = Math.max(0, u - 0.06) * 4.6;
      return u > 0.72 || longe > m ? null : longe < m * 0.35 ? 'w' : longe < m * 0.7 ? 'A' : 'b';
    });
    t.d(11, 4.5, 3.9, 'b'); t.d(11, 4.5, 3, 'i'); t.d(11.5, 4, 1.9, 'w');
    for (const [x, y] of [[3, 4], [13, 12], [8, 14]]) { t.p(x, y, 'w'); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.p(x + i, y + j, 'a'); }
  },
  // Degelo: o gelo que pinga e vira água.
  icone_degelo: (t) => {
    t.g(0, 0, `
IiiiiiIiiiiiiiII
iwwIiiIiiwiiIiIJ
.iwIiJ.iwiIJiwIJ
.iwIJ..iwIIJiIJ.
.iiIJ..iiIJ..IJ.
..iIJ..iiIJ..J..
..iJ....iJ......
..I.....IJ......
........J...a...
..a.............
.......a........`);
    t.pintar((x, y) => { const c = 12 + sin(x * 0.9) * 0.9; return y < c - 0.4 ? null : y < c + 0.8 ? 'A' : y < c + 2 ? 'a' : 'd'; });
  },
  // Sombra da Serpente: o dorso que passa por baixo do gelo.
  icone_lago: (t) => {
    t.pintar((x, y) => { const r = hypot((x - 7.5) / 7.9, (y - 7.5) / 7.4); return r > 1 ? null : r > 0.87 ? (y < 8 ? 'i' : 'I') : 'Ш'; });
    t.g(2, 3, `
.....ЧЧ.....
.......ЦЦЦ..
..Ч...ЦЦЦЦЦ.
.....ЦЦЦЦyЦЦ
.....ЦЦЦЦЦЦ.
.....ЦЦЦ....
..ЦЦЦЦЦЦ....
.ЦЦЦЦЦЦ..Ч..
ЦЦЦ....ЧЧ...
.ЦЦ.........`);
  },
  // Golpes das feras: a marca de uma pata com garras.
  icone_feras: (t) => {
    t.g(0, 0, `
....w.....w.....
....Ф.....Ф.....
...ФФФ...ЧЧЧ....
.w.ФФФ...ЧЧЧ..w.
.Ф.ФФФ...ЧЧЧ..Ч.
ФФФ.Ф.....Ч..ЧЧЧ
ФФФ..........ЧЧШ
ФФФ...ФФФЧ...ЧШШ
.Ф...ФФФЧЧЧ...Ш.
....ФФФЧЧЧЧЧ....
...ФФФЧЧЧЧЧШШ...
...ФФЧЧЧЧЧШШШ...
...ФЧЧЧЧЧШШШШ...
...ЧЧЧШ..ШШШШ...
....ЧШ....ШШ....`);
  },
};
