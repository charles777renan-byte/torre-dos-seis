// Chão de cada andar: um desenho que se repete sem emenda, pintado também nas cores de cada evento.
import { misturarCor } from '../sistemas/geometria.js';

const T = 256;
const mod = (a) => ((a % T) + T) % T;

/** Gerador aleatório com semente, para o cenário sair sempre igual. */
export function semente(n) {
  let s = n >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Manchas suaves que se repetem a cada 256 px, perto de -1 a 1. Cada número é quantas manchas cabem no lado. */
function manchas(r, lados = [4, 8, 16]) {
  const camadas = lados.map((k, i) => ({ k, peso: 1 / (i + 1), v: Float32Array.from({ length: k * k }, () => r() * 2 - 1) }));
  const soma = camadas.reduce((s, c) => s + c.peso, 0);
  const macio = (q) => q * q * (3 - 2 * q);
  return (x, y) => {
    let total = 0;
    for (const { k, peso, v } of camadas) {
      const gx = (x / T) * k; const gy = (y / T) * k;
      const x0 = Math.floor(gx); const y0 = Math.floor(gy);
      const fx = macio(gx - x0); const fy = macio(gy - y0);
      const em = (i, j) => v[((y0 + j) % k) * k + ((x0 + i) % k)];
      total += peso * ((em(0, 0) * (1 - fx) + em(1, 0) * fx) * (1 - fy) + (em(0, 1) * (1 - fx) + em(1, 1) * fx) * fy);
    }
    return (total / soma) * 2;
  };
}

function tela(fundo = 0) {
  const m = new Uint8Array(T * T).fill(fundo);
  const p = (x, y, c) => { m[mod(Math.floor(y)) * T + mod(Math.floor(x))] = c; };
  return { m, p, r: (x, y, l, a, c) => { for (let j = 0; j < a; j++) for (let i = 0; i < l; i++) p(x + i, y + j, c); } };
}

/** Lajes de masmorra, gastas, com rachaduras, um ralo e musgo nas juntas. Cores: 0 junta, 1 a 4 pedra, 5 luz, 6 a 8 musgo. */
function lajes() {
  const r = semente(6);
  const { m, p, r: ret } = tela(0);
  const umido = manchas(r, [5, 11, 24]);
  for (let fila = 0; fila < 8; fila++) {
    const y = fila * 32;
    let x = Math.floor(r() * 32);
    for (let falta = T; falta > 0;) {
      const l = falta <= 56 ? falta : 34 + Math.floor(r() * 5) * 4;
      const larg = falta - l < 30 && falta > 56 ? falta - 34 : l;
      const tom = 1 + Math.floor(r() * 4);
      ret(x + 1, y + 1, larg - 2, 30, tom);
      ret(x + 2, y + 1, larg - 4, 1, 5); ret(x + 1, y + 2, 1, 28, 5);
      for (const cx of [1, larg - 2]) for (const cy of [1, 30]) p(x + cx, y + cy, 0);
      for (let i = 0; i < larg / 7; i++) ret(x + 3 + r() * (larg - 7), y + 4 + r() * 24, 1 + Math.floor(r() * 2), 1, r() < 0.5 ? 0 : 5);
      if (r() < 0.2) { // rachadura
        let fx = x + 6 + r() * (larg - 14); let fy = y + 3;
        for (let i = 0; i < 20 && fy < y + 29; i++) { p(fx, fy, 0); if (r() < 0.3) p(fx + 1, fy, 5); fx += Math.floor(r() * 3) - 1; if (r() < 0.8) fy++; }
      }
      if (r() < 0.05) { ret(x + 8, y + 8, 16, 16, 0); for (let i = 0; i < 4; i++) ret(x + 10 + i * 4, y + 9, 2, 14, tom); }
      x += larg; falta -= larg;
    }
  }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const u = umido(x, y); const junta = m[y * T + x] === 0;
    if (u > 0.66 + r() * 0.5 - (junta ? 0.35 : 0)) p(x, y, u > 0.95 && r() < 0.25 ? 8 : r() < 0.4 ? 7 : 6);
  }
  return m;
}

/** Chão de floresta: terra batida entre manchas de relva, com folhas caídas e raízes. 1 a 4 relva, 5 luz, 0 sombra, 6 a 8 terra. */
function relva() {
  const r = semente(21);
  const { m, p } = tela(2);
  const alto = manchas(r, [5, 10, 20]); const terra = manchas(r, [3, 7, 15]); const fino = manchas(r, [32, 64]);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const h = alto(x, y) + fino(x, y) * 0.35 + (r() - 0.5) * 0.12;
    const d = terra(x, y) + fino(x, y) * 0.22;
    if (d > 0.52) p(x, y, d > 0.95 ? 7 : d > 0.6 ? 6 : 0);
    else p(x, y, h > 0.55 ? 4 : h > 0 ? 1 : h > -0.5 ? 2 : 3);
  }
  const naRelva = (x, y) => { const c = m[mod(Math.floor(y)) * T + mod(Math.floor(x))]; return c > 0 && c < 6; };
  for (let i = 0; i < 520; i++) { // tufos
    const x = r() * T; const y = r() * T; if (!naRelva(x, y)) continue;
    p(x, y, 5); p(x, y + 1, 4); p(x + 1, y + 1, 3); if (r() < 0.5) p(x - 1, y - 1, 5);
  }
  for (let i = 0; i < 90; i++) { const x = r() * T; const y = r() * T; const c = r() < 0.6 ? 7 : 8; p(x, y, c); p(x + 1, y, c); if (r() < 0.5) p(x + 1, y + 1, 6); } // folhas
  for (let i = 0; i < 7; i++) { // raízes
    let x = r() * T; let y = r() * T; let a = r() * 6.283;
    for (let k = 0; k < 40; k++) { p(x, y, 7); p(x, y + 1, 0); if (k < 24) p(x, y - 1, 8); x += Math.cos(a); y += Math.sin(a) * 0.7; a += (r() - 0.5) * 0.5; }
  }
  return m;
}

/** Chão de cripta: terra batida e lápides deitadas, meio enterradas, com riscos no lugar dos nomes. 0 junta e sulco, 1 a 3 terra, 4 e 5 pedra, 6 luz, 7 e 8 musgo. */
function tumulos() {
  const r = semente(47);
  const { m, p } = tela(2);
  const terra = manchas(r, [4, 9, 20]); const fino = manchas(r, [32, 64]); const umido = manchas(r, [3, 8, 24]);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const h = terra(x, y) + fino(x, y) * 0.4 + (r() - 0.5) * 0.14; p(x, y, h > 0.42 ? 3 : h > -0.38 ? 2 : 1); }
  for (let i = 0; i < 150; i++) { const x = r() * T; const y = r() * T; const l = r() < 0.4 ? 2 : 1; for (let k = 0; k < l; k++) { p(x + k, y, 4); p(x + k, y + 1, 1); } } // cascalho
  // l e a: metade da largura e da altura. deitada: vira de lado. quebra: altura da fenda. lasca: canto que falta no alto. enterro: quanto a terra já cobriu do pé.
  const placa = (cx, cy, l, a, { giro = 0, tom = 4, quebra = null, lasca = 0, canto = 1, enterro = 0, deitada = false }) => {
    const em = (u, v) => (deitada ? [cx + v, cy - u] : [cx + u, cy + v]);
    const pedra = (dx, dy) => { // inclina em degraus inteiros, para a borda não serrilhar
      const u = dx + Math.round(giro * dy); const v = dy - Math.round(giro * dx);
      if (Math.abs(u) > l || v > a || v < -a + Math.max(0, Math.abs(u) - l + 6) ** 2 * 0.14) return false;
      if (quebra !== null && Math.abs(v - quebra - Math.round(Math.sin(u * 0.55) * 1.6 + u * 0.25)) < 1) return false;
      return u * canto - v < l + a - lasca + Math.round(Math.sin(u * 0.9)) && v < a - enterro + Math.round(Math.sin(u * 0.24 + enterro) * enterro * 0.2);
    };
    const [ax, ay] = deitada ? [1, 0] : [0, -1]; const [ex, ey] = deitada ? [0, -1] : [-1, 0]; // para onde ficam o alto e a esquerda da tela
    for (let y = -a - 1; y <= a + 1; y++) for (let x = -l - 1; x <= l + 1; x++) {
      const [px, py] = em(x, y);
      if (!pedra(x, y)) { if (pedra(x - 1, y) || pedra(x + 1, y) || pedra(x, y - 1) || pedra(x, y + 1)) p(px, py, 0); continue; }
      const claro = !pedra(x + ax, y + ay) || !pedra(x + ex, y + ey); const escuro = !pedra(x - ax, y - ay) || !pedra(x - ex, y - ey);
      p(px, py, claro ? (r() < 0.7 ? 6 : 5) : escuro ? 3 : r() < 0.035 ? 3 : r() < 0.02 ? 6 : tom);
    }
    const sulco = (u, v, c) => { const x = u - Math.round(giro * v); const y = v + Math.round(giro * u); if (pedra(x, y)) p(...em(x, y), c); };
    for (let k = 0; k < 4; k++) { const v = -a + 9 + k * 4; const c = l - 4 - Math.floor(r() * 3) - (k === 3 ? 3 : 0); for (let u = -c; u <= c; u++) if (r() < 0.74) { sulco(u, v, 1); if (r() < 0.4) sulco(u, v + 1, 1); } } // o que sobrou das letras
    for (let k = 0; k < 3; k++) { // os riscos por cima do nome
      const v = -a + 10 + k * 4 + r() * 3; const sobe = 0.18 + r() * 0.4;
      for (let u = -l + 2 + Math.floor(r() * 4); u < l - 2 - r() * 4; u++) { sulco(u, Math.round(v - u * sobe), 0); sulco(u, Math.round(v - u * sobe) + 1, 6); }
    }
  };
  const jeito = () => ({ giro: (r() - 0.5) * 0.3, tom: r() < 0.5 ? 4 : 5, lasca: r() < 0.35 ? 8 + r() * 8 : 0, canto: r() < 0.5 ? -1 : 1, enterro: r() < 0.4 ? 4 + r() * 8 : 0, quebra: r() < 0.25 ? Math.floor(r() * 14) : null });
  for (let fila = 0; fila < 4; fila++) for (let col = 0; col < 4; col++) { // quatro arranjos por quadra de 64
    const x = 32 + col * 64 + Math.floor(r() * 9) - 4; const y = 32 + fila * 64 + (col % 2) * 24 + Math.floor(r() * 9) - 4; const sorte = (col * 3 + fila * 2 + Math.floor(r() * 2)) % 6;
    if (sorte < 2) { placa(x - 15, y, 12, 21 + Math.floor(r() * 4), { ...jeito(), giro: 0.03 }); placa(x + 14, y + 4, 13, 20 + Math.floor(r() * 5), jeito()); } // par
    else if (sorte === 2) placa(x, y, 14, 25, { ...jeito(), deitada: true });
    else if (sorte === 3) { placa(x, y - 2, 19, 27, { ...jeito(), giro: 0 }); } // uma grande
    else if (sorte === 4) placa(x + 8, y, 12, 22, jeito());
  }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const u = umido(x, y) + fino(x, y) * 0.3; const c = m[y * T + x];
    if (u > 1 + r() * 0.3 - (c === 0 ? 0.5 : c > 3 ? 0 : 0.12)) p(x, y, r() < 0.3 ? 8 : 7);
  }
  return m;
}

/** Piso do salão: losangos de vidro escuro polido, cada um com o seu reflexo, e algumas trincas. 0 junta, 1 a 4 vidro (5 fica de folga), 6 fio de luz, 7 filete de prata, 8 trinca. */
function vidros() {
  const r = semente(12);
  const { m, p } = tela(0);
  const L = 64; // de uma ponta a outra do losango
  const placas = Array.from({ length: 64 }, () => ({ tom: 1 + Math.floor(r() * 3), onde: r() * 44 - 26, faixa: 7 + r() * 13, reflete: r() < 0.68 }));
  const qual = (i, j) => placas[(((i + j) % 8 + 8) % 8) * 8 + (((i - j) % 8 + 8) % 8)];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const a = x + y; const b = x - y + T; const i = Math.floor(a / L); const j = Math.floor(b / L); const da = a % L; const db = b % L;
    const { tom, onde, faixa, reflete } = qual(i, j);
    if (da === 0 || db === 0) { p(x, y, 0); continue; }
    if (da < 3 || db > L - 3) { p(x, y, da === 1 || db === L - 1 ? 7 : tom + 1); continue; } // chanfro: as bordas de cima pegam luz
    if (da > L - 3 || db < 3) { p(x, y, Math.max(1, tom - 1)); continue; }
    const s = (da + db) / 2 - L / 2 + (da - db) / 4 - onde; // o reflexo corre em diagonal, sempre para o mesmo lado
    p(x, y, reflete && (s > 0 && s < faixa || s > faixa + 3 && s < faixa + 6) ? tom + 1 : tom);
  }
  for (const [cx, cy] of [[64, 32], [160, 128], [0, 224]]) { // trincas: o vidro parte de uma batida, e cada pedaço fica um pouco torto
    const x0 = cx + Math.floor(r() * 17) - 8; const y0 = cy + Math.floor(r() * 17) - 8; const n = 5 + Math.floor(r() * 2); const giro = r() * 6.283;
    const angulos = Array.from({ length: n }, (_, g) => (g / n) * 6.283 + r() * 0.8);
    const dentro = (x, y) => Math.abs(x - cx) + Math.abs(y - cy) < 30;
    for (let y = cy - 30; y < cy + 30; y++) for (let x = cx - 30; x < cx + 30; x++) {
      if (!dentro(x, y)) continue;
      const ang = ((Math.atan2(y - y0, x - x0) - giro) % 6.283 + 6.283) % 6.283; const c = m[mod(y) * T + mod(x)];
      if (angulos.filter((g) => g < ang).length % 2) p(x, y, c < 4 ? c + 1 : c);
    }
    for (const desce of [1, 0]) for (const g of angulos) for (let q = 0, x = x0, y = y0, a = g + giro; q < 60 && dentro(x, y); q++) { p(x, y + desce, desce ? 0 : q < 3 ? 6 : 8); if (q % 9 === 8) a = g + giro + Math.sin(g * 7 + q) * 0.25; x += Math.cos(a); y += Math.sin(a); }
  }
  return m;
}

/** Neve funda da Gruta: dunas baixas penteadas pelo vento, com luz de um lado só, pedras quase cobertas e pegadas que só sobem. 0 fundo da pegada, 1 a 5 neve, 6 brilho, 7 e 8 pedra. */
function neve() {
  const r = semente(83);
  const { m, p } = tela(3);
  const duna = manchas(r, [3, 6]); const torce = manchas(r, [2, 5]); const fino = manchas(r, [32, 64]);
  const volta = (2 * Math.PI) / T;
  // Altura da neve: as ondas do vento entortam junto com as dunas, e fecham a cada 256 px
  const altura = Float32Array.from({ length: T * T }, (_, i) => {
    const x = i % T; const y = Math.floor(i / T); const d = duna(x, y);
    return d * 9 + Math.sin((2 * x + 9 * y) * volta + torce(x, y) * 4.2) * (0.75 + d * 0.5) + fino(x, y) * 0.28;
  });
  const h = (x, y) => altura[mod(y) * T + mod(x)];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const luz = (h(x + 2, y + 2) - h(x - 2, y - 2)) * -0.55 + h(x, y) * 0.045 + (r() - 0.5) * 0.12; // a encosta virada para o alto, à esquerda, clareia
    p(x, y, luz > 0.62 ? 5 : luz > 0.2 ? 4 : luz > -0.22 ? 3 : luz > -0.62 ? 2 : 1);
  }
  for (const [cx, cy, l] of [[38, 60, 5], [120, 204, 7], [131, 209, 3], [226, 150, 3]]) { // pedras com um gorro de neve
    for (let y = -l; y <= l; y++) for (let x = -l - 2; x <= l + 2; x++) {
      const d = Math.hypot(x / (l + 1.6), y / (l * 0.72)) + Math.sin(x * 1.1 + l) * 0.07;
      if (d < 1) p(cx + x, cy + y, y < -l * 0.12 + Math.sin(x * 0.8) ? (d > 0.8 ? 5 : 4) : y > l * 0.36 ? 7 : 8);
      else if (d < 1.28 && y > 0) p(cx + x, cy + y, 1);
    }
  }
  for (const [x0, vai, fase] of [[70, 1, 0], [204, -1, 2]]) for (let k = 0; k < 16; k++) { // cada trilha fecha nela mesma e segue para cima
    const y = T - k * 16; const x = x0 + Math.sin(y * volta + fase) * 22 * vai + (k % 2 ? 4 : -4);
    if ((k * 7 + x0) % 5 === 0) continue; // o vento já apagou esta
    for (const [i, j, c] of [[0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [0, 2, 0], [1, 2, 0], [0, 3, 1], [1, 3, 1], [0, 4, 2], [1, 4, 5], [2, 1, 5], [2, 2, 5], [2, 3, 4]]) p(x + i, y + j, c);
  }
  for (let i = 0; i < 70; i++) { const x = Math.floor(r() * T); const y = Math.floor(r() * T); if (m[y * T + x] > 2 && m[y * T + x] < 6) p(x, y, 6); }
  return m;
}

/** Gelo do Lago: fundo escuro, riscos de luz sempre na mesma diagonal, trincas compridas e bolhas presas. 0 fundo, 1 a 3 gelo, 4 e 5 reflexo, 6 trinca, 7 bolha, 8 fio de luz. */
function gelo() {
  const r = semente(29);
  const { m, p } = tela(1);
  const fundo = manchas(r, [3, 7, 15]);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const h = fundo(x, y) + (r() - 0.5) * 0.05; p(x, y, h > 0.5 ? 3 : h > 0 ? 2 : h > -0.55 ? 1 : 0); }
  // Reflexos: faixas na diagonal que afinam nas pontas. Cada tom sobe um degrau, para o fundo continuar aparecendo.
  for (let i = 0; i < 9; i++) {
    const x0 = r() * T; const y0 = r() * T; const l = 14 + r() * 38; const g = 2 + r() * 6;
    for (const [de, larga] of [[0, g], [g + 3, 1.5]]) for (let q = -l; q < l; q++) {
      const meia = larga * Math.min(1, (1 - Math.abs(q) / l) * 2);
      for (let k = 0; k < meia; k++) { const x = x0 + q + de + k; const y = y0 - q; const o = mod(Math.floor(y)) * T + mod(Math.floor(x)); m[o] = Math.max(m[o], Math.min(5, 3 + (k < 1 && larga > 4 ? 2 : m[o] > 1 ? 1 : 0))); }
    }
  }
  for (const [x0, y0, a0, n] of [[20, 90, 0.3, 120], [150, 40, 2.2, 90], [210, 190, 3.9, 110], [90, 230, 5.3, 70]]) { // trincas: uma linha clara com o fundo escuro ao lado, que se abre em galhos
    const risca = (x, y, a, passos, galho) => {
      for (let k = 0; k < passos; k++) {
        p(x, y + 1, 0); p(x, y, k % 11 === 5 ? 8 : 6);
        if (k % 13 === 12) a += (r() - 0.5) * 1.1;
        if (galho && k % 26 === 20) risca(x, y, a + (r() < 0.5 ? 0.9 : -0.9), 12 + r() * 22, false);
        x += Math.cos(a); y += Math.sin(a);
      }
    };
    risca(x0, y0, a0, n, true);
  }
  for (let i = 0; i < 26; i++) { const x = r() * T; const y = r() * T; const g = r() < 0.35; p(x, y, 7); if (g) { p(x + 1, y, 5); p(x, y + 1, 5); p(x + 1, y + 1, 4); p(x + 4, y - 2, 7); } } // bolhas
  return m;
}

/** Forte dos Gigantes: cada laje é maior que a tela de um degrau comum. Neve velha nas juntas e marcas de botas do tamanho de uma pessoa. 0 sulco, 1 a 4 pedra, 5 luz, 6 a 8 neve suja. */
function lajesDeGigante() {
  const r = semente(57);
  const { m, p } = tela(2);
  const gasto = manchas(r, [4, 9, 20]); const fino = manchas(r, [32, 64]); const deriva = manchas(r, [3, 8, 24]);
  const LAJES = [[0, 0, 150, 92], [150, 0, 106, 92], [0, 92, 84, 80], [84, 92, 172, 80], [0, 172, 128, 84], [128, 172, 128, 84]]; // canto e tamanho: fecham em 256
  const deslize = [0, 38, 96]; // cada fila começa num lugar, para as juntas não se alinharem
  for (const [x0, y0, l, a] of LAJES) {
    const fila = y0 === 0 ? 0 : y0 === 92 ? 1 : 2; const tom = (Math.floor(r() * 3) - 1) * 0.34; const dx = deslize[fila];
    for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) {
      const x = x0 + u + dx; const y = y0 + v; const [lx, ly] = [l - 1 - u, a - 1 - v];
      const [ex, ey] = [Math.min(u, lx), Math.min(v, ly)]; const beira = Math.min(ex, ey, ex < 9 && ey < 9 ? 9 - Math.hypot(9 - ex, 9 - ey) : 99) + fino(x, y) * 0.9; // cantos gastos
      const neve = deriva(x, y) * 3.4 + 2.2 + fino(x, y) * 1.4;
      if (beira < 1.6) { p(x, y, neve > 1.4 ? (neve > 3.6 ? 7 : 6) : 0); continue; }
      if (beira < neve - 0.6) { p(x, y, beira < neve - 3 ? 8 : beira < neve - 1.7 ? 7 : 6); continue; } // a neve sai da junta e sobe na laje
      if (beira < 4 && (u < 4 || v < 4)) { p(x, y, 5); continue; } // quina que pega luz
      if (beira < 4) { p(x, y, 1); continue; }
      const h = gasto(x, y) + fino(x, y) * 0.35 + tom + (r() - 0.5) * 0.12; p(x, y, h > 0.62 ? 4 : h > 0.05 ? 3 : h > -0.55 ? 2 : 1);
    }
  }
  for (const [x0, y0, a0, n] of [[70, 30, 1.9, 58], [214, 128, 2.7, 74], [150, 214, 0.4, 66], [30, 206, 4.9, 40]]) { // rachaduras: sulco com um fio de luz do lado
    let [x, y, a] = [x0, y0, a0];
    for (let k = 0; k < n; k++) { p(x, y, 0); if (k % 3) p(x + 1, y + 1, 5); if (k % 8 === 7) a += (r() - 0.5) * 1.3; x += Math.cos(a); y += Math.sin(a); }
  }
  // Pegadas: a sola inteira de uma bota de gigante, com o salto separado, cheia de neve
  for (const [cx, cy, g] of [[96, 216, 0.3], [196, 132, 0.3]]) for (let j = -25; j <= 25; j++) for (let i = -13; i <= 13; i++) {
    const u = i * Math.cos(g) + j * Math.sin(g); const v = j * Math.cos(g) - i * Math.sin(g); const sola = Math.hypot(u / 9.4, (v + 7) / 14.6); const salto = Math.hypot(u / 7.4, (v - 16) / 6);
    const d = Math.min(sola, salto) + fino(cx + i, cy + j) * 0.05; if (d > 1.12) continue;
    p(cx + i, cy + j, d > 1 ? (i + j > 0 ? 5 : 1) : d > 0.86 && i + j < 0 ? 1 : Math.floor(v) % 6 === 0 && Math.abs(u) < 6 ? 3 : 6); // só a beira de cima faz sombra
  }
  return m;
}

/** Ninho do Dragão: neve cinza com galhos trançados em arcos largos, palha solta e cascas. 0 sombra, 1 a 4 neve, 5 brilho, 6 e 7 galho, 8 casca. */
function palha() {
  const r = semente(91);
  const { m, p } = tela(3);
  const duna = manchas(r, [3, 7]); const fino = manchas(r, [32, 64]); const volta = (2 * Math.PI) / T;
  const altura = Float32Array.from({ length: T * T }, (_, i) => { const x = i % T; const y = Math.floor(i / T); return duna(x, y) * 6 + Math.sin((3 * x + 5 * y) * volta + duna(y, x) * 2.4) * 0.8 + fino(x, y) * 0.3; });
  const h = (x, y) => altura[mod(y) * T + mod(x)];
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const luz = (h(x + 2, y + 2) - h(x - 2, y - 2)) * -0.6 + h(x, y) * 0.05 + (r() - 0.5) * 0.14; p(x, y, luz > 0.5 ? 4 : luz > -0.05 ? 3 : luz > -0.55 ? 2 : 1); }
  // Galhos: meias-luas de gravetos trançados, restos de ninhos mais antigos que este
  const galho = (x, y, a, n, grosso) => {
    for (let k = 0; k < n; k++) {
      for (let j = 0; j < grosso; j++) p(x, y + j, j ? 6 : k % 7 === 3 ? 6 : 7);
      p(x, y + grosso, 0); if (k === Math.floor(n * 0.6)) { p(x + 1, y - 1, 7); p(x + 2, y - 2, 7); p(x + 3, y - 2, 6); }
      if (k % 6 === 5) a += (r() - 0.5) * 0.3;
      x += Math.cos(a); y += Math.sin(a) * 0.8;
    }
  };
  for (const [cx, cy, raio, de, ate] of [[70, 84, 46, 2.6, 5.4], [196, 40, 38, 5.6, 8.6], [168, 176, 54, 0.3, 2.9], [40, 214, 34, 3.6, 6.8]]) for (let i = 0; i < 30; i++) {
    const a = de + (i / 29) * (ate - de) + (r() - 0.5) * 0.2; const some = Math.sin(((a - de) / (ate - de)) * Math.PI); const q = raio + (r() - 0.5) * 13 * (0.4 + some); const g = a + Math.PI / 2 + (r() - 0.5) * 0.8; const n = 9 + r() * 15;
    galho(cx + Math.cos(a) * q - Math.cos(g) * n * 0.5, cy + (Math.sin(a) * q - Math.sin(g) * n * 0.5) * 0.8, g, n, r() < 0.4 ? 2 : 1);
  }
  for (let i = 0; i < 80; i++) { const x = r() * T; const y = r() * T; const a = r() * 3.1; for (let k = 0; k < 5 + r() * 5; k++) p(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.7, 7); } // palha solta
  for (let i = 0; i < 26; i++) { const x = r() * T; const y = r() * T; p(x, y, 8); p(x + 1, y, 8); p(x + 1, y + 1, 5); p(x, y + 1, 0); if (r() < 0.5) p(x + 2, y, 8); } // cascas miúdas
  for (let i = 0; i < 60; i++) { const x = Math.floor(r() * T); const y = Math.floor(r() * T); if (m[y * T + x] > 2 && m[y * T + x] < 5) p(x, y, 5); }
  return m;
}

/** Um número fixo de 0 a 1 para cada casa de uma grade. */
export const acaso = (i, j, s = 0) => { let n = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s, 2246822519); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/**
 * Placas irregulares, uma por casa de "t" px, que fecham a cada "n" casas. Devolve sempre o mesmo objeto:
 * beira (px até a placa vizinha), q (a sorte da placa), cx e cy (de que lado do meio dela está o ponto).
 */
export function placas(t, n, s) {
  const mx = new Float64Array(n * n); const my = new Float64Array(n * n); const sorte = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * n + i; mx[o] = (0.15 + acaso(i, j, s) * 0.7) * t; my[o] = (0.15 + acaso(i, j, s + 1) * 0.7) * t; sorte[o] = acaso(i, j, s + 2); }
  const r = { beira: 0, q: 0, cx: 0, cy: 0 };
  return (x, y) => {
    const i = Math.floor(x / t); const j = Math.floor(y / t); let a = 1e9; let b = 1e9;
    for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) {
      const o = ((((j + v) % n) + n) % n) * n + ((((i + u) % n) + n) % n); const dx = (i + u) * t + mx[o] - x; const dy = (j + v) * t + my[o] - y; const d = dx * dx + dy * dy * 1.5625;
      if (d < a) { b = a; a = d; r.q = sorte[o]; r.cx = -dx; r.cy = -dy; } else if (d < b) b = d;
    }
    r.beira = Math.sqrt(b) - Math.sqrt(a);
    return r;
  };
}

/** Minas: terra batida com seixos e lascas de minério apagado. As manchas largas vêm por cima, em arte/lava.js. 0 sombra, 1 e 2 terra, 3 e 4 seixo, 5 fundo, 6 e 7 grão, 8 lasca. */
function terra() {
  const { m, p } = tela(1); const seixo = placas(32, 8, 3);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const { q, cx, cy } = seixo(x, y); const lado = cx * cx + (cy * 1.3) ** 2;
    if (q < 0.2 && lado < 14 + q * 90) { p(x, y, cx + cy < -1 ? 4 : cy > 1.4 ? 0 : 3); continue; }
    if (q < 0.2 && cy > 0 && cx * cx + ((cy - 1.4) * 1.3) ** 2 < 15 + q * 90) { p(x, y, 5); continue; } // a sombra do seixo
    const k = acaso(x >> 1, y >> 1, 8); p(x, y, k < 0.012 ? 7 : k < 0.022 ? 6 : 1);
  }
  const r = semente(43);
  for (let i = 0; i < 9; i++) { const x = r() * T; const y = r() * T; p(x, y, 8); p(x + 1, y, 4); p(x, y + 1, 5); p(x + 1, y + 1, 5); }
  return m;
}

/** Rio de Lava: topos de colunas de basalto, encaixados. 0 a 2 pedra, 3 e 4 quina que pega luz, 5 junta, 6 e 7 gasto, 8 lasca. */
function basalto() {
  const { m, p } = tela(1); const coluna = placas(32, 8, 21); const r = semente(47);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const { beira, q, cy } = coluna(x, y); const claro = q > 0.7 ? 2 : q > 0.3 ? 1 : 0;
    p(x, y, beira < 1.6 ? 5 : beira < 3.2 && cy < 0 ? (q > 0.5 ? 4 : 3) : claro);
  }
  for (let i = 0; i < 34; i++) { // riscos curtos e lascas no meio das colunas
    const x = Math.floor(r() * T); const y = Math.floor(r() * T); const l = 2 + r() * 4;
    for (let k = 0; k < l; k++) { const o = mod(y + (k >> 1)) * T + mod(x + k); if (m[o] < 3) m[o] = m[o] === 2 ? 7 : 6; }
  }
  for (let i = 0; i < 14; i++) { const o = Math.floor(r() * T * T); if (m[o] < 3) m[o] = 8; }
  return m;
}

/** Vulcão: obsidiana em placas largas, com cinza pousada. 0 a 2 pedra, 3 cinza, 4 quina que pega luz, 5 junta, 6 e 7 reflexo do vidro, 8 lasca. */
function obsidiana() {
  const { m, p } = tela(1); const placa = placas(64, 4, 40); const grao = placas(16, 16, 44); const r = semente(53);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const { beira, q, cx, cy } = placa(x, y);
    if (beira < 1.3) { p(x, y, 5); continue; }
    if (beira < 2.8 && cx + cy < 0) { p(x, y, 4); continue; }
    const f = grao(x + 9, y); const brilho = Math.abs(cx * 0.8 + cy - (q - 0.5) * 30); // um risco de luz atravessa a placa, como em vidro
    p(x, y, f.q > 0.93 && f.beira > 5 ? 3 : beira > 9 && q > 0.35 && brilho < 1.2 ? 7 : beira > 7 && q > 0.35 && brilho < 4 ? 6 : q > 0.7 ? 2 : q > 0.25 ? 1 : 0);
  }
  for (let i = 0; i < 18; i++) { const o = Math.floor(r() * T * T); if (m[o] < 3) m[o] = 8; }
  return m;
}

/** Oficina: chapas de ferro de 64 px com rebites, algumas com antiderrapante, grelha ou emenda. 0 a 2 chapa, 3 e 4 quina que pega luz, 5 junta, 6 risco, 7 rebite, 8 brilho. */
function chapas() {
  const { m, p, r: ret } = tela(1); const r = semente(61);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const [x, y, q] = [i * 64, j * 64, acaso(i, j, 90)]; const fundo = q > 0.62 ? 2 : q > 0.3 ? 1 : 0;
    ret(x, y, 64, 64, fundo); ret(x, y, 64, 1, 5); ret(x, y, 1, 64, 5); ret(x + 1, y + 1, 63, 1, 4); ret(x + 1, y + 1, 1, 63, 3); ret(x + 1, y + 63, 63, 1, 0); ret(x + 63, y + 1, 1, 63, 0);
    for (const [a, b] of [[6, 6], [57, 6], [6, 57], [57, 57]]) { ret(x + a, y + b, 2, 2, 7); p(x + a, y + b, 8); p(x + a + 2, y + b + 2, 5); p(x + a + 1, y + b + 2, 5); }
    const tipo = (i * 5 + j * 7 + ((i * j) & 3)) % 8;
    if (tipo === 1 || tipo === 6) for (let v = 14; v < 50; v++) for (let u = 14; u < 50; u++) { const k = (u + v) & 7; if (k < 2) p(x + u, y + v, k ? 5 : 3); } // antiderrapante
    else if (tipo === 3) for (let k = 0; k < 6; k++) { ret(x + 16, y + 17 + k * 5, 32, 2, 5); ret(x + 16, y + 19 + k * 5, 32, 1, 3); } // grelha de respiro
    else if (tipo === 5) { ret(x + 20, y + 12, 24, 40, 0); ret(x + 20, y + 12, 24, 1, 5); ret(x + 20, y + 12, 1, 40, 5); ret(x + 20, y + 52, 24, 1, 3); ret(x + 44, y + 12, 1, 41, 3); for (const [a, b] of [[23, 15], [40, 15], [23, 48], [40, 48]]) p(x + a, y + b, 8); } // remendo
  }
  for (let i = 0; i < 26; i++) { const x = Math.floor(r() * T); const y = Math.floor(r() * T); const l = 3 + r() * 9; for (let k = 0; k < l; k++) { const o = mod(y + (k >> 1)) * T + mod(x + k); if (m[o] < 3) m[o] = 6; } } // arranhões
  return m;
}

const cores = (t) => t.split(' ').map((c) => parseInt(c, 16));
/** Cores em ordem: 0 a 8, como cada desenho explica. */
export const PISOS = {
  masmorra: { desenho: lajes, cores: cores('232642 2c3053 30355a 292d4c 2e325a 383e66 2c4448 33504a 3f5f50') },
  floresta: { desenho: relva, cores: cores('14221f 1f3833 1b312e 182b2a 24423a 325a48 2c2a2b 38322f 4c4034') },
  cripta: { desenho: tumulos, cores: cores('1a1c23 262930 2c3036 32363c 373c45 3c424b 4a515b 2f3f3a 3c4d45') },
  espelhos: { desenho: vidros, cores: cores('101e2a 182b39 1c3341 213b4a 274556 2b4c5d 3f6373 2a4555 365666') },
  gruta: { desenho: neve, cores: cores('3c4660 465170 505c7c 596687 647194 707d9f 7886a8 434c62 535d76') },
  lago: { desenho: gelo, cores: cores('16304c 193550 1d3b57 214260 264a6a 2a5274 2c587c 2b5679 2c587c') },
  forte: { desenho: lajesDeGigante, cores: cores('2c3242 3e4557 464e62 4e576d 576178 657089 626e88 6f7c98 7e8ba8') },
  ninho: { desenho: palha, cores: cores('3e4558 4d576c 5a667e 66728b 727f99 8592ab 4a4550 6a626a 98a6b8') },
  minas: { desenho: terra, cores: cores('3a3140 443a49 4a4050 5b4e5e 6a5b6a 2c2533 3a3140 574a5a 7d6f80') },
  rio: { desenho: basalto, cores: cores('332e44 3c3650 463f5c 524a69 635a7b 262235 2f2a40 4c4564 635a7b') },
  oficina: { desenho: chapas, cores: cores('343a4c 3d4457 444c60 4c556a 586279 262a3a 485066 535c72 68728a') },
  vulcao: { desenho: obsidiana, cores: cores('2a2433 332c3e 3a3247 4a4158 5e536d 1d1926 393147 463d57 6a5f7c') },
};

/** Clima do evento: do escuro ao claro. Vale para qualquer andar. */
const CLIMAS = {
  lua: [0x2c1626, 0x6e3c48], nevasca: [0x5a6a98, 0xbccdea], tempestade: [0x16203c, 0x3c5076], fendas: [0x1f1638, 0x584084], degelo: [0x24405a, 0x8fc4d4],
  erupcao: [0x2c1a24, 0x7a5a54],
};

const luz = (c) => ((c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11);

function coresDoClima(base, [escuro, claro]) {
  const l = base.map(luz); const min = Math.min(...l); const max = Math.max(...l);
  return base.map((c, i) => misturarCor(c, misturarCor(escuro, claro, (l[i] - min) / (max - min)), 0.85));
}

export const chaveDoPiso = (andar, evento) => (evento ? `piso_${andar}_${evento}` : `piso_${andar}`);

const adiantados = new Map(); // andar → desenho que o operário já entregou
export const receberPiso = (andar, m) => { adiantados.set(andar, m); };

/** Cria as texturas do andar, com as versões dos eventos. Só o andar em que se pisa é pintado. */
export function prepararPisos(cena, andar) {
  if (cena.textures.exists(chaveDoPiso(andar))) return;
  const { desenho, cores: base } = PISOS[andar];
  const m = adiantados.get(andar) ?? desenho();
  adiantados.delete(andar);
  for (const evento of [null, ...Object.keys(CLIMAS)]) {
    const paleta = evento ? coresDoClima(base, CLIMAS[evento]) : base;
    const tex = cena.textures.createCanvas(chaveDoPiso(andar, evento), T, T);
    const ctx = tex.getContext();
    const imagem = ctx.createImageData(T, T);
    const pontos = new Uint32Array(imagem.data.buffer); // uma cor inteira por vez: o andar novo abre sem engasgar
    const prontas = paleta.map((c) => ((255 << 24) | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0);
    for (let i = 0; i < m.length; i++) pontos[i] = prontas[m[i]];
    ctx.putImageData(imagem, 0, 0);
    tex.refresh();
  }
}
