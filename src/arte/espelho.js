// O Reflexo, chefe do Salão dos Espelhos. Aqui só a moldura e o vidro: a cópia do herói é outra imagem, posta por cima.
import { Tela, capsula, elipse, poligono, sombrear, TAU } from './boneco.js';

const { sin, cos, abs, floor, max, min, hypot, atan2 } = Math;
const PRATA = 'φχψ'; const FUNDA = 'χψδ'; const VIDRO = 'ФЧШ';
const LARGURA = 124; const ALTURA = 116; const CHAO = 108; const MEIO = 62;
const MEIA = 17; const ARCO = -53; const BASE = -15; // o vidro: meia largura, onde o arco começa e onde termina

/** Distância até a borda do vidro, negativa do lado de dentro. */
const borda = (u, v) => (v < ARCO ? hypot(u, (v - ARCO) * 0.86) - MEIA : max(abs(u) - MEIA, v - BASE));

/** Trincas: cada uma é uma linha quebrada que sai do ponto da pancada. "quando" diz a partir de que força ela aparece. */
const PANCADA = [6, -51];
const TRINCAS = [
  [0, [6, -51], [11, -58], [12, -66]], [0, [6, -51], [15, -47], [18, -48]], [0, [6, -51], [2, -42], [-5, -37], [-8, -29]], [0, [2, -42], [7, -35], [6, -30]],
  [0.4, [6, -51], [-3, -57], [-6, -66], [-5, -72]], [0.4, [-5, -37], [-13, -38], [-18, -34]], [0.4, [6, -30], [12, -24], [12, -14]],
  [0.8, [-3, -57], [-12, -54], [-18, -57]], [0.8, [-8, -29], [-6, -21], [-9, -14]], [0.8, [7, -35], [13, -36], [18, -33]],
];
const perto = (u, v, a, b) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const t = max(0, min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy))); return hypot(u - a[0] - dx * t, v - a[1] - dy * t); };
const naTrinca = (u, v, forca, r) => TRINCAS.some(([quando, ...p]) => quando <= forca && p.slice(1).some((q, i) => perto(u, v, p[i], q) < r));

/**
 * alto: quanto flutua; tomba: inclinação (+ para a frente); vira: 0 de frente, 1 de quina, mostrando a lateral;
 * forca: quanto o vidro está trincado; solta: cacos que já saíram dele; f: fase dos cacos em volta.
 */
function espelho({ alto = 5, tomba = 0, vira = 0, forca = 0, solta = 0, aceso = false, f = 0, so = null } = {}) {
  const t = new Tela(LARGURA, ALTURA);
  const estreita = 1 - vira * 0.3; const base = CHAO - alto;
  const c = cos(tomba); const s = sin(tomba);
  const em = (u, v) => [MEIO + (u * c - v * s) * estreita, base + v * c + u * s];
  const dentro = (fn) => (x, y) => { const px = (x - MEIO) / estreita; const py = y - base; return fn(px * c + py * s, py * c - px * s); };
  const no = (fn, rampa, op) => t.parte(dentro(fn), rampa, op);
  if (so === 'vidro') { // a luz que acende por cima do vidro, em tons claros para o jogo tingir
    no((u, v) => {
      if (borda(u, v) >= 0) return null;
      if (naTrinca(u, v, forca, 0.7)) return 'Ф';
      const q = u + (v + 45) * 0.62; const fundo = hypot(u / 17, (v + 35) / 31) + ((floor(u + 60) + floor(v + 100)) % 2) * 0.08;
      return (q > -17 && q < -12) || (q > -10 && q < -8.6) || fundo > 1.02 ? 'Ф' : fundo > 0.72 ? 'Ч' : 'Ш';
    }, VIDRO);
    return t.m;
  }
  const cano = (a, b, r0, r1, cor = PRATA, op = { tinta: 'K' }) => t.parte(capsula(em(...a), em(...b), r0, r1), cor, op);

  // Pé: haste curta e duas garras abertas
  for (const l of [1, -1]) {
    const cor = l > 0 ? FUNDA : PRATA;
    cano([0, -8], [l * 11, -7], 3, 2.8, cor); cano([l * 11, -7], [l * 19, -2], 2.8, 2.2, cor); cano([l * 19, -2], [l * 23, -5], 2, 1, cor);
  }
  t.parte(elipse(...em(0, -8), 6.4, 4.2), PRATA, { tinta: 'K' });
  t.parte(elipse(...em(0, -8), 2.4, 2.1), 'ЧШЩ', { tinta: 'K' });

  // Lateral da moldura, só quando ele está de quina
  if (vira > 0) no((u, v) => { const d = borda(u - vira * 10, v); return d <= 6 && borda(u, v) > 5 ? (abs((v + 80) % 9) < 1.2 ? -1 : 0) : null; }, 'ψδX', { tinta: 'K' });

  // Volutas do alto e dos lados. As da direita estão quebradas.
  const voluta = (l, pontos, r) => {
    const cor = l < 0 ? PRATA : FUNDA;
    for (let i = pontos.length - 1; i > 0; i--) cano([l * pontos[i - 1][0], pontos[i - 1][1]], [l * pontos[i][0], pontos[i][1]], r - (i - 1) * 0.35, r - i * 0.45, cor, { tinta: i === pontos.length - 1 ? 'K' : null });
  };
  voluta(1, [[3, -80], [9, -86], [13, -87]], 3); voluta(-1, [[3, -80], [9, -86], [16, -87], [21, -83], [19, -78], [15, -79]], 3);
  voluta(1, [[20, -36], [27, -41], [29, -46]], 3); voluta(-1, [[20, -36], [28, -42], [31, -49], [27, -53], [24, -49]], 3);

  // Moldura: a quina de fora pega luz do alto, a de dentro pega de baixo
  no((u, v) => {
    const d = borda(u, v); if (d < 0 || d > 6.4) return null;
    const nx = v < ARCO ? u / (d + MEIA) : abs(u) - MEIA > v - BASE ? Math.sign(u) : 0; const ny = v < ARCO ? (v - ARCO) / (d + MEIA) : nx ? 0 : 1;
    const luz = nx * -0.5 + ny * -0.87;
    if (d < 1.2) return 'δ';
    if (d > 2.7 && d < 3.5) return luz > 0.2 ? 0 : -1; // sulco
    const volta = v < ARCO ? atan2(v - ARCO, u) * 20 : v; // gomos ao longo da moldura
    if (d > 3.5 && ((volta + 200) % 8) < 1) return -1;
    if (d > 4.6 && luz > 0.86 && ((volta + 200) % 8) > 3) return 'Ф'; // o gume que pega a luz
    return (d < 2.8 ? -luz * 0.8 : luz) + (((volta + 200) % 8) < 2.2 && d > 3.5 ? 0.3 : 0);
  }, PRATA, { tinta: 'K', cortes: [0.42, -0.3] });
  // Lascas que faltam na moldura
  no((u, v) => (hypot(u - 23.6, v + 31) < 3.2 + sin(v * 2) * 0.7 || hypot(u + 24, v + 63) < 0 ? 'X' : null), 'XXX');
  no((u, v) => (perto(u, v, [18, -48], [24, -45]) < 0.7 || perto(u, v, [12, -14], [15, -9]) < 0.7 || perto(u, v, [-18, -34], [-24, -31]) < 0.6 ? 0 : null), 'KKK');

  // Joia do alto, também de vidro
  t.parte(poligono([em(0, -90), em(5.4, -82), em(0, -74), em(-5.4, -82)], (x) => (x < em(0, -82)[0] ? 1 : -1)), aceso ? 'ФФЧ' : 'ЧШЩ', { tinta: 'K' });
  const brilho = em(-1.6, -84); t.ponto(brilho[0], brilho[1], 'Ф');

  // Vidro: claro na beira, escuro no miolo, com o reflexo em diagonal
  no((u, v) => {
    const d = borda(u, v); if (d >= 0) return null;
    if (d > -1) return v < ARCO || u < 0 ? 'Э' : 'Щ';
    const q = u + (v + 45) * 0.62; const grao = (floor(u + 60) + floor(v + 100)) % 2;
    if ((q > -17 && q < -12) || (q > -10 && q < -8.6)) return v < -44 ? 'Ш' : v < -34 ? 'Щ' : 'Э';
    if (q > 21 && q < 23) return 'Щ';
    const fundo = hypot(u / 17, (v + 35) / 31);
    return fundo > 1.04 ? 'Щ' : fundo > 0.95 ? (grao ? 'Щ' : 'Э') : fundo > 0.8 ? 'Э' : fundo > 0.7 ? (grao ? 'Э' : 'Ц') : 'Ц';
  }, VIDRO);
  no((u, v) => (borda(u, v) < 0 && naTrinca(u - 0.8, v - 0.9, forca, 0.5) ? 'K' : null), VIDRO);
  no((u, v) => (borda(u, v) < 0 && naTrinca(u, v, forca, forca > 0.7 ? 0.8 : 0.55) ? (forca > 0.3 ? 'Ф' : 'Ч') : null), VIDRO);
  // Buraco da pancada
  if (solta) no((u, v) => (hypot(u - PANCADA[0], (v - PANCADA[1]) * 0.8) < 4 + solta * 2 + sin(atan2(v - PANCADA[1], u - PANCADA[0]) * 5) * 1.8 ? 'X' : null), VIDRO, { tinta: 'Ф' });

  // Cacos soltos, que rodam em volta e saltam para fora no golpe
  const caco = (x, y, r, giro) => { const p = [0, 2.1, 3.9].map((a, i) => [x + cos(a + giro) * r * (i ? 0.75 : 1.25), y + sin(a + giro) * r * (i ? 0.75 : 1.25)]); t.parte(poligono(p, (px, py) => (px - x + py - y < 0 ? 1 : -0.2)), VIDRO, { tinta: 'K' }); };
  for (const [x, y, r, k] of [[31, -66, 3.4, 0], [-31, -40, 2.8, 2], [33, -27, 3, 4]]) { const p = em(x * (1 + solta * 0.22), y + sin(f + k) * 2.4); caco(p[0], p[1], r, k + sin(f + k) * 0.4); }
  if (solta) for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4; const p = em(PANCADA[0] + 16 + solta * 13 * cos(a), PANCADA[1] + 8 + solta * 26 * sin(a)); caco(p[0], p[1], 3.2 - (i % 2) * 0.8, a); }
  const pedra = em(20 + sin(f) * 0.8, -86 + cos(f) * 1.6); t.parte(elipse(pedra[0], pedra[1], 3, 2.2, 0.5), FUNDA, { tinta: 'K' }); // o pedaço da voluta
  return t.contornar().m;
}

/** A queda: o espelho se parte em cacos grandes, que caem cada um no seu tempo. */
function partir(m, k) {
  const novo = new Tela(LARGURA, ALTURA);
  const sementes = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) sementes.push([MEIO - 27 + i * 18 + sin(i * 5.3 + j * 9.1) * 6 + (j % 2) * 5, 20 + j * 16 + sin(i * 3.7 + j * 4.9) * 5]);
  const dono = m.map((l, y) => l.map((c, x) => { if (c === '.') return -1; let melhor = 0; let menor = 1e9; sementes.forEach(([a, b], i) => { const d = hypot(a - x, (b - y) * 0.8); if (d < menor) { menor = d; melhor = i; } }); return melhor; }));
  sementes.forEach(([a, b], i) => {
    const r = ((sin(i * 12.9) * 43758.5) % 1 + 1) % 1;
    const solto = max(0, k * 1.25 - (b / ALTURA) * 0.2 - r * 0.12); if (k > 0.95 && r > 0.55) return;
    const lado = (a - MEIO) / 30; const giro = lado * solto * 1.5 + (r - 0.5) * solto * 1.6;
    const x = a + lado * solto * 20; const y = min(b - sin(min(1, solto * 2) * 3.14) * 5 + solto * solto * 105, max(b, CHAO - 9 - r * 8));
    const c = cos(-giro); const s = sin(-giro);
    novo.parte((px, py) => {
      const dx = px - x; const dy = py - y; const ox = floor(a + dx * c - dy * s); const oy = floor(b + dy * c + dx * s);
      return dono[oy]?.[ox] === i ? m[oy][ox] : null;
    }, VIDRO, { tinta: 'K' });
  });
  return novo.contornar().m;
}

const POSES = {
  anda: Array.from({ length: 8 }, (_, i) => { const f = (i / 8) * TAU; return { f, alto: 5 + sin(f) * 2.2, tomba: cos(f) * 0.035 }; }),
  // Estilhaços: recua para tomar impulso e se joga, soltando cacos
  estilhacos_aviso: [{ f: 1, alto: 6, tomba: -0.1, forca: 0.5, aceso: true }, { f: 1.8, alto: 7, tomba: -0.13, forca: 0.9, aceso: true }],
  estilhacos: [{ f: 2, alto: 5, tomba: 0.15, forca: 1, solta: 0.6, aceso: true }, { f: 2.8, alto: 4, tomba: 0.12, forca: 1, solta: 1, aceso: true }],
  // Magia: sobe de quina e vira o vidro para você
  magia_aviso: [{ f: 1, alto: 9, vira: 0.8, forca: 0.4, aceso: true }, { f: 1.8, alto: 10, vira: 0.55, forca: 0.4, aceso: true }],
  magia: [{ f: 2, alto: 7, tomba: 0.07, forca: 0.8, aceso: true }, { f: 2.8, alto: 6, tomba: 0.05, forca: 0.8, aceso: true }],
};

/** Onde o vidro está em cada quadro, a partir do centro do desenho: o meio do pé do vidro e o quanto ele está estreito. */
export function lugarDoVidro(quadro) {
  const [, nome, i] = quadro.match(/^reflexo_(.+)_(\d)$/) ?? [];
  const p = POSES[nome]?.[i]; if (!p) return null;
  const { alto, tomba = 0, vira = 0 } = p; const l = 1 - vira * 0.3;
  return { x: -BASE * sin(tomba) * l, y: CHAO - alto + BASE * cos(tomba) - ALTURA / 2, l };
}

export function quadrosDoEspelho() {
  const d = {};
  for (const [nome, lista] of Object.entries(POSES)) {
    lista.forEach((p, i) => {
      d[`reflexo_${nome}_${i}`] = sombrear(espelho(p), MEIO, CHAO, 24 - p.alto * 0.4, 4);
      if (nome !== 'anda') d[`reflexo_brilho_${nome}_${i}`] = espelho({ ...p, so: 'vidro' });
    });
  }
  const inteiro = espelho({ alto: 4, forca: 1, solta: 0.4, aceso: true });
  [0.1, 0.3, 0.52, 0.76, 1].forEach((k, i) => { d[`reflexo_morte_${i}`] = partir(inteiro, k); });
  return d;
}
