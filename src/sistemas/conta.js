import { ESPECIAIS } from '../dados/especiais.js';
import { BLOCOS } from '../dados/andares/index.js';

/** A habilidade própria de cada herói. */
const DO_HEROI = Object.fromEntries(Object.entries(ESPECIAIS).filter(([, d]) => d.dono).map(([id, d]) => [d.dono, id]));

/** Esta subida venceu as Ruínas inteiras? Quem começa mais acima não passa por elas. */
const fezAsRuinas = (e) => (e?.comeco ?? 1) === 1 && e?.vencidos >= BLOCOS.ruinas.ate;

/** O que a partida conta para as conquistas. Fica no estado, então acompanha a subida guardada. */
export const contaNova = () => ({
  golpes: 0, golpesNoAndar: 0, // que tiraram vida
  esquivas: 0, esquivasNoAndar: 0,
  especiais: 0, // usos da habilidade
  esteUso: 0, melhorUso: 0, // quem caiu pela habilidade própria: neste uso e no melhor deles
  comGolpe: 0, // quem caiu pelo golpe corpo a corpo
  rajada: 0, // mais abates em RAJADA segundos
  intactos: 0, semEsquiva: 0, // andares vencidos assim, do começo à queda do guardião
  guardioes: {}, // id → 1, os que já caíram
  ruinasAos: 0, // segundos de subida quando o último guardião das Ruínas caiu
  luta: 0, // a vitória mais rápida sobre um guardião, em segundos
  baus: 0, fontes: 0, // Baús Selados abertos e Fontes escolhidas na escadaria
  vestidas: 0, // peças com que a subida começou
  fusaoAos: 0, // segundos de subida na primeira fusão
  parado: 0, // segundos sem se mover, ao todo
  elites: 0, cristais: 0, // derrubados e colhidos, para as missões da Guilda
  semGolpeDele: 0, // guardiões vencidos sem que eles acertassem você
});

/**
 * Uma subida guardada antes de existir a conta: o que ninguém contou não pode virar "não fez".
 * "antes" são os guardiões e a vitória que ela já tinha: as somas da vida inteira começaram com eles dentro.
 */
export const contaPerdida = (estado, pecas = []) => ({ ...contaNova(), antes: { chefes: estado?.chefes ?? 0, venceu: fezAsRuinas(estado) }, golpes: 999, golpesNoAndar: 999, esquivas: 999, esquivasNoAndar: 999, especiais: 999, fontes: 999, fusaoAos: 9999, parado: 9999, vestidas: pecas.length || 3 });

/** Guardiões que esta subida ainda tem para somar, e se ela traz uma vitória nas Ruínas. */
export const guardioesDe = (e) => Math.max(0, (e?.chefes ?? 0) - (e?.conta?.antes?.chefes ?? 0));
export const venceu = (e) => fezAsRuinas(e) && !e.conta?.antes?.venceu;

export const RAJADA = 3; // segundos

export function contarFerida(conta) { conta.golpes++; conta.golpesNoAndar++; }
export function contarEsquiva(conta) { conta.esquivas++; conta.esquivasNoAndar++; }
/** "volta": a Carga em Chamas que volta ao ponto de partida ainda é a mesma. */
export function contarUso(conta, volta = false) { conta.especiais++; if (!volta) conta.esteUso = 0; }

/** Alguém caiu. "fonte" é o que deu o último golpe; "horas" lembra os abates mais recentes. */
export function contarQueda(estado, fonte, horas) {
  const { conta, heroi, tempo } = estado;
  if (fonte === `golpe_${heroi}`) conta.comGolpe++;
  if (DO_HEROI[heroi] === fonte) conta.melhorUso = Math.max(conta.melhorUso, ++conta.esteUso);
  horas.push(tempo);
  while (horas[0] < tempo - RAJADA) horas.shift();
  conta.rajada = Math.max(conta.rajada, horas.length);
}

/** O guardião do andar caiu depois de "segundos" de luta. */
export function contarGuardiao({ conta, andar, tempo, feitos, comeco = 1 }, id, segundos) {
  conta.guardioes[id] = 1;
  if (andar === BLOCOS.ruinas.ate && comeco === 1) conta.ruinasAos = Math.max(1, Math.floor(tempo)); // como o relógio da tela
  if (!conta.golpesNoAndar) conta.intactos++;
  if (!conta.esquivasNoAndar) conta.semEsquiva++;
  if (feitos && !feitos.golpesDoChefe) conta.semGolpeDele++;
  conta.luta = Math.max(1, Math.min(conta.luta || Infinity, Math.ceil(segundos)));
}

export function contarAndarNovo(conta) { conta.golpesNoAndar = 0; conta.esquivasNoAndar = 0; }
