// As skins de Setsu que estão na loja: outras roupas para as mesmas poses. "cores" troca letras da paleta só nesta skin.
// O pano vermelho fica em todas, mas muda de forma: cobertor, laço, capa rasgada e manto de rainha.
import { capsula, elipse, poligono, ponta, linhas, TAU } from './boneco.js';
import { CHAO, corrente } from './heroi.js';
import { ROSTO, ROUPA, DORMINDO, DOENDO, calcar } from './setsu.js';
import { faseDe } from './costura.js';

const trocar = (m, de, novas) => m.map((l, y) => novas[y - de] ?? l);
/** Cara de sono: a pálpebra cobre metade do olho. */
const SONO = trocar(ROSTO, 10, ['цйицййSSssSSSц', '.цйиййEEssEEEц', '.ццицsэгssэгs.', '..цийsssssss..']);

/** O floco do cetro, com um braço na vertical. Deitado, é o mesmo desenho com linhas e colunas trocadas. */
const FLOCO = linhas(`
.......w.......
.....w.w.w.....
....JJwwwJJ....
...wJJJwJJJw...
.w.wJIJwJIJw.w.
..wwJIJwJIJww..
.wwJwwiwiwwJww.
.JJJJIwwwIJJJJ.
.wwJwwiwiwwJww.
..wwJIJwJIJww..
.w.wJIJwJIJw.w.
...wJJJwJJJw...
....JJwwwJJ....
.....w.w.w.....
.......w.......
`);
const DEITADO = FLOCO.map((_, x) => FLOCO.map((l) => l[x]).join(''));
/** A runa do martelo do Norte, em riscos de [u, v] a [u, v]: um tronco com dois galhos. */
const RUNA = [[[0, -2.6], [0, 2.7]], [[0, -0.2], [-2.2, 2.4]], [[0, -0.2], [2.2, 2.4]], [[-4.2, -1.2], [-4.2, 1.2]], [[4.2, -1.2], [4.2, 1.2]]];

/** Desperta: cabelo e olhos em azul-gelo. O resto é de cada skin. */
const ACESA = { ш: 'w', и: 'i', й: 'Ч', ц: 'Ш', э: '#', г: '@', ю: 'w' };
/** Os olhos acesos têm letras próprias, para nenhuma roupa mudar a cor deles. */
const OLHOS = { '#': '#4ae0e8', '@': '#c8fffa' };
const longeDe = (r) => r[1] + r[2] + r[2];
const mistura = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** Caída de costas, tudo o que pende fica junto do corpo, para não passar do chão. */
const deitada = ({ p }) => p.fitas.alto < -1.2;

/** Como "corrente", mas o que chega ao chão se deita nele, sem esticar. "monte": a altura do pano amontoado perto do corpo. */
const pender = (o, { alto, onda, fase }, n, passo, monte = 0) => {
  const c = corrente(o, { alto, onda, fase }, n, passo);
  const l = [o];
  for (let i = 1; i <= n; i++) {
    const [x, y] = l[i - 1]; const chao = CHAO - 1.4 - monte * (1 - i / n);
    const q = [x + c[i][0] - c[i - 1][0], y + c[i][1] - c[i - 1][1]];
    l.push(q[1] > chao ? [x - Math.sqrt(Math.max(0, passo ** 2 - (chao - y) ** 2)), chao] : q);
  }
  return l;
};

/**
 * Um pano largo preso nas costas: duas beiradas que ondulam, cada uma no seu tempo, e a cor de cada ponto entre elas.
 * de, ate: onde cada beirada começa. alto e atraso: o quanto cada uma cai e se atrasa. cor(s, j, fase, largo): s anda pelo
 * comprimento (0 a 1), j vai de uma beirada à outra, largo é a largura ali; devolve uma letra, ou null onde o pano falta.
 */
function pano(e, { de, ate, alto, atraso, n, passo = [2.2, 2], cor }) {
  const { p, t } = e;
  const f = p.fitas;
  const N = Math.round(n * (p.recolhe ?? 1));
  // A beirada de cima só encosta no chão na ponta: assim o pano ainda tem corpo quando ela se abaixa
  const caida = deitada(e);
  const [A, B] = [de, ate].map((o, i) => pender(o, { alto: caida ? [-1.42, -1.62][i] : Math.max([-0.8, -1.3][i], f.alto + alto[i]), onda: caida ? 0.1 : f.onda, fase: f.fase - atraso[i] }, N, passo[i], i || caida ? 0 : 5.5));
  const partes = [];
  for (let i = 0; i < N; i++) partes.push(poligono([A[i], A[i + 1], B[i + 1], B[i]]));
  const todos = [...A, ...B];
  const xs = todos.map((q) => q[0]); const ys = todos.map((q) => q[1]);
  const forma = (x, y) => {
    for (let i = 0; i < N; i++) {
      if (partes[i](x, y) === null) continue;
      const m = mistura(A[i], B[i], 0.5); const k = mistura(A[i + 1], B[i + 1], 0.5);
      const [ux, uy] = [k[0] - m[0], k[1] - m[1]];
      const s = Math.max(0, Math.min(1, ((x - m[0]) * ux + (y - m[1]) * uy) / (ux * ux + uy * uy || 1)));
      const a = mistura(A[i], A[i + 1], s); const b = mistura(B[i], B[i + 1], s);
      const [vx, vy] = [b[0] - a[0], b[1] - a[1]];
      const j = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1)));
      return cor((i + s) / N, j, f.fase, Math.hypot(vx, vy));
    }
    return null;
  };
  t.parte(Object.assign(forma, { caixa: [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1] }), '', { tinta: 'K' });
}

/** Uma bola de pelo de beirada irregular: tufos em vez de curva. */
function felpa(t, [cx, cy], rx, ry, rampa, { tufos = 7, fundo = 0.22, tinta = 'K', cortes = [0.2, -0.35] } = {}) {
  t.parte(Object.assign((x, y) => {
    const [px, py] = [(x - cx) / rx, (y - cy) / ry];
    const k = (((Math.atan2(py, px) / TAU) * tufos) % 1 + 1) % 1;
    return Math.hypot(px, py) > 1 + fundo * (1 - 2 * Math.abs(k - 0.35)) ? null : -0.5 * px - 0.87 * py;
  }, { caixa: [cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2] }), rampa, { tinta, cortes });
}

/** Pele grossa: fileiras de mechas, as de cima por cima. filas: [dy, meia largura, quantas, comprimento], de cima para baixo. */
function pelego(t, [cx, cy], filas, rampa, { tinta = 'K', cortes = [0.05, -0.5], abre = 0.35, arco = 1.2 } = {}) {
  const mechas = filas.flatMap(([dy, w, n, c], f) => Array.from({ length: n }, (_, i) => {
    const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    const forma = capsula([cx + u * w, cy + dy + u * u * arco], [cx + u * (w + c * abre) - 0.4, cy + dy + u * u * arco + c], 1.5, 0.45);
    return { forma, escuro: f * 0.16 };
  }));
  const caixa = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...mechas.map((m) => m.forma.caixa[i])));
  t.parte(Object.assign((x, y) => { for (const { forma, escuro } of mechas) { const v = forma(x, y); if (v !== null) return v - escuro; } return null; }, { caixa }), rampa, { tinta, cortes });
}

/** A trança com argolas: gomos que balançam atrás do corpo. "em" diz quais gomos a argola fecha. */
function trancaComArgolas(e, { rampa = 'ший', fundo = 'ц', fim = 'wФЧ', argola = 'CxX', em = [2, 5], gomos = 5, r = 2.5, passo = 2.3 } = {}) {
  const { t, p, cab } = e;
  const v = Math.max(-0.6, p.mecha ?? 0);
  const c = pender([cab[0] + 0.2, cab[1] + 10.4], { alto: -1.25 + v * 0.3, onda: 0.22, fase: faseDe(e) - 1 }, gomos + 2, passo);
  t.parte(capsula(c[gomos], c[gomos + 2], r - 0.7, 0.5), fim, { tinta: 'K', cortes: [0, -0.6] });
  for (let i = gomos; i > 0; i--) t.parte(capsula(c[i - 1], c[i], r - 0.3), fundo.repeat(3), { tinta: 'K' });
  for (let i = gomos; i > 0; i--) {
    const rumo = Math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]);
    t.parte(elipse((c[i][0] + c[i - 1][0]) / 2, (c[i][1] + c[i - 1][1]) / 2, passo * 0.42, r - 0.5, rumo + (i % 2 ? 0.4 : -0.15)), rampa, { cortes: [0.4, -0.5] });
  }
  for (const i of em) {
    const rumo = Math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]);
    const [nx, ny] = [-Math.sin(rumo) * (r - 0.4), Math.cos(rumo) * (r - 0.4)];
    t.parte(capsula([c[i][0] - nx, c[i][1] - ny], [c[i][0] + nx, c[i][1] + ny], 0.75), argola);
  }
}

/** Cabelo solto, em mechas que se atrasam uma da outra. */
function solto(e, mechas, { rampa = 'ший', fim = null, naPonta = 2 } = {}) {
  const { t, p, cab } = e;
  const v = Math.max(-0.6, p.mecha ?? 0);
  for (const [dx, dy, n, r, sobe, atraso] of mechas) {
    const c = pender([cab[0] + dx, cab[1] + dy], { alto: deitada(e) ? -1.6 : sobe + v * 0.34, onda: 0.3, fase: faseDe(e) - atraso }, n, 2);
    const raio = (i) => Math.max(0.45, r * (1 - (i / n) ** 2 * 0.8));
    // Primeiro o contorno da mecha inteira; depois a cor, para não riscar as emendas
    for (const tinta of ['K', null]) for (let i = n - 1; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], raio(i), raio(i + 1)), fim && i >= n - naPonta ? fim : rampa, { tinta, cortes: [0.4, -0.35] });
  }
}

/** Cabeça: o cabelo de trás, o rosto certo para a pose e o que vai por cima. */
const cabeca = ({ atras = () => {}, sobre = () => {}, aberto = ROSTO, luva = null }) => (e) => {
  const { t, p, cab } = e;
  if (luva) calcar(e, luva); else e.maos = [];
  atras(e);
  t.carimbar(p.doi ? DOENDO : p.dorme ? DORMINDO : aberto, cab[0], cab[1], { tinta: 'K' });
  sobre(e, cab);
};

/** Uma nuvem de estampa, de cinco pontos de largura. */
const nuvem = (t, x, y) => ['.ww..', 'wwwww', '.eee.'].forEach((l, k) => [...l].forEach((c, i) => { if (c !== '.' && 'cde'.includes(t.m[Math.floor(y) + k]?.[Math.floor(x) + i])) t.ponto(x + i, y + k, c); }));

const manga = (e, o, j, m, longe, { braco, punho, r = 2.4, ombro = 0.3, fim = null }) => {
  const { t } = e;
  (e.maos ??= []).push(m);
  t.parte(capsula(o, j, r + ombro, r), longe ? longeDe(braco) : braco, { tinta: 'K', cortes: [0.3, -0.5] });
  t.parte(capsula(j, m, r, r - 0.2), longe ? longeDe(punho) : punho, { tinta: longe ? null : braco[2], cortes: [0.3, -0.5] });
  if (fim) { const k = mistura(m, j, 0.32); t.parte(elipse(k[0], k[1], r - 0.3, r - 0.3), longe ? longeDe(fim) : fim, { tinta: 'K' }); }
};
/** Perna e pé. "pe" desenha o calçado: recebe a tela, o pé, o giro e se é o de longe. */
const perna = ({ t }, o, j, pe, giro, longe, { coxa, canela = coxa, r = 2.1, alto = 0.8, dobra = null, sapato }) => {
  const g = giro * 0.5;
  const p = [pe[0], pe[1] - 0.5 - 2.6 * Math.max(0, Math.sin(-g))]; // de calcanhar erguido, a ponta continua no chão
  t.parte(capsula(o, j, r + 0.3, r), longe ? longeDe(coxa) : coxa, { tinta: longe ? null : 'K' });
  t.parte(capsula(ponta(j, giro, alto), p, r, r - 0.1), longe ? longeDe(canela) : canela, { tinta: 'K' });
  sapato(p, g);
  if (dobra) { const c = ponta(j, giro, dobra.em); t.parte(capsula([c[0] - 1.6, c[1]], [c[0] + 1.6, c[1]], dobra.r ?? 0.9), longe ? longeDe(dobra.rampa) : dobra.rampa, { tinta: 'K', cortes: [0.1, -0.6] }); }
};
/** Mede um ponto nos eixos da arma: u atravessa o cabo, v segue por ele, para fora. */
const eixos = ([x, y], [dx, dy]) => ({ de: (px, py) => [-(px - x) * dy + (py - y) * dx, (px - x) * dx + (py - y) * dy], em: (u, v) => [x - dy * u + dx * v, y + dx * u + dy * v], luz: (nu, nv) => -0.5 * (-dy * nu + dx * nv) - 0.87 * (dx * nu + dy * nv), caixa: (r) => [x - r, y - r, x + r, y + r] });

export const SKINS_DE_SETSU = {
  cochilo: {
    cores: { ...OLHOS, c: '#f2f5ff', d: '#b8c8ff', e: '#7d8cd6', a: '#7a90f2', A: '#a9bbff', B: '#4553b0', x: '#fff8e6', X: '#e6d6b8', C: '#ab9678', o: '#7fa6ee', y: '#ffd35c', n: '#b98a5c', N: '#7c5638' },
    roupa: {
      faisca: 'y',
      acesa: { ...ACESA, a: 'I', A: 'i', B: 'J', d: 'c', e: 'I', o: 'I', X: 'x' },
      solto: (e) => {
        const { peito: q } = e;
        // Cobertor xadrez, arrastado da cama
        pano(e, { de: [q[0] - 4.4, q[1] + 1], ate: [q[0] - 0.4, q[1] + 4], alto: [-0.16, -0.72], atraso: [0, 1], n: 12, passo: [2.2, 1.8], cor: (s, j) => {
          // Quadrados grandes, com a costura clara e a beira virada
          if (s > 0.93 || j < 0.1) return 'q';
          return (Math.floor(s * 4.4) + Math.floor(j * 2)) % 2 ? 'R' : 'r';
        } });
      },
      perna: (e, o, j, pe, giro, longe) => perna(e, o, j, pe, giro, longe, { coxa: 'cde', r: 2.3, alto: 0, sapato: ([x, y], g) => {
        // Chinelo de pelo, com orelhas
        const c = [x + 1.2 * Math.cos(g), y + 0.1 - 1.2 * Math.sin(g)];
        e.t.parte(capsula([x - 1.6, y - 2.2], [x + 1.4, y - 2.2], 0.8), longe ? 'eee' : 'cde');
        felpa(e.t, c, 3.3, 2, longe ? 'XCC' : 'xXC', { tufos: 9, fundo: 0.18, cortes: [-0.1, -0.7] });
        if (!longe) e.t.ponto(c[0] + 1.6, c[1] - 0.6, 'K');
      } }),
      braco: (e, o, j, m, longe) => manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 2.3, ombro: 0.5, fim: 'aaB' }),
      tronco: (e) => {
        // Pijama folgado, de barra azul e nuvens
        const { t, p, peito, quadril: q } = e;
        const s = (p.aba ?? 0) * 0.9; const b = Math.min(3, p.barra ?? 3);
        t.parte(poligono([[peito[0] - 5.4, peito[1] + 1], [peito[0] + 5, peito[1] + 1], [q[0] + 5.4, q[1]], [q[0] + 6 - s * 0.4, q[1] + b], [q[0] - 6.6 - s * 1.5, q[1] + b + 0.2 - s * 0.6], [q[0] - 5.6, q[1]]], (x) => (q[0] - x) * 0.1), 'cde', { tinta: 'K', cortes: [0.52, -0.42] });
        t.parte(capsula([q[0] - 6.2 - s * 1.5, q[1] + b - s * 0.6], [q[0] + 5.6 - s * 0.4, q[1] + b - 0.2], 0.6), 'aaB');
        nuvem(t, q[0] - 5.4 - s * 0.5, q[1] - 1); nuvem(t, q[0] + 0.2 - s * 0.3, q[1] - 2.6);
        for (const k of [0.5, 0.82]) t.ponto(peito[0] + (q[0] - peito[0]) * k + 4, peito[1] + (q[1] - peito[1]) * k, 'B');
      },
      arma: ({ t, p }, pe, topo, dir) => {
        t.parte(capsula(pe, topo, 0.95), 'nnN', { tinta: 'K' });
        const k = eixos(topo, dir); const es = p.estica ?? 0;
        const [a, b] = [6.3 + es * 2.2, 4.5 - es * 0.5];
        // Travesseiro: fofo no meio, quatro pontas, listras e a corda que o prende
        t.parte(Object.assign((x, y) => {
          const [u, v] = k.de(x, y); const [mu, mv] = [Math.abs(u) / a, Math.abs(v) / b];
          const canto = Math.abs(mu - mv) < 0.2 && mu < 0.99 && mv < 1.02;
          if (mu ** 2.6 + mv ** 2.6 > 1 && !canto) return null;
          if (Math.abs(u) < 0.55) return 'N';
          const l = k.luz(u / a, v / b);
          if (Math.abs(mu - mv) < 0.13 && mu > 0.5) return l > 0 ? 'X' : 'C'; // o franzido dos cantos
          if (Math.abs(Math.abs(u) - 3) < 0.5) return 'o';
          return l;
        }, { caixa: k.caixa(10) }), 'xXC', { tinta: 'K', cortes: [-0.25, -0.75] });
        t.parte(capsula(k.em(-1.5, -b - 0.4), k.em(1.5, -b - 0.4), 0.8), 'nnN', { tinta: 'K' });
      },
      cabeca: cabeca({ aberto: SONO, atras: (e) => solto(e, [[2.4, 10, 6, 2.4, -1.45, 0.8], [0.8, 9, 7, 2.6, -1.15, 0]], { fim: 'wФЧ', naPonta: 1 }), sobre: (e, [x, y]) => {
        const { t, p } = e; const f = faseDe(e);
        const v = Math.max(-0.6, p.mecha ?? 0);
        // Touca torta: sobe, dobra e cai para trás; o pompom chega por último
        const cai = Math.max(0, -v) * 6; // de cabeça para trás, a touca pende e deixa ver o martelo
        const b0 = [x + 7, y + 2]; const b1 = [x + 2.6 - v * 0.8, y - 3.4 + Math.max(0, v) * 0.6 + cai * 1.3];
        const b2 = [b1[0] - 4 - v * 0.7, b1[1] - 0.2 + v * 0.1 + 0.4 * Math.sin(f) + cai * 0.4];
        const b3 = [b2[0] - 2.6 - v * 0.9, b2[1] + 3.6 - Math.max(0, v) * 1.5 + 0.7 * Math.sin(f - 0.8)];
        const copa = elipse(x + 6.8, y + 3.2, 7.3, 5.4);
        const murcha = cai * 0.3;
        const gomos = [[b0, b1, 5 - murcha, 2.8 - murcha], [b1, b2, 2.8 - murcha, 1.8], [b2, b3, 1.8, 1.1]].map((g) => capsula(...g));
        // As listras atravessam a touca, contadas da testa até o pompom
        const eixo = [[b0, b1, 0, 6.6], [b1, b2, 6.6, 4.2], [b2, b3, 10.8, 4.4]];
        t.parte(Object.assign((px, py) => {
          let [d, em] = [99, 0];
          for (const [a, c, s, n] of eixo) { const [w, z] = [c[0] - a[0], c[1] - a[1]]; const m = Math.max(a === b0 ? -1.2 : 0, Math.min(1, ((px - a[0]) * w + (py - a[1]) * z) / (w * w + z * z))); const r = Math.hypot(px - a[0] - w * m, py - a[1] - z * m); if (r < d) [d, em] = [r, s + m * n]; }
          const l = (py < y + 5 ? copa(px, py) : null) ?? gomos[0](px, py) ?? gomos[1](px, py) ?? gomos[2](px, py);
          if (l === null) return null;
          return (((em + 9.6) % 3.6) < 1.4 ? (l > -0.4 ? 'x' : 'X') : l > 0.4 ? 'A' : l > -0.4 ? 'a' : 'B');
        }, { caixa: [b3[0] - 3, Math.min(y - 4, b1[1] - 4), x + 15, Math.max(y + 5, b3[1] + 3)] }), '', { tinta: 'K' });
        t.parte(capsula([x + 0.4, y + 4.2], [x + 13.2, y + 3.6], 1.4), 'xxX', { tinta: 'B', cortes: [0.1, -0.5] });
        t.parte(elipse(b3[0], b3[1] + 1, 2.3, 2.2), 'xxX', { tinta: 'K', cortes: [0, -0.5] });
        // Bolha de sono, de olhos fechados
        if (p.dorme && !p.doi) { t.parte(elipse(x + 14.6, y + 12.6, 1.9, 1.9), 'iII', { tinta: 'K', cortes: [0.2, -0.9] }); t.ponto(x + 14, y + 12, 'w'); }
      } }),
      gola: ({ t, peito }) => {
        // O nó do cobertor
        t.parte(capsula([peito[0] - 3.8, peito[1] + 1.4], [peito[0] + 3.6, peito[1] + 1.8], 1.7), 'qrR', { tinta: 'K', cortes: [0.3, -0.4] });
        t.parte(capsula([peito[0] + 3.4, peito[1] + 2.4], [peito[0] + 4, peito[1] + 5], 1.4, 1), 'qrR', { tinta: 'K' });
      },
      luzes: (e) => {
        // Parada, ela ressona: um "z" sobe. O primeiro quadro fica sem ele, porque serve de retrato na loja
        const { t, p, cab: [x, y] } = e;
        const k = (faseDe(e) / TAU) % 1;
        if (p.mao !== 1 || !(p.aba >= 0 && p.aba < 0.3) || k < 0.1) return;
        (k < 0.5 ? ['zzz', '.z.', 'zzz'] : ['zzzz', '..z.', '.z..', 'zzzz']).forEach((l, i) => [...l].forEach((c, n) => { if (c === 'z') t.ponto(x + 14 + k * 3 + n, y + 2 - k * 8 + i, 'A'); }));
      },
    },
  },

  sorvete: {
    cores: { ...OLHOS, c: '#fffaf0', d: '#f2e2c4', e: '#b89c80', a: '#4fcfa6', A: '#96f2d0', B: '#2f8f7c', o: '#1f5e58', x: '#fff3dc', X: '#e2bd84', C: '#a07448', l: '#d8fff0', L: '#ffffff' },
    roupa: {
      faisca: 'A',
      acesa: { ...ACESA, a: 'A', B: 'a', A: 'w', e: 'd' },
      solto: (e) => {
        const { t, p, quadril: q } = e; const f = p.fitas;
        // Laço do avental: duas pontas compridas e duas voltas grandes
        const o = [q[0] - (deitada(e) ? 1.4 : 4.4), q[1] - 1.2]; const k = p.recolhe ?? 1;
        for (const [alto, atraso, n, rampa, r] of [[-0.5, 1.6, 8, 'rRR', 1.5], [0, 0, 10, 'qrR', 1.7]]) {
          const c = pender(o, { alto: f.alto + alto, onda: f.onda, fase: f.fase - atraso }, Math.round(n * k), 2);
          for (let i = c.length - 2; i >= 0; i--) t.parte(capsula(c[i], c[i + 1], r - 0.5 + i * 0.09, r - 0.4 + i * 0.09), rampa, { cortes: [0.45, -0.3] });
        }
        const s = (p.aba ?? 0) * 0.5;
        t.parte(elipse(o[0] - 3.2, o[1] + 2.2 - s, 3.2, 1.9, -0.6), 'rrR', { tinta: 'K' });
        t.parte(elipse(o[0] - 3, o[1] - 2.4 - s, 3.6, 2.2, 0.55), 'qrR', { tinta: 'K' });
        t.parte(elipse(o[0] - 3, o[1] - 2.4 - s, 1.5, 0.7, 0.55), 'RRR');
      },
      perna: (e, o, j, pe, giro, longe) => perna(e, o, j, pe, giro, longe, { coxa: 'cde', canela: 'cde', r: 1.9, alto: 0.4, sapato: ([x, y], g) => {
        const { t } = e;
        const d = mistura([x, y], j, 0.5);
        t.parte(capsula([d[0] - 1.6, d[1]], [d[0] + 1.6, d[1]], 0.6), longe ? 'BBB' : 'aaB');
        t.parte(capsula([x - 0.6, y - 0.6], [x + 2.6 * Math.cos(g), y + 0.3 - 2.6 * Math.sin(g)], 2, 1.6), longe ? 'Boo' : 'aBo', { tinta: 'K', cortes: [0.4, -0.3] });
      } }),
      braco: (e, o, j, m, longe) => {
        manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 2, ombro: 0.2 });
        const c = mistura(o, j, 0.3);
        e.t.parte(elipse(c[0], c[1], 3.2, 2.9), longe ? 'aBB' : 'AaB', { tinta: 'K', cortes: [0.25, -0.45] });
      },
      tronco: (e) => {
        const { t, p, peito, quadril: q } = e;
        const s = (p.aba ?? 0) * 0.9; const b = (p.barra ?? 3.6) + 1.2;
        // Vestido rodado, com a barra creme
        const forma = (d) => poligono([[peito[0] - 5, peito[1] + 1], [peito[0] + 4.6, peito[1] + 1], [q[0] + 4.2, q[1] - 1.4], [q[0] + 7 - s * 0.6, q[1] + b - d], [q[0] - 7.4 - s * 1.8, q[1] + b + 0.2 - s * 0.7 - d], [q[0] - 4.8, q[1] - 1.4]], (x, y) => (y < q[1] - 1 ? (q[0] - x) * 0.12 : Math.sin((x - q[0] + s) * 1.3) * 0.6 - 0.05));
        t.parte(forma(0), 'ccd', { tinta: 'K' });
        t.parte(forma(1.4), 'AaB');
        // Avental listrado
        t.parte(poligono([[peito[0] + 0.4, peito[1] + 1.6], [peito[0] + 4.6, peito[1] + 1.6], [q[0] + 4.6, q[1] - 1], [q[0] + 6.4 - s * 0.7, q[1] + b - 1], [q[0] - 1.6 - s * 0.9, q[1] + b - 0.8], [q[0] - 1, q[1] - 1]], (x) => (((x - q[0] + s * 0.4 + 30) % 2.9) < 1.45 ? 1 : -1)), 'caa', { tinta: 'K' });
        t.parte(capsula([q[0] - 4.8, q[1] - 1.5], [q[0] + 4.6, q[1] - 1.2], 0.9), 'qrR');
      },
      arma: ({ t, p }, pe, topo, dir) => {
        // O cabo é o palito
        t.parte(capsula(pe, topo, 1.15), 'xXC', { tinta: 'K', cortes: [0.2, -0.5] });
        const k = eixos(topo, dir); const es = p.estica ?? 0;
        const [a, fim, base] = [5.3 + es * 0.7, 6, -8.6];
        t.parte(Object.assign((x, y) => {
          const [u, v] = k.de(x, y);
          if (Math.abs(u) > a || v > fim || v < base) return null;
          const alto = v > fim - 3.6; const raio = alto ? 3.6 : 1.4;
          const cv = alto ? v - fim + 3.6 : Math.max(0, base + 1.4 - v); const cu = Math.max(0, Math.abs(u) - a + raio);
          if (cv && Math.hypot(cu, cv) > raio) return null;
          // A mordida: duas dentadas no canto
          const m = Math.min(Math.hypot(u - a - 0.4, v - fim + 3.5) - 2.4, Math.hypot(u - a + 2.1, v - fim + 0.1) - 2.2);
          if (m < 0) return null;
          if (m < 1) return 'L';
          const l = k.luz(u / a, alto ? cv / raio : 0);
          const creme = v < base + 4.4 + Math.sin(u * 1.3 + 1) * 0.8;
          const sulco = Math.abs(Math.abs(u + 0.3) - 1.8) < 0.62 && v < fim - 2.4;
          if (creme) return l < -0.4 ? 'd' : 'c';
          return sulco ? 'B' : l > 0.7 ? 'l' : l > 0.25 ? 'A' : l > -0.7 ? 'a' : 'B';
        }, { caixa: k.caixa(10) }), '', { tinta: 'K' });
      },
      cabeca: cabeca({ atras: (e) => {
        // Coque alto na nuca, preso com laço
        const { t, p, cab: [x, y] } = e; const v = Math.max(-0.6, p.mecha ?? 0) * 0.4;
        t.parte(elipse(x - 1.2 - v, y + 10 - v, 3.1, 3), 'ший', { tinta: 'K', cortes: [0.35, -0.3] });
        t.parte(elipse(x - 1.4 - v, y + 10.2 - v, 1.2, 1), 'ццц');
        t.parte(elipse(x - 1.4 - v, y + 9.8 - v, 0.8, 0.8), 'иии');
      }, sobre: (e, [x, y]) => {
        const { t } = e;
        // Chapéu de papel: a dobra do meio, as duas abas e a listra
        t.parte(poligono([[x - 0.6, y + 3.6], [x + 6, y - 6.4], [x + 13.8, y + 2.8]], (px, py) => (px < x + 6 + (py - y + 6.4) * 0.1 ? 1 : -0.1)), 'cde', { tinta: 'K' });
        t.parte(poligono([[x - 3, y + 1], [x + 0.6, y + 2.4], [x + 13, y + 1.8], [x + 16, y - 0.2], [x + 14.6, y + 5], [x - 1, y + 5.8]], (px, py) => (py > y + 4.4 ? -0.2 : 1)), 'cde', { tinta: 'K' });
        t.parte(capsula([x - 1, y + 3.7], [x + 14.4, y + 3.1], 0.6), 'aaa');
      } }),
      gola: ({ t, peito }) => {
        t.parte(capsula([peito[0] - 3.4, peito[1] + 1.2], [peito[0] + 3.8, peito[1] + 1.6], 1.3), 'ccd', { tinta: 'K', cortes: [0.2, -0.4] });
        t.parte(elipse(peito[0] + 2.6, peito[1] + 2.6, 1.3, 1.1), 'qrR', { tinta: 'K' });
      },
      luzes: null,
    },
  },

  nortista: {
    cores: { ...OLHOS, c: '#f4dcb0', d: '#bf9060', e: '#77523a', a: '#8b97b4', A: '#dbe3f2', B: '#4a5472', x: '#ffd35c', X: '#c98a2c', C: '#fff2b0', v: '#fff4da', V: '#dcc090', u: '#947558', 1: '#c6c2ba', 2: '#8f8a8f', 3: '#5b5766', o: '#3a3748', O: '#7ae6ff', Q: '#7c8a9c' },
    roupa: {
      faisca: 'O',
      acesa: { ...ACESA, O: '@', Q: 'J', 1: '2', 2: '3', 3: 'o', x: 'C', X: 'x' },
      solto: (e) => {
        const { peito: q } = e;
        // Capa de guerra, rasgada em pontas
        pano(e, { de: [q[0] - 5, q[1] + 1.4], ate: [q[0] + 1, q[1] + 4], alto: [-0.12, -0.78], atraso: [0, 1.2], n: 12, passo: [2.3, 1.95], cor: (s, j, f, largo) => {
          const dente = largo > 5 ? Math.abs(((j * 3 + 0.2) % 1) - 0.5) * 2 : 0.4; // estendida no chão, os rasgos não aparecem
          if (s > 1 - dente * 0.34 || (largo < 2 && s > 0.6)) return null;
          const l = Math.sin(j * 9 + s * 3 - f * 0.5);
          return s > 0.84 - dente * 0.34 ? 'R' : l > 0.5 ? 'q' : l > -0.4 ? 'r' : 'R';
        } });
      },
      perna: (e, o, j, pe, giro, longe) => perna(e, o, j, pe, giro, longe, { coxa: 'ψδX', canela: 'cde', r: 2.2, alto: 0.6, sapato: ([x, y], g) => {
        const { t } = e;
        t.parte(capsula([x - 0.6, y + 0.2], [x + 2.6 * Math.cos(g), y + 0.3 - 2.6 * Math.sin(g)], 1.9, 1.7), longe ? 'жлл' : 'джл', { tinta: 'K', cortes: [0.5, -0.3] });
        const c = mistura(ponta(j, giro, 1.2), [x, y], 0.3);
        pelego(t, [c[0], c[1] - 1], [[0, 1.4, 3, 2.2]], longe ? 'dee' : 'cde');
        if (!longe) t.parte(capsula([c[0] - 2, c[1] + 0.2], [c[0] + 2, c[1] + 0.2], 0.5), 'жжж');
      } }),
      braco: (e, o, j, m, longe) => {
        const { t } = e;
        manga(e, o, j, m, longe, { braco: 'AaB', punho: 'джл', r: 2.2, ombro: 0.2 });
        const k = mistura(m, j, 0.45);
        t.parte(elipse(k[0], k[1], 1.9, 1.9), longe ? 'XXX' : 'CxX', { tinta: 'K' });
        pelego(t, [o[0] - (longe ? -1.2 : 1.2), o[1] - 1.2], [[-0.4, 1.2, 2, 2], [1, 2.8, 4, 2.4], [2.8, 3.2, 4, 2.6]], longe ? 'dee' : 'cde');
      },
      tronco: (e) => {
        const { t, p, peito, quadril: q } = e;
        const s = (p.aba ?? 0) * 0.9; const b = p.barra ?? 3.6;
        // Cota de lâminas de ferro
        const escamas = (x, y) => ((y - q[1] + 40) % 2.4 > 1.6 ? -1 : 0.45 - (x - q[0]) * 0.12);
        t.parte(poligono([[peito[0] - 5.6, peito[1] + 1], [peito[0] + 5.2, peito[1] + 1], [q[0] + 5, q[1] - 1], [q[0] + 5.8 - s * 0.4, q[1] + b], [q[0] - 6.6 - s * 1.6, q[1] + b + 0.2 - s * 0.6], [q[0] - 5.4, q[1] - 1]], escamas), 'AaB', { tinta: 'K', cortes: [0.4, -0.6] });
        // Saiote de couro com tachas, um pano vermelho na frente e o cinto
        t.parte(poligono([[q[0] - 5.2, q[1] - 0.4], [q[0] + 5, q[1] - 0.4], [q[0] + 6 - s * 0.5, q[1] + b + 0.8], [q[0] - 6.8 - s * 1.6, q[1] + b + 1 - s * 0.6]], (x) => { const u = (x - q[0] + s * 0.6 + 30) % 3; return u < 1 ? -1 : 0.4 - (x - q[0]) * 0.1; }), 'джл', { tinta: 'K', cortes: [0.3, -0.6] });
        for (const dx of [-4.4, -1.4]) t.ponto(q[0] + dx - s, q[1] + b - 0.8, 'x');
        t.parte(poligono([[q[0] + 0.4, q[1]], [q[0] + 3.8, q[1]], [q[0] + 4.4 - s * 0.6, q[1] + b + 1.4], [q[0] + 2.4 - s * 0.7, q[1] + b + 2.6], [q[0] + 0.2 - s * 0.8, q[1] + b + 1.4]], (x) => (q[0] + 2.4 - x) * 0.5), 'qrR', { tinta: 'K' });
        t.parte(capsula([q[0] - 5, q[1] - 0.8], [q[0] + 4.8, q[1] - 0.5], 1), 'джл', { tinta: 'K' });
        t.parte(elipse(q[0] + 1.6, q[1] - 0.6, 1.7, 1.6), 'CxX', { tinta: 'K' });
      },
      arma: ({ t, p }, pe, topo, dir) => {
        t.parte(capsula(pe, topo, 1), 'джл', { tinta: 'K' });
        const k = eixos(topo, dir); const es = p.estica ?? 0;
        const [a, b] = [6.4 + es * 2.4, 4.8 - es * 0.6];
        // Um bloco lascado, com uma runa talhada e um risco de cada lado
        t.parte(Object.assign((x, y) => {
          const [u, v] = k.de(x, y); const [mu, mv] = [Math.abs(u), Math.abs(v)];
          const lasca = 1.5 + (u * v > 0 ? 0.9 : 0);
          if (mu > a || mv > b || mu - a + mv - b > -lasca) return null;
          if (Math.max(mu - a + 1.2, mv - b + 1.1, (mu - a + mv - b + lasca) * 0.7 + 1) > 0) { const l = mu - a > mv - b ? k.luz(Math.sign(u), 0) : k.luz(0, Math.sign(v)); return l > 0.2 ? '1' : l > -0.5 ? '2' : '3'; }
          let perto = 9;
          for (const [p0, p1] of RUNA) { const [w, z] = [p1[0] - p0[0], p1[1] - p0[1]]; const m = Math.max(0, Math.min(1, (((u * 6.4) / a - p0[0]) * w + (v - p0[1]) * z) / (w * w + z * z))); perto = Math.min(perto, Math.hypot((u * 6.4) / a - p0[0] - w * m, v - p0[1] - z * m)); }
          return perto < 0.55 ? 'O' : perto < 1.3 ? 'Q' : '2';
        }, { caixa: k.caixa(10) }), '', { tinta: 'K' });
        t.parte(capsula(k.em(-1.5, -b - 0.5), k.em(1.5, -b - 0.5), 0.9), 'CxX', { tinta: 'K' });
      },
      cabeca: cabeca({ atras: (e) => trancaComArgolas(e), sobre: (e, [x, y]) => {
        const { t } = e;
        const chifre = (a, b, c, k) => { t.parte(capsula(a, b, 2.1 * k, 1.7 * k), 'VuV', { tinta: 'K' }); t.parte(capsula(b, c, 1.7 * k, 0.5), 'vVu', { tinta: 'K' }); t.parte(capsula(a, b, 2.1 * k, 1.7 * k), 'vVu'); };
        chifre([x + 12, y + 2.6], [x + 15.4, y - 0.4], [x + 15.6, y - 6], 0.85);
        t.parte(Object.assign((px, py) => (py > y + 5.4 ? null : elipse(x + 6.8, y + 4.6, 7.4, 6.6)(px, py)), { caixa: [x - 1, y - 3, x + 15, y + 6] }), 'AaB', { tinta: 'K', cortes: [0.35, -0.3] });
        t.parte(capsula([x + 7.6, y - 1.6], [x + 9.2, y + 4], 0.8), 'CxX', { tinta: 'B' });
        t.parte(capsula([x + 0.4, y + 5], [x + 13.4, y + 4.5], 1.1), 'CxX', { tinta: 'K' });
        t.parte(capsula([x + 9.6, y + 5.4], [x + 9.4, y + 8.4], 0.8, 0.6), 'CxX');
        chifre([x + 1.6, y + 3], [x - 2.6, y + 0.4], [x - 2.8, y - 6.4], 1);
      } }),
      gola: ({ t, peito }) => { pelego(t, [peito[0] + 0.4, peito[1] + 0.8], [[-0.4, 3, 4, 2], [1, 4.8, 6, 2.2], [2.6, 3.6, 5, 2.2]], 'cde', { arco: 1.6 }); },
      luzes: null,
    },
  },

  geada: {
    cores: { ...OLHOS, ш: '#ffffff', и: '#d6e2fb', й: '#96aede', ц: '#46598f', c: '#5a7cf0', d: '#2b3c9c', e: '#161e58', a: '#c2d2ec', A: '#ffffff', B: '#6f80b0', x: '#ffd98a', X: '#c08a3c', C: '#fff6d4' },
    roupa: {
      faisca: 'A',
      acesa: { ...ACESA, и: '@', й: 'I', ц: 'J', c: 'i', d: 'I', e: 'J', J: 'I', I: 'i', i: 'w', x: 'C', X: 'x' },
      solto: (e) => {
        const { peito: q } = e;
        // Manto real: comprido, de veludo, debruado de arminho
        pano(e, { de: [q[0] - 4.8, q[1] + 1], ate: [q[0] + 0.6, q[1] + 4], alto: [0, -0.62], atraso: [0, 1.5], n: 13, passo: [2.15, 2.05], cor: (s, j, f) => {
          if (Math.abs(s - 0.86) < 0.03 && j < 0.84) return 'x';
          if (s > 0.89 || j > 0.84) return (Math.floor(s * 26) + Math.floor(j * 7)) % 5 === 0 ? 'ц' : s > 0.95 || j > 0.93 ? 'Ч' : 'w';
          const l = Math.sin(j * 8.5 + s * 5 - f);
          return l > 0.55 ? 'q' : l > -0.35 ? 'r' : 'R';
        } });
      },
      perna: (e, o, j, pe, giro, longe) => perna(e, o, j, pe, giro, longe, { coxa: 'cde', canela: 'AaB', r: 1.9, alto: 0.4, sapato: ([x, y], g) => {
        e.t.parte(capsula([x - 0.6, y], [x + 2.8 * Math.cos(g), y + 0.4 - 2.8 * Math.sin(g)], 1.7, 1.2), longe ? 'aBB' : 'AaB', { tinta: 'K', cortes: [0.3, -0.4] });
      } }),
      braco: (e, o, j, m, longe) => {
        const { t } = e;
        manga(e, o, j, m, longe, { braco: 'cde', punho: 'cde', r: 2, ombro: 0.4 });
        const k = mistura(m, j, 0.4);
        t.parte(elipse(k[0], k[1], 1.8, 1.8), longe ? 'IJJ' : 'wiI', { tinta: 'K' });
        // Arminho no ombro
        const c = mistura(o, j, 0.2);
        felpa(t, [c[0] + (longe ? 0.8 : -0.8), c[1]], 3.4, 2.9, longe ? 'ЧШШ' : 'wwЧ', { tufos: 9, fundo: 0.12 });
        if (!longe) for (const [dx, dy] of [[-0.8, -1.4], [-2.6, 0.4], [1, 0.6], [-0.8, 1.8]]) t.ponto(c[0] + dx, c[1] + dy, dy > 1 ? 'Ш' : 'Ч');
      },
      tronco: (e) => {
        const { t, p, peito, quadril: q } = e;
        const s = (p.aba ?? 0) * 0.9; const b = (p.barra ?? 3.6) * 1.9;
        const barra = q[1] + Math.min(b, CHAO - 1.6 - q[1]);
        // Vestido até o tornozelo, com a barra em pontas de gelo
        const saia = (d) => poligono([[q[0] - 4.2, q[1] - 1.4], [q[0] + 4, q[1] - 1.4], [q[0] + 7.2 - s * 0.8, barra - d], [q[0] - 7.6 - s * 1.9, barra - s * 0.9 - d]], (x, y) => Math.sin((x - q[0] + s + (x - q[0]) * (q[1] - y) * 0.03) * 1.15) * 0.62 - 0.05);
        t.parte(saia(0), 'wiI', { tinta: 'K' });
        t.parte(saia(1.6), 'cde');
        for (let i = 0; i < 5; i++) { const x = q[0] - 6 - s * 1.6 + i * 3 + s * 0.2 * i; const y = barra - 1.6 - s * 0.7 * (1 - i / 5); t.parte(poligono([[x - 1.1, y + 0.6], [x + 1.1, y + 0.6], [x, y - 2.6]]), 'iii'); }
        // Corpete, painel de gelo e fecho
        t.parte(poligono([[peito[0] - 5, peito[1] + 1], [peito[0] + 4.8, peito[1] + 1], [q[0] + 4, q[1] - 0.8], [q[0] - 4.2, q[1] - 0.8]], (x) => (q[0] - x) * 0.13), 'cde', { tinta: 'K' });
        t.parte(poligono([[peito[0] + 0.8, peito[1] + 2], [peito[0] + 4.2, peito[1] + 2], [q[0] + 2.8, q[1] + 1.6]], (x) => (x < q[0] + 2.4 ? 1 : 0)), 'wiI', { tinta: 'e' });
        t.parte(capsula([q[0] - 4.2, q[1] - 1.2], [q[0] + 4, q[1] - 0.9], 0.8), 'CxX');
      },
      arma: ({ t, p }, pe, topo, dir) => {
        t.parte(capsula(pe, topo, 0.95), 'AaB', { tinta: 'K' });
        const k = eixos(topo, dir); const es = p.estica ?? 0;
        // O floco só tem duas posições, em pé e deitado: a mais perto do cabo. Assim os seis braços caem sempre em pontos limpos
        const m = Math.round(Math.atan2(dir[1], dir[0]) / (TAU / 12)) % 2 ? FLOCO : DEITADO;
        const selo = (d, desenho) => { const [x, y] = k.em(d, 0); t.carimbar(desenho, x - 7.5, y - 7.5, { tinta: 'K' }); };
        if (es > 0.3) selo(-3.6 * es, m.map((l) => l.replace(/[wi]/g, 'I'))); // o rastro da pancada
        selo(0, m);
        t.parte(capsula(k.em(-1.6, -7), k.em(1.6, -7), 0.9), 'CxX', { tinta: 'K' });
      },
      cabeca: cabeca({ luva: { s: 'Ф', S: 'Ч' }, atras: (e) => solto(e, [[2.6, 9.4, 8, 2.6, -1.35, 1], [1, 8, 10, 2.9, -1, 0]]), sobre: (e, [x, y]) => {
        const { t } = e;
        // Coroa: cinco pontas de gelo em leque sobre um aro de ouro
        const ponto = (bx, a, h, l) => {
          const o = [x + bx, y + 4.2 - Math.abs(bx - 7) * 0.05]; const n = [o[0] + Math.sin(a) * h, o[1] - Math.cos(a) * h]; const [lx, ly] = [Math.cos(a) * l, Math.sin(a) * l];
          t.parte(poligono([[o[0] - lx, o[1] - ly], n, [o[0] + lx, o[1] + ly]], (px, py) => ((px - o[0]) * Math.cos(a) + (py - o[1]) * Math.sin(a) < 0.1 ? 1 : (o[1] - py) / h > 0.5 ? 0 : -1)), 'wiI', { tinta: 'K' });
        };
        for (const v of [[2, -0.78, 6.6, 2], [12.2, 0.72, 6.4, 1.9], [4.4, -0.4, 8.8, 2.3], [10, 0.36, 8.6, 2.2], [7.2, -0.02, 11.4, 2.7]]) ponto(...v);
        t.parte(capsula([x + 0.6, y + 4.6], [x + 13.4, y + 4], 1), 'CxX', { tinta: 'K' });
        t.parte(elipse(x + 9.4, y + 4.2, 1.2, 1.3), 'qrR');
      } }),
      gola: ({ t, peito }) => {
        for (const [dx, dy, r] of [[-3.8, 1.5, 1.9], [4.8, 1.7, 1.9], [-1.6, 2.3, 1.9], [2, 2.5, 1.9]]) t.parte(elipse(peito[0] + dx, peito[1] + dy, r, r - 0.3), 'wwЧ', { tinta: dx < -3 ? 'K' : null, cortes: [0, -0.5] });
        t.ponto(peito[0] - 1, peito[1] + 2, 'ц');
        t.parte(elipse(peito[0] + 2.6, peito[1] + 3.4, 1.2, 1.2), 'wIJ', { tinta: 'X' });
      },
      luzes: (e, topo) => {
        calcar(e, { s: 'Ф', S: 'Ч' });
        // Geada que se solta do manto, e um brilho que corre pelo floco
        if (deitada(e)) return;
        const { t, p, quadril: q } = e; const f = faseDe(e); const s = 6 + Math.max(0, p.aba ?? 0) * 3;
        const livre = (x, y, c) => { if (y < CHAO && t.m[Math.floor(y)]?.[Math.floor(x)] === '.') t.ponto(x, y, c); };
        for (let i = 0; i < 4; i++) { const k = ((f / TAU + i * 0.25) % 1 + 1) % 1; livre(q[0] - s - i * 4 - k * 3, q[1] - 9 + i * 2 + k * 11, i % 2 ? 'I' : 'w'); }
        const a = f * 0.5; const [x, y] = [topo[0] + Math.cos(a) * 5, topo[1] + Math.sin(a) * 5];
        for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) t.ponto(x + i, y + j, 'w');
      },
    },
  },
};

// O que a skin não muda, ela herda da roupa de sempre.
for (const s of Object.values(SKINS_DE_SETSU)) s.roupa = { ...ROUPA, acesa: ACESA, ...s.roupa };
