// Sorteia, confere e paga as missões da Guilda. O que cada uma pede está em dados/missoes.js.
import { MISSOES, PREMIO, PRIMEIRAS, POR_SUBIDA } from '../dados/missoes.js';

/** Só ids de verdade, sem repetir. */
const limpar = (ids) => [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => typeof id === 'string' && Object.hasOwn(MISSOES, id)).slice(0, POR_SUBIDA);

// ---------- O pergaminho salvo ----------

/** As três da próxima subida. */
export const missoesNovas = () => ({ ids: [...PRIMEIRAS] });

export function lerMissoes(lidas) {
  const ids = limpar(lidas?.ids);
  return ids.length === POR_SUBIDA ? { ids } : missoesNovas();
}

/** Um pergaminho novo: uma missão de fusão e duas de estilo, nenhuma das que acabaram de sair. */
export function trocarMissoes(p, sorte = Math.random) {
  const antes = p.missoes.ids;
  const tirar = (grupo, quantas) => {
    const saco = Object.values(MISSOES).filter((m) => m.grupo === grupo && !antes.includes(m.id) && (!m.pode || m.pode(p)));
    return Array.from({ length: quantas }, () => saco.splice(Math.floor(sorte() * saco.length), 1)[0].id);
  };
  p.missoes = { ids: [...tirar('fusao', 1), ...tirar('estilo', POR_SUBIDA - 1)] };
}

// ---------- Na subida ----------

/** O que a subida leva: as três do pergaminho e as que já saíram. Na sala de testes e nas medições não há nenhuma. */
export const levarMissoes = (ids = []) => ({ ids: limpar(ids), feitas: [] });

/** Uma subida guardada antes das missões, ou estragada, segue sem elas. */
export function voltarMissoes(lidas) {
  const { ids } = levarMissoes(lidas?.ids);
  return { ids, feitas: limpar(lidas?.feitas).filter((id) => ids.includes(id)) };
}

function contar(m, estado) {
  let n = 0;
  try { n = Number(m.conta(estado)) || 0; } catch { /* uma subida estragada não conta, mas também não trava o jogo */ }
  return Math.max(0, Math.min(m.total, Math.floor(n)));
}

/** As três desta subida, com quanto já foi feito. A que saiu continua feita, mesmo que a conta desça depois. */
export const missoesDe = (estado) => estado.missoes.ids.map((id) => {
  const m = MISSOES[id];
  const cumprida = estado.missoes.feitas.includes(id);
  return { ...m, cumprida, feito: cumprida ? m.total : contar(m, estado) };
});

/** Marca as que acabaram de sair e devolve os ids delas. */
export function conferirMissoes(estado) {
  const novas = missoesDe(estado).filter((m) => !m.cumprida && m.feito >= m.total).map((m) => m.id);
  estado.missoes.feitas.push(...novas);
  return novas;
}

/** Moedas das cumpridas. Elas não entram nas porcentagens do bolso, dos pactos nem da Provação. */
export const moedasDasMissoes = (estado) => voltarMissoes(estado.missoes).feitas.length * PREMIO;
