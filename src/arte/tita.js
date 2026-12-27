// Titã de Magma, "o Rio de Pé": membros de lava com placas de rocha presas por cima. Uma função só, com folga (as placas se afastam) e calor (o peito acende).
// Para animar, mude os pontos em POSES: nada aqui depende do quadro anterior.
//
// DOIS CORPOS, com as mesmas poses e a mesma medida: "tita_<pose>" (placas fechadas) e "tita_grande_<pose>" (afastadas, peito aberto e mais luz).
// nomesDaPose('tita', 'punho_aviso') e nomesDaPose('tita', 'grande_punho_aviso') já os acham. Os cinco tamanhos vêm da escala do sprite, de 0,75 a 1,3.
// QUADROS (todos de 200 x 160, olhando para a direita, com o meio dos pés no meio do quadro)
//   anda_0..7            passo pesado (ciclo)
//   punho_aviso_0..1     um punho no alto, tremendo (ciclo)       punho_0..2    o punho no chão, à frente. Toca UMA vez
//   palmada_aviso_0..1   as duas mãos no alto, tremendo (ciclo)   palmada_0..2  as duas no chão. Toca UMA vez
//   bebe_aviso_0..1      ajoelha. Toca UMA vez                    bebe_0..3     ajoelhado, mãos na lava, peito aberto e claro (ciclo): a brecha
//   explode_aviso_0..3   incha. Toca UMA vez, ao longo do aviso   explode_0..2  estoura. Toca UMA vez
//   encolhido_0..2       acabou de encolher: curvado, soltando vapor (ciclo)
//   morte_0..4           a lava escorre e sobram as placas frias. Toca UMA vez
// PONTOS, contados do meio do quadro na escala 1: pés (0, 66). Para os pés não saírem do lugar em nenhuma escala k: sobe = 66 * k - 32.
//   titaEm(quadro) → { punho: [x, y], maos: [x, y], peito: [x, y], boca: [x, y] }, sem espelhar e na escala 1. Sempre o mesmo objeto.
//   "punho" é a mão que bate; "maos" é o meio entre as duas.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';
import { fumaca, brasas } from './verme.js';

const { sin, cos, abs, floor, round, max, min, hypot, atan2, sqrt, PI } = Math;
const ROCHA = 'զէըթ'; const MAGMA = 'աբգդ';
const LARGURA = 200; const ALTURA = 160; const MEIO = 100; const CHAO = 146; const S = 0.9;
/** Contado do meio do quadro, na escala 1. */
export const MEDIDAS_DO_TITA = { largura: LARGURA, altura: ALTURA, pes: [0, CHAO - ALTURA / 2] };
const misto = (a, b, k) => a + (b - a) * k;
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
const preso = (v, a, b) => max(a, min(b, v));

// ---------------------------------------------------------------- Peças

/** Lava viva numa peça comprida: o miolo é claro e a pele esfria para a beira, com ondas que correm para baixo. */
const lava = (a, b, r0, r1, quente = 0, onda = 0) => { const f = capsula(a, b, r0, r1); const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return Object.assign((x, y) => { if (f(x, y) === null) return null; const u = (x - a[0]) * d[0] + (y - a[1]) * d[1]; const v = (y - a[1]) * d[0] - (x - a[0]) * d[1]; const r = misto(r0, r1, preso(u / l, 0, 1)); const q = abs(v / r + sin(u * 0.34 + onda) * 0.22) - quente; return q < 0.22 ? 'ա' : q < 0.55 ? 'բ' : q < 0.9 ? 'գ' : 'դ'; }, { caixa: f.caixa }); };

/**
 * Placa de rocha: borda clara do lado da luz, borda escura do outro, e a lava batendo por baixo da beira de sombra.
 * folga: menor que 1 encolhe a placa e deixa a lava à mostra; maior que 1 fecha a crosta.
 */
function placa(t, pontos, { folga = 1, tom = 0, s = 1, brasa = true, foco = null } = {}) {
  const c = [0, 1].map((i) => pontos.reduce((v, p) => v + p[i], 0) / pontos.length); const q = pontos.map((p) => [c[0] + (p[0] - c[0]) * folga, c[1] + (p[1] - c[1]) * folga]);
  let area = 0; q.forEach((p, i) => { const o = q[(i + 1) % q.length]; area += p[0] * o[1] - o[0] * p[1]; }); const giro = Math.sign(area) || 1;
  const lados = q.map((p, i) => { const o = q[(i + 1) % q.length]; const l = hypot(o[0] - p[0], o[1] - p[1]) || 1; const n = [((o[1] - p[1]) / l) * giro, (-(o[0] - p[0]) / l) * giro]; const f = foco ? [foco[0] - (p[0] + o[0]) / 2, foco[1] - (p[1] + o[1]) / 2] : null; return { p, n, l, luz: n[0] * -0.5 + n[1] * -0.87, quente: f && (f[0] * n[0] + f[1] * n[1]) / (hypot(...f) || 1) > 0.45 }; });
  const tam = max(...q.map((p) => hypot(p[0] - c[0], p[1] - c[1]))); const b = max(1.3, 2.4 * s);
  t.parte(poligono(q, (x, y) => {
    let d = 1e9; let luz = 0; let quente = false; for (const k of lados) { const a = preso(((x - k.p[0]) * -k.n[1] + (y - k.p[1]) * k.n[0]) * giro, 0, k.l); const ex = x - k.p[0] + k.n[1] * a * giro; const ey = y - k.p[1] - k.n[0] * a * giro; const e = ex * ex + ey * ey; if (e < d) { d = e; luz = k.luz; quente = k.quente; } } d = sqrt(d);
    if (quente && d < 2.2) return d < 1.1 ? 'գ' : 'դ'; // esta beira olha para o coração
    let v; if (d < b && luz > 0.25) v = 0; else if (d < b && luz < -0.25) { if (brasa && d < 1.05) return 'դ'; v = 3; } else v = ((x - c[0]) * 0.62 + (y - c[1]) * 0.78) / tam < 0.08 ? 1 : 2;
    return ROCHA[preso(v + tom, 0, 3)];
  }), ROCHA, { tinta: 'ե' });
}

/** Coluna de basalto, de seis lados: é o que faz os ombros dele. */
function coluna(t, [x, y], g, h, w, tom = 0) {
  const d = [sin(g), -cos(g)]; const n = [cos(g), sin(g)]; const em = (u, v) => [x + n[0] * u + d[0] * v, y + n[1] * u + d[1] * v]; const a = w * 0.34;
  t.parte(poligono([em(-w, 0), em(-w, h), em(w, h), em(w, 0), em(0, -2)], (px, py) => { const u = ((px - x) * n[0] + (py - y) * n[1]) / w; const v = (px - x) * d[0] + (py - y) * d[1]; if (v < 1.6) return 'դ'; return ROCHA[preso((u < -0.42 ? 1 : u < 0.36 ? 2 : 3) + tom, 0, 3)]; }), ROCHA, { tinta: 'K' });
  t.parte(poligono([em(-w, h), em(-w * 0.45, h + a), em(w * 0.5, h + a), em(w, h), em(w * 0.5, h - a), em(-w * 0.45, h - a)], tom ? 0 : 1), ROCHA, { tinta: tom ? null : 'ը' });
}

/** Gotas e labaredas que saltam de onde a mão bateu. */
function respinga(t, x, y, k) {
  for (let i = 0; i < 9; i++) { const a = -PI * (0.06 + 0.88 * (i / 8)); const h = (7 + acaso(i) * 11) * k; const w = 4 * k; const b = [x + cos(a) * 24 * k, y + sin(a) * 2]; t.parte(poligono([[b[0] - w, b[1] + 1], [b[0] + cos(a) * h * 0.7, b[1] + sin(a) * h], [b[0] + w, b[1] + 1]], (px, py) => (py > b[1] - h * 0.3 ? 'բ' : 'գ')), MAGMA, { tinta: 'ե' }); }
  for (let i = 0; i < 6; i++) { const a = -PI * (0.06 + 0.4 * acaso(i + 2)); const d = (26 + acaso(i + 5) * 8) * (0.6 + k * 0.4); t.parte(elipse(x + cos(a) * d, y + sin(a) * d, 1.6 + acaso(i) * 1.2, 1.8 + acaso(i) * 1.4), 'աբգ', { tinta: 'ե' }); }
}

// ---------------------------------------------------------------- Corpo

/** Meio do membro: dobra para o lado de fora quando os dois ossos sobram. */
function junta(a, b, l1, l2, lado) {
  const d = hypot(b[0] - a[0], b[1] - a[1]) || 1; const e = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; if (d >= l1 + l2) return [a[0] + e[0] * d * (l1 / (l1 + l2)), a[1] + e[1] * d * (l1 / (l1 + l2))];
  const u = (d * d + l1 * l1 - l2 * l2) / (2 * d); const h = sqrt(max(0, l1 * l1 - u * u)); let n = [-e[1], e[0]]; if (n[0] * lado < 0 || (abs(n[0]) < 0.2 && n[1] > 0)) n = [-n[0], -n[1]];
  return [a[0] + e[0] * u + n[0] * h, a[1] + e[1] * u + n[1] * h];
}

/** Os pontos de uma pose num dos dois corpos. O fechado é a mesma pose, mais baixa e corcunda. */
function esqueleto(p, grande) {
  const k = grande ? 1 : 0.8; const T = ([x, y], dx = 0, dy = 0) => [x * (grande ? 1 : 0.94) + dx, y * k + dy];
  const quadril = T(p.quadril); const peito = T(p.peito, grande ? 0 : 3); const cabeca = T(p.cabeca, grande ? 0 : 4, grande ? 0 : 6); const maos = p.maos.map((m) => T(m)); const pes = p.pes.map(([x, y]) => [x * (grande ? 1 : 0.86), y]);
  const lean = atan2(peito[0] - quadril[0], quadril[1] - peito[1]) * 0.8; const doPeito = (u, v) => [peito[0] + u * cos(lean) - v * sin(lean), peito[1] + u * sin(lean) + v * cos(lean)];
  const ombros = [doPeito(-34, -9), doPeito(37, -9)]; const b = grande ? 28 : 25;
  const cotovelos = p.cotovelos?.map((c) => T(c)) ?? [junta(ombros[0], maos[0], b, b, -1), junta(ombros[1], maos[1], b, b, 1)];
  const quadris = [[quadril[0] - 11, quadril[1] + 4], [quadril[0] + 11, quadril[1] + 4]]; const joelhos = p.joelhos?.map((c) => T(c)) ?? [0, 1].map((i) => junta(quadris[i], [pes[i][0], pes[i][1] - 13], 19 * k, 16 * k, i ? 1 : -1));
  return { quadril, peito, cabeca, maos, pes, lean, ombros, cotovelos, quadris, joelhos };
}

/**
 * Pontos em relação ao meio do chão. quadril, peito, cabeca; maos e pes: (perto, longe). cotovelos e joelhos saem das contas, se não vierem.
 * abre: 0 a 1, o peito fica aberto mesmo no corpo fechado. calor: soma ao brilho do peito. incha: aumenta o tronco. folga: multiplica as placas.
 * onda: por onde a lava corre nos membros. mergulha: as mãos estão dentro da lava. poca: tamanho da poça. olhos: 'acesos' ou 'fracos'.
 */
function tita(p, grande) {
  const { giro = 0.1, punho = [0.1, 0.1], boca = 0, abre = 0, calor: mais = 0, incha = 1, onda = 0, quente = 0, mergulha = false, poca = 1, pinga = [], olhos = 'acesos', depois } = p;
  const s = S; const calor = grande ? 1 + mais : abre ? abre + mais : 0; const folga = (grande ? 0.87 : 1.06) * (p.folga ?? 1); const colunas = (grande ? 1 : 0.75) * (p.colunas ?? 1);
  const o = esqueleto(p, grande); const t = new Tela(LARGURA, ALTURA); const no = ([x, y]) => [MEIO + x * s, CHAO + y * s]; const P = (q) => ({ folga: folga * (q?.f ?? 1), s, tom: q?.tom ?? 0 });
  /** Placas presas num membro: k ao comprido (0 a 1), v de lado (-1 a 1, sempre da esquerda para a direita da tela). */
  const presas = (a, b, r0, r1, lista, tom) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; let n = [-d[1], d[0]]; if (n[0] < 0) n = [-n[0], -n[1]]; for (const pts of lista) placa(t, pts.map(([k, v]) => { const r = misto(r0, r1, k); return [a[0] + d[0] * l * k + n[0] * v * r, a[1] + d[1] * l * k + n[1] * v * r]; }), P({ tom })); };
  const L = (a, b, r0, r1, q) => t.parte(lava(a, b, r0 * s, r1 * s, (q ?? 0) + quente, onda), MAGMA, { tinta: 'K' });
  // A poça em que ele anda: o rio que se levantou
  if (poca) { const [px, py, rx, ry] = [2, 1, (grande ? 66 : 54) * poca, (grande ? 8.4 : 7) * poca]; const beira = (x, y) => { const g = atan2((y - CHAO - py) / ry, (x - MEIO - px) / rx); return hypot((x - MEIO - px) / rx, (y - CHAO - py) / ry) / (1 + sin(g * 5 + 1) * 0.06 + sin(g * 3) * 0.05); }; t.parte(Object.assign((x, y) => { const d = beira(x, y); return d > 1 ? null : d > 0.88 ? 'ե' : d > 0.7 ? 'դ' : sin(x * 0.16 + sin(y * 0.9) * 2 + onda) > 0.35 && floor(y) % 3 === 0 ? 'բ' : 'գ'; }, { caixa: [MEIO + px - rx * 1.12, CHAO + py - ry * 1.12, MEIO + px + rx * 1.12, CHAO + py + ry * 1.12] }), MAGMA); }

  const perna = (i) => {
    const longe = i === 1; const tom = longe ? 1 : 0; const q = no(o.quadris[i]); const j = no(o.joelhos[i]); const p = no(o.pes[i]);
    L(q, j, 12.5, 10.5); L(j, [p[0], p[1] - 14 * s], 10.5, 12.5);
    presas(q, j, 12.5 * s, 10.5 * s, [[[0.05, -1.15], [0.85, -1.25], [1.05, -0.2], [0.7, 0.35], [0.1, 0.1]], [[0.2, 0.45], [0.8, 0.6], [0.9, 1.15], [0.15, 1.2]]], tom);
    const x = (u, v) => [p[0] + u * s, p[1] + v * s];
    placa(t, [x(-16, -11), x(-7, -17), x(1, -15), x(0, -8), x(-9, -5), x(-17, -4)], P({ tom })); placa(t, [x(3, -15), x(11, -14), x(15, -6), x(6, -7)], P({ tom: 1 }));
    placa(t, [x(-18, -4), x(-10, -7), x(-3, -6), x(-3, 1), x(-18, 1)], P({ tom, f: 1.05 })); placa(t, [x(-1, -7), x(10, -7), x(18, -3), x(19, 1), x(-1, 1)], P({ tom: 1, f: 1.05 }));
    const y = [j[0] + (longe ? 1 : -1) * s, j[1]]; placa(t, [[-10, -5], [-3, -10], [7, -9], [11, 0], [4, 8], [-7, 7]].map(([u, v]) => [y[0] + u * s, y[1] + v * s]), P({ tom })); // joelho
  };
  const braco = (i) => {
    const longe = i === 1; const tom = longe ? 1 : 0; const om = no(o.ombros[i]); const c = no(o.cotovelos[i]); const m = no(o.maos[i]);
    L(om, c, 11.5, 9.5); L(c, m, 9.5, 12);
    presas(om, c, 11.5 * s, 9.5 * s, [[[0.05, -1.2], [0.7, -1.2], [0.9, -0.1], [0.15, 0]], [[0.15, 0.25], [0.85, 0.15], [0.75, 1.15], [0.2, 1.2]]], tom);
    presas(c, m, 10 * s, 12.5 * s, [[[0.02, -1.15], [0.36, -1.3], [0.42, -0.1], [0.08, 0]], [[0.46, -1.3], [0.86, -1.15], [0.82, 0.2], [0.5, 0.1]], [[0.1, 0.25], [0.56, 0.35], [0.7, 1.15], [0.12, 1.2]]], tom);
    const w = (u, v) => [om[0] + u * s, om[1] + v * s]; if (!longe) placa(t, [w(-13, 1), w(-11, -9), w(-3, -14), w(8, -11), w(11, -1), w(6, 9), w(-6, 11)], P({ tom, f: calor ? 0.95 : 1 })); // ombro
    // Punho: um bloco com o dorso inteiro e três dedos dobrados
    const g = punho[i]; const em = (u, v) => [m[0] + (u * cos(g) - v * sin(g)) * s, m[1] + (u * sin(g) + v * cos(g)) * s];
    t.parte(poligono([em(-13, -10), em(-5, -15), em(10, -14), em(17, -7), em(17, 8), em(9, 14), em(-8, 14), em(-14, 6)], (x, y) => { const d = hypot(x - m[0], y - m[1]) / (15 * s); return d < 0.35 ? 'ա' : d < 0.75 ? 'բ' : 'գ'; }), MAGMA, { tinta: 'K' });
    placa(t, [em(-14, -10), em(-5, -16), em(4, -15), em(3, -1), em(-5, 3), em(-15, 1)], P({ tom })); placa(t, [em(-14, 4), em(-5, 6), em(2, 2), em(3, 13), em(-7, 15)], P({ tom: 1 }));
    placa(t, [em(6, -15), em(14, -13), em(18, -6), em(7, -6)], P({ tom })); placa(t, [em(6, -4), em(18, -4), em(19, 4), em(6, 4)], P({ tom: tom ? 1 : 0 })); placa(t, [em(6, 6), em(18, 6), em(14, 13), em(6, 14)], P({ tom: 1 }));
  };

  braco(1); perna(1); perna(0);
  // Tronco: um barril de lava que alarga até os ombros; o calor sai do coração
  const { lean } = o; const doPeito = (u, v) => no([o.peito[0] + (u * cos(lean) - v * sin(lean)) * incha, o.peito[1] + (u * sin(lean) + v * cos(lean)) * incha]); const doQuadril = (u, v) => no([o.quadril[0] + u * sqrt(incha), o.quadril[1] + v]);
  const cor = doPeito(3, 4);
  // Colunas das costas e dos ombros
  const cols = (l) => { for (const [u, v, g, h, w, tom] of l) coluna(t, doPeito(u, v), g + lean, h * s * colunas, w * s, tom); };
  cols([[-10, -12, -0.14, 17, 5, 1], [22, -12, 0.16, 16, 5, 1], [30, -11, 0.26, 21, 5.4, 1]]);
  t.parte(poligono([doPeito(-34, -14), doPeito(-14, -19), doPeito(20, -19), doPeito(38, -14), doPeito(37, 2), doPeito(24, 16), doQuadril(17, -6), doQuadril(19, 6), doQuadril(8, 13), doQuadril(-8, 13), doQuadril(-20, 6), doQuadril(-17, -6), doPeito(-24, 16), doPeito(-36, 2)], (x, y) => { const d = hypot(x - cor[0], (y - cor[1]) * 0.8) / s - calor * 7 + sin(atan2(y - cor[1], x - cor[0]) * 6) * 1.6; return d < 5 ? 'ա' : d < 15 ? 'բ' : d < 27 ? 'գ' : 'դ'; }), MAGMA, { tinta: 'K' });
  cols([[-38, -7, -0.46, 14, 5.4, 0], [-31, -10, -0.32, 23, 6, 0], [-20, -12, -0.2, 18, 6, 0]]);
  for (const [pts, q] of [
    [[[-37, -13], [-24, -19], [-11, -17], [-7, -6], [-12, 8], [-25, 10], [-38, 1]], { foco: 1 }], [[[17, -17], [31, -18], [39, -10], [37, 3], [26, 10], [15, 6], [11, -6]], { tom: 0, foco: 1 }],
    [[[-10, -20], [6, -21], [15, -19], [8, -12], [1, -9], [-5, -13]], { tom: 1 }], // gola
  ]) placa(t, pts.map(([u, v]) => doPeito(u, v)), { ...P(q), foco: q.foco && calor ? cor : null });
  for (const [pts, q] of [[[[-19, -16], [-6, -14], [-5, -5], [-17, -5]], { tom: 0 }], [[[8, -14], [20, -16], [18, -5], [7, -5]], { tom: 1 }], [[[-21, -2], [-6, -3], [-5, 9], [-14, 14], [-21, 8]], { tom: 0 }], [[[7, -3], [21, -2], [21, 8], [14, 14], [6, 9]], { tom: 1 }], [[[-7, 5], [7, 5], [9, 13], [1, 20], [-7, 14]], { tom: 0 }], ...(calor ? [] : [[[[-8, -28], [8, -26], [7, -13], [1, -6], [-7, -12]], { tom: 0 }], [[[-6, -8], [6, -7], [6, 5], [-5, 5]], { tom: 1 }]])]) placa(t, pts.map(([u, v]) => doQuadril(u, v)), { ...P(q), foco: calor && pts[0][1] < 0 ? cor : null });
  if (calor) for (const [u, v, r] of [[-9, 10, 3], [9, 13, 2.6], [-2, 16, 2.2]]) { const q = doPeito(u, v); placa(t, [[q[0] - r, q[1]], [q[0] - r * 0.3, q[1] - r], [q[0] + r, q[1] - r * 0.4], [q[0] + r * 0.6, q[1] + r], [q[0] - r * 0.5, q[1] + r * 0.9]], { s: 0.5 }); } // lascas da crosta boiando no peito

  // Cabeça: elmo de pedra afundado na gola, dois olhos e uma mandíbula
  const c = no(o.cabeca); const h = (u, v) => [c[0] + (u * cos(giro) - v * sin(giro)) * s, c[1] + (u * sin(giro) + v * cos(giro)) * s]; const q = boca * 5;
  t.parte(poligono([h(-10, -4), h(12, -4), h(11, 7 + q), h(3, 13 + q), h(-8, 9 + q)], (x, y) => (y > c[1] + 6 * s ? (abs(x - c[0] - 3 * s) < 4 * s ? 'բ' : 'գ') : 'K')), MAGMA, { tinta: 'K' });
  placa(t, [h(-10, 5 + q), h(-4, 7 + q), h(8, 7 + q), h(12, 4 + q), h(10, 11 + q), h(4, 15 + q), h(-6, 12 + q)], { s: s * 0.7, brasa: false }); // mandíbula
  placa(t, [h(-8, 2), h(3, 3), h(13, 2.6), h(12, 6), h(3, 7), h(-7, 7)], { s: s * 0.5, brasa: false, tom: 1 }); // maçãs do rosto
  if (olhos === 'fracos') for (const u of [0, 8.4]) t.parte(capsula(h(u - 2.4, 0.4), h(u + 2.4, 1.2), 0.9), 'բգգ'); // semicerrados: a hora de bater
  else for (const [u, w] of [[-0.4, 3.2], [8.4, 2.7]]) t.parte(poligono([h(u - w, -2.6 + (u > 3 ? 1.6 : 0)), h(u + w, -2.6 + (u > 3 ? 0 : 1.8)), h(u + w * 0.6, 2), h(u - w * 0.6, 2)], 1), 'Gաա');
  placa(t, [h(-13, 4), h(-13, -7), h(-6, -14), h(5, -14), h(13, -8), h(14, -4), h(4, -0.6), h(-5, -4), h(-8, 4)], { s: s * 0.7, brasa: false });
  t.parte(capsula(h(-2, -13), h(2, -4), 0.8 * max(0.8, s)), calor > 0.5 ? 'բգգ' : 'դդդ'); // risca de lava na testa

  braco(0);
  for (const [x, y, l, r] of pinga) { const a = no([x, y]); const b = [a[0], a[1] + l * s]; t.parte(capsula(a, b, r * 0.62 * s, r * 0.5 * s), 'բգդ'); t.parte(elipse(b[0], b[1], r * s, r * 1.35 * s), 'աբգ'); }
  if (mergulha) for (const m of o.maos) { const [x, y] = no([m[0], m[1] + 9]); t.parte(elipse(x, y, 19, 5), 'գգդ'); t.parte((px, py) => { const d = hypot((px - x) / 19, (py - y) / 5); return d < 0.98 && d > 0.62 && sin(atan2(py - y, px - x) * 4 + onda * 2) > -0.2 ? 'բ' : null; }, 'բբբ'); t.parte(elipse(x, y - 3, 11, 3), 'աբբ'); } // o braço entra na lava
  acabar(t.m); acabar(t.m); // contorno de dois pontos: na escala 0,75 a tela pula uma linha em cada quatro
  depois?.(t, no);
  return sombrearChao(t.m, [MEIO + 2, CHAO + 2, (grande ? 78 : 64) * s * max(1, poca), 10]);
}

// ---------------------------------------------------------------- Poses (medidas do corpo grande)

const PES = [[-28, 0], [27, -2]];
/** Passo de montanha: o peso vai para um lado, e o outro pé sai do chão. */
function passo(f) {
  const s = sin(f); const pe = (x, y, g) => [x + sin(g) * 9, y - max(0, cos(g)) * 9]; const pisa = abs(s) * 2.4; const lado = cos(f) * 4;
  return { quadril: [-3 + lado * 0.8, -43 + pisa], peito: [3 + lado, -72 + pisa], cabeca: [16 + lado * 0.8, -87 + pisa * 1.3], giro: 0.08 + lado * 0.012, pes: [pe(-27, 0, f), pe(26, -2, f + PI)], maos: [[-52 + lado - s * 5, -27 + pisa - max(0, -s) * 5], [57 + lado + s * 5, -29 + pisa - max(0, s) * 5]], punho: [0.1 - s * 0.12, -0.1 + s * 0.12], onda: f };
}
const cairDaMao = (k) => (t, no) => { for (const [x, y] of k) respinga(t, ...no([x, y]), 1); };
const ERGUE = (d) => ({ quadril: [-6, -42], peito: [-5 + d * 0.5, -73], cabeca: [6 + d * 0.5, -91], giro: -0.12, boca: 0.8, pes: PES });
const AJOELHA = { quadril: [-6, -28], peito: [-2, -58], cabeca: [10, -74], giro: -0.16, joelhos: [[-26, -13], [21, -14]], pes: [[-36, 0], [30, -2]] };
const bebe = (q) => { const f = (q / 4) * TAU; return { ...AJOELHA, peito: [-2, -58 - sin(f) * 1.5], cabeca: [9, -74 - sin(f) * 2], giro: -0.2, boca: 0.6 + sin(f) * 0.3, maos: [[-50, -9], [56, -10]], abre: 1, calor: 0.35 + sin(f) * 0.25, folga: 0.94, quente: 0.16, onda: -f, mergulha: true, poca: 1.18, olhos: 'fracos', depois: (t) => brasas(t, [[46, 96], [150, 92], [70, 60], [128, 52], [100, 40], [164, 108]].map(([x, y], i) => [x + sin(f + i) * 2, y - ((q * 4 + i * 5) % 16), (i + q) % 2])) }; };
const incha = (k) => ({ quadril: [-4, -41 - k * 3], peito: [2, -69 - k * 4], cabeca: [14 - k * 4, -85 - k * 9], giro: 0.12 - k * 0.32, boca: k, pes: [[-28 - k * 4, 0], [27 + k * 4, -2]], maos: [[-40 - k * 26, -36 - k * 26], [48 + k * 24, -38 - k * 26]], abre: 0.4 + k * 0.6, calor: k * 0.7, incha: 1 + k * 0.17, folga: 1 - k * 0.14, quente: k * 0.2, onda: k * 5, colunas: 1 + k * 0.2, depois: (t) => brasas(t, [[40, 90], [158, 84], [60, 40], [136, 34], [98, 18], [172, 60], [28, 60]].slice(0, 2 + round(k * 5)).map(([x, y], i) => [x, y - k * 8, i % 2])) });
const encolhido = (q) => { const f = (q / 3) * TAU; return { quadril: [-6, -32], peito: [6, -50 + sin(f)], cabeca: [24, -52 + sin(f) * 1.6], giro: 0.34, pes: PES, maos: [[-40, -14], [50, -15]], folga: 1.03, calor: -0.75, colunas: 0.8, poca: 0.9, olhos: 'fracos', depois: (t, no) => { for (const [i, [x, y]] of [[-20, -66], [14, -78], [40, -62]].entries()) { const [a, b] = no([x, y]); fumaca(t, [0, 1, 2, 3, 4].map((k) => { const g = (k + q / 3) / 5; return [a + sin(i * 2 + g * 5) * 3, b + 2 - g * 27, 1.2 + sin(PI * (0.2 + g * 0.76)) * 3.4]; }).reverse()); } } }; };

const POSES = {
  punho_aviso_0: { ...ERGUE(0), maos: [[-40, -124], [58, -44]], punho: [-0.2, 0.2], pinga: [[-46, -84, 8, 2]] },
  punho_aviso_1: { ...ERGUE(-4), maos: [[-43, -127], [60, -47]], punho: [-0.28, 0.2], pinga: [[-49, -86, 11, 2.2]], onda: 2 },
  punho_0: { quadril: [4, -38], peito: [20, -60], cabeca: [38, -68], giro: 0.3, boca: 1, pes: [[-32, 0], [30, -2]], maos: [[68, -13], [36, -40]], cotovelos: [[26, -44], [66, -50]], punho: [0.5, 0], quente: 0.12, depois: cairDaMao([[70, 2]]) },
  punho_1: { quadril: [3, -39], peito: [18, -62], cabeca: [36, -71], giro: 0.26, boca: 0.7, pes: [[-32, 0], [30, -2]], maos: [[67, -13], [38, -38]], cotovelos: [[25, -45], [66, -50]], punho: [0.5, 0], onda: 2, depois: (t, no) => respinga(t, ...no([70, 2]), 0.6) },
  punho_2: { quadril: [0, -41], peito: [11, -68], cabeca: [27, -80], giro: 0.16, boca: 0.2, pes: [[-30, 0], [28, -2]], maos: [[42, -34], [56, -34]], cotovelos: [[4, -46], [68, -56]], onda: 4 },
  palmada_aviso_0: { ...ERGUE(0), quadril: [-4, -43], peito: [1, -74], cabeca: [14, -90], maos: [[-40, -124], [66, -122]], cotovelos: [[-56, -97], [68, -95]], punho: [0.3, 0.1], pinga: [[-56, -86, 9, 2], [66, -83, 10, 2], [58, -81, 4, 1.4]] },
  palmada_aviso_1: { ...ERGUE(0), quadril: [-5, -44], peito: [-1, -76], cabeca: [11, -93], giro: -0.2, boca: 1, maos: [[-37, -128], [60, -126]], cotovelos: [[-56, -100], [66, -98]], punho: [0.4, 0], pinga: [[-55, -88, 13, 2.2], [64, -85, 6, 2]], onda: 2 },
  palmada_0: { quadril: [-14, -36], peito: [10, -54], cabeca: [27, -58], giro: 0.3, boca: 1, pes: [[-38, 0], [8, -2]], maos: [[38, -12], [72, -15]], cotovelos: [[2, -34], [62, -40]], punho: [0.4, 0.2], quente: 0.14, depois: cairDaMao([[36, 3], [66, 1]]) },
  palmada_1: { quadril: [-13, -37], peito: [9, -56], cabeca: [26, -61], giro: 0.26, boca: 0.7, pes: [[-38, 0], [8, -2]], maos: [[37, -12], [71, -15]], cotovelos: [[1, -35], [62, -41]], punho: [0.4, 0.2], onda: 2, depois: (t, no) => { respinga(t, ...no([38, 3]), 0.6); respinga(t, ...no([70, 1]), 0.6); } },
  palmada_2: { quadril: [-7, -40], peito: [6, -65], cabeca: [22, -75], giro: 0.16, boca: 0.2, pes: [[-33, 0], [18, -2]], maos: [[-8, -30], [64, -30]], onda: 4 },
  bebe_aviso_0: { quadril: [-4, -36], peito: [6, -63], cabeca: [22, -75], giro: 0.24, pes: [[-32, 0], [29, -2]], maos: [[-52, -22], [58, -24]], abre: 0.5 },
  bebe_aviso_1: { ...AJOELHA, peito: [3, -55], cabeca: [19, -66], giro: 0.2, maos: [[-50, -10], [56, -11]], abre: 0.8, onda: 2, mergulha: true, poca: 1.1 },
  bebe_0: bebe(0), bebe_1: bebe(1), bebe_2: bebe(2), bebe_3: bebe(3),
  explode_aviso_0: incha(0.15), explode_aviso_1: incha(0.42), explode_aviso_2: incha(0.72), explode_aviso_3: incha(1),
  explode_0: { ...incha(1.1), maos: [[-78, -84], [84, -82]], folga: 0.7, calor: 1.8, quente: 0.45, depois: (t, no) => estouro(t, no, 0.6) },
  explode_1: { ...incha(0.8), maos: [[-80, -70], [86, -68]], folga: 0.76, calor: 1, quente: 0.25, depois: (t, no) => estouro(t, no, 1) },
  explode_2: { quadril: [-4, -38], peito: [4, -63], cabeca: [20, -73], giro: 0.24, pes: PES, maos: [[-54, -26], [60, -28]], calor: -0.4, onda: 3, depois: (t, no) => { const [x, y] = no([2, -92]); fumaca(t, [[x + 5, y - 30, 2.6], [x + 1, y - 24, 4], [x + 4, y - 16, 5.4], [x - 2, y - 8, 6.4], [x + 4, y, 6], [x - 25, y - 2, 3], [x - 22, y + 5, 4.4], [x + 26, y - 6, 3], [x + 23, y + 1, 4.4]]); } },
  encolhido_0: encolhido(0), encolhido_1: encolhido(1), encolhido_2: encolhido(2),
  morte_0: { ...ERGUE(-4), cabeca: [2, -94], giro: -0.4, boca: 1, maos: [[-70, -64], [74, -92]], abre: 1, calor: 0.9, folga: 0.84, quente: 0.25, pinga: [[-40, -60, 14, 2.4], [42, -58, 18, 2.6], [8, -40, 14, 2.8]] },
  morte_1: { ...AJOELHA, peito: [6, -52], cabeca: [24, -58], giro: 0.4, boca: 0.6, maos: [[-44, -18], [58, -14]], abre: 1, calor: 0.2, folga: 0.84, poca: 1.2, olhos: 'fracos', pinga: [[-30, -44, 16, 2.6], [52, -40, 18, 2.8], [2, -36, 14, 3]] },
};
/** Placas e gotas que voam para todo lado. */
function estouro(t, no, k) {
  const n = 13; const s = new Tela(LARGURA, ALTURA); const [x, y] = no([0, -58]);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + acaso(i) * 0.4; const d = 50 + k * 22 + acaso(i + 3) * 12; const c = [preso(x + cos(a) * d * 1.05, 9, LARGURA - 9), preso(y + sin(a) * d * 0.86, 9, CHAO - 4)]; if (i % 3) s.parte(elipse(c[0], c[1], 2.6 - k, 3 - k), 'աբգ'); else placa(s, [0, 1, 2, 3, 4].map((g) => [c[0] + cos(g * 1.26 + i) * 5.4, c[1] + sin(g * 1.26 + i) * 4.6]), { s: 0.6 }); }
  acabar(s.m); s.m.forEach((l, j) => l.forEach((c, i) => { if (c !== '.' && t.m[j][i] === '.') t.m[j][i] = c; }));
}
for (let i = 0; i < 8; i++) POSES[`anda_${i}`] = passo((i / 8) * TAU);

/** Fim da queda: a poça se espalha, depois vira crosta, e sobram o elmo, as colunas e as placas frias. */
function monte(q, grande) {
  const t = new Tela(LARGURA, ALTURA); const k = grande ? 1 : 0.84; const R = [62, 76, 80][q] * k; const X = (u, v) => [MEIO + u * k, CHAO + v * k];
  t.parte((x, y) => { const g = atan2((y - CHAO) / 0.13, x - MEIO); const d = hypot(x - MEIO, (y - CHAO) / 0.13) / (R * (1 + sin(g * 5 + 1) * 0.06 + sin(g * 3) * 0.06)); if (d > 1) return null; const veio = sin(x * 0.2 + sin(y * 0.8) * 2.2) > 0.3; return d > 0.9 ? 'ե' : q === 2 ? (veio && floor(y) % 3 === 0 ? 'դ' : 'ե') : d > 0.74 ? 'դ' : veio && floor(y) % 3 === 0 ? 'բ' : 'գ'; }, MAGMA, { tinta: 'K' });
  const alto = [1.35, 1, 0.7][q]; const L = [[-44, -6, 12, 1], [44, -7, 13, 2], [-26, -20, 15, 3], [24, -21, 15, 4], [-2, -32, 16, 5], [-56, 0, 8, 6], [58, 1, 8, 7], [-14, -6, 15, 8], [15, -5, 14, 9], [34, 2, 10, 10], [-34, 3, 10, 11]];
  if (q < 2) for (const [x, y, r] of [[-18, -14, 22], [18, -14, 22], [0, -22, 20]]) t.parte(elipse(...X(x, y * alto), r * k, r * 0.8 * k * alto), q ? 'գդե' : 'բգդ', { tinta: 'K' });
  for (const [u, v, g, h] of [[-32, -24, -0.6, 20], [36, -20, 0.8, 18]]) coluna(t, X(u, v * alto), g - q * 0.3 * Math.sign(-g), h * k, 5.6 * k, 0);
  for (const [x, y, r, i] of L) { const c = X(x * (1 + q * 0.05), y * alto); placa(t, [0, 1, 2, 3, 4, 5].map((n) => { const a = (n / 6) * TAU + acaso(i) * 2; const e = r * k * (0.86 + acaso(i * 7 + n) * 0.34); return [c[0] + cos(a) * e, c[1] + sin(a) * e * 0.8]; }), { s: 0.9, tom: i % 3 ? 0 : 1, brasa: q < 2 }); }
  { const c = X(6, -30 * alto - 6 + q * 3); const h = (u, v) => [c[0] + (u * cos(0.5) - v * sin(0.5)) * k, c[1] + (u * sin(0.5) + v * cos(0.5)) * k]; // o elmo, de olhos apagados
    t.parte(poligono([h(-10, -4), h(12, -4), h(10, 8), h(-7, 9)], 0), 'KKK', { tinta: 'K' }); placa(t, [h(-13, 4), h(-13, -7), h(-6, -14), h(5, -14), h(13, -8), h(14, -4), h(4, -0.6), h(-5, -4), h(-8, 4)], { s: 0.7, brasa: false }); placa(t, [h(-9, 5), h(3, 5), h(12, 4), h(9, 11), h(-6, 11)], { s: 0.6, brasa: false, tom: 1 });
    if (!q) for (const u of [0, 8]) t.parte(capsula(h(u - 1.6, 1), h(u + 1.6, 1.6), 0.9), 'գգդ'); }
  acabar(t.m); acabar(t.m);
  if (q) fumaca(t, [[MEIO - 20 * k, 0, 3.4], [MEIO + 26 * k, 8, 2.8]].flatMap(([x, d, r]) => [4, 3, 2, 1, 0].map((n) => [x + sin(n * 1.3 + q) * 2.6, CHAO - (44 + d) * k * alto - n * 5 - q * 3, (r + 0.6) * (1 - n * 0.17) - (q - 1) * 0.6])));
  return sombrearChao(t.m, [MEIO, CHAO + 2, R + 6, 11]);
}

const PONTOS = new Map();
/** Onde estão a mão que bate, o meio das duas, o peito e a boca em cada quadro, na escala 1 e sem espelhar. O mesmo objeto a cada chamada; null se o quadro não tem corpo. */
export function titaEm(quadro) {
  if (PONTOS.has(quadro)) return PONTOS.get(quadro);
  const grande = Boolean(quadro?.startsWith('tita_grande_')); const p = POSES[quadro?.slice(grande ? 12 : 5)]; let o = null;
  if (p) { const e = esqueleto(p, grande); const em = ([x, y]) => [round(x * S), round(CHAO + y * S - ALTURA / 2)]; o = { punho: em(e.maos[0]), maos: em([(e.maos[0][0] + e.maos[1][0]) / 2, (e.maos[0][1] + e.maos[1][1]) / 2]), peito: em([e.peito[0] + 3, e.peito[1] + 4]), boca: em([e.cabeca[0] + 4, e.cabeca[1] + 8]) }; }
  PONTOS.set(quadro, o); return o;
}

export function quadrosDoTita() {
  const d = {};
  for (const grande of [false, true]) {
    const id = grande ? 'tita_grande_' : 'tita_';
    for (const [nome, p] of Object.entries(POSES)) d[id + nome] = tita(p, grande);
    for (let q = 0; q < 3; q++) d[`${id}morte_${q + 2}`] = monte(q, grande);
  }
  return d;
}
