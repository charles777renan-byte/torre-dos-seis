// Texturas dos eventos, do Despertar e do clima.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';
import { semente } from './pisos.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

/** Riscos ou flocos espalhados numa textura que se repete sem emenda. */
function clima(cena, chave, lado, quantos, r, desenhar) {
  const tex = cena.textures.createCanvas(chave, lado, lado);
  const ctx = tex.getContext();
  const ponto = (x, y, l, a, cor) => {
    ctx.fillStyle = cor;
    for (const ox of [0, -lado]) for (const oy of [0, -lado]) ctx.fillRect(mod(x, lado) + ox, mod(y, lado) + oy, l, a);
  };
  for (let i = 0; i < quantos; i++) desenhar(ponto, Math.floor(r() * lado), Math.floor(r() * lado), r);
  tex.refresh();
}

/** Escurecimento das bordas em pontilhado, para combinar com o pixel. */
function vinheta(cena, chave, cor, dentro) {
  const tex = cena.textures.createCanvas(chave, 640, 360);
  const ctx = tex.getContext();
  const matriz = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  ctx.fillStyle = cor;
  for (let y = 0; y < 180; y++) {
    for (let x = 0; x < 320; x++) {
      const d = Math.hypot((x * 2 - 319) / 340, (y * 2 - 179) / 205);
      if ((d - dentro) / (1.12 - dentro) > (matriz[(y % 4) * 4 + (x % 4)] + 0.5) / 16) ctx.fillRect(x * 2, y * 2, 2, 2);
    }
  }
  tex.refresh();
}

export function gerarEfeitosDoMundo(cena, r) {
  clima(cena, 'flocos', 256, 90, r, (p, x, y, s) => { const g = s() < 0.3 ? 3 : 2; p(x, y, g, g, s() < 0.5 ? P.w : P.i); });
  clima(cena, 'chuva', 256, 110, r, (p, x, y) => { for (let i = 0; i < 9; i++) p(x - Math.floor(i / 3), y + i, 1, 1, i < 3 ? '#5a78b0' : '#9cc0f0'); });
  vinheta(cena, 'vinheta_neve', '#dcecff', 0.62);
  vinheta(cena, 'vinheta_escura', '#0c0a1c', 0.7);
  vinheta(cena, 'vinheta_brasa', '#2e0f10', 0.74);
  clima(cena, 'cinzas_erupcao', 256, 64, semente(77), (p, x, y, s) => { const g = s() < 0.35 ? 2 : 1; p(x, y, g, g, s() < 0.22 ? '#ffb02e' : s() < 0.3 ? '#f0601c' : '#8d8490'); });

  // Placa de gelo escorregadia, raio 44.
  folha(cena, 'placa', 1, 96, 70, (_, dx, dy) => {
    const a = Math.atan2(dy * 1.4, dx);
    const d = Math.hypot(dx, dy * 1.4) / (44 + Math.sin(a * 3 + 1) * 2.4 + Math.sin(a * 7) * 1.4);
    if (d > 1) return null;
    if (d > 0.94) return P.w;
    if (Math.abs(mod(dx + dy * 1.6, 34) - 8) < 1.6 && d < 0.85) return P.w;
    if (Math.abs(mod(dx + dy * 1.6, 34) - 13) < 0.8 && d < 0.8) return P.i;
    return d > 0.86 ? P.I : dy > 14 ? '#6fb4e8' : '#82c4f2';
  });

  // Fenda no chão, com luz roxa que pulsa.
  folha(cena, 'fenda', 4, 84, 46, (q, dx, dy) => {
    const t = Math.abs(dx) / 38;
    if (t > 1) return null;
    const meio = Math.sin(dx * 0.33) * 3.2 + Math.sin(dx * 0.9 + 1) * 1.6;
    const larg = (1 - t ** 1.6) * (11 + Math.sin(dx * 0.7) * 2);
    const d = Math.abs(dy - meio);
    if (d < larg * 0.42) return Math.sin(dx * 0.6 + q * 1.57) > 0.2 ? P.w : P.M;
    if (d < larg * 0.7) return P.P;
    if (d < larg) return P.U;
    if (d < larg + 1.8) return P.K;
    return Math.sin(dx * 1.9 + dy * 2.3) > 0.93 && d < larg + 9 ? P.Z : null;
  });

  // Chama do Despertar, em branco para receber a cor do poder dominante.
  folha(cena, 'aura', 4, 52, 62, (q, dx, dy) => {
    const t = (dy + 31) / 62; // 0 topo, 1 base
    const meia = 21 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.62) * (t > 0.86 ? Math.sqrt((1 - t) / 0.14) : 1);
    const lingua = Math.sin(dx * 0.55 + q * 1.57) * 5 + Math.sin(dx * 0.23 - q * 1.57) * 4;
    const topo = -27 + Math.abs(dx) * 0.9 + lingua;
    if (Math.abs(dx) > meia || dy < topo) return null;
    const borda = Math.min(meia - Math.abs(dx), (dy - topo) * 0.7);
    return borda < 2.2 ? '#ffffff' : borda < 5 ? '#c8c8d8' : mod(Math.floor(dx) + Math.floor(dy), 2) && borda < 9 ? '#9090a8' : null;
  });
  folha(cena, 'anel_luz', 6, 100, 100, (q, dx, dy) => {
    const d = Math.hypot(dx, dy * 1.5) - (12 + q * 7);
    return Math.abs(d) < 1.8 - q * 0.18 && Math.sin(Math.atan2(dy, dx) * 8 + q) < 1.1 - q * 0.12 ? '#ffffff' : null;
  });
}
