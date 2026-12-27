// Base das propostas de interface: a arte do jogo num canvas 2D simples. Não toca no jogo nem no progresso.
import { PALETA } from '../../src/arte/paleta.js';
import { montarDesenhos } from '../../src/arte/desenhos.js';
import { montarGlifos } from '../../src/arte/fonte.js';
import { gerarPaisagem } from '../../src/arte/paisagem.js';
import { prepararPisos, semente } from '../../src/arte/pisos.js';

export { semente };
export const L = 640;
export const A = 360;
const nova = (l, a) => Object.assign(document.createElement('canvas'), { width: l, height: a });
const texturas = {};
const cena = { textures: { exists: (k) => k in texturas, createCanvas: (k, l, a) => { const c = texturas[k] = nova(l, a); return { getContext: () => c.getContext('2d'), refresh() {}, add() {} }; } } };
gerarPaisagem(cena);
prepararPisos(cena, 'masmorra');
export const textura = (k) => texturas[k];

const desenhos = montarDesenhos();
const glifos = montarGlifos();
export let k = null; // contexto em uso
export function usar(ctx, fn) { const antes = k; k = ctx; fn(); k = antes; }

const camadas = new Map();
/** Desenha uma vez e guarda: fundos parados não custam nada por quadro. */
export function camada(nome, fn, l = L, a = A) {
  if (!camadas.has(nome)) { const c = nova(l, a); usar(c.getContext('2d'), fn); camadas.set(nome, c); }
  return camadas.get(nome);
}
export const pintar = (nome, fn, x = 0, y = 0) => k.drawImage(camada(nome, fn), x, y);

export const ret = (x, y, l, a, cor) => { k.fillStyle = cor; k.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(a)); };
/** Polígono preenchido sem suavizar a borda. */
export function poli(pontos, cor) {
  k.fillStyle = cor;
  const ys = pontos.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = [];
    pontos.forEach(([x1, y1], i) => { const [x2, y2] = pontos[(i + 1) % pontos.length]; const m = y + 0.5; if ((y1 <= m) !== (y2 <= m)) xs.push(x1 + ((m - y1) / (y2 - y1)) * (x2 - x1)); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) k.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
  }
}
export function disco(cx, cy, r, cor) { k.fillStyle = cor; for (let y = -Math.floor(r); y <= r; y++) { const m = Math.floor(Math.sqrt(r * r - y * y)); k.fillRect(Math.round(cx) - m, Math.round(cy) + y, m * 2 + 1, 1); } }
export function elipse(cx, cy, rx, ry, cor) { k.fillStyle = cor; for (let y = -Math.floor(ry); y <= ry; y++) { const m = Math.floor(Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) * rx); k.fillRect(Math.round(cx) - m, Math.round(cy) + y, m * 2 + 1, 1); } }
/** Retângulo de cantos redondos. */
export function redondo(x, y, l, a, r, cor) { k.fillStyle = cor; for (let i = 0; i < a; i++) { const d = i < r ? r - i - 0.5 : i >= a - r ? i - (a - r) + 0.5 : 0; const m = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0; k.fillRect(Math.round(x + m), Math.round(y + i), Math.round(l - m * 2), 1); } }
export function linha(x1, y1, x2, y2, cor, g = 1) { k.fillStyle = cor; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))); for (let i = 0; i <= n; i++) k.fillRect(Math.round(x1 + ((x2 - x1) * i) / n), Math.round(y1 + ((y2 - y1) * i) / n), g, g); }
/** Pedaço de círculo, de a0 a a1 em voltas (0 = direita, sentido horário). */
export function arcoDe(cx, cy, r, a0, a1, cor, g = 2) { k.fillStyle = cor; const n = Math.ceil(r * 7 * Math.abs(a1 - a0)); for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * 6.2832; k.fillRect(Math.round(cx + Math.cos(a) * r - g / 2), Math.round(cy + Math.sin(a) * r - g / 2), g, g); } }
export function aro(cx, cy, r, cor, passo = 1, fase = 0) { k.fillStyle = cor; const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) if (passo === 1 || Math.floor(i / 6 + fase) % passo) k.fillRect(Math.round(cx + Math.cos((i / n) * 6.2832) * r), Math.round(cy + Math.sin((i / n) * 6.2832) * r), 1, 1); }
/** Luz em degraus, somada ao que já está na tela. */
export function luz(cx, cy, r, cor, forca = 0.1, degraus = 4) { k.save(); k.globalCompositeOperation = 'lighter'; k.globalAlpha = forca; for (let i = degraus; i > 0; i--) disco(cx, cy, (r * i) / degraus, cor); k.restore(); }
export function alfa(a, fn) { const antes = k.globalAlpha; k.globalAlpha = antes * a; fn(); k.globalAlpha = antes; }
export function recortar(pontos, fn) { k.save(); k.beginPath(); pontos.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); k.clip(); fn(); k.restore(); }

/** Tons de cinza de quadrinho, para o que não está em foco. */
const TONS = ['#16131f', '#4a4552', '#8d8894', '#cfcad2', '#ffffff'];
const cinza = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return h.length > 7 ? '#16131f55' : TONS[Math.min(4, Math.floor(((r * 0.3 + g * 0.59 + b * 0.11) / 256) * 5.4))]; };
const sprites = new Map();
function sprite(nome, cor) {
  const chave = `${nome}|${cor ?? ''}`;
  if (!sprites.has(chave)) {
    const m = desenhos[nome];
    if (!m) throw new Error(`sem desenho: ${nome}`);
    const c = nova(m[0].length, m.length);
    const g = c.getContext('2d');
    m.forEach((linha, y) => { for (let x = 0; x < linha.length; x++) if (linha[x] !== '.') { g.fillStyle = cor === 'cinza' ? cinza(PALETA[linha[x]]) : cor ?? PALETA[linha[x]]; g.fillRect(x, y, 1, 1); } });
    sprites.set(chave, c);
  }
  return sprites.get(chave);
}
/** Desenho do jogo. Âncora no centro; "pe" ancora embaixo. */
export function img(nome, x, y, { e = 1, vira = false, cor = null, pe = false, a = 1 } = {}) {
  const s = sprite(nome, cor);
  const l = s.width * e; const h = s.height * e;
  k.save();
  k.imageSmoothingEnabled = false;
  k.globalAlpha *= a;
  k.translate(Math.round(x), Math.round(pe ? y - h : y - h / 2));
  if (vira) k.scale(-1, 1);
  k.drawImage(s, Math.round(-l / 2), 0, l, h);
  k.restore();
}
/** Asahi com os pés em (x, y). */
let pes = null;
export function asahi(x, y, e, quadro, op = {}) {
  if (pes === null) { const m = desenhos.asahi_parada_0; pes = 0; m.forEach((l, i) => { if ([...l].some((c) => c !== '.' && c !== '_')) pes = i; }); }
  img(quadro, x, y + (76 - pes - 1) * e, { e, pe: true, ...op });
}
export const parada = (t) => `asahi_parada_${Math.floor(t / 0.17) % 6}`;

// ---------- texto ----------
const escalar2 = ({ l, a, p }) => {
  const q = new Uint8Array(l * a * 4); const em = (x, y) => (x < 0 || y < 0 || x >= l || y >= a ? 0 : p[y * l + x]);
  for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) {
    const P = em(x, y); const c = em(x, y - 1); const d = em(x + 1, y); const e = em(x - 1, y); const b = em(x, y + 1);
    const r = [P, P, P, P];
    if (e === c && e !== b && c !== d) r[0] = c; if (c === d && c !== e && d !== b) r[1] = d; if (b === e && b !== d && e !== c) r[2] = e; if (d === b && d !== c && b !== e) r[3] = d;
    q[y * 2 * l * 2 + x * 2] = r[0]; q[y * 2 * l * 2 + x * 2 + 1] = r[1]; q[(y * 2 + 1) * l * 2 + x * 2] = r[2]; q[(y * 2 + 1) * l * 2 + x * 2 + 1] = r[3];
  }
  return { l: l * 2, a: a * 2, p: q };
};
const escalarN = ({ l, a, p }, n) => { const q = new Uint8Array(l * a * n * n); for (let y = 0; y < a * n; y++) for (let x = 0; x < l * n; x++) q[y * l * n + x] = p[Math.floor(y / n) * l + Math.floor(x / n)]; return { l: l * n, a: a * n, p: q }; };
const largura = (s) => [...s].reduce((w, c) => w + (glifos[c]?.largura ?? 3) + 1, 0);
const textos = new Map();
function rotulo(s, cor, e, contorno, inclina) {
  const chave = [s, cor, e, contorno, inclina].join('|');
  if (textos.has(chave)) return textos.get(chave);
  let m = { l: largura(s), a: 14, p: null };
  m.p = new Uint8Array(m.l * m.a);
  let x = 0;
  for (const c of s) { const g = glifos[c]; if (!g) throw new Error(`sem letra: ${c}`); for (const [px, py] of g.pontos) m.p[py * m.l + x + px] = 1; x += g.largura + 1; }
  if (e === 2) m = escalar2(m); else if (e === 4) m = escalar2(escalar2(m)); else if (e === 3) m = escalarN(m, 3); else if (e === 6) m = escalarN(escalar2(m), 3);
  const torto = inclina ? Math.ceil(m.a * inclina) : 0;
  const b = contorno ? Math.max(1, Math.floor(e / 2)) : 0;
  const c = nova(m.l + torto + b * 2, m.a + b * 2);
  const g = c.getContext('2d');
  const cada = (fn) => { for (let y = 0; y < m.a; y++) for (let i = 0; i < m.l; i++) if (m.p[y * m.l + i]) fn(b + i + Math.floor((m.a - y) * inclina), b + y); };
  if (b) { g.fillStyle = contorno; cada((i, y) => g.fillRect(i - b, y - b, 1 + b * 2, 1 + b * 2)); }
  g.fillStyle = cor;
  cada((i, y) => g.fillRect(i, y, 1, 1));
  textos.set(chave, c);
  return c;
}
/** Texto na fonte do jogo. Com e=2 e e=4, as curvas saem lisas. Devolve a altura usada. */
export function tx(s, x, y, { cor = '#f2f0fa', e = 1, o = 0, contorno = '', l = 0, inclina = 0, entre = 0 } = {}) {
  if (!s) return 0;
  const linhas = [];
  if (l) { let atual = ''; for (const p of s.split(' ')) { const t = atual ? `${atual} ${p}` : p; if (largura(t) * e > l && atual) { linhas.push(atual); atual = p; } else atual = t; } linhas.push(atual); } else linhas.push(s);
  const passo = 13 * e + entre;
  linhas.forEach((linha, i) => { const c = rotulo(linha, cor, e, contorno, inclina); k.drawImage(c, Math.round(x - c.width * o), Math.round(y + i * passo)); });
  return linhas.length * passo;
}
export const larguraDe = (s, e = 1) => largura(s) * e;

// ---------- conteúdo comum às três propostas ----------
export const CARTAS = [
  { icone: 'icone_fogo', nome: 'Dança das Brasas', elemento: 'fogo', antes: 4, depois: 5, texto: 'O golpe final alcança mais longe e queima por mais tempo.', leva: 'icone_furia', fusao: 'Fúria Rubra' },
  { icone: 'icone_sangue', nome: 'Lança Carmesim', elemento: 'sangue', antes: 3, depois: 4, texto: 'As gotas de quem morre pela lança curam o dobro.', leva: 'icone_furia', fusao: 'Fúria Rubra' },
  { icone: 'icone_agua', nome: 'Maré Viva', elemento: 'agua', antes: 0, depois: 1, texto: 'Uma onda empurra a horda e volta trazendo todos.', leva: 'icone_rio', fusao: 'Rio Circular' },
];
export const PODERES = [['icone_fogo', 4, '#ff7a2c'], ['icone_sangue', 3, '#e0607c'], ['icone_tempo', 2, '#c4d0e8'], null];
export const PECAS = [
  { icone: 'peca_forja', nome: 'Cajado da Forja', ganha: '+12% de dano com Fogo e Raio', paga: '-3% nas outras magias' },
  { icone: 'peca_penas', nome: 'Manto de Penas', ganha: 'A esquiva volta 0,6 s antes', paga: '-8 de vida' },
  { icone: 'peca_ferreiro', nome: 'Luvas de Ferreiro', ganha: '+1 novo sorteio de cartas', paga: '-1 banimento' },
];
export const HABILIDADES = [
  { icone: 'icone_pulsoArcano', nome: 'Pulso Arcano', texto: 'Uma onda afasta e fere todos em volta' },
  { icone: 'icone_recinto', nome: 'Recinto', texto: 'Um domo onde nada escapa' },
  { icone: 'icone_pausa', nome: 'Tempo Parado', texto: 'O mundo para. Você, não' },
  { icone: 'icone_contratempo', nome: 'Salto Espelhado', texto: 'Troca de lugar com o seu reflexo' },
];

const HORDA = [['slime', 150, 120], ['slime', 210, 250], ['orc', 118, 205], ['slime', 455, 96], ['slime', 505, 190], ['orc', 480, 262], ['slime', 262, 82], ['slime', 390, 300], ['slime', 178, 172], ['slime', 545, 140], ['slime', 350, 62], ['slime', 82, 268]];
/** Um instante de luta, igual nas três, para comparar só o que fica por cima. */
export function luta(t) {
  pintar('luta', () => {
    const p = textura('piso_masmorra');
    for (let y = 0; y < A; y += p.height) for (let x = 0; x < L; x += p.width) k.drawImage(p, x, y);
    [['ossos', 96, 88], ['entulho', 226, 316], ['grade', 420, 214], ['braseiro', 560, 74], ['pilar', 70, 160], ['ossos', 520, 316], ['corrente', 300, 130]].forEach(([n, x, y]) => img(`chao_${n}`, x, y));
  });
  aro(320, 184, 74, '#ff7a2c', 3, t * 4); aro(320, 184, 72, '#ffc23c', 3, t * 4); aro(320, 184, 70, '#a81434', 4, -t * 3);
  for (let i = 0; i < 9; i++) img(`brasa_${Math.floor(t * 8 + i) % 2}`, 320 + Math.cos(i * 0.7 + t) * 73, 184 + Math.sin(i * 0.7 + t) * 73);
  [[262, 214], [402, 150], [368, 246]].forEach(([x, y], i) => img(`cristal_${i}`, x, y));
  HORDA.map(([n, x, y], i) => { const d = Math.sin(t * 0.8 + i) * 5; return [n, x + d, y + d * 0.4, i]; }).sort((a, b) => a[2] - b[2]).forEach(([n, x, y, i]) => img(`${n}_${Math.floor(t * 8 + i) % 8}`, x, y, { vira: x > 320 }));
  asahi(320, 204, 1, `asahi_carga_${Math.floor(t * 6) % 4}`);
  [['39', 214, 226, '#ffd35c', 2], ['20', 462, 72, '#f2f0fa', 1], ['20', 388, 276, '#f2f0fa', 1], ['64', 470, 226, '#ffd35c', 2]].forEach(([s, x, y, cor, e]) => tx(s, x, y - ((t * 14) % 8), { cor, e, contorno: '#12142a', o: 0.5 }));
}
