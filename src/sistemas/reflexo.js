import { PODERES } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';

/** Os elementos que O Reflexo copia, do que mais feriu ao que menos feriu. Uma fusão conta metade para cada elemento do par. */
export function elementosDoReflexo(estado, maximo = 4) {
  const soma = {};
  const contar = (id, valor) => {
    const partes = FUSOES[id]?.par ?? (PODERES[id] ? [id] : []); // emblemas, relíquias e especiais não são magia
    if (valor > 0) for (const e of partes) soma[e] = (soma[e] ?? 0) + valor / partes.length;
  };
  for (const [id, dano] of Object.entries(estado.danoPorPoder ?? {})) contar(id, dano);
  // Sem dano ainda, ele olha o que você carrega.
  if (!Object.keys(soma).length) for (const [id, nivel] of Object.entries(estado.poderes ?? {})) contar(id, nivel);
  return Object.keys(soma).sort((a, b) => soma[b] - soma[a]).slice(0, maximo);
}
