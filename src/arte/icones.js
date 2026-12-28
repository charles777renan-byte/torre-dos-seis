// Ícones de 16×16 feitos com formas simples. Cada letra é uma cor da paleta.
import { PINTORES_DE_BUILD } from './iconesDeBuild.js';
import { PINTORES_DE_SANGUE_E_TEMPO } from './iconesDeSangueETempo.js';
import { PINTORES_DE_TECNICAS } from './iconesDeTecnicas.js';
import { PINTORES_DE_CAMINHOS } from './iconesDeCaminhos.js';
import { PINTORES_DE_PACTOS } from './iconesDePactos.js';
import { PINTORES_DE_PECAS } from './iconesDePecas.js';
import { PINTORES_DA_LOJA } from './iconesDaLoja.js';
import { PINTORES_DA_VILA } from './iconesDaVila.js';
import { PINTORES_DE_CONQUISTAS } from './medalhas.js';
import { PINTORES_DE_RUPTURA } from './iconesDeRuptura.js';
import { PINTORES_DA_FORJA } from './iconesDaForja.js';

const T = 16;

/** Pequena tela com ponto, retângulo, disco, anel e linha. */
function tela() {
  const m = Array.from({ length: T }, () => Array(T).fill('.'));
  const p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < T && y < T) m[y][x] = c; };
  const pintar = (fn) => { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) p(x, y, fn(x, y)); };
  return {
    m, p, pintar,
    r: (x, y, l, a, c) => { for (let j = 0; j < a; j++) for (let i = 0; i < l; i++) p(x + i, y + j, c); },
    d: (cx, cy, raio, c) => pintar((x, y) => (Math.hypot(x - cx, y - cy) <= raio ? c : null)),
    a: (cx, cy, raio, esp, c) => pintar((x, y) => (Math.abs(Math.hypot(x - cx, y - cy) - raio) <= esp / 2 ? c : null)),
    l: (x1, y1, x2, y2, c) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) p(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, c); },
    g: (x, y, texto) => texto.trim().split('\n').forEach((l, j) => [...l.trim()].forEach((c, i) => { if (c !== '.') p(x + i, y + j, c); })),
  };
}

const PINTORES = {
  // ── Amuletos e poção ──
  icone_anel: (t) => {
    t.a(7.5, 10, 4.6, 2.2, 'χ'); t.pintar((x, y) => (Math.abs(Math.hypot(x - 7.5, y - 10) - 4.6) <= 1.1 && x + y < 14 ? 'φ' : null));
    t.g(4, 0, '..rr..\n.rqqr.\nrqwqrr\nrqqqrR\n.rrrR.\n..RR..'); t.r(5, 5, 6, 1, 'ψ');
  },
  icone_botas: (t) => {
    for (const [x, y] of [[0, 1], [6, 3]]) t.g(x, y, `
κκκκκ....
ικλκλ....
.ικκλ....
.ικκλ....
.ικκλ....
.ικκκλ...
.ικκκκκλ.
.ικκκκκκλ
.NNNNNNNN`);
    t.l(11, 1, 15, 1, 'B'); t.l(12, 14, 15, 14, 'B'); t.l(0, 13, 4, 13, 'W');
  },
  icone_runaPressa: (t) => {
    t.g(2, 1, '..αββββγ..\n.αββββββγ.\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\n.ββββββγγ.\n..βγγγγγ..');
    for (const y of [4, 7, 10]) { t.l(5, y + 2, 7, y, 'x'); t.l(8, y, 10, y + 2, 'x'); t.p(7, y, 'w'); t.p(8, y, 'w'); }
  },
  icone_runaAmpla: (t) => {
    t.g(2, 1, '..αββββγ..\n.αββββββγ.\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\nαβββββββγγ\n.ββββββγγ.\n..βγγγγγ..');
    t.a(7, 7.4, 3, 1, 'a'); t.d(7, 7.4, 1, 'A');
    for (const [x, y] of [[3, 3], [11, 3], [3, 12], [11, 12]]) t.p(x, y, 'a');
  },
  icone_ima: (t) => {
    t.pintar((x, y) => { const r = Math.hypot(x - 7.5, y - 7); return (y <= 7 ? r > 2.6 && r < 6.6 : y < 14 && Math.abs(x - 7.5) > 2.6 && Math.abs(x - 7.5) < 6.6) ? (y > 11 ? (x < 7 ? 't' : 'T') : x < 5 ? 'U' : x > 10 ? 'Z' : y < 3 ? 'P' : 'U') : null; });
    t.g(6, 9, '.AA.\nAwaa\nAaad\n.ad.'); t.p(7, 6, 'a'); t.p(8, 14, 'a');
  },
  icone_pocao: (t) => {
    t.r(6, 0, 4, 2, 'n'); t.r(6, 2, 4, 3, 'i'); t.p(6, 3, 'w'); t.r(5, 2, 6, 1, 'I');
    t.pintar((x, y) => { const r = Math.hypot(x - 7.5, y - 10); return r > 5.6 || y < 4 ? null : r > 4.6 ? 'i' : y < 8 + Math.sin(x * 1.2) * 0.6 ? 'I' : x + y > 20 ? 'R' : x < 6 ? 'q' : 'r'; });
    t.p(5, 9, 'w'); t.p(5, 10, 'w'); t.p(8, 11, 'p'); t.p(10, 9, 'p');
  },

  // ── Fusões ──
  icone_choque: (t) => {
    t.pintar((x, y) => {
      const r = Math.hypot(x - 7.5, y - 9);
      if (r > 6.3) return null;
      const gelo = x + Math.sin(y * 1.4) < 7.6;
      return r > 5.2 ? (gelo ? 'J' : 'g') : r > 3 ? (gelo ? 'I' : 'f') : gelo ? 'i' : 'F';
    });
    t.l(8, 3, 7, 6, 'w'); t.l(7, 6, 9, 9, 'w'); t.l(9, 9, 7, 12, 'w'); t.l(7, 12, 8, 15, 'w');
    t.g(1, 0, 'ww..\n..ww\nww..'); t.g(11, 0, 'ww..\n..ww\nww..');
  },
  icone_dancaTrovao: (t) => {
    t.pintar((x, y) => {
      const f = Math.hypot(x - 2, y - 13);
      return f > 9.5 && f < 13.4 && x > 1 && y < 14 ? (f > 12.3 ? 'G' : f > 11 ? 'F' : 'f') : null;
    });
    t.g(1, 4, `
....xxx
...xxx.
..xxx..
.xxxxxx
....xx.
...xx..
..xx...
..x....`);
    t.g(3, 5, 'w\n'); t.p(5, 5, 'w'); t.p(4, 6, 'w'); t.p(3, 7, 'w');
  },
  icone_farol: (t) => {
    t.pintar((x, y) => {
      const dx = x - 7.5; const dy = y - 7.5;
      const a = Math.atan2(dy, dx) + 0.6; const r = Math.hypot(dx, dy);
      const perto = Math.min(Math.abs(Math.sin(a)), 1) * r;
      if (r < 3) return r < 1.8 ? 'w' : 'G';
      if (perto < 0.5 + r * 0.24 && r < 9.8) return perto < r * 0.1 + 0.3 ? 'Y' : 'F';
      return r < 4.5 ? 'f' : null;
    });
  },
  icone_despertar: (t) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); const r = i % 2 ? 6.2 : 7.6;
      t.l(7.5 + c * 4, 7.5 + s * 4, 7.5 + c * r, 7.5 + s * r, i % 2 ? 'F' : 'Y');
    }
    t.d(7.5, 7.5, 4.6, 'F'); t.d(7.5, 7.5, 3.6, 'Y'); t.d(7.5, 7.5, 2, 'w');
  },
  icone_coroa: (t) => {
    t.a(7.5, 7.5, 5, 1.2, 'B');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3; const c = Math.cos(a); const s = Math.sin(a);
      t.l(7.5 + c * 3.6, 7.5 + s * 3.6, 7.5 + c * 7.4, 7.5 + s * 7.4, 'w');
      t.p(7.5 + c * 5 - s, 7.5 + s * 5 + c, 'I'); t.p(7.5 + c * 5 + s, 7.5 + s * 5 - c, 'I');
    }
    t.d(7.5, 7.5, 1.2, 'i');
  },
  icone_guarda: (t) => {
    t.pintar((x, y) => {
      const m = y < 8 ? 6.5 : 6.5 - (y - 7) * 0.85;
      const d = Math.abs(x - 7.5);
      if (y < 1 || m <= 0 || d > m) return null;
      return y < 3 || d > m - 1.2 ? 'i' : x < 7.5 ? 'J' : 'h';
    });
    t.r(4, 6, 3, 2, 'w'); t.r(9, 6, 3, 2, 'w'); t.p(6, 7, 'b'); t.p(9, 7, 'b'); t.r(6, 10, 4, 1, 'Z'); t.r(7, 11, 2, 1, 'Z');
  },
  icone_prisma: (t) => {
    t.pintar((x, y) => {
      const m = (y - 2) * 0.5; const d = Math.abs(x - 7);
      if (y < 2 || y > 12 || d > m + 0.5) return null;
      return y === 12 || d > m - 0.7 ? 'i' : x < 7 ? 'I' : 'J';
    });
    t.l(0, 10, 5, 8, 'w'); t.l(0, 11, 5, 9, 'Y');
    [['g', 5], ['f', 6], ['y', 7], ['l', 8], ['b', 9], ['P', 10]].forEach(([c, y], i) => t.l(9, 8 + (i > 3 ? 1 : 0), 15, y + (i - 2.5) * 0.9, c));
    t.p(7, 5, 'w');
  },
  icone_passoTrovao: (t) => {
    const raio = (x, y, a, b) => t.g(x, y, `..${a}${a}\n.${a}${a}.\n${a}${a}${b}${b}\n.${a}${b}.\n.${b}..\n${b}...`);
    raio(0, 9, 'D', 'D'); raio(4, 6, 'B', 'D');
    t.g(8, 0, `
...xxxx
..xxxx.
..xxx..
.xxxxxx
...xxx.
..xxx..
..xx...
.xx....
.x.....`);
    t.p(12, 1, 'w'); t.p(11, 2, 'w'); t.p(11, 3, 'w');
  },
  icone_legiao: (t) => {
    const rosto = (x, y) => t.g(x, y, `
.UUUUU.
UPPPPPU
UPPPPPU
UxxPxxU
UPPPPPU
.UZZZU.
U.U.U.U`);
    rosto(0, 0); rosto(9, 8);
    t.g(7, 1, 'Qxx\n..xx\n...xx'); t.l(12, 4, 9, 7, 'Q'); t.l(9, 7, 6, 8, 'x'); t.l(6, 8, 4, 11, 'Q'); t.l(4, 11, 8, 13, 'x');
  },
  icone_sentenca: (t) => {
    t.r(5, 0, 6, 12, 'x'); t.r(6, 0, 4, 12, 'Q'); t.r(7, 0, 2, 13, 'w');
    t.pintar((x, y) => { const f = Math.hypot(x - 7.5, (y - 12.5) * 2.4); return Math.abs(f - 6.8) < 1.1 ? 'y' : f < 3 ? 'w' : null; });
    t.p(2, 4, 'x'); t.p(3, 5, 'x'); t.p(2, 6, 'x'); t.p(13, 3, 'x'); t.p(12, 4, 'x'); t.p(13, 5, 'x');
  },
  icone_vazio: (t) => t.pintar((x, y) => {
    const dx = x - 7.5; const dy = y - 7.5; const r = Math.hypot(dx, dy);
    if (r > 7.7) return null;
    if (r < 2.9) return 'X';
    const b = (((Math.atan2(dy, dx) * 2) / (Math.PI * 2) + r * 0.13) % 1 + 1) % 1;
    return b < 0.18 ? 'W' : b < 0.4 ? 'M' : b < 0.65 ? 'P' : r > 6.6 ? null : 'U';
  }),
  icone_revoada: (t) => {
    t.g(1, 3, `
ww..........YY
www........YYY
wYww......wYYy
.wYYw....wYYy.
.wYYYwwwwwYYy.
..wYYYwwwYYy..
...yYwwwwYy...
....yYwwYy....
.....YwwY.....
....Yy..yY....
...Yy....yY...`);
    t.p(7, 1, 'l'); t.p(8, 1, 'l'); t.p(2, 13, 'l'); t.p(13, 13, 'l');
  },

  // ── Traços ──
  icone_teimosia: (t) => {
    t.g(1, 2, `
..rrr..rrr..
.rqqrrrrqrr.
rqwqrrrrrrrR
rqqrrrXrrrrR
rrrrrXrrrrRR
.rrrrrXrrRR.
..rrrXrrRR..
...rrrXRR...
....rrRR....
.....RR.....`);
    t.g(11, 6, '..y..\n.yyy.\nyyyyy\n..y..\n..y..\n..y..');
  },
  icone_olhar: (t) => {
    t.pintar((x, y) => {
      const d = Math.abs(y - 7.5); const m = 5.2 * (1 - ((x - 7.5) / 8) ** 2);
      if (d > m) return null;
      const r = Math.hypot(x - 7.5, y - 7.5);
      return d > m - 1.1 ? 'E' : r < 1.2 ? 'X' : r < 2.4 ? 'A' : r < 3.8 ? 'a' : 'w';
    });
    t.p(6, 6, 'w'); t.l(2, 1, 4, 2, 'a'); t.l(11, 2, 13, 1, 'a'); t.l(7, 0, 8, 0, 'a');
  },
  icone_refaz: (t) => {
    t.a(7.5, 7.5, 6, 2, 'e');
    t.r(6, 4, 4, 8, 'l'); t.r(4, 6, 8, 4, 'l'); t.r(7, 5, 2, 6, 'L'); t.r(5, 7, 6, 2, 'L');
    t.r(12, 1, 3, 3, 'l'); t.r(1, 12, 3, 3, 'l');
  },
  icone_golpeUnico: (t) => {
    t.g(2, 4, `
..ssNssNss..
.sssNssNssN.
.sssNssNssNs
.sssNssNssNs
.SSSNSSNSSNS
sssssssNSSSS
sssssssSSSS.
.SSSSSSSSS..
..yyyyyyy...
..zzzzzzz...`);
    t.l(1, 1, 3, 2, 'y'); t.l(7, 0, 7, 2, 'y'); t.l(13, 1, 11, 2, 'y'); t.l(0, 7, 1, 7, 'y'); t.l(14, 7, 15, 7, 'y');
  },
  icone_presenca: (t) => {
    t.g(1, 1, `
y.....y.....y.
yy...yYy...yy.
yYy.yYYYy.yYy.
yYYyYYYYYyYYz.
yYYYYYYYYYYyz.
yyrryybbyyrrz.
zzzzzzzzzzzzz.`);
    t.pintar((x, y) => { const f = Math.hypot(x - 7, (y - 10) * 1.9); return y > 9 && (Math.abs(f - 5) < 0.8 || Math.abs(f - 8) < 0.7) ? 'M' : null; });
  },
  // Um bilhete enrolado, com lacre.
  icone_chamado: (t) => {
    t.r(3, 2, 10, 12, 'n'); t.r(4, 3, 8, 10, 'w');
    t.r(1, 1, 14, 3, 'N'); t.r(2, 1, 12, 1, 'y'); t.r(1, 12, 14, 3, 'N'); t.r(2, 12, 12, 1, 'y');
    t.r(5, 5, 6, 1, 'N'); t.r(5, 7, 6, 1, 'N'); t.r(5, 9, 3, 1, 'N');
    t.r(9, 9, 3, 3, 'r');
  },

  // ── Esquiva e relíquias ──
  icone_esquiva: (t) => {
    t.l(0, 4, 5, 4, 'I'); t.l(1, 8, 6, 8, 'I'); t.l(0, 12, 5, 12, 'I');
    t.g(6, 1, `
...iii...
..iiiii..
..iiiii..
ii.iii...
.iiiii...
...iiiiii
..iiii...
.ii..ii..
.i....ii.
ii.....i.`);
  },
  icone_cinza: (t) => {
    t.pintar((x, y) => { const d = Math.hypot(x - 7.5, (y - 12) * 1.5); return d < 7 ? (d > 5.4 ? 'u' : 'v') : null; });
    t.g(3, 1, `
.....f....
....ff....
.f..fFf...
.ff.fFFf..
.fFffGFf..
.fFFFGGFf.
.fFGGGGFf.
..fFGwGf..
...fGGf...`);
    t.p(1, 3, 'F'); t.p(13, 5, 'F'); t.p(12, 1, 'f');
  },
  icone_geada: (t) => {
    t.r(6, 0, 4, 2, 'n'); t.r(5, 2, 6, 1, 'T'); t.r(6, 3, 4, 2, 'i');
    t.pintar((x, y) => {
      const d = Math.hypot(x - 7.5, y - 10);
      if (d > 5.6) return null;
      return d > 4.6 ? 'i' : y < 8 ? 'X' : x < 7 ? 'I' : 'J';
    });
    t.l(7, 8, 7, 13, 'w'); t.l(5, 9, 10, 12, 'w'); t.l(10, 9, 5, 12, 'w');
  },
  icone_sapato: (t) => {
    t.g(1, 3, `
....DBBB......
....DBBB......
....DBBB......
....DBWBB.....
...DBBWBBBB...
..DBBBBWWBBBB.
..DBBBBBBBBBBB
..zyyyyyyyyyyy
..zz.zyyyyyyy.`);
    t.l(0, 5, 3, 4, 'w'); t.l(0, 8, 2, 7, 'w'); t.l(1, 2, 4, 2, 'w');
  },
  icone_pedra: (t) => {
    t.pintar((x, y) => {
      const d = Math.hypot((x - 7) / 1.25, y - 9.5);
      return d < 5.2 ? (y < 7 ? 'T' : x < 6 ? 'V' : 'v') : null;
    });
    t.l(4, 9, 6, 9, 'X'); t.l(9, 9, 11, 9, 'X'); t.p(4, 8, 'X'); t.p(11, 8, 'X');
    t.g(9, 0, 'yyyy\n..y.\n.y..\nyyyy'); t.g(6, 1, 'yy\n.y\nyy');
  },
  icone_marionete: (t) => {
    t.l(2, 1, 13, 4, 'n'); t.l(2, 4, 13, 1, 'N');
    for (const [x, y] of [[3, 9], [7, 6], [12, 9]]) t.l(x, 3, x, y, 'T');
    t.g(3, 6, `
...PPP....
...PwP....
...PPP....
P.PPPPP..P
PPPPUPPPPP
...PPP....
..PP.PP...
..PP.PP...
..UU.UU...`);
  },
  icone_ampulheta: (t) => {
    t.r(3, 0, 10, 2, 'y'); t.r(3, 14, 10, 2, 'z'); t.r(3, 0, 10, 1, 'Y');
    t.pintar((x, y) => { const m = 0.8 + Math.abs(y - 7.5) * 0.62; return y > 1 && y < 14 && Math.abs(x - 7.5) < m ? (Math.abs(x - 7.5) > m - 1 ? 'i' : 'I') : null; });
    t.g(5, 4, 'FFFFFF\n.FFFF.\n..FF..'); t.p(7, 8, 'F'); t.p(7, 10, 'F'); t.g(5, 11, '..FF..\n.FFFF.\nFFFFFF');
    t.l(10, 2, 9, 5, 'w'); t.p(10, 4, 'w'); t.p(9, 6, 'w');
  },
  icone_colar: (t) => {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 - Math.PI / 2;
      const x = Math.round(7 + Math.cos(a) * 5.4); const y = Math.round(6 + Math.sin(a) * 4.8);
      t.r(x, y, 2, 2, i % 2 ? 'q' : 'r'); t.p(x, y, 'p');
    }
    t.r(6, 11, 4, 3, 'y'); t.p(6, 11, 'Y'); t.l(7, 14, 8, 15, 'z');
  },
  icone_pena: (t) => {
    t.pintar((x, y) => {
      const u = (x + (15 - y)) / 2; const v = (x - (15 - y)) / 2; // u sobe pela pena; v é a largura
      if (u < 4 || u > 14.6) return null;
      const m = 2.7 * Math.sin(((u - 3.6) / 11.6) * Math.PI) ** 0.7;
      if (Math.abs(v) > m) return null;
      return u > 11.5 ? 'n' : Math.abs(v) < 0.5 ? 'N' : v < 0 ? ((x + y * 2) % 5 === 0 ? 'z' : 'Y') : (x * 2 + y) % 5 === 0 ? 'z' : 'y';
    });
    t.l(1, 14, 5, 10, 'N'); t.p(0, 15, 'N');
  },

  // ── Habilidades especiais ──
  icone_pulsoArcano: (t) => {
    t.a(7.5, 7.5, 7, 1.2, 'y'); t.a(7.5, 7.5, 4.6, 1, 'Y');
    t.g(5, 5, '..ww..\n.wYYw.\nwYyyYw\nwYyyYw\n.wYYw.\n..ww..');
    for (const [x, y] of [[7, 0], [8, 0], [7, 15], [8, 15], [0, 7], [0, 8], [15, 7], [15, 8]]) t.p(x, y, 'w');
    for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) t.p(x, y, 'z');
  },
  icone_recinto: (t) => {
    t.pintar((x, y) => {
      const r = Math.hypot(x - 7.5, y - 11);
      if (y > 11 || r > 7.8) return null;
      return r > 6.6 ? 'M' : (x + y) % 4 === 0 ? 'U' : 'Z';
    });
    t.r(0, 12, 16, 1, 'M'); t.r(1, 13, 14, 1, 'U');
    t.g(5, 5, '..w..\n..w..\nwwwww\n..w..\n..w..');
  },
  icone_pausa: (t) => {
    t.d(7.5, 7.5, 7.4, 'T'); t.d(7.5, 7.5, 6, 'o');
    t.r(5, 4, 2, 8, 'w'); t.r(9, 4, 2, 8, 'w');
    for (const [x, y] of [[7, 1], [8, 1], [7, 14], [8, 14], [1, 7], [1, 8], [14, 7], [14, 8]]) t.p(x, y, 'y');
  },
  icone_contratempo: (t) => {
    const vulto = (x, a, b) => t.g(x, 1, `
..${a}${a}${a}.
.${a}${a}${a}${a}${a}
.${a}${a}${b}${b}${a}
..${b}${b}${b}.
..${a}${a}${a}.
.${a}${a}${a}${a}${a}
.${a}${a}${a}${a}.
..${a}${a}${a}.
..${a}.${a}.
.${a}...${a}`);
    vulto(0, 'u', 'u'); vulto(4, 'v', 'v'); vulto(9, 'i', 'i');
    t.l(0, 13, 14, 13, 'a'); t.l(12, 11, 15, 13, 'a'); t.l(12, 15, 15, 13, 'a');
  },

  // ── Golpes e habilidades próprias ──
  icone_golpeAsahi: (t) => {
    t.l(2, 1, 9, 10, 'n'); t.l(3, 1, 10, 10, 'N');
    t.g(8, 7, '.FF..\nFGGF.\nFGwGF\n.FGGF\n..FF.');
    for (const [a, b, c, d] of [[10, 12, 3, 15], [11, 12, 8, 15], [12, 12, 15, 15], [13, 11, 15, 10]]) t.l(a, b, c, d, 'f');
    t.l(7, 3, 12, 5, 'y'); t.l(9, 1, 14, 4, 'z');
  },
  icone_golpeNagi: (t) => {
    t.a(8, 8, 6.6, 1.6, 'D'); t.pintar((x, y) => { const r = Math.hypot(x - 8, y - 8); const a = Math.atan2(y - 8, x - 8); return Math.abs(r - 6.6) < 1 && (a > 1.2 || a < -2.2) ? 'W' : null; });
    t.r(10, 11, 5, 5, '.'); 
    t.g(4, 3, '..ooo..\n..ooo..\n..ooo..\n.wwww..\n.nnnnn.\n.nnnnnn\n.NNNNNN');
  },
  icone_golpeSetsu: (t) => { // o bloco de gelo na ponta do cabo, no instante em que bate
    t.l(1, 1, 8, 5, 'κ'); t.l(1, 2, 8, 6, 'λ'); t.r(1, 1, 2, 2, 'r'); t.p(1, 2, 'R');
    t.g(7, 1, 'wwwwwii\nwwwwiiJ\nwiiiwJJ\nwiIIwJJ\nwIIIwJJ\nwIIIwJh\niIIJwJh\niIJJJhh\nJJJhhhh\nhhhhhhh');
    t.l(8, 6, 10, 3, 'w');
    t.g(1, 10, 'w...wi...i....\n.w.iwwwwwwwwi.\n..iwIi.wI.iwIw\n.i.I..iw..I..i\nw..I.w..I..w..');
    t.p(4, 8, 'w'); t.p(2, 8, 'i'); t.p(5, 9, 'I'); t.p(14, 9, 'w');
  },
  icone_golpeRai: (t) => { // duas adagas cruzadas e a faísca onde elas se tocam
    for (const s of [0, 1]) {
      const em = (x) => (s ? 15 - x : x);
      t.l(em(3), 12, em(12), 3, 'w'); t.l(em(4), 12, em(13), 3, 'x'); t.l(em(3), 11, em(11), 3, 'φ'); t.p(em(13), 2, 'Q'); t.p(em(14), 1, 'Q');
      t.l(em(2), 10, em(5), 13, 'y'); t.l(em(1), 14, em(3), 12, 'д'); t.p(em(0), 15, 'ж');
    }
    t.d(7.5, 7.5, 1.7, 'w');
    for (const [x, y] of [[7, 3], [8, 4], [7, 11], [8, 12], [3, 7], [12, 8]]) t.p(x, y, 'Q');
  },
  icone_circuito: (t) => { // ele corre e o fio se fecha atrás dele
    t.pintar((x, y) => { const u = (x - 7.5) / 7; const v = (y - 8.5) / 5.6; const d = Math.hypot(u, v); return d > 1.06 || d < 0.72 ? null : d > 0.98 ? 'C' : d > 0.86 ? 'Q' : 'x'; });
    t.g(5, 5, '..wQ.\n.wQ..\nwwwQ.\n..wQ.\n.wQ..\n.Q...');
    t.d(12.5, 3.5, 2.5, 'K'); t.d(12.5, 3.5, 1.6, 'w'); t.p(12, 3, 'x'); t.p(15, 1, 'Q'); t.p(9, 1, 'Q'); t.p(15, 7, 'x');
  },
  icone_cargaChamas: (t) => {
    t.pintar((x, y) => {
      const u = (15 - x) / 15; const d = Math.abs(y - 7.5);
      const m = u < 0.35 ? 7 * Math.sqrt(u / 0.35) : 7 - (u - 0.35) * 4 + Math.sin(x * 1.7) * 1.4;
      if (d > m || (u > 0.6 && Math.sin(x * 1.9 + y * 1.3) > 0.55)) return null;
      return d < m * 0.3 ? 'G' : d < m * 0.6 ? 'F' : d < m * 0.85 ? 'f' : 'g';
    });
    t.l(4, 8, 11, 8, 'n'); t.g(11, 6, '.w.\nwGw\nwGw\n.w.');
  },
  icone_oitoVentos: (t) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      t.l(7.5 + c * 3, 7.5 + s * 3, 7.5 + c * 7, 7.5 + s * 7, i % 2 ? 'B' : 'W');
      t.p(7.5 + c * 7 - s, 7.5 + s * 7 + c, i % 2 ? 'D' : 'B');
    }
    t.d(7.5, 7.5, 2.3, 'D'); t.d(7.5, 7.5, 1.3, 'w');
  },
  icone_blocoEterno: (t) => { // ela dentro do bloco, que desliza
    t.g(4, 1, '..wwwwwwwi.\n.wwwwwwwii.\nwwwwwwwiiII\nwIIIIIIIwJJ\nwIЙЙЙЙIIwJJ\nwЙЙЙЙЙЙIwJJ\nwЙЙssssIwJJ\nwЙЙsEsEIwJJ\nwЙrrrrrIwJh\nwIЙrrrИIwJh\nwIЙИИИИIwJh\niIIИИИIIwhh\n.JJJJJJJJh.');
    t.l(1, 6, 2, 6, 'w'); t.l(1, 9, 2, 9, 'I'); t.l(1, 12, 2, 12, 'w'); t.l(1, 14, 12, 14, 'I'); t.l(3, 14, 5, 14, 'w');
  },
  // Fontes de dano dos andares 7 e 8, no resumo da partida
  icone_gigantes: (t) => { // a bota do Rei no instante em que toca o chão
    t.g(3, 0, '.wwwww..\nwwtwwtw.\n.БББДД..\n.БББДД..\n.λλλNN..\n.БББДД..\n.БББДДφφ\n.БББДДφχχ\n.ББДДДφχχψ\n.kkkkkkkkk');
    for (const [x, y, x2, y2] of [[1, 12, 0, 10], [3, 13, 2, 15], [8, 13, 8, 15], [12, 13, 14, 15], [14, 11, 15, 9]]) t.l(x, y, x2, y2, 'α');
    for (const [x, y] of [[0, 13], [5, 14], [10, 14], [15, 13]]) t.p(x, y, 'w');
  },
  icone_sopro: (t) => { // a cabeça do Dragão e o cone gelado que sai dela
    t.pintar((x, y) => { const u = x - 6; const d = Math.abs(y - 8 - u * 0.12); return u > 0 && d < 0.8 + u * 0.72 ? (d < u * 0.24 ? 'w' : d < u * 0.5 ? 'i' : 'I') : null; });
    t.g(0, 3, 'ЙЙ......\n.ЙЙwww..\nИ.wwwww.\n.wwyKwww\n.TwwwwwT\n..TTwT..\n..ИTT...\n.ИTTTT..\nИИTTTTT.');
  },
  icone_barril: (t) => { // o barril das Minas, com o pavio no fim
    t.g(3, 5, '..ΓΓΔΔΔ..\n.φφφχχχψ.\nΓΓΓΔΔΔΔΛΛ\nΓΓΓΔΔΔΔΛΛ\nΓΓΓΔΔΔΔΛΛ\nφφφχχχχψψ\nΓΓΓΔΔΔΔΛΛ\nΓΓΓΔΔΔΔΛΛ\n.φφφχχχψ.\n..ΓΔΔΔΛ..');
    t.l(7, 4, 9, 2, 'Б');
    for (const [x, y, c] of [[10, 1, 'ա'], [11, 0, 'բ'], [12, 2, 'բ'], [9, 0, 'գ'], [11, 2, 'ա'], [13, 0, 'գ']]) t.p(x, y, c);
  },
};

/** Nome → matriz de letras 16×16. */
export const ICONES_DESENHADOS = Object.fromEntries(Object.entries({ ...PINTORES, ...PINTORES_DE_PACTOS, ...PINTORES_DE_BUILD, ...PINTORES_DE_SANGUE_E_TEMPO, ...PINTORES_DE_PECAS, ...PINTORES_DE_TECNICAS, ...PINTORES_DE_CAMINHOS, ...PINTORES_DA_LOJA, ...PINTORES_DA_VILA, ...PINTORES_DE_CONQUISTAS, ...PINTORES_DE_RUPTURA, ...PINTORES_DA_FORJA }).map(([nome, pintar]) => {
  const t = tela();
  pintar(t);
  return [nome, t.m];
}));
