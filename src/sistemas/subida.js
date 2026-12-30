import { PODERES } from '../dados/poderes.js';
import { CAMINHOS } from '../dados/caminhos.js';
import { FUSOES } from '../dados/fusoes.js';
import { AMULETOS } from '../dados/amuletos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { PACTOS, LIMITE_DE_PACTOS } from '../dados/pactos.js';
import { TRACOS } from '../dados/tracos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { ESPECIAIS } from '../dados/especiais.js';
import { MODELOS } from '../dados/equipamentos.js';
import { JOGAVEIS } from '../dados/herois.js';
import { MORADORES, PRATOS } from '../dados/vila.js';
import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { criarEstado } from './estado.js';
import { PROVACAO_MAXIMA } from './provacoes.js';
import { bonusDe } from './equipamentos.js';
import { contaNova, contaPerdida } from './conta.js';
import { voltarDia } from './dia.js';
import { voltarMissoes } from './missoes.js';
import { lerCrescimento } from './rupturas.js';
import { lerDespertas } from './despertas.js';
import { MOSTRUARIO, registrarPartida, progressoTravado } from './salvamento.js';

/**
 * A subida em andamento, guardada à parte do progresso: { ponto, agora }.
 * "ponto" é de onde se continua: o começo do andar ou, com o guardião vencido, a escadaria. No primeiro andar da subida ele é null.
 * "agora" é o que a partida já rendeu, para nada se perder se ela não continuar.
 */
const CHAVE = MOSTRUARIO ? 'torre.mostruario.subida' : 'torre.subida';
const VERSAO = 1;
const TORRE_SEM_CARIMBO = 6; // quantos andares havia quando os pontos guardados ainda não diziam isso
const NIVEL_POSSIVEL = 20; // só para recusar números absurdos

const copia = (x) => JSON.parse(JSON.stringify(x));
/** O estado sem a soma das peças, que é refeita na volta. */
const semPecas = ({ equipamento, ...resto }) => resto;

/** Tudo o que é preciso para refazer a partida neste ponto seguro. */
export function fotografar(jogo) {
  const { mundo, especial } = jogo;
  return copia({
    estado: semPecas(jogo.estado),
    especial: jogo.idEspecial, usos: especial.usos, recarga: especial.recarga,
    pecas: jogo.pecas,
    niveisPendentes: jogo.niveisPendentes, reliquiasPendentes: jogo.reliquiasPendentes, pecasPendentes: jogo.pecasPendentes, pactosPendentes: jogo.pactosPendentes, energiaExtra: jogo.energiaExtra,
    premios: jogo.premios, achadas: jogo.achadas, oferta: jogo.oferta ?? null,
    chefesVencidos: [...jogo.chefesVencidos],
    renasceu: jogo.dons.renasceu, voltou: jogo.reliquias.voltou, // só valem uma vez por partida
    melhores: jogo.melhores ?? null, tempoDoBloco: jogo.tempoDoBloco ?? null,
    ordem: mundo.calendario.ordem,
    andares: ANDARES.length, // a altura da torre agora: quando ela crescer, a volta sabe o que mudou de lugar
    escadaria: mundo.vencido || mundo.caiu ? { escolha: mundo.vencido ? jogo.escadaria.escolha ?? null : null } : null,
  });
}

export function guardarSubida({ ponto, agora }, guarda = globalThis.localStorage) {
  if (progressoTravado()) return;
  try { guarda.setItem(CHAVE, JSON.stringify({ versao: VERSAO, ponto, agora: { especial: agora.especial, estado: semPecas(agora.estado) } })); } catch { /* sem espaço ou bloqueado: segue o jogo */ }
}

export function largarSubida(guarda = globalThis.localStorage) {
  if (progressoTravado()) return;
  try { guarda.removeItem(CHAVE); } catch { /* bloqueado: segue o jogo */ }
}

const conhecidos = (grupo, ...tabelas) => Boolean(grupo) && typeof grupo === 'object' && Object.keys(grupo).every((id) => tabelas.some((t) => Object.hasOwn(t, id)));
const caminhosValidos = (c) => conhecidos(c, CAMINHOS) && Object.entries(c).every(([magia, id]) => Object.hasOwn(CAMINHOS[magia], id));
const niveis = (grupo) => Object.values(grupo).every((n) => Number.isInteger(n) && n >= 1 && n <= NIVEL_POSSIVEL);
const numero = (n, minimo = 0) => Number.isFinite(n) && n >= minimo;

/** Os números e nomes que viram recorde, moeda e página do Grimório. */
function contaValida({ estado: e, especial } = {}) {
  return Boolean(e) && Object.hasOwn(ESPECIAIS, especial) && numero(e.tempo) && numero(e.abates) && numero(e.nivel, 1) && numero(e.andar, 1)
    && conhecidos(e.tecnicas ?? {}, TECNICAS) && conhecidos(e.tracos, TRACOS) && conhecidos(e.reliquias, RELIQUIAS) && conhecidos(e.emblemas, EMBLEMAS)
    && conhecidos(e.pactos ?? {}, PACTOS) && Object.keys(e.pactos ?? {}).length <= LIMITE_DE_PACTOS
    && caminhosValidos(e.caminhos ?? {}); // quem parou antes dos caminhos escolhe ao voltar
}

function pontoValido(p) {
  if (!p || !contaValida(p)) return false;
  const e = p.estado;
  return JOGAVEIS.includes(e.heroi) && Number.isInteger(e.andar) && e.vida > 0
    && conhecidos(e.poderes, PODERES, FUSOES) && niveis(e.poderes) && Object.keys(e.poderes).length > 0
    && conhecidos(e.amuletos, AMULETOS) && niveis(e.amuletos)
    && Array.isArray(p.pecas) && p.pecas.every((q) => Object.hasOwn(MODELOS, q?.modelo));
}

/** A subida guardada, ou null. Um ponto que não dá para refazer vira null, e os ganhos ficam. */
export function lerSubida(guarda = globalThis.localStorage) {
  try {
    const lida = JSON.parse(guarda.getItem(CHAVE));
    if (lida?.versao !== VERSAO || !contaValida(lida.agora)) return null;
    const ponto = pontoValido(lida.ponto) ? lida.ponto : null;
    // O andar recomeça, mas as conquistas que já saíram nele continuam sendo desta subida.
    if (ponto) ponto.estado.conquistas = [...new Set([ponto.estado.conquistas, lida.agora.estado.conquistas].filter(Array.isArray).flat())];
    // E as missões cumpridas nele continuam cumpridas.
    if (ponto?.estado.missoes) ponto.estado.missoes = voltarMissoes({ ids: ponto.estado.missoes.ids, feitas: [...voltarMissoes(ponto.estado.missoes).feitas, ...voltarMissoes(lida.agora.estado.missoes).feitas] });
    // O que você achou para a Vila já está guardado: a tela de fim também o mostra.
    if (ponto?.estado.vila && Array.isArray(lida.agora.estado.vila?.achados)) ponto.estado.vila.achados = lida.agora.estado.vila.achados.filter((id) => Object.hasOwn(MORADORES, id));
    if (ponto) acertarAltura(ponto);
    return { ponto, agora: lida.agora };
  } catch { return null; }
}

/** A torre cresceu enquanto a subida esperava: onde ela dava a volta sem fim agora há andares de verdade, e os eventos dali em diante são outros. */
function acertarAltura(ponto) {
  const { estado } = ponto;
  const antiga = estado.comeco === undefined; // de antes das Geleiras
  const havia = antiga ? BLOCOS.ruinas.ate : ponto.andares ?? TORRE_SEM_CARIMBO;
  const mudou = estado.andar > havia && estado.andar <= ANDARES.length;
  ponto.andares = ANDARES.length;
  if (antiga) {
    ponto.ordem = ponto.ordem?.slice(0, havia);
    if (estado.andar >= BLOCOS.geleiras.de) { ponto.melhores = null; ponto.tempoDoBloco = null; } // eram do andar 4
  } else if (havia < ANDARES.length) {
    // Se o andar em que ela parou ficou pronto, a subida volta a ser comum, com um fim pela frente. Mais acima, segue sem fim.
    ponto.ordem = ponto.ordem?.slice(0, Math.max(havia, mudou ? 0 : estado.andar));
    if (mudou) { estado.semFim = false; ponto.melhores = null; ponto.tempoDoBloco = null; }
  } else return;
  // Quem esperava na escadaria de um destes venceu o guardião que havia ali, e não o de agora: o andar começa do início e o que a subida tem fica.
  if (mudou && estado.andar > TORRE_SEM_CARIMBO) { ponto.escadaria = null; estado.noAndar = 0; }
}

/** Estado pronto para jogar. O que foi criado em versões mais novas do jogo entra com o valor de início. */
export function voltarEstado(ponto) {
  const e = Object.assign(criarEstado(ponto.estado.heroi), copia(ponto.estado));
  e.conta = ponto.estado.conta ? { ...contaNova(), parado: contaPerdida().parado, ...ponto.estado.conta } : contaPerdida(ponto.estado, ponto.pecas);
  if (!Array.isArray(e.conquistas)) e.conquistas = [];
  e.missoes = voltarMissoes(e.missoes);
  e.dia = voltarDia(e.dia);
  Object.assign(e.despertar, { ativo: 0, exaustao: 0 });
  e.equipamento = bonusDe(ponto.pecas, e.chefes);
  if (!e.vila || typeof e.vila !== 'object') e.vila = criarEstado().vila;
  if (!Object.hasOwn(PRATOS, e.vila.prato ?? '')) e.vila.prato = null;
  if (!(Number.isInteger(e.provacao) && e.provacao >= 0 && e.provacao <= PROVACAO_MAXIMA)) e.provacao = 0;
  voltarComeco(e, ponto.estado);
  e.blocoDesde = blocoDesdeDe(e, ponto.estado);
  lerCrescimento(e, ponto.estado, Boolean(ponto.escadaria));
  lerDespertas(e, ponto.estado);
  return e;
}

/** Em que andar a subida começou. Uma subida de antes das Geleiras que já ia sem fim por onde elas estão agora passa a ser uma subida comum por elas. */
function voltarComeco(e, antigo) {
  const { geleiras } = BLOCOS;
  if (antigo.comeco === undefined && ANDARES[e.andar - 1] && e.andar >= geleiras.de) e.semFim = false;
  if (!Object.values(BLOCOS).some((b) => b.de === e.comeco) || e.comeco > e.andar) e.comeco = 1;
}

/** Quando o bloco em que ela está começou. Uma subida de antes de guardarmos isto só sabe se começou nele ou se viu cair o guardião das Ruínas. */
function blocoDesdeDe(e, { blocoDesde }) {
  if (blocoDesde === null || (Number.isFinite(blocoDesde) && blocoDesde >= 0 && blocoDesde <= e.tempo)) return blocoDesde;
  const { de } = Object.values(BLOCOS).find((b) => b.de <= e.andar && e.andar <= b.ate) ?? BLOCOS.ruinas;
  if (de <= e.comeco) return 0;
  return (de === BLOCOS.geleiras.de && e.conta.ruinasAos) || null;
}

/** A subida guardada não vai continuar: vale como Desistir. Devolve o que rendeu, ou null se não havia nada. */
export function encerrarPendente(guarda = globalThis.localStorage) {
  const lida = lerSubida(guarda);
  largarSubida(guarda);
  if (!lida || lida.agora.estado.tempo < 1) return null;
  return registrarPartida(lida.agora.estado, lida.agora.especial, guarda);
}
