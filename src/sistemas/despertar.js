import { DESPERTAR } from '../dados/despertar.js';

export const despertarNovo = () => ({ pontos: 0, custo: DESPERTAR.custo, ativo: 0, dura: DESPERTAR.duracao, exaustao: 0, usos: 0 });

/** A barra não enche enquanto Asahi está desperta. */
export function pontuar(d, tipo) {
  if (d.ativo <= 0) d.pontos = Math.min(d.custo, d.pontos + DESPERTAR.pontos[tipo]);
}

export const pronto = (d) => d.ativo <= 0 && d.pontos >= d.custo;

/** "extra" são segundos a mais, dados pelo manto; "base", os de um Despertar comum ou da União dos Seis. "dura" lembra o tempo inteiro deste uso, para a barra. */
export function ativar(d, extra = 0, base = DESPERTAR.duracao) {
  if (!pronto(d)) return false;
  const dura = base + Math.min(DESPERTAR.extraMaximo, extra);
  Object.assign(d, { pontos: 0, custo: d.custo + DESPERTAR.custoExtra, ativo: dura, dura, exaustao: 0, usos: d.usos + 1 });
  return true;
}

/** Devolve true no instante em que o Despertar acaba. "cansa": por quanto a exaustão é multiplicada. */
export function avancarDespertar(d, dt, cansa = 1) {
  if (d.ativo > 0) {
    d.ativo = Math.max(0, d.ativo - dt);
    if (d.ativo > 0) return false;
    d.exaustao = DESPERTAR.exaustao * cansa;
    return true;
  }
  d.exaustao = Math.max(0, d.exaustao - dt);
  return false;
}

/** Atributos do instante: Despertar, exaustão e zonas de silêncio, escritos em "saida". */
export function atributosDoInstante(base, d, enredada, saida = {}) {
  Object.assign(saida, base);
  if (d.ativo > 0) {
    saida.dano *= DESPERTAR.dano;
    saida.velocidade *= DESPERTAR.velocidade;
    saida.recarga *= DESPERTAR.recarga;
  } else if (d.exaustao > 0) saida.velocidade *= DESPERTAR.velocidadeExausta;
  if (enredada) saida.recarga *= 2;
  return saida;
}

/** Elemento ou fusão que mais causou dano entre os que Asahi tem agora. */
export function poderDominante(estado) {
  const ids = Object.keys(estado.poderes);
  return ids.sort((a, b) => (estado.danoPorPoder[b] ?? 0) - (estado.danoPorPoder[a] ?? 0))[0] ?? null;
}
