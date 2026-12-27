// Conta, entrega e anuncia as conquistas. O que cada uma pede está em dados/conquistas.js.
import { CONQUISTAS } from '../dados/conquistas.js';
import { contaPerdida, guardioesDe, venceu } from './conta.js';
import { HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';

const MAXIMO = 1e9;
const PRONTA = 1; // conquistada, com o prêmio esperando
const RECEBIDA = 2;
const inteiro = (v) => (Number.isFinite(v) && v > 0 ? Math.min(MAXIMO, Math.floor(v)) : 0);

// ---------- O que fica salvo ----------

/** feitas: { id: 1 pronta, 2 recebida }. marcas: o melhor de uma subida só, para as que ainda faltam. */
export const conquistasNovas = () => ({ feitas: {}, marcas: {} });
/** Somas da vida inteira. */
export const vidaNova = () => ({ abates: 0, chefes: 0, subidas: 0, forjas: 0, compras: 0, golpes: {}, vitorias: {} });

export function lerConquistas(lidas) {
  const c = conquistasNovas();
  for (const id of Object.keys(CONQUISTAS)) {
    const f = lidas?.feitas?.[id];
    if (f === PRONTA || f === RECEBIDA) c.feitas[id] = f;
    else if (inteiro(lidas?.marcas?.[id])) c.marcas[id] = Math.min(CONQUISTAS[id].total, inteiro(lidas.marcas[id]));
  }
  return c;
}

/** Quem já jogava não começa do zero: o que os recordes e os andares provam entra na soma. "p" é o progresso já lido. */
export function lerVida(lida, p) {
  const v = vidaNova();
  if (!lida) {
    const venceu = p.blocos.ruinas !== undefined;
    return { ...v, abates: p.recordes.abates, chefes: Object.keys(p.andares).length, subidas: Object.values(p.especiais).reduce((s, n) => s + n, 0), vitorias: venceu ? { [HEROI_PADRAO]: 1 } : {} };
  }
  for (const k of ['abates', 'chefes', 'subidas', 'forjas', 'compras']) v[k] = inteiro(lida[k]);
  for (const k of ['golpes', 'vitorias']) for (const id of JOGAVEIS) if (inteiro(lida[k]?.[id])) v[k][id] = inteiro(lida[k][id]);
  return v;
}

/** A subida terminou: o que ela fez entra nas somas. "ja" é o que ela já tinha somado, se foi encerrada antes em outra aba. Devolve o que ela fez ao todo. */
export function somarSubida(p, estado, ja = null) {
  if (!estado.conta) estado = { ...estado, conta: contaPerdida(estado) };
  const { vida } = p;
  const { heroi, conta } = estado;
  const mais = (onde, k, n) => { onde[k] = Math.min(MAXIMO, (onde[k] ?? 0) + inteiro(n)); };
  const fez = { abates: inteiro(estado.abates), chefes: inteiro(guardioesDe(estado)), comGolpe: inteiro(conta.comGolpe), vitorias: venceu(estado) ? 1 : 0 };
  const falta = (k) => fez[k] - (ja?.[k] ?? 0);
  mais(vida, 'abates', falta('abates'));
  mais(vida, 'chefes', falta('chefes'));
  mais(vida, 'subidas', ja ? 0 : 1);
  if (!JOGAVEIS.includes(heroi)) return fez;
  mais(vida.golpes, heroi, falta('comGolpe'));
  if (falta('vitorias') > 0) mais(vida.vitorias, heroi, 1);
  return fez;
}

/** As somas sem o que esta subida já pôs nelas: quem mede junta a subida inteira outra vez. */
export function descontarSubida(vida, heroi, ja) {
  const menos = (a, b) => Math.max(0, (a ?? 0) - b);
  return {
    ...vida, abates: menos(vida.abates, ja.abates), chefes: menos(vida.chefes, ja.chefes), subidas: menos(vida.subidas, 1),
    golpes: { ...vida.golpes, [heroi]: menos(vida.golpes[heroi], ja.comGolpe) }, vitorias: { ...vida.vitorias, [heroi]: menos(vida.vitorias[heroi], ja.vitorias) },
  };
}

// ---------- Contar ----------

/** Até onde esta conquista chegou, de 0 a "total". "e" é a subida de agora, se houver; "vitoria" é o bloco que acabou de ser vencido: 'ruinas' (ou true) ou 'geleiras'. */
export function medir(c, p, e = null, vitoria = false) {
  if (p.conquistas.feitas[c.id]) return c.total;
  // Uma subida guardada e estragada não conta, mas também não pode travar o jogo.
  const contar = (fn) => { try { return Number(fn()) || 0; } catch { return 0; } };
  const agora = e && c.subida && (!c.vencendo || c.vencendo === (vitoria === true ? 'ruinas' : vitoria)) ? contar(() => c.subida(e)) : 0;
  return Math.min(c.total, Math.floor(Math.max(c.sempre ? contar(() => c.sempre(p, e)) : 0, agora, p.conquistas.marcas[c.id] ?? 0)));
}

/** Marca as que acabaram de sair e devolve os ids delas. As que faltam guardam a melhor marca. */
export function conferir(p, e = null, vitoria = false) {
  const novas = [];
  const { feitas, marcas } = p.conquistas;
  if (e && !e.conta) e = { ...e, conta: contaPerdida(e) };
  for (const c of Object.values(CONQUISTAS)) {
    if (feitas[c.id]) continue;
    const n = medir(c, p, e, vitoria);
    if (n >= c.total) { feitas[c.id] = PRONTA; delete marcas[c.id]; novas.push(c.id); }
    else if (c.subida && !c.sempre && n > 0) marcas[c.id] = n;
  }
  return novas;
}

// ---------- Receber ----------

export const estaPronta = (p, id) => p.conquistas.feitas[id] === PRONTA;
export const foiRecebida = (p, id) => p.conquistas.feitas[id] === RECEBIDA;
export const prontas = (p) => Object.keys(CONQUISTAS).filter((id) => estaPronta(p, id));
export const quantasFeitas = (p) => Object.keys(p.conquistas.feitas).length;
/** Moedas que estas conquistas pagam. As skins não entram na conta. */
export const moedasDe = (ids) => ids.reduce((s, id) => s + (CONQUISTAS[id].premio.skin ? 0 : CONQUISTAS[id].premio), 0);

/** Entrega os prêmios das que estão prontas. Devolve os ids recebidos. */
export function receberPremios(p, ids, maximo) {
  const certos = ids.filter((id) => estaPronta(p, id));
  for (const id of certos) p.conquistas.feitas[id] = RECEBIDA;
  p.colecao.moedas = Math.min(maximo, p.colecao.moedas + moedasDe(certos));
  return certos;
}

/** As que faltam e estão mais perto, para a tela de início e a de fim. Empate: primeiro a mais simples. */
export function maisPerto(p, quantas = 2) {
  const valor = (c) => (c.premio.skin ? Infinity : c.premio);
  return Object.values(CONQUISTAS).filter((c) => !p.conquistas.feitas[c.id] && (!c.heroi || c.heroi === HEROI_PADRAO || p.herois[c.heroi]))
    .map((c) => ({ ...c, feito: medir(c, p) }))
    .sort((a, b) => b.feito / b.total - a.feito / a.total || valor(a) - valor(b)).slice(0, quantas);
}

// ---------- Anunciar ----------

let ouvinte = null;
let atendida = false; // alguém já está mostrando a fila, ou a caminho
const fila = [];
/** Quem mostra os avisos. "fn" é chamada uma vez; ela tira da fila com proximoAviso() e, ao fechar, chama largarAvisos(). */
export function aoConquistar(fn) { ouvinte = fn; atendida = false; calarAvisos(); }
export function anunciar(ids) {
  if (!ids.length || !ouvinte) return;
  fila.push(...ids);
  chamar();
}
function chamar() {
  if (atendida || !fila.length) return;
  atendida = true;
  ouvinte?.();
}
/** O próximo, ou null quando acabou. */
export const proximoAviso = () => fila.shift() ?? null;
/** Quem mostrava fechou. O que chegou nesse meio tempo chama de novo. */
export function largarAvisos() { atendida = false; chamar(); }
export const avisosNaFila = () => fila.length;
/** Tira da fila tudo o que espera, para um aviso só. Devolve quantos eram. */
export const juntarAvisos = () => fila.splice(0).length;
/** Esquece os avisos. Quem chama também fecha a cena que os mostra. */
export function calarAvisos() { fila.length = 0; }
