// Ícones dos oito pactos e da União dos Seis. Mesmas ferramentas de icones.js.
const { sin, cos, abs, hypot, PI } = Math;

export const PINTORES_DE_PACTOS = {
  /** Frasco de sangue quase no fim. */
  icone_pactoSangue: (t) => {
    t.r(6, 0, 4, 2, 'n'); t.r(6, 0, 4, 1, 'Γ'); t.r(6, 2, 4, 3, 'i'); t.r(5, 2, 6, 1, 'I');
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 10); return r > 5.6 || y < 5 ? null : r > 4.6 ? (x < 7 ? 'i' : 'I') : y < 9 ? 'X' : x < 6 ? 'q' : x < 10 ? 'r' : 'R'; });
    t.l(4, 9, 11, 9, 'q'); t.p(5, 7, 'w'); t.p(5, 8, 'w'); t.p(13, 3, 'r'); t.p(2, 4, 'r');
  },
  /** Bota de ferro que racha o chão. */
  icone_pactoPasso: (t) => {
    t.pintar((x, y) => (y < 9 && x > 3 && x < 10 ? (x < 6 ? 'φ' : x < 8 ? 'χ' : 'ψ') : y > 7 && y < 12 && x > 3 && x < 14 ? (y < 9 ? 'φ' : x < 7 ? 'χ' : 'ψ') : null));
    t.r(3, 0, 8, 2, 'y'); t.r(3, 1, 8, 1, 'z'); t.l(4, 5, 9, 5, 'ψ'); t.r(3, 11, 12, 2, 'K');
    t.l(2, 13, 0, 15, 'ι'); t.l(6, 13, 5, 15, 'ι'); t.l(10, 13, 11, 15, 'ι'); t.l(14, 13, 15, 15, 'ι'); t.p(1, 11, 'κ'); t.p(0, 9, 'ι');
  },
  /** Relógio de sol girando depressa demais. */
  icone_pactoPressa: (t) => {
    t.d(8.5, 8, 6.2, 'C'); t.d(8.5, 8, 5, 'F'); t.d(8.5, 8, 3.6, 'G');
    t.l(8, 8, 8, 4, 'K'); t.l(8, 8, 12, 8, 'g'); t.p(8, 8, 'K');
    for (const [x, y, l] of [[0, 4, 3], [0, 8, 2], [0, 12, 4]]) t.r(x, y, l, 1, 'f');
    t.g(12, 0, 'ff.\n.ff\nff.');
  },
  /** Boca escura que come um cristal de mana. */
  icone_pactoFome: (t) => {
    t.pintar((x, y) => { const m = abs(x - 7.5); const meia = 6.6 * Math.sqrt(Math.max(0, 1 - ((y - 8) / 7.6) ** 2)); return m > meia ? null : m > meia - 1.4 ? 'U' : 'X'; });
    for (const x of [3, 6, 9, 12]) { t.p(x, 3 + (x === 6 || x === 9 ? -1 : 0), 'w'); t.p(x, 4 + (x === 6 || x === 9 ? -1 : 0), 'w'); t.p(x, 12 + (x === 6 || x === 9 ? 1 : 0), 'w'); t.p(x, 11 + (x === 6 || x === 9 ? 1 : 0), 'w'); }
    t.g(6, 5, '.AA.\nAwaa\nAwaa\naaad\n.ad.');
  },
  /** Olho cerrado, com uma centelha de crítico em cima. */
  icone_pactoOlho: (t) => {
    const fundo = (x) => 6 + 4 * Math.sqrt(Math.max(0, 1 - ((x - 7.5) / 7.6) ** 2));
    t.pintar((x, y) => { const d = y - fundo(x); return d > -2.2 && d <= -1 ? 'U' : d > -1 && d < 1 ? (x < 6 ? 'M' : 'P') : null; });
    for (const [x, y, x2, y2] of [[2, 10, 0, 12], [5, 12, 4, 14], [10, 12, 11, 14], [13, 10, 15, 12]]) t.l(x, y, x2, y2, 'P');
    t.r(7, 12, 2, 3, 'P');
    t.g(5, 0, '..yy..\n..yy..\nyyYYyy\nyyYYyy\n..yy..\n..yy..');
  },
  /** Pés na corda, sobre o vazio. */
  icone_pactoCorda: (t) => {
    t.l(0, 10, 7, 12, 'ι'); t.l(8, 12, 15, 10, 'ι'); t.l(0, 11, 7, 13, 'λ'); t.l(8, 13, 15, 11, 'λ');
    t.d(7.5, 2.4, 1.9, 'B'); t.r(7, 4, 2, 4, 'B'); t.l(7, 8, 5, 11, 'D'); t.l(8, 8, 10, 11, 'D');
    t.l(0, 4, 6, 6, 'W'); t.l(9, 6, 15, 4, 'W'); t.p(7, 2, 'w');
  },
  /** Uma espiral que não deixa acordar. */
  icone_pactoTranse: (t) => {
    t.pintar((x, y) => { const [u, v] = [x - 7.5, y - 7.5]; const r = hypot(u, v); if (r > 7.6) return null; const volta = (((Math.atan2(v, u) / (PI * 2)) * 1 + r / 3.6) % 1 + 1) % 1; return r < 1.3 ? 'w' : volta < 0.5 ? (r < 4 ? 'w' : 'M') : r > 5 ? 'Z' : 'U'; });
    t.p(1, 1, 'M'); t.p(14, 2, 'w'); t.p(14, 14, 'M'); t.p(1, 13, 'w');
  },
  /** A caveira na mira: alguém foi prometido. */
  icone_pactoPromessa: (t) => {
    t.a(7.5, 7.5, 6.2, 1.7, 'e'); t.pintar((x, y) => (abs(hypot(x - 7.5, y - 7.5) - 6.2) <= 0.85 && x + y < 14 ? 'l' : null));
    for (const [x, y, l, a] of [[7, 0, 2, 3], [7, 13, 2, 3], [0, 7, 3, 2], [13, 7, 3, 2]]) t.r(x, y, l, a, 'L');
    t.g(4, 4, '.ББББББ.\nББББББББ\nБKKББKKД\nБKlББKlД\nББББKББД\n.ББББББ.\n..БДБД..\n..Б.Б...'.replaceAll('\n', '\n'));
  },
  /** Seis luzes em roda, uma de cada cor. */
  icone_uniao: (t) => {
    t.a(7.5, 7.5, 5.6, 1, 'ψ'); t.d(7.5, 7.5, 2.4, 'Y'); t.d(7.5, 7.5, 1.3, 'w');
    ['f', 'I', 'x', 'B', 'P', 'r'].forEach((c, i) => { const a = (i / 6) * PI * 2 - PI / 2; const [x, y] = [7.5 + cos(a) * 5.8, 7.5 + sin(a) * 5.8]; t.d(x, y, 1.6, c); t.p(x, y, 'w'); });
  },
};
