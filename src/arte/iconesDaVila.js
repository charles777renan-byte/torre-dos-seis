// Ícones da Vila: o que cada morador perdeu, os pratos de Berta, as relíquias de Otto e de Haldo e o que Mirela e Nara ensinam. Mesmas ferramentas de icones.js.
const { hypot, abs } = Math;

/** Um prato fundo de barro, com o que vai dentro. A borda fica na linha 8. */
const tigela = (t, [claro, meio, escuro], [luz, caldo]) => {
  t.pintar((x, y) => { const m = abs(x - 7.5); return y > 8 && y < 14 && m < 7.4 - Math.max(0, y - 10) * 1.3 ? (x < 5 ? claro : x < 10 ? meio : escuro) : null; });
  t.r(5, 14, 6, 1, escuro); t.r(1, 7, 14, 2, claro); t.r(9, 7, 6, 2, meio); t.r(0, 8, 1, 1, claro); t.r(15, 8, 1, 1, escuro);
  t.r(2, 7, 12, 1, caldo); t.r(3, 7, 4, 1, luz);
};
const vapor = (t, xs) => { for (const x of xs) { t.p(x, 4, 'T'); t.p(x + 1, 3, 't'); t.p(x + 1, 2, 'T'); t.p(x, 1, 't'); t.p(x, 0, 'T'); } };

export const PINTORES_DA_VILA = {
  // ── O que se perdeu na torre ──
  /** Caneca de madeira com espuma. */
  icone_caneca: (t) => {
    t.r(2, 4, 9, 11, 'κ'); t.r(2, 4, 3, 11, 'ι'); t.r(9, 4, 2, 11, 'λ'); for (const x of [5, 8]) t.r(x, 5, 1, 9, 'λ');
    t.r(2, 6, 9, 1, 'χ'); t.r(2, 6, 3, 1, 'φ'); t.r(2, 12, 9, 1, 'χ'); t.r(2, 12, 3, 1, 'φ'); t.r(2, 14, 9, 1, 'λ');
    t.g(11, 6, 'ιι.\n.κι\n..κ\n..κ\n.κλ\nλλ.');
    t.g(1, 1, '..ww..www..\n.wwwwwwwwt.\nwwwwwwwttTt\nwwtwwwttwTT\n.w...w..t..');
  },
  /** Martelo de forja, com o cabo enrolado em couro. */
  icone_marteloDeOtto: (t) => {
    t.l(4, 15, 9, 6, 'λ'); t.l(5, 15, 10, 6, 'κ'); t.l(3, 14, 8, 5, 'ι'); for (const [x, y] of [[4, 13], [5, 11]]) { t.l(x - 1, y, x + 2, y + 1, 'g'); }
    t.g(2, 0, `
...φφ.......
..φφφφφ.....
.wφφφφφφφ...
φφφφφφφφχχ..
.χχφφφχχχχψ.
..ψχχχχχχψψψ
....ψχχχψψψψ
......ψψψψψ.
........ψψ..`);
  },
  /** Novelo de linha lilás, com a agulha espetada. */
  icone_novelo: (t) => {
    t.g(0, 3, `
....UUUUU.......
..UUPPMMPUU.....
.UPPMMPPMMPU....
.UPMMPPMMPPMU...
UPMMPPMMPPMMPU..
UPMPPMMPPMMPPU..
UMMPUUUUPPMPPU..
UPPUMMPPUUPPUU..
UPUMMPPMMPUPUU..
.UPPPMMPPMPUU...
.UUPPPMMPPUUU...
..UUUPPPPUUUUPP.
....UUUUUU....P.`);
    t.l(9, 5, 14, 0, 'φ'); t.l(10, 5, 15, 0, 'χ'); t.p(14, 0, 'w'); t.p(13, 1, 'w');
  },

  /** Medalha de ouro da guarda, na fita azul. */
  icone_medalhaDeNara: (t) => {
    t.g(2, 0, 'IIJJ..JJII\n.IIJJJJII.\n.JIIJJIIJ.\n..JIIIIJ..\n..JJIIJJ..\n...JJJJ...');
    t.d(7.5, 10.2, 5.2, 'z'); t.d(7.2, 9.8, 4.4, 'y'); t.a(7.5, 10.2, 3.4, 0.9, 'z');
    t.g(5, 7, '..Y..\n..Y..\nYYwYY\n.YYY.\n.Y.Y.'); t.l(3, 9, 4, 7, 'w');
  },
  /** Folha arrancada de um livro de magia, com o canto dobrado e uma runa. */
  icone_paginaDeMirela: (t) => {
    t.g(1, 0, `
.ББББББББ....
.БББББББББД..
.БWWБWWWБДЖД.
.БББББББББДДД
.БББПБББББББД
.ББPwPБББББББ
.БPwMwPБWWWБД
.ББPwPББББББД
.БББPББББWWБД
.БББББББББББД
.БWWWWБWWWББД
.БББББББББББД
.БWWWБWWWWWБД
.БББББББББДДД
.ДБДББДБДЖДД.
..Д..Д.Д.....`.replaceAll('W', 'τ').replace('БББПБ', 'БББPБ'));
  },
  /** Carta de tarô com um olho aberto entre duas luas. */
  icone_cartaDeVesna: (t) => {
    t.r(3, 0, 10, 16, 'Б'); t.r(12, 1, 1, 15, 'Д'); t.r(4, 15, 9, 1, 'Д'); t.r(4, 1, 8, 14, 'U'); t.r(4, 1, 8, 1, 'P'); t.r(5, 2, 6, 12, 'Z');
    t.g(4, 5, '..yyyy..\n.ywwwwy.\nywwllwwy\nywlKKlwy\n.ywllwy.\n..yyyy..');
    t.g(6, 2, '.YY.\nY..Y'); t.g(6, 12, 'y..y\n.yy.');
  },
  /** Ídolo de jade: um bicho sentado, com olhos de ouro, sobre a base de pedra. */
  icone_estatuetaDeHaldo: (t) => {
    t.g(3, 0, `
.W.....W..
.WB...BD..
.WBBBBBD..
.WBBBBBD..
.ByBBByD..
.BBBKBBD..
..BBBBD...
.WBBBBBD..
WBBDBBBBD.
WBBDBDBBD.
WBBDBDBBD.
.BWBDWBD..`);
    t.r(2, 12, 12, 2, 'α'); t.r(9, 12, 5, 2, 'β'); t.r(1, 14, 14, 2, 'β'); t.r(9, 14, 6, 2, 'γ'); t.r(1, 14, 5, 1, 'α');
  },

  /** Mapa dobrado em três, com uma trilha até a marca. */
  icone_mapaDeAia: (t) => {
    t.g(0, 1, `
.ББББ......ББББ.
БББББББ..БББББДД
БББББЖДББДБББББД
БεεББЖДББДБJJББД
БεεεБЖДББДБJIJБД
БεζεБЖДББДББJJБД
БББББЖДББДБББББД
БББББЖДББДБББББД
БgББгЖДББДБgБgБД
БББББЖgББДББgББД
БgБББЖДБgДБgБgБД
ББgБgЖДБgДБББББД
БББgБЖДБgДgБgББД
БББББЖДББgБББББД
ДББББЖДББДБББДДД
.ДДД...ДД..ДДД..`.replaceAll('г', 'g').replaceAll('g', 'Я'));
  },
  /** Engrenagem de latão, com oito dentes e o eixo vazado. */
  icone_engrenagemDeOrin: (t) => {
    t.pintar((x, y) => {
      const [u, v] = [x - 7.5, y - 7.5];
      const r = hypot(u, v);
      const dente = Math.cos(Math.atan2(v, u) * 8) > -0.1;
      if (r > (dente ? 7.7 : 5.9) || r < 1.9) return null;
      if (r < 2.9) return u + v < 0 ? 'z' : 'N';
      if (r > 5.9) return u + v < -3 ? 'Y' : u + v > 5 ? 'C' : 'y';
      return r > 5 ? 'z' : u + v < -3.4 ? 'Y' : u + v < 2.4 ? 'y' : 'C';
    });
    for (const [x, y] of [[7, 3], [8, 3], [3, 7], [3, 8], [12, 7], [12, 8], [7, 12], [8, 12]]) t.p(x, y, 'z');
  },
  /** Lente de luneta no aro de latão, com o céu dentro. */
  icone_lenteDoArquimago: (t) => {
    t.pintar((x, y) => { const [u, v] = [x - 6.5, y - 6.5]; const r = hypot(u, v); return r > 6.9 ? null : r > 5.6 ? (u + v < 0 ? 'y' : 'z') : r > 4.8 ? 'C' : u + v < -3 ? 'i' : u + v < 1.5 ? 'I' : u + v < 5 ? 'J' : 'H'; });
    t.p(3, 4, 'w'); t.p(4, 3, 'w'); t.p(3, 5, 'w'); t.g(6, 5, '..w..\n..w..\nwwYww\n..w..\n..w..'); t.p(4, 9, 'Y'); t.p(9, 3, 'w');
    t.l(11, 11, 14, 14, 'λ'); t.l(12, 11, 15, 14, 'κ'); t.l(11, 12, 14, 15, 'λ'); t.p(15, 15, 'λ'); t.p(11, 11, 'y'); t.p(12, 11, 'z'); t.p(11, 12, 'z');
  },

  // ── Os pratos de Berta ──
  icone_ensopado: (t) => {
    vapor(t, [4, 10]); tigela(t, ['ι', 'κ', 'λ'], ['F', 'f']);
    t.g(4, 5, '.ll...Я.\nllf..ЯЮЯ'); t.p(12, 6, 'F'); t.r(3, 10, 3, 1, 'y'); t.r(9, 12, 2, 1, 'λ');
  },
  /** Uma fatia vista de lado: massa trançada em cima, amoras no meio. */
  icone_torta: (t) => {
    t.g(0, 1, `
.........ll.....
.....UPPll......
....UPMPPU......
....UUPPUU.ιι...
...ιιιUUιιιιιιι.
..ιιΠΠιιΠΠιιΠΠκ.
.ιιΠΠιιΠΠιιΠΠικλ
ικκικκικκικκικκλ
UPPMPPUPPMPPUPPZ
PMPPUPPMPPUPPMPZ
UPPUPPMPPUPPMPUZ
ικκκκκκκκκκκκκκλ
.κλλλλλλλλλλλλλ.
wmmφφφφφφφφφφχχχ
..χχχχχχχχχψψψ..`.replaceAll('Π', 'П'));
  },
  icone_mingau: (t) => {
    tigela(t, ['i', 'I', 'J'], ['w', 'A']);
    t.g(3, 1, '...A......\n..Awa..A..\n..Awa.Awa.\nA.Aad.Aad.\nwa.d..Aad.\nadd....d..');
    t.p(12, 3, 'w'); t.p(1, 3, 'A'); t.r(3, 10, 2, 1, 'w'); t.p(6, 12, 'i');
  },

  // ── As relíquias de Otto ──
  /** Uma vela presa de cabeça para baixo: a chama desce roxa. */
  icone_vela: (t) => {
    t.r(4, 0, 8, 2, 'z'); t.r(4, 0, 3, 2, 'y'); t.r(6, 2, 4, 1, 'z');
    t.r(5, 2, 6, 6, 't'); t.r(9, 2, 2, 6, 'T'); t.r(5, 2, 2, 6, 'w'); t.p(5, 8, 't'); t.p(10, 8, 'T'); t.p(10, 9, 'T'); t.r(7, 8, 2, 1, 'K');
    t.pintar((x, y) => { const m = abs(x - 7.5); const k = (y - 9) / 6.5; return y > 8 && k <= 1 && m < 2.9 * Math.sin(Math.PI * (0.28 + k * 0.72)) + 0.2 ? (m < 1 && y < 13 ? 'w' : m < 1.8 && y < 14 ? 'M' : 'P') : null; });
    t.p(2, 11, 'U'); t.p(13, 13, 'U'); t.p(12, 10, 'P');
  },
  /** Metade sol, metade lua. */
  icone_duasFaces: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 7.5); const sol = x + y < 15; return r > 7.4 ? null : r > 6.2 ? (sol ? 'z' : 'ω') : r > 5.4 ? (sol ? 'Y' : 'V') : sol ? 'y' : 'υ'; });
    t.l(12, 2, 2, 12, 'K'); t.l(13, 2, 3, 12, 'K');
    t.g(3, 3, '.zz.\nzYwz\nzwYz\n.zz.'); for (const [x, y] of [[4, 8], [8, 4], [2, 5], [5, 2]]) t.p(x, y, 'z');
    t.g(8, 8, '.ttt\ntt..\nt...\ntt.t\n.tt.');
  },

  // ── O que Haldo catalogou ──
  /** Espelho de mão, trincado de lado a lado. */
  icone_espelho: (t) => {
    t.pintar((x, y) => { const r = hypot((x - 7.5) / 5.6, (y - 5.8) / 6); return r > 1 ? null : r > 0.78 ? (x + y < 12 ? 'φ' : 'χ') : x + y < 9 ? 'Ф' : x + y < 14 ? 'Ч' : 'Ш'; });
    t.l(6, 1, 8, 5, 'Э'); t.l(8, 5, 5, 8, 'Э'); t.l(8, 5, 12, 7, 'Э'); t.l(10, 6, 9, 10, 'Э'); t.p(9, 5, 'w'); t.p(5, 4, 'w');
    t.r(6, 11, 4, 1, 'χ'); t.r(7, 12, 2, 4, 'κ'); t.r(7, 12, 1, 4, 'ι'); t.r(6, 15, 4, 1, 'λ');
  },
  /** Estrela gordinha, com um brilho que escapa. */
  icone_estrela: (t) => {
    t.pintar((x, y) => {
      const [u, v] = [x - 7, y - 8.4];
      const a = ((Math.atan2(u, -v) / (Math.PI * 2)) * 5 + 5) % 1;
      const borda = 7.6 - 8.2 * Math.min(a, 1 - a);
      const r = hypot(u, v);
      return r > borda + 0.3 ? null : r > borda - 0.8 ? 'z' : u + v < -2 ? 'Y' : u > 2.4 ? 'F' : 'y';
    });
    t.p(5, 8, 'K'); t.p(9, 8, 'K'); t.p(5, 9, 'K'); t.p(9, 9, 'K'); t.p(7, 10, 'g'); t.p(6, 5, 'w'); t.p(5, 6, 'w');
    t.g(12, 0, '.w.\nwYw\n.w.'); t.p(1, 3, 'Y'); t.p(14, 12, 'Y');
  },

  // ── O que Mirela e Nara ensinam ──
  /** Um raio no meio de duas setas que correm em roda. */
  icone_sobrecarga: (t) => {
    t.pintar((x, y) => { const [u, v] = [x - 7.5, y - 7.5]; const r = hypot(u, v); const a = Math.atan2(v, u); const corte = Math.sin(a * 2 - 0.5) > 0.86; return r > 7.4 || r < 5.4 || corte ? null : r > 6.4 ? 'P' : u + v < 0 ? 'M' : 'U'; });
    t.g(10, 0, 'M...\nMMM.\nMMMM\n'); t.g(2, 13, 'PPPP\n.PPP\n...P');
    t.g(4, 2, '....xx..\n...xxx..\n..xwx...\n.xwwx...\nxwwwwwx.\nxxxwwx..\n..xwx...\n.xwx....\n.xx.....\n.x......');
  },
  /** O escudo segura, e a lâmina de luz volta. */
  icone_contragolpe: (t) => {
    t.pintar((x, y) => { const m = abs(x - 5.5); const meia = y < 9 ? 5.4 : 5.4 * Math.sqrt(Math.max(0, 1 - ((y - 8.6) / 6.6) ** 2)); return y < 1 || m > meia ? null : m > meia - 1.1 || y < 2 || (y > 13 && m < 1.6) ? (x < 5 ? 'w' : 'φ') : x < 5.6 ? 'I' : 'J'; });
    t.r(5, 4, 2, 7, 'm'); t.r(3, 6, 6, 2, 'm');
    t.l(15, 1, 9, 8, 'w'); t.l(15, 2, 10, 8, 'Q'); t.l(9, 9, 14, 14, 'w'); t.l(10, 8, 15, 13, 'Q'); t.p(9, 8, 'w'); t.p(12, 8, 'F'); t.p(14, 8, 'F'); t.p(13, 6, 'f'); t.p(13, 10, 'f');
  },
};
