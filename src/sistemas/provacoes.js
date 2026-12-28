import { daTorreNoDia } from './dia.js';
import { MOEDAS_POR_PROVACAO, PROVACOES } from '../dados/provacoes.js';
import { BLOCOS } from '../dados/andares/index.js';

// Na vila salva: provacoes: { venceu: { bloco: a mais alta vencida nele }, escolhe: { bloco: a que vale ao começar nele } }
// "p" é o progresso inteiro. Na subida, só importa estado.provacao, que é a escolhida quando ela começou.

export const PROVACAO_MAXIMA = PROVACOES.length;
const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export const provacoesNovas = () => ({ venceu: {}, escolhe: {} });

/** Lê o que está salvo e descarta o que não faz sentido. */
export function lerProvacoes(lidas) {
  const q = provacoesNovas();
  for (const k of ['venceu', 'escolhe']) for (const bloco of Object.keys(BLOCOS)) if (inteiro(lidas?.[k]?.[bloco], 1, PROVACAO_MAXIMA)) q[k][bloco] = lidas[k][bloco];
  return q;
}

/** Até que Provação dá para escolher neste bloco. Sem Orin, ou sem ter vencido o bloco nenhuma vez, nenhuma. */
export function liberadas(p, bloco) {
  if (!p.vila.moradores.orin || !Object.hasOwn(p.blocos, bloco)) return 0;
  return Math.min(PROVACAO_MAXIMA, (p.vila.provacoes.venceu[bloco] ?? 0) + 1);
}

/** A que vale numa subida que comece neste bloco. 0 é sem Provação. */
export const escolhida = (p, bloco) => Math.min(liberadas(p, bloco), p.vila.provacoes.escolhe[bloco] ?? 0);

/** O bloco de um andar, ou o primeiro. */
export const blocoDoComeco = (comeco) => Object.keys(BLOCOS).find((id) => BLOCOS[id].de <= comeco && comeco <= BLOCOS[id].ate) ?? 'ruinas';
export const provacaoDoComeco = (p, comeco) => escolhida(p, blocoDoComeco(comeco));

/** Liga esta Provação para as subidas que começam neste bloco; 0 desliga. Devolve se mudou. */
export function escolherProvacao(p, bloco, n) {
  if (!inteiro(n, 0, liberadas(p, bloco)) || n === escolhida(p, bloco)) return false;
  if (n) p.vila.provacoes.escolhe[bloco] = n; else delete p.vila.provacoes.escolhe[bloco];
  return true;
}

/** O bloco foi vencido nesta Provação. Devolve se isto é novo. */
export function vencerProvacao(p, bloco, n) {
  if (!Object.hasOwn(BLOCOS, bloco) || !inteiro(n, 1, PROVACAO_MAXIMA) || n <= (p.vila.provacoes.venceu[bloco] ?? 0)) return false;
  p.vila.provacoes.venceu[bloco] = n;
  return true;
}

// ---------- Na luta ----------

const nivel = (estado) => estado?.provacao ?? 0;
/** O valor de uma regra, se ela já vale nesta subida; senão, "sem". O Andar do Dia não tem Provação: as dele entram no lugar. */
const regra = (estado, campo, sem) => { if (estado?.dia) return daTorreNoDia(estado, campo, sem); const i = PROVACOES.findIndex((d) => campo in d); return nivel(estado) > i ? PROVACOES[i][campo] : sem; };

export const vidaNaProvacao = (estado) => regra(estado, 'vida', 1);
export const pressaNaProvacao = (estado) => regra(estado, 'velocidade', 1);
export const fonteNaProvacao = (estado) => regra(estado, 'fonte', 1);
export const eventoNaProvacao = (estado, sempre) => regra(estado, 'evento', sempre);
export const moedasDaProvacao = (estado) => Math.min(PROVACAO_MAXIMA, Math.max(0, Number.isInteger(nivel(estado)) ? nivel(estado) : 0)) * MOEDAS_POR_PROVACAO;

/** Os segundos em que vêm elites: os do andar e, com a regra ligada, os de Orin. */
export function elitesNaProvacao(estado, doAndar) {
  const dele = regra(estado, 'elites', []);
  const { folga } = PROVACOES.find((d) => d.elites);
  return [...doAndar, ...dele.filter((t) => !doAndar.some((o) => Math.abs(o - t) < folga))].sort((a, b) => a - b);
}
