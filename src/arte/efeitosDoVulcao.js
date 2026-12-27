// Texturas soltas do Coração do Vulcão. Pintadas pelo operário, junto das outras da Forja: ver efeitosDaForja.js.
import { PALETA } from './paleta.js';
import { folha } from './efeitosDePoder.js';

const { sin, cos, abs, hypot, atan2, PI, max } = Math;

/** O estouro da Centelha: uma estrela de pontas que abre de uma vez, vira roda de brasas e some. Raio 34 no quadro 2. */
export function estouroDaCentelha(cena) {
  const R = [13, 28, 34, 34, 34, 33];
  const FURO = [0, 0, 8, 20, 27, 31];
  folha(cena, 'centelha_estoura', 6, 80, 80, (q, dx, dy) => {
    const d = hypot(dx, dy);
    if (d > 38) return null;
    const a = atan2(dy, dx) + q * 0.07;
    // Oito pontas compridas e oito curtas
    const ponta = abs(((a / (PI / 8)) % 2 + 2) % 2 - 1); // 1 na ponta comprida, 0 no vão
    const curta = abs(((a / (PI / 8) + 1) % 2 + 2) % 2 - 1);
    const r = R[q] * max(0.58 + 0.42 * ponta ** 3, 0.55 + 0.27 * curta ** 4);
    if (q >= 4) { // só brasas soltas, cada uma num raio
      const n = Math.floor(((a + PI) / (PI * 2)) * 16);
      const m = ((n + 0.5) / 16) * PI * 2 - PI;
      const longe = (q === 4 ? 27 : 32) + ((n * 7) % 5) - 2;
      const p = hypot(cos(a) * d - cos(m) * longe, sin(a) * d - sin(m) * longe);
      return p < (q === 4 ? 2.6 : 1.5) ? (p < 1 ? PALETA.բ : PALETA.գ) : null;
    }
    if (d > r || d < FURO[q] + sin(a * 7) * 1.6) return null;
    const k = d / r;
    if (q === 0) return k < 0.75 ? '#ffffff' : PALETA.Q;
    if (q === 1) return k < 0.5 ? '#ffffff' : k < 0.76 ? PALETA.Q : k < 0.92 ? PALETA.x : PALETA.F;
    if (q === 2) return k < 0.5 ? PALETA.Q : k < 0.74 ? PALETA.x : k < 0.9 ? PALETA.F : PALETA.f;
    return k < 0.8 ? PALETA.x : k < 0.93 ? PALETA.F : PALETA.f;
  });
}
