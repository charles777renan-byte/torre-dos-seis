// A Forja, andares 9 e 10: Kobold, Barril Vivo e o vagonete nas Minas; Salamandra, Slime de Magma e Magminha no Rio de Lava; e os enfeites do chão dos dois.
// Os bichos nascem em duas folhas à parte, "minas" e "rio" (ver folhas.js). Os efeitos e a bigorna são texturas soltas: ver efeitosDaForja.js.
//
// QUADROS (textura 'arte'). Todos olham para a direita. "Pé" é a linha do chão no quadro; "sobe" é o que a ficha usa para o pé cair no lugar certo.
// Todo quadro de bicho tem a versão de elite com "_e" no fim, menos os de sombra (_s). A ficha só pede os do visual(); as poses com nome são pedidas por quem cuida do bicho.
//
// | Bicho (tela, pé, sobe)          | visual()                  | Poses com nome                                                                              |
// | kobold 56x60, pé 53, sobe 9     | visual('kobold', 8, 3)    | kobold_cava_0..3 (entra no chão), kobold_salta_0..3 (0 rompe a terra, 1 e 2 no ar sem sombra, |
// |                                 |                           | 3 pousa; o desenho não sobe sozinho: use e.altura), kobold_tonto_0..2 (sentado, cabeça de lado a lado) |
// |   debaixo da terra, mesma tela  |                           | kobold_montinho_0..5 (correndo para a direita, vela de fora), kobold_cova_0..3 (aberta até quase sumir; sem _e) |
// | barril 52x54, pé 47, sobe 5     | visual('barril', 8)       | barril_aceso_<pavio 0 a 3>_<passo 0 a 3> (pavio 0 comprido, 3 no fim), barril_rola_0..3 (chutado, uma volta, sem sombra) |
// | salamandra 64x46, pé 39, sobe 0 | visual('salamandra', 8)   | salamandra_fogo_0..7 (o mesmo passo com a cauda no chão: troque sem mudar a fase)            |
// | magma 48x48, pé 42, sobe 3      | visual('magma', 8, 3)     | magma_parte_0..3 (72x48, parte-se em dois: nas pontas do último nascem as magminhas, a 18 px do meio) |
// | magminha 32x32, pé 27, sobe 0   | visual('magminha', 6)     |                                                                                             |
// | vagonete 72x54, pé 47           | (cena, sem _e)            | vagonete_0..3 (cheio de cristais). As rodas giram um raio a cada 4 quadros |
//
// ENFEITES (na folha do andar deles, "chao_" na frente; quem os escolhe é enfeites.js): picareta, lampiao, escora, carrinhoTombado, cristaisDaMina; basaltoQuebrado, cranioDeLagarto, pedraComBrasa.
//
// TEXTURAS SOLTAS (efeitosDaForja.js; quadros numerados a partir do 0). Existem do começo da partida em diante, não no título:
// | barril_explode 7 quadros 128x128 | raio 52 no quadro 2, depois rompe                                                                       |
// | bigorna 9 quadros 64x64          | pé na linha 56. 0 a 3 parada, 4 a 7 acesa, 8 usada                                                          |
// | bigorna_anel 6 quadros 96x72     | anel de brasas no chão, raio 40 por 28, centro no meio; repete                                             |
// | tempera_faisca 4 quadros 13x13   | 0 a 2 acesa (repete), 3 apagada                                                                         |
// | tempera_pes 4 quadros 48x24      | brilho no chão sob os pés, centro no meio; repete                                                        |
//
// ÍCONES: icone_bigorna, icone_tempera (16x16 mais o contorno, como todos os outros).
import { Tela, capsula, contornado, elipse, poligono, sombrear, trocarCores, TAU } from './boneco.js';
import { montarQuadros } from './ruinas.js';

const { sin, cos, abs, floor, max, min, sqrt, hypot, PI } = Math;
const misto = (a, b, k) => a + (b - a) * k;
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;
const DESFAZ = [0.12, 0.35, 0.58, 0.8];
const COURO = 'ժիլ'; const COURO_LONGE = 'իլ0'; const VENTRE = 'П8ժ'; const LATAO = 'հձղ';
// No bando, o que separa um kobold do outro é a cabeça: rosto e aba claros, copa e corpo um tom abaixo.
const ROSTO = 'Пժի'; const ABA = 'հհձ'; const COPA = 'ձղ9'; const LOMBO = 'իլ0'; const GARRA = 'БДЖ'; const TERRA = 'ΓΔΛ';
const FERRO = 'φχψ'; const ROCHA = 'զէը'; const CARA = 'αզէ'; const MADEIRA = 'ικλ'; const TINTO = { tinta: 'K' };
/** Uma forma cortada por uma condição: pinta só onde "vale(x, y)". */
const corte = (forma, vale) => Object.assign((x, y) => { const v = forma(x, y); return v === null || !vale(x, y) ? null : v; }, { caixa: forma.caixa });
/** Põe a origem em o e gira: em(u, v) */
const eixos = (o, g) => (u, v) => [o[0] + u * cos(g) - v * sin(g), o[1] + u * sin(g) + v * cos(g)];
const acabar = (t, morte, semente) => (morte > 0 ? t.desfazer(morte, semente) : t).contornar().m;

/** Chama em gota: larga embaixo, ponta que deita para o lado de "vento". Do miolo claro para a beira laranja. */
function chama(t, [x, y], alto, largo, vento = 0, tinta = 'K') {
  t.parte(Object.assign((px, py) => {
    const k = (y - py) / alto; if (k < 0 || k > 1) return null;
    const m = largo * sqrt(min(1, k * 4 + 0.2)) * (1 - k) ** 0.75; const u = abs(px - x - vento * k * k);
    if (u > m && u > 0.5) return null;
    return u < m * 0.55 && k < 0.5 ? 'ա' : u < m * 0.85 && k < 0.78 ? 'բ' : 'գ';
  }, { caixa: [x - largo - abs(vento) - 1, y - alto - 1, x + largo + abs(vento) + 1, y + 1] }), 'աբգ', { tinta });
}
const torrao = (t, x, y, r) => t.parte(elipse(x, y, r, r * 0.84), TERRA, TINTO);

// ---------------------------------------------------------------- Kobold

/** Capacete de latão com a vela. "o" é o centro da aba; g é a inclinação. apagada: só um fio de fumaça. */
function capacete(t, o, g, vento, apagada = false) {
  const em = eixos(o, g);
  t.parte(capsula(em(0, -4), em(0, -7.4), 1.7, 1.6), 'wБД', { tinta: 'K', cortes: [0.1, -0.5] });
  if (apagada) for (const [u, v] of [[0, -10], [1, -11], [1, -12], [0, -13], [-1, -14]]) t.ponto(...em(u + vento, v), 'β'); else chama(t, em(0, -8.6), 8.6, 3, vento);
  t.parte(corte(elipse(...em(0, 0), 6.2, 5.2, g), (x, y) => -(x - o[0]) * sin(g) + (y - o[1]) * cos(g) < 0.4), COPA, { tinta: 'K', cortes: [0.3, -0.35] });
  t.parte(capsula(em(-6.4, 0.3), em(7.2, 0.3), 1), ABA, { tinta: 'K', cortes: [0, -0.8] }); // aba
  t.parte(capsula(em(-3, -2.6), em(-1.8, -3.6), 0.7), 'հհհ');
}

/** Mão de cavar: uma pá de couro com três garras. dir: para onde as garras apontam. */
function manzorra(t, m, dir, longe, aberta = 0) {
  const r = 3 + aberta * 0.4; const abre = 0.5 + aberta * 0.3;
  for (const d of [-1, 0, 1]) {
    const a = dir + d * abre; const b = [m[0] + cos(a) * (r - 1), m[1] + sin(a) * (r - 1)]; const l = 3 + aberta * 2;
    t.parte(capsula(b, [b[0] + cos(a) * l, b[1] + sin(a) * l], 1.2, 0.6), longe ? 'ДЖЖ' : 'wБД', TINTO);
  }
  t.parte(elipse(m[0], m[1], r + 0.4, r), longe ? COURO_LONGE : COURO, TINTO);
}

const CHAO_K = 53;
/** O lugar de cada junta em cada pose. As mãos andam na altura do peito, longe das pernas: é o que deixa o passo à vista. */
function poseDoKobold(f, { cava, salta, tonto, garra }) {
  const c = CHAO_K; const s = sin(f);
  if (cava === 0) return { x: 25, y: c - 10.4, g: 0.05, cab: [3, -9], per: [c - 1.5, c - 1.5], mp: [-11, -8.6, -2.3], ml: [12, -9.4, -0.9], abre: 1, rabo: -2 }; // ergue as pás
  if (cava === 1) return { x: 22, y: c - 11, g: 0.7, cab: [9, -4.6], per: [c - 1.5, c - 1.5], mp: [14, 7, 1.3], ml: [18, 7, 1.1], abre: 0.4, rabo: -5, jorra: 1 };
  if (cava === 2) return { x: 24, y: c - 3, g: 0.6, cab: [6, -7], per: null, mp: [12, 1, 1.4], ml: [15, 0, 1.2], abre: 0, rabo: -8, monte: 5, jorra: 0.6 };
  if (cava === 3) return { x: 26, y: c + 5, g: 0.2, cab: [1, -9], per: null, mp: null, ml: null, rabo: null, monte: 9 };
  if (salta === 0) return { x: 26, y: c - 5, g: 0, cab: [1.6, -8], per: null, mp: [-8, -14, -2], ml: [11.4, -14.6, -1.1], abre: 1, rabo: null, monte: 4, jorra: 1, boca: 1 }; // rompe a terra
  if (salta === 1) return { x: 26, y: c - 19, g: -0.1, cab: [2, -8.6], pes: [[-6, 11], [3, 13]], mp: [-12, -2, PI + 0.7], ml: [13, -3.6, -0.7], abre: 1, rabo: 5, boca: 1 };
  if (salta === 2) return { x: 24, y: c - 17, g: 0.34, cab: [5, -7.4], pes: [[-10, 8], [-4, 12]], mp: [9, 4.6, 0.7], ml: [14.6, 1, 0.5], abre: 1, rabo: -3, boca: 1 }; // desce com as garras na frente
  if (salta === 3) return { x: 23, y: c - 8.6, g: 0.4, cab: [6.4, -6.4], per: [c - 1.5, c - 1.5], mp: [11.4, 5, 1], ml: [16, 4, 0.8], abre: 0.6, rabo: -6, poeira: 1, boca: 1 };
  if (tonto !== undefined) return { x: 25, y: c - 7.6, g: -0.1, cab: [1.6 + (tonto - 1) * 2.6, -8.6 + abs(tonto - 1) * 0.8], gc: (tonto - 1) * 0.2, senta: 1, mp: [-7, 5.6, 2.2], ml: [9, 1.6, 0.9], abre: 0, rabo: 4, tonto: 1 };
  if (garra !== undefined) {
    const p = [{ mp: [2.4, -9, -1.4], ml: [12, -1, 0.6], g: 0.05 }, { mp: [15, -3, 0.2], ml: [8, 2, 0.9], g: 0.36 }, { mp: [12.6, 3.6, 1], ml: [10, 1, 0.8], g: 0.26 }][garra];
    return { x: 24 + (garra ? 1.6 : 0), y: c - 11.6, cab: [4 + (garra ? 1.4 : 0), -8.4], per: [c - 1.5, c - 1.5], abre: 0.8, rabo: -1, boca: garra === 1, ...p };
  }
  return { x: 24, y: c - 12.8 + (1 - abs(cos(f))) * 1.4, g: 0.16, cab: [4, -8.8 + sin(f * 2 + 0.6) * 0.4], anda: 1, mp: [8.6 + s * 1.8, 1.8 - max(0, s) * 0.9, 0.5], ml: [12.6 - s * 1.8, 0.2 - max(0, -s) * 0.9, 0.4], abre: 0, cot: [1.6 + s * 0.8, 2.8], rabo: -2 + cos(f) * 1.4 };
}

function kobold(f, { morte = 0, ...pose } = {}) {
  const t = new Tela(56, 60); const chao = CHAO_K; const p = poseDoKobold(f, pose);
  const { x, y, g } = p; const parado = !p.anda;
  const perna = (s, longe) => {
    const cor = longe ? COURO_LONGE : COURO; const o = [x + s * 1.8 - 1.6, y + 3.4]; let pe; let vira = 0;
    if (p.senta) pe = [x + 10 + s * 1.6, chao - 2.2 - s * 0.8]; else if (p.pes) { pe = [x + p.pes[s > 0 ? 1 : 0][0], y + p.pes[s > 0 ? 1 : 0][1]]; vira = 0.9; }
    else pe = parado ? [o[0] + s * 5.4, chao - 1.5] : [o[0] + 0.6 + sin(f) * s * 6, chao - 1.5 - max(0, cos(f) * s) * 3.8];
    const j = p.senta ? [(o[0] + pe[0]) / 2, pe[1] - 2.6] : [(o[0] + pe[0]) / 2 + 1.8, (o[1] + pe[1]) / 2 - 0.4]; // joelho para a frente
    t.parte(capsula(j, pe, 2, 1.5), cor, TINTO); t.parte(capsula(o, j, 2.8, 2.3), longe ? 'Λkk' : 'ΔΛk', TINTO); // calção escuro: separa a perna do braço
    if (p.senta) { t.parte(elipse(pe[0] + 1, pe[1] - 1.4, 1.8, 3.2, 0.2), longe ? cor : VENTRE, TINTO); return; }
    t.parte(elipse(pe[0] + 1.6 - vira, pe[1] + 0.1 + vira, 3.3, 1.7, vira), cor, TINTO); if (!longe) t.ponto(pe[0] + 3.6 - vira * 2, pe[1] + 0.6 + vira * 2, 'Б');
  };
  if (p.rabo !== null) {
    const q = [[x - 3, y + 2.6], [x - 9, y + 3 + p.rabo * 0.2], [x - 14, y + p.rabo]];
    t.parte(capsula(q[0], q[1], 2.6, 1.8), LOMBO, TINTO); t.parte(capsula(q[1], q[2], 1.8, 0.7), LOMBO, TINTO);
  }
  const mao = (m) => [x + m[0], y + m[1]];
  if (p.per !== null && !p.senta) perna(1, true);
  if (p.ml) { t.parte(capsula([x + 3, y - 2.4], mao(p.ml), 1.8), COURO_LONGE, TINTO); manzorra(t, mao(p.ml), p.ml[2], true, p.abre); }
  // Corpo: colete escuro aberto sobre a barriga clara
  const corpo = elipse(x, y, 5.4, 6, g);
  t.parte(corpo, 'ΔΛk', TINTO); t.parte(corte(corpo, (px, py) => px > x + 0.6 + (y - py) * g && py > y - 4), VENTRE, { cortes: [0.1, -0.5] });
  if (p.per !== null && !p.senta) perna(-1, false);
  if (p.senta) { perna(1, true); perna(-1, false); }
  const gc = p.gc ?? (g > 0.4 ? g * 0.6 : g * 0.4); const h = [x + p.cab[0], y + p.cab[1]]; const em = eixos(h, gc); const bat = p.anda ? sin(f * 2) * 0.12 : 0;
  /** Orelha: folha comprida; o lado de dentro é escuro. */
  const orelha = (o, a, l, w, longe, dentro) => {
    const v = [cos(a), sin(a)]; const n = [-v[1], v[0]]; const q = (u, k) => [o[0] + v[0] * u + n[0] * k * w, o[1] + v[1] * u + n[1] * k * w];
    t.parte(poligono([q(0, 0.7), q(l * 0.4, 1), q(l, 0.1), q(l * 0.45, -0.9), q(0, -0.7)], 0.6), longe ? COURO_LONGE : COURO, TINTO);
    t.parte(poligono([q(1, 0.5 * dentro), q(l * 0.42, 0.62 * dentro), q(l * 0.82, 0.1), q(l * 0.42, -0.2 * dentro), q(1, -0.2 * dentro)], 0), longe ? '000' : 'լլլ');
  };
  orelha(em(3.4, -1.4), gc + (p.tonto ? 0.5 : p.boca ? -0.62 : -0.42) - bat, 11, 2.6, true, 1);
  // Cabeça: focinho curto e largo
  t.parte(elipse(...h, 6.2, 5.5, gc), ROSTO, { tinta: 'K', cortes: [0.1, -0.55] });
  if (p.boca) { t.parte(capsula(em(2.6, 4), em(6.6, 5.4), 1.8, 1.4), VENTRE, TINTO); t.parte(capsula(em(3, 3.4), em(7, 4.2), 1), '000'); }
  t.parte(capsula(em(3.2, 1.9), em(6.6, 2.1), 2.7, 2.3), ROSTO, { cortes: [-0.05, -0.9] });
  t.ponto(...em(8, 0.8), 'K'); t.ponto(...em(8, 1.4), 'K');
  for (const u of [2, 3, 4, 5, 6, 7]) t.ponto(...em(u, 3.7), '0');
  for (const u of [4, 6.4]) t.ponto(...em(u, 4.5), 'w');
  if (p.tonto) { // cada olho para um lado
    const v = pose.tonto; for (const [u, r, a] of [[1, 2.5, v * 2.1], [6, 2, 2.6 - v * 2.1]]) { t.parte(elipse(...em(u, 0), r + 0.5, r + 0.4), 'KKK'); t.parte(elipse(...em(u, 0), r - 0.3, r - 0.4), 'www'); const [a1, b1] = em(u, 0); t.ponto(a1 + cos(a) * 1.1, b1 + sin(a) * 1.1, 'K'); }
    t.parte(capsula(em(4.6, 4.4), em(5, 6.4), 1.1), 'pSS', TINTO); } else { // Olhos grandes de quem vive no escuro
    t.parte(elipse(...em(1.4, -0.3), 2.4, 2.3), 'KKK'); t.parte(elipse(...em(1.5, 0), 1.6, 1.5), 'LLL'); t.ponto(...em(2.1, -0.4), 'K'); t.ponto(...em(2.1, 0.5), 'K');
    t.parte(elipse(...em(6, -0.4), 1.4, 1.9), 'KKK'); t.ponto(...em(5.8, -0.4), 'L'); t.ponto(...em(5.8, 0.5), 'L');
  }
  orelha(em(-3.6, -0.6), gc + PI + (p.tonto ? -0.5 : p.boca ? 0.5 : 0.24) + bat, 13, 3.2, false, -1);
  capacete(t, em(-0.6 - (p.tonto ? 1.6 : 0), p.tonto ? -4.6 : -3.8), gc - 0.12 - (p.tonto ? 0.24 : 0), p.tonto ? 0 : p.anda ? -1.4 - sin(f) : -1.6, p.tonto);
  if (p.mp) { const o = [x - 2, y - 1.8]; const j = p.cot ? mao(p.cot) : o; if (p.cot) t.parte(capsula(o, j, 2.1, 1.9), LOMBO, TINTO); t.parte(capsula(j, mao(p.mp), 1.9), LOMBO, p.cot ? {} : TINTO); manzorra(t, mao(p.mp), p.mp[2], false, p.abre); }
  if (p.monte) { // o que já entrou some, e a terra revirada fecha na frente
    for (let j = chao - 1; j < 60; j++) t.m[j].fill('.');
    const l = 9 + p.monte * 0.7;
    t.parte((px, py) => { const u = (px - x - 1) / l; if (abs(u) > 1 || py > chao) return null; const topo = chao - p.monte * cos(u * PI * 0.5) ** 0.7 + sin(px * 1.3) * 0.7; return py < topo ? null : u < -0.1 && py - topo < 4 ? 1 : u > 0.45 ? -1 : 0; }, TERRA, TINTO);
    for (const [a, r] of [[-1.05, 2], [1.08, 2.2], [-0.5, 1.5], [0.6, 1.6]]) torrao(t, x + 1 + a * l, chao - (abs(a) > 1 ? 1 : p.monte * 0.6), r);
  }
  if (p.jorra) for (const [a, b, r] of [[-16, -5, 1.9], [-12, -11, 1.4], [-19, -10, 1.1], [15, -8, 1.3], [18, -4, 1.7]]) torrao(t, x + 1 + a * (p.monte ? 1 : 0.4) + (p.monte ? 0 : 14), chao + b * p.jorra, r);
  if (p.poeira) for (const [a, r] of [[-15, 2.6], [-19, 1.7], [22, 2.8], [26, 1.7]]) t.parte(elipse(x + a, chao - 1.4, r, r * 0.8), 'αΓΔ', { cortes: [0.3, -0.5] });
  return acabar(t, morte, 3);
}

/** Debaixo da terra: o montinho que corre para a direita. A chama e a ponta das orelhas ficam de fora, e os torrões passam para trás. */
function montinho(f) {
  const t = new Tela(56, 60); const chao = CHAO_K; const x = 29 + sin(f) * 0.5; const k = f / TAU;
  for (let i = 0; i < 4; i++) { const u = (k + i / 4) % 1; const r = 3 - u * 2.2; t.parte(elipse(x - 14 - u * 11, chao - 2 - sin(u * PI) * 4, r, r * 0.86), 'αΓΔ', { cortes: [0.3, -0.5] }); } // poeira que fica
  for (const s of [-1, 1]) { const b = sin(f * 2 + s) * 0.8; t.parte(poligono([[x + s * 3.4, chao - 10], [x + s * 9.4 - 1.6, chao - 19.6 + b], [x + s * 9, chao - 8]], s < 0 ? 1 : 0), COURO, TINTO); }
  const cx = x - 0.4; t.parte(capsula([cx, chao - 11], [cx, chao - 17], 1.8, 1.6), 'wБД', { tinta: 'K', cortes: [0.1, -0.5] }); chama(t, [cx, chao - 17.6], 8 + sin(f * 2) * 0.8, 2.8, -2.4 - sin(f));
  const alto = (px) => { const u = (px - x) / 15; return abs(u) > 1 ? null : chao - 12 * cos(u * PI * 0.5) ** 0.8 + sin(px * 1.3 + f) * 0.6; };
  t.parte((px, py) => { const topo = alto(px); if (topo === null || py > chao || py < topo) return null; const u = (px - x) / 15; return u < 0.1 && py - topo < 4 ? 1 : u > 0.5 || py - topo > 8.4 ? -1 : 0; }, TERRA, TINTO);
  // Rachaduras e torrões que correm para trás
  for (let i = 0; i < 3; i++) { const u = ((i / 3 - k + 1) % 1) * 2 - 1; const px = x + u * 11; const topo = alto(px) + 2; t.parte(capsula([px, topo], [px - 2.4, topo + 3.4], 0.55), '000'); t.parte(capsula([px - 2.4, topo + 3.4], [px - 1, min(chao - 1, topo + 6.6)], 0.55), '000'); }
  for (let i = 0; i < 3; i++) { const u = ((i / 3 + 0.17 - k + 1) % 1) * 2 - 1; const px = x + u * 13; torrao(t, px, alto(px) + 0.4, 1.9 - abs(u) * 0.5); }
  torrao(t, x + 15.4, chao - 1.4, 2.4 + sin(f) * 0.4); torrao(t, x + 11, chao - 4.6 + cos(f), 1.6);
  return t.contornar().m;
}

/** O buraco que ficou: borda de terra e fundo escuro. q: 0 aberto, 3 quase fechado. */
function cova(q) {
  const t = new Tela(56, 60); const k = [1, 0.86, 0.6, 0.3][q]; const [x, y] = [27, CHAO_K - 2];
  if (q < 2) for (const [a, r] of [[-1.02, 2.2], [1.03, 2.4], [-0.7, 1.7], [0.74, 1.6]]) torrao(t, x + a * 13 * k, y + (abs(a) > 1 ? 0 : 3), r * (0.5 + k * 0.5));
  t.parte(elipse(x, y, 13 * k + 1, 4.8 * k + 0.6), TERRA, { tinta: 'K', cortes: [0.2, -0.6] });
  if (q < 3) t.parte(elipse(x, y - 0.4, 9.4 * k, 2.9 * k), 'KKK', { tinta: 'Λ' });
  if (q === 3) for (const d of [-2, 1]) t.parte(capsula([x + d, y - 0.6], [x + d + 1.6, y + 0.6], 0.5), 'ΛΛΛ');
  return t.contornar().m;
}

// ---------------------------------------------------------------- Barril Vivo

const CHAO_B = 47; const PAVIO = [1, 0.68, 0.38, 0.12];
/** aceso: 0 a 3, o quanto do pavio já queimou; rola: chutado, girando no ar em quartos de volta. */
function barril(f, { aceso = -1, rola = -1, morte = 0 } = {}) {
  const t = new Tela(52, 54); const chao = CHAO_B; const brasa = aceso >= 0 || rola >= 0; const voa = rola >= 0; const corre = aceso >= 0;
  const g = voa ? 0.3 + rola * PI / 2 : corre ? 0.26 + sin(f * 2) * 0.05 : sin(f) * 0.12;
  const x = voa ? 26 : 24 + (corre ? 1.6 : sin(f) * 0.8); const y = voa ? 32 : chao - 15.4 - abs(cos(f)) * (corre ? 2 : 1);
  const em = eixos([x, y], g); const loc = (px, py) => [(px - x) * cos(g) + (py - y) * sin(g), -(px - x) * sin(g) + (py - y) * cos(g)];
  // Perninhas tortas: joelho para fora
  const perna = (s, longe) => {
    const cor = longe ? 'λN0' : 'κλN'; const bota = longe ? 'χψψ' : FERRO; const o = em(s * 3.4, 7.4);
    if (voa) { const pe = em(s * 4.6 + 0.6, 12.4 - s); t.parte(capsula(o, pe, 1.6), cor, TINTO); t.parte(elipse(pe[0], pe[1], 2.6, 2, g + 0.4), bota, TINTO); return; }
    const pe = [x + s * 1.8 - (corre ? 2.6 : 0) + sin(f) * s * (corre ? 7 : 4.6), chao - 1.6 - max(0, cos(f) * s) * (corre ? 4.6 : 3)]; const j = [(o[0] + pe[0]) / 2 + 1.6, (o[1] + pe[1]) / 2];
    t.parte(capsula(o, j, 1.7), cor, TINTO); t.parte(capsula(j, pe, 1.5), cor, TINTO); t.parte(elipse(pe[0] + 1.2, pe[1] + 0.2, 3.1, 1.8), bota, TINTO);
  };
  perna(1, true); perna(-1, false);
  const A = 8; const larg = (v) => 6.9 + 2.3 * cos((v / A) * 1.35); const caixa = [x - 14, y - 14, x + 14, y + 14];
  const forma = (fn) => Object.assign((px, py) => { const [u, v] = loc(px, py); const l = larg(max(-A, min(A, v))); const n = u / l; const arco = 1.9 * sqrt(max(0, 1 - n * n)); return abs(n) > 1 || v < -A - arco || v > A + arco * 0.8 ? null : fn(n, v, arco, px, py); }, { caixa });
  const luz = (px, py) => (px - x) * 0.55 + (py - y) * 0.45; // girando, a luz continua vindo do alto
  const quente = voa ? 2 : aceso;
  // Tábuas: aceso, o fogo aparece nas frestas, cada vez mais
  t.parte(forma((n, v, arco, px, py) => {
    const a = Math.asin(max(-1, min(1, n))) / (PI / 2); const k = (a + 1) * 2.5; const w = k - floor(k);
    if (w < 0.17 + (quente > 1 ? 0.05 : 0) && floor(k) > 0 && v > -A + arco) return !brasa ? 'N' : abs(v) < 2 + quente * 2 && abs(n) < 0.8 ? 'ա' : quente ? 'բ' : 'գ';
    const c = voa ? luz(px, py) / 8 : n; return c < -0.45 ? 1 : c < 0.42 ? 0 : -1;
  }), brasa ? 'κλN' : MADEIRA, TINTO);
  t.parte(elipse(...em(0, -A), larg(A) - 0.2, 2.1, g), brasa ? 'բգդ' : 'κλN', { tinta: '9', cortes: [2, -0.4] }); // tampa
  for (const c of [-5.6, 6.2]) t.parte(forma((n, v, arco, px, py) => { if (v <= c + arco * 0.7 - 1.2 || v >= c + arco * 0.7 + 1.2) return null; const q = voa ? luz(px, py) / 8 : n; return q < -0.35 ? 1 : q < 0.45 ? 0 : -1; }), FERRO, { tinta: '0' });
  for (const c of [-5.6, 6.2]) for (const u of [-3.4, 4]) t.ponto(...em(u, c + 1.2), 'w');
  // A fresta dos olhos: uma tábua lascada
  t.parte(poligono([em(-5.6, -3.8), em(-1, -2.4), em(2, -1.4), em(4.8, -2.4), em(8.6, -3.8), em(8.2, 2), em(5, 3), em(-1, 3), em(-5.2, 2.2)], 0), 'KKK', { tinta: 'N' });
  const olho = (quente === 3 ? 'w' : brasa ? 'ա' : 'y').repeat(3);
  t.parte(poligono([em(-4.4, -2.8), em(1, 0.2), em(0.6, 1.8), em(-3.2, 1.8)], 0), olho); t.parte(poligono([em(7.8, -2.6), em(3.4, 0.2), em(3.8, 1.8), em(6.8, 1.8)], 0), olho);
  // Pavio: sempre no meio da tampa; aceso, a faísca desce por ele
  const p0 = em(0, -A - 0.4); const curva = brasa ? [[0, 0], [-1.4, -3.2], [-4, -5], [-7.4, -5.4], [-10, -4.2]] : [[0, 0], [0.4, -3.6], [3.4, -5.6], [5.8, -3.8]];
  const gp = voa ? g : 0; const no = (i) => { const [u, v] = curva[i]; return [p0[0] + u * cos(gp) - v * sin(gp), p0[1] + u * sin(gp) + v * cos(gp)]; };
  const sobra = brasa ? PAVIO[quente] * (curva.length - 1) : curva.length - 1; let fim = p0;
  for (let i = 1; i <= Math.ceil(sobra); i++) { const [a, b] = [no(i - 1), no(i)]; const k = min(1, sobra - i + 1); fim = [misto(a[0], b[0], k), misto(a[1], b[1], k)]; t.parte(capsula(a, fim, 1.05), GARRA, TINTO); }
  const soltas = [];
  if (brasa) {
    const [a, b] = fim; const q = f * 2 / PI; const r = 1 + (quente === 3 ? 0.35 : 0); const vira = q % 2 ? PI / 4 : 0;
    for (let i = 0; i < 4; i++) { const d = i * PI / 2 + vira; const l = (i % 2 ? 4 : 5.2) * r; t.parte(poligono([[a + cos(d + PI / 2) * 1.5, b + sin(d + PI / 2) * 1.5], [a + cos(d) * l, b + sin(d) * l], [a - cos(d + PI / 2) * 1.5, b - sin(d + PI / 2) * 1.5]], 0), 'բբբ', TINTO); }
    t.parte(elipse(a, b, 2.7 * r, 2.7 * r), 'աաա'); t.parte(elipse(a, b, 1.6 * r, 1.6 * r), 'www');
    for (let i = 0; i < 5; i++) { const d = i * 1.9 + q * 2.3; const l = 6.6 + ((i * 7 + q * 3) % 4); soltas.push([a - 1.6 + cos(d) * l, b + sin(d) * l * 0.8, i % 2 ? 'ա' : 'բ']); }
  }
  return Object.assign(acabar(t, morte, 9), { soltas });
}
/** Cai sem explodir: os aros soltam, as tábuas abrem como uma flor e viram pó. */
function barrilDesmonta(k) {
  const t = new Tela(52, 54); const chao = CHAO_B; const x = 25; const abre = [0.18, 0.62, 1, 1][k]; const cai = [0, 0.35, 1, 1][k];
  const tabua = (i) => { const s = (i - 2) / 2; const a = s * (0.3 + abre * 1.15); const o = [x + s * (5 + abre * 6), chao - 2 - (1 - cai) * 3]; const l = 17 - cai * 2 - abs(s); const p = [o[0] + sin(a) * l, o[1] - cos(a) * l * (1 - cai * 0.72)]; const n = [cos(a) * 2.2, sin(a) * 2.2 * (1 - cai * 0.5)]; const m = [misto(o[0], p[0], 0.5) + n[0] * s * 0.8, misto(o[1], p[1], 0.5) - 0.6];
    t.parte(poligono([[o[0] - n[0], o[1] - n[1]], [m[0] - n[0] * 1.2, m[1] - n[1]], [p[0] - n[0], p[1] - n[1]], [p[0] + n[0], p[1] + n[1]], [m[0] + n[0] * 1.2, m[1] + n[1]], [o[0] + n[0], o[1] + n[1]]], (px) => (px < misto(o[0], p[0], 0.5) - 0.6 ? 1 : i > 2 ? -1 : 0)), MADEIRA, TINTO); };
  for (const i of [0, 4, 1, 3, 2]) tabua(i);
  const aro = (cx, cy, rx, ry) => t.parte(Object.assign((px, py) => { const d = hypot((px - cx) / rx, (py - cy) / ry); return d > 1 || hypot((px - cx) / (rx - 1.8), (py - cy) / max(0.6, ry - 1.7)) < 1 ? null : cx - px > 0 ? 1 : 0; }, { caixa: [cx - rx, cy - ry, cx + rx, cy + ry] }), FERRO, TINTO);
  if (k === 0) { aro(x, chao - 13, 10.4, 3.4); aro(x + 0.6, chao - 6, 9.6, 3.2); } else { aro(x - 1, chao - 3, 11 + abre * 2, 3.4); aro(x + 15 + k * 2, chao - 6, 3 + (k % 2), 5.6); }
  if (k < 2) { for (const s of [-1, 1]) t.parte(elipse(x + s * (6 + k * 6), chao - 1.6, 3.1, 1.8), FERRO, TINTO); }
  for (const [a, b] of [[-14, 2], [-9, 7], [12, 9], [4, 12]]) t.parte(elipse(x + a * (0.6 + abre * 0.6), chao - b * abre - 1, 1.6, 1.3), 'ΓΔΛ', TINTO); // pó de carvão
  return acabar(t, [0, 0.1, 0.4, 0.72][k], 5);
}

// ---------------------------------------------------------------- Salamandra

/** Rasteira: a espinha é uma corrente em S que corre da cauda à cabeça. fogo: a cauda desce e risca o chão, no mesmo passo. */
function salamandra(f, { fogo = 0, morte = 0 } = {}) {
  const t = new Tela(64, 46); const chao = 39;
  const N = 12; const pts = []; const raio = [2, 2.5, 3, 3.6, 4.4, 5.2, 5.8, 6, 5.7, 5.2, 4.8, 5, 5];
  for (let i = 0; i <= N; i++) { const k = i / N; const ergue = fogo ? 0 : max(0, 0.34 - k) * 26; pts.push([15.6 + k * 32, 31 + sin(f + k * 5.4) * 3.2 * (1 - k * 0.55) * (fogo ? min(1, 0.35 + k * 2) : 1) - ergue + fogo * max(0, 0.36 - k) * 12]); }
  /** Pata: planta à frente e empurra para trás, colada ao corpo que ondula. */
  const pata = (i, fase, longe) => {
    const cor = longe ? 'էըթ' : ROCHA; const [a, b] = pts[i]; const o = [a, b + 1.4]; const pe = [a + sin(f + fase) * 4.6 + (longe ? 3.4 : 0.6), chao - (longe ? 2.6 : 1) - max(0, cos(f + fase)) * 2.2]; const j = [(o[0] + pe[0]) / 2 - 2, (o[1] + pe[1]) / 2 + 0.6];
    t.parte(capsula(o, j, 2.2, 1.9), cor, TINTO); t.parte(capsula(j, pe, 1.9, 1.6), cor, TINTO);
    for (const d of [-0.5, 0.3, 1.1]) t.parte(capsula(pe, [pe[0] + cos(d) * 2.8, pe[1] + sin(d) * 1.6], 0.75), longe ? 'էըը' : 'զէէ');
  };
  const [qx, qy] = pts[0];
  if (fogo) for (const [a, h, l, q] of [[4.4, 4, 1.6, 0], [8.4, 7.4, 2.4, 2], [20.6, 5.4, 2, 4]]) chama(t, [a, chao + 0.6], h + sin(f * 2 + q) * 1.4, l, -1.6 - sin(f + q));
  pata(10, 0.4, true); pata(5, 3.54, true);
  const acha = (px, py) => { let m = -1; let d = 1; for (let i = 0; i <= N; i++) { const k = hypot(px - pts[i][0], (py - pts[i][1]) / 0.86) / raio[i]; if (k < d) { d = k; m = i; } } return m; };
  t.parte((px, py) => {
    const i = acha(px, py); if (i < 0) return null; const v = (py - pts[i][1]) / (raio[i] * 0.86);
    if (v > 0.4 && i > 2 && i < 11) return v > 0.78 || v < 0.52 ? 'գ' : i > 4 && i < 9 ? 'ա' : 'բ'; // barriga acesa
    return v < -0.62 ? 1 : v < 0.1 ? 0 : -1;
  }, 'զըթ', TINTO);
  chama(t, [qx - 0.6, qy + (fogo ? 2.6 : 1.4)], (fogo ? 11.6 : 12.4) + sin(f * 2) * 1.2, 4.2, -3 - sin(f) * 1.2); // a cauda acesa
  for (const [i, r] of [[2, 0.9], [4, 1.5], [6, 2.1], [8.4, 1.8]]) { const a = floor(i); const p = pts[a]; t.parte(elipse(p[0] + (i - a) * 3, p[1] - raio[a] * 0.2, r + 0.9, r * 0.8 + 0.3, 0.2), 'գգգ'); if (r > 1) t.parte(elipse(p[0] + (i - a) * 3 - 0.2, p[1] - raio[a] * 0.26, r, r * 0.6), 'աաա'); } // manchas de lava no lombo
  pata(9, 3.54, false); pata(4, 0.4, false);
  // Cabeça chata e redonda, sorriso de ponta a ponta
  const [hx, hy] = [pts[N][0] + 2.4, pts[N][1] - 0.4];
  t.parte(elipse(hx + 2, hy - 3.8, 2.1, 1.9), CARA, TINTO); t.ponto(hx + 2.4, hy - 4.2, 'ա'); // olho de longe
  // A cabeça é clara e de queixo em brasa: escura, ela sumia no basalto
  t.parte(elipse(hx, hy, 7, 5), CARA, { tinta: 'K', cortes: [0.42, -0.5] }); t.parte(corte(elipse(hx, hy, 7, 5), (px, py) => py > hy + 2.2), 'գգդ', { cortes: [-0.6, -0.92] });
  for (let u = -4; u < 7; u++) t.ponto(hx + u, hy + 2 - (u < -2 || u > 4 ? 1 : 0), u > -3 && u < 5 ? 'ա' : 'բ');
  t.parte(elipse(hx - 1.4, hy - 1.8, 2.5, 2.4), 'αզզ'); t.parte(elipse(hx - 1, hy - 1.6, 1.5, 1.6), 'աաա', TINTO); t.ponto(hx - 0.6, hy - 2, 'K'); t.ponto(hx - 0.6, hy - 1, 'K');
  t.ponto(hx + 5, hy - 1.4, 'K');
  return acabar(t, morte, 4);
}

// ---------------------------------------------------------------- Slime de Magma e Magminha

/** Placa de crosta: rocha com a luz em cima e a quina de baixo em brasa. */
function placa(t, p) {
  const n = p.length; const cx = p.reduce((s, q) => s + q[0], 0) / n; const cy = p.reduce((s, q) => s + q[1], 0) / n;
  t.parte(poligono(p, (x, y) => { const k = (cx - x) * 0.45 + (cy - y); return k > 1.6 ? 1 : k > -0.8 ? 0 : -1; }), ROCHA, { tinta: 'դ' });
}
/** Gota de lava: "base" no chão, meia largura rx, altura ry; pende dx no alto. Escorre em poça embaixo. miolo(x, y) diz onde está o mais claro. */
function gota(t, { x, base, rx, ry, dx = 0 }, miolo, tinta = 'K') {
  t.parte(Object.assign((px, py) => {
    const k = (base - py) / ry; if (k < 0 || k > 1) return null;
    const pe = max(0, 1 - k * 5.5); const m = rx * sqrt(1 - k ** 2.5) * (0.92 + pe * 0.2) + pe * sin(px * 1.1) * 0.7; const u = (px - x - dx * k * k) / m;
    if (abs(u) > 1) return null;
    if (miolo(px, py)) return 'ա';
    return u > 0.8 || k < 0.09 ? 'դ' : u > 0.52 || k < 0.2 || u < -0.86 ? 'գ' : 'բ';
  }, { caixa: [x - rx - 4 - abs(dx), base - ry - 1, x + rx + 4 + abs(dx), base + 1] }), 'աբգ', { tinta });
}
/** Olhos: brasas apagadas, escuras na lava clara. aperta: fecha de esforço. */
function olhos(t, x, y, d, r = 1.6, aperta = 0) {
  for (const s of [-1, 1]) {
    if (aperta) { t.parte(capsula([x + s * (d + 1.6), y - 1.6], [x + s * (d - 1.2), y], 0.6), 'KKK'); t.parte(capsula([x + s * (d - 1.2), y], [x + s * (d + 1.6), y + 1.4], 0.6), 'KKK'); continue; }
    t.parte(corte(elipse(x + s * d, y, r, r * 1.4), (px, py) => py > y - r * 0.5 - (px - x - s * d) * s * 0.6), 'KKK'); if (r > 1.5) t.ponto(x + s * d - 0.4, y + 0.4, 'ա');
  }
}

/** Anda aos pulos: no chão achata e o casco fecha; no ar estica e o casco abre, com o miolo claro à mostra. */
function magma(f, { bote = 0, morte = 0 } = {}) {
  const t = new Tela(48, 48); const pulo = max(0, sin(f)) * (1 - bote); const achata = max(0, -sin(f)) * (1 - bote);
  const base = 42 - pulo * 5; const x = 23 + bote * 2.4; const ry = 18.4 + pulo * 2.4 - achata * 3.4 - bote * 2; const rx = 13.4 - pulo * 1.4 + achata * 1.8 + bote * 1.4;
  // O casco abre e fecha um pouco depois do pulo
  const y = base - ry; const atraso = max(0, sin(f - 0.7)) * (1 - bote); const a = atraso * 2.2 + bote * 2.6 + 0.2; const kx = rx / 14; const ky = ry / 18.8; const pe = bote * 4 - cos(f) * 1.2 * (1 - bote);
  gota(t, { x, base, rx, ry, dx: 0.6 + pe }, (px, py) => abs(px - x - 1.4 - pe * 0.6 - sin(py * 0.9) * 0.9) < 3 + a * 0.5 - (py - y) * 0.16 && py < y + 13 * ky);
  /** Placa em medidas do casco: lado e o quanto ela se afasta. */
  const P = (l, s, cima = 0) => placa(t, l.map(([u, v]) => [x + u * kx + s * a + pe * max(0, 1 - v / 14), y + v * ky - cima * a]));
  P([[-15.6, 13.6], [-14.4, 6], [-9.4, 5.4], [-8, 8], [-11, 11]], -1); P([[15.4, 13.6], [14.6, 6], [9.6, 4.6], [9, 7.4], [12, 10.6]], 1);
  P([[-14.4, 5], [-10, -2], [-3.6, -2.4], [-2, 2], [-4.6, 6.6], [-8.4, 4.2]], -1); P([[14, 4.8], [11.6, -1.4], [5.4, -2.6], [4, 2], [6, 5.6], [9.6, 3.2]], 1); // casco partido
  P([[-2, -3], [1.4, -6], [4.6, -3.4], [1.6, -0.6]], 0, 1.5); // caco que o calor levanta
  if (pulo < 0.3) { placa(t, [[x - rx - 0.6, base], [x - rx + 2, base - 5], [x - rx + 6, base - 2.6], [x - rx + 5.4, base]]); placa(t, [[x + rx - 6, base], [x + rx - 3.4, base - 4], [x + rx + 0.6, base]]); }
  olhos(t, x + 1.6 + pe * 0.6, base - 7.6 * ky, 4.2, 1.9); if (bote > 0.6) t.parte(elipse(x + 4, base - 3.4, 2.6, 1.5), 'եեե'); else t.parte(capsula([x + 0.4 + pe * 0.5, base - 3.6], [x + 3 + pe * 0.5, base - 3.6], 0.6), 'եեե');
  if (pulo > 0.5) for (const [u, r] of [[-4, 1.3], [5, 1.6]]) t.parte(elipse(x + u, base + 2.4, r, r), 'բգդ', TINTO); // pingos
  return acabar(t, morte, 6);
}
/** Parte-se: racha, estica em ponte e termina em duas gotas. No último quadro cada uma está a 18 px do meio, do tamanho da Magminha. */
function magmaParte(q) {
  const t = new Tela(72, 48); const base = 42; const meio = 36; const d = [5, 11, 16, 18][q]; const ry = [18, 18.4, 15.6, 12.4][q]; const rx = [11.4, 10.4, 8.8, 7.4][q]; const e = ry / 19;
  const ponte = [9, 4, 1.8, 0][q];
  if (q < 3) t.parte((px, py) => { const k = (px - meio) / d; if (abs(k) > 1) return null; const m = abs(k); const c = base - 9.4 * e - 1 + (1 - m * m) * q * 1.6; const r = ponte + m * m * (7 - q); const u = abs(py - c) / r; return u > 1 || py > base || py < base - ry * (0.56 + m * 0.2) ? null : u < 0.5 ? 'ա' : u < 0.8 ? 'բ' : 'գ'; }, 'աբգ', TINTO);
  for (const s of [-1, 1]) gota(t, { x: meio + s * d, base, rx, ry, dx: s * (q === 3 ? 0 : 3) }, (px, py) => (px - meio - s * d) * -s > rx * (q === 3 ? 2 : 0.3) - (py - base + ry) * 0.1 && py < base - 5 && py > base - ry * 0.9, q ? 'K' : null);
  if (q < 3) t.parte((px, py) => { const m = abs(px - meio) / d; return m < 0.8 && abs(py - (base - 9.4 * e - 1 + (1 - m * m) * q * 1.6)) < 0.8 + ponte * 0.3 + m * 1.6 ? 0 : null; }, 'աաա');
  for (const s of [-1, 1]) {
    const x = meio + s * d; const y = base - ry; const P = (l) => placa(t, l.map(([a, b]) => [x + a * s * rx / 10.6, y + b * e]));
    if (q < 3) { P([[12.4, 13], [12.8, 7], [7.6, 5.6], [5.4, 8], [8.6, 10]]); P([[12.4, 6], [10.6, -0.4], [5, -1.6], [4.4, 3], [7.6, 4.4]]); if (q) P([[-3, 1.6], [-0.6, -3], [4, -2.4], [3.2, 2.6], [0.4, 5.4]]); } else placa(t, [[x - 6.4, y + 4], [x - 4.4, y - 0.4], [x + 1, y - 2.4], [x + 4.6, y], [x + 3, y + 2.6], [x - 1.4, y + 3]]);
    olhos(t, x + (q < 3 ? s * 1.4 - 0.4 : 1), base - 8 * e, q ? 3 - (q === 3) * 0.4 : 3.2, 1.3, q < 3); if (q < 3) t.parte(elipse(x + s * 1.4 - 0.4, base - 4 * e, 1.8, 1.3), 'եեե');
  }
  const v = [[0, 0], [1, 0.7], [1.6, 1.1], [2, 0.9]][q];
  for (const [a, b, r] of [[0, 22, 1.7], [-5, 24, 1.4], [5, 23.4, 1.3]]) { const cx = meio + a * (1 + v[0]); const cy = base - b * (0.8 + v[1] * 0.35); t.parte(poligono([[cx - r, cy], [cx, cy - r * 1.2], [cx + r, cy + 0.2], [cx, cy + r]], 0.6), ROCHA, TINTO); }
  return t.contornar().m;
}
function magminha(f, { morte = 0 } = {}) {
  const t = new Tela(32, 32); const pulo = max(0, sin(f)); const achata = max(0, -sin(f)); const base = 27 - pulo * 4; const x = 15.6; const ry = 11.6 + pulo * 1.8 - achata * 2.6; const rx = 7 - pulo * 0.7 + achata * 1.3; const y = base - ry;
  const pende = -cos(f) * 1.3; gota(t, { x, base, rx, ry, dx: 0.6 + pende }, (px, py) => abs(px - x + 0.4 - pende * 0.6) < 2.6 && py < y + 6);
  const c = max(0, sin(f - 0.8)) * 2.2; placa(t, [[-6.4, 4], [-4.4, -0.4], [1, -2.4], [4.6, 0], [3, 2.6], [-1.4, 3]].map(([u, v]) => [x + u + pende, y + v - c])); // um caco só, de boina, que pula depois dela
  olhos(t, x + 1, base - 4.6, 2.6, 1.3);
  return acabar(t, morte, 8);
}

// ---------------------------------------------------------------- Vagonete

/** Chapa retangular em pixels inteiros: luz em cima e à esquerda, sombra embaixo e à direita. */
const chapa = (x, y, l, a, fundo = 2) => Object.assign((px, py) => {
  const u = floor(px) - Math.round(x); const v = floor(py) - Math.round(y); if (u < 0 || v < 0 || u >= l || v >= a) return null;
  return v < 1 || u < 1 ? 1 : v >= a - fundo || u >= l - fundo ? -1 : 0;
}, { caixa: [x - 1, y - 1, x + l + 1, y + a + 1] });
/** Cristal de duas faces: clara à esquerda, funda à direita. */
function cristal(t, cx, base, l, h, giro, rampa = 'Aad') {
  const em = eixos([cx, base], giro); const p = (a, b) => em(a, -b);
  t.parte(poligono([p(-l, 0), p(-l, h * 0.62), p(-l * 0.2, h + 1), p(l, h * 0.52), p(l, 0)], (px, py) => { const a = (px - cx) * cos(giro) + (py - base) * sin(giro); return a < -l * 0.2 ? 1 : a < l * 0.45 ? 0 : -1; }), rampa, TINTO);
}
function vagonete(q, cheio) {
  const t = new Tela(72, 54); const chao = 47; const x = 37; const bate = q % 2; const topo = 26 - bate; const fundo = topo + 13;
  t.parte(poligono([[x - 22, topo], [x - 20, topo - 4], [x + 20, topo - 4], [x + 22, topo]], (_, py) => (py < topo - 2.4 ? 0 : -1)), 'NN0', TINTO);
  if (cheio) for (const [a, b, l, h, g] of [[-9, 1, 3.4, 9.4, -0.35], [8, 1, 3.6, 10.4, 0.3], [-1, 1, 4.2, 12, -0.04], [-15, 2, 3, 7, -0.5], [15, 2, 3.2, 8, 0.45], [4, 2, 2.8, 6.4, 0.2], [-6, 2, 2.8, 6, -0.2]]) cristal(t, x + a, topo + b - (cheio && (a + q) % 3 === 0 ? 1 : 0), l, h, g);
  t.parte(chapa(x - 18, fundo, 36, 3, 1), 'χψδ', TINTO);
  // Caçamba: tábuas deitadas, que afinam para baixo
  const caixa = (px, py) => { const k = (py - topo) / (fundo - topo); if (k < 0 || k > 1) return null; const u = (px - x) / (22 - k * 5); return abs(u) > 1 ? null : u; };
  t.parte((px, py) => { const u = caixa(px, py); if (u === null) return null; const f = floor((py - topo) / 4.4); const v = floor(py - topo - f * 4.4); return v < 1 && f ? 'N' : v < 2 ? 1 : u > 0.75 ? -1 : 0; }, 'κλN', TINTO);
  for (const u of [-0.86, 0, 0.86]) t.parte((px, py) => { const v = caixa(px, py); return v === null || abs(v - u) > 0.1 ? null : v < u - 0.02 ? 1 : 0; }, FERRO, TINTO);
  t.parte(chapa(x - 23, topo - 1, 46, 4, 1), FERRO, TINTO);
  for (const u of [-0.86, 0, 0.86]) { t.ponto(x + u * 21, topo + 1, 'w'); t.ponto(x + u * 18.4, fundo - 3, 'w'); }
  // Rodas de quatro raios, que giram um oitavo de volta por quadro; as faíscas ficam para trás
  for (const s of [-1, 1]) {
    const cx = x + s * 11; const cy = chao - 5; const g = q * PI / 8;
    t.parte(elipse(cx, cy, 5.6, 5.6), 'δδδ', TINTO); t.parte(Object.assign((px, py) => { const d = hypot(px - cx, py - cy); return d > 5.6 || d < 4 ? null : ((cx - px) * 0.5 + cy - py) / 5.6; }, { caixa: [cx - 6, cy - 6, cx + 6, cy + 6] }), FERRO);
    for (let i = 0; i < 4; i++) t.parte(capsula([cx, cy], [cx + cos(g + i * PI / 2) * 4.4, cy + sin(g + i * PI / 2) * 4.4], 0.7), 'φφφ'); t.parte(elipse(cx, cy, 1.5, 1.5), 'φφχ', TINTO);
  }
  const m = t.contornar().m;
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = ((i * 5 + q * 4) % 16); const px = x + s * 11 - 5 - u * 0.9; const py = chao - 1 - floor(sin(min(1, u / 14) * PI) * (2 + (i % 3) * 1.6)); if (m[py]?.[floor(px)] === '.') m[py][floor(px)] = u < 5 ? 'ա' : u < 10 ? 'բ' : 'գ'; }
  return sombrear(m, x, chao, 22, 2.4);
}

// ---------------------------------------------------------------- As duas folhas

const MINAS = {
  kobold: { pintar: kobold, anda: 8, chao: [26, 53.6, 12], ataque: [0, 1, 2].map((garra) => ({ garra })), morte: DESFAZ },
  barril: { pintar: barril, anda: 8, chao: [25, 47.6, 10], ataque: [], morte: [] },
};
const RIO = {
  salamandra: { pintar: salamandra, anda: 8, chao: [32, 39.6, 21], ataque: [], morte: DESFAZ },
  magma: { pintar: magma, anda: 8, chao: [23, 42.6, 15], ataque: [{ bote: 0.45 }, { bote: 1 }, { bote: 0.8 }], morte: [0.15, 0.4, 0.66, 0.86] },
  magminha: { pintar: magminha, anda: 6, chao: [16, 27.4, 8], ataque: [], morte: DESFAZ },
};
/** O Séquito ergue todos em roxo: aqui entram as letras da Forja, que a tabela das Ruínas não conhece. */
const SOMBRA_DO_FOGO = Object.fromEntries([...[...'աբհզժLПБwY8'].map((c) => [c, 'P']), ...[...'գձէիДp'].map((c) => [c, 'U']), ...[...'դեղըթլЖS09'].map((c) => [c, 'Z'])]);

/** Põe em d um quadro fora do visual(), com a versão de elite. chao: null se ele está no ar ou já é chão. */
function por(d, nome, m, chao = null, elite = true) {
  // As faíscas entram por último, para o contorno não as engordar
  const fechar = (q) => { const s = chao ? sombrear(q, ...chao) : q; for (const [x, y, c] of m.soltas ?? []) if ('._'.includes(s[floor(y)]?.[floor(x)] ?? 'K')) s[floor(y)][floor(x)] = c; return s; };
  d[nome] = fechar(m); if (elite) d[`${nome}_e`] = fechar(contornado(m, 'y'));
}
const erguer = (d) => { for (const n in d) if (/_s\d$/.test(n)) d[n] = trocarCores(d[n], SOMBRA_DO_FOGO); return d; };

export function quadrosDasMinas() {
  const d = erguer(montarQuadros(MINAS)); const { kobold: { chao: K }, barril: { chao: B } } = MINAS;
  for (let i = 0; i < 4; i++) por(d, `kobold_cava_${i}`, kobold(0.6, { cava: i }), K);
  for (let i = 0; i < 4; i++) por(d, `kobold_salta_${i}`, kobold(0.6, { salta: i }), i === 1 || i === 2 ? null : K);
  for (let i = 0; i < 3; i++) por(d, `kobold_tonto_${i}`, kobold(0.6, { tonto: i }), K);
  for (let i = 0; i < 6; i++) por(d, `kobold_montinho_${i}`, montinho((i / 6) * TAU), [28, 53.6, 17]);
  for (let i = 0; i < 4; i++) d[`kobold_cova_${i}`] = cova(i);
  for (let a = 0; a < 4; a++) for (let i = 0; i < 4; i++) por(d, `barril_aceso_${a}_${i}`, barril((i * PI) / 2, { aceso: a }), B);
  for (let i = 0; i < 4; i++) por(d, `barril_rola_${i}`, barril((i * PI) / 2, { rola: i }));
  for (let i = 0; i < 4; i++) por(d, `barril_m${i}`, barrilDesmonta(i));
  for (let i = 0; i < 4; i++) { d[`vagonete_${i}`] = vagonete(i, true); }
  for (const e of ['picareta', 'lampiao', 'escora', 'carrinhoTombado', 'cristaisDaMina']) d[`chao_${e}`] = ENFEITES[e]();
  return d;
}

export function quadrosDoRio() {
  const d = erguer(montarQuadros(RIO));
  for (let i = 0; i < 8; i++) por(d, `salamandra_fogo_${i}`, salamandra((i / 8) * TAU, { fogo: 1 }), RIO.salamandra.chao);
  for (let i = 0; i < 4; i++) por(d, `magma_parte_${i}`, i < 3 ? magmaParte(i) : sombrear(magmaParte(i), 18, 42.6, 9), i < 3 ? [36, 42.6, [16, 22, 25][i]] : [54, 42.6, 9]);
  for (const e of ['basaltoQuebrado', 'cranioDeLagarto', 'pedraComBrasa']) d[`chao_${e}`] = ENFEITES[e]();
  return d;
}

// ---------------------------------------------------------------- Enfeites do chão. Cores apagadas, para não competir com a luta; os cristais são roxos, porque os azuis são mana.

const VELHA = 'κλN'; const FERRO_VELHO = 'χψδ'; const PEDRA_DA_MINA = 'ΓΔΛ';
const seixo = (t, x, y, r, rampa) => t.parte(poligono([[x - r, y + r * 0.5], [x - r * 0.8, y - r * 0.4], [x - r * 0.1, y - r * 0.8], [x + r * 0.8, y - r * 0.3], [x + r, y + r * 0.5]], (px, py) => (px + py * 1.4 < x + y * 1.4 - r * 0.4 ? 1 : px > x + r * 0.4 ? -1 : 0)), rampa, TINTO);
const roda = (t, x, y, rx, ry) => { t.parte(elipse(x, y, rx, ry), 'δδδ', TINTO); t.parte((px, py) => { const d = hypot((px - x) / rx, (py - y) / ry); return d > 1 || d < 0.62 ? null : ((x - px) * 0.5 + y - py) / ry; }, FERRO_VELHO); for (const a of [0.4, 0.4 + PI / 2]) t.parte(capsula([x - cos(a) * rx * 0.7, y - sin(a) * ry * 0.7], [x + cos(a) * rx * 0.7, y + sin(a) * ry * 0.7], 0.6), 'χχχ'); t.parte(elipse(x, y, 1.3, 1.3), 'φχψ', TINTO); };

const ENFEITES = {
  picareta() { // largada com a ponta cravada
    const t = new Tela(44, 32);
    t.parte(capsula([5, 11], [37, 23.2], 1.7), VELHA, TINTO); t.parte(capsula([5, 11], [11, 13.4], 1.9), 'ΔΛk', TINTO);
    t.parte((x, y) => { const u = y - 17; const c = 33 - (u * u) * 0.036 + u * -0.34; const m = 3 - abs(u) * 0.17; return abs(u) > 13 || abs(x - c) > m || m < 0.3 ? null : x < c - 0.5 ? 1 : x > c + 1 ? -1 : 0; }, FERRO_VELHO, TINTO); t.parte(elipse(33.6, 22, 2.8, 3.2, 0.3), FERRO_VELHO, TINTO);
    seixo(t, 26, 27, 4.4, PEDRA_DA_MINA); seixo(t, 36, 27.6, 3, PEDRA_DA_MINA);
    return t.contornar().m;
  },
  lampiao() { // apagado, com um resto de brasa no pavio
    const t = new Tela(26, 34); const x = 13;
    t.parte((px, py) => { const d = hypot((px - x) / 7.4, (py - 10) / 7.4); return d > 1 || d < 0.78 || py > 11 ? null : px < x ? 1 : 0; }, FERRO_VELHO, TINTO);
    t.parte(poligono([[x - 6, 14], [x - 3, 9], [x + 3, 9], [x + 6, 14]], (px) => (px < x - 1 ? 1 : px > x + 2 ? -1 : 0)), FERRO_VELHO, TINTO);
    t.parte((px, py) => (abs(px - x) < 5.4 && py > 13 && py < 25 ? (px < x - 2.6 ? 1 : px > x + 3 ? -1 : 0) : null), 'ЙЦX', TINTO);
    t.parte(capsula([x, 24], [x, 20], 1), 'Жkk'); t.ponto(x, 19, 'դ'); t.ponto(x, 20, 'ղ'); t.ponto(x - 1, 20, 'դ'); t.parte(capsula([x - 3.4, 16], [x - 3.4, 21], 0.6), 'ИИИ');
    for (const u of [-5.2, 0, 5.2]) if (u) t.parte(capsula([x + u, 14], [x + u, 25], 0.8), FERRO_VELHO);
    t.parte((px, py) => (abs(px - x) < 7 && py > 24 && py < 29 ? (py < 25.4 || px < x - 5 ? 1 : px > x + 3 ? -1 : 0) : null), FERRO_VELHO, TINTO);
    return t.contornar().m;
  },
  escora() { // a armação que segurava o teto, e já não segura
    const t = new Tela(64, 50);
    const viga = (a, b, l, longe) => { const d = hypot(b[0] - a[0], b[1] - a[1]); const n = [-(b[1] - a[1]) / d * l, (b[0] - a[0]) / d * l]; const s = n[0] + n[1] * 0.9 > 0 ? 1 : -1; t.parte(poligono([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], (px, py) => { const v = (((px - a[0]) * n[0] + (py - a[1]) * n[1]) / (l * l)) * s; return v < -0.4 ? 1 : v > 0.5 ? -1 : floor((px + py) * 0.5) % 9 === 0 ? -1 : 0; }), longe ? 'λN0' : VELHA, TINTO); };
    viga([50, 44], [47, 13], 3.4, true); viga([15, 45], [17, 8], 3.8); viga([7, 6], [38, 17], 3.6); viga([36, 26], [59, 41], 3.2);
    for (const [x, y] of [[16, 9], [18, 11], [46, 16]]) t.ponto(x, y, 'φ');
    t.parte(capsula([18, 24], [26, 13], 1.6), 'λN0', TINTO);
    for (const [x, y, r] of [[10, 45, 4], [20, 46, 3.4], [44, 45.4, 4.6], [55, 45, 3.2], [35, 46, 2.6]]) seixo(t, x, y, r, PEDRA_DA_MINA);
    return t.contornar().m;
  },
  carrinhoTombado() { // virado de lado, com a boca para a direita e a carga no chão
    const t = new Tela(66, 42);
    t.parte(poligono([[13, 14], [40, 8], [43, 34], [15, 32]], (x, y) => { const v = (y - 11 + (x - 13) * 0.16) / 5; return v - floor(v) < 0.2 ? 'N' : v < 1.2 ? 1 : v > 3.4 ? -1 : 0; }), VELHA, TINTO);
    t.parte(poligono([[39, 6], [45, 5], [48, 36], [42, 36]], (x) => (x < 42.4 ? 1 : x > 45.4 ? -1 : 0)), FERRO_VELHO, TINTO); // aro da boca
    t.parte(poligono([[45.4, 8], [49, 12], [50.6, 32], [48, 35]], 0), '0ΛX', TINTO);
    for (const [x, x2] of [[19, 20], [30, 32]]) t.parte(capsula([x, 13 - (x - 19) * 0.16], [x2, 32], 1.4), FERRO_VELHO, TINTO);
    t.parte(capsula([12, 15], [13, 31], 1.6), FERRO_VELHO, TINTO); roda(t, 8.6, 14, 4.4, 6); roda(t, 9.6, 30.4, 4.4, 6);
    for (const [x, y, r] of [[53, 35, 4], [59, 36.4, 2.8], [48, 37, 3]]) seixo(t, x, y, r, PEDRA_DA_MINA); cristal(t, 56, 33, 2, 5, 0.7, 'τυω'); cristal(t, 51, 32, 1.7, 4.4, -0.5, 'τυω');
    return t.contornar().m;
  },
  cristaisDaMina() {
    const t = new Tela(44, 38);
    for (const [x, y, l, h, g] of [[13, 30, 3, 13, -0.5], [31, 30, 3.2, 12, 0.5], [19, 30, 4, 21, -0.14], [26, 31, 3.4, 16, 0.2], [9, 31, 2.2, 7, -0.8], [36, 31, 2.2, 6, 0.85]]) cristal(t, x, y, l, h, g, 'τυω');
    for (const [x, y, r] of [[9, 32, 4.4], [17, 33, 5], [27, 33, 5], [35, 32.4, 4]]) seixo(t, x, y, r, PEDRA_DA_MINA);
    return t.contornar().m;
  },
  basaltoQuebrado() { // colunas de seis lados, cada uma quebrada numa altura
    const t = new Tela(58, 46);
    const coluna = (x, pe, h, r) => {
      t.parte((px, py) => { const u = (px - x) / r; const c = 2.6 * (1 - max(0, abs(u) - 0.5) * 2); return abs(u) > 1 || py < pe - h || py > pe + c ? null : abs(u + 0.5) < 0.09 ? 1 : u < -0.5 ? 0 : u < 0.5 ? 0 : -1; }, 'զըթ', { tinta: 'K', cortes: [0.4, -0.4] });
      for (let i = 1; i * 8 < h; i++) t.parte((px, py) => (abs(px - x) < r - 1 && abs(py - (pe - h + i * 8 + (1 - abs(px - x) / r) * 2)) < 0.5 ? 0 : null), 'թթթ');
      t.parte(poligono([[x - r, pe - h], [x - r * 0.5, pe - h - 2.8], [x + r * 0.5, pe - h - 2.8], [x + r, pe - h], [x + r * 0.5, pe - h + 2.8], [x - r * 0.5, pe - h + 2.8]], (px, py) => (px + py * 2 < x + (pe - h) * 2 ? 1 : 0)), 'զէը', TINTO);
    };
    coluna(26, 36, 27, 6.4); coluna(14, 38, 17, 6); coluna(37, 38, 13, 6); coluna(24, 41, 8, 6.2);
    const [a, b] = [[41, 40], [53, 37]]; t.parte(capsula(a, b, 4), 'էըթ', TINTO); t.parte(elipse(53.4, 37, 2.6, 4.2), 'զէը', TINTO); // o pedaço que caiu
    for (const [x, y, r] of [[9, 41.6, 3], [34, 43, 2.6]]) seixo(t, x, y, r, 'էըթ');
    return t.contornar().m;
  },
  cranioDeLagarto() {
    const t = new Tela(56, 34); const OSSO = 'ДЖΔ';
    t.parte(poligono([[17, 23], [48, 24], [52, 27], [46, 30], [20, 30], [13, 27]], (_, y) => (y < 25.6 ? 1 : 0)), OSSO, TINTO); // queixo
    t.parte(poligono([[5, 14], [11, 6], [22, 4], [31, 9], [44, 13], [52, 17], [53, 22], [46, 24], [30, 23], [20, 25], [10, 23]], (x, y) => (y < 9 + (x - 14) * 0.2 ? 1 : y > 19 ? -1 : 0)), OSSO, TINTO);
    t.parte(poligono([[4, 14], [1.6, 8], [10, 7]], 1), OSSO, TINTO); t.parte(poligono([[13, 6], [10, 1.4], [20, 5]], 1), OSSO, TINTO); // cristas
    t.parte(elipse(24, 13.4, 4.4, 4, 0.2), 'XXX', { tinta: 'Δ' }); t.parte(elipse(12, 16, 2.6, 4, 0.2), 'XXX', { tinta: 'Δ' }); t.parte(elipse(47.4, 17, 1.6, 1.1, 0.4), 'XXX');
    for (let i = 0; i < 7; i++) { const x = 25 + i * 3.7; t.parte(poligono([[x - 1.3, 23], [x + 1.3, 23], [x, 27.4 - (i % 2)]], (px) => (px < x ? 1 : 0)), 'БДЖ', { tinta: 'Δ' }); }
    t.parte(capsula([31, 12], [34, 17], 0.5), 'ΔΔΔ'); t.parte(capsula([34, 17], [32, 20], 0.5), 'ΔΔΔ');
    return t.contornar().m;
  },
  pedraComBrasa() { // caiu da lava e ainda não esfriou por dentro
    const t = new Tela(40, 30); const forma = poligono([[5, 23], [6, 13], [13, 6], [24, 4], [33, 10], [35, 21], [30, 26], [11, 26]], (x, y) => { const k = (18 - x) * 0.45 + (14 - y); return k > 5 ? 1 : k > -5 ? 0 : -1; });
    t.parte(forma, 'էըթ', TINTO);
    const risca = (p, r, c) => { for (let i = 1; i < p.length; i++) t.parte(corte(capsula(p[i - 1], p[i], r), (x, y) => forma(x, y) !== null), c); };
    const fendas = [[[13, 24], [16, 18], [14, 13], [19, 9]], [[16, 18], [24, 17], [29, 21]], [[24, 17], [27, 11]]]; for (const p of fendas) risca(p, 1.5, 'եեե'); for (const p of fendas) risca(p, 0.7, 'դդդ'); for (const [x, y] of [[16, 18], [20, 17], [15, 21], [24, 17]]) t.ponto(x, y, 'գ');
    seixo(t, 36, 25, 2.6, 'էըթ'); seixo(t, 4.6, 26, 2.2, 'էըթ');
    return t.contornar().m;
  },
};
