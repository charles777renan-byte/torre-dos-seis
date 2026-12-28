import { doDia } from './dia.js';
import { PACTOS, LIMITE_DE_PACTOS, MOEDAS_POR_PACTO } from '../dados/pactos.js';

export const pactosFeitos = (estado) => Object.keys(estado.pactos ?? {}).length;
export const podePactuar = (estado) => pactosFeitos(estado) < LIMITE_DE_PACTOS;

/** Ele já pode sair? Os de Vesna esperam ela voltar para a Vila. */
export const pactoSolto = (estado, id) => !PACTOS[id].morador || Boolean(estado.vila?.moradores[PACTOS[id].morador]);

/** Os dois que o altar mostra: nenhum que já esteja com você. */
export function sortearPactos(estado, sorte = Math.random) {
  const livres = Object.keys(PACTOS).filter((id) => !estado.pactos[id] && pactoSolto(estado, id));
  const saem = [];
  while (saem.length < 2 && livres.length) saem.push(livres.splice(Math.floor(sorte() * livres.length), 1)[0]);
  return saem.map((id) => ({ tipo: 'pacto', id, nivel: 0 }));
}

export function aceitarPacto(estado, id) {
  if (!podePactuar(estado) || estado.pactos[id]) return false;
  estado.pactos[id] = 1;
  return true;
}

/** Soma de um número entre os pactos aceitos e as regras do Andar do Dia: 0 se nenhum mexe nele. */
export const doPacto = (estado, campo) => { let v = estado.dia ? doDia(estado, campo) : 0; for (const id in estado.pactos) v += PACTOS[id][campo] ?? 0; return v; };

/** Quanto os cristais rendem a mais, somando peças e pactos. */
export const manaExtra = (estado) => estado.equipamento.mana + doPacto(estado, 'mana');

/** Por quanto toda cura é multiplicada. */
export const parteDaCura = (estado) => Math.max(0.25, 1 - doPacto(estado, 'cura'));

/** Parte a mais das moedas da subida. */
export const moedasDosPactos = (estado) => Math.min(LIMITE_DE_PACTOS, pactosFeitos(estado)) * MOEDAS_POR_PACTO;
