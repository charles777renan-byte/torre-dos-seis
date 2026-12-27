import { SKINS } from '../dados/skins.js';
import { foiRecebida } from './conquistas.js';

// Na coleção salva: skins: { id: 1 } são as compradas; veste: { heroi: id } é a que cada um usa. As de conquista não
// precisam ser guardadas: quem recebeu o prêmio tem a skin, mesmo que tenha sido antes de as skins existirem.
// "p" é o progresso inteiro; "c", só a coleção.

export const temSkin = (p, id) => Boolean(p.colecao.skins[id]) || Boolean(SKINS[id].conquista) && foiRecebida(p, SKINS[id].conquista);
/** A skin que o herói usa, ou null para a roupa de sempre. */
export const skinVestida = (p, heroi) => p.colecao.veste[heroi] ?? null;

/** Põe na coleção o que foi salvo de skins e descarta o que não faz sentido. Vem depois de as conquistas serem lidas.
 *  Uma skin de conquista só passa solta com "ensaio", a gaveta da sala de testes. */
export function lerSkins(lida, p, ensaio = false) {
  Object.assign(p.colecao, { skins: {}, veste: {} });
  for (const id of Object.keys(SKINS)) if (lida?.skins?.[id] === 1 && (SKINS[id].preco || ensaio)) p.colecao.skins[id] = 1;
  for (const [heroi, id] of Object.entries(lida?.veste ?? {})) if (typeof id === 'string' && Object.hasOwn(SKINS, id) && SKINS[id].heroi === heroi && temSkin(p, id)) p.colecao.veste[heroi] = id;
}

/** O que impede a compra: 'conquista', 'sua', 'moedas' ou null. */
export function impedimentoDaSkin(p, id) {
  if (temSkin(p, id)) return 'sua';
  if (!SKINS[id].preco) return 'conquista';
  return p.colecao.moedas < SKINS[id].preco ? 'moedas' : null;
}

/** Compra e já veste. Recebe só a coleção, porque uma skin de conquista nunca se compra. */
export function comprarSkin(c, id) {
  const { preco, heroi } = SKINS[id];
  if (!preco || c.skins[id] || c.moedas < preco) return false;
  c.moedas -= preco;
  c.skins[id] = 1;
  c.veste[heroi] = id;
  return true;
}

/** Veste uma skin que você tem; sem "id", volta à roupa de sempre. */
export function vestirSkin(p, heroi, id) {
  if (id && (SKINS[id]?.heroi !== heroi || !temSkin(p, id))) return false;
  if (id) p.colecao.veste[heroi] = id;
  else delete p.colecao.veste[heroi];
  return true;
}
