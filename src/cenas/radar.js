/** Contas do radar e das setas da borda. Só números, sem desenho. */
export const RADAR = { y: 62, raio: 28, alcance: 420, ritmo: 0.1 };

/**
 * Pontos dentro do círculo, a partir do centro dele. Alvo { x, y, cor, lado, fixo }:
 * quem está fora do alcance some, menos os "fixo", que ficam presos na beirada.
 */
export function pontosDoRadar(jogador, alvos, alcance = RADAR.alcance, raio = RADAR.raio) {
  const pontos = [];
  const beira = raio - 3;
  for (const a of alvos) {
    let x = ((a.x - jogador.x) / alcance) * raio;
    let y = ((a.y - jogador.y) / alcance) * raio;
    const d = Math.hypot(x, y);
    if (d > beira) {
      if (!a.fixo) continue;
      x *= beira / d;
      y *= beira / d;
    }
    pontos.push({ x, y, cor: a.cor, lado: a.lado ?? 2 });
  }
  return pontos;
}

/**
 * Onde pôr a seta de um alvo a (dx, dy) do centro da tela, ou null se ele já aparece.
 * "zonas" são os cantos ocupados pela interface: a seta recua na direção do centro até sair deles.
 */
export function pontoDaSeta(dx, dy, largura, altura, zonas = []) {
  const mx = largura / 2;
  const my = altura / 2;
  const fora = Math.max(Math.abs(dx) / (mx - 22), Math.abs(dy) / (my - 30));
  if (fora <= 1) return null;
  let x = mx + dx / fora;
  let y = my + dy / fora;
  const d = Math.hypot(dx, dy);
  const dentro = ([x1, y1, x2, y2]) => x > x1 && x < x2 && y > y1 && y < y2;
  while (zonas.some(dentro) && Math.hypot(x - mx, y - my) > 40) { x -= (dx / d) * 3; y -= (dy / d) * 3; }
  return { x: Math.round(x), y: Math.round(y) };
}
