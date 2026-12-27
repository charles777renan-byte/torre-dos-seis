// Monta as imagens da proposta: cenas dos quatro andares e as folhas de personagens.
import { writeFileSync, unlinkSync, existsSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
import { CORES } from './cores.js'; import { pintar } from './cenario.mjs';
const abrir = async (f) => (existsSync(`arte/${f}.js`) ? (await import(`./arte/${f}.js`)).quadros() : {});
export const Q = { ...(await abrir('bichos1')), ...(await abrir('bichos2')), ...(await abrir('chefes1')), ...(await abrir('chefes2')) };
const herois = [await import('./src/arte/nagi.js'), await import('./src/arte/setsu.js'), await import('./src/arte/asahi.js')]; for (const h of herois) for (const f of Object.values(h)) if (typeof f === 'function' && /^quadros/.test(f.name)) Object.assign(Q, f());
export class Folha {
  constructor(l, a, cor = '#1b1826') { this.l = l; this.a = a; this.px = Buffer.alloc(l * a * 3); this.ret(0, 0, l, a, cor); }
  ponto(x, y, h, alfa = 1) { if (x < 0 || y < 0 || x >= this.l || y >= this.a) return; const a = alfa * (h.length > 7 ? parseInt(h.slice(7), 16) / 255 : 1); for (let k = 0; k < 3; k++) { const o = (y * this.l + x) * 3 + k; this.px[o] = this.px[o] * (1 - a) + parseInt(h.slice(1 + k * 2, 3 + k * 2), 16) * a; } }
  ret(x, y, w, h, cor, alfa = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.ponto(x + i, y + j, cor, alfa); }
  chao(id, fase, ox, oy, x, y, w, h) { const p = pintar(id, fase, ox, oy, w, h); for (let j = 0; j < h; j++) p.copy(this.px, ((y + j) * this.l + x) * 3, j * w * 3, (j + 1) * w * 3); }
  /** Põe um quadro com o pé em (x, y). pe: onde ele fica na matriz; vira: olha para a esquerda; z: zoom */
  boneco(nome, x, y, { pe, vira = false, z = 1, corte = null } = {}) {
    const m = Q[nome]; if (!m) { console.log('falta', nome); return; } const l = m[0].length; let py = pe?.[1]; let pxx = pe?.[0] ?? l / 2;
    if (py === undefined) { py = m.length - 1; while (py > 0 && ![...m[py]].some((c) => c !== '.' && c !== '_')) py--; }
    for (let j = 0; j < m.length; j++) for (let i = 0; i < l; i++) { const c = CORES[m[j][i]]; if (!c) continue; const u = vira ? pxx - i - 1 : i - pxx; const X = Math.round(x + u * z); const Y = Math.round(y + (j - py) * z); if (corte && (X < corte[0] || Y < corte[1] || X >= corte[0] + corte[2] || Y >= corte[1] + corte[3])) continue; for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) this.ponto(X + a, Y + b, c); }
  }
  anel(cx, cy, rx, ry, cor, alfa = 1, grosso = 1.6) { for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) { const d = (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry); if (Math.abs(d) < grosso / 2) this.ponto(x, y, cor, alfa); else if (d < 0) this.ponto(x, y, cor, alfa * 0.14); } }
  salvar(nome, zoom = 2, textos = []) {
    writeFileSync(`${nome}.rgb`, this.px); writeFileSync(`${nome}.json`, JSON.stringify(textos));
    spawnSync('python', ['compor.py', nome, this.l, this.a, zoom], { stdio: 'inherit' }); unlinkSync(`${nome}.rgb`); unlinkSync(`${nome}.json`);
  }
}
