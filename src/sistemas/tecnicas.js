import { NIVEIS_DE_TECNICA, NIVEL_DO_DONO, NIVEL_MAX_TECNICA, PASSO_DA_TECNICA, TECNICAS } from '../dados/tecnicas.js';
import { FUSOES } from '../dados/fusoes.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { PODERES } from '../dados/poderes.js';

/** Quantas técnicas já dá para escolher e ainda não foram escolhidas. */
export const tecnicasDevidas = (estado) => Math.min(Object.keys(TECNICAS).length, NIVEIS_DE_TECNICA.filter((n) => estado.nivel >= n).length) - Object.keys(estado.tecnicas).length;

/** Nível que a técnica teria se fosse aprendida agora. */
export const nivelAoAprender = (estado, id) => (TECNICAS[id].dono === estado.heroi ? NIVEL_DO_DONO : 1);

/** Guarda com que nível ela veio e em que nível do herói: o resto ela cresce sozinha. */
export function aprenderTecnica(estado, id, nivel = nivelAoAprender(estado, id)) { estado.tecnicas[id] = { nivel, desde: estado.nivel }; }

/** O nível de agora, ou 0 se ela não está com você. */
export function nivelDaTecnica(estado, id) {
  const t = estado.tecnicas[id];
  if (!t) return 0;
  return Math.max(1, Math.min(NIVEL_MAX_TECNICA, t.nivel + Math.floor((estado.nivel - t.desde) / PASSO_DA_TECNICA)));
}

/** Em que nível do herói ela sobe de novo, ou null no máximo. */
export function proximoNivelDaTecnica(estado, id) {
  if (nivelDaTecnica(estado, id) >= NIVEL_MAX_TECNICA) return null;
  const { desde } = estado.tecnicas[id];
  return desde + PASSO_DA_TECNICA * (Math.floor((estado.nivel - desde) / PASSO_DA_TECNICA) + 1);
}

/** Os elementos das suas magias. Uma fusão conta pelos dois que a formaram. */
export const elementosDaBuild = (estado) => new Set(Object.keys(estado.poderes).flatMap((id) => FUSOES[id]?.par ?? [id]));

/** O elemento já chegou ao máximo: pela magia ou por uma fusão, que só sai com as duas magias prontas. */
export const elementoNoMaximo = (estado, magia) => (estado.poderes[magia] ?? 0) >= NIVEL_MAX_PODER || Object.keys(estado.poderes).some((id) => FUSOES[id]?.par.includes(magia));

/** A técnica está na forma final. */
export const formaFinal = (estado, id) => nivelDaTecnica(estado, id) >= NIVEL_MAX_TECNICA && elementoNoMaximo(estado, TECNICAS[id].magia);

/** Como chegar à forma final, em uma frase. Com um estado, diz só o que ainda falta. */
export function caminhoDaForma(id, estado = null) {
  const t = TECNICAS[id];
  const falta = [
    !(estado && nivelDaTecnica(estado, id) >= NIVEL_MAX_TECNICA) && `a técnica no nível ${NIVEL_MAX_TECNICA}`,
    !(estado && elementoNoMaximo(estado, t.magia)) && `${PODERES[t.magia].elemento} no máximo`,
  ].filter(Boolean);
  return `Forma final, com ${falta.join(' e ')}: ${t.final.nome}.`;
}

/** Três que você ainda não tem. Uma do herói sempre vem, enquanto ele não aprende as duas. */
export function sortearTecnicas(estado, sorte = Math.random) {
  const livres = Object.keys(TECNICAS).filter((id) => !estado.tecnicas[id]);
  const minhas = livres.filter((id) => TECNICAS[id].dono === estado.heroi);
  const minha = minhas.length ? [minhas[Math.floor(sorte() * minhas.length)]] : [];
  const resto = livres.filter((id) => !minha.includes(id));
  const escolhidas = [...minha];
  while (escolhidas.length < 3 && resto.length) escolhidas.push(...resto.splice(Math.floor(sorte() * resto.length), 1));
  return escolhidas.map((id) => ({ tipo: 'tecnica', id, nivel: nivelAoAprender(estado, id) }));
}
