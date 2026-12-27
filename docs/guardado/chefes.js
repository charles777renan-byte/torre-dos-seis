// Chefes pintados por fórmula. Cada função recebe a pose e devolve a letra da paleta para cada ponto.
import { Tela, contornado, sombrear, TAU } from './boneco.js';

const T = 108;
const mod = (a, n) => ((a % n) + n) % n;

function pintar(larg, alt, fn) {
  return Array.from({ length: alt }, (_, y) => Array.from({ length: larg }, (_, x) => fn(x - larg / 2 + 0.5, y - alt / 2 + 0.5) || '.'));
}
const elipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;

/** Três tons conforme a posição horizontal: luz à esquerda, sombra à direita. */
const metal = (f) => (f < -0.72 ? '7' : f < -0.35 ? '8' : f < 0.35 ? '7' : f < 0.8 ? '9' : '0');

/** Distância de um ponto ao segmento a-b, e a posição ao longo dele (0 a 1). */
function aoOsso(x, y, a, b) {
  const dx = b.x - a.x; const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return { t, d: Math.hypot(x - a.x - dx * t, y - a.y - dy * t) };
}

/**
 * Bonsho: um sino gigante com braços e pernas, que arrasta o próprio badalo.
 * mao e bola: posições; outra: mão livre; pes: quanto cada pé levanta e avança; tomba: inclinação; fundo: badalo atrás do corpo.
 */
function goro({ mao = { x: 31, y: 12 }, bola = { x: 34, y: 34 }, outra = { x: -32, y: 14 }, pes = [[0, 0], [0, 0]], sobe = 0, tomba = 0, fundo = false, furia = false }) {
  const luzDaBola = (x, y) => {
    const b = elipse(x, y, bola.x, bola.y, 10, 10);
    if (b < 1) return elipse(x, y, bola.x - 3, bola.y - 3, 3, 3) < 1 ? 'Y' : b < 0.45 ? 'y' : b < 0.8 ? 'z' : '9';
    const c = aoOsso(x, y, mao, bola);
    if (c.t > 0 && c.t < 1 && c.d < 2) return mod(Math.floor(c.t * Math.hypot(bola.x - mao.x, bola.y - mao.y)), 4) < 2 ? 'T' : 'o';
    return null;
  };
  return pintar(T, T, (x0, y0) => {
    const y = y0 + sobe + 2;
    const x = x0 - (y - 22) * tomba; // o corpo tomba a partir dos pés
    if (!fundo) { const b = luzDaBola(x0, y0); if (b) return b; }
    // Mãos, com dedos marcados
    for (const m of [mao, outra]) {
      const d = elipse(x0, y0, m.x, m.y, 8.5, 7.5);
      if (d < 1) return d > 0.3 && y0 > m.y && mod(Math.floor(x0 - m.x + 30), 4) === 0 ? '0' : x0 < m.x - 3 ? '8' : d > 0.55 && y0 > m.y ? '0' : x0 > m.x + 3 ? '9' : '7';
    }
    // Braços em anéis, com cotovelo
    for (const [ox, m] of [[17, mao], [-17, outra]]) {
      const o = { x: ox - tomba * 32, y: -12 - sobe };
      const c = { x: (o.x + m.x) / 2 + Math.sign(ox) * 4, y: (o.y + m.y) / 2 };
      for (const [a, b, r, k] of [[c, m, 5.2, 4], [o, c, 6, 3]]) {
        const s = aoOsso(x0, y0, a, b);
        if (s.d < r && Math.abs(x) > 12) return mod(Math.floor(s.t * k * 2), 2) ? '9' : x < 0 ? '7' : '0';
      }
    }
    // Corpo de sino
    const t = (y + 32) / 54;
    if (t >= 0 && t <= 1) {
      const meia = 12 * Math.min(1, Math.sqrt(t / 0.14)) + 5 * t + 9 * t ** 5 + 3;
      const u = x / meia;
      if (Math.abs(u) <= 1) {
        // Fenda dos olhos, sob a aba
        if (t > 0.24 && t < 0.42 && Math.abs(x) < 12) {
          const olho = Math.min(elipse(x, y, -5.5, -14, 2.6, furia ? 1.6 : 2.6), elipse(x, y, 6.5, -14, 2.6, furia ? 1.6 : 2.6));
          return olho < 0.4 ? (furia ? '5' : 'O') : olho < 1 ? (furia ? '4' : 'c') : 'X';
        }
        if ((t > 0.2 && t <= 0.24) || (t >= 0.42 && t < 0.46)) return Math.abs(x) < 14 ? '9' : metal(u);
        // Rachadura que desce do rosto até a boca do sino
        const racha = 6 + ((Math.floor((y + 60) / 4) % 2) * 5 - 2) * ((mod(y, 4)) / 4) + (y - 2) * 0.2;
        if (t > 0.46 && t < 0.97 && Math.abs(x - racha) < 1.3) return 'X';
        if (t > 0.88) return u < -0.3 ? 'y' : u < 0.5 ? 'z' : '9';
        if ((t > 0.82 && t <= 0.88) || (t > 0.54 && t < 0.575)) return '0';
        if (t > 0.6 && t < 0.78 && mod(x + 40, 9) < 3 && Math.abs(t - 0.69) < 0.045) return u < 0.3 ? 'y' : 'z';
        return metal(u);
      }
    }
    // Alça no topo
    const alca = elipse(x, y, 0, -34, 7, 6);
    if (alca < 1 && alca > 0.3 && y < -30) return x < 0 ? 'y' : 'z';
    // Pernas
    for (const [lado, [alto, frente]] of [[-11, pes[0]], [11, pes[1]]]) {
      const px = lado + frente * Math.max(0, Math.min(1, (y0 - 18) / 18));
      if (Math.abs(x0 - px) < 6.5 && y > 20 && y0 < 40 - alto) return y0 > 34 - alto ? '0' : mod(Math.floor(y0), 6) === 0 ? '9' : x0 < px ? '7' : '9';
      if (Math.abs(x0 - px - 1.5) < 9 && y0 >= 36 - alto && y0 < 41 - alto) return x0 < px ? '9' : '0';
    }
    return fundo ? luzDaBola(x0, y0) : null;
  });
}

/** Yomori: mariposa de véu rasgado, com olhos falsos nas asas. */
function yomori({ abre = 1, f = 0, ataque = false, sobe = 0, varre = 0 }) {
  return pintar(T, T, (x0, y0) => {
    const y = y0 + sobe;
    const x = Math.abs(x0);
    const xa = x / abre;
    // Antenas em pena
    const ant = -30 - (x - 3) * 0.75 + Math.max(0, x - 12) * 0.9;
    if (x > 2.5 && x < 18 && Math.abs(y - ant - 3) < (mod(Math.floor(x), 3) === 0 ? 3.4 : 1)) return 'T';
    // Corpo: cabeça, gola de pelo e véu
    if (elipse(x, y, 0, -21, 7, 7.5) < 1) {
      if (elipse(x, y, 3.4, -20, 2.2, 3) < 1) return ataque ? '5' : 'O';
      if (y > -16 && x < 3) return mod(Math.floor(x0), 2) ? 'X' : 'T';
      return y < -24 ? 't' : 'T';
    }
    if (elipse(x, y, 0, -11, 11, 6.5) < 1) return mod(Math.floor(x0 * 1.3 + y * 2), 4) < 2 ? 't' : 'T';
    const veu = 9 - Math.abs(y - 8) * 0.12 + Math.sin(y * 0.4 + f) * 1.6;
    if (y > -8 && y < 38 - mod(Math.floor(x0 + 50) * 7, 11) + Math.sin(f + x0 * 0.5) * 2 && x < veu) {
      if (mod(Math.floor(y), 8) === 0) return 'o';
      return x < veu * 0.35 ? 'V' : x < veu * 0.75 ? 'v' : 'u';
    }
    // Asas de cima e de baixo
    for (const [cx, cy, rx, ry, ox, oy, ro] of [[23, -13, 22, 20, 27, -14, 7.5], [18, 17, 16, 18, 20, 19, 5.5]]) {
      const inclina = (cy < 0 ? (xa - cx) * -0.28 : (xa - cx) * 0.2) + (1 - abre) * xa * 0.45 + varre * xa * 0.8;
      const d = elipse(xa, y - inclina, cx, cy, rx, ry);
      const ang = Math.atan2(y - inclina - cy, xa - cx);
      const borda = 1 + Math.sin(ang * 9) * 0.045;
      if (d > borda) continue;
      const e = Math.hypot(xa - ox, y - inclina - oy) / ro;
      if (e < 0.36) return ataque ? 'w' : 'X';
      if (e < 0.7) return ataque ? '4' : 'M';
      if (e < 1) return 'U';
      if (d > 0.84) return mod(Math.floor(ang * 8), 2) ? 't' : 'T';
      if (Math.abs(mod(ang * 5, 1) - 0.5) < 0.07 && d > 0.2) return 'U';
      return d < 0.35 ? 'P' : d < 0.62 ? 'V' : 'v';
    }
    return null;
  });
}

/** O Maestro Oco: casaca sem ninguém dentro, luvas soltas e batuta. */
function maestro({ esq = { x: -27, y: 6 }, dir = { x: 28, y: -4 }, batuta = 0.98, sobe = 0, f = 0, ataque = false, tomba = 0 }) {
  const bs = Math.cos(batuta); const bc = Math.sin(batuta);
  return pintar(T + 24, T + 24, (xr, y0) => {
    const y = y0 + sobe;
    const x = xr - (y - 12) * tomba;
    // Batuta
    const bx = x - dir.x;
    const by = y - dir.y;
    const along = bx * bs - by * bc;
    if (along > 3 && along < 24 && Math.abs(bx * bc + by * bs) < 1.1) return along > 21 ? '5' : 'w';
    // Luvas
    for (const [m, s] of [[esq, -1], [dir, 1]]) {
      if (elipse(x, y, m.x, m.y, 5.5, 5) < 1) return x * s > m.x * s + 1 ? 'T' : 'w';
      if (Math.abs(y - m.y - 5) < 2 && Math.abs(x - m.x) < 4) return 'T';
    }
    // Vazio onde estaria o rosto: só dois brilhos entre a gola e a cartola
    if (elipse(x, y, 0, -22, 8, 7) < 1) {
      const o = Math.min(elipse(x, y, -3.4, -22, 1.8, 2.4), elipse(x, y, 3.8, -22, 1.8, 2.4));
      return o < 1 ? (ataque ? '5' : 'O') : 'K';
    }
    // Cartola
    if (y > -44 && y <= -28 && Math.abs(x) < 9 + (y + 44) * -0.06) return y > -32 ? '4' : x < -5 ? 'o' : 'u';
    if (y > -29 && y <= -26 && Math.abs(x) < 14) return x < -6 ? 'o' : 'u';
    // Gola alta, camisa e gravata
    if (y > -17 && y < -9 && Math.abs(x) < 12 && Math.abs(x) > 5 - (y + 17) * 0.3) return Math.abs(x) > 9 ? 'o' : 'T';
    if (y > -16 && y < 12 && Math.abs(x) < 6 - (y + 14) * 0.17) {
      if (Math.abs(y + 11) < 2.5 && Math.abs(x) < 5) return '4';
      return mod(Math.floor(y), 5) === 0 && Math.abs(x) < 1 ? 'y' : x < 0 ? 't' : 'T';
    }
    // Mangas vazias, dobradas até as luvas
    for (const m of [esq, dir]) {
      const s = Math.sign(m.x);
      const t = Math.max(0, Math.min(1, ((x - s * 11) * (m.x - s * 11) + (y + 9) * (m.y + 9)) / ((m.x - s * 11) ** 2 + (m.y + 9) ** 2)));
      const d = Math.hypot(x - s * 11 - (m.x - s * 11) * t, y + 9 - (m.y + 9) * t);
      if (d < 5 - t && t < 0.86) return t > 0.76 ? 'y' : d < 2 ? 'o' : 'u';
    }
    // Casaca e duas caudas longas
    if (y > -14 && y < 12) {
      const meia = 15 - (y + 14) * 0.18;
      if (Math.abs(x) < meia) return Math.abs(Math.abs(x) - 7) < 1 ? 'o' : x < -meia + 3 ? 'o' : 'u';
    }
    if (y >= 12 && y < 42) {
      const t = (y - 12) / 30;
      const centro = 5 + t * 9 + Math.sin(t * 4 - f + (x < 0 ? 0 : 0.8)) * 3.2 * t;
      const meia = 7 * (1 - t * 0.75);
      const d = Math.abs(x) - centro;
      if (Math.abs(d) < meia) return d < -meia + 2 ? '6' : x < 0 ? 'u' : 'Z';
    }
    return null;
  });
}

const ciclo = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * TAU));
const { sin, cos, max } = Math;

/** O badalo gira em volta do corpo; metade da volta passa por trás. */
const volta = (a) => ({
  mao: { x: cos(a) * 27, y: -2 + sin(a) * 9 }, bola: { x: cos(a) * 42, y: 2 + sin(a) * 20 }, outra: { x: -cos(a) * 26, y: 2 - sin(a) * 6 }, fundo: sin(a) < 0, tomba: cos(a) * 0.1, furia: true,
});

/** Poses por chefe: "anda" é o passo; as outras têm o nome do ataque, com "_aviso" para o preparo. */
const POSES = {
  goro: { pintar: goro, poses: {
    anda: ciclo(8, (f) => ({
      sobe: Math.abs(sin(f)) * 2, tomba: sin(f) * 0.05, pes: [[max(0, sin(f)) * 5, cos(f) * -4], [max(0, -sin(f)) * 5, cos(f) * 4]],
      mao: { x: 31 + sin(f) * 2, y: 12 }, bola: { x: 34 + sin(f - 0.9) * 6, y: 34 - Math.abs(sin(f - 0.9)) * 2 }, outra: { x: -32 + sin(f) * 3, y: 13 - cos(f) * 2 },
    })),
    golpe_aviso: ciclo(2, (f) => ({ mao: { x: 25, y: -26 }, bola: { x: 26 + sin(f), y: -42 + cos(f) }, outra: { x: -30, y: 2 }, tomba: 0.12, sobe: 1, furia: true })),
    golpe: [{ mao: { x: 34, y: 4 }, bola: { x: 40, y: 20 }, outra: { x: -28, y: -6 }, tomba: -0.14, furia: true }, { mao: { x: 30, y: 22 }, bola: { x: 38, y: 38 }, outra: { x: -26, y: -8 }, tomba: -0.2, sobe: -3, furia: true }],
    giro_aviso: ciclo(2, (f) => ({ mao: { x: -24, y: 10 }, bola: { x: -36, y: 26 + sin(f) }, outra: { x: -30, y: -4 }, tomba: 0.12, furia: true, sobe: -1 })),
    giro: ciclo(6, volta),
    investida_aviso: ciclo(2, (f) => ({ mao: { x: -22, y: 16 }, bola: { x: -38, y: 32 }, outra: { x: 24, y: 18 }, tomba: -0.16 + sin(f) * 0.02, sobe: -3, pes: [[0, -8], [0, 5]], furia: true })),
    investida: ciclo(4, (f) => ({ mao: { x: -26, y: 2 }, bola: { x: -42, y: 10 + sin(f) * 7 }, outra: { x: 32, y: -8 }, tomba: -0.26, pes: [[max(0, sin(f)) * 6, cos(f) * -8], [max(0, -sin(f)) * 6, cos(f) * 8]], furia: true })),
  } },
  yomori: { pintar: yomori, poses: {
    anda: ciclo(8, (f) => ({ abre: 0.78 + 0.22 * cos(f), f, sobe: sin(f) * 3 })),
    silencio: ciclo(4, (f) => ({ abre: 0.5 + 0.04 * sin(f), f, ataque: true, sobe: 2 })),
    po: ciclo(4, (f) => ({ abre: 0.96 + 0.06 * sin(f), f, ataque: true, varre: -0.12, sobe: 3 + sin(f) })),
    casulos: ciclo(4, (f) => ({ abre: 0.62 + 0.1 * sin(f), f, ataque: true, varre: 0.18 })),
    mergulho_aviso: ciclo(2, (f) => ({ abre: 1, f, ataque: true, varre: -0.3, sobe: 5 + sin(f) })),
    mergulho: ciclo(2, (f) => ({ abre: 0.66, f: f * 2, ataque: true, varre: 0.75 })),
  } },
  maestro: { pintar: maestro, poses: {
    anda: ciclo(8, (f) => ({ sobe: sin(f) * 2, f, esq: { x: -27 + sin(f) * 2, y: 6 + cos(f) * 2 }, dir: { x: 28 + cos(f) * 1.5, y: -4 + sin(f) * 3 }, batuta: 0.98 + sin(f) * 0.12 })),
    formacao: ciclo(4, (f) => ({ sobe: 2, f, esq: { x: -30, y: -27 + sin(f) * 5 }, dir: { x: 29, y: -24 - sin(f) * 5 }, batuta: 1.2 + sin(f) * 0.3, ataque: true })),
    pauta_aviso: ciclo(2, (f) => ({ sobe: 1, f, esq: { x: -24, y: 2 }, dir: { x: 14, y: -34 + sin(f) }, batuta: 2.2, ataque: true, tomba: 0.08 })),
    pauta: ciclo(2, (f) => ({ f: f + 2, esq: { x: -32, y: -8 }, dir: { x: 36, y: 6 }, batuta: -0.35, ataque: true, tomba: -0.12 })),
    compasso_aviso: ciclo(4, (f) => ({ f, esq: { x: -26, y: -6 }, dir: { x: 27, y: -14 + sin(f) * 7 }, batuta: 0.6 + sin(f) * 0.5, ataque: true })),
    compasso: ciclo(2, (f) => ({ f: f + 1, esq: { x: -30, y: 0 }, dir: { x: 35, y: -8 }, batuta: 0, ataque: true, tomba: -0.1 })),
  } },
};
const IGUAIS = { goro: { eco: 'golpe' }, maestro: { contraponto: 'pauta' } };
const MORTE = [0.06, 0.2, 0.36, 0.54, 0.74];

/** Todos os quadros dos chefes: nome → matriz. */
export function quadrosDosChefes() {
  const d = {};
  for (const [id, { pintar: fn, poses }] of Object.entries(POSES)) {
    for (const [pose, lista] of Object.entries(poses)) lista.forEach((p, i) => { const m = contornado(fn(p)); d[`${id}_${pose}_${i}`] = sombrear(m, m[0].length / 2, m.length / 2 + 41, id === 'goro' ? 26 : 17, id === 'goro' ? 5 : 3.5); });
    MORTE.forEach((k, i) => {
      const m = fn(poses.anda[0]);
      const t = new Tela(m[0].length, m.length);
      t.m = m;
      d[`${id}_morte_${i}`] = t.desfazer(k, 9).contornar().m;
    });
  }
  return d;
}

/** Nomes dos quadros de uma pose, ou null se o chefe não a tem. */
export function nomesDaPose(id, pose) {
  const nome = POSES[id].poses[pose] ? pose : IGUAIS[id]?.[pose.replace('_aviso', '')] ? pose.replace(/^[a-z]+/, (p) => IGUAIS[id][p]) : null;
  return nome && POSES[id].poses[nome] ? POSES[id].poses[nome].map((_, i) => `${id}_${nome}_${i}`) : pose === 'morte' ? MORTE.map((_, i) => `${id}_morte_${i}`) : null;
}
