// Golem de Cerco, chefe da Masmorra.
import { Tela, capsula, elipse, poligono, sombrear, TAU } from './boneco.js';

const { sin, cos, abs, floor, max, min, hypot } = Math;
const PEDRA = 'αβγ'; const FUNDO = 'βγδ'; const FERRO = 'φχψ';
const LARGURA = 188; const ALTURA = 154; const CHAO = 146; const MEIO = 86;

/** Bloco de pedra chanfrado: claro em cima e à esquerda, escuro embaixo e à direita, com lascas. */
const bloco = (cx, cy, hw, hh, giro = 0, semente = 0) => {
  const c = cos(giro); const s = sin(giro); const m = hypot(hw, hh);
  return Object.assign((x, y) => {
    const px = (x - cx) * c + (y - cy) * s; const py = (y - cy) * c - (x - cx) * s;
    const u = abs(px) - hw; const v = abs(py) - hh;
    if (u > 0 || v > 0 || u + v > -1.6) return null;
    if (v > -1.8 || u > -1.8) return (py < 0 && v > -1.8) || (px < 0 && u > -1.8) ? 1 : -1;
    const r = ((sin(floor(px / 2) * 12.9 + floor(py / 2) * 78.2 + semente) * 43758.5) % 1 + 1) % 1;
    return r > 0.93 ? -1 : r < 0.06 ? 1 : 0;
  }, { caixa: [cx - m, cy - m, cx + m, cy + m] });
};
const musgo = (t, x, y, l, f = 0) => {
  for (let i = -l; i <= l; i++) {
    const h = 1.4 + abs(sin(i * 1.7 + l)) * 2.6;
    for (let k = 0; k < h; k++) t.ponto(x + i, y + k, k < 1 ? 'ε' : 'ζ');
  }
  t.ponto(x - 1, y - 1, 'ε'); t.ponto(x + 2 + sin(f) * 0.6, y - 1, 'ε');
};

/**
 * Um portão de castelo que anda. mao: onde segura o aríete; cabo: ângulo (0 aponta para cima, + para a frente);
 * outra: mão livre; pes: [altura, avanço] de cada pé; tomba: inclinação; furia: brasa do portão acesa.
 */
function golem({ mao = [30, 4], cabo = 2.6, outra = [-33, 14], pes = [[0, 0], [0, 0]], sobe = 0, tomba = 0, furia = false, atras = false, abre = 0, f = 0, morte = 0 } = {}) {
  const t = new Tela(LARGURA, ALTURA);
  const base = CHAO - 21 - sobe;
  const em = (x, y) => [MEIO + x + -y * tomba, base + y]; // y negativo sobe; o corpo tomba a partir do quadril
  const m = [MEIO + mao[0], base - 26 + mao[1]]; const o = [MEIO + outra[0], base - 26 + outra[1]];

  const perna = (s, [alto, frente], longe) => {
    const q = em(s * 13, -2); const pe = [MEIO + s * 14 + frente, CHAO - 5 - alto];
    t.parte(bloco((q[0] + pe[0]) / 2, (q[1] + pe[1]) / 2 - 2, 7.6, 9.5, (pe[0] - q[0]) * -0.03, s), longe ? FUNDO : PEDRA, { tinta: 'K' });
    t.parte(bloco(pe[0] + 1.6, pe[1], 10.6, 5.6, 0, s + 3), longe ? FUNDO : PEDRA, { tinta: 'K' });
    for (const d of [-5, 1, 7]) t.ponto(pe[0] + d, pe[1] + 3, 'δ');
  };
  const braco = (s, punho, longe) => {
    const om = em(s * 25, -42); const cor = longe ? FUNDO : PEDRA;
    const meio = [(om[0] + punho[0]) / 2 + s * 5, (om[1] + punho[1]) / 2 + 2];
    const ang = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1]));
    // Junta de magia entre as pedras
    t.parte(capsula(om, meio, 2.4), 'yfg'); t.parte(capsula(meio, punho, 2.4), 'yfg');
    const p1 = [(om[0] + meio[0]) / 2, (om[1] + meio[1]) / 2];
    t.parte(bloco(p1[0], p1[1], 6, hypot(meio[0] - om[0], meio[1] - om[1]) / 2 + 1, ang(om, meio), s + 7), cor, { tinta: 'K' });
    const p2 = [meio[0] * 0.45 + punho[0] * 0.55, meio[1] * 0.45 + punho[1] * 0.55];
    t.parte(bloco(p2[0], p2[1], 7.6, hypot(punho[0] - meio[0], punho[1] - meio[1]) / 2 + 1.5, ang(meio, punho), s + 11), cor, { tinta: 'K' });
  };
  const punhoDe = (p, s, longe) => {
    t.parte(bloco(p[0], p[1], 7.6, 7, 0, s + 17), longe ? FUNDO : PEDRA, { tinta: 'K' });
    for (const d of [-3, 1, 5]) for (let k = 1; k < 6; k++) t.ponto(p[0] + d, p[1] + k, 'δ');
  };
  const ombro = (s, longe) => {
    const p = em(s * 27, -46);
    t.parte(bloco(p[0], p[1], 11, 8.6, tomba + s * 0.12, s + 23), longe ? FUNDO : PEDRA, { tinta: 'K' });
    // Ameias: o golem carrega pedaços de torre nos ombros
    for (const d of [-7.4, 0, 7.4]) t.parte(bloco(p[0] + d, p[1] - 10, 3, 3.6, 0, d + s), longe ? FUNDO : PEDRA, { tinta: 'K' });
    if (s < 0) musgo(t, p[0] - 1, p[1] - 6, 6, f);
  };
  // Aríete: tronco com cabeça de ferro
  const dir = [sin(cabo), -cos(cabo)]; const lado = [-dir[1], dir[0]];
  const ariete = () => {
    const a = (k, l = 0) => [m[0] + dir[0] * k + lado[0] * l, m[1] + dir[1] * k + lado[1] * l];
    t.parte(capsula(a(-13), a(26), 4.2), 'nnN', { tinta: 'K' });
    for (const k of [-9, 8, 15]) t.parte(capsula(a(k, -4), a(k, 4), 1), 'NNN');
    t.parte(poligono([a(21, -7), a(33, -8.5), a(40, -5), a(42.5, 0), a(40, 5), a(33, 8.5), a(21, 7)], (x, y) => {
      const l = (x - m[0]) * lado[0] + (y - m[1]) * lado[1]; const c = (x - m[0]) * dir[0] + (y - m[1]) * dir[1];
      const luz = -(l * lado[0] + 0) * 0.08 - l * lado[1] * 0.12;
      return abs(c - 26) < 0.8 ? -1 : luz;
    }), FERRO, { tinta: 'K', cortes: [0.3, -0.25] });
    for (const l of [-4.4, 0, 4.4]) { const p = a(23.6, l); t.ponto(p[0], p[1], 'K'); }
    t.parte(capsula(a(41, 0), a(45, 0), 2.2, 0.8), 'φφχ', { tinta: 'K' });
  };

  perna(1, pes[1], true);
  if (atras) { ariete(); braco(1, m, true); punhoDe(m, 1, true); } else braco(1, m, true);
  ombro(1, true);
  perna(-1, pes[0], false);

  // Corpo: muralha de tijolos com um portão no meio
  const cinto = em(0, -3); t.parte(bloco(cinto[0], cinto[1], 19, 6, 0, 31), FUNDO, { tinta: 'K' });
  const luzDeTijolo = (px, py) => {
    const fila = floor((py + 60) / 6); const col = floor((px + 60 + (fila % 2) * 5) / 10);
    if ((py + 60) % 6 < 1 || (px + 60 + (fila % 2) * 5) % 10 < 1) return 'δ';
    const r = ((sin(fila * 7.3 + col * 13.7) * 999) % 1 + 1) % 1;
    const claro = px < -14 ? 0.3 : px > 13 ? -0.45 : 0;
    return r + claro > 0.82 ? 'α' : r + claro < 0.24 ? 'γ' : 'β';
  };
  const noCorpo = (fn, rampa, op) => t.parte((x, y) => { const py = y - base; return fn(x - MEIO + py * tomba, py); }, rampa, op);
  noCorpo((px, py) => {
    const meia = 22 + (-py / 56) * 4;
    if (py > -5 || py < -56 || abs(px) > meia) return null;
    if (abs(px) > meia - 1.8) return px < 0 ? 'α' : 'δ';
    return py < -53.8 ? 'α' : luzDeTijolo(px, py);
  }, PEDRA, { tinta: 'K' });
  // Portão: arco com grade, e a brasa que move o golem lá dentro
  const arco = (px, py, r, h) => abs(px) < r && py < -7 && (py > -h || hypot(px, py + h) < r);
  noCorpo((px, py) => (arco(px, py, 13, 22) ? (px < -2 && py < -20 ? 1 : px > 6 ? -1 : 0) : null), PEDRA, { tinta: 'K' });
  const viva = furia ? 1 : 0.62 + 0.12 * sin(f * 2);
  noCorpo((px, py) => {
    if (!arco(px, py, 10, 22)) return null;
    const d = hypot(px * 0.9, py + 15) / (12.5 * viva) + sin(px * 1.3 + py * 0.7 + f * 2) * 0.08;
    return d < 0.34 ? 'G' : d < 0.6 ? 'F' : d < 0.86 ? 'f' : d < 1.1 ? 'g' : 'X';
  }, 'XXX');
  const sobeGrade = abre * 14;
  noCorpo((px, py) => {
    if (!arco(px, py, 10, 22) || py > -8 - sobeGrade) return null;
    if (((px + 40) % 5) < 1.7) return px < 0 ? 0.5 : 0;
    return ((py + 60 + sobeGrade) % 8) < 1.5 ? -0.2 : null;
  }, FERRO);
  // Olhos: seteiras acima do arco
  for (const s of [-1, 1]) {
    noCorpo((px, py) => (abs(px - s * 8.5) < 4.6 && py > -48.6 && py < -40.4 ? 0 : null), 'δδδ');
    noCorpo((px, py) => (abs(px - s * 8.5) < 3.6 && py > -47.6 + (furia ? (s * px < 8.5 ? 1.8 : 0) : 0) && py < -41.4 ? (abs(px - s * 8.5) < 1.6 && py > -46 && py < -42.6 ? 1 : 0) : null), furia ? '5' + '44' : 'Gyf', { cortes: [0.5, -0.5] });
  }
  // Rachadura e musgo
  noCorpo((px, py) => (py > -56 && py < -38 && abs(px - 17 - ((floor(-py / 3) % 2) * 2.4 - 1) * 1.1) < 0.9 ? 0 : null), 'KKK');
  const beira = em(-17, -40); musgo(t, beira[0], beira[1], 4, f + 1);
  // Topo com ameias e uma bandeira rasgada
  const mastro = em(4, -62); const alto = em(4, -76);
  t.parte(capsula(mastro, alto, 0.9), 'nnN', { tinta: 'K' });
  t.parte((x, y) => { const k = (alto[0] - x) / 17; const c = alto[1] + 4.5 + sin(k * 5 + f * 2) * 1.6 * k; return k > 0 && k < 1 - 0.18 * abs(sin(y * 1.4)) && abs(y - c) < 4.2 - k * 0.8 ? (sin(k * 5 + f * 2 + 1) > 0 ? 1 : 0) : null; }, 'Uuu', { tinta: 'K' });
  for (const d of [-20, -7, 7, 20]) { const p = em(d, -60); t.parte(bloco(p[0], p[1], 5, 5.4, tomba, d), PEDRA, { tinta: 'K' }); }

  braco(-1, o, false);
  ombro(-1, false);
  punhoDe(o, -1, false);
  if (!atras) { ariete(); punhoDe(m, 1, false); }

  if (morte) desabar(t, morte);
  return t.contornar().m;
}

/** A queda: as pedras se soltam por colunas e viram um monte no chão. */
function desabar(t, k) {
  const novo = Array.from({ length: t.a }, () => Array(t.l).fill('.'));
  const lado = 7;
  for (let by = Math.ceil(t.a / lado); by >= 0; by--) for (let bx = 0; bx <= t.l / lado; bx++) {
    const r = ((sin(bx * 12.9 + by * 78.2) * 43758.5) % 1 + 1) % 1;
    const atraso = max(0, k * 1.5 - (by * lado) / t.a * 0.35 - r * 0.25);
    const cai = atraso * atraso * 95; const foge = (bx * lado - MEIO) * atraso * (abs(bx * lado - MEIO) > 40 ? -0.12 : 0.22) + (r - 0.5) * atraso * 14;
    const pilha = CHAO - max(0, 24 - abs(bx * lado + foge - MEIO) * 0.42) * r;
    const dy = max(0, min(cai, pilha - by * lado - lado + 2));
    if (k > 0.85 && r > 0.72) continue;
    for (let y = by * lado; y < (by + 1) * lado; y++) for (let x = bx * lado; x < (bx + 1) * lado; x++) {
      const c = t.m[y]?.[x]; if (!c || c === '.') continue;
      const nx = Math.round(x + foge); const ny = Math.round(y + dy);
      if (novo[ny]?.[nx] !== undefined && ny <= CHAO) novo[ny][nx] = k > 0.6 ? { G: 'f', F: 'g', f: 'g', y: 'γ', 4: 'δ', 5: 'δ' }[c] ?? c : c;
    }
  }
  t.m = novo;
}

const passo = (f) => ({
  f, sobe: abs(cos(f)) * 1.6, tomba: sin(f) * 0.035,
  pes: [[max(0, cos(f)) * 5, sin(f) * 5], [max(0, -cos(f)) * 5, -sin(f) * 5]],
  mao: [35 - sin(f) * 2, 11 + abs(sin(f)) * 1.5], cabo: 2.35 + sin(f) * 0.05, outra: [-36 + sin(f) * 4, 13 - abs(sin(f)) * 1.5],
});

export function quadrosDosGuardioes() {
  const d = {};
  const por = (nome, p) => { d[`golem_${nome}`] = sombrear(golem(p), MEIO + 2, CHAO, 32, 5); };
  for (let i = 0; i < 8; i++) por(`anda_${i}`, passo((i / 8) * TAU));
  // Golpe: ergue o aríete com as duas mãos e desce em onda
  por('golpe_aviso_0', { mao: [27, -22], cabo: 0.55, outra: [-32, -12], tomba: -0.06, furia: true, f: 1, pes: [[0, -2], [0, 2]] });
  por('golpe_aviso_1', { mao: [18, -40], cabo: -0.5, outra: [-24, -34], tomba: -0.13, furia: true, f: 2, sobe: 2, atras: true, pes: [[0, -3], [0, 3]] });
  por('golpe_0', { mao: [34, 12], cabo: 1.95, outra: [-18, -4], tomba: 0.16, furia: true, f: 3, sobe: -2, abre: 0.6, pes: [[0, -7], [0, 6]] });
  por('golpe_1', { mao: [35, 14], cabo: 2.0, outra: [-20, 0], tomba: 0.13, furia: true, f: 4, sobe: -2, abre: 0.3, pes: [[0, -7], [0, 6]] });
  // Giro: o aríete passa por trás e pela frente do corpo
  por('giro_aviso_0', { mao: [38, -8], cabo: 1.2, outra: [-36, -6], tomba: 0.09, furia: true, f: 1, pes: [[0, -3], [0, 5]] });
  por('giro_0', { mao: [36, 0], cabo: 1.57, outra: [-38, -4], tomba: -0.08, furia: true, f: 2, pes: [[2, -3], [0, 3]] });
  por('giro_1', { mao: [6, 12], cabo: 1.75, outra: [-36, -8], furia: true, f: 3, pes: [[0, 0], [2, 0]] });
  por('giro_2', { mao: [-22, 6], cabo: -1.57, outra: [-34, -2], tomba: 0.08, furia: true, f: 4, pes: [[0, 3], [2, -3]] });
  por('giro_3', { mao: [20, -16], cabo: -1.3, outra: [-34, 2], furia: true, f: 5, atras: true, pes: [[2, 0], [0, 0]] });
  // Investida: portão aberto, ombro na frente
  por('investida_aviso_0', { mao: [26, 6], cabo: 1.0, outra: [-38, 4], tomba: -0.16, furia: true, f: 1, sobe: -2, abre: 0.4, pes: [[0, -8], [0, 4]] });
  for (let i = 0; i < 2; i++) por(`investida_${i}`, { mao: [40, 0], cabo: 1.5, outra: [-34, 4], tomba: 0.3, furia: true, abre: 1, f: i * 2, sobe: i * 1.5, pes: i ? [[7, 7], [0, -9]] : [[0, -9], [7, 9]] });
  for (let i = 0; i < 5; i++) por(`morte_${i}`, { ...passo(0.6), tomba: -0.05 * (i + 1), furia: i < 2, f: i, morte: [0.12, 0.34, 0.55, 0.78, 1][i] });
  return d;
}
