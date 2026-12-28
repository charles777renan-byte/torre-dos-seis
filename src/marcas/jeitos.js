// Como anda quem está sob uma marca. Cada função move o inimigo "e" por um quadro; "v" é o passo dele em pixels por segundo.
const { cos, sin, atan2, hypot, min, max, PI } = Math;

/** Anda na direção (dx, dy), que não precisa ter tamanho 1. */
function andar(e, dx, dy, passo) {
  const d = hypot(dx, dy) || 1;
  e.x += (dx / d) * passo;
  e.y += (dy / d) * passo;
  if (Math.abs(dx) > 0.01) e.sprite.flipX = dx < 0;
}

export const JEITOS = {
  /** Corre em volta de um ponto, sem achar você. */
  circulo(e, j, dt, v) {
    j.a = (j.a ?? Math.random() * 6) + dt * 6.5 * (e.serie % 2 ? 1 : -1);
    andar(e, cos(j.a), sin(j.a), v * 1.25 * dt);
  },
  /** Fica no lugar, virando de um lado para o outro. */
  gira(e, j) { e.sprite.flipX = Math.floor(j.t * 12) % 2 === 0; },
  /** Parado. */
  para() {},
  /** No chão: quem voa cai. */
  caido(e, j) { if (j.sobe === undefined) { j.sobe = e.sobe; e.sobe = min(0, e.sobe); if (j.avesso) e.sprite.flipY = true; } },
  /** Para longe de um ponto, ou de você. */
  foge(e, j, dt, v, cena) {
    const de = j.de ?? cena.jogador;
    andar(e, e.x - de.x, e.y - de.y, v * (j.pressa ?? 1.3) * dt);
  },
  /** Atrás de alguém ou de um lugar. */
  vai(e, j, dt, v) {
    const { a } = j;
    if (!a || a.vivo === false) { j.t = 0; return; }
    const [dx, dy] = [a.x - e.x, a.y - e.y];
    if (hypot(dx, dy) > (j.perto ?? 12)) andar(e, dx, dy, v * (j.pressa ?? 1.2) * dt);
  },
  /** Sempre na mesma direção, sem virar. */
  reto(e, j, dt, v, cena) {
    j.a ??= atan2(cena.jogador.y - e.y, cena.jogador.x - e.x) + (j.desvio ?? 0);
    andar(e, cos(j.a), sin(j.a), v * (j.pressa ?? 1) * dt);
  },
  /** Anda para trás, olhando para você. */
  costas(e, j, dt, v, cena) {
    const { jogador } = cena;
    andar(e, e.x - jogador.x, e.y - jogador.y, v * (j.pressa ?? 0.8) * dt);
    e.sprite.flipX = jogador.x < e.x;
  },
  /** Escorrega: começa depressa e perde a força. */
  desliza(e, j, dt) {
    j.a ??= Math.random() * PI * 2;
    j.de ??= j.t;
    const passo = (j.forca ?? 150) * max(0, j.t / j.de) * (1 - e.firmeza * 0.6) * dt;
    e.x += cos(j.a) * passo;
    e.y += sin(j.a) * passo;
  },
  /** Aos pulos, para longe. */
  pula(e, j, dt, v, cena) {
    const { jogador } = cena;
    j.a ??= atan2(e.y - jogador.y, e.x - jogador.x) + (Math.random() - 0.5) * 1.2;
    andar(e, cos(j.a), sin(j.a), v * 1.5 * dt);
    e.altura = Math.abs(sin(j.t * 9)) * 9;
  },
  /** Dispara, se cansa e para. */
  cansa(e, j, dt, v, cena) {
    j.de ??= j.t;
    if (j.t < j.de * 0.55) return;
    const { jogador } = cena;
    j.a ??= atan2(jogador.y - e.y, jogador.x - e.x) + (Math.random() - 0.5) * 1.6;
    andar(e, cos(j.a), sin(j.a), v * 1.7 * dt);
  },
  /** Repete o mesmo passo: vai e volta. */
  repete(e, j, dt, v) {
    j.a ??= Math.random() * PI * 2;
    const ida = (j.t * 2.2) % 1 < 0.5 ? 1 : -1;
    e.x += cos(j.a) * v * ida * dt;
    e.y += sin(j.a) * v * ida * dt;
  },
};

/** O que cada jeito mudou no corpo volta ao lugar quando ele acaba. */
export function desfazer(e, j) {
  if (j.sobe !== undefined) e.sobe = j.sobe;
  if (j.avesso) e.sprite.flipY = false;
  if (j.nome === 'pula') e.altura = 0;
}
