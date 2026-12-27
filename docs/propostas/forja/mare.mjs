// Mapa de alturas de cada andar (1024 px que se repetem, 1 altura por célula de 4 px) e o que a maré faz com ele.
import { writeFileSync } from 'node:fs';
const N = 256; const CEL = 4; const T = 1024; const TAU = Math.PI * 2;
const m = (a, b) => ((a % b) + b) % b; const volta = (d) => m(d + T / 2, T) - T / 2;
const semente = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
/** Ruído suave que se repete */
function ruido(seed, passo) {
  const r = semente(seed); const n = T / passo; const g = Array.from({ length: n * n }, () => r()); const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => { const u = m(x, T) / passo; const v = m(y, T) / passo; const [i, j] = [Math.floor(u), Math.floor(v)]; const [a, b] = [s(u - i), s(v - j)]; const at = (p, q) => g[m(q, n) * n + m(p, n)];
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
}
/** Poços redondos: 0 no fundo, sobe com a distância */
const pocos = (seed, quantos, raio) => { const r = semente(seed); const l = []; let tenta = 0; while (l.length < quantos && tenta++ < 9000) { const p = [r() * T, r() * T, raio * (0.8 + r() * 0.5)]; if (Math.abs(m(p[1], 512) - 192) > 110 && l.every((q) => Math.hypot(volta(p[0] - q[0]), volta(p[1] - q[1])) > 205)) l.push(p); }
  return (x, y) => Math.min(...l.map(([a, b, c]) => Math.hypot(volta(x - a), volta(y - b) * 1.2) / c)); };
const n1 = ruido(5, 64); const n2 = ruido(9, 32); const n3 = ruido(23, 128);
export const MAPAS = {
  minas: { baixa: 0.4, alta: 0.9, h: (() => { const p = pocos(31, 12, 82); return (x, y) => p(x, y) + (n2(x, y) - 0.5) * 0.4; })() },
  // Dois rios na diagonal, com voltas; as margens sobem em degraus
  rio: { baixa: 0.36, alta: 0.92, h: (x, y) => { const v = m(y + x * 0.5 + 34 * Math.sin((x * TAU) / 512) + (n1(x, y) - 0.5) * 60, 512); return Math.abs(v - 256) / 92 - (n2(x, y) - 0.5) * 0.35 + (n3(x, y) - 0.5) * 0.3; } },
  // Ilhas: a pedra alta fica no meio delas
  vulcao: { baixa: 0.34, alta: 0.6, h: (x, y) => { const a = 0.52 + 0.27 * (Math.cos((x * TAU) / 256) * Math.cos((y * TAU) / 256) + 0.7 * Math.cos((x * TAU) / 512 + 1) * Math.sin((y * TAU) / 512)); return a + (n1(x, y) - 0.5) * 0.34; } },
};
export function grade(id) { const { h } = MAPAS[id]; const g = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) g[j * N + i] = h(i * CEL + 2, j * CEL + 2); return g; }
/** De cada ponto que vai alagar, a menor distância até chão que fica seco (Dijkstra em 8 direções), sem pisar no que já é lava */
export function medir(id) {
  const g = grade(id); const { baixa, alta } = MAPAS[id]; const cob = (l) => g.reduce((s, v) => s + (v < l), 0) / g.length;
  const d = new Float32Array(N * N).fill(1e9); const fila = []; for (let i = 0; i < d.length; i++) if (g[i] >= alta) { d[i] = 0; fila.push(i); }
  for (let q = 0; q < fila.length; q++) { const o = fila[q]; const x = o % N; const y = (o - x) / N; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = m(y + b, N) * N + m(x + a, N); if (g[k] < baixa) continue; const c = d[o] + Math.hypot(a, b) * CEL; if (c < d[k] - 0.01) { d[k] = c; fila.push(k); } } }
  const secos = []; let presos = 0; for (let i = 0; i < d.length; i++) if (g[i] >= baixa && g[i] < alta) (d[i] < 1e8 ? secos.push(d[i]) : presos++);
  secos.sort((a, b) => a - b); const pior = secos.at(-1);
  // chão alto: tamanho das ilhas na cheia
  const v = new Uint8Array(N * N); const ilhas = []; for (let i = 0; i < v.length; i++) { if (v[i] || g[i] < alta) continue; const p = [i]; v[i] = 1; let t = 0; while (p.length) { const o = p.pop(); t++; const x = o % N; const y = (o - x) / N; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = m(y + b, N) * N + m(x + a, N); if (!v[k] && g[k] >= alta) { v[k] = 1; p.push(k); } } } ilhas.push(t * CEL * CEL); }
  return { id, naVazante: +(cob(baixa) * 100).toFixed(0), naCheia: +(cob(alta) * 100).toFixed(0), piorPx: +pior.toFixed(0), p95: +secos[Math.floor(secos.length * 0.95)].toFixed(0), presos, setsu: +(pior / 81).toFixed(2) + ' s', ilhas: ilhas.sort((a, b) => b - a).map((t) => Math.round(Math.sqrt(t))).slice(0, 12).join(' '), menores: ilhas.filter((t) => t < 2500).length };
}
if (process.argv[1].endsWith('mare.mjs')) for (const id of Object.keys(MAPAS)) console.log(JSON.stringify(medir(id)));
