// Pinta um pedaço de cada andar da Forja, com a lava no nível pedido. fase: 'baixa', 'aviso' ou 'cheia'
import { MAPAS } from './mare.mjs';
const T = 1024; const TAU = Math.PI * 2; const m = (a, b) => ((a % b) + b) % b; const rgb = (t) => t.split(' ').map((c) => [0, 2, 4].map((k) => parseInt(c.slice(k, k + 2), 16)));
const acaso = (i, j, s = 0) => { let n = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s, 2246822519); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Placas irregulares: devolve qual é a mais perto e o quanto falta para a beira */
function placa(x, y, t, s, per = Math.round(T / t)) { const i = Math.floor(x / t); const j = Math.floor(y / t); let a = 1e9; let b = 1e9; let q = 0; let cx = 0; let cy = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const p = m(i + u, per); const o = m(j + v, per); const dx = (i + u + 0.15 + acaso(p, o, s) * 0.7) * t - x; const dy = (j + v + 0.15 + acaso(p, o, s + 1) * 0.7) * t - y; const d = Math.hypot(dx, dy * 1.25); if (d < a) { b = a; a = d; q = acaso(p, o, s + 2); cx = -dx; cy = -dy; } else if (d < b) b = d; } return { beira: b - a, q, cx, cy }; }
const onda = (x, y) => { const k = TAU / T; return Math.sin((3 * x + 5 * y) * k) + Math.sin((7 * x - 4 * y) * k + 1.7) + Math.sin((2 * x + 11 * y) * k + 4); };
const LAVA = rgb('fff0a0 ffb02e f0601c c8431a a8321a 7c2620 5a1c22'); const FUNDO = rgb('541c26 661f24'); const ROSA = rgb('ff4f9a')[0];
const PEDRA = { minas: rgb('3a3140 443a49 4e4353 5b4e5e 6a5b6a 2c2533'), rio: rgb('332e44 3c3650 463f5c 524a69 635a7b 262235'), oficina: rgb('343a4c 3d4457 464e63 535c72 68728a 232736'), vulcao: rgb('2a2433 332c3e 3d354a 4a4158 5e536d 1d1926') };

/** Trilho deitado em y = 192 do mapa: dormentes de madeira e duas barras de ferro */
function trilho(x, y) {
  const d = m(y, 512) - 192; if (Math.abs(d) > 15) return null; const u = m(x, 16);
  if (d === -8 || d === 8) return [0xb4, 0xba, 0xcb]; if (d === -7 || d === 9) return [0x7c, 0x83, 0x9b]; if (d === -6 || d === 10) return PEDRA.minas[5];
  if (u < 7 && Math.abs(d) < 13) return u === 6 || d === 12 ? [0x35, 0x24, 0x2c] : d === -12 ? [0x8a, 0x5c, 0x46] : [0x6a, 0x46, 0x3a]; return null;
}
/** Rocha seca do andar */
function rocha(id, x, y) {
  const c = PEDRA[id]; const o = onda(x, y);
  if (id === 'minas') { // terra batida com seixos, e o trilho do vagonete
    const v = trilho(x, y); if (v) return v;
    const p = placa(x, y, 32, 3); const k = acaso(x >> 1, y >> 1, 8); if (p.q < 0.2 && p.cx ** 2 + (p.cy * 1.3) ** 2 < 14 + p.q * 90) return p.cx + p.cy < -1 ? c[4] : p.cy > 1.4 ? c[0] : c[3];
    return k < 0.012 ? c[3] : k < 0.022 ? c[0] : c[o > 0.9 ? 2 : o > -0.9 ? 1 : 0];
  }
  if (id === 'rio') { const p = placa(x, y, 32, 21); return p.beira < 1.6 ? c[5] : p.beira < 3.2 && p.cy < 0 ? c[p.q > 0.5 ? 4 : 3] : c[(p.q > 0.7 ? 2 : p.q > 0.3 ? 1 : 0)]; } // topo de colunas de basalto
  const p = placa(x, y, 64, 40); const f = placa(x + 9, y, 16, 44); // obsidiana e cinza
  return p.beira < 1.3 ? c[5] : p.beira < 2.8 && p.cx + p.cy < 0 ? c[4] : f.q > 0.93 && f.beira > 5 ? c[3] : c[o + p.q > 1.3 ? 2 : o + p.q > -0.6 ? 1 : 0];
}
/** Lava: beira clara, crosta que boia no fundo. d: quantos px até a beira (aproximado) */
function lava(x, y, d, t = 0) {
  if (d < 1.4) return LAVA[0]; if (d < 3) return LAVA[1]; if (d < 5.5) return LAVA[2];
  const p = placa(x + t, y + t * 0.5 + Math.sin(x * TAU / 128) * 3, 32, 60); const e = Math.min(1, (d - 5) / 16);
  const perto = 1 - e; const viva = p.q > 0.8 && e < 1;
  if (p.beira < 1.5 + perto * 5) return perto > 0.45 || viva ? LAVA[2] : LAVA[4];
  if (p.beira < 2.8 + perto * 5) return perto > 0.45 ? LAVA[3] : LAVA[5]; return p.cy < -4 && p.beira > 7 ? FUNDO[1] : p.q > 0.55 ? FUNDO[0] : FUNDO[1];
}
const quase = (v) => Math.max(0.0008, v);
/** Oficina: canais retos em dois jogos (A e B), que se revezam, e esteiras */
const CANAIS = [[64, 'x', 0], [320, 'y', 0], [320, 'x', 1], [64, 'y', 1]]; const ESTEIRAS = [[192, 'x', 1], [192, 'y', 1], [448, 'x', -1], [448, 'y', -1]];
function oficina(x, y, fase) {
  const c = PEDRA.oficina; let melhor = null;
  for (const [em, eixo, jogo] of CANAIS) { const d = Math.abs(m((eixo === 'x' ? x : y) - em + 256, 512) - 256); if (d < 26) { const acesa = fase === 'cheia' ? jogo === 1 : jogo === 0; const avisa = fase === 'aviso' && jogo === 1; if (!melhor || acesa || (avisa && !melhor.acesa)) melhor = { d, acesa, avisa, u: eixo === 'x' ? y : x }; } }
  if (melhor) { const { d, acesa, avisa, u } = melhor; if (d >= 22) return avisa && d < 24 ? ROSA : d >= 24.6 ? c[5] : c[4]; if (acesa) return lava(x, y, 22 - d); const g = m(u, 8) < 2 || Math.abs(d - 11) < 1; return g ? c[avisa ? 4 : 3] : avisa ? LAVA[m(u, 8) < 4 ? 4 : 6] : c[5]; }
  for (const [em, eixo, s] of ESTEIRAS) { const d = m((eixo === 'x' ? x : y) - em + 256, 512) - 256; const a = Math.abs(d); if (a < 24) { if (a > 21) return a > 22.6 ? c[5] : m(eixo === 'x' ? y : x, 12) < 2 ? c[5] : rgb('b87a4a')[0]; const u = (eixo === 'x' ? y : x) * s - Math.abs(d) * 0.9; const k = m(u, 32); return m((eixo === 'x' ? y : x), 8) < 1 ? c[5] : k < 5 && a < 15 ? rgb('8a7440')[0] : rgb('2a2d3c')[0]; } }
  const i = Math.floor(x / 64); const j = Math.floor(y / 64); const u = m(x, 64); const v = m(y, 64); if (u < 1 || v < 1) return c[5]; if (u < 2 || v < 2) return c[4];
  const rx = Math.min(u, 64 - u); const ry = Math.min(v, 64 - v); if (Math.abs(rx - 6) < 1.5 && Math.abs(ry - 6) < 1.5) return rx < 6 ? c[4] : c[5]; const r = acaso(m(i, 16), m(j, 16), 90); if (r < 0.16 && u > 10 && v > 10 && u < 54 && v < 54) return m(u + v, 8) < 2 ? c[4] : c[0]; return c[r > 0.6 ? 2 : 1];
}
/** RGB de um retângulo do andar */
export function pintar(id, fase, ox, oy, w, h) {
  const px = Buffer.alloc(w * h * 3); const f = MAPAS[id];
  const a = f && ((x, y) => f.h(m(x, T), m(y, T)));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = ox + x; const Y = oy + y; let c;
    if (!f) c = oficina(m(X, T), m(Y, T), fase);
    else {
      const v = a(X, Y); const nivel = fase === 'cheia' ? f.alta : f.baixa; const g = quase(Math.hypot(a(X + 2, Y) - a(X - 2, Y), a(X, Y + 2) - a(X, Y - 2)) / 4); const d = (nivel - v) / g;
      if (d > 0) c = lava(X, Y, Math.min(d, 40));
      else if (d > -2.2) c = PEDRA[id][5]; else {
        c = rocha(id, m(X, T), m(Y, T)); const e = (f.alta - v) / g; // quanto falta para a marca da cheia
        if (v < f.alta) { // o chão que alaga é mais baixo, escuro e rachado
          c = c.map((n, i) => n * (0.8 - i * 0.02)); const p = placa(X, Y, 32, 77);
          if (p.beira < (fase === 'aviso' ? 1.7 : 0.8)) c = fase === 'aviso' ? LAVA[p.beira < 0.7 ? 1 : 2] : LAVA[6].map((n, i) => (n + c[i]) / 2); else if (fase === 'aviso' && p.beira < 4) c = c.map((n, i) => n * 0.6 + LAVA[4][i] * 0.4);
          if (fase === 'aviso' && e < 2.2) c = ROSA; else if (e < 5) c = c.map((n) => n * 0.72);
        } else if (-e < 1.8) c = PEDRA[id][4]; else if (d > -9) c = c.map((n, i) => Math.min(255, n * 0.85 + LAVA[3][i] * 0.22));
      }
    }
    const o = (y * w + x) * 3; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
  }
  return px;
}
