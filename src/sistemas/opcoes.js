const CHAVE = 'acorde.opcoes'; // nome antigo do jogo, mantido para as opções salvas valerem
const PADRAO = { musica: 6, efeitos: 8, som: true, tremor: true, claroes: true, festa: true, numeros: true, tamanho: 1, contraste: 1 };

/** Preferências do jogador. Valores estranhos voltam ao padrão. */
export function lerOpcoes(guarda = globalThis.localStorage) {
  const o = { ...PADRAO };
  try {
    const lido = JSON.parse(guarda.getItem(CHAVE)) ?? {};
    for (const k of ['musica', 'efeitos']) if (Number.isInteger(lido[k]) && lido[k] >= 0 && lido[k] <= 10) o[k] = lido[k];
    if ([0, 1, 2].includes(lido.tamanho)) o.tamanho = lido.tamanho;
    if ([0, 1, 2, 3].includes(lido.contraste)) o.contraste = lido.contraste;
    for (const k of ['som', 'tremor', 'claroes', 'festa', 'numeros']) if (typeof lido[k] === 'boolean') o[k] = lido[k];
  } catch { /* sem preferências salvas: usa o padrão */ }
  return o;
}

export const opcoes = lerOpcoes();

export function mudarOpcao(chave, valor, guarda = globalThis.localStorage) {
  opcoes[chave] = valor;
  try { guarda.setItem(CHAVE, JSON.stringify(opcoes)); } catch { /* sem espaço ou bloqueado: vale só agora */ }
}
