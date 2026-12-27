/** serie('a_', 3) → a_0, a_1, a_2 */
export const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);

/** Nomes dos quadros de um inimigo: passo, ataque, morte e a versão erguida pelo Séquito. */
export const visual = (id, anda, ataque = 0) => ({
  som: id,
  quadros: serie(`${id}_`, anda), ataque: serie(`${id}_a`, ataque), morte: serie(`${id}_m`, 4), sombra: serie(`${id}_s`, anda / 2),
});
