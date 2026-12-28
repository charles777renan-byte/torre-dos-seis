// Traços que alguns poderes desenham à mão, em quadradinhos, para combinar com o resto da arte. Nada aqui usa sorte: o desenho não pode mexer na partida.
const LADOS = [0, 2, -2, 3, -1, 1, -3];

/** Raio que treme entre dois pontos: um traço de cor com miolo branco. */
export function ziguezague(g, x1, y1, x2, y2, cor, tempo, semente = 0, abre = 2) {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [-(y2 - y1) / d, (x2 - x1) / d];
  const partes = Math.max(2, Math.round(d / 11));
  const pontos = [];
  for (let i = 0; i <= partes; i++) {
    const s = i && i < partes ? LADOS[(Math.floor(tempo * 18) + i * 3 + semente * 5) % LADOS.length] * abre : 0;
    pontos.push(x1 + (x2 - x1) * (i / partes) + nx * s, y1 + (y2 - y1) * (i / partes) + ny * s);
  }
  linha(g, pontos, 3, cor);
  linha(g, pontos, 1, 0xffffff);
}

/** Linha quebrada por vários pontos, [x, y, x, y, ...]. */
export function linha(g, pontos, grossura, cor, alfa = 1) {
  g.lineStyle(grossura, cor, alfa).beginPath().moveTo(pontos[0], pontos[1]);
  for (let i = 2; i < pontos.length; i += 2) g.lineTo(pontos[i], pontos[i + 1]);
  g.strokePath();
}

/** Fita que afina do primeiro ao último ponto. camadas: [parte da largura, cor], da mais larga para a mais fina. */
export function fita(g, pontos, meia, camadas) {
  const n = pontos.length / 2;
  for (const [parte, cor] of camadas) {
    g.fillStyle(cor, 1);
    for (let i = n - 1; i >= 0; i--) {
      const l = Math.max(1, Math.round(meia * parte * (1 - i / n) ** 0.7 * 2));
      g.fillRect(Math.round(pontos[i * 2] - l / 2), Math.round(pontos[i * 2 + 1] - l / 2), l, l);
    }
  }
}

/** Guarda por onde algo passou, só para o desenho. */
export function lembrar(rastro, x, y, quantos) {
  if (rastro[0] === x && rastro[1] === y) return;
  rastro.unshift(x, y);
  rastro.length = Math.min(rastro.length, quantos * 2);
}
