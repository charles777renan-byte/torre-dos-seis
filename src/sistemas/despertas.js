// As provas das fusões e as formas que elas acordam. Tudo puro: quem desenha e quem luta só pergunta.
import { DESPERTAS } from '../dados/despertas.js';
import { FUSOES, NIVEL_MAX_FUSAO } from '../dados/fusoes.js';

export const desperta = (estado, id) => Boolean(estado.despertas?.[id]);

/** Verdadeiro se a fusão está no máximo e ainda dorme. */
const emProva = (estado, id) => Object.hasOwn(DESPERTAS, id) && (estado.poderes[id] ?? 0) >= NIVEL_MAX_FUSAO && !desperta(estado, id);

/** A prova desta fusão agora: { feito, meta, texto, curto, conta }, ou null se não há. */
export function provaDe(estado, id) {
  if (!emProva(estado, id)) return null;
  const { prova } = DESPERTAS[id];
  const feito = Math.floor(estado.provas?.[id] ?? 0);
  return { ...prova, feito, conta: `${feito} de ${prova.meta}${prova.sufixo ?? ''}` };
}

/** De 0 a 1, para as barrinhas. */
export const parteDaProva = (estado, id) => (emProva(estado, id) ? Math.min(1, (estado.provas?.[id] ?? 0) / DESPERTAS[id].prova.meta) : 0);

/** Anota na prova. "melhor" é por prova: ou soma, ou fica o maior valor de um momento só. Devolve true quando a fusão desperta. */
export function contarProva(estado, id, quanto) {
  if (!emProva(estado, id) || !(quanto > 0)) return false;
  const { meta, melhor } = DESPERTAS[id].prova;
  const antes = estado.provas[id] ?? 0;
  estado.provas[id] = Math.min(meta, melhor ? Math.max(antes, quanto) : antes + quanto);
  if (estado.provas[id] < meta) return false;
  estado.despertas[id] = 1;
  return true;
}

/** Nome, cor e resumo que valem agora: os da forma, se ela acordou. */
export function comForma(estado, id, dados) {
  if (!desperta(estado, id)) return dados;
  const { nome, cor, resumo } = DESPERTAS[id];
  return { ...dados, nome, cor, resumo };
}

/** Acerta o que veio de um salvamento: só fusões que você tem, no máximo, com números possíveis. */
export function lerDespertas(e, antigo) {
  const vale = (id) => Object.hasOwn(DESPERTAS, id) && (e.poderes[id] ?? 0) >= NIVEL_MAX_FUSAO;
  const pares = (grupo) => Object.entries(grupo && typeof grupo === 'object' ? grupo : {}).filter(([id]) => vale(id));
  e.despertas = Object.fromEntries(pares(antigo.despertas).filter(([, n]) => n === 1));
  // Uma meta que baixou não apaga o que já estava feito: quem passou da nova desperta no próximo avanço. Mais que o triplo já é número estragado.
  const daProva = pares(antigo.provas).filter(([id, n]) => Number.isFinite(n) && n >= 0 && n <= DESPERTAS[id].prova.meta * 3);
  e.provas = Object.fromEntries(daProva.map(([id, n]) => [id, Math.min(n, DESPERTAS[id].prova.meta)]));
}

/** Sala de testes: 1, 2, 3, desperta e fora. Devolve true se a fusão acabou de despertar. */
export function despertarNaSala(estado, id) {
  if (!Object.hasOwn(DESPERTAS, id) || estado.poderes[id] !== NIVEL_MAX_FUSAO || desperta(estado, id)) return false;
  estado.despertas = { ...estado.despertas, [id]: 1 };
  return true;
}
