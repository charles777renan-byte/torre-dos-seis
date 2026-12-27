import { BLOCOS } from '../dados/andares/index.js';
import { HEROIS } from '../dados/herois.js';
import { CHEFES } from '../dados/chefes.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { semente } from '../arte/pisos.js';
import { carregar, cenaPorVer, escolherComeco } from '../sistemas/salvamento.js';
import { lerSubida } from '../sistemas/subida.js';
import { andaresDoMapa, andarEmFoco, blocoAberto, descansa } from '../sistemas/mapa.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, relogio } from './ui.js';
import { deOndeSobe } from './Preparo.js';
import { folhaDe } from '../arte/vestir.js';
import { DESVIO, rostoDe } from '../arte/retratos.js';
import { skinVestida } from '../sistemas/skins.js';
import { PEDRA, ret, painelDePedra, vaga, pano, botao, navegar } from './pecas.js';

const CX = 205; // meio da torre
const CHAO = 332;
const ALTO = 15; // altura de um andar
const X = 420; // ficha do andar em foco
const L = 210;
const MARGEM = 14;
const DENTRO = L - MARGEM * 2;
const VIDRO = [0xffb84a, 0xffe9a0]; // luz de janela acesa

// Um material por bloco: pedra [clara, média, escura], junta e a meia largura do bloco. Do chão às nuvens.
const MATERIAL = {
  ruinas: { pedra: ['#8f8a9c', '#6a6680', '#464460'], sala: '#25223c', meia: 70 },
  geleiras: { pedra: ['#a4cde4', '#6c9cc4', '#44689c'], sala: '#1c2a4a', meia: 57 },
  forja: { pedra: ['#6c5458', '#4a383f', '#30242e'], sala: '#1e1420', meia: 46 },
  reino: { pedra: ['#8c7ea4', '#665a80', '#463e60'], sala: '#1e1830', meia: 37 },
  ceus: { pedra: ['#f4e8d0', '#ccb8a4', '#94808a'], sala: '#3a3048', meia: 29 },
};
const NEVOA = { ruinas: '#6e5276', geleiras: '#5e4a78', forja: '#4c4070', reino: '#3a3462', ceus: '#322e5a' }; // a cor do céu que cobre cada bloco fechado
// Névoa de cada bloco: [luz, corpo, sombra]. Mais rosada perto do chão, mais azul no alto.
const TONS = { ruinas: ['#c49aa4', '#a87c90', '#805e80'], geleiras: ['#a886a4', '#86688e', '#66507e'], forja: ['#8674a0', '#665888', '#4e4474'], reino: ['#645c90', '#4c4678', '#3a3666'], ceus: ['#544e84', '#403b6c', '#302c5a'] };
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

const base = (numero) => CHAO - (numero - 1) * ALTO; // chão do andar
const meiaDo = (a) => MATERIAL[a.bloco].meia - ((a.numero - 1) % 4);
const pincel = (ctx) => (x, y, l, a, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(a)); };

/** Céu, serras e a vila lá embaixo: tudo pequeno, para a torre ficar grande. */
function pintarFundo(p, r) {
  ['#0c0d24', '#121330', '#19183c', '#211e48', '#2f2656', '#453262', '#61406c', '#865672', '#b47878'].forEach((cor, i) => {
    const y = i * 36;
    p(0, y, 640, 360 - y, cor);
    if (i) for (let j = 1; j < 7; j++) for (let x = (j % 2) * 2; x < 640; x += 2 + j) p(x, y - j, 1, 1, cor);
  });
  for (let i = 0; i < 230; i++) { const y = r() ** 1.7 * 200; const x = r() * 640; if (y % 60 < 8 && x > 70 && x < 175) continue; p(x, y, 1, 1, ['#5a5690', '#9a94c4', '#f2f0fa'][Math.floor(r() * 3)]); }
  for (const [x, y] of [[36, 26], [112, 84], [330, 92], [66, 104], [388, 30], [300, 14]]) { p(x - 1, y, 3, 1, '#9a94c4'); p(x, y - 1, 1, 3, '#9a94c4'); p(x, y, 1, 1, '#ffffff'); }
  for (let y = -25; y <= 25; y++) for (let x = -25; x <= 25; x++) if (Math.hypot(x, y) < 24.5) p(250 + x, 48 + y, 1, 1, [[-8, 7, 5], [9, -4, 4], [5, 13, 3], [12, 8, 2]].some(([a, b, q]) => Math.hypot(x - a, y - b) < q) ? '#cfc4de' : x + y > 20 ? '#d8cce0' : '#f0e8f4');
  const serra = (altura, desvio, passo, cor) => { let y = altura; let alvo = y; for (let x = 0; x < 640; x++) { if (x % passo === 0) alvo = altura - r() * desvio; y += (alvo - y) * 0.09; p(x, y, 1, 360 - y, cor); } };
  serra(296, 44, 34, '#5c3e68'); serra(314, 30, 24, '#43305a');
  for (let x = 0; x < 640; x += 4 + r() * 6) { const h = 5 + r() * 8; for (let j = 0; j < h; j++) p(x - j * 0.35, 330 - h + j, j * 0.7 + 1, 1, '#2c2246'); }
  for (let x = 6; x < 640; x += 13 + r() * 12) { // casinhas: um andar da torre é mais alto que elas
    if (Math.abs(x - CX) < 92) continue;
    const l = 8 + Math.floor(r() * 4);
    p(x, 327, l, 6, '#33264a');
    for (let j = 0; j < 4; j++) p(x - 1 + j, 326 - j, l + 2 - j * 2, 1, j > 2 ? '#6a4256' : '#50324c');
    if (r() < 0.7) p(x + 2 + Math.floor(r() * 3), 329, 2, 2, '#ffc23c');
  }
  for (const [x, y] of [[318, 214], [327, 210], [335, 216], [72, 196], [80, 192]]) { p(x, y, 2, 1, '#1c1a38'); p(x + 3, y, 2, 1, '#1c1a38'); p(x + 2, y + 1, 1, 1, '#1c1a38'); } // pássaros
  p(0, CHAO, 640, 28, '#17142c');
  for (let x = 0; x < 640; x += 3) p(x, CHAO - (Math.sin(x * 0.4) > 0.3 ? 1 : 0), 3, 1, '#251d3c');
}

/** Tom da pedra numa volta redonda, com a luz à esquerda e as trocas pontilhadas. u vai de -1 a 1. */
const tom = ([claro, medio, escuro], u, i, j) => { const b = BAYER[((j % 4) + 4) % 4][(i + 200) % 4] / 32 - 0.25; return u + 0.45 < b ? claro : u - 0.35 < b ? medio : escuro; };

/** Um trecho de parede por fora: tijolos com a luz do alto à esquerda. "de" e "ate" contam do meio da torre. */
function parede(p, r, bloco, y, meia, de, ate, n) {
  for (let i = de; i < ate; i++) for (let j = 0; j < ALTO; j++) p(CX + i, y + j, 1, 1, tom(MATERIAL[bloco].pedra, i / meia, i, j));
  const junta = bloco === 'geleiras' ? 'rgba(20,30,80,0.22)' : 'rgba(16,14,36,0.34)';
  for (let f = 0; f < 3; f++) {
    p(CX + de, y + f * 5 + 4, ate - de, 1, junta);
    for (let i = de + 2 + ((f + n) % 2) * 5; i < ate - 1; i += 10) {
      p(CX + i, y + f * 5, 1, 4, junta);
      if (r() < 0.16) p(CX + i + 1, y + f * 5, Math.min(8, ate - i - 2), 4, r() < 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(10,8,30,0.16)');
    }
  }
  if (bloco === 'ruinas') for (let i = de; i < ate; i += 2) if (r() < 0.24) { const h = 1 + r() * 4; p(CX + i, y, 2, h, r() < 0.5 ? '#86b25c' : '#4d7a48'); }
  if (bloco === 'geleiras') for (let i = de + 3; i < ate; i += 11 + r() * 8) for (let j = 0; j < 9; j++) p(CX + i + j * 0.5, y + 2 + j, 2, 1, 'rgba(232,250,255,0.4)');
  if (bloco === 'forja') { p(CX + de, y, ate - de, 2, '#2a1f28'); for (let i = de + 3; i < ate; i += 8) p(CX + i, y, 1, 1, '#a88478'); if (r() < 0.9) { let x = de + r() * (ate - de - 8); for (let j = 3; j < 13; j++) { p(CX + x, y + j, 1, 1, j % 3 ? '#e8642c' : '#ffb84a'); x += Math.round(r() * 2 - 1); } } }
  if (bloco === 'ceus') { p(CX + de, y, ate - de, 1, '#d8a44c'); for (let i = de + 4; i < ate; i += 9) p(CX + i, y + 2, 1, 11, 'rgba(255,255,255,0.35)'); }
}

/** Beirada entre um bloco e o de cima, cada uma do seu jeito. */
function coroa(p, r, bloco, y, meia) {
  const [claro, medio, escuro] = MATERIAL[bloco].pedra;
  const m = meia + 5;
  for (let i = -m; i < m; i++) for (let j = -2; j < 3; j++) p(CX + i, y + j, 1, 1, tom(MATERIAL[bloco].pedra, i / m, i, j + 2));
  p(CX - m, y + 2, m * 2, 1, 'rgba(16,14,36,0.5)');
  const fila = (passo, faz) => { for (let i = -m; i < m; i += passo) faz(CX + i, i < 0 ? claro : i < m * 0.4 ? medio : escuro); };
  if (bloco === 'ruinas') {
    fila(8, (x, cor) => { const h = r() < 0.25 ? 2 : 6; p(x, y - 2 - h, 5, h, cor); if (r() < 0.5) p(x, y - 2 - h, 5, 1, '#86b25c'); });
    for (let i = -m; i < m; i += 3) { const h = Math.abs(i) > m * 0.7 && r() < 0.6 ? 3 + r() * 11 : 1; // a folhagem não desce sobre a sala
      p(CX + i, y - 1, 3, 1, '#86b25c'); p(CX + i, y, 2, h, '#4d7a48'); if (h > 4) p(CX + i, y + 1, 1, h - 3, '#86b25c'); }
  }
  if (bloco === 'geleiras') {
    p(CX - m, y - 3, m * 2, 2, '#f2fbff');
    // Na frente da sala do 9 as pontas são baixas.
    fila(9, (x, cor) => { const h = (4 + r() * 6) * (Math.abs(x - CX) < m * 0.62 ? 0.4 : 1); for (let j = 0; j < h; j++) p(x + 3 - (j / h) * 2, y - 3 - h + j, (j / h) * 4 + 1, 1, j < h * 0.6 ? '#e8f8ff' : cor); });
    for (let i = -m; i < m; i += 4) { const h = Math.abs(i) > m * 0.68 ? 2 + r() * 8 : r() * 3; // sobre a sala os pingentes são curtos: o número e a janela do 8 ficam à vista
      for (let j = 0; j < h; j++) p(CX + i + (j / h), y + 3 + j, 3 - (j / h) * 2, 1, j < 2 ? '#dff8ff' : '#8fc4e8'); }
  }
  if (bloco === 'forja') {
    p(CX - m, y - 3, m * 2, 1, '#8a6a68');
    for (let i = -m + 3; i < m; i += 7) p(CX + i, y, 2, 2, '#b08a80');
    for (const s of [-1, 1]) { const x = CX + s * (m - 5) - 3; p(x, y - 20, 7, 18, s < 0 ? medio : escuro); p(x, y - 20, 2, 18, s < 0 ? claro : medio); p(x - 1, y - 22, 9, 3, escuro); p(x + 1, y - 22, 5, 1, '#ffb84a'); }
  }
  if (bloco === 'reino') {
    fila(7, (x, cor) => { for (let j = 0; j < 11; j++) p(x + 2 - j * 0.14, y - 13 + j, 1 + j * 0.28, 1, cor); });
    for (let i = -m + 4; i < m - 4; i += 9) for (let j = 0; j < 4; j++) p(CX + i + (j < 2 ? 1 : 0), y + 3 + j, j < 2 ? 2 : 4, 1, '#2a2240');
  }
  if (bloco === 'ceus') { // a cúpula, a agulha e a estrela que chama
    p(CX - m, y - 3, m * 2, 1, '#ffd98a');
    for (let j = 0; j < 17; j++) { const q = Math.sqrt(1 - ((16 - j) / 17) ** 2) * 22; for (let i = -Math.round(q); i < q; i++) p(CX + i, y - 20 + j, 1, 1, tom(['#ffe9b0', '#d8a44c', '#94643c'], i / q, i, j)); }
    for (const s of [-1, 1]) { const x = CX + s * (m - 2) - 2; p(x, y - 12, 4, 10, s < 0 ? claro : escuro); for (let j = 0; j < 5; j++) p(x + 2 - j * 0.5, y - 17 + j, j + 1, 1, '#d8a44c'); }
    p(CX, y - 26, 1, 7, '#ffe9b0'); p(CX - 2, y - 27, 5, 1, '#ffe9b0'); p(CX, y - 29, 1, 5, '#ffe9b0'); p(CX - 1, y - 28, 3, 3, '#ffffff');
  }
}

/** A sala de um andar pronto, cortada ao meio: laje, parede do fundo, janelas e a escada para o de cima. */
function sala(p, a, y, meia) {
  const c = Math.round(meia * 0.68);
  const { pedra: [claro, medio, escuro], sala: fundo } = MATERIAL[a.bloco];
  const aceso = a.estado === 'vencido';
  const perto = ['#e08a44', '#a85c40', '#6c3c40'];
  for (let i = -c; i < c; i++) for (let j = 0; j < ALTO; j++) {
    const d = (Math.abs(i) / c) * 26 + Math.abs(j - 7) * 0.7 + BAYER[j % 4][(i + 200) % 4] * 0.5;
    p(CX + i, y + j, 1, 1, aceso ? perto[d < 12 ? 0 : d < 23 ? 1 : 2] : fundo);
  }
  if (!aceso) for (let i = -c + (a.numero % 2) * 5; i < c; i += 10) p(CX + i, y + 3, 6, 1, 'rgba(255,255,255,0.05)');
  // Degraus: mudam de lado a cada andar, menos onde fica o número.
  for (let s = 0; s < 6; s++) { const x = CX + c - 16 + s * 2; p(x, y + 11 - s * 2, 2, s * 2 + 2, aceso ? '#4a2c3c' : escuro); p(x, y + 11 - s * 2, 2, 1, aceso ? '#ffc97a' : medio); }
  p(CX - c, y + 12, c * 2, 3, medio); p(CX - c, y + 12, c * 2, 1, aceso ? '#ffd9a0' : claro); p(CX - c, y + 14, c * 2, 1, escuro);
  p(CX - c - 3, y, 3, ALTO, claro); p(CX - c - 1, y, 1, ALTO, escuro); p(CX + c, y, 3, ALTO, claro); p(CX + c, y, 1, ALTO, aceso ? '#ffd9a0' : medio);
  for (const [x, l, h] of janelas(a, c)) {
    p(x - 1, y + 11 - h, l + 2, h + 1, aceso ? '#5a3038' : escuro);
    p(x, y + 11 - h, l, h, aceso ? '#ffe9a0' : '#0e0d20'); p(x, y + 11 - h, 1, 1, aceso ? '#5a3038' : escuro); p(x + l - 1, y + 11 - h, 1, 1, aceso ? '#5a3038' : escuro);
    if (aceso && l < 20) { p(x, y + 11, l, 1, '#ffb84a'); p(x + l / 2 - 1, y + 11 - h, 1, h, '#d8843c'); p(x, y + 7, l, 1, '#d8843c'); } else if (!aceso && l < 20) p(x + 1, y + 12 - h, 1, 3, '#34325a');
  }
  DETALHES[a.id]?.(p, y, c, aceso);
}

/** O que só um andar tem, por cima da sala: o trilho com o carrinho nas Minas, a lava no piso do Rio, a esteira da Oficina e os cabos do Vulcão. */
const DETALHES = {
  minas(p, y, c, aceso) {
    for (let i = -c + 2; i < c - 17; i += 4) p(CX + i, y + 11, 2, 1, aceso ? '#4a2c3c' : '#2a1e2c');
    p(CX - c, y + 10, c * 2 - 18, 1, aceso ? '#e8d0b8' : '#5a4a58');
    p(CX - 18, y + 5, 9, 1, aceso ? '#b08a80' : '#4a383f'); p(CX - 17, y + 6, 7, 3, aceso ? '#5a3038' : '#30242e'); p(CX - 16, y + 9, 2, 1, '#17142c'); p(CX - 13, y + 9, 2, 1, '#17142c');
    if (aceso) { p(CX - 16, y + 4, 2, 1, '#ffb84a'); p(CX - 13, y + 4, 3, 1, '#e8642c'); }
  },
  rio(p, y, c, aceso) {
    p(CX - c, y + 12, c * 2, 2, aceso ? '#7a2430' : '#3a1826');
    for (let i = -c + 1; i < c - 3; i += 7) p(CX + i + (i % 3), y + 12, 4, 1, aceso ? '#ff8a3c' : '#8a3a30');
    if (aceso) for (let i = -c + 4; i < c - 3; i += 14) p(CX + i, y + 12, 2, 1, '#ffd06a');
  },
  oficina(p, y, c, aceso) {
    p(CX - c, y + 11, c * 2 - 17, 3, aceso ? '#4a3a44' : '#241c2a'); p(CX - c, y + 11, c * 2 - 17, 1, aceso ? '#c8a890' : '#5a4a58');
    for (let i = -c + 2; i < c - 19; i += 4) p(CX + i, y + 12, 1, 1, aceso ? '#ffb84a' : '#6a5660'); // a borracha da esteira
    // Um autômato que passa: caixa, cabeça e o olho.
    p(CX - 13, y + 6, 5, 5, aceso ? '#5a3038' : '#30242e'); p(CX - 12, y + 3, 3, 3, aceso ? '#6c3c40' : '#3a2c38'); p(CX - 11, y + 4, 2, 1, aceso ? '#9ff0ff' : '#4a6a78');
    if (aceso) p(CX - 13, y + 6, 1, 5, '#b08a80');
    for (const [x, d] of [[8, 0], [11, 2]]) { p(CX + x, y + 2 + d, 3, 3, aceso ? '#b08a80' : '#4a383f'); p(CX + x + 1, y + 3 + d, 1, 1, '#17142c'); } // as engrenagens do teto
  },
  vulcao(p, y, c, aceso) {
    p(CX - c, y + 12, c * 2, 2, aceso ? '#7a2430' : '#3a1826');
    for (let i = -c + 1; i < c - 3; i += 5) p(CX + i + (i % 3), y + 12, 3, 1, aceso ? '#ffb04a' : '#8a3a30');
    // Os cabos descem do teto até a janela do meio. Com o andar vencido, pendem soltos.
    for (const [x, l] of [[-22, 1], [-17, 1], [15, -1], [20, -1]]) for (let j = 0; j < (aceso ? 6 : 9); j++) p(CX + x + (aceso ? 0 : l * j * 0.6), y + j, 1, 1, aceso ? '#4a2c3c' : j % 4 === 3 ? '#8a7ac0' : '#4a4060');
  },
};

/** [x, largura, altura] das janelas de uma sala. A de quem está preso é uma só, larga. */
const janelas = (a, c) => (a.heroi ? [[CX - 10, 20, 11]] : (c > 34 ? [-1, 0, 1] : [0]).map((s) => [CX - 4 + s * 17, 8, 9]));

/** A torre inteira numa textura. Os blocos entram do alto para baixo, para a beirada de cada um ficar na frente do de cima. */
function pintarTorre(ctx, mapa) {
  const r = semente(41);
  const solta = document.createElement('canvas');
  solta.width = X; solta.height = 360;
  const tinta = solta.getContext('2d');
  const p = pincel(tinta);
  for (const bloco of Object.keys(BLOCOS).reverse()) {
    tinta.clearRect(0, 0, X, 360);
    const andares = mapa.filter((a) => a.bloco === bloco);
    const pronto = andares.some((a) => a.estado !== 'nevoa');
    for (const a of andares) {
      const y = base(a.numero) - ALTO;
      const m = meiaDo(a);
      parede(p, r, bloco, y, m, -m, m, a.numero);
      if (a.estado !== 'nevoa') {
        sala(p, a, y, m);
        const c = Math.round(m * 0.68);
        for (const s of [-1, 1]) { const x = CX + s * Math.round((m + c) / 2 + 1) - 1; p(x - 1, y + 3, 5, 8, 'rgba(16,14,36,0.45)'); p(x, y + 4, 3, 6, a.estado === 'vencido' ? '#ffd06a' : '#12112a'); }
      } else for (let j = -2; j <= 2; j++) p(CX + j * m * 0.36 - 1 + (a.numero % 2 ? 2 : -2), y + 4, 3, 7, '#17142c');
      p(CX - m, y, 1, ALTO, 'rgba(255,255,255,0.25)');
    }
    if (bloco === 'ruinas') for (const s of [-1, 1]) for (let i = 0; i < 40; i++) p(CX + s * (67 + i * 0.42) - 6, CHAO - 40 + i, 12, 1, s < 0 ? (i % 6 ? '#8f8a9c' : '#6a6680') : i % 6 ? '#464460' : '#34324c');
    coroa(p, r, bloco, base(andares.at(-1).numero) - ALTO, meiaDo(andares.at(-1)));
    if (!pronto) {
      tinta.globalCompositeOperation = 'source-atop';
      p(0, 0, X, 360, `${NEVOA[bloco]}80`);
      tinta.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(solta, 0, 0);
  }
  // A luz das salas acesas escapa para a noite, pontilhada.
  const q = pincel(ctx);
  for (const a of mapa) if (a.estado === 'vencido') for (const s of [-1, 1]) for (let d = 0; d < 26; d++) for (let j = -Math.floor(d / 5) - 2; j < 5 + d / 5; j++) {
    const y = base(a.numero) - 9 + j;
    const x = CX + s * (meiaDo(a) + d) - (s < 0 ? 1 : 0);
    if (y < CHAO && BAYER[y % 4][((x % 4) + 4) % 4] / 16 < 0.62 - d / 38) q(x, y, 1, 1, d < 9 ? '#ffb84a8c' : '#ff9a4a52');
  }
}

/** Banco de névoa em gomos: o topo é uma fila de arcos, mais altos no meio, e a barriga fica na sombra. */
function pintarNuvem(p, r, l, a, [luz, corpo, sombra]) {
  const [k, f, q] = [16 + r() * 5, r() * 9, r() * 9];
  for (let x = 0; x < l; x++) {
    const u = x / l;
    const h = Math.sin(u * Math.PI) ** 0.7 * (0.42 + 0.36 * Math.abs(Math.sin(((x + 8 * Math.sin(x / 19 + q)) * Math.PI) / k + f)) + 0.22 * Math.sin(x / 31 + q) ** 2) * (a - 3);
    if (h < 1) continue;
    p(x, a - 3 - h, 1, h + 1, corpo); p(x, a - 3 - h, 1, Math.min(2, h), luz);
    if (u > 0.06 && u < 0.94) p(x, a - 2, 1, 1, corpo);
    if (u > 0.12 && u < 0.88) p(x, a - 3, 1, 2 + (x % 9 < 5 ? 1 : 0), sombra);
  }
}

const DE = { ruinas: 'das Ruínas', geleiras: 'das Geleiras', forja: 'da Forja', reino: 'do Reino Morto', ceus: 'da Cidade dos Céus' };
/** De que blocos dá para começar, em uma frase. */
export const deQuaisBlocos = (abertos) => (abertos.length < 2 ? 'Cada subida começa no andar 1' : `Suba ${abertos.slice(0, -1).map((id) => DE[id]).join(', ')} ou ${DE[abertos.at(-1)]}`);

/** A torre inteira, do chão às nuvens: o que você já venceu, o que vem agora e quanto falta. */
export class Mapa extends Phaser.Scene {
  constructor() { super('Mapa'); }

  create({ volta }) {
    this.volta = volta;
    this.salvo = carregar();
    this.mapa = andaresDoMapa(this.salvo);
    this.partes = [];
    this.fundo();
    this.luzes();
    const g = this.add.graphics().setDepth(3);
    const vencidos = this.mapa.filter((a) => a.estado === 'vencido').length;
    pano(g, 0, 10, 132, 16);
    texto(this, 12, 13, `${vencidos} de ${this.mapa.length} andares vencidos`, { cor: PEDRA.texto }).setDepth(3);
    this.guardada = Boolean(lerSubida()?.ponto);
    this.deOnde = deQuaisBlocos(Object.keys(BLOCOS).filter((id) => blocoAberto(this.salvo, id)));
    this.rodape = texto(this, CX, 341, this.deOnde, { origem: 0.5, contorno: true, cor: PEDRA.fraco }).setDepth(3);
    this.painel = this.add.graphics().setDepth(4);
    this.g = this.add.graphics().setDepth(4);
    this.rotulo = this.add.graphics().setDepth(3);
    this.nome = texto(this, 0, 0, '', { contorno: true, cor: PEDRA.ouro }).setDepth(3);
    const itens = this.itens();
    this.portaDeSubida();
    const voltar = botao(this, X + L - 96, 314, 94, { tecla: 'Esc', nome: 'Voltar', usar: () => this.voltar() });
    itens.push(voltar);
    const foco = andarEmFoco(this.mapa);
    let torre = itens.findIndex((q) => q.andar === foco);
    const nav = navegar(this, itens, { inicial: torre, aoFocar: (q, i) => { if (q !== voltar) { torre = i; this.mostrar(q); } } });
    this.input.on('wheel', (_p, _o, _x, dy) => nav.mover(0, Math.sign(dy)));
    const paraTorre = () => nav.focar(torre);
    const paraVoltar = () => nav.focar(itens.length - 1);
    aoTeclar(this, { ...nav.teclas, ArrowLeft: paraTorre, KeyA: paraTorre, ArrowRight: paraVoltar, KeyD: paraVoltar, Escape: () => this.voltar() });
  }

  fundo() {
    for (const chave of ['mapa', 'mapa_nevoa']) if (this.textures.exists(chave)) this.textures.remove(chave);
    const tex = this.textures.createCanvas('mapa', 640, 360);
    pintarFundo(pincel(tex.getContext()), semente(77));
    pintarTorre(tex.getContext(), this.mapa);
    tex.refresh();
    this.add.image(0, 0, 'mapa').setOrigin(0);
    // Névoa por cima do que ainda não existe, em faixas que andam devagar.
    this.nuvens = [];
    const fechados = Object.entries(BLOCOS).filter(([id]) => this.mapa.some((a) => a.bloco === id && a.estado === 'nevoa'));
    const nevoa = this.textures.createCanvas('mapa_nevoa', 256, 24 * 5 * 2);
    const r = semente(9);
    fechados.forEach(([id], n) => {
      const primeiro = this.mapa.find((a) => a.bloco === id && a.estado === 'nevoa'); // um bloco pode ter só os de baixo prontos
      const { meia } = MATERIAL[id];
      [[5, 0.35, 2.2], [35, -0.6, 1.5]].forEach(([dy, lado, larga], i) => {
        const quadro = n * 2 + i;
        const l = Math.min(250, Math.round(meia * larga + 34));
        const a = 23 - i * 5;
        const ctx = nevoa.getContext();
        ctx.save(); ctx.translate(0, quadro * 24);
        pintarNuvem(pincel(ctx), r, l, a, TONS[id]);
        ctx.restore();
        nevoa.add(quadro, 0, 0, quadro * 24, l, a);
        const x = CX + lado * meia * (n % 2 ? 1 : -1);
        this.nuvens.push({ x, fase: quadro * 1.7, sprite: this.add.image(x, base(primeiro.numero) - dy, 'mapa_nevoa', quadro).setOrigin(0.5, 1).setAlpha(0.88).setDepth(1) });
      });
    });
    nevoa.refresh();
  }

  /** O que brilha: salas acesas, a janela do próximo andar, os rostos de quem voltou e a luz de quem falta. */
  luzes() {
    const clarao = (x, y, cor, alfa, escala) => this.add.image(x, y, 'halo').setTint(cor).setAlpha(alfa).setScale(escala).setBlendMode(Phaser.BlendModes.ADD).setDepth(2);
    for (const a of this.mapa) {
      const y = base(a.numero) - ALTO;
      const c = Math.round(meiaDo(a) * 0.68);
      if (a.estado !== 'nevoa') texto(this, CX - c + 4, y - 1, String(a.numero), { contorno: true, cor: a.estado === 'vencido' ? PEDRA.brilho : a.estado === 'proximo' ? PEDRA.ouro : PEDRA.fraco }).setDepth(2);
      if (a.estado === 'proximo') {
        const g = this.add.graphics().setDepth(2);
        for (const [x, l, h] of janelas(a, c)) { ret(g, x, y + 11 - h, l, h, VIDRO[0]); ret(g, x + 1, y + 12 - h, l - 2, h - 2, VIDRO[1]); }
        this.tweens.add({ targets: [g, clarao(CX, y + 7, VIDRO[0], 0.5, 1)], alpha: 0.12, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      if (!a.heroi) continue;
      if (a.livre) { this.rosto(a.heroi, CX - 9, y, 1).setDepth(2); continue; }
      if (descansa(this.salvo, a.heroi)) continue; // ninguém mais chama daquela janela
      const { cor } = HEROIS[a.heroi];
      const g = this.add.graphics().setDepth(2);
      for (let q = -3; q <= 3; q++) { const m = 3 - Math.abs(q); ret(g, CX - m, y + 6 + q, m * 2 + 1, 1, cor); }
      ret(g, CX, y + 5, 1, 3, 0xffffff);
      this.tweens.add({ targets: [g, clarao(CX, y + 6, cor, 0.45, 0.5)], alpha: 0.25, duration: 1700, delay: a.numero * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    for (const [id, b] of Object.entries(BLOCOS)) {
      const x = CX - MATERIAL[id].meia - 16;
      const y = base(b.de) - 37;
      const visto = this.mapa[b.de - 1].estado !== 'nevoa';
      texto(this, x, y, b.nome, { origem: 1, contorno: true, cor: visto ? PEDRA.texto : PEDRA.fraco }).setDepth(3);
      if (this.salvo.blocos[id]) texto(this, x, y + 13, relogio(this.salvo.blocos[id]), { origem: 1, contorno: true, cor: PEDRA.ouro }).setDepth(3);
    }
  }

  /** Só o rosto: um recorte do quadro parado, com o canto em (x, y). */
  rosto(id, x, y, escala) {
    const [cx, cy] = rostoDe(id);
    return this.add.image(x - cx * escala, y - cy * escala, folhaDe(this, id, skinVestida(this.salvo, id)), `${id}_parada_0`).setOrigin(0).setScale(escala).setCrop(cx, cy, 18, 12);
  }

  /** Um item por andar pronto e um por bloco na névoa. */
  itens() {
    const itens = [];
    for (const a of this.mapa) {
      const m = meiaDo(a) + 2;
      const caixa = { x: CX - m, y: base(a.numero) - ALTO, l: m * 2, a: ALTO, dentro: 2, andar: a };
      const ultimo = itens.at(-1);
      // Enter no primeiro andar de um bloco aberto sobe dali. Um clique na torre só mostra a ficha.
      if (this.daParaSubir(a)) Object.assign(caixa, { usar: () => this.subirDaqui(a), clicar: () => {} });
      if (a.estado !== 'nevoa') itens.push(caixa);
      else if (ultimo?.nevoa && ultimo.andar.bloco === a.bloco) Object.assign(ultimo, { y: caixa.y, a: ultimo.a + ALTO });
      else itens.push({ ...caixa, nevoa: true });
    }
    return itens;
  }

  /** O primeiro andar de um bloco aberto, fora as Ruínas, onde toda subida já pode começar. */
  daParaSubir(a) { return a.numero > 1 && BLOCOS[a.bloco].de === a.numero && blocoAberto(this.salvo, a.bloco); }

  /** O botão "Subir daqui", ao pé da ficha. Só aparece com o andar certo em foco. */
  portaDeSubida() {
    this.porta = null;
    const daqui = this.mapa.filter((q) => this.daParaSubir(q));
    if (!daqui.length) return;
    let a = null; // de qual deles se sobe agora
    const b = botao(this, X, 314, 110, { tecla: 'Enter', tom: 'azul', nome: 'Subir daqui' });
    // O mouse sai da torre em diagonal e passaria pelos andares de baixo, que tomariam o foco: este caminho deixa ele chegar ao botão.
    const caminhos = daqui.map((q) => {
      const y = base(q.numero) - ALTO / 2;
      const x = CX - meiaDo(q);
      const zona = this.add.zone(0, 0, X, 360).setOrigin(0).setDepth(5).setInteractive(new Phaser.Geom.Polygon([x, y - 1, CX * 2 - x, y - 1, X, 270, X, 345, x, y + 7]), Phaser.Geom.Polygon.Contains);
      // Quem sai do andar descendo reto, ou para a esquerda, quer os de baixo, e não o botão. O rumo se mede de onde saiu, para um tremor da mão não contar.
      let sx = 0;
      let sy = 0;
      return zona.on('pointermove', ({ worldX: px, worldY: py }) => {
        if (py <= base(q.numero)) { sx = px; sy = py; } else if (py - sy > 5 + (px - sx) * 1.2) zona.input.enabled = false;
      });
    });
    const area = this.add.zone(X, 314, 110, 27).setOrigin(0).setDepth(6).setInteractive({ useHandCursor: true });
    area.on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false)).on('pointerdown', () => this.subirDaqui(a));
    this.porta = { mostrar: (andar) => { // devolve se dá para subir deste andar
      a = daqui.find((q) => q === andar) ?? null;
      for (const o of b.partes) o.setVisible(Boolean(a));
      area.input.enabled = Boolean(a);
      caminhos.forEach((z, i) => { z.input.enabled = daqui[i] === a; });
      return Boolean(a);
    } };
    this.porta.mostrar(null);
  }

  /** Com uma subida guardada, só lembra a escolha: começar outra aqui apagaria a guardada sem perguntar. */
  subirDaqui(a) {
    escolherComeco(a.numero);
    if (this.guardada) { this.voltar(); return; }
    tocar('confirmar');
    this.scene.stop(this.volta);
    this.scene.start(cenaPorVer() ?? 'Preparo', { volta: 'Preparo' });
  }

  /** Desenho solto recortado numa caixa, no tamanho natural: a cabeça sempre aparece. */
  retrato(quadro, x, y, l, a, desvio = 0) {
    const { spriteSourceSize: s } = this.textures.getFrame('arte', quadro).data;
    const [dx, dy = 0] = [desvio].flat();
    const cx = Math.max(0, Math.round(s.x + s.w / 2 - l / 2) + dx);
    const cy = Math.max(0, s.y - Math.max(2, Math.floor((a - s.h) / 2)) + dy);
    const i = this.add.image(x - cx, y - cy, 'arte', quadro).setOrigin(0).setCrop(cx, cy, l, a);
    this.partes.push(i.setDepth(4));
    return i;
  }

  escrever(x, y, t, dados) { const o = texto(this, x, y, t, dados).setDepth(4); this.partes.push(o); return o; }

  mostrar({ andar: a, nevoa, x, y, l, a: alto }) {
    for (const o of this.partes) o.destroy();
    this.partes = [];
    this.painel.clear();
    this.g.clear();
    const { ate, nome } = BLOCOS[a.bloco];
    painelDePedra(this, this.painel, X, 12, L, 290, ' ').destroy();
    this.escrever(X + MARGEM, 19, nevoa ? `Andares ${a.numero} ${ate === a.numero + 1 ? 'e' : 'a'} ${ate}` : `Andar ${a.numero} de ${this.mapa.length}`, { cor: PEDRA.texto });
    const pe = { vencido: 'Vencido', proximo: 'O próximo', fechado: 'Falta vencer', nevoa: 'Na névoa' }[a.estado];
    this.escrever(X + L - MARGEM, 19, pe, { origem: 1, cor: a.estado === 'vencido' ? PEDRA.ouro : PEDRA.brilho });
    // Um nome comprido encosta menos na margem, e fica com a mesma folga dos dois lados.
    const titulo = this.escrever(X + MARGEM, 35, nevoa ? nome : a.nome, { escala: 2, cor: PEDRA.ouro });
    if (titulo.width > DENTRO) titulo.setX(X + Math.floor((L - titulo.width) / 2));
    if (nevoa) this.vulto(a); else this.andar(a);
    const daqui = Boolean(this.porta?.mostrar(a));
    this.rodape.setText(!daqui ? this.deOnde : this.guardada ? 'Sua subida guardada continua. A próxima começa aqui.' : deOndeSobe(a.numero)).setTint(daqui ? PEDRA.ouro : PEDRA.fraco);
    this.bloco(a.bloco, ate);
    // Uma linha liga o andar à ficha.
    const meio = Math.round(y + alto / 2);
    const inicio = x + l + 6;
    this.nome.setText(nevoa ? '' : a.nome).setPosition(inicio + 4, meio - 8);
    this.rotulo.clear();
    for (let i = nevoa ? inicio : Math.ceil(inicio + this.nome.width + 8); i < X - 2; i += 4) ret(this.rotulo, i, meio, 2, 1, PEDRA.ouro);
  }

  andar(a) {
    const { g } = this;
    const x = X + MARGEM;
    const visto = a.estado === 'vencido';
    const chefe = CHEFES[a.chefe];
    this.escrever(x, 63, `${a.texto}.`, { largura: DENTRO, cor: PEDRA.texto });
    vaga(g, x, 106, 98, visto ? PEDRA.bronze : PEDRA.junta, visto ? 0x2a2844 : PEDRA.funda, 94);
    if (visto) { ret(g, x + 1, 178, 96, 21, 0x1f1d34); this.retrato(chefe.quadros[0], x + 1, 107, 96, 92, DESVIO[a.chefe]); }
    else this.escrever(x + 49, 122, '?', { escala: 4, origem: 0.5, cor: PEDRA.junta });
    const cx = x + 104;
    const largura = DENTRO - 104;
    this.escrever(cx, 105, 'Chefe', { cor: PEDRA.fraco });
    this.escrever(cx, 118, visto ? chefe.nome : '?', { cor: visto ? PEDRA.texto : PEDRA.pedra });
    if (visto) this.escrever(cx, 131, chefe.titulo, { largura, cor: PEDRA.fraco });
    this.escrever(cx, 172, 'Melhor tempo', { cor: PEDRA.fraco });
    this.escrever(cx, 185, visto ? (a.tempo ? relogio(a.tempo) : 'Vencido') : 'Ainda não', { cor: visto ? PEDRA.ouro : PEDRA.pedra });
    this.escrever(x, 203, 'Quem vive aqui', { cor: PEDRA.fraco });
    a.inimigos.forEach((id, i) => {
      const bx = x + i * 26;
      vaga(g, bx, 218, 25, PEDRA.junta, visto ? 0x232238 : PEDRA.funda, 29);
      if (visto) this.retrato(INIMIGOS[id].quadros[0], bx + 1, 219, 23, 27, DESVIO[id]); else this.escrever(bx + 13, 225, '?', { origem: 0.5, cor: PEDRA.pedra });
    });
  }

  /** Andares que ainda não existem: uma janela escura, a névoa e a luz de alguém. */
  vulto(a) {
    const { g } = this;
    const x = X + MARGEM;
    const [claro, medio, escuro] = MATERIAL[a.bloco].pedra.map((c) => parseInt(c.slice(1), 16));
    const aberto = this.mapa[a.numero - 2]?.estado === 'vencido';
    this.escrever(x, 63, aberto ? 'O caminho ainda está fechado.' : 'Um vulto na névoa, acima de tudo que você já viu.', { largura: DENTRO, cor: PEDRA.texto });
    vaga(g, x, 94, DENTRO, PEDRA.junta, escuro, 152);
    for (let f = 0; f < 15; f++) { ret(g, x + 1, 95 + f * 10, DENTRO - 2, 1, 0x17142c, 0.4); for (let i = 8 + (f % 2) * 11; i < DENTRO - 2; i += 22) ret(g, x + i, 95 + f * 10, 1, 10, 0x17142c, 0.4); }
    const cx = x + DENTRO / 2;
    const { cor } = HEROIS[BLOCOS[a.bloco].heroi];
    for (const [borda, tom] of [[8, medio], [7, claro], [4, medio], [0, 0x0c0b1c]]) for (let j = 0; j < 100 + borda; j++) { const h = 34 + borda; const m = j < h ? Math.sqrt(1 - ((h - j) / h) ** 2) * h : h; ret(g, cx - m, 112 - borda + j, m * 2, 1, tom); }
    ret(g, cx - 46, 212, 92, 6, claro); ret(g, cx - 46, 217, 92, 3, medio);
    for (let q = -13; q <= 13; q++) for (let k = -13; k <= 13; k++) { const d = Math.abs(q) + Math.abs(k); if (d < 5) ret(g, cx + k, 164 + q, 1, 1, 0xffffff); else if (d < 9 || (d < 14 && (q + k) % 2 === 0)) ret(g, cx + k, 164 + q, 1, 1, cor); }
    const luz = this.add.image(cx, 164, 'halo').setTint(cor).setScale(2).setAlpha(0.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(4);
    const t = this.tweens.add({ targets: luz, alpha: 0.25, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    luz.once(Phaser.GameObjects.Events.DESTROY, () => t.remove());
    const [clara, corpo] = TONS[a.bloco].map((c) => parseInt(c.slice(1), 16));
    const b = this.add.graphics().setDepth(4);
    for (let i = 1; i < DENTRO - 1; i++) { const h = Math.round(9 + 8 * Math.abs(Math.sin(i / 13 + a.numero)) + 7 * Math.sin(i / 27 + a.numero) ** 2); ret(b, x + i, 245 - h, 1, h, corpo); ret(b, x + i, 245 - h, 1, 2, clara); }
    this.partes.push(luz, b);
  }

  /** Ao pé da ficha: quem está no bloco e o melhor tempo dele. */
  bloco(id, ate) {
    const { g } = this;
    const x = X + MARGEM;
    const heroi = BLOCOS[id].heroi;
    const livre = Boolean(this.salvo.herois[heroi]);
    const achado = descansa(this.salvo, heroi);
    const tempo = this.salvo.blocos[id];
    ret(g, x, 252, DENTRO, 1, PEDRA.junta);
    vaga(g, x, 260, 38, livre ? PEDRA.ouro : PEDRA.junta, livre ? 0x3a5a9c : achado ? 0x2a2844 : PEDRA.funda, 30);
    if (livre || achado) this.partes.push(this.rosto(heroi, x + 1, 263, 2).setDepth(4)); // quem descansa com Kuri já tem rosto
    else for (let q = -6; q <= 6; q++) { const m = 6 - Math.abs(q); ret(g, x + 19 - m, 275 + q, m * 2 + 1, 1, HEROIS[heroi].cor, 0.8); if (m > 3) ret(g, x + 22 - m, 275 + q, m * 2 - 5, 1, 0xffffff); }
    this.escrever(x + 46, 260, livre ? `${HEROIS[heroi].nome} está livre` : achado ? `${HEROIS[heroi].nome} descansa com Kuri` : `Alguém preso no andar ${ate}`, { cor: livre || achado ? PEDRA.sobe : PEDRA.texto });
    this.escrever(x + 46, 275, tempo ? `Melhor subida: ${relogio(tempo)}` : tempo === 0 ? `${id === 'ruinas' || id === 'geleiras' ? 'Vencidas' : 'Vencida'}, sem tempo marcado` : 'Nenhuma subida completa', { cor: tempo === undefined ? PEDRA.fraco : PEDRA.ouro });
  }

  voltar() {
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }

  update(tempo) { for (const n of this.nuvens) n.sprite.x = Math.round(n.x + Math.sin(tempo / 5200 + n.fase) * 11); }
}
