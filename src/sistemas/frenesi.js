import { FRENESI } from '../dados/frenesi.js';

export const frenesiNovo = () => ({ pontos: 0, grau: 0, melhor: 0 });

export function contarNoFrenesi(c) { c.pontos = Math.min(FRENESI.maximo, c.pontos + 1); }

/** Avança a queda e acerta o grau. Devolve 1 se subiu, -1 se desceu, 0 se ficou. */
export function avancarFrenesi(c, dt) {
  c.pontos = Math.max(0, c.pontos - (FRENESI.queda + FRENESI.quedaPorPonto * c.pontos) * dt);
  const { graus, folga } = FRENESI;
  let mudou = 0;
  while (c.grau < graus.length && c.pontos >= graus[c.grau].pontos) { c.grau++; mudou = 1; }
  while (c.grau > 0 && c.pontos < graus[c.grau - 1].pontos * folga) { c.grau--; mudou = -1; }
  c.melhor = Math.max(c.melhor, c.grau);
  return mudou;
}

/** Levar um golpe derruba um grau inteiro. */
export function quebrarFrenesi(c) {
  if (c.grau > 0) c.grau--;
  c.pontos = Math.min(c.pontos, c.grau ? FRENESI.graus[c.grau - 1].pontos : 0);
}

export const energiaDoFrenesi = (c) => 1 + (c.grau ? FRENESI.graus[c.grau - 1].energia : 0);

/** De 0 a 1: caminho até o próximo grau. */
export function parteDoFrenesi(c) {
  const { graus } = FRENESI;
  if (c.grau >= graus.length) return 1;
  const base = c.grau ? graus[c.grau - 1].pontos * FRENESI.folga : 0;
  return Math.max(0, Math.min(1, (c.pontos - base) / (graus[c.grau].pontos - base)));
}
