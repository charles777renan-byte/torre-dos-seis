// Ícones das melhorias da loja. Mesmas ferramentas de icones.js.
const { hypot, abs } = Math;

export const PINTORES_DA_LOJA = {
  // Bolsa de couro cheia, com uma moeda para fora.
  icone_bolso: (t) => {
    t.pintar((x, y) => { const m = y < 6 ? 0 : 3.4 + Math.min(3, (y - 6) * 0.9) - Math.max(0, y - 12) * 0.9; return y > 5 && y < 15 && abs(x - 7.5) < m ? (x < 6 ? 'ι' : x < 10 ? 'κ' : 'λ') : null; });
    t.r(4, 5, 8, 2, 'λ'); t.l(4, 6, 11, 6, 'y'); t.p(12, 7, 'y'); t.p(13, 8, 'z');
    t.d(8, 2.4, 2.6, 'C'); t.d(8, 2.4, 1.7, 'y'); t.p(7, 1, 'Y'); t.p(3, 3, 'Y'); t.p(13, 2, 'y');
    t.d(7.5, 11, 1.7, 'y'); t.p(7, 10, 'Y');
  },
  // Três cartas em leque.
  icone_baralho: (t) => {
    t.g(0, 4, '..TTT...\n.TJJjT..\nTTJJjjT.\n.TTJJjT.\n..TJJjjT\n..TTJJjT\n...TTTTT');
    t.g(8, 3, '....TT..\n..TTjjT.\n.TJJjjT.\n.TJJjT..\nTJJjjT..\nTJjTT...\nTTT.....');
    t.r(4, 1, 8, 13, 't'); t.r(4, 13, 8, 1, 'T'); t.r(11, 1, 1, 13, 'T'); t.r(5, 2, 6, 11, 'H'); t.r(6, 3, 4, 9, 'h');
    t.g(6, 5, '.ww.\nwIIw\nwIIw\n.ww.');
  },
  // Tesoura aberta com uma carta cortada.
  icone_tesoura: (t) => {
    t.l(2, 1, 9, 10, 'φ'); t.l(3, 1, 10, 10, 'χ'); t.l(13, 1, 6, 10, 'm'); t.l(12, 1, 5, 10, 'φ'); t.p(7, 7, 'y'); t.p(8, 7, 'z');
    t.a(4, 12.4, 2.2, 1.4, 'e'); t.a(11, 12.4, 2.2, 1.4, 'e'); t.p(3, 11, 'l'); t.p(10, 11, 'l');
    t.g(6, 0, 'tttt\ntTTt'); t.p(7, 3, 't'); t.p(8, 4, 'T');
  },
  // Livro aberto que solta luz.
  icone_pagina: (t) => {
    t.r(0, 6, 16, 8, 'U'); t.r(1, 13, 14, 2, 'Z');
    t.g(1, 4, '.tttt..tttt.\nttttttTttttt\nttttttTttttt\nttttttTttttt\nttttttTttttt\nttttttTttttt\nttttttTttttt\nTTTTTTTTTTTT');
    t.r(13, 5, 2, 7, 'T'); for (const y of [7, 9]) { t.l(2, y, 5, y, 'P'); t.l(9, y, 12, y, 'P'); }
    t.p(7, 2, 'M'); t.p(4, 1, 'P'); t.p(11, 1, 'M'); t.p(8, 0, 'w'); t.p(2, 3, 'M'); t.p(13, 3, 'P');
  },
  // Estante com um cajado, uma poção e um baú.
  icone_prateleira: (t) => {
    t.r(0, 0, 2, 16, 'κ'); t.r(14, 0, 2, 16, 'λ'); t.r(0, 7, 16, 2, 'ι'); t.r(0, 8, 16, 1, 'λ'); t.r(0, 14, 16, 2, 'ι'); t.r(0, 15, 16, 1, 'λ');
    t.r(2, 0, 12, 7, 'X'); t.r(2, 9, 12, 5, 'X');
    t.l(4, 6, 4, 3, 'n'); t.d(4, 2, 1.2, 'F'); t.r(8, 3, 3, 4, 'r'); t.r(9, 1, 1, 2, 'i'); t.p(8, 3, 'q'); t.r(12, 4, 2, 3, 'J'); t.p(12, 4, 'I');
    t.r(3, 10, 5, 4, 'n'); t.r(3, 10, 5, 1, 'y'); t.p(5, 12, 'y'); t.r(10, 11, 3, 3, 'e'); t.p(10, 11, 'l'); t.p(11, 10, 'L');
  },
  // Cabeça de raposa seguindo um brilho.
  icone_faro: (t) => {
    t.g(0, 3, `
Б......Б....
ББ....ББ....
БpБ..БpБ....
ББББББББ....
БББББББББ...
БEБББEБББ...
ДБББББББББ..
.ДБББwwwwwK.
..ДДБwwwww..
....ДДДД....`);
    t.pintar((x, y) => { const d = abs(x - 12.5) + abs(y - 3); return d < 1.2 ? 'w' : d < 2.6 ? 'l' : hypot(x - 12.5, y - 3) < 3.1 && (abs(x - 12.5) < 0.6 || abs(y - 3) < 0.6) ? 'L' : null; });
    t.p(13, 9, 'L'); t.p(15, 8, 'l'); t.p(14, 11, 'l');
  },
};
