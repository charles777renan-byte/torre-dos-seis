// As três skins de Setsu que só vêm por conquista: neve, cristal e escama.
// "cores" troca letras da paleta só nesta skin. O pano vermelho fica em todas: é por ele que se reconhece um herói.
import { capsula, elipse, poligono, linhas, ponta, TAU } from './boneco.js';
import { CHAO, corrente } from './heroi.js';
import { ROSTO, DORMINDO, DOENDO, ROUPA, bloco, calcar, ombreira } from './setsu.js';
import { faseDe } from './costura.js';

const { sin, cos, abs, floor, max, min, hypot, atan2 } = Math;
const mistura = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const cara = (p) => (p.doi ? DOENDO : p.dorme ? DORMINDO : ROSTO);
/** Caída de costas: heroi.js gira a figura, e o que apontava para trás entra no chão. */
const deitada = (p) => Boolean(p.doi && p.recolhe);

/** Pano comprido que ondula atrás do corpo e se deita quando chega ao chão. */
const pano = (e, o, { n, passo = 2.1, alto, onda = e.p.fitas.onda, atraso = 0, r, rampa, tinta = null, fim = 0.4 }) => {
  const c = corrente(o, { alto, onda, fase: e.p.fitas.fase - atraso }, n, passo);
  for (let i = 1; i <= n; i++) if (c[i][1] > CHAO - 1.6) { const cai = c[i][1] - CHAO + 1.6; for (let k = i; k <= n; k++) c[k] = [c[k][0] - cai, c[k][1] - cai]; }
  const raio = (i) => (i < n * 0.6 ? r * (0.75 + (0.25 * i) / (n * 0.6)) : r * (1 - (1 - fim) * ((i - n * 0.6) / (n * 0.4)) ** 2));
  for (const cor of tinta ? [null, rampa] : [rampa]) for (let i = n - 1; i >= 0; i--) e.t.parte(capsula(c[i], c[i + 1], raio(i), raio(i + 1)), cor ?? tinta.repeat(3), { cortes: [0.45, -0.3], tinta: cor ? null : 'K' });
  return c;
};

/** Saia que segue as pernas: a barra vai de um pé ao outro e para um pouco acima deles. perna() guarda os pés em e.pernas. */
const saiaLonga = (e, { l0, sobra = 2.4, sobe = 1.8, abre = 5.4 }) => {
  const { p, quadril: q } = e;
  const s = (p.aba ?? 0) * 1.1;
  const [a, b] = [...e.pernas].sort((m, n) => m.pe[0] - n.pe[0]);
  const barra = (k, lado) => { const m = mistura(k.j, k.pe, 0.72); return [lado < 0 ? min(m[0] - sobra, q[0] - abre) : max(m[0] + sobra * 0.8, q[0] + abre - 0.6), min(k.pe[1] - sobe, CHAO - 1.4 - sobe)]; };
  const [f, g] = [barra(a, -1), barra(b, 1)];
  return { f: [f[0] - s, f[1] - max(0, s) * 0.5], g: [g[0] - s * 0.4, g[1]], topo: [[q[0] - l0, q[1] - 1.6], [q[0] + l0, q[1] - 1.6]] };
};
const guardarPerna = (e, j, pe) => { (e.pernas ??= []).push({ j, pe }); };

/** Lugares da ponta da arma: u atravessa o cabo (+ é o lado que bate), v aponta para fora. Estica com a pressa, como o bloco de sempre. */
const encaixe = ([x, y], [dx, dy], estica = 0) => {
  const ku = 1 + estica * 0.42; const kv = 1 - estica * 0.155;
  return (u, v) => [x - dy * u * ku + dx * v * kv, y + dx * u * ku + dy * v * kv];
};
const cabo = ({ t }, pe, topo, rampa) => t.parte(capsula(pe, topo, 0.95), rampa, { tinta: 'K' });

// ---------------------------------------------------------------- Primeira Neve

/**
 * O floco de seis braços: devolve quanto o ponto está longe do centro (r) e da linha mais perto (d).
 * Os braços inclinados sobem 1 a cada 2 pontos, para a linha ficar limpa.
 */
const floco = (dx, dy, l) => {
  const y = dy * 1.1547; const r = hypot(dx, y);
  let a = atan2(dx, -y) % (TAU / 6); if (a < 0) a += TAU / 6; if (a > TAU / 12) a = TAU / 6 - a;
  const u = cos(a) * r; const v = sin(a) * r;
  let d = u < l ? v : hypot(u - l, v);
  for (const [de, c] of [[0.63, 0.3], [0.84, 0.13]]) { const w = u - de * l; const k = max(0, min(c * l, w * 0.5 + v * 0.866)); d = min(d, hypot(w - k * 0.5, v - k * 0.866)); }
  return { r, d };
};
/** O floco às costas, com um aro de ouro. Roda por último e só pinta onde não há nada: fica atrás de tudo, com o contorno na cor dele. */
const halo = (e) => {
  const { t, p, cab } = e;
  const [x, y] = [cab[0] + 7, cab[1] + 7];
  const l = deitada(p) ? 14 : p.doi ? 18 : p.brilho ? 21 : 20;
  const fino = p.doi ? 0.8 : 1.02; // ferida, o floco se apaga e afina
  const luz = (faseDe(e) / TAU) * 20; // o clarão sai do meio e corre até as pontas
  // O braço de baixo fica atrás do corpo: se só sobrar um caco dele à vista, some inteiro
  const deBaixo = (i, j) => j > y + 9 && abs(i + 0.5 - x) < 9;
  let livres = 0; for (let j = y + 10; j < y + 20; j++) for (let i = x - 3; i < x + 3; i++) if (t.m[j]?.[i] === '.') livres++;
  for (let j = y - 25; j < y + 25; j++) for (let i = x - 25; i < x + 25; i++) {
    if (t.m[j]?.[i] !== '.' || (livres < 36 && deBaixo(i, j))) continue;
    const { r, d } = floco(i + 0.5 - x, j + 0.5 - y, l);
    const aro = abs(hypot(i + 0.5 - x, j + 0.5 - y) - l / 2);
    if (d < fino) t.m[j][i] = p.doi ? '3' : r > l - 2 ? 'x' : (((r - luz) % 20) + 20) % 20 < 4 ? '1' : d < 0.6 ? '1' : '2';
    else if (aro < 0.85) t.m[j][i] = p.doi ? 'X' : j < y - 6 ? 'C' : 'x';
    else if (min(d - fino, aro - 0.92) < 1.02) t.m[j][i] = 'α';
    else if (d < 3.3 && !p.doi) t.m[j][i] = 'β';
  }
};

const mangaLarga = (e, o, j, m, longe) => {
  const { t, p } = e;
  const cor = longe ? 'eeB' : 'cde';
  const w = mistura(m, j, 0.3);
  t.parte(capsula(o, j, 2.7, 2.6), cor, { tinta: 'K', cortes: [0.3, -0.5] });
  // O pano que pende do antebraço chega sempre atrasado
  const s = (p.aba ?? 0) * 2 + 0.5 * sin(faseDe(e) - 1.2) + (p.mecha ?? 0) * 0.5;
  const [a, b] = j[0] < w[0] ? [j, w] : [w, j];
  const falta = max(0, 4.6 - (b[0] - a[0])) / 2;
  const alto = longe ? 5.6 : 7;
  const forma = (d) => poligono([[a[0] - 1.4 - falta, a[1] - 1], [b[0] + 1 + falta, b[1] - 1], [b[0] + 1.4 + falta - s * 0.8, b[1] + alto - d], [b[0] - s, b[1] + alto + 1 - d], [a[0] - 1.6 - falta - s * 1.2, a[1] + alto * 0.9 - d]], (x, y) => 0.55 - (y - a[1]) * 0.11 - (x - a[0]) * 0.05);
  t.parte(forma(0), longe ? 'XXX' : 'xxX', { tinta: 'K' });
  t.parte(forma(1.3), cor);
  // A barra esfria até o azul, com um floco bordado
  const b0 = [(a[0] + b[0]) / 2 - s * 0.6 - 0.4, (a[1] + b[1]) / 2 + alto * 0.62];
  if (!longe) for (const [dx, dy, c] of [[0, 0, 'x'], [-1, -1, '3'], [1, -1, '3'], [-1, 1, '3'], [1, 1, '3']]) t.ponto(b0[0] + dx, b0[1] + dy, c);
  t.parte(capsula(j, w, 2.5, 2.7), cor, { cortes: [0.3, -0.7] });
  // A boca da manga, com o forro vermelho
  const [ux, uy] = [(m[0] - j[0]) / 4.6, (m[1] - j[1]) / 4.6];
  t.parte(capsula([w[0] + uy * 2, w[1] - ux * 2], [w[0] - uy * 2, w[1] + ux * 2], 0.9), longe ? 'RRR' : 'rrR');
};

const NEVE = {
  cores: { c: '#ffffff', d: '#e2eafb', e: '#a9bbe4', B: '#6379ba', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', 1: '#ffffff', 2: '#c2f0ff', 3: '#8fa8d8', α: '#1f3f86', β: '#8fdcff46', γ: '#ffe08c5a' },
  roupa: {
    faisca: 'C',
    acesa: { ...ROUPA.acesa, 2: 'C', C: 'w', β: 'γ', α: 'X', x: 'C', X: 'x' },
    solto(e) {
      const { p, quadril: q } = e;
      // As pontas da faixa, que saem do laço
      const o = [q[0] - 5, q[1] - 2.6];
      pano(e, [o[0] + 1, o[1] + 2], { n: 6, alto: p.fitas.alto - 0.85, atraso: 1.6, r: 1.9, rampa: 'rRR', fim: 0.8 });
      pano(e, [o[0], o[1] + 1.6], { n: 8, alto: p.fitas.alto - 0.38, r: 2.1, rampa: 'qrR', fim: 0.8 });
    },
    perna(e, o, j, pe, giro, longe) {
      const { t } = e;
      guardarPerna(e, j, pe);
      t.parte(capsula(o, j, 2.4, 2.1), longe ? 'eBB' : 'deB', { tinta: longe ? null : 'K' });
      t.parte(capsula(j, pe, 1.8, 1.4), longe ? 'eBB' : 'cde', { tinta: 'K' });
      const g = giro * 0.5;
      const b = [pe[0] + 2.3 * cos(g), pe[1] + 0.2 - 2.3 * sin(g)];
      t.parte(capsula([pe[0] - 0.5, pe[1] + 0.3], b, 1.5, 1.3), longe ? 'XXX' : 'xXX', { tinta: 'K', cortes: [0.6, -0.3] });
      t.parte(capsula([pe[0] - 0.3, pe[1] - 0.7], [b[0] - 0.8, b[1] - 0.8], 0.9), longe ? 'eee' : 'cdd');
    },
    braco: mangaLarga,
    arma(e, pe, topo, dir) {
      const { t, p } = e;
      cabo(e, pe, topo, 'CxX');
      const es = p.estica ?? 0;
      const v = encaixe(topo, dir, es);
      bloco(t, topo, dir, { meio: 5.4 * (1 + es * 0.42), alto: 4.5 - es * 0.7, rampa: 'wIJЩЭ' });
      // Um aro de ouro em cada ponta, com o cravo que bate
      for (const s of [-1, 1]) {
        t.parte(poligono([v(s * 5.2, -1.7), v(s * 7.4, 0), v(s * 5.2, 1.7)], s), 'CxX', { tinta: 'K' });
        t.parte(capsula(v(s * 4.5, -3.4), v(s * 4.5, 3.4), 0.95), 'CxX', { tinta: 'Э' });
      }
      const b = [topo[0] - dir[0] * 5, topo[1] - dir[1] * 5];
      t.parte(capsula([b[0] - dir[1] * 1.3, b[1] + dir[0] * 1.3], [b[0] + dir[1] * 1.3, b[1] - dir[0] * 1.3], 0.8), 'qrR');
    },
    tronco(e) {
      const { t, p, peito, quadril: q } = e;
      const { f, g, topo } = saiaLonga(e, { l0: 4.6 });
      const s = (p.aba ?? 0) * 0.8;
      const pregas = (x, y) => 0.3 - (x - q[0]) * 0.1 - (y - q[1]) * 0.03 + (floor(x - q[0] + (y - q[1]) * 0.3 + 30) % 4 === 0 ? -0.7 : 0);
      const forma = (d) => poligono([topo[0], topo[1], [g[0], g[1] - d], [f[0], f[1] - d]], pregas);
      t.parte(forma(0), 'xxX', { tinta: 'K' });
      t.parte(forma(1.3), 'cde', { cortes: [0.1, -0.5] });
      // A dobra da frente abre e mostra o forro
      const m = mistura(f, g, 0.68);
      t.parte(poligono([[q[0] + 1.8, q[1]], [m[0] + 1.6 - s, g[1] - 0.4], [m[0] - 0.8 - s, g[1] - 0.4]]), 'rrr');
      t.parte(capsula([q[0] + 1.6, q[1]], [m[0] - 1.2 - s, g[1] - 0.6], 0.5), 'xxx');
      // Peito, cruzado da esquerda para a direita
      t.parte(poligono([[peito[0] - 4.4, peito[1] + 0.8], [peito[0] + 3.8, peito[1] + 0.8], [q[0] + 4.6, q[1] - 0.6], [q[0] - 4.6, q[1] - 0.6]], (x) => (q[0] - x) * 0.13 + 0.1), 'cde', { tinta: 'K', cortes: [0, -0.4] });
      t.parte(capsula([peito[0] - 1.6, peito[1] + 1.6], [q[0] + 3.6, q[1] - 4], 0.7), 'xxX');
      // Faixa larga e o cordão de ouro
      const [ax, ay] = [sin(p.inclina), -cos(p.inclina)];
      const c = [q[0] + ax * 2.4, q[1] + ay * 2.4];
      t.parte(poligono([[c[0] - 4.8 + ax * 1.9, c[1] + ay * 1.9], [c[0] + 4.8 + ax * 1.9, c[1] + ay * 1.9], [c[0] + 4.9 - ax * 1.9, c[1] - ay * 1.9], [c[0] - 4.9 - ax * 1.9, c[1] - ay * 1.9]], (x, y) => 0.3 - (x - c[0]) * 0.1 - (y - c[1]) * 0.1), 'qrR', { tinta: 'K' });
      t.parte(capsula([c[0] - 4.4, c[1]], [c[0] + 4.4, c[1]], 0.5), 'xxx');
      // Laço grande: duas voltas e o nó
      const n = [c[0] - 5.6, c[1] + 0.2];
      const bate = 0.16 * sin(faseDe(e)) + (p.aba ?? 0) * 0.1;
      const k0 = deitada(p) ? 0.55 : 1;
      for (const [a, l, r] of [[0.7 + bate, 7.4 * k0, 3], [-0.5 + bate, 8.2 * k0, 3.2]]) {
        const w = (k, m) => [n[0] - cos(a) * k + sin(a) * m, n[1] - sin(a) * k - cos(a) * m];
        t.parte(poligono([w(-0.4, -0.9), w(l * 0.5, -r * 0.8), w(l, -r), w(l * 0.86, 0), w(l * 0.96, r), w(l * 0.5, r * 0.8), w(-0.4, 0.9)], (x, y) => ((x - n[0]) * sin(a) - (y - n[1]) * cos(a)) * 0.3 + 0.1), 'qrR', { tinta: 'K', cortes: [0.4, -0.35] });
        t.parte(capsula(w(l * 0.36, 0), w(l * 0.68, 0), 0.5, 0.9), 'RRR');
      }
      t.parte(elipse(n[0], n[1], 1.5, 1.7), 'CxX', { tinta: 'K' });
    },
    cabeca(e) {
      const { t, p, cab: [x, y] } = e;
      const v = max(-0.5, p.mecha ?? 0);
      // Coque alto, atravessado por um grampo de ouro
      t.parte(capsula([x + 9.6, y - 3.6], [x + 0.4, y - 1.4], 0.6), 'CxX', { tinta: 'K' });
      t.parte(elipse(x + 5, y - 1.6, 3.5, 3), 'ший', { tinta: 'K', cortes: [0.45, -0.3] });
      t.parte(elipse(x + 9.8, y - 3.8, 1.1, 1.1), 'qrR', { tinta: 'K' });
      t.carimbar(cara(p), x, y, { tinta: 'K' });
      // O pente, com um fio que balança
      const c = [x + 2.6, y + 5];
      t.parte(elipse(c[0], c[1], 1.7, 1.7), 'CxX', { tinta: 'ц' });
      for (let i = 0; i < 4; i++) t.ponto(c[0] - 0.4 - v * i * 0.4, c[1] + 2 + i, i % 2 ? 'x' : 'c');
    },
    gola({ t, peito }) {
      t.parte(capsula([peito[0] - 3.6, peito[1] + 1], [peito[0] + 1.6, peito[1] + 2.6], 1.3), 'cde', { tinta: 'K', cortes: [0.1, -0.6] });
      t.parte(capsula([peito[0] + 4, peito[1] + 0.8], [peito[0] + 1.6, peito[1] + 3], 0.9), 'qrR');
    },
    luzes(e) {
      halo(e);
      // Neve que cai devagar em volta
      const f = faseDe(e) / TAU;
      for (let i = 0; i < 5; i++) { const k = (((f + i * 0.37) % 1) + 1) % 1; const [a, b] = [floor(e.quadril[0] - 19 + i * 9 + sin(k * 6 + i) * 1.6), floor(e.quadril[1] - 22 + k * 30)]; if (e.t.m[b]?.[a] === '.') e.t.m[b][a] = i % 2 ? '2' : 'w'; }
    },
  },
};

// ---------------------------------------------------------------- Coração de Gelo

/** O cabelo dela em cristal lapidado: cada letra é uma face, de 1 (luz) a 5 (fundo). */
const LAPIDADO = linhas(`
.....2133.....
...22113344...
..2211122334..
.221113122344.
.211133112335.
21113332113345
21133342213345
22133442213345
23133425213345
23114425233345
33124425233345
.3324455233455
.33424452335..
..334455335...
....5.........
`);
const deCristal = (m) => m.map((l, y) => [...l].map((c, x) => ('шийц'.includes(c) ? LAPIDADO[y][x] : c)).join(''));
const CARAS = new Map([ROSTO, DORMINDO, DOENDO].map((m) => [m, deCristal(m)]));

/** Pinta uma peça de vidro: onde havia pano vermelho por trás, ele aparece através do gelo, mais fundo. */
const vidro = (t, forma, tinta = 'K') => t.parte(Object.assign((x, y) => {
  const c = forma(x, y);
  return c !== null && c > '1' && 'qrRfF'.includes(t.m[floor(y)]?.[floor(x)]) ? (c > '3' ? 'F' : 'f') : c;
}, { caixa: forma.caixa }), '', { tinta });

/** Lasca de cristal: uma face na luz, a outra na sombra e a quina acesa entre as duas. "raiz" é onde ela engrossa (0 a 1). */
const lasca = (t, o, a, l, r, { raiz = 0.35, base = 0.5, tinta = '5', faces = '1234' } = {}) => {
  const [dx, dy] = [cos(a), sin(a)]; const q = (u, v) => [o[0] + dx * u - dy * v, o[1] + dy * u + dx * v];
  const dentro = poligono([q(0, -r * base), q(l * raiz, -r), q(l * 0.66, -r * 0.72), q(l, 0), q(l * 0.66, r * 0.72), q(l * raiz, r), q(0, r * base)]);
  const luz = dx * 0.87 - dy * 0.5 > 0 ? -1 : 1; // de que lado a luz bate
  vidro(t, Object.assign((x, y) => {
    if (dentro(x, y) === null) return null;
    const v = (-(x - o[0]) * dy + (y - o[1]) * dx) * luz; const u = ((x - o[0]) * dx + (y - o[1]) * dy) / l;
    if (v > 0.45) return u < raiz ? faces[2] : faces[1];
    return v > -0.45 ? (u > 0.2 ? faces[0] : faces[1]) : u > 0.66 ? faces[2] : faces[3];
  }, { caixa: dentro.caixa }), tinta);
};
const ACENDE = { 2: '1', 3: '1', 4: '2', 5: '3' };
/** Um halo translúcido de um ponto em volta do contorno das peças pintadas com estas letras. */
const clarear = (t, letras, cor) => {
  const acesa = (x, y) => letras.includes(t.m[y]?.[x] ?? ' ');
  const novos = [];
  for (let y = 0; y < t.a; y++) for (let x = 0; x < t.l; x++) if (t.m[y][x] === '.') for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (acesa(x + i, y + j)) { novos.push([x, y]); break; }
  for (const [x, y] of novos) t.m[y][x] = cor;
};
/** A luz que passa por dentro do cristal: uma faixa inclinada que atravessa a figura a cada volta. */
const atravessar = (e, passa) => {
  const { m } = e.t; const [x, y] = e.cab;
  const k = (((faseDe(e) / TAU) % 1) + 1) % 1;
  const linha = -14 + k * 52;
  for (let j = max(0, y - 6); j < min(76, y + 34); j++) for (let i = max(0, x - 18); i < min(76, x + 24); i++) {
    const d = (i - x) * 0.8 + (j - y) - linha;
    if (d > 0 && d < passa && ACENDE[m[j][i]]) m[j][i] = ACENDE[m[j][i]];
  }
};

/** Um tubo de vidro com três tons, do claro ao fundo. */
const capsulaDeVidro = (a, b, r0, r1, tons) => { const f = capsula(a, b, r0, r1); return Object.assign((x, y) => { const v = f(x, y); return v === null ? null : v > 0.3 ? tons[0] : v > -0.35 ? tons[1] : tons[2]; }, { caixa: f.caixa }); };

/** A gema do martelo: duas pontas que batem e a mesa polida no meio. Cada face tem um tom só. */
const gema = (t, v) => {
  const faces = [
    [[[-7, 0], [-3.6, -4.4], [-2.4, -1.8], [-3, 0]], 'A'], [[[-7, 0], [-3.6, 4.4], [-2.4, 1.8], [-3, 0]], 'b'],
    [[[-3.6, -4.4], [3.6, -4.4], [2.4, -1.8], [-2.4, -1.8]], 'C'], [[[-3.6, 4.4], [3.6, 4.4], [2.4, 1.8], [-2.4, 1.8]], 'A'],
    [[[7, 0], [3.6, -4.4], [2.4, -1.8], [3, 0]], 'D'], [[[7, 0], [3.6, 4.4], [2.4, 1.8], [3, 0]], 'C'],
  ];
  t.parte(poligono([[-7, 0], [-3.6, -4.4], [3.6, -4.4], [7, 0], [3.6, 4.4], [-3.6, 4.4]].map(([a, b]) => v(a, b))), 'bbb', { tinta: 'K' });
  for (const [pontos, c] of faces) t.parte(poligono(pontos.map(([a, b]) => v(a, b))), c.repeat(3));
  t.parte(poligono([[-3, 0], [-2.4, -1.8], [2.4, -1.8], [3, 0], [2.4, 1.8], [-2.4, 1.8]].map(([a, b]) => v(a, b))), 'aaa');
};

const CORACAO = linhas(`
23.34
12234
23344
.344.
..4..
`);

const CRISTAL = {
  cores: { 1: '#f4ffff', 2: '#8ceaff', 3: '#48b8ee', 4: '#2a7ccc', 5: '#1d4a94', c: '#6a74c4', d: '#30356e', e: '#1e2148', x: '#c4f6ff', B: '#161936', f: '#c23a50', F: '#7e2048', a: '#e8f4ff', A: '#86b4ff', b: '#4674ec', C: '#2b48b4', D: '#1b2c78', β: '#6fdcff40', γ: '#b8f8ff88', э: '#1f6fc4', г: '#4cc4f4', ю: '#c4f6ff' },
  roupa: {
    faisca: '1',
    acesa: { 2: '1', 3: '2', 4: '3', 5: '4', A: 'a', b: 'A', C: 'b', D: 'C', э: '3', г: '1', ю: '1', x: '1', d: 'c', B: 'e', β: 'γ' },
    solto(e) {
      const { t, p, peito } = e;
      const f = p.fitas;
      // As duas pontas do xale, presas no gelo
      for (const [alto, atraso, n, rampa, r] of [[f.alto - 0.42, 1.6, 9, 'rRR', 2.3], [f.alto, 0, 11, 'qrR', 2.7]]) {
        const c = pano(e, [peito[0] - 2, peito[1] + (atraso ? 3.4 : 1.8)], { n, passo: 2.2, alto, atraso, r, rampa, fim: 0.3 });
        const [a, b] = [c[n - 2], c[n]]; const g = atan2(b[1] - a[1], b[0] - a[0]);
        lasca(t, a, g, hypot(b[0] - a[0], b[1] - a[1]) + 3.4, 3.4, { raiz: 0.45, tinta: 'K', faces: '1234' });
      }
      // Lascas soltas, que flutuam perto dos ombros
      const fase = faseDe(e);
      const v = max(0, p.mecha ?? 0);
      if (!deitada(p)) for (const [i, [dx, dy, a, l, r]] of [[-19, 6, -1.75, 7, 1.7], [13, 6.4, -1.5, 9, 2.1], [17.6, -1, -1.4, 6.6, 1.6]].entries()) {
        const o = [peito[0] + dx - v * 1.2, peito[1] + dy + 1.3 * sin(fase + i * 1.7) + v * 0.4];
        lasca(t, o, a + 0.12 * sin(fase + i), l, r, { tinta: 'K', base: 0.05, raiz: 0.42 });
      }
    },
    perna(e, o, j, pe, giro, longe) {
      const { t } = e;
      guardarPerna(e, j, pe);
      t.parte(capsula(o, j, 2.3, 2), longe ? 'BBB' : 'deB', { tinta: longe ? null : 'K' });
      t.parte(capsula(j, pe, 1.9, 1.7), longe ? 'eBB' : 'deB', { tinta: 'K' });
      const g = giro * 0.5;
      t.parte(capsula([pe[0] - 0.4, pe[1] + 0.2], [pe[0] + 2.4 * cos(g), pe[1] + 0.3 - 2.4 * sin(g)], 1.7, 1.3), longe ? 'eBB' : 'cde', { tinta: 'K' });
    },
    braco(e, o, j, m, longe) {
      const { t } = e;
      (e.maos ??= []).push(m);
      t.parte(capsula(o, j, 2.4, 2), longe ? 'eBB' : 'cde', { tinta: 'K', cortes: [0.35, -0.4] });
      // Do cotovelo à mão, tudo é cristal
      const w = [m[0] + (m[0] - j[0]) * 0.1, m[1] + (m[1] - j[1]) * 0.1];
      const g = atan2(m[1] - j[1], m[0] - j[0]);
      for (const s of [-1, 1]) lasca(t, mistura(j, m, 0.35), g + Math.PI + s * 0.5, 4.6, 1.4, { faces: longe ? '3455' : '1235' });
      vidro(t, capsulaDeVidro(j, w, 1.9, 2.3, longe ? '345' : '124'));
      ombreira(e, o, j, longe);
    },
    arma(e, pe, topo, dir) {
      const { t, p } = e;
      cabo(e, pe, topo, 'cde');
      const v = encaixe(topo, dir, p.estica ?? 0);
      gema(t, v);
      const b = [topo[0] - dir[0] * 5.4, topo[1] - dir[1] * 5.4];
      t.parte(capsula([b[0] - dir[1] * 1.3, b[1] + dir[0] * 1.3], [b[0] + dir[1] * 1.3, b[1] - dir[0] * 1.3], 0.8), 'qrR');
    },
    tronco(e) {
      const { t, p, peito, quadril: q } = e;
      const { f, g, topo } = saiaLonga(e, { l0: 4, abre: 5 });
      const pregas = (x, y) => 0.2 - (x - q[0]) * 0.12 - (floor(x - q[0] + (y - q[1]) * 0.35 + 30) % 4 === 0 ? 0.6 : 0);
      t.parte(poligono([topo[0], topo[1], g, f], pregas), 'cde', { tinta: 'K', cortes: [0.4, -0.3] });
      // A barra gelou: dentes de geada
      const n = Math.round((g[0] - f[0]) / 2);
      for (let i = 0; i < n; i++) { const c = mistura(f, g, (i + 0.5) / n); t.ponto(c[0], c[1] - 1, 'x'); if (i % 2) { t.ponto(c[0], c[1] - 2, '3'); } t.ponto(c[0] + 1, c[1] - 1, '3'); }
      t.parte(poligono([[peito[0] - 4.2, peito[1] + 0.8], [peito[0] + 3.8, peito[1] + 0.8], [q[0] + 4, q[1] - 1], [q[0] - 4, q[1] - 1]], (x) => (q[0] - x) * 0.14), 'cde', { tinta: 'K', cortes: [0.3, -0.25] });
      // O xale nos ombros
      const fim = (x) => peito[1] + 4.8 - abs(x - peito[0] - 1.6) * 0.42;
      t.parte((x, y) => { const d = abs(x - peito[0]); if (d > 6.4 || x > peito[0] + 5 || y < peito[1] + 0.4 + max(0, d - 3.6) * 0.8 || y > fim(x)) return null; return y > fim(x) - 1.4 ? -1 : (peito[1] + 3 - y) * 0.3; }, 'qrR', { tinta: 'K' });
    },
    cabeca(e) {
      const { t, p, cab: [x, y] } = e;
      calcar(e, { s: '2', S: '4' });
      const v = max(-0.6, p.mecha ?? 0);
      const f = faseDe(e);
      // O cabelo quebra em lascas compridas: as de trás caem pelas costas, as de cima apontam para fora
      const juba = [[3.6, 11.4, 1.72, 9.6, 2.5], [1.8, 7.6, 2.42, 11, 2.4], [2, 10, 2.12, 15, 3.1]];
      for (const [i, [ox, oy, a, l, r]] of juba.entries()) lasca(t, [x + ox, y + oy], a + v * 0.13 + 0.06 * sin(f - 0.6 - i * 0.7) - (deitada(p) ? 0.55 : 0), l, r);
      for (const [ox, oy, a, l, r] of [[10.4, 3.4, -1.5, 6.6, 2], [3.4, 4.4, -2.3, 8.4, 2.3], [6.8, 3.4, -1.85, 9.6, 2.7]]) lasca(t, [x + ox, y + oy], a - v * 0.12, l, r);
      t.carimbar(CARAS.get(cara(p)), x, y, { tinta: 'K' });
    },
    gola({ t, peito, cab }) {
      t.parte(capsula([peito[0] - 3, peito[1] + 1.2], [peito[0] + 3.4, peito[1] + 1.5], 1.6), 'qrR', { tinta: 'K' });
      // O coração prende o xale
      t.carimbar(CORACAO, cab[0] + 7, cab[1] + 15, { tinta: 'K' });
    },
    luzes(e) {
      calcar(e, { s: '2', S: '4' });
      const { t, cab: [x, y], p } = e;
      if (p.brilho || sin(faseDe(e)) > 0) for (let j = y + 15; j < y + 20; j++) for (let i = x + 7; i < x + 12; i++) if (ACENDE[t.m[j]?.[i]]) t.m[j][i] = ACENDE[t.m[j][i]]; // ele bate
      atravessar(e, 3.2);
      clarear(t, '1234', 'β');
    },
  },
};

// ---------------------------------------------------------------- Guardiã do Ninho

/**
 * Malha de escamas: fileiras desencontradas de 4 por 3 pontos, com a beira azul. (x0, y0) prende a malha ao corpo.
 * luz(x, y) acima de 0 é o lado claro. Tons: da escama à beira; na sombra, cada um desce um.
 */
const malha = (x0, y0, luz, tons) => (x, y) => {
  const j = floor(y - y0 + 300); const fila = floor(j / 3); const k = j % 3; const i = (floor(x - x0 + 300) + (fila % 2) * 2) % 4;
  const claro = luz(x, y) > 0 ? 0 : 1;
  if (k === 2 ? i > 0 : i === 0 && k === 1) return tons[2 + claro];
  return tons[k === 0 && i !== 2 ? 1 + claro : claro];
};
/** Placa de uma escama só, como as que o Dragão crava no chão: uma metade na luz, a outra na sombra, o veio no meio e a beira azul. */
const placa = (t, o, a, l, r, tons = '1234', veio = true) => {
  const [dx, dy] = [cos(a), sin(a)]; const q = (u, v) => [o[0] + dx * u - dy * v, o[1] + dy * u + dx * v];
  const luz = dx * 0.87 - dy * 0.5 > 0 ? -1 : 1;
  const forma = (m) => poligono([q(m, -r * 0.7 + m * 0.4), q(l * 0.45, -r + m), q(l * 0.8, -r * 0.62 + m * 0.5), q(l - m * 1.3, 0), q(l * 0.8, r * 0.62 - m * 0.5), q(l * 0.45, r - m), q(m, r * 0.7 - m * 0.4)], (x, y) => {
    const v = (-(x - o[0]) * dy + (y - o[1]) * dx) * luz; const u = (x - o[0]) * dx + (y - o[1]) * dy;
    return veio && abs(v) < 0.55 && u > l * 0.3 ? -1 : v > 0 ? 1 : 0;
  });
  t.parte(forma(0), tons[2].repeat(3), { tinta: 'K' });
  t.parte(forma(1), tons.slice(0, 3));
};
/** Asa pequena de dragão: a beira de osso sobe até a ponta, e o couro azul cai dela em dois bicos. lado: -1 abre para trás, 1 para a frente. */
const asinha = (t, o, k, bate, longe, lado = -1) => {
  const [c, s] = [cos(bate), sin(bate)];
  const v = ([x, y]) => [o[0] + lado * (x * c + y * s) * k, o[1] - (y * c - x * s) * k];
  const [raiz, punho, bico, a, b, fim] = [[0, 0], [2.6, 6.6], [8.6, 12], [10.4, 4.6], [6.6, 0.2], [1.4, -2.4]].map(v);
  const vinco = (m, n) => mistura(mistura(m, n, 0.5), punho, 0.3);
  t.parte(poligono([raiz, punho, bico, vinco(bico, a), a, vinco(a, b), b, fim], (x, y) => (punho[1] + 3 - y) * 0.3), longe ? '555' : '445', { tinta: 'K' });
  for (const n of [a, b]) t.parte(capsula(punho, n, 0.5), longe ? '444' : '333');
  t.parte(capsula(punho, bico, 1, 0.5), longe ? '233' : '112');
  t.parte(capsula(raiz, punho, 1.4, 1), longe ? '233' : '112');
};

const ESCAMA = {
  cores: { 1: '#ffffff', 2: '#cfe2f8', 3: '#86bdea', 4: '#4a7cbc', 5: '#2c4a86', a: '#5c7288', A: '#8fa6c0', B: '#2e3a58', x: '#fff3d6', X: '#e2c896', C: '#a8845a', b: '#6c4c3c', c: '#4c68ac', d: '#2c3d74', e: '#1b2550', β: '#e6f6ff90', f: '#7ff2ff', F: '#34b4ea', g: '#ffc84a' },
  roupa: {
    faisca: 'A',
    // Desperta: as beiras acendem e os olhos ficam de ouro, como os do Dragão
    acesa: { 2: '1', 3: 'f', 4: 'F', 5: '4', э: 'b', г: 'g', ю: 'x', X: 'x', C: 'X', a: 'A', ш: 'w', и: 'i', й: 'Ч', ц: 'Ш' },
    solto(e) {
      const { p, peito } = e;
      const f = p.fitas;
      // Capa curta, rasgada em tiras de tamanhos diferentes
      for (const [i, [dx, dy, abre, n, r]] of [[-0.6, 4.4, -0.8, 6, 2.1], [-1.2, 4, -0.56, 8, 2.2], [-1.6, 3.2, -0.32, 6, 2.2], [-2, 2.6, -0.1, 9, 2.2], [-2, 1.8, 0.12, 7, 2.2]].entries()) {
        pano(e, [peito[0] + dx, peito[1] + dy], { n, passo: 2.1, alto: f.alto + abre, atraso: 1.8 - i * 0.6, r, rampa: i % 2 ? 'qrR' : 'rrR', tinta: 'R', fim: 0 });
      }
    },
    perna(e, o, j, pe, giro, longe) {
      const { t } = e;
      t.parte(capsula(o, j, 2.5, 2.2), longe ? 'eee' : 'cde', { tinta: longe ? null : 'K' });
      const g = giro * 0.5;
      t.parte(capsula(ponta(j, giro, 0.4), pe, 2.1, 1.9), longe ? '345' : '123', { tinta: 'K', cortes: [0.2, -0.5] });
      // Bota com garras
      for (const k of [0.9, 0]) t.parte(capsula([pe[0] + 1.6 * cos(g), pe[1] + k - 1.6 * sin(g)], [pe[0] + 4 * cos(g), pe[1] + k + 0.3 - 4 * sin(g)], 0.9, 0.4), longe ? 'BBB' : 'AaB', { tinta: 'K' });
      t.parte(capsula([pe[0] - 0.7, pe[1]], [pe[0] + 1.6 * cos(g), pe[1] - 1.6 * sin(g)], 1.8, 1.5), longe ? '345' : '123', { cortes: [0.4, -0.3] });
      placa(t, [j[0] + 0.5 + sin(giro) * -2.2, j[1] - 2.2], Math.PI / 2 - giro * 0.8, 4.6, 2, longe ? '3445' : '1234', false);
    },
    braco(e, o, j, m, longe) {
      const { t } = e;
      (e.maos ??= []).push(m);
      t.parte(capsula(o, j, 2.4, 2.1), longe ? 'dee' : 'cde', { tinta: 'K', cortes: [0.3, -0.5] });
      t.parte(capsula(j, m, 2.2, 1.9), longe ? 'dee' : 'cde', { tinta: 'K', cortes: [0.3, -0.5] });
      t.parte(elipse(m[0], m[1], 2, 2), longe ? 'aBB' : 'AaB', { tinta: 'K' });
      if (longe) return;
      // Ombreira de um lado só: escamas grandes do Dragão, abertas como as de uma pinha
      const s = max(-0.7, min(0.4, (atan2(j[1] - o[1], j[0] - o[0]) - 1.6) * 0.3));
      const c = [o[0] + 1.6, o[1] - 1.6];
      for (const [dx, dy, g, l, r] of [[0.6, 2, 2.05, 9.6, 3.9], [0, -0.4, 2.98, 11.6, 3.7]]) placa(t, [c[0] + dx, c[1] + dy], g + s, l, r);
    },
    arma(e, pe, topo, dir) {
      const { t, p } = e;
      cabo(e, pe, topo, 'aBB');
      const v = encaixe(topo, dir, p.estica ?? 0);
      // Um dente do Dragão, atravessado: a raiz larga é o lado que bate, e a ponta curva fica atrás
      const dente = [[5.8, -3], [2.4, -4.2], [-1.6, -4], [-5, -2.4], [-7.4, 0.6], [-8.4, 4.6], [-5.6, 2.6], [-2.4, 3.2], [1.6, 4.2], [5.8, 3.8]].map(([a, b]) => v(a, b));
      t.parte(poligono(dente, (x, y) => ((topo[0] - x) * 0.5 + (topo[1] - y) * 0.87) * 0.26 + 0.2), 'xXC', { tinta: 'K', cortes: [0, -0.6] });
      // A raiz, gasta de tanto bater
      t.parte(capsula(v(5.6, -2), v(5.6, 2.8), 0.9), 'XCb');
      t.parte(capsula(v(0.6, -2), v(-4.8, -0.8), 0.5), 'www');
      // A amarra que prende o dente ao cabo: duas voltas de couro e uma de pano vermelho
      for (const u of [-1.6, 1.6]) t.parte(capsula(v(u * 0.6, -5.4), v(u * 1.5, -0.8), 0.5), 'bbb');
      t.parte(capsula(v(-1.7, -5), v(1.7, -5), 1), 'qrR', { tinta: 'K' });
    },
    tronco(e) {
      const { t, p, peito, quadril: q } = e;
      const s = (p.aba ?? 0) * 0.9;
      const luz = (x, y) => (q[0] + 1.4 - x) * 0.5 - (y - q[1]) * 0.06;
      // Cota de escamas até a coxa, com o saiote vermelho por baixo
      const b = min(4.4, CHAO - 4.6 - q[1]);
      t.parte(poligono([[q[0] - 4.6, q[1] - 0.6], [q[0] + 4.6, q[1] - 0.6], [q[0] + 5.6 - s * 0.5, q[1] + b + 1.6], [q[0] - 6 - s * 1.7, q[1] + b + 1.6 - s * 0.6]], (x) => sin((x - q[0]) * 1.6) * 0.6), 'qrR', { tinta: 'K' });
      const barra = [[q[0] + 5.2 - s * 0.4, q[1] + b - 0.6], [q[0] - 5.6 - s * 1.4, q[1] + b - 0.6 - s * 0.5]];
      t.parte(poligono([[peito[0] + 4.4, peito[1] + 0.8], [q[0] + 4.6, q[1] - 1], ...barra, [q[0] - 4.8, q[1] - 1], [peito[0] - 5, peito[1] + 0.8]], malha(q[0], q[1] + b - 0.6, luz, '1233')), '', { tinta: 'K' });
      t.parte(capsula([q[0] - 4.2, q[1] - 0.8], [q[0] + 4.2, q[1] - 0.8], 1.1), 'qrR', { tinta: 'K' });
      t.parte(elipse(q[0] + 2.4, q[1] - 0.8, 1.5, 1.5), 'xXC', { tinta: 'K' });
    },
    cabeca(e) {
      const { t, p, cab: [x, y] } = e;
      calcar(e, { s: 'A', S: 'a' });
      // Batem de leve; na corrida deitam para trás, na dor caem, e com o martelo no alto ficam de pé
      const bate = 0.12 * sin(faseDe(e)) + (deitada(p) ? -0.7 : p.bracos[0] > 2 ? -0.42 : max(0, p.mecha ?? 0) * 0.14 + (p.doi ? 0.5 : 0));
      asinha(t, [x + 10.4, y + 2.4], 0.74, bate, true, 1);
      t.carimbar(cara(p), x, y, { tinta: 'K' });
      // Elmo: a calota, a testeira, o chifre e a guarda do rosto
      t.parte(Object.assign((px, py) => { const testa = y + 5.6 - (px - x) * 0.12; return (py > testa && px > x + 5) || py > y + 11 - (px - x) * 0.4 ? null : elipse(x + 6.8, y + 6, 7.8, 7.4)(px, py) === null ? null : malha(x, y - 1, (a, b) => (x + 8 - a) * 0.3 + (y + 3 - b) * 0.2, '1234')(px, py); }, { caixa: [x - 2, y - 2, x + 16, y + 12] }), '', { tinta: 'K' });
      t.parte(capsula([x + 5, y + 5.6], [x + 13.4, y + 4.4], 0.9), '334', { tinta: 'K' });
      t.parte(capsula([x + 11, y + 4], [x + 12.6, y + 0.4], 1.3, 0.4), 'AaB', { tinta: 'K' });
      t.parte(capsula([x + 3.4, y + 6], [x + 3.8, y + 11], 1.9, 1), '123', { tinta: 'K' });
      asinha(t, [x + 4, y + 4], p.bracos[0] > 2 && p.bastao < 0 ? 0.74 : 1, bate, false); // com o martelo atrás da cabeça, a asa encolhe para não o esconder
    },
    gola({ t, peito }) {
      t.parte(capsula([peito[0] - 3, peito[1] + 1], [peito[0] + 3.6, peito[1] + 1.4], 1.7), 'qrR', { tinta: 'K' });
    },
    luzes(e) {
      calcar(e, { s: 'A', S: 'a' });
      // Ela respira frio, como o Dragão
      const { t, p, cab: [x, y] } = e;
      const k = (((faseDe(e) / TAU) % 1) + 1) % 1;
      if (p.doi || k < 0.1 || k > 0.7) return;
      const [a, b] = [floor(x + 15 + k * 6), floor(y + 13 - k * 4)];
      for (const [dx, dy] of k < 0.3 ? [[0, 0], [1, 0]] : [[0, 0], [1, -1], [2, -1], [4, -2]]) if (t.m[b + dy]?.[a + dx] === '.') t.m[b + dy][a + dx] = 'β';
    },
  },
};

export const SKINS_RARAS_DE_SETSU = { neve: NEVE, cristal: CRISTAL, escama: ESCAMA };

// O que a skin não muda, ela herda da roupa de sempre.
for (const s of Object.values(SKINS_RARAS_DE_SETSU)) s.roupa = { ...ROUPA, ...s.roupa };
