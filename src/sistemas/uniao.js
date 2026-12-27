import { FUSOES } from '../dados/fusoes.js';

/** Os seis elementos de três fusões que não repetem nenhum, ou null. */
export function uniaoDe(estado) {
  const pares = Object.keys(estado.poderes).filter((id) => FUSOES[id]).map((id) => FUSOES[id].par);
  for (let a = 0; a < pares.length; a++) for (let b = a + 1; b < pares.length; b++) for (let c = b + 1; c < pares.length; c++) {
    const seis = [...pares[a], ...pares[b], ...pares[c]];
    if (new Set(seis).size === 6) return seis;
  }
  return null;
}

/** Aceitar esta carta completa os seis? */
export function completaUniao(estado, carta) {
  if (carta.tipo !== 'fusao' || uniaoDe(estado)) return false;
  const [a, b] = FUSOES[carta.id].par;
  const { [a]: _a, [b]: _b, ...resto } = estado.poderes;
  return Boolean(uniaoDe({ poderes: { ...resto, [carta.id]: 1 } }));
}
