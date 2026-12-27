// O que todo herói tem em comum: a tela, o esqueleto, a ordem das camadas e a lista de poses.
// Quem veste o esqueleto é a "roupa". Uma skin nova é outra roupa com as mesmas poses.
import { Tela, elipse, ponta, trocarCores, TAU } from './boneco.js';

export const LARGURA = 76; export const ALTURA = 76; export const CHAO = 51; export const MEIO = 37;

export const girado = (m, n) => {
  let g = m;
  for (let i = 0; i < n; i++) g = [...g[0]].map((_, x) => g.map((l) => l[x]).reverse().join(''));
  return g;
};

/** Pontos de um tecido preso em "o" que ondula para trás. alto: 0 é reto para trás, + sobe. */
export function corrente(o, { alto, onda, fase }, n, passo) {
  const pontos = [o];
  for (let i = 1; i <= n; i++) {
    const a = alto + Math.sin(fase - i * 0.75) * onda * (0.3 + i / n);
    const q = pontos[i - 1];
    pontos.push([q[0] - Math.cos(a) * passo, q[1] - Math.sin(a) * passo]);
  }
  return pontos;
}

/**
 * Pose. coxas, joelhos, bracos, cotovelos: [perto, longe], em radianos. bastao: 0 aponta para cima, + gira para a frente.
 * mao: 0 segura a arma com o braço de perto; 1, com o de longe.
 *
 * Roupa. medidas: { coxa, canela, tronco, braco, bastao, cabeca (altura do rosto) }; faisca: letra do brilho da arma;
 * acesa: troca de cores da forma desperta. As partes desenham em e.t, de trás para a frente:
 *   solto(e), braco(e, ombro, cotovelo, mao, longe), arma(e, pe, topo, dir), perna(e, quadril, joelho, pe, giro, longe),
 *   tronco(e), cabeca(e), gola(e). Uma skin pode ter também luzes(e, topo, dir), por cima de tudo.
 */
export function posar(p, roupa) {
  const t = new Tela(LARGURA, ALTURA);
  const M = roupa.medidas;
  const alcance = (i) => Math.cos(p.coxas[i]) * M.coxa + Math.cos(p.coxas[i] - p.joelhos[i]) * M.canela;
  const quadril = [MEIO + (p.x ?? 0), CHAO - 1.4 - (p.altura ?? Math.max(alcance(0), alcance(1))) - (p.sobe ?? 0)];
  const peito = [quadril[0] + Math.sin(p.inclina) * M.tronco, quadril[1] - Math.cos(p.inclina) * M.tronco];
  const cab = [Math.round(peito[0] - 6.4 + Math.sin(p.inclina) * 2 + (p.cabeca ?? 0)), Math.round(peito[1] - M.cabeca + 0.2 + (p.queixo ?? 0))];
  const e = { t, p, quadril, peito, cab };

  const braco = (i, longe) => {
    const o = [peito[0] + (longe ? 1.8 : -1.7), peito[1] + 1.4];
    const j = ponta(o, p.bracos[i], M.braco);
    const m = ponta(j, p.bracos[i] + p.cotovelos[i], M.braco);
    return { m, pintar: () => { roupa.braco(e, o, j, m, longe); t.parte(elipse(m[0], m[1], 1.3, 1.3), 'ssS'); } };
  };
  const perna = (i, longe) => {
    const o = [quadril[0] + (longe ? 1.2 : -0.9), quadril[1]];
    const j = ponta(o, p.coxas[i], M.coxa);
    const giro = p.coxas[i] - p.joelhos[i];
    roupa.perna(e, o, j, ponta(j, giro, M.canela), giro, longe);
  };
  const longe = braco(1, true);
  const perto = braco(0, false);
  const mao = p.mao === 0 ? perto : longe;
  const dir = [Math.sin(p.bastao), -Math.cos(p.bastao)];
  const pega = p.pega ?? 0.55;
  const topo = [mao.m[0] + dir[0] * M.bastao * pega, mao.m[1] + dir[1] * M.bastao * pega];
  const arma = () => roupa.arma(e, [mao.m[0] - dir[0] * M.bastao * (1 - pega), mao.m[1] - dir[1] * M.bastao * (1 - pega)], topo, dir);
  const frente = () => { if (p.mao === 0) arma(); perto.pintar(); };

  roupa.solto(e);
  longe.pintar();
  if (p.mao !== 0) {
    arma();
    t.parte(elipse(longe.m[0], longe.m[1], 1.2, 1.2), 'sSS');
  }
  perna(1, true);
  perna(0, false);
  roupa.tronco(e);
  // Braço erguido passa por trás da cabeça, para não tapar o rosto
  const erguido = p.bracos[0] > 2;
  if (erguido) frente();
  roupa.cabeca(e);
  roupa.gola(e);
  if (!erguido) frente();
  t.contornar();
  roupa.luzes?.(e, topo, dir); // faíscas soltas, sem contorno
  const brilho = [topo[0] + dir[0] * 3, topo[1] + dir[1] * 3];
  if (p.brilho) for (const [dx, dy] of p.brilho === 2 ? [[-6, 0], [6, 0], [0, -6], [0, 6]] : [[-5, -4], [5, -4], [0, -7]]) t.ponto(brilho[0] + dx, brilho[1] + dy, roupa.faisca);
  return { m: t.m, brilho };
}

/** No chão: a pose em pé, deitada de costas. "luzes" são as faíscas de quem está para levantar. */
export function deitar(pose, roupa, luzes = []) {
  const { m } = posar(pose, roupa);
  const n = Array.from({ length: ALTURA }, () => Array(LARGURA).fill('.'));
  // Gira 90 graus em volta do quadril e encosta no chão
  for (let y = 0; y < ALTURA; y++) for (let x = 0; x < LARGURA; x++) if (m[y][x] !== '.') { const nx = MEIO + (y - 34); const ny = CHAO - 4 - (x - MEIO); if (n[ny]?.[nx] !== undefined) n[ny][nx] = m[y][x]; }
  for (const [x, y] of luzes) { n[y][x] = 'w'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) n[y + j][x + i] = roupa.faisca; }
  return { m: n };
}

export const ciclo = (n, fn) => Array.from({ length: n }, (_, k) => fn((k / n) * TAU, k));

/** Todos os quadros de um herói, na forma comum e na desperta ("_d"): nome → matriz. poses: { corre: [pose, ...] }. */
export function quadrosDoHeroi(id, { poses, caido, luzes }, roupa) {
  const q = {};
  for (const [nome, lista] of Object.entries(poses)) lista.forEach((p, i) => { q[`${id}_${nome}_${i}`] = posar(p, roupa); });
  q[`${id}_queda_3`] = deitar(caido, roupa);
  q[`${id}_queda_4`] = deitar(caido, roupa, luzes);
  const d = {};
  for (const [nome, { m, brilho }] of Object.entries(q)) {
    d[nome] = m;
    const a = trocarCores(m, roupa.acesa);
    if (brilho) for (const [dx, dy] of [[-6, -2], [6, -3], [1, -7]]) { const x = Math.floor(brilho[0] + dx); const y = Math.floor(brilho[1] + dy); if (a[y]?.[x] === '.') a[y][x] = roupa.faisca; }
    d[`${nome}_d`] = a;
  }
  return d;
}
