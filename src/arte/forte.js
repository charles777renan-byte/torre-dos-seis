// O Forte dos Gigantes (andar 7): o Escudeiro com o broquel à parte, o Arremessador, o bloco que voa e a muralha.
// Os dois inimigos nascem numa folha à parte (ver folhas.js); as peças soltas ficam na principal, porque a cena as cria em qualquer andar.
import { Tela, capsula, elipse, poligono } from './boneco.js';
import { montarQuadros } from './ruinas.js';

const { sin, cos, abs, floor, max } = Math;
const DESFAZ = [0.12, 0.35, 0.58, 0.8];
const PELE = '123'; const FERRO = 'φχψ'; const COURO = 'κλN'; const PELICA = 'ΓΔΛ'; const NEVE = 'wtT'; const GELO = 'iIJ';
const misto = (a, b, k) => a + (b - a) * k;
/** Uma forma cortada por uma condição: pinta só onde "vale(x, y)". */
const corte = (forma, vale) => Object.assign((x, y) => { const v = forma(x, y); return v === null || !vale(x, y) ? null : v; }, { caixa: forma.caixa });

/** Gola de pelo: tufos lado a lado, os de baixo mais compridos. */
function gola(t, x, y, l, rampa = NEVE) {
  const n = 7;
  for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1; t.parte(elipse(x + u * l, y + (1 - u * u) * 2.4 - abs(u), 3.3, 2.9 + (i % 2) * 0.8), rampa, { tinta: i ? null : 'K', cortes: [0.1, -0.6] }); }
}

// ---------------------------------------------------------------- Escudeiro

/**
 * Baixo e largo, metido num balde de ferro. O broquel é outro desenho: aqui só está a mão que o segura.
 * bote: encolhe antes de avançar; corre: inclinado, em passada larga; ofega: de guarda baixa; senta: caído, 1 ou 2 para a cabeça tonta de um lado ou do outro.
 */
function escudeiro(f, { bote = 0, corre = 0, ofega = 0, senta = 0, morte = 0 } = {}) {
  const t = new Tela(66, 62);
  const chao = 57; const vai = sin(f); const parado = bote || ofega || senta;
  const x = 31 - bote * 3 + corre * 3; const y = 43 - (parado || corre ? 0 : 1.6 - abs(cos(f)) * 1.8) + bote * 2 + ofega * 1.4 + (senta ? 5 : 0);
  const incl = corre * 5 - bote * 2 + ofega * 6 - (senta ? 5 : 0) + (parado || corre ? 0 : vai * 1.3); // quanto o tronco pende para a frente
  const bravo = bote || corre;
  const perna = (s, longe) => {
    const o = [x + s * 5, y + 7];
    const pe = senta ? [x + 16 + s * 3.6, chao - 3.4 - s * 1.4 - (s > 0 ? senta - 1 : 2 - senta) * 1.4] : [x + s * (parado || corre ? 5 : 3.4) + vai * s * (corre ? 8 : 5) + bote * s * 2, chao - 2 - max(0, cos(f) * s) * (parado ? 0 : corre ? 5 : 3.8)];
    t.parte(capsula(o, senta ? [pe[0] - 2, pe[1]] : pe, 4.4, 3.5), longe ? 'ΛkN' : COURO, { tinta: 'K' });
    if (senta) { t.parte(elipse(pe[0] + 1.2, pe[1] - 1.4, 3, 4.6, 0.2), longe ? 'χψψ' : FERRO, { tinta: 'K' }); return; }
    t.parte(corte(elipse(pe[0] + 1.4, pe[1] + 0.8, 5.4, 3.8), (_, py) => py < chao + 0.6), longe ? 'χψψ' : FERRO, { tinta: 'K' });
  };
  // Capa de pele: pende nas costas e voa quando ele corre
  const solta = corre * 7 + (parado ? 0 : -vai * 1.2) + bote; const barra = y + 11 - corre * 3 - (senta ? 2 : 0);
  t.parte(poligono([[x - 7 + incl, y - 13], [x + 2 + incl, y - 12], [x - 4, barra - 1], [x - 8 - solta * 0.4, barra + 1.4], [x - 10 - solta * 0.6, barra - 1.4], [x - 13 - solta, barra + 0.4], [x - 14.5 - solta, barra - 5], [x - 13.4 + incl * 0.3, y - 6]], (px, py) => (px < x - 10 + (py - y) * 0.1 ? 1 : floor(px * 0.6 + py * 0.15) % 3 ? 0 : -1)), PELICA, { tinta: 'K' });
  if (!senta) perna(1, true);
  // Braço de longe
  const o2 = [x + 9 + incl, y - 8]; const m2 = senta ? [x + 12, y + 6] : ofega ? [x + 12 + incl, y + 6] : [x + 13 + incl + bote * 2, y - 1];
  t.parte(capsula(o2, m2, 3.4, 2.8), 'ΔΛΛ', { tinta: 'K' }); t.parte(elipse(m2[0], m2[1], 3, 3), '233', { tinta: 'K' });
  if (!senta) perna(-1, false);
  // Barril de couro, com uma placa de ferro na barriga e o cinto
  const barril = (px, py) => { const k = (py - (y - 13)) / 24; if (k < 0 || k > 1) return null; const eixo = x + incl * (1 - k); const u = (px - eixo) / (9 + sin(k * 2.7) * 4.4); return abs(u) > 1 ? null : -u * 0.75 + (0.4 - k) * 0.5; };
  t.parte(barril, 'ΔΛk', { tinta: 'K', cortes: [0.42, -0.3] });
  t.parte((px, py) => (barril(px, py) === null || py < y - 5 || py > y + 4 || px < x - 5 + incl * 0.5 ? null : barril(px, py)), FERRO, { tinta: 'K', cortes: [0.1, -0.45] });
  for (const d of [-2.6, 9]) t.ponto(x + d + incl * 0.4, y - 3, 'ψ');
  t.parte((px, py) => (barril(px, py) === null || py < y + 5 || py > y + 7.6 ? null : px < x - 4 ? 1 : 0), 'κλλ', { tinta: 'K' });
  t.parte((px, py) => (abs(px - x - 3) < 2.4 && abs(py - y - 6.4) < 2.2 ? (px < x + 2.6 ? 1 : 0) : null), 'Yyz', { tinta: 'K' });
  if (senta) { perna(1, true); perna(-1, false); }
  gola(t, x + 1 + incl, y - 12.6, 10.4);
  // Cabeça: só o nariz e os olhos saem do balde
  const tomba = senta ? (senta === 1 ? -2.4 : 2) : 0;
  const hx = x + 4.4 + incl * 1.2 + tomba; const hy = y - 17 + ofega * 4.4 + bote * 1.6 + (senta ? 0.8 : 0) + (parado ? 0 : sin(f * 2) * 0.4);
  t.parte(elipse(hx + 1, hy + 2, 7.6, 6.6), PELE, { tinta: 'K', cortes: [0.2, -0.5] });
  const q = tomba * 0.05 - ofega * 0.05 + corre * 0.06; // balde torto quando a cabeça pende
  const em = (u, v) => [hx + u * cos(q) - v * sin(q), hy + u * sin(q) + v * cos(q)];
  t.parte(poligono([em(-7.4, -10), em(6.6, -10), em(8.8, 0.4), em(-9, 0.4)], (px) => (px < hx - 3 ? 1 : px < hx + 4 ? 0 : -1)), FERRO, { tinta: 'K' });
  t.parte(capsula(em(-9.4, 0.4), em(9.6, 0.4), 1.7), FERRO, { tinta: 'K', cortes: [0.1, -0.7] }); // aba
  t.parte(poligono([em(-7, -9.4), em(-5, -12.4), em(0, -13.2), em(5, -12), em(6.6, -9.4), em(3, -7.6), em(0.6, -9), em(-3, -7)], (px, py) => (py < hy - 9.6 ? 1 : 0)), NEVE, { tinta: 'K' }); // neve que ninguém tirou
  for (const u of [-5.4, 0.4, 5.4]) t.ponto(...em(u, -2.6), 'ψ');
  t.ponto(...em(3, -5), 'λ'); t.ponto(...em(3.4, -4), 'λ');
  for (const u of [-0.4, 6]) {
    if (senta) { for (const k of [-1, 0, 1]) { t.ponto(...em(u + k, 4 + k), 'K'); t.ponto(...em(u + k, 4 - k), 'K'); } continue; }
    t.parte(elipse(...em(u, 3.8), 2, ofega ? 1.1 : 1.9), 'KKK'); t.parte(elipse(...em(u + 0.2, 3.9), 1.5, ofega ? 0.6 : 1.2), bravo ? '444' : 'yyy');
  }
  t.parte(elipse(...em(3.4, 6), 2.5, 2), '122', { tinta: '3' }); // narigão
  if (ofega) { t.parte(elipse(hx + 3, hy + 9.6, 3, 1.7), 'KKK'); t.parte(elipse(hx + 3.4, hy + 10.2, 1.7, 0.9), 'ppS'); for (const [a, b] of [[-11, -5], [-13, -1.4]]) { t.ponto(hx + a, hy + b, 'i'); t.ponto(hx + a, hy + b + 1, 'I'); } }
  // Ombreira e braço de perto: a mão vai na alça do broquel
  const o = [x - 8 + incl, y - 8]; const m = senta ? [x - 11, y + 5] : ofega ? [x + 3 + incl, y + 8] : [x + 6 + incl - bote * 2, y - 0.6];
  const j = [(o[0] + m[0]) / 2 - 2.4, (o[1] + m[1]) / 2 + 2.4];
  t.parte(capsula(o, j, 3.8, 3.4), 'ΔΛk', { tinta: 'K' }); t.parte(capsula(j, m, 3.3, 2.9), 'κλN', { tinta: 'K' }); t.parte(elipse(m[0] + 1, m[1], 3.3, 3), PELE, { tinta: 'K' });
  t.parte(elipse(o[0] - 0.4, o[1] - 0.6, 6, 5), FERRO, { tinta: 'K', cortes: [0.35, -0.35] });
  t.ponto(o[0] - 2.6, o[1] + 1.6, 'ψ'); t.ponto(o[0] + 1.4, o[1] + 2, 'ψ');
  return (morte > 0 ? t.desfazer(morte, 5) : t).contornar().m;
}

// ---------------------------------------------------------------- Arremessador

/** Pedra bruta: um hexágono torto com a luz em cima. */
function pedra(t, [x, y], r, giro = 0, rampa = 'αβγ') {
  const p = (a, k) => [x + cos(a + giro) * r * k, y + sin(a + giro) * r * k * 0.92];
  t.parte(poligono([p(-2.7, 1), p(-1.9, 1.04), p(-0.9, 0.96), p(-0.1, 1.05), p(0.8, 0.94), p(1.7, 1), p(2.6, 0.95)], (px, py) => { const k = (x - px) * 0.5 + (y - py) * 0.9; return k > r * 0.34 ? 1 : k > -r * 0.42 ? 0 : -1; }), rampa, { tinta: 'K' });
  if (r > 4) { t.parte(capsula(p(-0.5, 0.5), p(0.9, 0.3), 0.5), 'γγγ'); t.parte(capsula(p(-2.2, 0.8), p(-1.5, 0.84), 0.9), 'wwt'); }
}

/** Braços que chegam ao chão e uma mochila de pedras. ergue: 0 a 1, com a pedra nas mãos; lanca: os braços acabaram de descer; vazio: ombros caídos, procurando outra. */
function arremessador(f, { ergue = 0, lanca = 0, vazio = 0, morte = 0 } = {}) {
  const t = new Tela(74, 66);
  const chao = 59; const parado = ergue || lanca || vazio; const vai = sin(f) * (parado ? 0 : 1);
  const x = 34 + lanca * 4 - ergue * 2; const y = 43 + (parado ? 0 : abs(cos(f)) * 1.4) + lanca * 2.4 + vazio; const incl = lanca * 7 - ergue * 1.4 + vazio * 3 + 2;
  const perna = (s, longe) => {
    const o = [x + s * 4.4, y + 4]; const pe = [o[0] + vai * s * 4 + (parado ? s * 3 : 0), chao - 1.6 - max(0, cos(f) * s) * (parado ? 0 : 3)];
    t.parte(capsula(o, pe, 4, 2.8), longe ? 'ΛkN' : 'ΔΛk', { tinta: 'K' });
    t.parte(corte(elipse(pe[0] + 1.6, pe[1] + 0.8, 4.8, 3), (_, py) => py < chao + 0.6), longe ? '233' : PELE, { tinta: 'K' });
    if (!longe) for (const d of [3, 5]) t.ponto(pe[0] + d, pe[1] + 1.4, '3');
  };
  const ombro = [x + incl, y - 13];
  /** O braço passa do joelho: antebraço grosso, punho enfaixado. */
  const braco = (s, m, longe, dobra) => {
    const o = [ombro[0] + s * 8, ombro[1] + 2]; const j = [(o[0] + m[0]) / 2 + dobra, (o[1] + m[1]) / 2 + (ergue ? 1 : 0)]; const cor = longe ? '233' : PELE;
    t.parte(capsula(o, j, 4.2, 3.2), cor, { tinta: 'K' }); t.parte(capsula(j, m, 3.4, 4.2), cor, { tinta: 'K' });
    t.parte(capsula([misto(j[0], m[0], 0.62), misto(j[1], m[1], 0.62)], [misto(j[0], m[0], 0.8), misto(j[1], m[1], 0.8)], 4.3), longe ? 'λNN' : COURO, { tinta: 'K' });
    t.parte(elipse(m[0], m[1] + 1, 4.4, 4), cor, { tinta: 'K' }); if (!longe) for (const d of [-1.6, 0.6, 2.8]) t.ponto(m[0] + d, m[1] + 2.4, '3');
  };
  const alto = [x + 5 + incl - ergue * 3, y - 14 - ergue * 14]; // onde a pedra está
  const maoL = ergue ? [alto[0] + 9, alto[1] + 3] : lanca ? [x + 27, y - 5] : vazio ? [x + 18, y + 11] : [x + 14 - vai * 5, y + 11 - max(0, -cos(f)) * 2.4];
  const maoP = ergue ? [alto[0] - 9, alto[1] + 3] : lanca ? [x + 23, y + 1] : vazio ? [x - 8, y + 12] : [x - 6 + vai * 5, y + 12 - max(0, cos(f)) * 2.4];
  if (!ergue) braco(1, maoL, true, lanca ? -1 : 2);
  perna(1, true); perna(-1, false);
  // Mochila: um cesto de galhos, com a carga aparecendo em cima
  const c = [x - 11 + incl * 0.6, y - 9];
  if (!vazio) pedra(t, [c[0] + 3.4, c[1] - 10.6], 5.4, 0.5, 'βγδ'); pedra(t, [c[0] - 3.4, c[1] - 9.4], 5, 1.4);
  t.parte(poligono([[c[0] - 9, c[1] - 7], [c[0] + 8, c[1] - 8], [c[0] + 7, c[1] + 11], [c[0] - 5.6, c[1] + 11]], (px, py) => { const g = (floor(px / 3) + floor(py / 3)) % 2; return px < c[0] - 5 ? 1 : g ? 0 : -1; }), COURO, { tinta: 'K' });
  t.parte(capsula([c[0] - 9, c[1] - 7], [c[0] + 8, c[1] - 8], 1.6), 'ιλN', { tinta: 'K' });
  // Tronco: colete de pele sobre a barriga de fora
  const corpo = (px, py) => { const k = (py - ombro[1] + 5) / 25; if (k < 0 || k > 1) return null; const eixo = misto(ombro[0], x, k); const u = (px - eixo) / (10.4 - k * 2.6 + sin(k * 3) * 1.8); return abs(u) > 1 ? null : -u * 0.75 + (0.4 - k) * 0.5; };
  t.parte(corpo, PELE, { tinta: 'K', cortes: [0.42, -0.4] });
  t.parte((px, py) => { const v = corpo(px, py); return v === null || (px > x + incl * 0.6 - 1 && px < x + incl * 0.6 + 6 + (py - ombro[1]) * 0.1 && py > ombro[1] + 2) || py > y + 3 + sin(px * 1.4) * 1.6 ? null : v; }, PELICA, { tinta: 'K', cortes: [0.4, -0.3] });
  t.parte(capsula([ombro[0] - 7, ombro[1] - 1], [ombro[0] + 1, ombro[1] + 13], 1.4), 'κλN', { tinta: 'K' }); // alça da mochila
  t.parte((px, py) => (corpo(px, py) === null || abs(py - y - 5) > 1.4 ? null : px < x - 2 ? 1 : 0), 'κλλ', { tinta: 'K' });
  gola(t, ombro[0] + 0.6, ombro[1] - 2, 9.6, 'ΓΔΛ');
  // Cabeça baixa entre os ombros: testa curta e queixo de gaveta
  const hx = ombro[0] + 5 + lanca * 2; const hy = ombro[1] - 6 + vazio * 3 - ergue * 1.4 + (parado ? 0 : sin(f * 2) * 0.5);
  t.parte(poligono([[hx - 4, hy - 1.6], [hx - 12, hy - 5 + sin(f) * 0.6], [hx - 4.6, hy + 3.4]], (_, py) => (py < hy ? 1 : 0)), PELE, { tinta: 'K' }); // orelha
  t.parte(elipse(hx, hy, 7.2, 6.8), PELE, { tinta: 'K' });
  t.parte(elipse(hx + 2, hy + 4.4, 7.4, 4.2), PELE, { tinta: '3', cortes: [0.2, -0.6] });
  t.parte(corte(elipse(hx - 0.6, hy - 1, 8, 7.4), (px, py) => py < hy - 1.8 - (px - hx) * 0.06), PELICA, { tinta: 'K', cortes: [0.35, -0.3] }); // gorro de pele
  for (const [d, e] of [[-4, 4], [0, 5.6], [4, 4.6]]) t.parte(poligono([[hx + d - 2.4, hy - 6.4], [hx + d - 1.4, hy - 6.4 - e], [hx + d + 2, hy - 6.6]], d < 0 ? 1 : 0), PELICA, { tinta: 'K' });
  for (const [d, r] of [[0.6, 1.8], [5.6, 1.4]]) { t.parte(elipse(hx + d, hy + 0.6, r + 0.5, vazio ? 1 : 1.7), 'KKK'); t.parte(elipse(hx + d, hy + 0.7, r, vazio ? 0.6 : 1.1), ergue || lanca ? '444' : 'yyy'); }
  t.parte((px, py) => (px > hx - 1.6 && px < hx + 7.6 && abs(py - hy - 5) < 0.6 + (ergue || lanca ? 0.8 : 0) ? 0 : null), 'KKK');
  for (const d of [0, 5.6]) t.parte(capsula([hx + d, hy + 5.4], [hx + d, hy + 3], 0.8, 0.6), 'wtT', { tinta: '3' });
  if (ergue) { braco(1, maoL, true, 3); pedra(t, alto, 11 + ergue, 0.3); }
  braco(-1, maoP, false, ergue ? -4 : lanca ? 0 : -2.4);
  return (morte > 0 ? t.desfazer(morte, 7) : t).contornar().m;
}

const FORTE = {
  escudeiro: { pintar: escudeiro, anda: 8, chao: [32, 58, 14], ataque: [{ bote: 0.5 }, { bote: 1 }, { corre: 1 }, { corre: 1 }, { ofega: 1 }, { senta: 1 }, { senta: 2 }], morte: DESFAZ },
  arremessador: { pintar: arremessador, anda: 8, chao: [36, 60, 14], ataque: [{ ergue: 0.35 }, { ergue: 1 }, { lanca: 1 }, { vazio: 1 }], morte: DESFAZ },
};
export const bichosDoForte = () => montarQuadros(FORTE);

// ---------------------------------------------------------------- Broquel: uma porta arrancada

const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
/** O que falta da porta em cada estado. u e v vão de -1 a 1. */
function falta(u, v, estado) {
  if (!estado) return false;
  if (estado === 1) return (u > 0.45 && v < -0.62 + (u - 0.45) * 0.5) || (u < -0.7 && v > 0.62) || abs(u - 0.1 - sin(v * 7) * 0.13) < 0.05;
  return (u > 0.05 + sin(v * 9) * 0.18 && v < 0.3 - u * 0.3) || (u < -0.45 && v < -0.45 + sin(u * 20) * 0.1) || (u > 0.5 && v > 0.6 - sin(u * 9) * 0.1) || abs(u + 0.42 - sin(v * 6) * 0.1) < 0.06 || (u < -0.5 && v > 0.7);
}

/** Frente: quatro tábuas, duas dobradiças compridas e a argola. Costas: as travessas e a alça do braço. */
function broquel(estado, vista) {
  const L = vista === 'l' ? 20 : 34; const t = new Tela(L, 40);
  const cx = vista === 'l' ? 9 : 17; const meia = vista === 'l' ? 6 : 14.4; const alto = 17.6;
  const v0 = (y) => (y - 20.4) / alto;
  /** Só onde ainda há porta. No perfil, o lado de cá sobe um pouco: é a porta vista de quina. */
  const em = (x, y) => { const u = (x - cx) / meia; const v = v0(y) + (vista === 'l' ? u * 0.07 : 0); return abs(u) > 1 || v < -1 + u * u * 0.1 || v > 1 - u * u * 0.05 || falta(vista === 'c' ? -u : u, v, estado) ? null : [u, v]; };
  const parte = (vale, rampa, tinta = null) => t.parte((x, y) => { const p = em(x, y); return p && vale(p[0], p[1], x, y); }, rampa, { tinta });
  const costas = vista === 'c';
  parte((u, v, x, y) => { // tábuas com veio
    const k = (u + 1) * 2; const n = floor(k); const w = k - n;
    if (w < (vista === 'l' ? 0.2 : 0.1) && n) return -1;
    return acaso(n * 7 + floor(y / 4)) > 0.8 && w > 0.4 && w < 0.7 ? -1 : (n + estado) % 2 ? 0 : 1;
  }, costas ? 'λNk' : 'ικλ');
  if (costas) {
    for (const v of [-0.6, 0.55]) parte((u, w) => (abs(w - v) < 0.1 ? (w < v ? 1 : 0) : null), 'κλN', 'K');
    parte((u, w) => (abs(w - 0.55 + (u + 0.8) * 0.72) < 0.1 && w > -0.5 && w < 0.45 ? 0 : null), 'κλN', 'K');
    if (estado < 2) t.parte(capsula([12, 20], [22, 20], 1.8), 'χψψ', { tinta: 'K' });
  } else {
    for (const v of [-0.58, 0.5]) { // dobradiças: ferro claro, que se vê de longe
      parte((u, w) => (abs(w - v) < (u > 0.62 ? 0.17 - abs(u - 0.8) * 0.5 : 0.12) && u < 0.98 ? (w < v - 0.02 ? 1 : 0) : null), 'φχψ', 'K');
      for (const u of vista === 'l' ? [-0.3] : [-0.7, -0.2, 0.35]) if (em(cx + u * meia, 20.4 + v * alto)) t.ponto(cx + u * meia, 20.4 + v * alto, 'w');
    }
    parte((u, w) => (u < -0.86 ? 0 : null), 'χψψ');
    const a = [cx + meia * 0.52, 20.4]; // argola
    if (estado < 2) t.parte((x, y) => { const d = Math.hypot((x - a[0]) * (vista === 'l' ? 1.6 : 1), y - a[1]); return d < 3.6 && d > 1.7 ? (y < a[1] ? 1 : 0) : null; }, 'Yyz', { tinta: 'K' });
  }
  if (vista === 'l') { // a quina da frente: a espessura da tábua
    t.parte((x, y) => { const p = em(cx + meia - 0.6, y - 0.4); return p && x > cx + meia - 0.2 && x < cx + meia + 2.4 ? (y < 14 ? 1 : 0) : null; }, 'κλN', { tinta: 'K' });
    for (const y of [10.4, 29]) t.parte(capsula([cx + meia + 1, y], [cx + meia + 2.6, y], 1.6), 'φχψ', { tinta: 'K' });
  }
  parte((u, w) => (w < -0.86 + sin(u * 8 + 1) * 0.07 ? (w < -0.93 ? 1 : 0) : null), NEVE); // neve em cima
  if (estado) for (const [x, y] of estado === 1 ? [[cx + 2, 12], [cx - 1, 26], [cx + 4, 30]] : [[cx - 5, 14], [cx - 2, 27], [cx + 3, 31]]) if (em(x, y)) { t.ponto(x, y, 'Б'); t.ponto(x + 1, y + 1, 'ι'); }
  return t.contornar().m;
}

/** A tábua que parte: lascas compridas e um pedaço de ferro voando. */
function tabuas(q) {
  const t = new Tela(40, 40); const k = [0.3, 0.65, 1][q];
  for (let i = 0; i < 8; i++) {
    const a = -2.9 + i * 0.62; const d = 4 + k * (7 + (i % 3) * 3); const c = [20 + cos(a) * d, 20 + sin(a) * d * 0.9 + k * k * 2]; const g = a * 2 + k * (i % 2 ? 2.4 : -2.8); const l = (i % 3 ? 5 : 7.4) * (1.15 - k * 0.5); const v = [cos(g) * l, sin(g) * l]; const n = [-sin(g) * 1.8, cos(g) * 1.8];
    t.parte(poligono([[c[0] - v[0] - n[0], c[1] - v[1] - n[1]], [c[0] + v[0] * 0.7 - n[0], c[1] + v[1] * 0.7 - n[1]], [c[0] + v[0], c[1] + v[1]], [c[0] + v[0] * 0.6 + n[0], c[1] + v[1] * 0.6 + n[1]], [c[0] - v[0] * 0.8 + n[0], c[1] - v[1] * 0.8 + n[1]]], (px, py) => ((px - c[0]) * n[0] + (py - c[1]) * n[1] < 0 ? 1 : 0)), i === 3 || i === 6 ? FERRO : 'ικλ');
  }
  if (q < 2) for (let i = 0; i < 9; i++) t.ponto(20 + cos(i * 2.4) * (6 + k * 13), 20 + sin(i * 2.4) * (6 + k * 11), i % 2 ? 'Б' : 'w');
  return t.contornar().m;
}

// ---------------------------------------------------------------- Bloco que voa

function rocha(q) { const t = new Tela(26, 24); pedra(t, [13, 12], 10.4, q * 1.9 + 0.2); if (q) t.parte(capsula([9, 8], [12, 6], 1), 'www'); return t.contornar().m; }
/** Pedra que se parte ao cair: cacos para os lados e pó rente ao chão. */
function lascasDeRocha(q) {
  const t = new Tela(26, 24); const k = [0.25, 0.6, 1][q];
  for (const [vx, vy, r] of [[-10, -9, 4.4], [-3.4, -13, 3.2], [4, -11, 4.8], [10, -6, 3.6], [-7, -3, 3]]) pedra(t, [13 + vx * k, 15 + vy * k + k * k * 9], r * (1.05 - k * 0.45), vx + k * 2);
  t.contornar();
  for (let i = 0; i < 7; i++) t.parte(elipse(13 + (i - 3) * (2.2 + k * 1.5), 21 - (i % 2) * 1.2, 2.8 - k * 1.7, 1.9 - k), NEVE);
  return t.m;
}

// ---------------------------------------------------------------- Muralha: fica em pé na tela e se repete na vertical

/** Trecho de 40 px que emenda em cima e embaixo: laje de cima com neve, e a face de blocos do lado direito. p: a ombreira do portão. */
function muralha(q) {
  const t = new Tela(32, 40); const fim = q === 'p';
  const pedra2 = 'φχψ';
  t.parte((x, y) => { // caminho de ronda, visto de cima
    if (x < 3 || x > 23) return null;
    const fila = floor(y / 20); const junta = abs((y % 20) - 0.5) < 0.9 || abs(x - (fila ? 11 : 16)) < 0.6;
    return junta ? 'ψ' : acaso(floor(x / 5) + floor(y / 5) * 9 + (q === 1 ? 40 : 0)) > 0.82 ? 1 : 0;
  }, pedra2);
  t.parte((x, y) => { // face que olha para você: mais escura
    if (x <= 23 || x > 29) return null;
    return abs(((y + 6) % 13) - 0.5) < 0.8 ? 'δ' : x < 25 ? 1 : 0;
  }, 'χψψ');
  for (const y of [3, 23]) { // ameias
    t.parte((px, py) => (px > 20 && px < 30.4 && py > y && py < y + 11 ? (py < y + 3 || px < 22 ? 1 : py > y + 8 ? -1 : 0) : null), 'φχψ', { tinta: 'K' });
    t.parte((px, py) => (px > 20 && px < 30.4 && py > y && py < y + 2.6 + sin(px * 1.3 + y) * 0.8 ? 1 : null), NEVE);
  }
  t.parte((x, y) => (x > 2.4 && x < 7 + sin(y * (Math.PI / 10) + (q === 1 ? 2 : 0)) * 1.8 + sin(y * (Math.PI / 4)) * 0.9 ? (x < 4.4 ? 1 : 0) : null), NEVE); // neve encostada
  if (q === 1) for (const [a, b] of [[12, 8], [13, 10], [12, 12], [14, 14], [13, 16]]) { t.ponto(a, b, 'ψ'); t.ponto(a + 1, b, 'K'); }
  for (let y = 0; y < 40; y++) { t.ponto(2, y, 'K'); t.ponto(30, y, t.m[y][30] === '.' ? 'K' : t.m[y][30]); if (t.m[y][30] !== 'K') t.ponto(31, y, 'K'); }
  if (fim) { // coluna larga com o pingente azul: aqui se passa
    t.parte((x, y) => (x > 1 && x < 31 && y > 6 && y < 34 ? (y < 10 || x < 4 ? 1 : y > 29 || x > 27 ? -1 : 0) : null), 'φχψ', { tinta: 'K' });
    t.parte((x, y) => (x > 1 && x < 31 && y > 6 && y < 11.6 + sin(x * 0.8) * 1.4 ? 1 : null), NEVE);
    t.parte(elipse(16, 21, 6, 6), 'ψψψ', { tinta: 'K' });
    t.parte(poligono([[16, 16], [20, 21], [16, 26.6], [12, 21]], (x, y) => (x + y < 36.6 ? 1 : x + y < 39 ? 0 : -1)), GELO, { tinta: 'K' });
    for (let x = 1; x < 31; x++) { t.ponto(x, 6, 'K'); t.ponto(x, 34, 'K'); } for (let y = 6; y < 35; y++) { t.ponto(1, y, 'K'); t.ponto(31, y, 'K'); }
    for (let y = 0; y < 40; y++) if (y < 6 || y > 34) for (let x = 0; x < 32; x++) t.m[y][x] = '.';
  }
  return t.m;
}

/** O que a cena cria em qualquer andar: fica na folha principal. */
export function pecasDoForte() {
  const d = {};
  for (const v of 'flc') for (let i = 0; i < 3; i++) d[`broquel_${v}${i}`] = broquel(i, v);
  for (let i = 0; i < 3; i++) { d[`broquel_m${i}`] = tabuas(i); d[`rocha_m${i}`] = lascasDeRocha(i); }
  d.rocha_0 = rocha(0); d.rocha_1 = rocha(1);
  d.muralha_0 = muralha(0); d.muralha_1 = muralha(1); d.muralha_p = muralha('p');
  return d;
}
