// Brilhos das raridades altas: um halo pontilhado e raios que giram. São brancos; quem usa dá a cor.
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

function tela(cena, nome, T, forca) {
  const tex = cena.textures.createCanvas(nome, T, T);
  const ctx = tex.getContext();
  ctx.fillStyle = '#ffffff';
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const dx = x - T / 2 + 0.5;
      const dy = y - T / 2 + 0.5;
      if (forca(Math.hypot(dx, dy) / (T / 2), Math.atan2(dy, dx)) > (BAYER[y % 4][x % 4] + 0.5) / 16) ctx.fillRect(x, y, 1, 1);
    }
  }
  tex.refresh();
}

export function gerarBrilhos(cena) {
  tela(cena, 'halo', 40, (d) => 1.05 - d * 1.15);
  tela(cena, 'raios', 64, (d, a) => (Math.cos(a * 8) > 0.45 + d * 0.3 ? 1.1 - d * 1.2 : 0));
}
