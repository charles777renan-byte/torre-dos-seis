// O mapa da torre: em que pé está cada um dos 20 andares, lido do progresso salvo. Só regra, sem desenho.
import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { HEROIS } from '../dados/herois.js';

/**
 * Os 20 andares, de baixo para cima. estado: 'vencido', 'proximo' (no máximo um), 'fechado' (pronto, ainda não vencido)
 * ou 'nevoa' (ainda não existe). texto: o de quando se chega, ou o "depois" do andar, se ele tem um e já foi vencido. tempo: null se não foi vencido; 0, se foi e ninguém marcou.
 */
export function andaresDoMapa({ andares = {}, herois = {} } = {}) {
  // Só se chega a um andar vencendo os de baixo: um buraco no meio é progresso antigo, e conta como vencido.
  const vencidos = ANDARES.findLastIndex((a) => Object.hasOwn(andares, a.id)) + 1;
  return Object.entries(BLOCOS).flatMap(([bloco, b]) => Array.from({ length: b.ate - b.de + 1 }, (_, i) => {
    const numero = b.de + i;
    const a = ANDARES[numero - 1];
    const heroi = HEROIS[b.heroi].andar === numero ? b.heroi : null;
    return {
      numero, bloco, id: a?.id ?? null, nome: a?.nome ?? null, texto: a ? (numero <= vencidos && a.depois) || a.texto : null, chefe: a?.chefe ?? null, inimigos: a ? Object.keys(a.inimigos) : [],
      estado: !a ? 'nevoa' : numero <= vencidos ? 'vencido' : numero === vencidos + 1 ? 'proximo' : 'fechado',
      tempo: a && numero <= vencidos ? andares[a.id] ?? 0 : null,
      heroi, livre: Boolean(heroi && herois[heroi]),
    };
  }));
}

/** Dá para começar uma subida neste bloco? Ele precisa existir, e o andar logo abaixo dele, já ter sido vencido. */
export function blocoAberto({ andares = {} } = {}, id) {
  const de = BLOCOS[id]?.de;
  if (!de || !ANDARES[de - 1]) return false;
  return de === 1 || ANDARES.findLastIndex((a) => Object.hasOwn(andares, a.id)) + 1 >= de - 1;
}

/** Quem já foi achado e ainda não sobe: o bloco em que dormia caiu, e o herói não tem vida nos dados. Fica com Kuri. */
export const descansa = ({ blocos = {} } = {}, heroi) => !HEROIS[heroi].vida && Object.keys(BLOCOS).some((id) => BLOCOS[id].heroi === heroi && Object.hasOwn(blocos, id));

/** Não está mais preso: já sobe, ou descansa com Kuri. */
export const jaSaiu = (progresso, heroi) => Boolean(progresso.herois?.[heroi]) || descansa(progresso, heroi);

/** O que dizer de quem não dá para escolher. Sem saber de quem se fala, vale a frase de sempre. */
export const ondeEsta = (progresso, heroi) => (heroi && descansa(progresso, heroi) ? `${HEROIS[heroi].nome} descansa com Kuri.` : 'Ainda preso em algum lugar da torre.');

/** Em que andar a subida começa, a partir do que foi pedido: só o primeiro de um bloco aberto vale. */
export const andarDeInicio = (progresso, n) => Object.entries(BLOCOS).find(([id, b]) => b.de === n && blocoAberto(progresso, id))?.[1].de ?? 1;

/** O bloco mais alto em que dá para começar: 1 nas Ruínas, 2 nas Geleiras. */
export const blocoMaisAlto = (progresso) => Object.keys(BLOCOS).findLastIndex((id) => blocoAberto(progresso, id)) + 1;

/** Onde o olhar cai ao abrir: no próximo andar ou, sem próximo, no mais alto vencido. */
export function andarEmFoco(mapa) {
  return mapa.find((a) => a.estado === 'proximo') ?? mapa.findLast((a) => a.estado === 'vencido') ?? mapa[0];
}

/** Melhor tempo do bloco mais alto já vencido com tempo marcado, ou 0. */
export const melhorSubida = ({ blocos = {} } = {}) => blocos[Object.keys(BLOCOS).findLast((id) => blocos[id])] ?? 0;
