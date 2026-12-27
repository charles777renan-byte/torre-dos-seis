// Desenhista de bonecos articulados em pixel. A luz vem do alto, à esquerda.
const LUZ = [-0.5, -0.87];
export const TAU = Math.PI * 2;
export const linhas = (t) => t.trim().split('\n').map((l) => l.trim());

// Rascunho de Tela.parte: os pontos de dentro da forma, com a letra de cada um. Um só para todos os desenhos, porque são milhares de peças na abertura.
let dentro = new Int32Array(0); let letras = []; let marca = new Uint32Array(0); let vez = 0;

export class Tela {
  constructor(l, a) {
    this.l = l;
    this.a = a;
    this.m = Array.from({ length: a }, () => Array(l).fill('.'));
  }

  /**
   * Pinta uma forma. forma(x, y) devolve null, uma letra ou a luz de -1 a 1; rampa são as letras do claro ao escuro.
   * "tinta" contorna a peça por cima do que já estava pintado, para as partes do corpo não se misturarem.
   */
  parte(forma, rampa, { tinta = null, cortes = [0.38, -0.42] } = {}) {
    const { m, l, a } = this;
    const [x0, y0, x1, y1] = forma.caixa ?? [0, 0, l, a];
    if (dentro.length < l * a) { dentro = new Int32Array(l * a); letras = new Array(l * a); marca = new Uint32Array(l * a); vez = 0; }
    vez++;
    let n = 0;
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(a, y1 + 1); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(l, x1 + 1); x++) {
        const v = forma(x + 0.5, y + 0.5);
        if (v === null || v === undefined || v === false) continue;
        const i = y * l + x;
        dentro[n] = i; marca[i] = vez;
        letras[n++] = typeof v === 'string' ? v : v > cortes[0] ? rampa[0] : v > cortes[1] ? rampa[1] : rampa[2];
      }
    }
    if (tinta) {
      const borda = (x, y) => { const c = m[y][x]; if (c && c !== '.' && marca[y * l + x] !== vez) m[y][x] = tinta; };
      for (let k = 0; k < n; k++) {
        const x = dentro[k] % l; const y = (dentro[k] - x) / l;
        if (x + 1 < l) borda(x + 1, y);
        if (x > 0) borda(x - 1, y);
        if (y + 1 < a) borda(x, y + 1);
        if (y > 0) borda(x, y - 1);
      }
    }
    for (let k = 0; k < n; k++) { const x = dentro[k] % l; m[(dentro[k] - x) / l][x] = letras[k]; }
    return this;
  }

  ponto(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (this.m[y]?.[x] !== undefined) this.m[y][x] = c; }

  carimbar(desenho, x, y, opcoes) {
    x = Math.round(x);
    y = Math.round(y);
    return this.parte((px, py) => { const c = desenho[Math.floor(py) - y]?.[Math.floor(px) - x]; return c && c !== '.' ? c : null; }, '', opcoes);
  }

  /** Desfaz o desenho em pedaços que sobem. k vai de 0 (inteiro) a 1 (sumiu). */
  desfazer(k, semente = 0) {
    const novo = Array.from({ length: this.a }, () => Array(this.l).fill('.'));
    for (let y = 0; y < this.a; y++) {
      for (let x = 0; x < this.l; x++) {
        const c = this.m[y][x];
        if (c === '.') continue;
        const bx = x >> 1; const by = y >> 1;
        const r = (((Math.sin(bx * 12.9898 + by * 78.233 + semente) * 43758.5453) % 1) + 1) % 1;
        // A parte de cima some primeiro.
        const limite = k * 1.25 - (y / this.a) * 0.25;
        if (r > limite) { novo[y][x] = c; continue; }
        const solto = limite - r;
        if (solto < 0.3 && r < 0.55) {
          const ny = Math.round(y - solto * 22); const nx = Math.round(x + Math.sin(by + bx) * solto * 12);
          if (novo[ny]?.[nx] !== undefined) novo[ny][nx] = c;
        }
      }
    }
    this.m = novo;
    return this;
  }

  contornar(cor = 'K') { this.m = contornado(this.m, cor); return this; }
}

/** Contorno de 1 px em volta de tudo o que é opaco. */
export function contornado(m, cor = 'K') {
  const cheio = (x, y) => m[y]?.[x] !== undefined && m[y][x] !== '.';
  return m.map((l, y) => l.map((c, x) => (c === '.' && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1)) ? cor : c)));
}

/** Sombra translúcida no chão, só onde não há desenho. */
export function sombrear(m, cx, cy, rx, ry = 2) {
  return m.map((l, y) => l.map((c, x) => (c === '.' && ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 ? '_' : c)));
}

export const trocarCores = (m, mapa) => m.map((l) => [...l].map((c) => mapa[c] ?? c));

/** Guarda na forma a área que ela ocupa, para a tela não varrer pontos à toa. */
const comCaixa = (forma, ...caixa) => Object.assign(forma, { caixa });

export const capsula = (a, b, r0, r1 = r0) => comCaixa((x, y) => {
  const dx = b[0] - a[0]; const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  const r = r0 + (r1 - r0) * t; const px = x - a[0] - dx * t; const py = y - a[1] - dy * t;
  return Math.hypot(px, py) <= r ? (px * LUZ[0] + py * LUZ[1]) / r : null;
}, Math.min(a[0], b[0]) - Math.max(r0, r1), Math.min(a[1], b[1]) - Math.max(r0, r1), Math.max(a[0], b[0]) + Math.max(r0, r1), Math.max(a[1], b[1]) + Math.max(r0, r1));

export const elipse = (cx, cy, rx, ry, giro = 0) => {
  const c = Math.cos(giro); const s = Math.sin(giro);
  const m = Math.max(rx, ry);
  return comCaixa((x, y) => {
    const dx = x - cx; const dy = y - cy;
    const px = (dx * c + dy * s) / rx; const py = (dy * c - dx * s) / ry;
    if (px * px + py * py > 1) return null;
    return (px * c - py * s) * LUZ[0] + (px * s + py * c) * LUZ[1];
  }, cx - m, cy - m, cx + m, cy + m);
};

/** Trapézio em pé entre dois pontos centrais. */
export const tronco = (a, b, l0, l1) => (x, y) => {
  const t = (y - a[1]) / (b[1] - a[1]);
  if (t < 0 || t > 1) return null;
  const u = (x - a[0] - (b[0] - a[0]) * t) / (l0 + (l1 - l0) * t);
  return Math.abs(u) <= 1 ? -u * 0.75 + (0.35 - t) * 0.4 : null;
};

/** Polígono de pontos [x, y]; "luz" pode ser um número ou uma função. */
export const poligono = (pontos, luz = 0) => comCaixa((x, y) => {
  let dentro = false;
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const [xi, yi] = pontos[i]; const [xj, yj] = pontos[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro ? (typeof luz === 'function' ? luz(x, y) : luz) : null;
}, ...[Math.min, Math.max].flatMap((f) => [0, 1].map((i) => f(...pontos.map((p) => p[i])))));

/** Ponto a "c" pixels de "o". Ângulo 0 aponta para baixo e cresce para a frente. */
export const ponta = (o, ang, c) => [o[0] + Math.sin(ang) * c, o[1] + Math.cos(ang) * c];
