// O Rei Gigante, com a coroa à parte, e o que ele deixa no chão: a cratera, a bota que desce e a pedra que rola.
// As botas são a parte mais clara do corpo: é nelas que se olha para saber onde ele vai pisar.
// A coroa é um desenho solto, para rachar e cair com a luta. Quem a põe no lugar é coroaEm.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, PI } = Math;
const PELE = '123'; const LONGE = '233'; const MANTO = 'ИЙЦ'; const PELICA = 'ΓΔΛ'; const BOTA = 'БДЖ'; const FERRO = 'φχψ'; const NEVE = 'wtT'; const GELO = 'iIJ'; const PEDRA = 'αβγ';
const LARGURA = 200; const ALTURA = 186; const CHAO = 171; const MEIO = 92;
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;

/** Tufos de pelo em fila entre dois pontos. */
function franja(t, a, b, n, r, rampa, tinta = null) {
  for (let i = 0; i < n; i++) { const c = entre(a, b, i / (n - 1)); t.parte(elipse(c[0], c[1] + (i % 2) * 1.6, r, r * 1.05 + (i % 3) * 0.7), rampa, { tinta: i ? null : tinta, cortes: [0.12, -0.55] }); }
}

/** Bloco de pedra que ele arranca do chão ou da muralha: a luz fica sempre em cima, mesmo girando. */
function bloco(t, [x, y], r, giro) {
  const p = (a, k) => [x + cos(a + giro) * r * k, y + sin(a + giro) * r * k * 0.94]; const luz = (px, py) => ((x - px) * 0.5 + (y - py) * 0.87) / r;
  t.parte(poligono([p(-2.75, 1), p(-2, 0.98), p(-1.1, 1.06), p(-0.4, 0.96), p(0.4, 1.04), p(1.1, 0.95), p(1.9, 1.05), p(2.6, 0.97)], (px, py) => { const v = luz(px, py) + (acaso(floor(px / 4) + floor(py / 4) * 13) - 0.5) * 0.24; return v > 0.36 ? 1 : v > -0.34 ? 0 : -1; }), PEDRA, { tinta: 'K' });
  t.parte(capsula(p(-1.9, 0.86), p(0.3, 0.2), 0.7), 'γγγ'); t.parte(capsula(p(0.3, 0.2), p(1.6, 0.8), 0.7), 'δδδ'); t.parte(capsula(p(0.3, 0.2), p(0.7, 0.84), 0.7), 'γγγ'); // juntas
  for (const [a, k] of [[-2.4, 0.66], [2.2, 0.6], [-0.7, 0.72]]) t.parte(elipse(...p(a, k), r * 0.16, r * 0.12), luz(...p(a, k)) > 0 ? 'wtt' : 'TTo'); // neve presa
}

/**
 * Pontos em relação ao meio do chão. pes: [x, altura, giro da bota] (perto, longe). maos: (perto, longe). segura: raio da pedra nas mãos.
 * atola: a perna de perto entrou no buraco. deita: de bruços. neve: quanto a neve sobe em volta.
 */
function gigante({ quadril, peito, cabeca, giro = 0, pes, maos, capa = 0, boca = 0, furia = false, dorme = false, segura = 0, pedraEm = null, atola = false, deita = false, neve = 0, some = 0, tonto = 0 }) {
  const t = new Tela(LARGURA, ALTURA);
  const no = ([x, y]) => [MEIO + x, CHAO + y];
  const h = no(quadril); const p = no(peito); const c = no(cabeca);
  const comp = hypot(p[0] - h[0], p[1] - h[1]) || 1; const d = [(p[0] - h[0]) / comp, (p[1] - h[1]) / comp]; const n = [-d[1], d[0]]; // d: do quadril ao peito; n: para a frente
  const tr = (u, v) => [h[0] + d[0] * u * comp + n[0] * v, h[1] + d[1] * u * comp + n[1] * v]; // u: 0 no quadril, 1 no peito

  /** Bota de cano alto: pele no alto, tiras e bico de ferro. "g" gira o pé: negativo levanta o bico. */
  const bota = ([x, y], g, longe) => {
    const em = (u, v) => [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g)]; const cor = longe ? 'ДЖk' : BOTA;
    t.parte(capsula(em(-4, -20), em(-3, -8), 10.4, 10), cor, { tinta: 'K', cortes: [0.3, -0.45] });
    t.parte(poligono([em(-13, -9), em(4, -11), em(15, -8.6), em(20.4, -4.6), em(21, 0), em(-13.6, 0)], (px, py) => { const [a, b] = [px - x, py - y]; const v = -a * sin(g) + b * cos(g); return v < -7 ? 1 : v < -2.6 ? 0 : -1; }), cor, { tinta: 'K' });
    t.parte(poligono([em(9, -10.4), em(16, -8.6), em(21.4, -4.6), em(22, 0), em(9, 0)], (px, py) => (py < y - 6 ? 1 : py < y - 2.4 ? 0 : -1)), longe ? 'χψδ' : FERRO, { tinta: 'K' });
    t.parte(capsula(em(-13, 0.2), em(20, 0.2), 1.4), 'kkK'); // sola
    for (const v of [-13.6, -8]) t.parte(capsula(em(-13.4, v), em(6.4, v - 1), 1.1), longe ? 'NkK' : 'λNk');
    franja(t, em(-14, -27), em(7, -28), 5, 4.6, longe ? 'tTo' : NEVE, 'K');
  };
  const perna = (i) => {
    const longe = i === 1; const [x, y, g = 0] = pes[i]; const q = no([x, y]); const quad = tr(0.02, longe ? 9 : -8);
    if (deita) { t.parte(capsula(quad, [q[0], q[1] - 8], 14, 11), longe ? 'ЙЦЦ' : MANTO, { tinta: 'K' }); bota(q, g, longe); return; }
    const tornozelo = [q[0] - 4 * cos(g) + 24 * sin(g), q[1] - 24 * cos(g) - 4 * sin(g)]; const l = hypot(tornozelo[0] - quad[0], tornozelo[1] - quad[1]);
    const dobra = min(20, max(2, 66 - l) * 0.62); const j = [(quad[0] + tornozelo[0]) / 2 + dobra * 0.8, (quad[1] + tornozelo[1]) / 2 - dobra * 0.35];
    t.parte(capsula(quad, j, 15, 12), longe ? 'ЙЦЦ' : MANTO, { tinta: 'K' }); t.parte(capsula(j, tornozelo, 11.4, 9.4), longe ? 'ЙЦЦ' : MANTO, { tinta: 'K' });
    t.parte(elipse(j[0] + 3, j[1], 7.4, 8.4), longe ? 'χψδ' : FERRO, { tinta: 'K' }); // joelheira
    if (atola && !longe) { // o buraco engoliu a bota: borda de gelo em pé, por cima da canela
      const [bx, by] = [q[0] - 3, q[1] + 1];
      t.parte(elipse(bx, by - 5, 26, 7.4), 'XXX', { tinta: 'K' }); t.parte(capsula(j, [tornozelo[0], by - 4], 11.4, 10), MANTO, { tinta: 'K' });
      for (let k = 0; k < 9; k++) { const a = 0.1 + (k / 8) * 2.94; const b = [bx + cos(a) * 26, by - 4 + sin(a) * 6]; const e = 9 + acaso(k + 3) * 8; t.parte(poligono([[b[0] - 4.6, b[1] + 2], [b[0] + cos(a) * 5, b[1] - e], [b[0] + 4.6, b[1] + 2]], (px) => (px < b[0] + cos(a) * 2 ? 1 : 0)), GELO, { tinta: 'K' }); }
      return;
    }
    bota(q, g, longe);
  };
  const braco = (i) => {
    const longe = i === 1; const o = tr(0.98, longe ? 17 : -17); const m = no(maos[i]); const cor = longe ? LONGE : PELE;
    const l = hypot(m[0] - o[0], m[1] - o[1]) || 1; const dobra = min(17, max(1, 66 - l) * 0.5) * (m[1] < o[1] - 8 ? -1 : 1) * (longe ? 0.8 : 1);
    const j = [(o[0] + m[0]) / 2 - ((m[1] - o[1]) / l) * dobra * -1 * (longe ? 1 : -1), (o[1] + m[1]) / 2 + ((m[0] - o[0]) / l) * dobra];
    t.parte(capsula(o, j, 12.4, 10), cor, { tinta: 'K' }); t.parte(capsula(j, m, 10, 9), cor, { tinta: 'K' });
    const [a, b] = [entre(j, m, 0.3), entre(j, m, 0.76)]; t.parte(capsula(a, b, 11), longe ? 'χψδ' : FERRO, { tinta: 'K', cortes: [0.4, -0.3] }); // braçadeira
    if (!longe) for (const k of [0.2, 0.8]) { const q = entre(a, b, k); t.ponto(q[0] - 2, q[1] - 2, 'w'); t.ponto(q[0] - 1, q[1] - 2, 'w'); }
    t.parte(elipse(m[0] + 1, m[1], 11.4, 10.4), cor, { tinta: 'K' });
    for (const k of [-4.4, 0, 4.4]) t.parte(capsula([m[0] + 4 + k * 0.3, m[1] + k + 1.4], [m[0] + 10.6, m[1] + k + 0.4], 0.7), '333'); // dedos
    if (!longe) { // ombreira: uma ameia da própria muralha, com neve em cima
      const q = [o[0] - 1, o[1] - 3]; const s = d[0] * 0.8; const em = (u, v) => [q[0] + u * cos(s) - v * sin(s), q[1] + u * sin(s) + v * cos(s)];
      t.parte(poligono([em(-16, -7), em(13, -9), em(15, 7), em(-14, 10)], (px, py) => (py < q[1] - 1 ? 1 : px < q[0] + 6 ? 0 : -1)), PEDRA, { tinta: 'K' });
      for (const u of [-14.6, -3.4, 7]) t.parte(poligono([em(u, -14), em(u + 7, -14.6), em(u + 7.4, -6.6), em(u, -6)], (px) => (px < q[0] + u + 3 ? 1 : 0)), PEDRA, { tinta: 'K' });
      for (const u of [-14.6, -3.4, 7]) t.parte(poligono([em(u, -14.4), em(u + 7, -15), em(u + 7, -11.6), em(u + 4, -10.4), em(u, -11.4)], 1), NEVE);
      t.parte(capsula(em(-13, 1), em(13, -1), 0.7), 'γγγ'); t.parte(capsula(em(-3, 1), em(-2.6, 8), 0.7), 'γγγ');
    }
  };

  // Manto de pele nas costas, até o joelho
  if (!deita) {
    const topo = tr(1.06, -24); const fim = [h[0] - 24 - capa * 16, h[1] + 30 - capa * 9];
    t.parte(poligono([tr(1.1, 4), topo, [misto(topo[0], fim[0], 0.55) - 7 - capa * 3, misto(topo[1], fim[1], 0.55)], [fim[0] - 6, fim[1] - 5], [fim[0] - 2, fim[1] + 1], [fim[0] + 5, fim[1] - 3], [fim[0] + 10, fim[1] + 5], [fim[0] + 17, fim[1]], [fim[0] + 24, fim[1] + 5], [h[0] + 6, h[1] + 14]], (px, py) => { const u = px - misto(topo[0], fim[0], (py - topo[1]) / (fim[1] - topo[1] || 1)); return u < 3 ? 1 : floor((u + py * 0.2) / 7) % 2 ? 0 : -1; }), PELICA, { tinta: 'K' });
  }
  perna(1); braco(1);
  if (pedraEm && segura && maos[0][1] > -60) bloco(t, no(pedraEm), segura, 0.4);
  if (!atola) perna(0);
  // Tronco: barril largo no peito, com a cota escura e a barriga de couro
  const tronco = capsula(h, p, 24, 29); const caixa = { caixa: tronco.caixa };
  const uv = (x, y) => { const a = x - h[0]; const b = y - h[1]; return [(a * d[0] + b * d[1]) / comp, a * n[0] + b * n[1]]; };
  t.parte(tronco, MANTO, { tinta: 'K', cortes: [0.45, -0.35] });
  t.parte(Object.assign((x, y) => { const v = tronco(x, y); if (v === null) return null; const [u, w] = uv(x, y); return u > 0.1 && u < 0.86 && w > -8 && abs(floor(u * comp / 7) % 2) !== 2 ? ((floor((u * comp) / 7) + floor(w / 7)) % 2 ? v * 0.9 : v - 0.45) : null; }, caixa), FERRO, { tinta: 'Ц', cortes: [0.42, -0.35] }); // placas quadradas, como tijolos
  if (atola) perna(0);
  // Saiote de pele e cinto, com uma grade de portão na fivela
  if (!deita) for (let i = 0; i < 6; i++) { const v = -23 + i * 9.4; const a = tr(0.02, v); const b = tr(-0.34 - (i % 2) * 0.07, v * 1.08 - 1); t.parte(capsula(a, b, 6.4, 4.4), i % 2 ? PELICA : 'ΔΛk', { tinta: 'K' }); }
  t.parte(Object.assign((x, y) => { const v = tronco(x, y); const [u] = uv(x, y); return v === null || abs(u * comp - 4) > 4.6 ? null : v; }, caixa), 'κλN', { tinta: 'K' });
  const f = tr(4 / comp, 12); t.parte(poligono([[f[0] - 8, f[1] - 7], [f[0] + 8, f[1] - 7], [f[0] + 8, f[1] + 6], [f[0], f[1] + 10], [f[0] - 8, f[1] + 6]], (x, y) => (x + y < f[0] + f[1] ? 1 : 0)), 'Yyz', { tinta: 'K' });
  for (const k of [-4, 0, 4]) t.parte(capsula([f[0] + k, f[1] - 4], [f[0] + k, f[1] + 5], 0.8), 'KKK'); t.parte(capsula([f[0] - 5, f[1]], [f[0] + 5, f[1]], 0.8), 'KKK');
  // Gola de neve
  if (deita) franja(t, tr(1.12, -27), tr(1.2, 0), 5, 9, NEVE, 'K'); else franja(t, tr(1.12, -27), tr(1.3, 26), 9, 9, NEVE, 'K');

  // Cabeça enterrada nos ombros
  const cs = cos(giro); const sn = sin(giro); const em = (u, v) => [c[0] + u * cs - v * sn, c[1] + u * sn + v * cs];
  t.parte(poligono([em(-8, -4), em(-19, -7), em(-15, 1), em(-8, 6)], 1), PELE, { tinta: 'K' }); // orelha
  t.parte(elipse(...em(0, 0), 15.4, 16, giro), PELE, { tinta: 'K', cortes: [0.42, -0.42] });
  t.parte(poligono([em(-15, -9), em(-10, -15), em(8, -16), em(13, -9), em(4, -9.6), em(-6, -7), em(-13, 4)], (_, y) => (y < c[1] - 11 ? 1 : 0)), 'tTo', { tinta: 'K' }); // cabelo ralo, que a coroa cobre
  if (dorme) for (const u of [2, 11]) t.parte(capsula(em(u - 2.4, -1), em(u + 2.4, -0.6), 1), 'KKK');
  else if (tonto) for (const u of [2.4, 11]) for (const k of [-2, -1, 0, 1, 2]) { t.ponto(...em(u + k, -1 + k), 'K'); t.ponto(...em(u + k, -1 - k), 'K'); t.ponto(...em(u + k + 1, -1 + k), 'K'); }
  else for (const [u, r] of [[2.4, 3.4], [11.4, 2.7]]) { t.parte(elipse(...em(u, 0.4), r, 3), 'KKK'); t.parte(elipse(...em(u + 0.4, 0.8), r - 1, 1.9), furia ? '544' : 'Aaa', { cortes: [0.5, -2] }); }
  t.parte(capsula(em(-4, -6), em(5.6, -5 + (furia ? 1.4 : 0)), 2.5), NEVE, { tinta: 'K' }); t.parte(capsula(em(8.8, -4.8 + (furia ? 1.4 : 0)), em(15, -6.6), 2.1), NEVE, { tinta: 'K' }); // sobrancelhas de geada
  t.parte(elipse(...em(9.6, 5.6), 5.4, 4.2), PELE, { tinta: '3', cortes: [0.2, -0.5] }); // nariz
  // Barba de gelo: pingentes que descem até o peito
  const abre = boca * 7;
  if (abre > 1) t.parte(elipse(...em(6, 11 + abre * 0.4), 7, 2 + abre * 0.7), 'gkK', { tinta: 'K' });
  const cai = (u, v, x) => { const q = em(u, v); return [q[0] + x - sn * 3, q[1]]; };
  [[-9, 13], [-4.6, 24], [1, 32], [6.6, 27], [12, 15]].forEach(([u, l], i) => {
    const e = i === 0 || i === 4 ? 4 : 5; const base = 9 + abre + (i === 0 || i === 4 ? -3 : 0); const q = cai(u, base, 0); const k = deita ? 0.45 : 1;
    t.parte(poligono([[q[0] - e, q[1]], [q[0] + e, q[1]], [q[0] + e * 0.7, q[1] + l * 0.5 * k], [q[0] + (i - 2) * 0.8, q[1] + l * k], [q[0] - e * 0.8, q[1] + l * 0.46 * k]], (x) => (x < q[0] - 1.4 ? 1 : x < q[0] + 2 ? 0 : -1)), GELO, { tinta: 'K' });
  });
  t.parte(capsula(em(-7, 8.4 + abre * 0.3), em(3, 7), 3.2, 3.6), NEVE, { tinta: 'K' }); t.parte(capsula(em(9, 7), em(16, 8.6 + abre * 0.3), 3.4, 2.4), NEVE, { tinta: 'K' }); // bigode

  if (pedraEm && segura && maos[0][1] <= -60) bloco(t, no(pedraEm), segura, 0.4);
  braco(0);
  if (some) t.desfazer(some, 5);
  acabar(t.m);
  // Neve levantada: sem contorno, porque é pó
  if (neve) for (let i = 0; i < 21; i++) {
    const a = PI + (i / 20) * PI; const k = 46 + acaso(i) * 40; const q = [min(LARGURA - 9, MEIO + 10 + cos(a) * k), CHAO - 1 - abs(sin(a)) * neve * acaso(i + 7) * 13 - neve * acaso(i + 9) * 6]; const e = (2.6 + acaso(i + 3) * 3.8) * min(1.15, 0.5 + neve * 0.55);
    t.parte(elipse(q[0] - e * 0.8, q[1] + e * 0.2, e * 0.8, e * 0.55), NEVE); t.parte(elipse(q[0] + e * 0.7, q[1] + e * 0.1, e, e * 0.7), NEVE); t.parte(elipse(q[0], q[1] - e * 0.3, e, e * 0.8), NEVE);
    t.ponto(q[0] + cos(a) * e * 2.4, q[1] - e * 1.6, 'w');
  }
  return t.m;
}

// ---------------------------------------------------------------- Poses

/** Passo lento: o pé sobe pouco, demora no ar e o corpo inteiro cai em cima dele. */
function passo(f) {
  const pe = (x, fase) => [x + sin(f + fase) * 17, -max(0, cos(f + fase)) * 9, -max(0, cos(f + fase)) * 0.24 * sin(f + fase + 0.4)];
  const cai = abs(sin(f)) * 2.6; const s = sin(f);
  return { quadril: [-6, -64 + cai], peito: [0 + s * 0.8, -103 + cai], cabeca: [15 + s, -125 + cai * 1.1], giro: 0.04, pes: [pe(-10, 0), pe(8, PI)], maos: [[-20 - s * 15, -54 + cai - max(0, s) * 4], [34 + s * 13, -56 + cai - max(0, -s) * 4]], capa: 0.15 + 0.1 * cos(f * 2) };
}
const POSES = {
  // Pisão: a bota sobe até a cintura, e o corpo se joga para trás para caber
  pisao_aviso_0: { quadril: [-10, -66], peito: [-14, -104], cabeca: [2, -127], giro: 0.08, furia: true, pes: [[24, -26, -0.16], [-8, 0]], maos: [[-44, -78], [34, -92]], capa: 0.2 },
  pisao_aviso_1: { quadril: [-12, -67], peito: [-24, -103], cabeca: [-10, -127], giro: 0.02, furia: true, boca: 0.7, pes: [[36, -46, -0.34], [-10, 0]], maos: [[-60, -100], [26, -116]], capa: 0.35 },
  pisao_0: { quadril: [2, -54], peito: [22, -88], cabeca: [42, -106], giro: 0.26, furia: true, boca: 1, pes: [[46, 0], [-26, 0]], maos: [[-16, -44], [60, -66]], neve: 1, capa: 0.9 },
  pisao_1: { quadril: [2, -56], peito: [18, -92], cabeca: [36, -111], giro: 0.2, furia: true, boca: 0.5, pes: [[44, 0], [-24, 0]], maos: [[-14, -46], [54, -58]], neve: 0.6, capa: 0.5 },
  pisao_2: { quadril: [0, -60], peito: [10, -98], cabeca: [26, -119], giro: 0.1, furia: true, pes: [[36, 0], [-18, 0]], maos: [[-16, -50], [46, -54]], neve: 0.25, capa: 0.25 },
  // Onda: os dois punhos no alto e depois no chão
  onda_aviso_0: { quadril: [-8, -60], peito: [-6, -98], cabeca: [10, -118], giro: -0.12, furia: true, boca: 0.4, pes: [[-22, 0], [16, 0]], maos: [[-34, -132], [38, -134]], capa: 0.2 },
  onda_aviso_1: { quadril: [-10, -62], peito: [-16, -99], cabeca: [0, -118], giro: -0.24, furia: true, boca: 1, pes: [[-24, 0], [16, 0]], maos: [[-36, -150], [26, -154]], capa: 0.35 },
  onda_0: { quadril: [-20, -52], peito: [18, -72], cabeca: [44, -82], giro: 0.42, furia: true, boca: 1, pes: [[-38, 0], [0, 0]], maos: [[52, -10], [72, -12]], neve: 1.1, capa: 1 },
  onda_1: { quadril: [-20, -53], peito: [17, -74], cabeca: [42, -86], giro: 0.34, furia: true, boca: 0.7, pes: [[-38, 0], [0, 0]], maos: [[50, -10], [70, -11]], neve: 0.6, capa: 0.6 },
  onda_2: { quadril: [-18, -54], peito: [14, -80], cabeca: [36, -95], giro: 0.24, furia: true, boca: 0.2, pes: [[-36, 0], [2, 0]], maos: [[42, -12], [62, -14]], neve: 0.25, capa: 0.3 },
  // Varrida: o braço de perto vai atrás das costas e volta rente ao chão
  varrida_aviso_0: { quadril: [-6, -60], peito: [-8, -97], cabeca: [8, -119], giro: 0.1, furia: true, pes: [[-26, 0], [18, 0]], maos: [[-58, -72], [40, -82]], capa: 0.2 },
  varrida_aviso_1: { quadril: [-10, -58], peito: [-18, -94], cabeca: [0, -115], giro: 0.12, furia: true, boca: 0.6, pes: [[-30, 0], [18, 0]], maos: [[-68, -92], [44, -90]], capa: 0.3 },
  varrida_0: { quadril: [-6, -52], peito: [6, -84], cabeca: [28, -102], giro: 0.24, furia: true, boca: 0.8, pes: [[-32, 0], [20, 0]], maos: [[-22, -26], [30, -70]], neve: 0.4, capa: 0.8 },
  varrida_1: { quadril: [-2, -50], peito: [18, -78], cabeca: [42, -93], giro: 0.3, furia: true, boca: 1, pes: [[-34, 0], [22, 0]], maos: [[60, -22], [6, -60]], neve: 0.8, capa: 1 },
  varrida_2: { quadril: [0, -52], peito: [20, -82], cabeca: [42, -100], giro: 0.22, furia: true, boca: 0.8, pes: [[-32, 0], [22, 0]], maos: [[82, -56], [2, -62]], neve: 0.4, capa: 0.7 },
  varrida_3: { quadril: [-2, -57], peito: [12, -92], cabeca: [30, -112], giro: 0.12, furia: true, boca: 0.2, pes: [[-28, 0], [20, 0]], maos: [[66, -92], [14, -62]], capa: 0.35 },
  // Pedra: arranca, ergue junto ao peito e joga rolando
  pedra_aviso_0: { quadril: [-18, -52], peito: [14, -72], cabeca: [36, -86], giro: 0.36, furia: true, boca: 0.4, pes: [[-36, 0], [0, 0]], maos: [[38, -12], [68, -14]], segura: 19, pedraEm: [54, -8], neve: 0.4, capa: 0.3 },
  pedra_aviso_1: { quadril: [-10, -60], peito: [-14, -97], cabeca: [2, -118], giro: -0.06, furia: true, boca: 0.8, pes: [[-26, 0], [16, 0]], maos: [[16, -84], [54, -88]], segura: 21, pedraEm: [38, -92], capa: 0.3 },
  pedra_0: { quadril: [-8, -54], peito: [16, -82], cabeca: [38, -99], giro: 0.28, furia: true, boca: 1, pes: [[-32, 0], [22, 0]], maos: [[52, -40], [80, -44]], segura: 21, pedraEm: [74, -30], capa: 0.9 },
  pedra_1: { quadril: [-4, -52], peito: [22, -78], cabeca: [46, -92], giro: 0.32, furia: true, boca: 0.8, pes: [[-34, 0], [24, 0]], maos: [[68, -24], [88, -34]], neve: 0.6, capa: 0.8 },
  pedra_2: { quadril: [-4, -57], peito: [12, -91], cabeca: [32, -110], giro: 0.16, furia: true, boca: 0.2, pes: [[-28, 0], [22, 0]], maos: [[44, -46], [66, -52]], neve: 0.2, capa: 0.35 },
  // Atolado: uma perna inteira no buraco, a outra dobrada, e os braços procurando chão
  atolado_0: { quadril: [-6, -36], peito: [18, -68], cabeca: [40, -78], giro: 0.1, boca: 0.9, tonto: 1, pes: [[18, 0], [-44, 0]], maos: [[-28, -8], [72, -14]], atola: true, capa: 0.3 },
  atolado_1: { quadril: [-6, -34], peito: [14, -68], cabeca: [34, -82], giro: -0.16, boca: 0.5, tonto: 1, pes: [[18, 0], [-44, 0]], maos: [[-34, -22], [74, -10]], atola: true, capa: 0.45 },
  // Queda: ajoelha, tomba de bruços e a neve cobre. Vira uma colina.
  morte_0: { quadril: [-10, -58], peito: [-14, -96], cabeca: [0, -118], giro: -0.34, boca: 1, pes: [[-26, 0], [20, 0]], maos: [[-52, -70], [36, -100]], capa: 0.2 },
  morte_1: { quadril: [-14, -34], peito: [6, -68], cabeca: [28, -82], giro: 0.4, boca: 0.4, dorme: true, pes: [[-44, 0], [-24, 0]], maos: [[30, -12], [58, -16]], neve: 0.6, capa: 0.3 },
  morte_2: { quadril: [-30, -22], peito: [14, -26], cabeca: [48, -20], giro: 0.34, dorme: true, deita: true, pes: [[-72, 0, 0.2], [-62, 0, 0.1]], maos: [[52, -8], [74, -10]], neve: 1.4 },
  morte_3: { quadril: [-30, -20], peito: [14, -24], cabeca: [48, -17], giro: 0.36, dorme: true, deita: true, pes: [[-72, 0, 0.2], [-62, 0, 0.1]], maos: [[52, -8], [74, -10]], neve: 0.9, some: 0.36 },
  morte_4: { quadril: [-30, -20], peito: [14, -24], cabeca: [48, -17], giro: 0.36, dorme: true, deita: true, pes: [[-72, 0, 0.2], [-62, 0, 0.1]], maos: [[52, -8], [74, -10]], neve: 0.3, some: 0.76 },
};
for (let i = 0; i < 8; i++) POSES[`anda_${i}`] = passo((i / 8) * TAU);

const COROAS = {}; // calculado uma vez: a cena pergunta todo quadro
for (const [nome, { cabeca: [x, y], giro = 0 }] of Object.entries(POSES)) {
  const v = -21; // do meio da cabeça ao meio da coroa
  COROAS[`gigante_${nome}`] = /morte_[2-4]/.test(nome) ? null : { x: Math.round(MEIO + x - 1 * cos(giro) - v * sin(giro) - LARGURA / 2), y: Math.round(CHAO + y - sin(giro) + v * cos(giro) - ALTURA / 2), g: giro };
}
/** Onde a coroa assenta em cada quadro do Rei, contado do meio do desenho e sem espelhar: { x, y, g }. "g" é quanto ela gira. null quando ela não aparece. O mesmo objeto a cada chamada. */
export const coroaEm = (quadro) => COROAS[quadro] ?? null;

export function quadrosDoGigante() {
  const d = {};
  for (const [nome, p] of Object.entries(POSES)) d[`gigante_${nome}`] = sombrearChao(gigante(p), [MEIO + 4, CHAO, 48, 5]);
  return d;
}

// ---------------------------------------------------------------- Coroa

/** Um anel de muralha com ameias. A segunda perdeu uma delas e rachou de cima a baixo. */
function coroa(rachada) {
  const t = new Tela(56, 34);
  const curva = (x) => 24 + (1 - ((x - 28) / 17) ** 2) * 4.4; // a borda da frente desce no meio
  t.parte(elipse(28, 23, 17, 4.6), 'ψψδ', { tinta: 'K' }); // o fundo, visto por cima
  for (const x of [15, 26, 37]) t.parte(poligono([[x, 13], [x + 6, 13], [x + 6, 22], [x, 22]], 0), 'χψδ', { tinta: 'K' });
  t.parte((x, y) => (abs(x - 28) > 17.4 || y < curva(x) - 10.4 || y > curva(x) ? null : x < 19 ? 1 : x < 34 ? 0 : -1), FERRO, { tinta: 'K' });
  [11, 21, 31, 40].forEach((x, i) => {
    if (rachada && i === 2) return;
    const y = curva(x + 3) - 9.4; t.parte(poligono([[x, y - 10], [x + 6.4, y - 10], [x + 6.4, y + 1], [x, y + 1]], (px) => (px < x + 2.4 ? 1 : i > 2 ? -1 : 0)), FERRO, { tinta: 'K' });
    t.parte(poligono([[x, y - 10], [x + 6.4, y - 10], [x + 6.4, y - 7.6], [x + 3.4, y - 6.4], [x, y - 7.4]], 1), NEVE);
  });
  t.parte((x, y) => (abs(x - 28) > 17.4 || abs(y - curva(x) + 2.4) > 1.7 ? null : x < 22 ? 1 : x < 34 ? 0 : -1), 'Yyz', { tinta: 'K' }); // aro de ouro
  t.parte(poligono([[28, 18], [32, 22.6], [28, 27.4], [24, 22.6]], (x, y) => (x + y < 49.6 ? 1 : x + y < 52 ? 0 : -1)), GELO, { tinta: 'K' });
  if (rachada) for (const [a, b] of [[[35, 14], [32, 18]], [[32, 18], [36, 22]], [[36, 22], [33, 28]]]) { t.parte(capsula(a, b, 1), 'KKK'); t.ponto(a[0] + 1.6, a[1] + 1, 'w'); }
  return t.contornar().m;
}

// ---------------------------------------------------------------- Cratera: 0 aberta, 1 acesa (abrigo), 2 rachando (vai prender o pé)

function cratera(q) {
  const t = new Tela(60, 44); const [cx, cy] = [30, 23];
  const raio = (a) => 1 + sin(a * 5 + 1) * 0.05 + sin(a * 3) * 0.04;
  const d = (x, y) => { const a = Math.atan2((y - cy) / 0.62, x - cx); return hypot(x - cx, (y - cy) / 0.62) / raio(a); };
  const acesa = q === 1; const claro = q ? 'iIJ' : 'ЧШЩ';
  const lasca = (a, l, larga) => { // um dente de gelo em pé na borda
    const b = [cx + cos(a) * 23.4, cy + sin(a) * 23.4 * 0.62]; const p = [b[0] + cos(a) * 4, b[1] - l];
    t.parte(poligono([[b[0] - larga, b[1] + 1.6], [b[0] - larga * 0.6 + cos(a) * 2, b[1] - l * 0.55], p, [b[0] + larga * 0.7 + cos(a) * 2, b[1] - l * 0.4], [b[0] + larga, b[1] + 1.6]], (x) => (x < b[0] + cos(a) * 2 - 0.6 ? 1 : x < b[0] + 2 ? 0 : -1)), acesa ? 'wAa' : claro, { tinta: 'K' });
  };
  const N = 12; const dentes = Array.from({ length: N }, (_, i) => (i / N) * TAU + acaso(i) * 0.2);
  for (const [i, a] of dentes.entries()) if (sin(a) <= 0.05) lasca(a, 6 + acaso(i + 4) * 3.4, 3.4);
  t.parte((x, y) => (d(x, y) < 24 ? (y < cy ? 1 : 0) : null), acesa ? 'AaJ' : NEVE, { tinta: 'K' });
  t.parte((x, y) => { const r = d(x, y); if (r > 21) return null; const fundo = d(x, y - 6); return fundo < 15 ? 'X' : y < cy ? (floor(x / 5) % 2 ? 'Э' : 'Ц') : 'Ц'; }, 'XXX', { tinta: acesa ? 'd' : 'K' }); // parede de dentro e o escuro
  if (acesa) { t.parte((x, y) => { const r = d(x, y - 6); return r < 15 && r > 12.6 ? 'd' : null; }, 'ddd'); t.parte((x, y) => { const r = d(x, y); return r < 21 && r > 19.4 ? 'a' : null; }, 'aaa'); }
  for (const [i, a] of dentes.entries()) if (sin(a) > 0.05) lasca(a, 5.4 + acaso(i + 4) * 4.4, 3.8);
  if (q === 2) for (let i = 0; i < 7; i++) { // a borda cede: rachas brancas que correm para dentro e para fora
    const a = (i / 7) * TAU + 0.4; let p = [cx + cos(a) * 15, cy + sin(a) * 9.4];
    for (let k = 1; k < 4; k++) { const b = a + sin(k * 3 + i) * 0.16; const m = [cx + cos(b) * (15 + k * 4.6), cy + sin(b) * (15 + k * 4.6) * 0.62]; t.parte(capsula(p, m, 0.9), k > 2 ? 'aaa' : 'www'); p = m; }
  }
  return t.m;
}

// ---------------------------------------------------------------- Bota que desce do alto, e a pedra que rola

/** A mesma bota do Rei, do tamanho de quem só vê o pé. amassa: no chão, com neve saltando. */
function botona(amassa) {
  const t = new Tela(56, 120); const s = amassa ? 1.03 : 1; const y = 112; const cx = 24.6; const topo = amassa ? 14 : 4;
  const X = (u) => cx + u * s;
  t.parte(poligono([[X(-13), topo], [X(12), topo], [X(12.6), 60], [X(-14.6), 60]], (px, py) => { const u = (px - cx) / 13; return floor(py / 8) % 2 && u > -0.4 ? -u - 0.1 : -u * 0.9 + 0.1; }), MANTO, { tinta: 'K' }); // canela, que some no alto
  t.parte(capsula([X(-1), 62], [X(-1), 98], 16.4 * s, 16 * s), BOTA, { tinta: 'K', cortes: [0.3, -0.45] });
  t.parte(poligono([[X(-17.4), 92], [X(8), 88], [X(22), 93], [X(28.6), 101], [X(29.4), y], [X(-18), y]], (px, py) => (py < 96 ? 1 : py < 106 ? 0 : -1)), BOTA, { tinta: 'K' });
  t.parte(poligono([[X(12), 89.4], [X(22.4), 93], [X(29), 101], [X(29.8), y], [X(12), y]], (px, py) => (py < 97 ? 1 : py < 106 ? 0 : -1)), FERRO, { tinta: 'K' });
  for (const [px, py] of [[16, 98], [16, 106], [24, 105]]) { t.ponto(X(px), py, 'w'); t.ponto(X(px) + 1, py + 1, 'ψ'); }
  t.parte(capsula([X(-17), y], [X(28), y], 2), 'kkK', { tinta: 'K' });
  for (const v of [72, 84]) { t.parte(capsula([X(-17), v], [X(14), v - 2], 2), COURO_DA_BOTA, { tinta: 'K' }); t.parte(poligono([[X(4), v - 5], [X(10), v - 5.4], [X(10), v + 1.4], [X(4), v + 2]], 1), 'Yyz', { tinta: 'K' }); }
  franja(t, [X(-16), 56], [X(16), 55], 7, 6, NEVE, 'K');
  t.contornar();
  if (amassa) for (let i = 0; i < 11; i++) { const e = 2.4 + acaso(i) * 2.6; t.parte(elipse(6.4 + i * 4.3, 115 - acaso(i + 5) * 5 - (i === 0 || i === 10 ? 4 : 0), e * 1.2, e), NEVE); }
  return t.m;
}
const COURO_DA_BOTA = 'λNk';

const pedraQueRola = (i) => { const t = new Tela(48, 48); bloco(t, [24, 24], 21, (i / 4) * TAU); return t.contornar().m; };

/** O que chega junto com ele: fica na folha principal, porque a cena cria essas imagens em qualquer andar. */
export function pecasDoGigante() {
  const d = { coroa_0: coroa(false), coroa_1: coroa(true), bota_0: botona(false), bota_1: botona(true) };
  for (let i = 0; i < 3; i++) d[`cratera_${i}`] = cratera(i);
  for (let i = 0; i < 4; i++) d[`pedra_${i}`] = pedraQueRola(i);
  return d;
}
