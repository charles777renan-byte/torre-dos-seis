/** Distância de um ponto ao segmento (x1,y1)-(x2,y2). */
export function distanciaAoSegmento(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const c = dx * dx + dy * dy;
  const t = c ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / c)) : 0;
  return Math.hypot(px - x1 - dx * t, py - y1 - dy * t);
}

/** Menor diferença entre dois ângulos, sempre positiva. */
export function diferencaDeAngulo(a, b) {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}

/** Direção em que um feixe acerta mais pontos; null se não acerta nenhum. */
export function melhorDirecao(pontos, x, y, alcance, largura, direcoes = 24) {
  let melhor = null;
  let maior = 0;
  for (let i = 0; i < direcoes; i++) {
    const ang = (i / direcoes) * Math.PI * 2;
    const x2 = x + Math.cos(ang) * alcance;
    const y2 = y + Math.sin(ang) * alcance;
    let n = 0;
    for (const p of pontos) if (p.vivo && distanciaAoSegmento(p.x, p.y, x, y, x2, y2) <= largura / 2 + p.raio) n++;
    if (n > maior) { maior = n; melhor = ang; }
  }
  return melhor;
}

/** Mistura duas cores 0xRRGGBB. f = 0 devolve a, f = 1 devolve b. */
export function misturarCor(a, b, f) {
  const canal = (d) => Math.round(((a >> d) & 255) + (((b >> d) & 255) - ((a >> d) & 255)) * f) << d;
  return canal(16) | canal(8) | canal(0);
}

/**
 * O corpo (pontos da cabeça à cauda) deu uma volta? Vale quando a cabeça chega "perto" de uma parte que está pelo menos
 * "minimo" partes atrás, e o que ficou no meio tem "area" de verdade: ir e voltar não conta.
 * Devolve o fechamento mais próximo, com o centro e o raio médios, ou null.
 */
export function laco(partes, { perto, minimo, area }) {
  const [cabeca] = partes;
  let melhor = null;
  for (let i = minimo; i < partes.length; i++) {
    const distancia = Math.hypot(partes[i].x - cabeca.x, partes[i].y - cabeca.y);
    if (distancia > perto || (melhor && distancia >= melhor.distancia)) continue;
    let dobro = 0;
    for (let a = 0, b = i; a <= i; b = a++) dobro += partes[b].x * partes[a].y - partes[a].x * partes[b].y;
    if (Math.abs(dobro) / 2 >= area) melhor = { parte: i, distancia };
  }
  if (!melhor) return null;
  const volta = partes.slice(0, melhor.parte + 1);
  const x = volta.reduce((s, p) => s + p.x, 0) / volta.length;
  const y = volta.reduce((s, p) => s + p.y, 0) / volta.length;
  return { ...melhor, x, y, raio: volta.reduce((s, p) => s + Math.hypot(p.x - x, p.y - y), 0) / volta.length };
}
