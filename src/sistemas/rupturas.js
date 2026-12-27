// As regras do crescimento depois do teto. Tudo puro: quem oferece, quem rompe, o que a fusão herda e o que um salvamento traz.
import { FUSOES } from '../dados/fusoes.js';
import { PODERES } from '../dados/poderes.js';
import { LUME, REGRA, RUPTURAS } from '../dados/rupturas.js';
import { SEGUNDA, valoresDe } from '../dados/bigorna.js';
import { calcularAtributos } from './atributos.js';

const IDS = Object.keys(RUPTURAS);

/** A Ruptura desta magia: { id, nivel }, ou null. "outra", se há, é a segunda, que veio da Bigorna. */
export const rupturaDe = (estado, magia) => estado.rupturas?.[magia] ?? null;

/** A segunda Ruptura desta magia: { id, nivel, segunda: true }, ou null. */
export const segundaDe = (estado, magia) => rupturaDe(estado, magia)?.outra ?? null;

/** Todas as Rupturas desta magia: nenhuma, uma ou duas. */
export const rupturasDe = (estado, magia) => [rupturaDe(estado, magia), segundaDe(estado, magia)].filter(Boolean);

/** Esta Ruptura nesta magia, seja a primeira ou a segunda, ou null. */
export const rupturaCom = (estado, magia, id) => rupturasDe(estado, magia).find((r) => r.id === id) ?? null;

/** Até que nível uma Ruptura sobe no andar em que você está. */
export const maximoDaRuptura = (estado) => (estado.andar >= REGRA.alto ? REGRA.maximoNoAlto : REGRA.maximo);

/** O número que vale agora numa Ruptura. */
export const valorDe = (r) => valoresDe(r)[r.nivel - 1];

const aceita = (id, magia) => !RUPTURAS[id].fora.includes(magia);
const noMaximo = (estado, magia) => estado.poderes[magia] >= (PODERES[magia] ?? FUSOES[magia]).niveis.length;
/** A magia que está com esta Ruptura, ou undefined. */
const donaDe = (estado, id) => Object.keys(estado.poderes).find((m) => rupturaCom(estado, m, id));

/** O que esta magia pode receber agora: o próximo nível da Ruptura dela ou, se ainda está inteira, uma das que ninguém usa. */
function passosDe(estado, magia) {
  const tem = rupturaDe(estado, magia);
  if (tem) return tem.nivel < maximoDaRuptura(estado) ? [{ tipo: 'ruptura', id: tem.id, magia, nivel: tem.nivel + 1 }] : [];
  return novasDe(estado, magia);
}

/** As Rupturas que ninguém usa e que servem para esta magia. */
function novasDe(estado, magia) {
  const credito = estado.creditoDeRuptura?.[magia];
  const sozinha = Object.keys(estado.poderes).length < 2; // a Trinca ajuda as outras magias
  return IDS.filter((id) => aceita(id, magia) && !(sozinha && id === 'trinca') && !donaDe(estado, id) && !estado.banidas.includes(`ruptura:${id}`))
    .map((id) => ({ tipo: 'ruptura', id, magia, nivel: credito ?? 1, ...(credito && { credito: true }) }));
}

/** O próximo nível da segunda Ruptura, que também sobe pelas cartas comuns. */
function passosDaSegunda(estado, magia) {
  const tem = segundaDe(estado, magia);
  return tem && tem.nivel < SEGUNDA.maximo ? [{ tipo: 'ruptura', id: tem.id, magia, nivel: tem.nivel + 1, segunda: true }] : [];
}

/** Verdadeiro se a magia já carrega dano demais nesta subida. Com uma ou duas magias não há como dividir. */
function pesaDemais(estado, magia) {
  const minhas = Object.keys(estado.poderes);
  if (minhas.length < REGRA.magias) return false;
  const total = minhas.reduce((s, m) => s + (estado.danoPorPoder[m] ?? 0), 0);
  return total > 0 && (estado.danoPorPoder[magia] ?? 0) > total * REGRA.parteDoDano;
}

/** Tudo o que pode romper agora. O peso é dividido por magia: uma ainda inteira tem oito opções e não pode tomar o sorteio. */
export function ofertas(estado) {
  if (estado.andar < REGRA.andar || estado.nivel < REGRA.nivel) return [];
  // A segunda Ruptura de uma magia entra na conta como mais uma, com o nível dela.
  const abertas = Object.keys(estado.poderes).filter((m) => noMaximo(estado, m)).flatMap((magia) => [
    { magia, nivel: rupturaDe(estado, magia)?.nivel ?? 0, passos: passosDe(estado, magia) },
    { magia, nivel: segundaDe(estado, magia)?.nivel ?? 0, passos: passosDaSegunda(estado, magia) },
  ]).filter((a) => a.passos.length);
  // Primeiro a trava, que cede se só sobrar quem está preso nela; depois o equilíbrio entre os que passaram.
  const vez = osLeves(estado, abertas);
  const menor = Math.min(...vez.map((a) => a.nivel));
  return vez.filter((a) => a.nivel <= menor + 1).flatMap(({ passos }) => passos.map((p) => ({ ...p, peso: 1 / passos.length })));
}

/** Tira da vez quem já carrega dano demais, a não ser que só ele sobre. */
function osLeves(estado, lista) {
  const leves = lista.filter((a) => !pesaDemais(estado, a.magia));
  return leves.length ? leves : lista;
}

/**
 * O que a Bigorna pode forjar agora. Primeiro, uma segunda Ruptura para quem já tem uma. Sem ninguém assim, a primeira de uma magia inteira,
 * mesmo antes da hora: as que estão no máximo ou, sem nenhuma, as mais altas. Por último, um nível a mais numa que você já tem.
 */
export function ofertasDaBigorna(estado) {
  const magias = Object.keys(estado.poderes);
  const juntar = (lista, fazer) => osLeves(estado, lista.map((magia) => ({ magia, passos: fazer(magia) })).filter((a) => a.passos.length))
    .flatMap(({ passos }) => passos.map((p) => ({ ...p, bigorna: true, peso: 1 / passos.length })));
  const segundas = juntar(magias.filter((m) => rupturaDe(estado, m) && !segundaDe(estado, m)), (m) => novasDe(estado, m).map((c) => ({ ...c, nivel: Math.min(c.nivel, SEGUNDA.maximo), segunda: true })));
  if (segundas.length) return segundas;
  const inteiras = magias.filter((m) => !rupturaDe(estado, m));
  const cheias = inteiras.filter((m) => noMaximo(estado, m));
  const alta = Math.max(...inteiras.map((m) => estado.poderes[m]));
  const primeiras = juntar(cheias.length ? cheias : inteiras.filter((m) => estado.poderes[m] === alta), (m) => novasDe(estado, m));
  return primeiras.length ? primeiras : juntar(magias, (m) => (rupturaDe(estado, m) ? [...passosDe(estado, m), ...passosDaSegunda(estado, m)] : []));
}

/** A magia rompe, ou a Ruptura dela sobe. */
export function romper(estado, { id, magia, nivel, segunda = false }) {
  const tem = rupturaDe(estado, magia);
  const outra = segunda ? { id, nivel, segunda: true } : tem?.outra;
  // O objeto é sempre novo: é assim que a luta percebe a troca.
  estado.rupturas = { ...estado.rupturas, [magia]: { ...(segunda ? tem : { id, nivel }), ...(outra && { outra }) } };
  const nova = segunda ? !tem.outra : !tem;
  if (nova && estado.creditoDeRuptura?.[magia]) delete estado.creditoDeRuptura[magia];
}

const maisAlta = (a, b) => (b && b.nivel > (a?.nivel ?? 0) ? b : a);

/** A Ruptura que passa dos pais para a fusão: a de maior nível; no empate, a do primeiro do par. */
export const herancaDaFusao = (estado, fusao) => maisAlta(...FUSOES[fusao].par.map((m) => rupturaDe(estado, m)));

/** Das segundas dos pais, a de maior nível que serve para a fusão, sem repetir a primeira que ela herdou. */
const segundaDaFusao = (estado, fusao, primeira) => maisAlta(...FUSOES[fusao].par.map((m) => segundaDe(estado, m)).map((r) => (r && aceita(r.id, fusao) && r.id !== primeira?.id ? r : null)));

/** Chame antes de tirar os pais de "poderes". A Ruptura que não passa volta ao sorteio; a que não serve para a fusão vira crédito. */
export function herdar(estado, fusao, poupou = false) {
  if (poupou) return; // os pais ficam onde estão, cada um com a sua
  const r = herancaDaFusao(estado, fusao);
  if (!r) return;
  const outra = segundaDaFusao(estado, fusao, r);
  const perdida = outra ? 0 : Math.max(...FUSOES[fusao].par.map((m) => segundaDe(estado, m)?.nivel ?? 0));
  for (const m of FUSOES[fusao].par) delete estado.rupturas[m];
  if (aceita(r.id, fusao)) estado.rupturas[fusao] = { id: r.id, nivel: r.nivel, ...(outra && { outra }) };
  // A primeira não serve, mas a segunda sim: ela toma o lugar, com o nível mais alto das duas.
  else if (outra) estado.rupturas[fusao] = { id: outra.id, nivel: Math.max(r.nivel, outra.nivel) };
  else estado.creditoDeRuptura = { ...estado.creditoDeRuptura, [fusao]: r.nivel };
  // A segunda que não serve para a fusão deixa o nível guardado para a próxima Bigorna.
  if (perdida > 1 && estado.rupturas[fusao]) estado.creditoDeRuptura = { ...estado.creditoDeRuptura, [fusao]: perdida };
}

/** Tira esta Ruptura da magia. Se sai a primeira, a segunda toma o lugar dela. */
function largar(estado, magia, id) {
  const { outra, ...primeira } = rupturaDe(estado, magia);
  if (outra?.id === id) estado.rupturas[magia] = primeira;
  else if (outra) estado.rupturas[magia] = { id: outra.id, nivel: outra.nivel };
  else delete estado.rupturas[magia];
}

/** O último guardião do andar caiu. Soma um Lume se a subida já chegou lá; a vida nova vem cheia. */
export function darLume(estado) {
  if (estado.andar - (estado.comeco ?? 1) + 1 < LUME.posicao || estado.vida <= 0) return false;
  const antes = calcularAtributos(estado).vidaMax;
  estado.lumes = (estado.lumes ?? 0) + 1;
  estado.vida += calcularAtributos(estado).vidaMax - antes;
  return true;
}

const inteiro = (n, minimo, maximo) => Number.isInteger(n) && n >= minimo && n <= maximo;
const MUITO = 500; // só para recusar números absurdos
const LUMES_DE_VOLTA = 6; // o máximo que uma subida de antes do Lume recebe

/** Acerta em "e" o crescimento que veio de um salvamento. O que está ruim volta ao padrão, sem derrubar a subida. */
export function lerCrescimento(e, antigo, naEscadaria = false) {
  const vistas = new Set();
  const limpar = (grupo, vale) => Object.fromEntries(Object.entries(grupo && typeof grupo === 'object' ? grupo : {}).filter(([magia, x]) => Object.hasOwn(e.poderes, magia) && vale(x, magia)));
  e.rupturas = limpar(antigo.rupturas, (r) => {
    if (!r || !Object.hasOwn(RUPTURAS, r.id) || !inteiro(r.nivel, 1, REGRA.maximoNoAlto) || vistas.has(r.id)) return false;
    vistas.add(r.id);
    return true;
  });
  // As segundas, depois de todas as primeiras: o tipo não se repete. A que está ruim sai sozinha.
  for (const r of Object.values(e.rupturas)) {
    const { outra } = r;
    if (outra && Object.hasOwn(RUPTURAS, outra.id) && inteiro(outra.nivel, 1, SEGUNDA.maximo) && !vistas.has(outra.id)) { vistas.add(outra.id); r.outra = { id: outra.id, nivel: outra.nivel, segunda: true }; } else delete r.outra;
  }
  if (!inteiro(e.bigornaEm, 0, e.andar)) e.bigornaEm = 0;
  e.creditoDeRuptura = limpar(antigo.creditoDeRuptura, (n, magia) => Object.hasOwn(FUSOES, magia) && inteiro(n, 1, REGRA.maximoNoAlto));
  for (const k of ['lumes', 'brilhos']) e[k] = inteiro(antigo[k], 0, MUITO) ? antigo[k] : 0;
  if (!inteiro(e.comeco, 1, e.andar)) e.comeco = 1;
  // Subida de antes do Lume: os guardiões que já caíram pagam a luz que deviam.
  if (antigo.lumes === undefined) e.lumes = Math.max(0, Math.min(LUMES_DE_VOLTA, e.andar - LUME.posicao + (naEscadaria ? 1 : 0)));
}

/** Sala de testes: cada clique põe a Ruptura numa magia, sobe até o máximo e tira. Devolve { magia, nivel } (0 se saiu), ou null se ninguém a aceita. */
export function girarRuptura(estado, id) {
  estado.rupturas ??= {};
  for (const m in estado.rupturas) if (!estado.poderes[m]) delete estado.rupturas[m]; // sobrou de uma magia que a sala tirou
  let magia = donaDe(estado, id);
  if (!magia) {
    magia = Object.keys(estado.poderes).find((m) => aceita(id, m) && !rupturaDe(estado, m));
    if (!magia) return null;
    romper(estado, { id, magia, nivel: 1 });
    return { magia, nivel: 1 };
  }
  const { nivel, segunda } = rupturaCom(estado, magia, id);
  if (nivel < (segunda ? SEGUNDA.maximo : maximoDaRuptura(estado))) { romper(estado, { id, magia, nivel: nivel + 1, segunda }); return { magia, nivel: nivel + 1 }; }
  largar(estado, magia, id);
  return { magia, nivel: 0 };
}
