// Efeitos animados das fusões da etapa 4, pintados pixel a pixel em tons chapados.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

export function gerarEfeitosDeFusao(cena) {
  // Choque Térmico: nuvem de vapor que nasce quente e termina fria (raio 38).
  folha(cena, 'vapor', 6, 84, 84, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const raio = 38 * (0.5 + 0.5 * Math.sqrt((q + 1) / 6));
    const bolha = raio * (0.82 + 0.18 * Math.abs(Math.sin(a * 3.5 + q * 0.5)));
    if (r > bolha || r < (q - 2) * 9) return null;
    if (q > 2 && Math.sin(dx * 0.42 + q) + Math.sin(dy * 0.47 - q) > 2.6 - q * 0.36) return null;
    const f = r / bolha;
    if (q < 2) return f < 0.45 ? P.G : f < 0.7 ? P.F : f < 0.88 ? P.w : P.i;
    return f < 0.5 ? P.w : f < 0.8 ? P.i : P.I;
  });

  // Rufar do Trovão: risco fino e reto, com ponta (raio 30).
  folha(cena, 'corte_trovao', 5, 68, 68, (q, dx, dy) => {
    const meia = 32 * Math.min(1, (q + 1) / 2);
    const d = Math.abs(dy + Math.sin(dx * 0.09) * 3);
    const larg = 5.5 * (1 - (dx / meia) ** 2) * (1 - q * 0.17);
    if (Math.abs(dx) > meia || d > larg || (q > 2 && dx < -32 + (q - 2) * 20)) return null;
    return d < larg * 0.35 ? P.w : d < larg * 0.7 ? P.x : P.f;
  });

  // Fogo-Fátuo: chama escura com miolo claro.
  folha(cena, 'chama_negra', 4, 16, 20, (q, dx, dy) => {
    const t = (dy + 10) / 20; // 0 topo, 1 base
    const cx = Math.sin(t * 5 + q * 1.57) * 2.4 * (1 - t);
    const meia = t < 0.72 ? 6.2 * Math.pow(t / 0.72, 0.8) : 6.2 * Math.sqrt(Math.max(0, 1 - ((t - 0.72) / 0.28) ** 2));
    const d = Math.abs(dx - cx) / Math.max(0.6, meia);
    if (d > 1) return null;
    if (t > 0.5 && d < 0.32) return t > 0.68 ? P.w : P.M;
    return d < 0.62 && t > 0.3 ? P.Z : d < 0.8 ? P.U : P.P;
  });

  // Farol Solar: cone que abre a partir de Asahi (200 px).
  folha(cena, 'farol', 4, 200, 44, (q, dx, dy) => {
    const x = dx + 100;
    const fim = x > 186 ? Math.sqrt(Math.max(0, 1 - ((x - 186) / 14) ** 2)) : 1;
    const h = (3 + x * 0.075 + Math.sin(x * 0.2 - q * 1.57) * 1.2) * Math.min(1, x / 10) * fim;
    const d = Math.abs(dy);
    if (d > h) return null;
    if (d > h * 0.8) return Math.sin(x * 0.6 - q * 1.57) > -0.3 ? P.f : null;
    return d < h * 0.3 ? P.w : d < h * 0.55 ? P.G : P.F;
  });

  // Coroa de Granizo: vento circular entre as lâminas (raio 60).
  folha(cena, 'anel_granizo', 4, 132, 132, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const b = mod(Math.atan2(dy, dx) * 8 / TAU - q / 4, 1);
    const larg = 4.5 * b;
    const f = Math.abs(r - 60);
    if (f > larg) return null;
    return f < larg * 0.4 ? P.w : b > 0.6 ? P.W : P.I;
  });

  // Passo do Trovão: estouro elétrico em pontas (raio 36).
  folha(cena, 'estouro_trovao', 6, 80, 80, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const ponta = Math.abs(mod(a * 9 / TAU + Math.sin(r * 0.35) * 0.16, 1) - 0.5) * 2;
    const raio = 37 * Math.min(1, 0.4 + q * 0.2) * (0.5 + 0.5 * ponta);
    if (r > raio || r < (q - 1) * 8) return null;
    const f = r / raio;
    return f < 0.4 ? P.w : f < 0.7 ? P.Q : f < 0.86 ? P.x : P.B;
  });

  // Sentença Celeste: círculo que se fecha no alvo (raio 30) e a coluna de luz.
  folha(cena, 'mira', 4, 66, 66, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const raio = 31 - q * 5;
    if (Math.abs(r - raio) < 1.1) return P.Y;
    return Math.abs(r - raio + 5) < 0.7 && mod(Math.atan2(dy, dx) * 8 / TAU, 1) < 0.5 ? P.y : null;
  });
  folha(cena, 'coluna', 6, 56, 208, (q, dx, dy) => {
    const y = dy + 104; // 0 alto, 208 chão
    if (q === 0 && y > 150) return null;
    const meia = [6, 13, 11, 8, 5, 2][q] + Math.sin(y * 0.12 + q * 2) * 1.4;
    const cx = Math.sin(y * 0.05 + q) * 1.2;
    const d = Math.abs(dx - cx);
    const chao = Math.hypot(dx, (y - 194) * 2.1);
    if (q > 0 && q < 5 && Math.abs(chao - 9 - q * 4) < 2.4) return q < 3 ? P.w : P.y;
    if (y > 197 || d > meia) return null;
    if (q > 3 && Math.sin(y * 0.3 + dx) > 0.5) return null;
    return d < meia * 0.45 ? P.w : d < meia * 0.75 ? P.Q : P.x;
  });

  // Boca do Vazio: disco escuro com braços em espiral.
  folha(cena, 'vazio', 4, 76, 76, (q, dx, dy) => {
    const r = Math.hypot(dx, dy * 1.12);
    if (r < 13) return r > 11.5 ? P.U : P.X;
    if (r > 36) return null;
    const b = mod(Math.atan2(dy, dx) * 3 / TAU + Math.log(r) * 1.5 + q / 4, 1);
    const larg = 0.72 - (r - 13) / 42;
    if (b > larg) return r < 18 ? P.Z : null;
    return b < larg * 0.22 ? P.W : b < larg * 0.45 ? P.M : b < larg * 0.75 ? P.P : P.U;
  });
  folha(cena, 'implosao', 7, 132, 132, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    if (q < 2) { // a borda corre para dentro...
      const raio = 60 - q * 32;
      return Math.abs(r - raio) < 4 ? (Math.abs(r - raio) < 1.6 ? P.w : P.P) : r < 9 ? P.X : null;
    }
    const raio = 60 * Math.min(1, 0.5 + (q - 2) * 0.22); // ...e então rebenta
    const onda = raio + Math.sin(a * 9 + q) * 2.5;
    if (r > onda || r < (q - 2) * 13) return null;
    if (q > 3 && Math.sin(dx * 0.36 + q) + Math.sin(dy * 0.4 - q) > 2.7 - q * 0.33) return null;
    const f = r / onda;
    return f > 0.93 ? P.w : f > 0.78 ? P.M : f > 0.52 ? P.P : f > 0.28 ? P.U : P.Z;
  });

  // Recinto: quadros 0-3 são o piso da cúpula; 4-7, a borda (raio 130).
  folha(cena, 'recinto', 8, 268, 268, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > 132) return null;
    const a = Math.atan2(dy, dx) / TAU;
    if (q > 3) return r > 130 ? P.w : r > 127 ? P.M : r > 122 && mod(a * 48 + q / 4, 1) < 0.45 ? P.P : null;
    const roda = Math.abs(r - 84) < 1 || Math.abs(r - 46) < 1 || Math.abs(r - 112) < 0.7;
    const raio = r > 46 && r < 112 && Math.abs(mod(a * 12 + q * 0.02, 1) - 0.5) * r < 1.6;
    if (roda || raio) return P.P;
    return (Math.floor(dx) + Math.floor(dy)) % 2 ? P.Z : null;
  });
  // Golpe Final: cone de impacto apontado para a direita.
  folha(cena, 'punho', 6, 150, 110, (q, dx, dy) => {
    const x = dx + 40;
    const r = Math.hypot(x, dy);
    const a = Math.abs(Math.atan2(dy, x));
    const raio = 24 + q * 17;
    if (q < 3 && r < 20 - q * 4) return P.w;
    if (a < 1.05 && Math.abs(r - raio) < 7 - q) return Math.abs(r - raio) < 2.5 ? P.w : P.S;
    const linha = Math.abs(mod(Math.atan2(dy, x) * 5, 1) - 0.5) * r * 0.2;
    return a < 0.9 && r > 22 + q * 9 && r < raio + 8 && linha < 1.1 ? P.Y : null;
  });
}
