import { GELO } from '../dados/gelo.js';
import { semente } from '../arte/pisos.js';

const G = Math.PI / 180;
const DEVAGAR = 30; // abaixo disto o corpo obedece na hora
export const topoNoGelo = (v) => Math.max(v, Math.min(GELO.maximo, v * GELO.topo));

/** Um passo no gelo. Muda c.vx e c.vy; quem chama move o corpo. Devolve true se cravou os pés. */
export function passoNoGelo(c, dx, dy, v, dt, travada = false) {
  let s = Math.hypot(c.vx, c.vy);
  let cravou = false;
  if (!dx && !dy) {
    const k = s > 0 ? Math.max(0, s - GELO.solta * dt) / s : 0;
    c.vx *= k; c.vy *= k; s *= k;
  } else {
    const topo = travada ? v : topoNoGelo(v);
    const b = Math.atan2(dy, dx);
    let a = s > DEVAGAR ? Math.atan2(c.vy, c.vx) : b;
    s = Math.max(s, DEVAGAR);
    const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    if (Math.abs(d) > GELO.contra * G) { s = Math.max(0, s - GELO.crava * dt); cravou = true; }
    else {
      const f = Math.min(1, Math.max(0, (s - v) / (topo - v || 1)));
      const w = (GELO.giroLento + (GELO.giroRapido - GELO.giroLento) * f) * G * dt;
      a += Math.sign(d) * Math.min(Math.abs(d), w);
      s = s < v ? Math.min(v, s + GELO.arranca * dt) : Math.min(topo, s + GELO.ganha * dt);
    }
    c.vx = Math.cos(a) * s; c.vy = Math.sin(a) * s;
  }
  c.sobra = Math.max(0, s - v); // o que ainda vai sobrar ao pisar no firme
  c.perde = 0;
  return cravou;
}

/** Um passo no chão firme: a direção obedece na hora, e o que sobrou do gelo some em 0,35 s. */
export function passoNoFirme(c, dx, dy, v, dt) {
  if (!(c.sobra > 0) || (!dx && !dy)) c.sobra = 0;
  else { c.perde ||= c.sobra / GELO.sobra; c.sobra = Math.max(0, c.sobra - c.perde * dt); }
  c.vx = dx * (v + c.sobra); c.vy = dy * (v + c.sobra);
}

export const LADO = 1024; // o desenho do chão se repete a cada tanto
export const CELULA = 4;
export const COLUNAS = LADO / CELULA;
const TRILHO = 30; // metade da largura
const INCLINACAO = 0.0025; // sem um mínimo, onde o ruído é plano o trilho viraria uma lagoa

/** Manchas suaves que se repetem a cada volta do mapa. As mesmas de sempre: a semente não muda. */
function ruido(sorte) {
  const camadas = [[4, 1], [8, 0.35]].map(([k, peso]) => ({ k, peso, v: Float64Array.from({ length: k * k }, () => sorte() * 2 - 1) }));
  const macio = (q) => q * q * (3 - 2 * q);
  return (x, y) => {
    let total = 0;
    for (const { k, peso, v } of camadas) {
      const gx = (x / LADO) * k;
      const gy = (y / LADO) * k;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const fx = macio(gx - x0);
      const fy = macio(gy - y0);
      const x1 = (x0 + 1) % k;
      const cima = v[(y0 % k) * k + (x0 % k)] * (1 - fx) + v[(y0 % k) * k + x1] * fx;
      const baixo = v[((y0 + 1) % k) * k + (x0 % k)] * (1 - fx) + v[((y0 + 1) % k) * k + x1] * fx;
      total += peso * (cima * (1 - fy) + baixo * fy);
    }
    return total;
  };
}

/** Trilhos: o gelo segue a linha em que o ruído troca de sinal, sempre com a mesma largura. */
function trilhos() {
  const em = ruido(semente(9));
  const n = COLUNAS;
  const altura = new Float64Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) altura[y * n + x] = em(x * CELULA, y * CELULA);
  const mascara = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const gx = (altura[y * n + ((x + 1) % n)] - altura[y * n + ((x + n - 1) % n)]) / (2 * CELULA);
      const gy = (altura[((y + 1) % n) * n + x] - altura[((y + n - 1) % n) * n + x]) / (2 * CELULA);
      if (Math.abs(altura[y * n + x]) / Math.max(INCLINACAO, Math.hypot(gx, gy)) < TRILHO) mascara[y * n + x] = 1;
    }
  }
  return mascara;
}

export const VAGA = LADO / 4; // cada ilha fica inteira dentro da sua vaga
/** As 16 ilhas do lago, uma por vaga, com desvio para não parecerem um tabuleiro. */
export const ILHAS = (() => {
  const r = semente(9);
  const lista = [];
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      lista.push({ x: i * VAGA + VAGA / 2 + (r() - 0.5) * 110, y: j * VAGA + VAGA / 2 + (r() - 0.5) * 110, a: 52 + r() * 16, b: 38 + r() * 10 });
    }
  }
  return lista;
})();

function lago() {
  const mascara = new Uint8Array(COLUNAS * COLUNAS).fill(1);
  for (const { x, y, a, b } of ILHAS) {
    for (let j = Math.floor((y - b) / CELULA); j <= (y + b) / CELULA; j++) {
      for (let i = Math.floor((x - a) / CELULA); i <= (x + a) / CELULA; i++) {
        const dx = (i + 0.5) * CELULA - x;
        const dy = (j + 0.5) * CELULA - y;
        if ((dx / a) ** 2 + (dy / b) ** 2 < 1) mascara[j * COLUNAS + i] = 0;
      }
    }
  }
  return mascara;
}

/** Rodas de gelo em xadrez, uma vaga sim e outra não, ligadas por canais na diagonal: os fossos do Forte. Tudo em pixels. */
const FOSSO = { raio: 88, meia: 28, canal: 22, ate: 200 };
function fossos() {
  const { raio, meia, canal, ate } = FOSSO;
  const mascara = new Uint8Array(COLUNAS * COLUNAS);
  const volta = (d) => ((d + LADO / 2) % LADO + LADO) % LADO - LADO / 2; // o mapa se repete
  const noFosso = (x, y) => {
    for (let j = 0; j < 4; j++) {
      for (let i = j % 2; i < 4; i += 2) {
        const dx = volta(x - i * VAGA - VAGA / 2);
        const dy = volta(y - j * VAGA - VAGA / 2);
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - raio) < meia || (d >= raio && d < ate && Math.abs(Math.abs(dx) - Math.abs(dy)) / Math.SQRT2 < canal)) return true;
      }
    }
    return false;
  };
  // O xadrez se repete a cada duas vagas: basta fazer um quarto do mapa.
  const meio = COLUNAS / 2;
  for (let j = 0; j < meio; j++) {
    for (let i = 0; i < meio; i++) if (noFosso((i + 0.5) * CELULA, (j + 0.5) * CELULA)) for (const k of [0, meio, meio * COLUNAS, meio * COLUNAS + meio]) mascara[j * COLUNAS + i + k] = 1;
  }
  return mascara;
}

/** Que ponto do mapa fica debaixo de você ao entrar no andar: sempre chão firme, com gelo por perto. */
export const COMECO_NO_MAPA = { trilhos: { x: 16, y: 0 }, ilhas: ILHAS[0], fossos: { x: VAGA / 2, y: VAGA / 2 } };

const FEITAS = {};
const DESENHOS = { trilhos, ilhas: lago, fossos };
/** Onde é gelo (1) e onde é neve (0), em células de 4 px. Feita uma vez e guardada; null no andar sem gelo. */
export const mascaraDoGelo = (tipo) => (DESENHOS[tipo] ? (FEITAS[tipo] ??= DESENHOS[tipo]()) : null);
/** O operário já a fez, para pintar o chão: entregue aqui, ninguém precisa refazê-la ao entrar no andar. */
export const receberMascara = (tipo, mascara) => { FEITAS[tipo] ??= mascara; };
