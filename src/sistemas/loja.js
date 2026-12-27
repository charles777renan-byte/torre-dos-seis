import { LOJA, CHANCES_DA_LOJA, MELHORIAS } from '../dados/loja.js';
import { MODELOS, RARIDADES, RARIDADE_MAXIMA, RARO, EXTRAS, LIMITE_DE_PECAS, SORTE_PROTEGIDA } from '../dados/equipamentos.js';
import { blocoDoAndar, chegouA, novaPeca, pecaDe } from './equipamentos.js';

// A loja salva: { vitrine: [{ modelo, raridade, extra, desconto, guardada, vendida: número da peça }], renovou: vezes, vista, conhece: Kuri já se apresentou, melhorias: { id: nível } }
// "p" é a coleção, onde ficam as moedas. "quem" é { heroi, livres, andar, bloco }: para quem a vitrine é montada. "bloco" é até onde a torre já abriu para ele.

export const lojaNova = () => ({ vitrine: [], renovou: 0, vista: false, conhece: false, melhorias: {} });

const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const aVenda = (id) => Object.hasOwn(MODELOS, id) && !MODELOS[id].fixa;

/** Lê a loja salva e descarta o que não faz sentido. */
export function lerLoja(lida) {
  const loja = lojaNova();
  if (!lida || typeof lida !== 'object') return loja;
  for (const [id, m] of Object.entries(MELHORIAS)) if (inteiro(lida.melhorias?.[id], 1, m.precos.length)) loja.melhorias[id] = lida.melhorias[id];
  let guardou = false;
  for (const q of Array.isArray(lida.vitrine) ? lida.vitrine : []) {
    if (!q || !aVenda(q.modelo) || !inteiro(q.raridade, 0, RARIDADE_MAXIMA) || loja.vitrine.length >= lugares(loja) || loja.vitrine.some((o) => o.modelo === q.modelo)) continue;
    const nova = { modelo: q.modelo, raridade: q.raridade, extra: RARIDADES[q.raridade].extra && Object.hasOwn(EXTRAS, q.extra ?? '') ? q.extra : null };
    if (q.desconto === true) nova.desconto = true;
    if (inteiro(q.vendida, 1, 1e9)) nova.vendida = q.vendida;
    else if (q.guardada === true && !guardou) { nova.guardada = true; guardou = true; }
    loja.vitrine.push(nova);
  }
  if (inteiro(lida.renovou, 0, 30)) loja.renovou = lida.renovou;
  loja.vista = lida.vista === true;
  loja.conhece = lida.conhece === true;
  return loja;
}

// ---------- Melhorias ----------

export const nivelDaMelhoria = (melhorias, id) => melhorias?.[id] ?? 0;
/** Quanto a melhoria soma hoje. */
export const ganhoDe = (melhorias, id) => nivelDaMelhoria(melhorias, id) * MELHORIAS[id].valor;
/** Preço do próximo nível, ou null se ela já está completa. */
export const custoDaMelhoria = (loja, id) => MELHORIAS[id].precos[nivelDaMelhoria(loja.melhorias, id)] ?? null;
/** Todas no máximo: para experimentar na sala de testes. */
export const melhoriasCompletas = () => Object.fromEntries(Object.entries(MELHORIAS).map(([id, m]) => [id, m.precos.length]));

export const lugares = (loja) => Math.min(LOJA.lugaresMaximos, LOJA.pecas + ganhoDe(loja.melhorias, 'prateleira'));
/** Escolhas sem nada Épico até o próximo chefe trazer um com certeza. */
export const sorteProtegida = (loja) => SORTE_PROTEGIDA - ganhoDe(loja.melhorias, 'faro');

/** Compra o próximo nível. Uma prateleira nova já chega com uma peça. */
export function comprarMelhoria(p, loja, id, quem, sorte = Math.random) {
  const custo = custoDaMelhoria(loja, id);
  if (custo === null || p.moedas < custo) return false;
  p.moedas -= custo;
  loja.melhorias[id] = nivelDaMelhoria(loja.melhorias, id) + 1;
  if (id === 'prateleira') completar(p, loja, quem, sorte);
  return true;
}

// ---------- A vitrine ----------

function sortearRaridade(tabela, sorte) {
  let alvo = sorte() * tabela.reduce((s, v) => s + v, 0);
  return Math.max(0, tabela.findIndex((v) => (alvo -= v) < 0));
}

/** Preenche os lugares vazios com modelos que ainda não estão à mostra. O primeiro é sempre de quem vai subir, de preferência um que falta. */
function completar(p, loja, { heroi, livres, andar, bloco = 1 }, sorte) {
  const tabela = CHANCES_DA_LOJA[blocoDoAndar(Math.max(1, andar)) - 1];
  const livre = Object.keys(MODELOS).filter((id) => aVenda(id) && chegouA(id, bloco) && (!MODELOS[id].dono || livres.includes(MODELOS[id].dono)) && !loja.vitrine.some((q) => q.modelo === id));
  const tirar = (lista) => { const id = lista[Math.floor(sorte() * lista.length)]; livre.splice(livre.indexOf(id), 1); return id; };
  const novas = [];
  while (loja.vitrine.length + novas.length < lugares(loja) && livre.length) {
    const doHeroi = loja.vitrine.some((q) => MODELOS[q.modelo].dono === heroi) || novas.length ? [] : livre.filter((id) => MODELOS[id].dono === heroi);
    const faltam = doHeroi.filter((id) => !p.pecas.some((q) => q.modelo === id));
    const { modelo, raridade, extra } = novaPeca({ pecas: [] }, tirar(faltam.length ? faltam : doHeroi.length ? doHeroi : livre), sortearRaridade(tabela, sorte), sorte);
    novas.push({ modelo, raridade, extra });
  }
  loja.vitrine.push(...novas);
  return novas;
}

/** Troca a vitrine inteira, menos a peça guardada. Sempre vem algo Raro ou melhor, e uma das novas sai mais barata. */
function trocarVitrine(p, loja, quem, sorte) {
  loja.vitrine = loja.vitrine.filter((q) => q.guardada && !q.vendida);
  const novas = completar(p, loja, quem, sorte);
  if (!novas.length) return;
  if (!novas.some((q) => q.raridade >= RARO)) {
    const q = novas[Math.floor(sorte() * novas.length)];
    Object.assign(q, { raridade: RARO, extra: novaPeca({ pecas: [] }, q.modelo, RARO, sorte).extra });
  }
  novas[Math.floor(sorte() * novas.length)].desconto = true;
}

/** Depois de uma subida: peças novas, e renovar volta ao preço de início. */
export function novaVitrine(p, loja, quem, sorte = Math.random) {
  trocarVitrine(p, loja, quem, sorte);
  loja.renovou = 0;
  loja.vista = false;
}

/** Quem abre a loja: na primeira visita, ela se enche. */
export function abrirLoja(p, loja, quem, sorte = Math.random) {
  if (!loja.vitrine.length) novaVitrine(p, loja, quem, sorte);
  Object.assign(loja, { vista: true, conhece: true });
  return true;
}

/** Preço com o desconto, em múltiplos de 5. */
export const precoDe = (q) => (q.desconto ? Math.round((LOJA.precos[q.raridade] * (1 - LOJA.desconto)) / 5) * 5 : LOJA.precos[q.raridade]);
export const precoDeRenovar = (loja) => LOJA.renovar * 2 ** loja.renovou;

/** O que impede a compra: 'vendida', 'cheia', 'moedas' ou null. */
export function impedimento(p, q) {
  if (!q || q.vendida) return 'vendida';
  if (p.pecas.length >= LIMITE_DE_PECAS) return 'cheia';
  return p.moedas < precoDe(q) ? 'moedas' : null;
}

/** Compra a peça do lugar "i". Devolve o número dela na coleção, ou 0. */
export function comprarPeca(p, loja, i) {
  const q = loja.vitrine[i];
  if (impedimento(p, q)) return 0;
  p.moedas -= precoDe(q);
  const { n } = novaPeca(p, q.modelo, q.raridade);
  pecaDe(p, n).extra = q.extra;
  q.vendida = n;
  delete q.guardada;
  return n;
}

/** É a mesma peça que a tela mostrou? Outra aba pode ter trocado a vitrine. */
export const mesmaPeca = (a, b) => Boolean(a && b) && ['modelo', 'raridade', 'extra', 'desconto', 'vendida'].every((k) => a[k] === b[k]);

/** A peça comprada neste lugar, se ela ainda está na coleção. */
export const compradaDe = (p, q) => { const x = q?.vendida && pecaDe(p, q.vendida); return x && x.modelo === q.modelo ? x : null; };

/** Guarda a peça para depois: ela não sai da vitrine. Só uma por vez; pedir de novo solta. Devolve 'guardou', 'soltou' ou false. */
export function guardarPeca(loja, i) {
  const q = loja.vitrine[i];
  if (!q || q.vendida) return false;
  const ja = q.guardada;
  for (const o of loja.vitrine) delete o.guardada;
  if (ja) return 'soltou';
  q.guardada = true;
  return 'guardou';
}

export function renovar(p, loja, quem, sorte = Math.random) {
  const custo = precoDeRenovar(loja);
  if (p.moedas < custo) return false;
  p.moedas -= custo;
  trocarVitrine(p, loja, quem, sorte);
  loja.renovou++;
  return true;
}

/** Vale a pena abrir a loja? Sim, se ela mudou desde a última visita e dá para levar algo. */
export function temNaLoja(p, loja) {
  if (loja.vista) return false;
  const cheia = p.pecas.length >= LIMITE_DE_PECAS;
  const precos = [...(cheia ? [] : loja.vitrine.length ? loja.vitrine.filter((q) => !q.vendida).map(precoDe) : [LOJA.precos[0]]), ...Object.keys(MELHORIAS).map((id) => custoDaMelhoria(loja, id)).filter(Boolean)];
  return precos.some((v) => p.moedas >= v);
}
