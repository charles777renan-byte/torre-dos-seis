// Ícones das técnicas. Mesmas ferramentas de icones.js.
const { sin, cos, abs, hypot, atan2, PI } = Math;

export const PINTORES_DE_TECNICAS = {
  // Pavio enrolado com a ponta acesa.
  icone_estopim: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 6.5, y - 9.5); return r < 5.6 ? (r > 4.6 ? 'N' : r > 3.4 ? 'n' : r > 2.4 ? 'N' : r > 1.2 ? 'n' : 'N') : null; });
    t.l(9, 5, 11, 4, 'n'); t.l(9, 6, 12, 4, 'N');
    t.pintar((x, y) => { const a = atan2(y - 3, x - 12.5); const r = hypot(x - 12.5, y - 3); const b = 2.3 + 1.6 * abs(cos(a * 2)); return r < b ? (r < 1.3 ? 'w' : r < 2.4 ? 'G' : 'F') : null; });
    t.p(8, 1, 'f'); t.p(15, 8, 'f'); t.p(9, 3, 'F'); t.p(13, 8, 'F'); t.p(4, 7, '8'); t.p(5, 6, '8');
  },
  // Bota no fim de uma fita que ondula.
  icone_elastico: (t) => {
    for (let i = 0; i < 9; i++) { const y = 12 - i * 0.75 + sin(i * 1.1) * 1.4; t.r(i, y - 1, 1, 3, 'D'); t.p(i, y, 'B'); t.p(i, y - 1, 'W'); }
    t.r(8, 3, 4, 6, 'B'); t.r(8, 3, 4, 2, 'W'); t.r(8, 8, 7, 3, 'B'); t.r(8, 11, 7, 1, 'D'); t.r(13, 8, 2, 2, 'W'); t.p(11, 6, 'D');
    t.l(14, 2, 15, 5, 'w'); t.p(13, 1, 'W'); t.p(15, 13, 'w'); t.p(13, 14, 'W');
  },
  // Punho de espada cuja lâmina virou lascas.
  icone_lascas: (t) => {
    t.l(1, 14, 4, 11, 'n'); t.l(2, 14, 4, 12, 'N'); t.l(3, 9, 7, 13, 'y');
    for (const [x, y, c] of [[6, 9, 'I'], [8, 8, 'w'], [8, 5, 'I'], [11, 7, 'w'], [10, 3, 'w'], [13, 4, 'I'], [13, 9, 'I'], [6, 6, 'w'], [13, 1, 'w'], [10, 10, 'I']]) { t.p(x, y, c); t.p(x + 1, y - 1, c === 'w' ? 'I' : 'w'); t.p(x + 1, y, 'J'); }
  },
  // Moeda com um raio atravessando.
  icone_moedaRaio: (t) => {
    t.d(6.5, 8, 5.6, 'C'); t.d(6.5, 8, 4.6, 'x'); t.d(5.6, 7, 2.8, 'Q'); t.r(6, 5, 2, 6, 'C');
    t.l(0, 10, 6, 8, 'w'); t.l(6, 8, 15, 5, 'w'); t.l(0, 11, 7, 9, 'Q'); t.l(7, 9, 15, 6, 'Q'); t.l(9, 6, 11, 3, 'x'); t.l(11, 7, 14, 10, 'x'); t.p(12, 2, 'w'); t.p(15, 11, 'w');
  },
  // Caderno fechado, com página para fora e pena.
  icone_caderno: (t) => {
    t.r(2, 2, 10, 13, 'Z'); t.r(3, 2, 9, 12, 'U'); t.r(3, 2, 2, 12, 'Z'); t.r(11, 4, 1, 11, 't'); t.r(4, 14, 8, 1, 'T');
    t.r(6, 5, 4, 1, 't'); t.r(6, 7, 3, 1, 'T'); t.r(6, 9, 4, 1, 'P');
    t.l(15, 0, 10, 9, 'P'); t.l(15, 1, 11, 9, 'w'); t.l(14, 0, 11, 5, 'M'); t.p(9, 11, 'K'); t.p(10, 10, 'K');
  },
  // Dois pontos que nunca se encostam, com anéis cada vez mais juntos.
  icone_distancia: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 7.5, y - 7.5); const a = (atan2(y - 7.5, x - 7.5) / (PI * 2) + 1) % 1; return abs(r - 7) < 0.6 ? ((a * 14) % 1 < 0.7 ? 'y' : null) : abs(r - 4.9) < 0.5 ? 'Y' : abs(r - 3.2) < 0.5 ? 'y' : r < 1.6 ? 'w' : null; });
    t.l(12, 3, 15, 0, 'P'); t.p(15, 1, 'P'); t.p(14, 0, 'P'); t.p(11, 4, 'U');
  },
  // Escudo em brasa com uma seta que entra e outra, maior, que sai.
  icone_devolucao: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 6, y - 8); return r < 6 ? (r > 4.8 ? 'f' : r > 3.4 ? 'F' : r > 2 ? 'f' : 'G') : null; });
    t.l(7, 8, 14, 8, 'N'); t.l(6, 7, 14, 7, 'w'); t.l(6, 9, 14, 9, 'w'); t.l(7, 8, 14, 8, 'G'); t.l(11, 4, 15, 8, 'w'); t.l(11, 12, 15, 8, 'w'); t.l(11, 5, 14, 8, 'G'); t.l(11, 11, 14, 8, 'G');
    t.p(1, 1, 'F'); t.p(3, 0, 'f'); t.p(12, 1, 'F'); t.p(13, 15, 'f');
  },
  // Uma seta que chega, faz a curva no vento e volta.
  icone_contrario: (t) => {
    t.pintar((x, y) => { const r = hypot(x - 8, y - 8); return x > 7 && abs(r - 5.4) < 1.5 ? (r > 6 ? 'D' : r > 5 ? 'B' : 'W') : null; });
    t.r(3, 1, 6, 1, 'D'); t.r(2, 2, 7, 1, 'B'); t.r(3, 3, 6, 1, 'W');
    t.r(4, 12, 5, 1, 'W'); t.r(4, 13, 5, 1, 'B'); t.r(4, 14, 5, 1, 'D');
    t.l(4, 9, 0, 13, 'w'); t.l(4, 10, 1, 13, 'W'); t.l(4, 15, 1, 13, 'w'); t.r(2, 12, 2, 3, 'W');
    t.l(1, 6, 5, 6, 'W'); t.l(3, 8, 6, 8, 'B');
  },
  // Dois dedos de gelo cruzados sobre um cristal: um voto.
  icone_voto: (t) => {
    t.pintar((x, y) => { const d = abs(x - 7.5) / 5 + abs(y - 7.5) / 7.8; return d > 1 ? null : d > 0.84 ? 'J' : x < 7 && y < 8 ? 'w' : x < 8 ? 'i' : y < 7 ? 'I' : 'J'; });
    t.l(4, 7, 11, 7, 'J'); t.l(7, 1, 7, 14, 'i'); t.l(5, 5, 7, 2, 'w');
    t.p(1, 3, 'I'); t.p(14, 3, 'I'); t.p(1, 12, 'I'); t.p(14, 12, 'I'); t.p(0, 7, 'w'); t.p(15, 7, 'w');
  },
  // Adaga cravada, com um raio que chega até ela.
  icone_adagas: (t) => {
    t.pintar((x, y) => { const r = hypot((x - 9.5) / 6, (y - 13) / 2.4); return r > 0.72 && r < 1.1 ? 'x' : null; });
    t.r(9, 7, 2, 6, 't'); t.r(9, 7, 1, 6, 'w'); t.p(9, 13, 'T'); t.r(7, 6, 6, 1, 'y'); t.r(9, 2, 2, 4, 'N'); t.r(9, 3, 2, 1, 'n'); t.r(9, 0, 2, 2, 'x'); t.p(9, 0, 'w');
    t.l(0, 1, 4, 4, 'Q'); t.l(4, 4, 2, 6, 'x'); t.l(2, 6, 6, 9, 'Q'); t.l(0, 2, 3, 4, 'x');
  },
  // Boca de sombra se fechando sobre uma alma.
  icone_devorar: (t) => {
    t.pintar((x, y) => { const c = 7 * Math.sqrt(Math.max(0, 1 - ((x - 7.5) / 8) ** 2)); const d = abs(y - 7.5); return d > c || d < 2.6 ? null : d > c - 1.1 ? 'P' : d > 5 ? 'U' : 'Z'; });
    for (const x of [2, 5, 8, 11]) { t.r(x, 4, 2, 1, 'w'); t.p(x, 5, 'w'); t.r(x + 1, 11, 2, 1, 'w'); t.p(x + 2, 10, 'w'); }
    t.d(7.5, 7.5, 1.3, 'a'); t.p(7, 7, 'w'); t.p(4, 2, 'w'); t.p(11, 2, 'w');
  },
  // Três armas saindo de um portal.
  icone_arsenal: (t) => {
    t.pintar((x, y) => { const r = hypot((x - 7.5) / 7.4, (y - 3.5) / 3.6); return r < 1.05 ? (r > 0.78 ? 'y' : r > 0.6 ? 'z' : 'Z') : null; });
    t.r(7, 3, 2, 10, 't'); t.r(7, 3, 1, 10, 'w'); t.p(7, 13, 'w'); t.p(8, 13, 'T'); t.r(6, 5, 4, 1, 'Y');
    t.l(3, 4, 2, 11, 'w'); t.l(4, 4, 3, 11, 'T'); t.p(2, 12, 't'); t.l(12, 4, 13, 11, 'T'); t.l(11, 4, 12, 11, 'w'); t.p(13, 12, 't');
    t.p(7, 15, 'Y'); t.p(1, 14, 'Y'); t.p(14, 14, 'Y');
  },
  // ── Traços novos ──
  // Escudo com marcas de contagem: golpes já conhecidos.
  icone_golpeVisto: (t) => {
    t.pintar((x, y) => { const m = y < 7 ? 6.6 : 6.6 * Math.sqrt(Math.max(0, 1 - ((y - 7) / 9) ** 2)); const d = abs(x - 7.5); return y < 1 || d > m ? null : d > m - 1.2 || y < 2 ? 'I' : x < 7.5 ? 'J' : 'Щ'; });
    for (const x of [4, 6, 8, 10]) t.r(x, 5, 1, 6, 'w');
    t.l(2, 10, 12, 5, 'G');
  },
  // Raio negro com a beirada acesa.
  icone_clarao: (t) => {
    t.pintar((x, y) => { const a = atan2(y - 7.5, x - 7.5); const r = hypot(x - 7.5, y - 7.5); const b = 3.4 + 4.6 * abs(cos(a * 2.5 + 0.4)) ** 2; return r > b ? null : r > b - 1 ? 'w' : r > b - 2 ? 'P' : r > b - 3 ? 'Z' : 'K'; });
    t.p(7, 7, 'w'); t.p(8, 8, 'P');
  },
  // Dois pés de vapor em disparada.
  icone_marcha: (t) => {
    t.r(6, 2, 4, 6, 'N'); t.r(6, 2, 4, 2, 'n'); t.r(6, 8, 7, 3, 'N'); t.r(12, 9, 2, 2, 'n'); t.r(6, 11, 8, 1, '8');
    t.l(0, 4, 4, 4, 'w'); t.l(1, 7, 4, 7, 'F'); t.l(0, 10, 4, 10, 'w'); t.l(2, 13, 9, 13, 'F'); t.p(12, 4, 'w'); t.p(13, 3, 't'); t.p(12, 2, 't'); t.p(14, 5, 'w'); t.p(4, 1, 't');
  },
  // Uma explosão grande demais para o quadro.
  icone_exagero: (t) => {
    t.pintar((x, y) => { const a = atan2(y - 9, x - 7.5); const r = hypot(x - 7.5, y - 9); const b = 6.4 + 1.2 * abs(sin(a * 4)); return r > b ? null : r > b - 1.4 ? 'g' : r > b - 3 ? 'f' : r > b - 4.8 ? 'F' : 'G'; });
    t.r(7, 0, 2, 8, 'w'); t.r(6, 0, 1, 6, 'G'); t.r(9, 0, 1, 6, 'G'); t.d(7.5, 9, 1.8, 'w'); t.p(1, 1, 'F'); t.p(14, 2, 'F'); t.p(3, 3, 'G');
  },
  // Lente sobre três marcas.
  icone_analise: (t) => {
    t.a(6.5, 6.5, 5, 2, 'χ'); t.d(6.5, 6.5, 4, 'd'); t.l(10, 10, 14, 14, 'n'); t.l(11, 10, 15, 14, 'N'); t.l(3, 5, 5, 3, 'A');
    t.r(4, 7, 1, 2, 'a'); t.r(6, 5, 1, 4, 'A'); t.r(8, 4, 1, 5, 'w');
  },
  // Quem luta e, logo atrás, a sombra no mesmo gesto.
  icone_sombraFiel: (t) => {
    const corpo = (x, a, b, c) => { t.d(x + 2.5, 3.5, 2, a); t.r(x + 1, 6, 4, 5, b); t.r(x + 1, 11, 1, 4, c); t.r(x + 4, 11, 1, 4, c); t.l(x + 5, 6, x + 7, 3, c); };
    corpo(1, 'U', 'Z', 'U'); corpo(7, 's', 'j', 'h'); t.r(8, 1, 4, 1, 'h'); t.l(13, 5, 15, 0, 'y'); t.l(7, 5, 9, 0, 'P'); t.p(3, 3, 'P');
  },
};
