import { MORADORES, PRATOS, PRIMEIRO_PRATO, PRONTOS, TRAJES_POR_HEROI } from '../dados/vila.js';
import { ESPACOS, MODELOS } from '../dados/equipamentos.js';
import { ESPECIAIS, especialDe } from '../dados/especiais.js';
import { SKINS } from '../dados/skins.js';
import { ANDARES } from '../dados/andares/index.js';
import { ELEMENTOS } from '../dados/poderes.js';
import { lerProvacoes, provacoesNovas } from './provacoes.js';
import { equipadas, pecaDe, podeVestir } from './equipamentos.js';
import { skinVestida, temSkin, vestirSkin } from './skins.js';

// A vila salva: { objetos: { morador: quantos você achou }, moradores: { quem voltou: 1 }, prato, trajes: { herói: [traje ou null] },
// expedicao: ver expedicoes.js, provacoes: ver provacoes.js, primeira: a magia pedida ao Arquimago ou null,
// ultima: { id da subida, andares em que o objeto dela já foi pego }, vista: quantas casas prontas você já viu }
// "p" é o progresso inteiro: a reforma gasta moedas da coleção, e o traje mexe na coleção, na habilidade e na skin.

export const vilaNova = () => ({ objetos: {}, moradores: {}, prato: null, trajes: {}, expedicao: null, provacoes: provacoesNovas(), primeira: null, ultima: null });

const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

/** Lê a vila salva e descarta o que não faz sentido. */
export function lerVila(lida) {
  const v = vilaNova();
  if (!lida || typeof lida !== 'object') return v;
  for (const id of PRONTOS) {
    if (lida.moradores?.[id]) v.moradores[id] = 1;
    const n = v.moradores[id] ? MORADORES[id].pede : lida.objetos?.[id];
    if (inteiro(n, 1, 99)) v.objetos[id] = Math.min(MORADORES[id].pede, n);
  }
  if (v.moradores.berta) v.prato = Object.hasOwn(PRATOS, lida.prato ?? '') ? lida.prato : PRIMEIRO_PRATO;
  for (const [heroi, lista] of Object.entries(lida.trajes ?? {})) {
    if (!Array.isArray(lista)) continue;
    const boa = Array.from({ length: TRAJES_POR_HEROI }, (_, i) => lerTraje(lista[i]));
    if (boa.some(Boolean)) v.trajes[heroi] = boa;
  }
  const x = lida.expedicao;
  if (v.moradores.aia && inteiro(x?.andar, 1, ANDARES.length) && ['fora', 'volta', 'casa'].includes(x.onde)) v.expedicao = { andar: x.andar, onde: x.onde };
  v.provacoes = lerProvacoes(lida.provacoes);
  if (v.moradores.arquimago && ELEMENTOS.includes(lida.primeira)) v.primeira = lida.primeira;
  const u = lida.ultima;
  if (inteiro(u?.id, 1, Number.MAX_SAFE_INTEGER) && Array.isArray(u.andares)) v.ultima = { id: u.id, andares: u.andares.filter((n) => inteiro(n, 1, 1e6)).slice(-40) };
  return v;
}

function lerTraje(t) {
  if (!t || typeof t !== 'object' || !Object.hasOwn(ESPECIAIS, t.especial ?? '')) return null;
  const novo = { especial: t.especial, veste: Object.hasOwn(SKINS, t.veste ?? '') ? t.veste : null };
  for (const e of Object.keys(ESPACOS)) {
    const q = t[e];
    novo[e] = inteiro(q?.n, 1, 1e9) && MODELOS[q.modelo]?.espaco === e ? { n: q.n, modelo: q.modelo } : null;
  }
  return novo;
}

// ---------- Os objetos e as casas ----------

export const mora = (vila, id) => Boolean(vila.moradores[id]);
export const quantosMoram = (vila) => Object.keys(vila.moradores).length;
export const achados = (vila, id) => vila.objetos[id] ?? 0;
export const completo = (vila, id) => PRONTOS.includes(id) && achados(vila, id) >= MORADORES[id].pede;

/** O Arquimago só se deixa achar quando a vila já tem gente. */
export const seMostra = (vila, id) => quantosMoram(vila) >= (MORADORES[id].espera ?? 0);

/** 'mora', 'pronta' (falta só pagar), 'procura' (faltam objetos), 'longe' (espera mais gente na vila) ou 'depois' (ainda não entrou no jogo). */
export const estadoDaCasa = (vila, id) => (mora(vila, id) ? 'mora' : !PRONTOS.includes(id) ? 'depois' : !seMostra(vila, id) ? 'longe' : completo(vila, id) ? 'pronta' : 'procura');

/** Dá para reabrir agora: achou tudo e tem as moedas. */
export const podeReabrir = (p, id) => estadoDaCasa(p.vila, id) === 'pronta' && p.colecao.moedas >= MORADORES[id].custo;

/** O "!" desta casa: dá para reabrir, ou as irmãs voltaram com algo. */
export const chama = (p, id) => (Object.hasOwn(MORADORES, id) && podeReabrir(p, id)) || (id === 'aia' && p.vila.expedicao?.onde === 'volta');

/** O "!" do botão Vila. */
export const temNaVila = (p) => PRONTOS.some((id) => chama(p, id));

/** A casa debaixo do mouse, ou -1 se não há casa ali (o portão da torre, por exemplo). "chamam": as casas com "!", que na borda da tela vale pela casa que ficou fora dela. */
export function casaNoPonto(lotes, x, y, camera, largura, chamam = []) {
  const meio = camera + largura / 2;
  const perto = (a, b) => Math.abs(lotes[a].x - meio) - Math.abs(lotes[b].x - meio);
  const sinal = chamam.filter((i) => Math.abs(sinalDaCasa(lotes[i].x, camera, largura) - x) <= 11 && y >= SINAL.y - 6 && y <= SINAL.y + 22).sort(perto)[0];
  return sinal ?? lotes.findIndex((l) => Math.abs(l.x - camera - x) <= MEIA_CASA);
}
const MEIA_CASA = 52;
export const SINAL = { y: 148, beira: 14 };
/** Onde fica o "!" de uma casa na tela: em cima dela, ou esperando na borda. */
export const sinalDaCasa = (x, camera, largura) => Math.max(SINAL.beira, Math.min(largura - SINAL.beira, x - Math.round(camera)));

/** Paga a reforma. A pessoa volta, e o que ela traz já vale. */
export function reabrir(p, id) {
  if (!podeReabrir(p, id)) return false;
  p.colecao.moedas -= MORADORES[id].custo;
  p.vila.moradores[id] = 1;
  if (id === 'berta') p.vila.prato ??= PRIMEIRO_PRATO;
  return true;
}

/** Na subida sem fim os andares se repetem, e os objetos também. */
const naTorre = (andar) => (andar - 1) % ANDARES.length + 1;

/** De quem é o objeto perdido neste andar, ou null. Com dois possíveis, vem o de quem falta menos. "subida" é o id dela: no mesmo andar, só um por subida. */
export function pertenceDoAndar(vila, andar, subida = null) {
  if (subida !== null && vila.ultima?.id === subida && vila.ultima.andares.includes(andar)) return null;
  const falta = (id) => MORADORES[id].pede - achados(vila, id);
  return PRONTOS.filter((id) => !mora(vila, id) && seMostra(vila, id) && falta(id) > 0 && MORADORES[id].andares.includes(naTorre(andar))).sort((a, b) => falta(a) - falta(b))[0] ?? null;
}

/** Guarda o objeto. Devolve quantos já são, ou 0 se não faltava nenhum. */
export function acharPertence(vila, id, andar, subida = null) {
  if (!PRONTOS.includes(id) || mora(vila, id) || completo(vila, id)) return 0;
  vila.objetos[id] = achados(vila, id) + 1;
  if (subida !== null) vila.ultima = { id: subida, andares: [...(vila.ultima?.id === subida ? vila.ultima.andares : []), andar] };
  return vila.objetos[id];
}

// ---------- O que vai para a luta ----------

/** O que a subida leva da vila. "gasto": o Ensopado já segurou o golpe dele. */
export const levarDaVila = (vila) => ({ moradores: { ...vila.moradores }, prato: vila.moradores.berta ? vila.prato : null, gasto: false, primeira: vila.moradores.arquimago ? vila.primeira : null });
export const pratoDe = (estado) => PRATOS[estado.vila?.prato] ?? null;
export const comPrato = (estado, id) => estado.vila?.prato === id;

export function trocarPrato(vila, id) {
  if (!mora(vila, 'berta') || !Object.hasOwn(PRATOS, id) || vila.prato === id) return false;
  vila.prato = id;
  return true;
}

/** O que pedir ao Arquimago. null volta a deixar para a sorte. */
export function pedirMagia(vila, id) {
  if (!mora(vila, 'arquimago') || (id !== null && !ELEMENTOS.includes(id)) || vila.primeira === id) return false;
  vila.primeira = id;
  return true;
}

// ---------- Os trajes de Lina ----------

/** Os lugares deste herói, cheios ou não. */
export const trajesDe = (vila, heroi) => vila.trajes[heroi] ?? Array(TRAJES_POR_HEROI).fill(null);

/** A peça do traje, ou null se ela foi vendida, usada na forja ou nunca existiu. */
export function pecaDoTraje(p, traje, espaco) {
  const q = traje[espaco] && pecaDe(p.colecao, traje[espaco].n);
  return q && q.modelo === traje[espaco].modelo ? q : null;
}

/** O que o herói está usando agora, no formato de um traje. */
export function trajeDeAgora(p, heroi) {
  const t = { especial: especialDe(heroi, p.especial), veste: skinVestida(p, heroi), ...Object.fromEntries(Object.keys(ESPACOS).map((e) => [e, null])) };
  for (const q of equipadas(p.colecao, heroi)) t[MODELOS[q.modelo].espaco] = { n: q.n, modelo: q.modelo };
  return t;
}

export function guardarTraje(p, heroi, i) {
  if (!mora(p.vila, 'lina') || !inteiro(i, 0, TRAJES_POR_HEROI - 1)) return false;
  const lista = [...trajesDe(p.vila, heroi)];
  lista[i] = trajeDeAgora(p, heroi);
  p.vila.trajes[heroi] = lista;
  return true;
}

export function soltarTraje(p, heroi, i) {
  if (!trajesDe(p.vila, heroi)[i]) return false;
  const lista = [...trajesDe(p.vila, heroi)];
  lista[i] = null;
  if (lista.some(Boolean)) p.vila.trajes[heroi] = lista; else delete p.vila.trajes[heroi];
  return true;
}

/** Está tudo no corpo? Uma peça que não existe mais conta como lugar vazio. A habilidade só vale para quem vai subir. */
export function comEsteTraje(p, heroi, traje) {
  if (!traje) return false;
  const agora = trajeDeAgora(p, heroi);
  return Object.keys(ESPACOS).every((e) => (pecaDoTraje(p, traje, e)?.n ?? null) === (agora[e]?.n ?? null))
    && (traje.veste && temSkin(p, traje.veste) ? traje.veste : null) === agora.veste
    && (heroi !== p.heroi || especialDe(heroi, traje.especial) === agora.especial);
}

/** Veste tudo de uma vez. Uma peça que não existe mais deixa o lugar dela vazio. */
export function vestirTraje(p, heroi, i) {
  const t = trajesDe(p.vila, heroi)[i];
  if (!t || !mora(p.vila, 'lina') || !p.colecao.equipado[heroi]) return false;
  const roupa = {};
  for (const e of Object.keys(ESPACOS)) { const q = pecaDoTraje(p, t, e); if (q && podeVestir(q, heroi)) roupa[e] = q.n; }
  p.colecao.equipado[heroi] = roupa;
  vestirSkin(p, heroi, t.veste && temSkin(p, t.veste) ? t.veste : null);
  if (heroi === p.heroi) p.especial = especialDe(heroi, t.especial);
  return true;
}
