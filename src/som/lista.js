import { SONS, variacoes } from '../dados/sons.js';

const ANTES = ['menu', 'confirmar', 'carta', 'reliquia'];

/** Pares [som, variação]: primeiro os das telas, depois um de cada, por fim as variações. */
export function listaDeTrabalho() {
  const nomes = [...ANTES, ...Object.keys(SONS).filter((n) => !ANTES.includes(n))];
  const lista = [];
  for (let k = 0; k < 8; k++) for (const nome of nomes) if (k < variacoes(SONS[nome])) lista.push([nome, k]);
  return lista;
}
