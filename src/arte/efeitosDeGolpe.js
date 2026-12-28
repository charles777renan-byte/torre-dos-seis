// Efeitos dos golpes corpo a corpo e das habilidades próprias de cada herói, em tons chapados.
import { PALETA as P } from './paleta.js';
import { folha, rastro } from './efeitosDePoder.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

export function gerarEfeitosDeGolpe(cena) {
  rastro(cena, 'arco_cajado', 1.15, ['#ffffff', '#fff0a0', '#ffc23c', '#ff7a2c', '#b8341c']);
  rastro(cena, 'giro_vento', 2.5, ['#ffffff', '#d4fff0', '#7cf0c8', '#2cb894', '#146858']);
  rastro(cena, 'arco_martelo', 1.35, ['#ffffff', '#dcf6ff', '#96dcff', '#4a9ce8', '#2458a8']);

  // Chão rachado, visto de cima e um pouco achatado: raio 44. As fendas abrem, brilham e esfriam.
  folha(cena, 'racha_chao', 7, 96, 72, (q, dx, dy0) => {
    const dy = dy0 * 1.4;
    const r = Math.hypot(dx, dy);
    const abre = 44 * Math.min(1, (q + 1) / 2.5);
    if (r > abre) return null;
    const a = Math.atan2(dy, dx) + Math.sin(r * 0.35) * 0.1;
    const fatia = a * 9 / TAU;
    const longe = Math.abs(mod(fatia + Math.sin(Math.floor(fatia) * 7) * 0.2, 1) - 0.5) * r * TAU / 9;
    const grossa = 2.4 * (1 - r / 50) + 0.5;
    const anel = Math.abs(r - 24 - Math.sin(a * 5) * 3) < 0.9 && Math.sin(a * 4 + 1) > -0.2;
    if (longe > grossa && !anel) return null;
    if (q > 4 && Math.sin(dx * 0.7) + Math.sin(dy * 0.8 + dx * 0.3) > 1.6 - (q - 4) * 0.9) return null;
    const calor = 1.1 - r / 50 - q * 0.16 - (longe / grossa) * 0.25;
    return calor > 0.55 ? P.G : calor > 0.25 ? P.F : calor > -0.05 ? P.f : calor > -0.3 ? P.g : P.K;
  });

  // Brasas acesas no chão: raio 30, com línguas que lambem para cima.
  folha(cena, 'brasa_viva', 4, 68, 60, (q, dx, dy) => {
    const chao = Math.hypot(dx, (dy - 6) * 1.5);
    const borda = 28 + Math.sin(Math.atan2(dy - 6, dx) * 7 + q * 1.6) * 2;
    let melhor = null;
    for (let i = 0; i < 7; i++) {
      const bx = Math.cos(i * 2.4) * (5 + i * 2.7);
      const by = 6 + Math.sin(i * 2.4) * (3 + i * 1.7);
      const alto = 9 + 5 * Math.sin(q * TAU / 4 + i * 1.9);
      const t = (by - dy) / alto;
      if (t < -0.25 || t > 1) continue;
      const meia = 4.2 * (1 - Math.max(0, t)) * (t < 0 ? 1 + t * 3 : 1);
      const d = Math.abs(dx - bx - Math.sin(t * 3 + q * 1.57 + i) * 1.6);
      if (d > meia) continue;
      melhor = d < meia * 0.35 && t < 0.45 ? P.G : d < meia * 0.7 ? P.F : P.f;
    }
    if (melhor) return melhor;
    if (chao > borda) return null;
    const ruido = Math.sin(dx * 0.9 + q * 0.7) + Math.sin(dy * 1.3 - q) + Math.sin((dx - dy) * 0.5);
    if (chao > borda - 2.5) return ruido > 0 ? P.f : null;
    return ruido > 1.7 ? P.F : ruido > 1.1 ? P.g : null;
  });

  // Ponta de chama que envolve quem avança, apontada para a direita.
  folha(cena, 'lanca_chama', 5, 104, 64, (q, dx, dy) => {
    const t = (34 - dx) / 82; // 0 na ponta, 1 no fim da cauda
    if (t < 0 || t > 1) return null;
    const onda = Math.sin(dx * 0.22 + q * 1.9) * 3 * t + Math.sin(dx * 0.47 - q * 2.6) * 1.6 * t;
    const meia = t < 0.3 ? 23 * Math.sqrt(t / 0.3) : 23 * (1 - (t - 0.3) * 0.75) + onda;
    const d = Math.abs(dy) / Math.max(1, meia);
    if (d > 1 || (t > 0.45 && Math.sin(dx * 0.3 + q * 2.2) + Math.sin(dy * 0.55 - q) > 2.3 - t * 1.6)) return null;
    if (d < 0.55 && t > 0.2) return t > 0.55 && Math.sin(dy * 0.9 + dx * 0.12 + q * 2) > 0.86 ? P.F : null; // vazado: o corpo aparece
    return d > 0.93 && t > 0.2 ? P.g : d > 0.8 ? P.f : d > 0.66 ? P.F : P.G;
  });

  // Chute que acerta: riscos que saem do ponto, com um clarão no meio.
  folha(cena, 'impacto_vento', 5, 72, 72, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    if (q < 2 && r < 9 - q * 3) return P.w;
    const raia = Math.abs(mod(a * 7 / TAU, 1) - 0.5) * r * TAU / 7;
    const de = q * 5; const ate = 16 + q * 5;
    if (r < de || r > ate) return null;
    const grossa = 3.4 * (1 - q * 0.16) * Math.sin(((r - de) / (ate - de)) * Math.PI);
    return raia > grossa ? null : raia < grossa * 0.4 ? P.w : raia < grossa * 0.75 ? P.W : P.B;
  });
}
