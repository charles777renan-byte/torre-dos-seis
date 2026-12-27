// As formas que só existem com um caminho: a roda de vento do Redemoinho e o sopro da Rajada.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';

const { sin, abs, hypot, atan2, PI } = Math;
const mod = (a, n) => ((a % n) + n) % n;

export function gerarEfeitosDeCaminhos(cena) {
  // Fitas em espiral que entram: o meio fica aberto, para a esfera aparecer.
  folha(cena, 'redemoinho', 6, 96, 96, (q, dx, dy) => {
    const r = hypot(dx, dy);
    if (r > 47 || r < 13) return null;
    const b = mod((atan2(dy, dx) / (PI * 2)) * 4 + r * 0.045 - q / 6, 1);
    const grossa = 0.09 + 0.12 * sin(((r - 13) / 34) * PI);
    if (b > grossa) return null;
    return b < grossa * 0.3 ? P.w : b < grossa * 0.65 ? P.W : P.B;
  });
  // Riscos compridos deixados para trás. O golpe vai para a direita.
  folha(cena, 'rajada', 5, 56, 44, (q, dx, dy) => {
    for (let i = 0; i < 5; i++) {
      const y = (i - 2) * 8 + sin(i * 9) * 2;
      const fim = 24 - abs(i - 2) * 7 - q * 7;
      const comeco = -26 + mod(i * 7, 12) + q * 1.5;
      if (dx < comeco || dx > fim) continue;
      const m = abs(dy - y) / (1.9 * ((dx - comeco) / (fim - comeco)) + 0.3);
      if (m < 1) return m < 0.4 ? P.w : m < 0.75 ? P.W : P.B;
    }
    return null;
  });
}
