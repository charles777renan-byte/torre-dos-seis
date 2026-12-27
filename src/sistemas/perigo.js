import { distanciaAoSegmento, diferencaDeAngulo } from './geometria.js';

/** Raio do anel no instante t. Antes do disparo ele ainda não saiu do lugar. */
export const raioDoAnel = (p, t) => p.r0 + p.velocidade * Math.max(0, t - p.aviso);

/** Para onde a brecha do anel aponta no instante t. Com "giro" (radianos por segundo), ela roda desde o aviso. */
export const anguloDoAnel = (p, t) => p.angulo + (p.giro ? p.giro * Math.max(0, t) : 0);

export const fimDoPerigo = (p) => p.aviso + p.ativo;

/** Está numa das ilhas seguras de um círculo grande? Vale o meio do corpo: o desenho é o limite. */
function naIlha(ilhas, x, y, margem) {
  for (const i of ilhas) if (Math.hypot(x - i.x, y - i.y) <= i.raio - margem) return true;
  return false;
}

/** O corpo em (x, y) está dentro da forma do perigo no instante t? */
export function tocaPerigo(p, t, x, y, corpo = 5) {
  if (p.forma === 'faixa') return distanciaAoSegmento(x, y, p.x, p.y, p.x2, p.y2) <= p.largura / 2 + corpo;
  const d = Math.hypot(x - p.x, y - p.y);
  if (p.forma === 'circulo') return d <= p.raio + corpo && !(p.ilhas && naIlha(p.ilhas, x, y, corpo - 5));
  const a = Math.atan2(y - p.y, x - p.x);
  if (p.forma === 'leque') return d <= p.raio + corpo && diferencaDeAngulo(a, p.angulo) <= p.abertura;
  // anel: só fere na crista, e nunca dentro da brecha
  return Math.abs(d - raioDoAnel(p, t)) <= p.espessura / 2 + corpo && diferencaDeAngulo(a, anguloDoAnel(p, t)) > p.brecha;
}

/** Perigo que fere se o corpo estiver ali no instante t (já disparado e não terminado). */
export const fereEm = (p, t, x, y, corpo) => p.dano > 0 && t >= p.aviso && t < fimDoPerigo(p) && tocaPerigo(p, t, x, y, corpo);
