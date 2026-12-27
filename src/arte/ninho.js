// O Ninho do Dragão (andar 8): o Filhote, o Cultista, o ninho com os ovos, o bloco de gelo e quem dorme nele.
// Os dois inimigos nascem numa folha à parte (ver folhas.js); as peças soltas ficam na principal, porque a cena as cria em qualquer andar.
import { Tela, capsula, elipse, linhas, poligono, sombrear } from './boneco.js';
import { montarQuadros } from './ruinas.js';

const { sin, cos, abs, floor, max, min, hypot, PI } = Math;
const DESFAZ = [0.12, 0.35, 0.58, 0.8];
const NEVE = 'wtT'; const GELO = 'iIJ'; const COURO = 'wTИ'; const CHIFRE = 'ИЙЦ'; const PELICA = 'ΓΔΛ'; const PALHA = 'ικλ'; const CASCA = 'ФБД';
const misto = (a, b, k) => a + (b - a) * k;
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
/** Uma forma cortada por uma condição: pinta só onde "vale(x, y)". */
const corte = (forma, vale) => Object.assign((x, y) => { const v = forma(x, y); return v === null || !vale(x, y) ? null : v; }, { caixa: forma.caixa });

// ---------------------------------------------------------------- Filhote

/**
 * Uma bola com asas. acende: a barriga brilha antes do sopro; sopra: a cabeça vai à frente e a barriga murcha;
 * senta: caiu na neve, 1 ou 2 para a cabeça tonta de um lado ou do outro; dorme: enrolado no próprio rabo.
 */
function filhote(f, { acende = 0, sopra = 0, senta = 0, dorme = 0, morte = 0 } = {}) {
  const t = new Tela(56, 48); const baixo = senta || dorme;
  const x = 25 - acende * 2 + sopra * 2; const y = dorme ? 33.8 : senta ? 33.4 : 26 + sin(f) * 1.8; const infla = acende * 1.8 - sopra * 1.2; const bravo = acende || sopra;
  const bate = baixo ? (senta ? -0.9 : -1.1) : cos(f);
  const asa = (s) => { // três dedos curtos: bate depressa para erguer tanto corpo
    const o = [x - 2.4 + s * 2.4, y - 5]; const p = [o[0] - 5 - s, o[1] - 4 - bate * 3.4]; const dedo = (a, l) => [p[0] - cos(a) * l, p[1] - sin(a) * l];
    const [a, b, c] = [dedo(0.95 + bate * 0.45, 9.6), dedo(0.05 + bate * 0.5, 10.6), dedo(-0.85 + bate * 0.4, 9.6)]; const m = (u, v) => [misto((u[0] + v[0]) / 2, p[0], 0.3), misto((u[1] + v[1]) / 2, p[1], 0.3)];
    t.parte(poligono([o, p, a, m(a, b), b, m(b, c), c, [o[0] - 1, o[1] + 5]], (px, py) => (py < p[1] + 1 ? 1 : 0)), s > 0 ? 'ЭЦЦ' : 'ЩЭЦ', { tinta: 'K' });
    for (const d of [a, b, c]) t.parte(capsula(p, d, 0.9, 0.5), s > 0 ? 'ЙЦЦ' : CHIFRE); t.parte(capsula(o, p, 1.7, 1.2), s > 0 ? 'TИЙ' : COURO, { tinta: 'K' });
  };
  asa(1);
  // Rabo, com a pontinha de gelo. Dormindo, ele descansa na neve
  const cauda = dorme ? [[x - 7, y + 6], [x - 12, y + 8], [x - 16, y + 6.4], [x - 18.6, y + 2.4]] : [[x - 7, y + 4], [x - 11.4, y + 6 + sin(f - 1) * 1.4], [x - 15, y + 4.4 + sin(f - 1.6) * 2.4], [x - 17, y + 0.6 + sin(f - 2.2) * 3]];
  const rabo = () => { const u = cauda[3]; const g = Math.atan2(u[1] - cauda[2][1], u[0] - cauda[2][0]); for (const a of [-0.8, 0.8]) t.parte(poligono([[u[0] + sin(g) * 1.6, u[1] - cos(g) * 1.6], [u[0] + cos(g + a) * 6, u[1] + sin(g + a) * 6], [u[0] - sin(g) * 1.6, u[1] + cos(g) * 1.6]], 1), GELO, { tinta: 'K' }); for (let i = 2; i >= 0; i--) t.parte(capsula(cauda[i], cauda[i + 1], 4 - i * 0.9, 3.1 - i * 0.9), COURO, { tinta: 'K', cortes: [0.1, -0.5] }); };
  rabo();
  // Patinhas
  const pata = (dx, dy, longe) => { const p = senta ? [x + 8 + dx * 0.4, y + 8 - (longe ? 1.6 : 0)] : [x + dx + (baixo ? 2 : -1), y + dy + (baixo ? 0 : sin(f + dx) * 0.8)]; t.parte(elipse(p[0], p[1], senta ? 2.6 : 3, senta ? 3.2 : 2.3), longe ? 'TИЙ' : COURO, { tinta: 'K' }); t.ponto(p[0] + 2.4, p[1], 'Й'); t.ponto(p[0] + 1.6, p[1] + 1.4, 'Й'); };
  if (!dorme) { pata(5, 9.4, true); pata(-3, 9.6, false); }
  t.parte(elipse(x + 0.4, y + 1, 10.6 + infla, 10.2 + infla * 0.8), COURO, { tinta: 'K', cortes: [0.12, -0.5] });
  for (const [dx, dy] of [[-8, -4.6], [-4.4, -7.8]]) t.parte(poligono([[x + dx - 2, y + dy + 2], [x + dx - 2.6, y + dy - 3], [x + dx + 2.4, y + dy]], 0), CHIFRE, { tinta: 'K' });
  // A barriga é um lampião: apagada é gelo fosco; acesa, dá para ver de longe
  const lume = acende > 0.6 ? 'wwA' : acende ? 'wAa' : sopra ? 'Aaa' : 'ФЧШ';
  if (acende) t.parte(elipse(x + 3.4, y + 3, 8.6 + infla, 7.4 + infla), 'aaa');
  t.parte(elipse(x + 3.6, y + 3.2, 6.6 + infla * 0.8, 5.8 + infla * 0.8), lume, { cortes: [-0.1, -0.7] });
  if (!bravo) for (const d of [-2, 1, 4]) t.parte(capsula([x + 0.4, y + 2 + d], [x + 8, y + 2.4 + d], 0.5), 'ЧЧЧ');
  // Cabeça grande demais
  const tomba = senta ? (senta === 1 ? -1.6 : 1.8) : 0;
  const hx = x + (dorme ? 12 : 8.6) + sopra * 2.4 - acende * 1.6 + tomba; const hy = y + (dorme ? 1.6 : -8) - acende * 1.4 + sopra * 2 + (senta ? 1 : 0) + (baixo ? 0 : cos(f) * 0.6);
  for (const s of [1, -1]) { t.parte(capsula([hx - 3 + s, hy - 4.6], [hx - 9 + s * 2.4, hy - 9.6], 2.2, 0.7), s > 0 ? 'ЙЦЦ' : CHIFRE, { tinta: 'K' }); }
  t.parte(elipse(hx, hy, 8.2, 7.6), COURO, { tinta: 'K', cortes: [0.1, -0.5] });
  const abre = sopra * 3.4 + (senta ? 1 : 0);
  if (abre) { t.parte(capsula([hx + 4, hy + 4.6 + abre * 0.5], [hx + 9, hy + 4 + abre], 2.4, 1.6), 'TИЙ', { tinta: 'K' }); t.parte(elipse(hx + 7, hy + 3.4 + abre * 0.4, 3.4, 1 + abre * 0.5), sopra ? 'wAa' : 'pSS'); }
  t.parte(capsula([hx + 3, hy + 1.6], [hx + 7.8, hy + 2], 4.2, 3.4), COURO, { tinta: 'И', cortes: [0.1, -0.5] });
  if (!dorme) t.parte(poligono([[hx - 6, hy + 1], [hx - 11.4, hy + 0.6], [hx - 6.4, hy + 4.6]], 0), CHIFRE, { tinta: 'K' });
  t.ponto(hx + 9.6, hy + 0.6, 'K'); if (!abre) for (const d of [5, 6, 7, 8]) t.ponto(hx + d, hy + 4, 'Й'); if (abre) for (const d of [6, 9]) t.ponto(hx + d, hy + 3.8, 'w');
  if (dorme) { for (const [a, b] of [[-0.4, -1], [0.6, 0], [1.6, 0.6], [2.6, 0.6], [3.6, 0], [4.6, -1]]) t.ponto(hx + a, hy + b, 'K'); t.parte(capsula([hx + 4.4, hy + 3.4], [hx + 9, hy + 3], 0.5), 'ЙЙЙ'); }
  else if (senta) for (const k of [-1.5, -0.5, 0.5, 1.5]) { t.ponto(hx + 2.4 + k, hy - 1 + k, 'K'); t.ponto(hx + 2.4 + k, hy - 1 - k, 'K'); }
  else { t.parte(elipse(hx + 2.4, hy - 1, 2.6, 2.8), 'KKK'); t.parte(elipse(hx + 2.8, hy - 0.6, 1.8, 2), bravo ? '444' : 'yyy'); t.ponto(hx + 3, hy - 1, 'K'); t.ponto(hx + 3, hy, 'K'); t.ponto(hx + 1.6, hy - 2, 'w'); if (bravo) t.parte(capsula([hx - 0.4, hy - 4.6], [hx + 5.4, hy - 2.8], 1.2), 'TИЙ'); }
  if (dorme) pata(-4, 9.4, false);
  asa(-1);
  (morte > 0 ? t.desfazer(morte, 8) : t).contornar();
  if (sopra) for (let i = 0; i < 5; i++) t.parte(elipse(hx + 11.6 + i * 1.7, hy + 5 + i * 0.7 + sin(i * 2 + sopra * 3 + f) * (0.6 + i * 0.4), 1.8, 1.3), i % 2 ? 'wiI' : 'AiI');
  if (senta) for (let i = 0; i < 7; i++) t.parte(elipse(x - 11 + i * 4.2, 44.6 - (i % 2), 2.6, 1.5), NEVE);
  return t.m;
}

// ---------------------------------------------------------------- Cultista

/** Capuz de pele e máscara de casca de ovo. ajoelha: um joelho no chão; ergue: as mãos no alto, com a luz entre elas; conclui: os braços se abrem. */
function cultista(f, { ajoelha = 0, ergue = 0, conclui = 0, morte = 0 } = {}) {
  const t = new Tela(58, 60); const chao = 55; const reza = ajoelha || ergue; const parado = reza || conclui;
  const x = 27; const y = 38 + (parado ? 0 : abs(cos(f)) * 1.2) + (reza ? 6 : 0) - conclui; const vai = parado ? 0 : sin(f);
  // Manto comprido, com a barra de pelo. De joelhos, ele se espalha na neve
  const barra = chao - 1; const larga = reza ? 14 : 10.4;
  const manto = (px, py) => { const k = (py - y + 9) / (barra - y + 9); if (k < 0 || k > 1) return null; const eixo = x + vai * k * k * 2.4 - (reza ? k * 1.6 : 0); const u = (px - eixo) / misto(6, larga, k ** 1.3); return abs(u) > 1 ? null : -u * 0.7 + sin(px * 1.1 - k * 2) * 0.3; };
  t.parte(manto, 'ИЙЦ', { tinta: 'K', cortes: [0.3, -0.3] });
  t.parte((px, py) => { const v = manto(px, py); return v === null || py < barra - 4.4 + sin(px * 0.9) * 0.9 ? null : v; }, PELICA, { tinta: 'K', cortes: [0.2, -0.4] });
  t.parte((px, py) => { const v = manto(px, py); return v === null || abs(px - x - 2 - (py - y) * 0.06) > 2.6 || py > barra - 5 ? null : floor(py / 3) % 2 ? 0 : 1; }, 'ДЖЖ', { tinta: 'K' }); // estola de ossinhos
  if (!parado) for (const s of [-1, 1]) t.parte(elipse(x + 1 + s * 4 + vai * s * 3, chao - 0.4 - max(0, cos(f) * s) * 1.4, 3.2, 1.6), 'kkK', { tinta: 'K' });
  // Braços: mangas largas e mãos verde-água, a mesma cor dos fios
  const braco = (s, longe) => {
    const o = [x + 1 + s * 5.4, y - 6];
    const m = ergue ? [x + 3 + s * 6.4, y - 24 - ergue * 2] : conclui ? [x + 2 + s * 17, y - 15] : ajoelha ? [x + 9 + s * 1.6, y + 3] : [x + 3 + s * 6 + vai * s * 1.6, y + 4];
    const j = [(o[0] + m[0]) / 2 + s * (ergue ? 3.4 : 1.6), (o[1] + m[1]) / 2 + (parado && !ajoelha ? 1.6 : 1)];
    t.parte(capsula(o, j, 3, 3.6), longe ? 'ЙЦЦ' : 'ИЙЦ', { tinta: 'K' }); t.parte(capsula(j, [misto(j[0], m[0], 0.7), misto(j[1], m[1], 0.7)], 3.6, 3), longe ? 'ЙЦЦ' : 'ИЙЦ', { tinta: 'K' });
    t.parte(elipse(m[0], m[1], 2.6, 2.6), longe ? 'BDD' : 'WBD', { tinta: 'K' });
  };
  braco(1, true);
  // Ombros de pele
  for (let i = 0; i < 6; i++) t.parte(elipse(x - 7 + i * 3.2, y - 7.6 + abs(i - 2.5) * 0.7, 3.2, 3.4), PELICA, { tinta: i ? null : 'K', cortes: [0.15, -0.5] });
  // Capuz pontudo e a máscara: meia casca de ovo, com a beira quebrada em cima
  const hx = x + 2.4 + (ajoelha && !ergue ? 1.6 : 0); const hy = y - 15 + (ajoelha && !ergue ? 2.4 : 0) - ergue * 0.6;
  t.parte(poligono([[hx - 5, hy - 6], [hx - 9.4 + sin(f) * 0.5, hy - 12.6], [hx + 2, hy - 8.4]], 1), PELICA, { tinta: 'K' });
  t.parte(elipse(hx - 0.8, hy - 0.4, 9.4, 9.6), PELICA, { tinta: 'K', cortes: [0.3, -0.35] });
  for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.62; t.parte(elipse(hx + 1.4 + cos(a) * 7, hy + 0.8 + sin(a) * 7.6, 2.2, 2.2), NEVE, { cortes: [0.1, -0.5] }); } // debrum
  t.parte(elipse(hx + 1.8, hy + 1, 6.2, 7), 'XXX');
  t.parte(corte(elipse(hx + 2, hy + 1.6, 5.6, 6.8), (px, py) => py > hy - 3.4 + abs(((px * 0.7) % 2) - 1) * 2.4), CASCA, { tinta: 'K', cortes: [0, -0.62] });
  for (const [d, r] of [[0.2, 1.5], [4.6, 1.3]]) { t.parte(elipse(hx + d, hy + 1, r + 0.2, 2.2), 'KKK'); t.ponto(hx + d, hy + 0.6, parado ? 'W' : 'B'); t.ponto(hx + d, hy + 1.6, 'B'); if (parado) t.ponto(hx + d - 0.8, hy + 1.2, 'W'); }
  for (const [a, b] of [[3.4, 4], [2.8, 5], [3.4, 6], [2.8, 7]]) t.ponto(hx + a, hy + b, 'Ж'); // trinca da casca
  braco(-1, false);
  (morte > 0 ? t.desfazer(morte, 11) : t).contornar();
  // A luz do rito: sem contorno
  const luz = ergue ? [x + 3, y - 27 - ergue * 2, 3.4 + ergue] : null;
  if (luz) { t.parte(elipse(luz[0], luz[1], luz[2] + 1.6, luz[2] + 1.6), 'DDD'); t.parte(elipse(...luz.slice(0, 2), luz[2], luz[2]), 'wWB', { cortes: [0.1, -0.6] }); for (let i = 0; i < 5; i++) { const a = f + i * 1.26; t.ponto(luz[0] + cos(a) * (luz[2] + 4), luz[1] + sin(a) * (luz[2] + 3), i % 2 ? 'W' : 'B'); } }
  if (conclui) for (let i = 0; i < 10; i++) { const a = PI + (i / 9) * PI; const p = [x + 2 + cos(a) * 22, y - 14 + sin(a) * 14]; for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) t.ponto(p[0] + u, p[1] + v, u || v ? 'B' : 'w'); }
  return t.m;
}

const BICHOS = {
  filhote: { pintar: filhote, anda: 8, chao: [26, 45, 9], ataque: [{ acende: 0.5 }, { acende: 1 }, { sopra: 1 }, { sopra: 0.9 }, { senta: 1 }, { senta: 2 }, { dorme: 1 }], morte: DESFAZ },
  cultista: { pintar: cultista, anda: 8, chao: [27, 56, 11], ataque: [{ ajoelha: 1 }, { ajoelha: 1, ergue: 0.6 }, { ajoelha: 1, ergue: 1 }, { conclui: 1 }], morte: DESFAZ },
};
export const bichosDoNinho = () => montarQuadros(BICHOS);

// ---------------------------------------------------------------- O ninho

/** Um ovo com escamas em baixo-relevo e neve no topo. */
function ovo(t, [x, y], l, a, giro) {
  const c = cos(giro); const s = sin(giro);
  t.parte(Object.assign((px, py) => {
    const u = ((px - x) * c + (py - y) * s) / l; const v = (-(px - x) * s + (py - y) * c) / a; const e = v < 0 ? 1 + v * 0.18 : 1; // mais fino em cima
    if ((u / e) ** 2 + v * v > 1) return null;
    const luz = -(u * 0.55) - v * 0.75; const q = floor((v + 1) * 5); const w = ((u / e + 1) * 3 + (q % 2) * 0.5) % 1;
    return abs(w - 0.5) < 0.2 && ((v + 1) * 5) % 1 > 0.55 ? luz - 0.55 : luz;
  }, { caixa: [x - max(l, a), y - max(l, a), x + max(l, a), y + max(l, a)] }), 'ФЧШ', { tinta: 'K', cortes: [0.25, -0.35] });
  t.parte(corte(elipse(x + s * a * 0.62, y - c * a * 0.72, l * 0.62, a * 0.24, giro), (px, py) => py < y - a * 0.44 + sin(px) * 0.8), NEVE);
}

/** Três ovos numa roda de galhos trançados. O meio fica livre: é o lugar do bloco. */
function ovos() {
  const t = new Tela(150, 70); const [cx, cy] = [75, 44];
  const anel = (k) => (x, y) => hypot((x - cx) / (68 * k), (y - cy) / (21 * k));
  const fora = anel(1); const dentro = anel(0.74);
  const galho = (a, r, l, cor, tinta = 'K') => { const p = [cx + cos(a) * 68 * r, cy + sin(a) * 21 * r]; const g = a + PI / 2 + (acaso(a * 31) - 0.5) * 0.7; const v = [cos(g) * l, sin(g) * l * 0.42]; t.parte(capsula([p[0] - v[0], p[1] - v[1]], [p[0] + v[0], p[1] + v[1] - acaso(a * 7) * 2], 1.9, 0.9), cor, { tinta }); };
  t.parte((x, y) => (fora(x, y) < 1 ? (y < cy ? -1 : 0) : null), 'λNk', { tinta: 'K' });
  for (let i = 0; i < 26; i++) { const a = PI + (i / 25) * PI; galho(a, 0.95 - (i % 3) * 0.08, 8 + acaso(i) * 5, i % 3 ? 'κλN' : PALHA); } // aro de trás
  t.parte((x, y) => { const d = dentro(x, y); return d < 1 ? (acaso(floor(x / 3) + floor(y / 2) * 17) > 0.62 ? 0 : -1) : null; }, 'κNk', { tinta: 'K' }); // o fundo de palha
  for (let i = 0; i < 22; i++) { const p = [cx + (acaso(i) - 0.5) * 84, cy + (acaso(i + 40) - 0.5) * 18]; t.parte(capsula(p, [p[0] + 6 + acaso(i + 9) * 5, p[1] + (acaso(i + 3) - 0.5) * 4], 0.6), i % 2 ? 'κκκ' : 'ιιι'); }
  ovo(t, [31, 30], 13.4, 18, -0.16); ovo(t, [120, 32], 12.6, 17, 0.2); ovo(t, [50, 22], 11.4, 15.4, 0.06);
  t.parte(elipse(cx, 43, 25, 7), 'ЧШЩ', { tinta: 'Э', cortes: [0.2, -0.4] }); // gelo que escorreu do bloco
  for (let i = 0; i < 30; i++) { const a = (i / 29) * PI; galho(a, 0.98 - (i % 3) * 0.08, 8 + acaso(i + 50) * 5, i % 4 === 0 ? 'ДЖk' : i % 3 ? 'κλN' : PALHA); } // aro da frente, que segura os ovos
  for (const [x, y, l, g] of [[22, 58, 12, -0.3], [128, 57, 11, 0.35]]) { // ossos de quem veio olhar
    const v = [cos(g) * l, sin(g) * l]; for (const s of [-1, 1]) for (const e of [-1.6, 1.6]) t.parte(elipse(x + v[0] * s - sin(g) * e, y + v[1] * s + cos(g) * e, 2.3, 2.1), 'БДЖ', { tinta: 'K' }); t.parte(capsula([x - v[0], y - v[1]], [x + v[0], y + v[1]], 1.7), 'БДЖ', { tinta: 'K' });
  }
  t.parte(poligono([[96, 60], [101, 52], [106, 61], [101, 65]], (x) => (x < 101 ? 1 : 0)), 'wTИ', { tinta: 'K' }); // escama perdida
  t.contornar();
  for (let i = 0; i < 16; i++) { const a = 0.2 + i * 0.41; const p = [cx + cos(a) * 66, cy + sin(a) * 20 - 1.4]; t.parte(elipse(p[0], p[1], 3 + acaso(i) * 2.6, 1.5), NEVE); }
  return t.m;
}

/** Quem dorme no gelo: de perfil, abraçado aos joelhos, com a cabeça baixa e sem rosto. O pano vermelho parou no meio do voo. */
function vulto(t, perto) {
  const corpo = perto ? 'ЩЭЦ' : 'ЭЭЦ'; const linha = { tinta: 'Ц', cortes: [0.2, -0.45] };
  t.parte(capsula([17, 27], [12, 23], 1.7, 1.3), 'rrR'); t.parte(capsula([12, 23], [10, 27], 1.3, 0.8), 'rRR'); // a ponta do pano, solta para trás
  t.parte(capsula([17, 41], [18, 30], 6.4, 5), corpo, linha); // costas curvadas
  t.parte(capsula([18, 43], [29, 34], 4, 3.2), corpo, linha); // coxa
  t.parte(capsula([29, 34], [27, 44], 3, 2.4), corpo, linha); t.parte(capsula([27, 45.4], [31, 45.6], 1.9), corpo, linha); // canela e pé
  t.parte(elipse(24, 25, 6, 5.8), corpo, linha); // cabeça sobre os joelhos
  t.parte(poligono([[18, 24], [20, 18.6], [25, 18], [30, 22], [26, 24], [22, 28], [18.4, 28]], 0), 'ЦЦЦ'); // cabelo
  t.parte(capsula([17, 29.4], [22, 31], 1.9), 'rRR'); // o pano no pescoço
  t.parte(capsula([18, 34], [30, 37.6], 2.3, 1.9), corpo, linha); // o braço em volta das pernas
}

/** Bloco de gelo: 0 inteiro, 1 e 2 trincado, com mais luz a cada vez, 3 aberto e vazio. */
function blocoDeGelo(q) {
  const t = new Tela(44, 56); const base = 53;
  const contorno = [[4, 50], [3, 27], [7, 12], [16, 3], [28, 2], [37, 11], [41, 26], [40, 50], [30, 53], [13, 53]];
  if (q === 3) { // a concha que sobrou: paredes baixas e pontudas, com o vão no meio
    t.parte(poligono([[4, 50], [3, 34], [8, 24], [12, 35], [17, 29], [22, 38], [28, 30], [33, 36], [38, 22], [41, 32], [40, 50], [30, 53], [13, 53]], (x, y) => (y > 47 ? -1 : 0)), 'IJЭ', { tinta: 'K' });
    t.parte(elipse(22, 44, 13.4, 5), 'ЭЭЦ', { tinta: 'K' }); t.parte(elipse(22, 45.4, 10, 2.8), 'ЩЭЭ'); // onde alguém dormia
    t.parte(poligono([[4, 50], [3, 34], [8, 24], [12, 35], [11, 45], [14, 52]], (x) => (x < 7 ? 1 : 0)), GELO, { tinta: 'K' }); t.parte(poligono([[40, 50], [41, 32], [38, 22], [33, 36], [33, 45], [30, 52]], (x) => (x > 38 ? -1 : 0)), GELO, { tinta: 'K' });
    t.parte(poligono([[12, 48], [16, 46], [22, 49], [28, 46], [33, 48], [31, 53], [13, 53]], (x, y) => (y < 49 ? 1 : 0)), GELO, { tinta: 'K' });
    t.parte(capsula([6, 32], [6, 44], 0.8), 'www');
  } else {
    t.parte(poligono(contorno, (x, y) => (x < 8 || y < 8 - (x - 20) * 0.1 ? 1 : x > 36 || y > 49 ? -1 : 0)), 'iIJ', { tinta: 'K' });
    t.parte(elipse(22, 31, 14.6, 18.6), q > 1 ? 'iII' : 'III'); t.parte(elipse(22, 32, 12, 15.6), q ? 'iii' : 'iIJ', { cortes: [-0.2, -0.9] }); // a luz de dentro
    vulto(t, q > 1);
    // Reflexos do lado de fora, por cima de quem dorme
    for (const [a, b, r] of [[[9, 20], [16, 8], 1.4], [[8, 30], [10, 25], 1], [[33, 44], [37, 34], 0.9]]) t.parte(capsula(a, b, r, 0.5), 'www');
    for (const [a, b] of [[[7, 12], [13, 17]], [[13, 17], [28, 2]], [[37, 11], [31, 17]], [[31, 17], [28, 2]], [[40, 50], [35, 44]]]) t.parte(capsula(a, b, 0.5), 'iii'); // arestas
    const trincas = [[[28, 3], [25, 11], [30, 18], [34, 27]], [[30, 18], [38, 22]], [[25, 11], [17, 14], [12, 19]], [[4, 40], [9, 38], [11, 46], [17, 49]], [[34, 27], [36, 35], [33, 44], [36, 52]], [[36, 35], [41, 37]], [[12, 19], [7, 28], [10, 36]]];
    if (q) for (const caminho of trincas.slice(0, q === 1 ? 3 : 7)) for (let i = 1; i < caminho.length; i++) { t.parte(capsula([caminho[i - 1][0] + 1, caminho[i - 1][1]], [caminho[i][0] + 1, caminho[i][1]], q > 1 ? 1 : 0.7), 'www'); t.parte(capsula(caminho[i - 1], caminho[i], 0.5), 'ЭЭЭ'); }
  }
  t.contornar();
  t.parte((x, y) => (y > base - 1.4 - sin(x * 0.7) * 1.2 - abs(sin(x * 0.23)) * 1.8 && y < 55.6 - ((x - 22) / 21) ** 4 * 4 && abs(x - 22) < 21 ? (y < base - 1 ? 1 : 0) : null), NEVE); // neve no pé
  return t.m;
}

function cacosDoBloco(q) {
  const t = new Tela(44, 56); const k = [0.25, 0.6, 1][q];
  for (let i = 0; i < 12; i++) {
    const a = -PI * (0.02 + (i / 11) * 0.96); const d = 8 + k * (8 + (i % 3) * 3.4); const c = [22 + cos(a) * d, 32 + sin(a) * d * 1.15 + k * k * 9]; const r = (5 - (i % 3)) * (1.1 - k * 0.55); const g = i + k * 3;
    t.parte(poligono([0, 2.2, 4.1].map((u, j) => [c[0] + cos(g + u) * r * (j ? 1 : 1.5), c[1] + sin(g + u) * r * (j ? 1 : 1.5)]), i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : -1), 'wiI', { tinta: 'J' });
  }
  for (let i = 0; i < 12; i++) { const a = i * 2.4; t.ponto(22 + cos(a) * (10 + k * 11), 30 + sin(a) * (10 + k * 14), i % 2 ? 'w' : 'A'); }
  return t.m;
}

// ---------------------------------------------------------------- Quem estava no gelo, já no quente

const ROSTO = linhas(`
....ииииии....
..иишииийии...
.ишшииииийии..
.ишииииииийий.
иииииииийиийий
иииийиииййийий
иийийийsйsийsй
ийиийиssssйsss
ийийssssssssss
йиийsKssssKsss
.йийssKKKKssps
..ййpsssssspp.`);

/** Dorme de lado, com a cabeça na almofada. O pano vermelho e o cobertor cobrem metade do rosto. "sobe": a respiração. */
function dorminhoco(sobe) {
  const t = new Tela(72, 40); const chao = 37;
  t.parte(capsula([48, 30], [66, 31], 6, 5.4), 'БДЖ', { tinta: 'K', cortes: [0.2, -0.5] }); // almofada
  t.parte(capsula([49, 27], [63, 28], 0.6), 'ФФФ');
  // Corpo encolhido sob o cobertor grosso de xadrez
  const alto = (x) => { const k = (x - 3) / 48; return k < 0 || k > 1 ? null : chao - (6 + sin(min(1, k * 1.9) * PI * 0.5) * 9 + sin(k * PI) * 3.4 + max(0, sin((k - 0.12) * 5.4)) * 3) - sobe * sin(k * PI) * 1.6; };
  t.parte((x, y) => { const a = alto(x); if (a === null || y < a || y > chao) return null; const q = (floor(x / 6) + floor((y + x * 0.2) / 6)) % 2; const v = y < a + 3 ? 1 : y > chao - 4 ? -1 : 0; return q ? v : v - 1 < -1 ? -1 : v - 1; }, 'θμν', { tinta: 'K', cortes: [0.4, -0.4] });
  for (const u of [[14, 5], [27, 3], [38, 6]]) t.parte(capsula([u[0], alto(u[0]) + 5], [u[0] + u[1], chao - 5], 0.6), 'ννν'); // dobras
  t.parte((x, y) => { const a = alto(x); return a === null || y < chao - 2 || y > chao + 0.6 ? null : floor(x) % 2 ? 0 : 1; }, 'ФБД', { tinta: 'K' }); // franja
  // Cabeça
  t.carimbar(ROSTO, 48, 15 - sobe * 0.6, { tinta: 'K' });
  // O pano, até o nariz, e a beira do cobertor por cima
  t.parte(poligono([[44, 24 - sobe], [50, 24.4 - sobe], [57, 26 - sobe * 0.6], [63, 25.4], [64, 29], [57, 32], [46, 33]], (x, y) => (y < 26.6 - sobe ? 1 : y > 30 ? -1 : 0)), 'qrR', { tinta: 'K' });
  t.parte(capsula([48, 27.4 - sobe], [60, 28.6], 0.6), 'RRR');
  t.parte(poligono([[38, 25 - sobe * 1.4], [46, 26 - sobe], [54, 31], [57, 37.4], [36, 37.4]], (x, y) => (y < 29 - sobe + (x - 40) * 0.3 ? 1 : 0)), 'θμν', { tinta: 'K' });
  t.parte(capsula([39, 26 - sobe * 1.4], [54, 32], 1.4), 'ФБД', { tinta: 'K' });
  return sombrear(t.contornar().m, 34, chao + 0.6, 33, 2.2);
}

/** O que a cena cria em qualquer andar: fica na folha principal. */
export function pecasDoNinho() {
  const d = { ninho_ovos: ovos(), ninho_setsu_0: dorminhoco(0), ninho_setsu_1: dorminhoco(1) };
  for (let i = 0; i < 4; i++) d[`ninho_bloco_${i}`] = blocoDeGelo(i);
  for (let i = 0; i < 3; i++) d[`ninho_bloco_m${i}`] = cacosDoBloco(i);
  return d;
}
