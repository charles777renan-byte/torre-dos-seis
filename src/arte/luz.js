// A luz da cena, em degraus tramados: nada de degradê liso no meio do pixel art.
import { LUZ } from '../dados/luz.js';
import { TELA } from '../sistemas/tela.js';
import { folha } from './efeitosDePoder.js';

const TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const DEGRAUS = 14;
const degrau = (f, x, y) => Math.min(1, Math.floor(Math.max(0, f) * DEGRAUS + (TRAMA[(y % 4) * 4 + (x % 4)] + 0.5) / 16) / DEGRAUS);

/** Branco, com a força no alfa: quem usa dá a cor. */
function forma(cena, chave, larg, alt, forca) {
  const tex = cena.textures.createCanvas(chave, larg, alt);
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(larg, alt);
  for (let y = 0; y < alt; y++) {
    for (let x = 0; x < larg; x++) {
      const i = (y * larg + x) * 4;
      imagem.data[i] = imagem.data[i + 1] = imagem.data[i + 2] = 255;
      imagem.data[i + 3] = Math.round(255 * degrau(forca(x - larg / 2 + 0.5, y - alt / 2 + 0.5), x, y));
    }
  }
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
}

/** Larguras das sombras de quem anda. Uma para cada porte, para nenhuma ser esticada. */
export const SOMBRAS = [10, 14, 18, 24, 30, 38, 48, 60, 76];

export function gerarLuz(cena) {
  const sobra = LUZ.folga * 2 + 40;
  forma(cena, 'luz_escuro', TELA.width + sobra, TELA.height + sobra, (dx, dy) => (Math.hypot(dx * 0.86, dy * 1.2) - LUZ.claro) / LUZ.some);
  forma(cena, 'luz_redonda', 200, 200, (dx, dy) => Math.max(0, 1 - Math.hypot(dx, dy) / 98) ** 1.7);
  const larga = SOMBRAS.at(-1) + 2;
  folha(cena, 'sombra_no_chao', SOMBRAS.length, larga, 26, (q, dx, dy) => (Math.hypot(dx / (SOMBRAS[q] / 2), dy / Math.max(2, SOMBRAS[q] * 0.16)) < 1 ? '#05030c' : null));
}
