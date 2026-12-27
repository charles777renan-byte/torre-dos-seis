import { PRATOS } from '../dados/vila.js';

/** Energia necessária para sair do nível n. */
export function energiaParaSubir(n) {
  return Math.round(5 + 4 * (n - 1) + 0.6 * (n - 1) ** 1.8);
}

/** O que falta encher neste nível. O Mingau de Cristal corta os primeiros. */
export function manaDoNivel({ nivel, vila }) {
  const { niveis, parte } = PRATOS.mingau;
  return energiaParaSubir(nivel) * (vila?.prato === 'mingau' && nivel <= niveis ? parte : 1);
}

/** Soma energia ao estado e devolve quantos níveis subiu. */
export function ganharEnergia(estado, valor) {
  estado.energia += valor;
  let subiu = 0;
  while (estado.energia >= manaDoNivel(estado)) {
    estado.energia -= manaDoNivel(estado);
    estado.nivel++;
    subiu++;
  }
  return subiu;
}
