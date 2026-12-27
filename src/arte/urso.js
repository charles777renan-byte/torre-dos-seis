// Urso Ancestral, chefe da Gruta: dormiu tanto que a neve juntou nas costas e um pinheiro cresceu nela.
// O corpo é uma corrente quadril-ombro: deitada, ele anda de quatro; em pé, ergue as patas; virada, está caído.
// O pinheiro é um desenho à parte, para perder galhos com a luta. Quem o põe no lugar é pinheiroEm.
import { Tela, capsula, elipse, poligono, TAU } from './boneco.js';
import { acabar, sombrearChao } from './geleiras.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const PELO = 'ΓΔΛ'; const LONGE = 'ΔΛk'; const FOCINHO = 'ιΓΔ'; const NEVE = 'wtT'; const GARRA = 'БДЖ'; const GELO = 'iIJ';
const LARGURA = 188; const ALTURA = 154; const CHAO = 146; const MEIO = 88;
const R0 = 23; const R1 = 26; // raio do corpo no quadril e nos ombros
const misto = (a, b, k) => a + (b - a) * k;
const entre = (a, b, k) => [misto(a[0], b[0], k), misto(a[1], b[1], k)];
const acaso = (n) => ((sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1;

/** Onde o pinheiro finca nas costas, em relação ao meio do chão. */
function peDoPinheiro({ quadril: h, ombro: o }) {
  const l = hypot(o[0] - h[0], o[1] - h[1]); const d = [(o[0] - h[0]) / l, (o[1] - h[1]) / l]; const c = entre(h, o, 0.42);
  return [c[0] + d[1] * (R0 - 1), c[1] - d[0] * (R0 - 1)];
}

/** Pinheiro congelado, da base "o" na direção "ang" (0 é para cima). nivel: 0 cheio, 1 com metade dos galhos, 2 quase só o tronco. */
function pinheiro(t, o, ang, nivel) {
  const em = (u, v) => [o[0] + u * cos(ang) + v * sin(ang), o[1] + u * sin(ang) - v * cos(ang)];
  t.parte(capsula(em(0, -2), em(0, nivel ? 45 : 38), 2.4, 0.9), 'ΓΔΛ', { tinta: 'K' });
  const andares = [[7, 17, 14], [16, 14.4, 13], [25, 11, 12], [33, 7.4, 14]]; // altura, meia largura, tamanho
  andares.forEach(([v, l, a], i) => {
    for (const s of [-1, 1]) {
      const falta = nivel === 2 ? !(i === 1 && s < 0) && !(i === 2 && s > 0) : nivel === 1 ? (i + (s > 0 ? 1 : 0)) % 2 === 0 : false;
      if (falta) { if ((i + s) % 2 === 0 || nivel === 2) t.parte(capsula(em(0, v + 3), em(s * l * 0.42, v + 6), 1.1, 0.6), 'ΔΛk', { tinta: 'K' }); continue; } // toco do galho
      const k = nivel === 2 ? 0.55 : 1;
      t.parte(poligono([em(0, v + a), em(s * l * 0.5 * k, v + a * 0.36), em(s * l * k, v - 2.6), em(s * l * 0.66 * k, v - 0.4), em(s * l * 0.4 * k, v - 3.4), em(s * l * 0.2, v - 0.6), em(0, v - 2.4)], () => (s < 0 ? 1 : -1)), 'μμν', { tinta: 'K' });
      t.parte(poligono([em(0, v + a), em(s * l * 0.5 * k, v + a * 0.36), em(s * l * 0.86 * k, v - 0.8), em(s * l * 0.5 * k, v + a * 0.12), em(s * l * 0.24, v + a * 0.4)], () => (s < 0 ? 1 : 0)), 'wiI'); // neve pousada no galho
      if (!nivel) t.parte(poligono([em(s * l * 0.44 - 1, v - 2), em(s * l * 0.44 + 1, v - 2), em(s * l * 0.44, v - 6)], 1), 'iII'); // pingente
    }
  });
  if (nivel < 2) t.parte(poligono([em(-2, 44.4), em(0, 48), em(2, 44.4)], 1), 'wiI', { tinta: 'K' });
}

/** Garras em leque na ponta de uma pata; "ang" é para onde ela aponta. */
function garras(t, c, ang, rx, comprida) {
  for (const k of [-1, 0, 1]) { const a = ang + k * 0.5; const b = [c[0] + cos(a) * rx * 0.84, c[1] + sin(a) * rx * 0.62 + (k + 1) * 0.6]; t.parte(capsula(b, [b[0] + cos(ang + 0.25) * comprida, b[1] + sin(ang + 0.25) * comprida + 1], comprida > 5 ? 2.2 : 1.7, 0.6), GARRA, { tinta: 'K' }); }
}

/** Tufos de pelo na beira de um membro. */
function tufos(t, a, b, r, n, lado, rampa) {
  const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const e = [-d[1] * lado, d[0] * lado];
  for (let i = 0; i < n; i++) {
    const c = entre(a, b, (i + 0.5) / n); const alto = 4 + (i % 2) * 2.4;
    t.parte(poligono([[c[0] - d[0] * 4 + e[0] * (r - 3), c[1] - d[1] * 4 + e[1] * (r - 3)], [c[0] + d[0] * 2 + e[0] * (r + alto), c[1] + d[1] * 2 + e[1] * (r + alto)], [c[0] + d[0] * 5 + e[0] * (r - 3), c[1] + d[1] * 5 + e[1] * (r - 3)]], i % 2 ? 0 : -1), rampa);
  }
}

/**
 * Pontos em relação ao meio do chão. pes: [x, altura] dos pés de trás (perto, longe). maos: [x, y] das patas da frente.
 * cabeca e giro: onde está e para onde olha. boca: 0 a 1. garra: ângulo das garras da pata de perto quando ela está no ar.
 * caido: de costas, com a cabeça virada e a árvore no chão. neve: quanto a neve sobe em volta.
 */
function urso({ quadril, ombro, cabeca, giro = 0, boca = 0, pes, maos, garra = null, furia = false, dorme = false, caido = false, neve = 0, sopro = 0, some = 0, f = 0 }) {
  const t = new Tela(LARGURA, ALTURA);
  const no = ([x, y]) => [MEIO + x, CHAO + y];
  const h = no(quadril); const o = no(ombro); const c = no(cabeca); const s = caido ? -1 : 1; // s: de que lado ficam as costas
  const comp = hypot(o[0] - h[0], o[1] - h[1]); const d = [(o[0] - h[0]) / comp, (o[1] - h[1]) / comp]; const n = [d[1] * s, -d[0] * s]; // n aponta para as costas

  const membro = (de, ate, dobra, r, longe, pata, noAr) => {
    const rampa = longe ? LONGE : PELO; const l = hypot(ate[0] - de[0], ate[1] - de[1]) || 1;
    const j = [(de[0] + ate[0]) / 2 - ((ate[1] - de[1]) / l) * dobra, (de[1] + ate[1]) / 2 + ((ate[0] - de[0]) / l) * dobra];
    t.parte(capsula(de, j, r, r * 0.82), rampa, { tinta: longe ? 'K' : 'Λ', cortes: [0.42, -0.36] });
    tufos(t, j, ate, r * 0.72, 3, -1, longe ? 'Λkk' : 'ΔΛΛ');
    t.parte(capsula(j, ate, r * 0.8, r * 0.66), rampa, { cortes: [0.42, -0.36] });
    const p = [ate[0] + (noAr === null ? 3 : 0), ate[1]]; const [rx, ry] = pata;
    garras(t, p, noAr ?? 0.35, rx, noAr === null ? 4 : 9);
    t.parte(noAr === null ? elipse(p[0], p[1], rx, ry) : elipse(p[0], p[1], rx, rx * 0.86), rampa, { tinta: longe ? 'K' : 'Λ', cortes: [0.42, -0.3] });
    for (const k of [-1, 1]) { const q = noAr === null ? [p[0] + rx * 0.45 + k * 2.6, p[1] + ry * 0.1] : [p[0] + cos(noAr + k * 0.4) * rx * 0.6, p[1] + sin(noAr + k * 0.4) * rx * 0.6]; t.ponto(q[0], q[1], 'k'); t.ponto(q[0], q[1] + 1, 'k'); }
  };
  const perna = (i) => membro([h[0] + (i ? 6 : -4), h[1] + (caido ? -6 : 5)], no([pes[i][0], pes[i][1] - (caido ? 0 : 5)]), caido ? 6 : -5, 13, i === 1, [10.5, 5.6], caido ? -1.5 : null);
  const braco = (i) => membro([o[0] + (i ? 7 : -1) * (caido ? -1 : 1), o[1] + (caido ? -6 : 6)], no(maos[i]), caido ? -7 : 5, 12, i === 1, [11, 6.4], caido ? -1.4 : maos[i][1] < -8 ? garra ?? -0.6 : null);

  perna(1); braco(1);
  // Rabo curto
  const r = [h[0] - d[0] * 21 + n[0] * 5, h[1] - d[1] * 21 + n[1] * 5]; t.parte(elipse(r[0], r[1], 6, 5), PELO, { tinta: 'K' });
  // Corpo: do quadril ao ombro, com a corcova; pelos na barriga
  const corcova = [o[0] - d[0] * 6 + n[0] * 8, o[1] - d[1] * 6 + n[1] * 8];
  const pecas = [capsula(h, o, R0, R1), elipse(corcova[0], corcova[1], 21, 20)];
  const limite = { caixa: [min(h[0], o[0], corcova[0]) - 27, min(h[1], o[1], corcova[1]) - 27, max(h[0], o[0], corcova[0]) + 27, max(h[1], o[1], corcova[1]) + 27] };
  const corpo = (x, y) => { let v = null; for (const p of pecas) { const k = p(x, y); if (k !== null) v = v === null ? k : max(v, k); } return v; };
  tufos(t, h, o, R0 + 1, 7, s, 'ΔΛΛ');
  const fio = (x, y) => { const q = floor(x / 3) * 7 + floor((y + floor(x / 3) * 2) / 5) * 13; return acaso(q) > 0.86 && floor(y + floor(x / 3) * 2) % 5 < 3; };
  t.parte(Object.assign((x, y) => { const v = corpo(x, y); return v === null ? null : fio(x, y) ? v - 0.5 : v * 0.9; }, limite), PELO, { tinta: 'K', cortes: [0.4, -0.38] });
  // Manto de neve nas costas: a beira escorre em línguas e acaba num fio de gelo
  const borda = (u) => 7 + sin(u * 0.33 + 1) * 3 + abs(sin(u * 0.16)) * -7 + sin(u * 0.9) * 1.2;
  t.parte(Object.assign((x, y) => {
    const u = (x - h[0]) * d[0] + (y - h[1]) * d[1]; const v = (x - h[0]) * n[0] + (y - h[1]) * n[1]; const k = v - borda(u);
    if (k < 0 || u > comp + 16 || corpo(x, y) === null) return null;
    return k < 1.6 ? 'I' : corpo(x + n[0] * 2.4, y + n[1] * 2.4) === null ? 1 : k < 6 ? -1 : acaso(floor(u / 4) + floor(v / 3) * 9) > 0.8 ? 1 : 0;
  }, limite), NEVE);
  // Cristais que cresceram na corcova
  if (!caido) for (const [k, g, l] of [[0.86, 0.3, 13], [1.06, 0.62, 10], [0.66, -0.06, 9]]) {
    const b = [h[0] + d[0] * comp * k + n[0] * 23, h[1] + d[1] * comp * k + n[1] * 23]; const a = atan2(n[1], n[0]) + g * s; const v = [cos(a), sin(a)]; const e = [-v[1], v[0]];
    t.parte(poligono([[b[0] - e[0] * 3.6 - v[0] * 4, b[1] - e[1] * 3.6 - v[1] * 4], [b[0] - e[0] * 3 + v[0] * l * 0.6, b[1] - e[1] * 3 + v[1] * l * 0.6], [b[0] + v[0] * l, b[1] + v[1] * l], [b[0] + e[0] * 3 + v[0] * l * 0.5, b[1] + e[1] * 3 + v[1] * l * 0.5], [b[0] + e[0] * 3.6 - v[0] * 4, b[1] + e[1] * 3.6 - v[1] * 4]], (x, y) => ((x - b[0]) * e[0] + (y - b[1]) * e[1] < -0.8 ? 1 : (x - b[0]) * e[0] + (y - b[1]) * e[1] < 1.4 ? 0 : -1)), GELO, { tinta: 'K' });
  }

  // Pescoço e cabeça. Caído, ela fica de queixo para cima
  t.parte(capsula(entre(o, c, 0.25), entre(o, c, 0.75), 19, 15), PELO, { cortes: [0.42, -0.38] });
  const cs = cos(giro); const sn = sin(giro); const em = (u, v) => [c[0] + u * cs - v * s * sn, c[1] + u * sn + v * s * cs];
  const orelha = (u, longe) => { t.parte(elipse(...em(u, -13), 5.4, 5.4), longe ? LONGE : PELO, { tinta: 'K' }); t.parte(elipse(...em(u + 0.6, -12), 2.8, 2.8), 'kkk'); };
  orelha(5, true);
  const juba = Array.from({ length: 9 }, (_, i) => { const a = 1.3 + i * 0.42; const k = i % 2 ? 21 : 16.4; return em(cos(a) * k - 1, sin(a) * k * 0.9); });
  t.parte(poligono(juba, (x, y) => (-(x - c[0]) * 0.5 - (y - c[1]) * 0.87) / 18), PELO, { cortes: [0.45, -0.3] });
  t.parte(elipse(...em(0, 0), 17, 14.6, giro), PELO, { tinta: 'Λ', cortes: [0.45, -0.34] });
  const abre = boca * 9;
  if (abre > 1) { // queixo solto, com as presas de baixo
    t.parte(poligono([em(6, 5), em(23, 4), em(22, 8 + abre * 0.8), em(9, 7 + abre * 0.7)], 0), 'gkk', { tinta: 'K' });
    t.parte(capsula(em(8, 7 + abre * 0.7), em(20, 8 + abre), 4, 2.8), FOCINHO, { tinta: 'K', cortes: [0.7, -0.2] });
    t.parte(capsula(em(11, 5.4 + abre * 0.7), em(19, 6 + abre * 0.86), 1.7), 'pSS');
    t.parte(capsula(em(20.6, 6 + abre), em(20.8, 1.6 + abre), 1.6, 0.6), 'wwБ');
  }
  t.parte(capsula(em(10, 1.4), em(22, 2.6), 8.6, 6.6), FOCINHO, { tinta: 'K', cortes: [0.36, -0.5] });
  t.parte(elipse(...em(27, -0.6), 3.8, 3.2, giro), 'okK', { tinta: 'K', cortes: [0.6, 0.1] }); // nariz
  if (abre > 1) for (const u of [13, 21.4]) t.parte(capsula(em(u, 6), em(u + 0.3, 11), 1.7, 0.6), 'wwБ', { tinta: 'K' });
  else t.parte(capsula(em(13, 6.8), em(25, 5.4), 0.7), 'kkk');
  // Barba de pingentes: séculos respirando no frio
  for (const [u, l] of [[4, 8], [8.6, 11], [13, 7]]) t.parte(poligono([em(u - 2, 8 + abre * 0.8), em(u + 2, 8 + abre * 0.8), em(u - (caido ? 0 : sn * 3), 8 + l + abre * 0.8)], 1), 'iII', { tinta: 'K' });
  // Olho pequeno sob uma testa pesada, com uma cicatriz antiga
  if (caido) for (const u of [3, 12]) for (const k of [-2, -1, 0, 1, 2]) { t.ponto(...em(u + k, -4 + k), 'K'); t.ponto(...em(u + k, -4 - k), 'K'); t.ponto(...em(u + k + 1, -4 + k), 'w'); }
  else {
    for (const [u, e] of [[4.6, 3.7], [13.4, 2.9]]) {
      t.parte(elipse(...em(u, -4), e, 3.1), 'KKK');
      if (dorme) continue;
      t.parte(elipse(...em(u + 0.4, -3.2), e - 1.1, 1.9), furia ? '544' : 'Yyy', { cortes: [0.5, -2] });
    }
    t.parte(capsula(em(-1, -9.4), em(8.6, -6), 1.9), 'ΔΛΛ'); t.parte(capsula(em(10.8, -6.2), em(17, -8.4), 1.5), 'ΔΛΛ');
    t.parte(capsula(em(1, -11), em(5.6, 1.6), 0.7), 'SSS');
  }
  t.parte(poligono([em(-9, -10), em(-3, -14.8), em(4, -15), em(9, -12), em(5, -10.6), em(1, -11.6), em(-3, -9), em(-6, -10.6)], 1), 'wtT'); // neve na testa
  orelha(-5.6, false);

  perna(0); braco(0);
  if (caido) pinheiro(t, no([-40, -12]), -0.98, 1);
  if (some) t.desfazer(some, 5);
  acabar(t.m);
  // Neve e bafo ficam sem contorno: são pó, não pedra
  if (neve) for (let i = 0; i < 19; i++) {
    const a = PI + (i / 18) * PI; const k = 50 + acaso(i) * 32; const q = [MEIO + 4 + cos(a) * k, CHAO - 1 - abs(sin(a)) * neve * acaso(i + 7) * 13 - neve * acaso(i + 9) * 5]; const e = (2.4 + acaso(i + 3) * 3.4) * min(1.15, 0.5 + neve * 0.55);
    t.parte(elipse(q[0] - e * 0.8, q[1] + e * 0.2, e * 0.8, e * 0.55), NEVE); t.parte(elipse(q[0] + e * 0.7, q[1] + e * 0.1, e, e * 0.7), NEVE); t.parte(elipse(q[0], q[1] - e * 0.3, e, e * 0.8), NEVE);
    t.ponto(q[0] + cos(a) * e * 2.4, q[1] - e * 1.6, 'w');
  }
  if (sopro) for (let i = 0; i < 8; i++) { const q = em(31 + i * 3 * sopro, 6 + sin(i * 2 + f) * 4); const e = 2.8 - i * 0.2; t.parte(elipse(q[0], q[1], e * 1.3, e * 0.8), 'wti'); }
  return t.m;
}

// ---------------------------------------------------------------- Poses

/** Passo de quatro: cada pata num quarto da volta, e o corpo pesado cai um pouco em cada apoio. */
function passo(f) {
  const pata = (x, fase, l = 9) => [x + sin(f + fase) * l, -max(0, cos(f + fase)) * 7];
  const m = [pata(26, 0), pata(40, PI)]; const cai = abs(sin(f)) * 1.8;
  return { f, quadril: [-32, -38 + cai], ombro: [18, -45 + cai * 0.6 - sin(f * 2) * 0.8], cabeca: [52, -46 + sin(f * 2 + 0.6) * 1.8], giro: 0.12 + sin(f * 2) * 0.03, pes: [pata(-40, PI * 1.25), pata(-24, PI * 0.25)], maos: m.map(([x, y]) => [x, y - 6]) };
}
/** Galope: junta tudo embaixo do corpo e estica. */
function galope(i) {
  const k = [0, 0.7, 1, 0.45][i]; const j = [1, 0.35, 0, 0.6][i]; // k esticado, j recolhido
  return { f: i * 1.6, quadril: [-30, -38 - k * 5], ombro: [20, -41 - k * 3 + j * 3], cabeca: [56, -36 - k * 3 + j * 4], giro: 0.2, boca: 0.45, furia: true, sopro: 0.55,
    pes: [[-48 - k * 10 + j * 30, -k * 7], [-34 - k * 12 + j * 32, -k * 10 - 2]], maos: [[22 + k * 24 - j * 16, -7 - k * 5], [36 + k * 24 - j * 18, -7 - k * 7]], neve: 0.5 + (i % 2) * 0.35 };
}
const EM_PE = { quadril: [-20, -38], ombro: [-2, -78], pes: [[-30, 0], [0, 0]] };

const POSES = {
  // Patada: ergue uma pata só, gira o corpo e ela desce rasgando
  patada_aviso_0: { ...EM_PE, ombro: [0, -76], cabeca: [28, -96], giro: 0.12, furia: true, boca: 0.3, maos: [[-16, -100], [34, -62]], garra: -1.9, f: 1 },
  patada_aviso_1: { ...EM_PE, ombro: [-6, -79], cabeca: [22, -100], giro: 0.02, furia: true, boca: 0.7, maos: [[-26, -118], [36, -58]], garra: -2.1, f: 2 },
  patada_0: { quadril: [-26, -36], ombro: [16, -58], cabeca: [44, -68], giro: 0.3, furia: true, boca: 1, pes: [[-40, 0], [-12, 0]], maos: [[62, -40], [32, -10]], garra: 0.9, f: 3 },
  patada_1: { quadril: [-28, -35], ombro: [20, -47], cabeca: [52, -52], giro: 0.3, furia: true, boca: 0.8, pes: [[-42, 0], [-16, 0]], maos: [[64, -7], [36, -6]], f: 4, neve: 0.7 },
  patada_2: { quadril: [-29, -36], ombro: [19, -46], cabeca: [52, -50], giro: 0.22, furia: true, boca: 0.4, pes: [[-42, 0], [-18, 0]], maos: [[60, -6], [36, -6]], f: 5, neve: 0.35 },
  // Investida: cabeça baixa, raspa a neve
  investida_aviso_0: { quadril: [-36, -42], ombro: [12, -34], cabeca: [46, -28], giro: 0.24, furia: true, boca: 0.25, sopro: 0.8, pes: [[-46, 0], [-28, 0]], maos: [[32, -12], [36, -6]], f: 1 },
  investida_aviso_1: { quadril: [-40, -44], ombro: [8, -32], cabeca: [42, -26], giro: 0.28, furia: true, boca: 0.25, sopro: 1.3, pes: [[-50, 0], [-32, 0]], maos: [[8, -6], [34, -6]], f: 3, neve: 0.3 },
  // Teto e rugido: em pé, as duas patas no alto, e o chão treme
  teto_aviso_0: { ...EM_PE, cabeca: [18, -102], giro: -0.45, furia: true, boca: 0.7, maos: [[-14, -112], [46, -100]], garra: -1.5, f: 1 },
  teto_aviso_1: { ...EM_PE, quadril: [-20, -40], ombro: [-6, -80], cabeca: [14, -106], giro: -0.7, furia: true, boca: 1, maos: [[-22, -126], [42, -122]], garra: -1.5, f: 2 },
  teto_0: { quadril: [-28, -36], ombro: [18, -44], cabeca: [50, -52], giro: 0.05, furia: true, boca: 1, pes: [[-42, 0], [-18, 0]], maos: [[44, -7], [58, -7]], f: 3, neve: 1 },
  teto_1: { quadril: [-28, -37], ombro: [17, -46], cabeca: [50, -58], giro: -0.2, furia: true, boca: 1, sopro: 0.75, pes: [[-42, 0], [-18, 0]], maos: [[42, -6], [56, -6]], f: 4, neve: 0.6 },
  teto_2: { quadril: [-29, -37], ombro: [17, -46], cabeca: [51, -54], giro: -0.08, furia: true, boca: 0.6, pes: [[-42, 0], [-18, 0]], maos: [[40, -6], [54, -6]], f: 5, neve: 0.3 },
  // Caído: de costas, patas para o ar, tonto
  caido_0: { quadril: [-22, -27], ombro: [20, -26], cabeca: [54, -20], giro: 0.12, caido: true, boca: 0.8, pes: [[-38, -62], [-16, -66]], maos: [[8, -66], [28, -62]], f: 0, neve: 0.5 },
  caido_1: { quadril: [-22, -26], ombro: [20, -25], cabeca: [54, -18], giro: 0.2, caido: true, boca: 0.9, pes: [[-34, -64], [-20, -62]], maos: [[12, -62], [24, -66]], f: PI, neve: 0.3 },
  // Queda: as pernas cedem, ele deita de bruços e a neve cobre
  morte_0: { ...EM_PE, ombro: [4, -74], cabeca: [32, -90], giro: -0.3, boca: 0.9, maos: [[34, -52], [44, -46]], garra: 0.6, f: 1 },
  morte_1: { quadril: [-28, -32], ombro: [16, -38], cabeca: [48, -40], giro: 0.35, boca: 0.6, dorme: true, pes: [[-44, 0], [-20, 0]], maos: [[36, -6], [52, -6]], f: 2, neve: 0.6 },
  morte_2: { quadril: [-28, -25], ombro: [16, -26], cabeca: [50, -17], giro: 0.12, dorme: true, pes: [[-52, 0], [-30, 0]], maos: [[42, -6], [60, -6]], f: 3, neve: 1.4 },
  morte_3: { quadril: [-28, -23], ombro: [16, -24], cabeca: [50, -14], giro: 0.08, dorme: true, pes: [[-53, 0], [-30, 0]], maos: [[42, -6], [60, -6]], f: 3, neve: 0.8, some: 0.38 },
  morte_4: { quadril: [-28, -23], ombro: [16, -24], cabeca: [50, -14], giro: 0.08, dorme: true, pes: [[-53, 0], [-30, 0]], maos: [[42, -6], [60, -6]], f: 3, neve: 0.3, some: 0.78 },
};
for (let i = 0; i < 8; i++) POSES[`anda_${i}`] = passo((i / 8) * TAU);
for (let i = 0; i < 4; i++) POSES[`investida_${i}`] = galope(i);

const PINHEIRO = {}; // calculado uma vez: a cena pergunta todo quadro
for (const [nome, p] of Object.entries(POSES)) {
  const [x, y] = peDoPinheiro(p);
  PINHEIRO[`urso_${nome}`] = p.caido || nome === 'morte_4' ? null : { x: Math.round(MEIO + x - LARGURA / 2), y: Math.round(CHAO + y - ALTURA / 2) };
}

/** Onde fica o pé do pinheiro, em relação ao centro do sprite e sem espelhar. null esconde: caído, o Urso já vem com ele no chão. */
export const pinheiroEm = (quadro) => PINHEIRO[quadro] ?? null;

export function quadrosDoUrso() {
  const d = {};
  for (const [nome, p] of Object.entries(POSES)) d[`urso_${nome}`] = sombrearChao(urso(p), [MEIO + 6, CHAO, 50, 5]);
  for (let i = 0; i < 3; i++) {
    const t = new Tela(44, 52);
    pinheiro(t, [22, 49], 0, i);
    t.parte(elipse(22, 50, 9, 3), NEVE); // montinho de neve no pé, que se junta ao manto
    d[`urso_pinheiro_${i}`] = t.contornar().m;
  }
  return d;
}
