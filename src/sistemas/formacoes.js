const VAO = 74; // pixels entre os dois corpos ao lado do buraco

/**
 * Pontos de surgimento fora da tela e direção de marcha de cada inimigo.
 * cerco: fecha por todos os lados, com uma saída. parede: atravessa a tela em fila.
 * "angulo" (radianos, perto de 0) inclina a parede: ela vem de um dos lados, no sentido dos corredores de gelo.
 */
export function pontosDaFormacao(tipo, cx, cy, quantos, sorte = Math.random, angulo = null) {
  const pontos = [];
  if (tipo === 'cerco') {
    const saida = sorte() * Math.PI * 2;
    const abertura = 0.55; // metade do vão, em radianos
    for (let i = 0; i < quantos; i++) {
      const a = saida + abertura + ((i + 0.5) / quantos) * (Math.PI * 2 - abertura * 2);
      pontos.push({ x: cx + Math.cos(a) * 466, y: cy + Math.sin(a) * 264, vx: 0, vy: 0 });
    }
    return pontos;
  }
  const lado = Math.floor(sorte() * (angulo === null ? 4 : 2)); // inclinada, só vem da esquerda ou da direita
  const vx = [1, -1, 0, 0][lado];
  const vy = [0, 0, 1, -1][lado];
  // Inclinada, uma ponta da fila chega mais perto: ela recua o bastante para nascer fora da tela.
  const recuo = angulo === null ? 0 : Math.cos(angulo) * (332 + 180 * Math.abs(Math.tan(angulo)));
  const distancia = vx ? Math.max(355, recuo) : 215;
  const largura = vx ? 400 : 700;
  // O vão é medido em pixels: com a fila mais cheia, ficam mais lugares vazios, para sempre caber quem mirar nele.
  let vazios = 2;
  while (((vazios + 1) * largura) / (quantos + vazios) < VAO) vazios++;
  const total = quantos + vazios;
  const buraco = Math.round(total * (0.2 + 0.6 * sorte()) - vazios / 2); // longe das pontas, que ficam fora da tela
  for (let i = 0; i < total; i++) {
    if (i >= buraco && i < buraco + vazios) continue;
    const p = ((i + 0.5) / total - 0.5) * largura;
    pontos.push({ x: cx - vx * distancia + (vy ? p : 0), y: cy - vy * distancia + (vx ? p : 0), vx, vy });
  }
  if (angulo !== null) for (const p of pontos) girar(p, cx, cy, angulo);
  return pontos;
}

/** Gira o ponto e a marcha em volta de (cx, cy). */
function girar(p, cx, cy, angulo) {
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  const [dx, dy, { vx, vy }] = [p.x - cx, p.y - cy, p];
  Object.assign(p, { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c, vx: vx * c - vy * s, vy: vx * s + vy * c });
}
