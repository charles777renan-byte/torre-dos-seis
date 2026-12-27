import { EXPEDICAO, MORADORES, PRONTOS } from '../dados/vila.js';
import { ANDARES } from '../dados/andares/index.js';
import { CHANCES_DA_LOJA } from '../dados/loja.js';
import { LIMITE_DE_PECAS, MODELOS } from '../dados/equipamentos.js';
import { HEROI_PADRAO } from '../dados/herois.js';
import { MOEDAS_NO_MAXIMO, blocoDoAndar, chegouA, novaPeca } from './equipamentos.js';
import { acharPertence, achados, mora, seMostra } from './vila.js';
import { blocoMaisAlto } from './mapa.js';

// Na vila salva: expedicao: { andar, onde } ou null. "onde" é 'fora' (esperando a sua próxima subida acabar), 'volta' (trouxeram algo) ou 'casa'.
// O que elas trazem só se decide quando você recebe: assim nunca vem um objeto que já não falta. "p" é o progresso inteiro.

/** Os andares para onde dá para mandá-las: os que você já venceu, do mais baixo ao mais alto. */
export const destinos = ({ andares = {} }) => Array.from({ length: ANDARES.findLastIndex((a) => Object.hasOwn(andares, a.id)) + 1 }, (_, i) => i + 1);
export const moedasDaExpedicao = (andar) => EXPEDICAO.moedas + EXPEDICAO.porAndar * (andar - 1);

export const estaoFora = (vila) => vila.expedicao?.onde === 'fora';
export const voltaram = (vila) => vila.expedicao?.onde === 'volta';

/** Manda, ou muda o destino de quem ainda está fora. Quem acabou de voltar primeiro mostra o que trouxe. */
export function mandar(p, andar) {
  if (!mora(p.vila, 'aia') || voltaram(p.vila) || !destinos(p).includes(andar) || (estaoFora(p.vila) && p.vila.expedicao.andar === andar)) return false;
  p.vila.expedicao = { andar, onde: 'fora' };
  return true;
}

/** Uma subida acabou, ganhando ou perdendo. Devolve se elas voltaram agora. */
export function voltarDaExpedicao(vila, tempo) {
  if (!estaoFora(vila) || !(tempo >= EXPEDICAO.minimo)) return false;
  vila.expedicao.onde = 'volta';
  return true;
}

/** O objeto que elas podem achar: de preferência um perdido naquele andar; senão, qualquer um que ainda falte. */
function objetoDaVolta(vila, andar, sorte) {
  const faltam = PRONTOS.filter((id) => !mora(vila, id) && achados(vila, id) < MORADORES[id].pede && seMostra(vila, id));
  const dali = faltam.filter((id) => MORADORES[id].andares.includes(andar));
  const lista = dali.length ? dali : faltam;
  return lista[Math.floor(sorte() * lista.length)] ?? null;
}

/** Uma peça da altura daquele andar, no máximo Épica. Nunca Única nem Secreta. */
function pecaDaVolta(p, andar, sorte) {
  const tabela = CHANCES_DA_LOJA[blocoDoAndar(andar) - 1].slice(0, EXPEDICAO.melhor + 1);
  let alvo = sorte() * tabela.reduce((s, v) => s + v, 0);
  const raridade = Math.max(0, tabela.findIndex((v) => (alvo -= v) < 0));
  const bloco = blocoMaisAlto(p);
  const modelos = Object.keys(MODELOS).filter((id) => { const m = MODELOS[id]; return !m.fixa && chegouA(id, bloco) && (!m.dono || m.dono === HEROI_PADRAO || p.herois[m.dono]); });
  return novaPeca(p.colecao, modelos[Math.floor(sorte() * modelos.length)], raridade, sorte);
}

/** Entrega o que elas trouxeram: { andar, moedas, peca, objeto, quantos } ou null. Com a coleção cheia, a peça fica para outra vez. */
export function receberExpedicao(p, sorte = Math.random) {
  if (!voltaram(p.vila)) return null;
  const { andar } = p.vila.expedicao;
  const r = { andar, moedas: moedasDaExpedicao(andar), peca: null, objeto: null, quantos: 0 };
  p.colecao.moedas = Math.min(MOEDAS_NO_MAXIMO, p.colecao.moedas + r.moedas);
  if (sorte() < EXPEDICAO.peca && p.colecao.pecas.length < LIMITE_DE_PECAS) r.peca = pecaDaVolta(p, andar, sorte);
  if (sorte() < EXPEDICAO.objeto) r.objeto = objetoDaVolta(p.vila, andar, sorte);
  if (r.objeto) r.quantos = acharPertence(p.vila, r.objeto, andar);
  p.vila.expedicao.onde = 'casa';
  return r;
}
