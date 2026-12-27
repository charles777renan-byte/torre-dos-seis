// O plano da build: aonde as cartas podem levar e a fusão que o jogador decidiu perseguir.
import { FUSOES } from '../dados/fusoes.js';
import { PODERES } from '../dados/poderes.js';
import { espacosDePoder } from './equipamentos.js';
import { nivelParaFundir, candidatas, fusoesDisponiveis, sortearCartas, poupaMagias } from './cartas.js';

const banida = (estado, tipo, id) => estado.banidas.includes(`${tipo}:${id}`);

/** A fusão ainda pode sair nesta partida. */
export function alcancavel(estado, id) {
  return !estado.fusoesFeitas.includes(id) && !banida(estado, 'fusao', id)
    && FUSOES[id].par.every((e) => estado.poderes[e] || !banida(estado, 'poder', e));
}

/** A fusão perseguida, ou null se não há ou se ela já saiu de alcance. */
export const alvoAtual = (estado) => (estado.alvo && alcancavel(estado, estado.alvo) ? estado.alvo : null);

/** Marca a fusão como alvo; marcar a mesma de novo solta. Devolve o alvo que ficou. */
export function marcarAlvo(estado, id) {
  if (alcancavel(estado, id)) estado.alvo = estado.alvo === id ? null : id; // uma fusão fora de alcance não mexe no alvo
  return alvoAtual(estado);
}

/** Quanto falta para uma fusão, elemento por elemento. */
export function caminho(estado, id) {
  const pede = nivelParaFundir(estado);
  const partes = FUSOES[id].par.map((elemento) => ({ elemento, nivel: Math.min(pede, estado.poderes[elemento] ?? 0), pede }));
  return { id, partes, falta: partes.reduce((s, p) => s + p.pede - p.nivel, 0), meus: partes.filter((p) => p.nivel > 0).length };
}

export const textoDoCaminho = (c) => c.partes.map((p) => `${PODERES[p.elemento].elemento} ${p.nivel}/${p.pede}`).join(' + ');

/** Fusões ao alcance: primeiro o alvo, depois as mais perto. Com um elemento só, precisa haver espaço para o outro. */
export function fusoesPossiveis(estado) {
  const alvo = alvoAtual(estado);
  const livre = Object.keys(estado.poderes).length < espacosDePoder(estado);
  return Object.keys(FUSOES).filter((id) => alcancavel(estado, id)).map((id) => caminho(estado, id))
    .filter((c) => c.id === alvo || c.meus === 2 || (c.meus === 1 && livre))
    .sort((a, b) => (b.id === alvo) - (a.id === alvo) || b.meus - a.meus || a.falta - b.falta);
}

/** Fusões que uma carta de elemento forma com o que você já tem, a melhor primeiro. */
export function destinosDaCarta(carta, estado) {
  if (carta.tipo !== 'poder' || !PODERES[carta.id]) return [];
  const alvo = alvoAtual(estado);
  return Object.keys(FUSOES)
    .filter((id) => FUSOES[id].par.includes(carta.id) && alcancavel(estado, id))
    .map((id) => ({ id, com: FUSOES[id].par.find((e) => e !== carta.id) }))
    .filter((d) => estado.poderes[d.com] || d.id === alvo)
    .map((d) => ({ ...d, nivel: estado.poderes[d.com] ?? 0 }))
    .sort((a, b) => (b.id === alvo) - (a.id === alvo) || b.nivel - a.nivel);
}

/** A carta aproxima do alvo: é um dos elementos dele ou a própria fusão. */
export function levaAoAlvo(carta, estado) {
  const alvo = alvoAtual(estado);
  if (!alvo) return false;
  return carta.tipo === 'fusao' ? carta.id === alvo : carta.tipo === 'poder' && FUSOES[alvo].par.includes(carta.id);
}

/** Elemento do alvo que esta fusão gastaria, ou null. */
export function gastaDoAlvo(carta, estado) {
  const alvo = alvoAtual(estado);
  if (!alvo || carta.tipo !== 'fusao' || carta.id === alvo || poupaMagias(estado)) return null;
  return FUSOES[carta.id].par.find((e) => FUSOES[alvo].par.includes(e)) ?? null;
}

/** Luvas de Ferreiro: se nenhuma carta serve ao alvo, a última vira uma que serve. */
export function trazerAlvo(estado, cartas, sorte = Math.random) {
  if (!alvoAtual(estado) || cartas.some((c) => levaAoAlvo(c, estado))) return cartas;
  const servem = [...fusoesDisponiveis(estado).map((id) => ({ tipo: 'fusao', id, nivel: 1 })), ...candidatas(estado)].filter((c) => levaAoAlvo(c, estado));
  if (servem.length) cartas[cartas.length - 1] = servem[Math.floor(sorte() * servem.length)];
  return cartas;
}

export const podeSortear = (estado) => estado.primeiraLivre || estado.sorteioGratis || estado.sorteios > 0;

/** Gasta um novo sorteio. Na primeira escolha livre nada se gasta; depois, o grátis do andar vai primeiro. */
export function gastarSorteio(estado) {
  if (!podeSortear(estado)) return false;
  if (estado.primeiraLivre) { /* sem custo */ } else if (estado.sorteioGratis) estado.sorteioGratis = false; else estado.sorteios--;
  estado.feitos.sorteios++;
  return true;
}

/** Cartas de um novo sorteio, já pago. */
export function sortearDeNovo(estado, sorte = Math.random) {
  const cartas = sortearCartas(estado, sorte);
  return estado.equipamento.efeitos.ferreiro ? trazerAlvo(estado, cartas, sorte) : cartas;
}

/** No Grimório, uma fusão se revela depois de feita ou quando Asahi tem um dos elementos dela. */
export const revelada = (id, usos, estado) => Boolean(usos[id] || (estado && (estado.alvo === id || FUSOES[id].par.some((e) => estado.poderes[e]))));
