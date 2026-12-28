import { PACTOS } from '../dados/pactos.js';
import { FUSOES } from '../dados/fusoes.js';
import { DESPERTAS } from '../dados/despertas.js';
import { CAMINHOS } from '../dados/caminhos.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { TRACOS } from '../dados/tracos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { MODELOS, EPICO, LENDARIO, MITICO, UNICO, SORTE_PROTEGIDA } from '../dados/equipamentos.js';
import { DICAS } from '../dados/dicas.js';
import { ESPECIAIS, ESPECIAL_PADRAO, especiaisDe, especialDe } from '../dados/especiais.js';
import { HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { ANDARES, BLOCOS } from '../dados/andares/index.js';

import { MOEDAS_NO_MAXIMO, colecaoInicial, lerColecao, ganhosDaPartida, novaPeca, receberFeitaAMao } from './equipamentos.js';
import { ganhoDe, lerLoja, lojaNova, novaVitrine } from './loja.js';
import { LOJA } from '../dados/loja.js';
import { lerSkins, vestirSkin } from './skins.js';
import { andarDeInicio, blocoMaisAlto, descansa } from './mapa.js';
import { acharPertence, lerVila, vilaNova } from './vila.js';
import { voltarDaExpedicao } from './expedicoes.js';
import { vencerProvacao } from './provacoes.js';
import { diaDe, diasNovos, fecharDia, lerDias, premioDoDia, tentarDia } from './dia.js';
import { lerMissoes, missoesNovas, trocarMissoes } from './missoes.js';
import { anunciar, conferir, conquistasNovas, descontarSubida, lerConquistas, lerVida, receberPremios, somarSubida, vidaNova } from './conquistas.js';

// "?mostruario" no endereço: peças altas liberadas para experimentar, numa gaveta à parte. O progresso de verdade não muda.
export const MOSTRUARIO = new URLSearchParams(globalThis.location?.search ?? '').has('mostruario');
const CHAVE = MOSTRUARIO ? 'torre.mostruario' : 'acorde.progresso'; // nome antigo do jogo; trocar perderia o progresso de quem já joga
const VERSAO = 1;
const RECORDES = ['tempo', 'abates', 'nivel', 'andar'];
/** Quem foi achado antes de dar para jogar com ele: bloco vencido → herói. */
const JA_ACHADOS = { geleiras: 'setsu', forja: 'rai' };
/** Quem tem uma cena de resgate própria. */
const CENA_DE = { setsu: 'Acolhida', rai: 'AcolhidaDeRai' };
/** Quem é achado antes de dar para jogar com ele: a cena em que chega à loja de Kuri. Ela tem marca própria (bloco_), porque no dia em que ele puder subir a de resgate ainda não foi vista. */
const CHEGADA_DE = { rai: 'AcolhidaDeRai' };
const ANTES_DO_MAPA = ['masmorra', 'floresta']; // os andares que existiam quando os tempos ainda não eram guardados
const vazio = () => ({ versao: VERSAO, fusoes: {}, despertas: {}, tracos: {}, tecnicas: {}, caminhos: {}, especiais: {}, reliquias: {}, emblemas: {}, pactos: {}, dicas: {}, especial: ESPECIAL_PADRAO, colecao: { ...colecaoInicial(), skins: {}, veste: {} }, loja: lojaNova(), conquistas: conquistasNovas(), vida: vidaNova(), modelos: {}, recordes: { tempo: 0, abates: 0, nivel: 0, andar: 0 }, heroi: HEROI_PADRAO, herois: {}, andares: {}, blocos: {}, comeco: 1, pagas: [], vila: vilaNova(), missoes: missoesNovas(), dias: diasNovos() });

/** Lê o progresso. Dados ausentes ou estragados viram progresso vazio, sem travar. */
export function carregar(guarda = globalThis.localStorage) {
  const limpo = vazio();
  try {
    const lido = JSON.parse(guarda.getItem(CHAVE));
    if (lido?.versao !== VERSAO) return limpo;
    for (const [grupo, tabela] of [['fusoes', FUSOES], ['despertas', DESPERTAS], ['tracos', TRACOS], ['tecnicas', TECNICAS], ['caminhos', Object.assign({}, ...Object.values(CAMINHOS))], ['especiais', ESPECIAIS], ['reliquias', RELIQUIAS], ['emblemas', EMBLEMAS], ['pactos', PACTOS], ['dicas', { ...DICAS, historia: true, bloco_setsu: true, bloco_rai: true, ...Object.fromEntries(JOGAVEIS.flatMap((id) => [[`resgate_${id}`, true], [`propria_${id}`, true]])) }], ['modelos', MODELOS]]) {
      for (const id of Object.keys(tabela)) {
        const n = lido[grupo]?.[id];
        if (Number.isInteger(n) && n > 0) limpo[grupo][id] = n;
      }
    }
    if (Object.hasOwn(ESPECIAIS, lido.especial)) limpo.especial = lido.especial;
    for (const k of RECORDES) if (Number.isFinite(lido.recordes?.[k]) && lido.recordes[k] > 0) limpo.recordes[k] = Math.floor(lido.recordes[k]);
    for (const id of JOGAVEIS) if (id !== HEROI_PADRAO && lido.herois?.[id]) limpo.herois[id] = 1;
    for (const [bloco, id] of Object.entries(JA_ACHADOS)) { const t = lido.blocos?.[bloco]; if (Number.isFinite(t) && t >= 0) limpo.herois[id] = 1; }
    limpo.colecao = lerColecao(lido.colecao, [HEROI_PADRAO, ...Object.keys(limpo.herois)]);
    limpo.loja = lerLoja(lido.loja);
    if (lido.heroi === HEROI_PADRAO || limpo.herois[lido.heroi]) limpo.heroi = lido.heroi;
    for (const [grupo, ids] of [['andares', ANDARES.map((a) => a.id)], ['blocos', Object.keys(BLOCOS)]]) {
      for (const id of ids) { const t = lido[grupo]?.[id]; if (Number.isFinite(t) && t >= 0) limpo[grupo][id] = Math.floor(t); }
    }
    // Quem jogou antes do mapa tem só o andar mais alto. 0 quer dizer vencido, sem tempo marcado.
    if (!lido.andares) for (const [i, id] of ANTES_DO_MAPA.entries()) if (limpo.recordes.andar > i + 1) limpo.andares[id] = 0;
    limpo.comeco = andarDeInicio(limpo, lido.comeco);
    limpo.conquistas = lerConquistas(lido.conquistas);
    lerSkins(lido.colecao, limpo, Boolean(guarda.ensaio)); // depois das conquistas: algumas skins vêm delas
    limpo.vila = lerVila(lido.vila);
    limpo.especial = especialDe(limpo.heroi, limpo.especial, limpo.vila.moradores); // a que alguém da Vila ensina só vale com essa pessoa lá
    limpo.vida = lerVida(lido.vida, limpo);
    limpo.pagas = lerPagas(lido.pagas);
    limpo.missoes = lerMissoes(lido.missoes);
    limpo.dias = lerDias(lido.dias, limpo);
  } catch { /* progresso ilegível: começa do zero */ }
  return limpo;
}

let travado = false;
/** No modo de testes nada chega ao progresso nem à subida guardada. Quem abre a sala trava, e a saída dela destrava. */
export function travarProgresso(sim) { travado = sim; }
export const progressoTravado = () => travado;

function guardar(p, guarda) {
  if (travado && !guarda.ensaio) return;
  try { guarda.setItem(CHAVE, JSON.stringify(p)); } catch { /* sem espaço ou bloqueado: segue o jogo */ }
}

/** Registra o uso de uma fusão. Devolve true se for a primeira vez. */
export function registrarFusao(id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  const nova = !p.fusoes[id];
  p.fusoes[id] = (p.fusoes[id] ?? 0) + 1;
  guardar(p, guarda);
  return nova;
}

/** Uma fusão despertou: o Grimório lembra para sempre. */
export function registrarDesperta(id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  p.despertas[id] = (p.despertas[id] ?? 0) + 1;
  guardar(p, guarda);
}

export function registrarDica(id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  p.dicas[id] = 1;
  guardar(p, guarda);
}

export function escolherEspecial(id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  p.especial = id;
  guardar(p, guarda);
}

/** Só vale para quem já está livre. */
export function escolherHeroi(id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  if (id !== HEROI_PADRAO && !p.herois[id]) return;
  p.heroi = id;
  // Na primeira vez de cada um, a habilidade que só ele tem já vem escolhida.
  const propria = id !== HEROI_PADRAO && especiaisDe(id).find((e) => ESPECIAIS[e].dono === id);
  if (propria && !p.dicas[`propria_${id}`] && !p.especiais[propria]) p.especial = propria;
  p.dicas[`propria_${id}`] = 1;
  guardar(p, guarda);
}

/** Uma tentativa do Andar do Dia começou. Devolve o que a data escolheu. */
export function comecarDia(data, guarda = globalThis.localStorage) { return diaDe(mudarProgresso((p) => tentarDia(p, data), guarda).progresso, data); }

/** Veste uma skin que você tem, ou a roupa de sempre se "id" for null. Devolve se deu certo. */
export function vestir(heroi, id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  if (!vestirSkin(p, heroi, id)) return false;
  guardar(p, guarda);
  return true;
}

/** Lembra em que andar a próxima subida começa. Um bloco ainda fechado vira o andar 1. */
export function escolherComeco(n, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  p.comeco = andarDeInicio(p, n);
  guardar(p, guarda);
}

const melhorTempo = (antes, agora) => (antes ? Math.min(antes, agora) : agora); // 0 é "sem tempo marcado"

/**
 * Um andar foi vencido. "bloco" e "tempoDoBloco" vêm só no último andar do bloco. Devolve se cada tempo é o melhor até agora.
 * Com "tempoDoBloco" null (subida guardada que não sabe quando o bloco começou) ele conta como vencido, sem marcar recorde.
 */
export function registrarAndar(andar, tempo, bloco = null, tempoDoBloco = 0, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  const antes = { andar: p.andares[andar], bloco: p.blocos[bloco] };
  p.andares[andar] = melhorTempo(antes.andar, Math.max(1, Math.floor(tempo)));
  const marcou = Boolean(bloco) && tempoDoBloco !== null;
  if (marcou) p.blocos[bloco] = melhorTempo(antes.bloco, Math.max(1, Math.floor(tempoDoBloco)));
  else if (bloco) p.blocos[bloco] = antes.bloco ?? 0;
  guardar(p, guarda);
  return { andar: p.andares[andar] !== antes.andar, bloco: marcou && p.blocos[bloco] !== antes.bloco };
}

/** Herói já livre cuja tela de resgate ainda não foi vista, ou null. A tela marca com registrarDica(`resgate_${id}`). */
export function porApresentar(guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  return JOGAVEIS.find((id) => p.herois[id] && !p.dicas[`resgate_${id}`]) ?? null;
}

/** A cena de alguém que você já soltou e ainda não viu, ou null. Ela se perde quando a subida acaba na escadaria, e por isso as telas perguntam de novo. */
export function cenaPorVer(guarda = globalThis.localStorage) {
  const id = porApresentar(guarda);
  if (id) return CENA_DE[id] ?? 'Resgate';
  const p = carregar(guarda);
  return CHEGADA_DE[Object.keys(CHEGADA_DE).find((q) => descansa(p, q) && !p.dicas[`bloco_${q}`])] ?? null;
}

/** Resgata um herói. Devolve true só na primeira vez. */
export function libertar(id, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  if (p.herois[id]) return false;
  p.herois[id] = 1;
  guardar(p, guarda);
  return true;
}

/** Vê o que já foi conquistado, salva e devolve os ids das novas. "estado" é a subida em andamento; "vitoria", o bloco que acabou de ser vencido. */
export function conferirConquistas(estado = null, vitoria = false, guarda = globalThis.localStorage) {
  if (travado && !guarda.ensaio) return [];
  const p = carregar(guarda);
  lembrarModelos(p);
  const novas = conferirSemRepetir(p, estado, vitoria);
  if (novas.length) guardar(p, guarda);
  return novas;
}

/** Entrega os prêmios destas conquistas. Devolve o progresso de agora e as que foram recebidas. */
export function receberConquistas(ids, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  const recebidas = travado && !guarda.ensaio ? [] : receberPremios(p, ids, MOEDAS_NO_MAXIMO);
  if (recebidas.length) guardar(p, guarda);
  return { progresso: p, recebidas };
}

/** Uma gaveta só na memória, com uma cópia do progresso e moedas de sobra: é nela que a sala de testes mexe. "mudar" acerta o que mais for preciso. */
export function ensaiar(moedas, guarda = globalThis.localStorage, mudar = () => {}) {
  const p = carregar(guarda);
  p.colecao.moedas = moedas;
  mudar(p);
  let papel = JSON.stringify(p);
  return { ensaio: true, getItem: () => papel, setItem: (_, novo) => { papel = novo; } };
}

/** Para quem a vitrine da loja é montada. */
export const quemCompra = (p, heroi = p.heroi) => ({ heroi, livres: [HEROI_PADRAO, ...Object.keys(p.herois)], andar: p.recordes.andar, bloco: blocoMaisAlto(p) });

/** Lembra a melhor raridade que já passou pela coleção, para o Grimório e as conquistas. */
function lembrarModelos(p) { for (const q of p.colecao.pecas) p.modelos[q.modelo] = Math.max(p.modelos[q.modelo] ?? 0, q.raridade + 1); }

/** Muda a coleção e salva, se "fazer" devolver algo verdadeiro. Ela recebe a coleção, a loja e quem compra. Devolve os dois de agora, o resultado e as conquistas que saíram.
 *  "soma" é o que entra nas contas da vida inteira se der certo: 'forjas' ou 'compras'. */
export function mudarColecao(fazer, guarda = globalThis.localStorage, soma = null) {
  const p = carregar(guarda);
  const feito = fazer(p.colecao, p.loja, quemCompra(p));
  lembrarModelos(p);
  if (feito && soma) p.vida[soma]++;
  const novas = feito && !travado ? conferir(p) : []; // a loja da sala de testes não dá conquista
  if (feito) guardar(p, guarda);
  anunciar(novas);
  return { colecao: p.colecao, loja: p.loja, feito, conquistas: novas };
}

/** Muda o progresso e salva, se "fazer" devolver algo verdadeiro. É por aqui que a vila gasta moedas, guarda trajes e troca o prato. */
export function mudarProgresso(fazer, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  const feito = fazer(p);
  if (feito) guardar(p, guarda);
  return { progresso: p, feito };
}

/** Um objeto perdido foi achado: ele fica com você na hora, mesmo que a subida acabe em seguida. Devolve quantos já são. */
export const guardarPertence = (id, andar, subida, guarda = globalThis.localStorage) => mudarProgresso((p) => acharPertence(p.vila, id, andar, subida), guarda).feito;

/** O bloco foi vencido com uma Provação ligada. Devolve se ela é nova nele: a seguinte acaba de se abrir. */
export const registrarProvacao = (bloco, n, guarda = globalThis.localStorage) => mudarProgresso((p) => vencerProvacao(p, bloco, n), guarda).feito;

const PAGAS = 8; // quantas subidas pagas o progresso lembra
const NA_PAGA = ['moedas', 'novas', 'abates', 'chefes', 'comGolpe', 'vitorias'];
const lerPagas = (lidas) => (Array.isArray(lidas) ? lidas : []).filter((q) => Number.isInteger(q?.id) && q.id > 0 && NA_PAGA.every((k) => Number.isFinite(q[k]) && q[k] >= 0)).slice(-PAGAS);
/** O que esta subida já rendeu, se outra aba do jogo a encerrou enquanto ela seguia. Subidas antigas não têm "id". */
const jaPaga = (p, estado) => p.pagas.find((q) => q.id === estado?.id) ?? null;

/** Confere as conquistas sem contar duas vezes o que esta subida já somou na vida inteira. */
function conferirSemRepetir(p, estado, vitoria = false) {
  const { vida } = p;
  const ja = jaPaga(p, estado);
  if (ja) p.vida = descontarSubida(vida, estado.heroi, ja);
  const novas = conferir(p, estado, vitoria);
  p.vida = vida;
  return novas;
}

/** Fecha a partida: conta traços e habilidade e devolve os recordes de antes, quais caíram e as moedas ganhas. A loja troca a vitrine. Se ela já foi paga, só entra o que veio depois. */
export function registrarPartida(estado, especial, guarda = globalThis.localStorage) {
  const p = carregar(guarda);
  const ja = jaPaga(p, estado);
  const novas = conferirSemRepetir(p, estado); // antes de somar: a conta já junta o que está salvo com a subida
  const soma = somarSubida(p, estado, ja ?? undefined);
  const antes = { ...p.recordes };
  const agora = { tempo: Math.floor(estado.tempo), abates: estado.abates, nivel: estado.nivel, andar: estado.andar };
  const batidos = RECORDES.filter((k) => agora[k] > antes[k]);
  for (const k of batidos) p.recordes[k] = agora[k];
  let ineditas = ja?.novas ?? 0; // o que esta subida trouxe pela primeira vez
  for (const grupo of ['tecnicas', 'tracos', 'reliquias', 'emblemas', 'pactos']) ineditas += Object.keys(estado[grupo] ?? {}).filter((id) => !p[grupo][id]).length;
  const caminhos = Object.values(estado.caminhos ?? {});
  ineditas += caminhos.filter((id) => !p.caminhos[id]).length;
  const ganhos = ganhosDaPartida(estado, (estado.novidades ?? 0) + ineditas, ganhoDe(p.loja.melhorias, 'bolso'));
  ganhos.dia = premioDoDia(p, estado);
  ganhos.total += ganhos.dia;
  fecharDia(p, estado);
  const moedas = Math.max(0, ganhos.total - (ja?.moedas ?? 0));
  p.colecao.moedas = Math.min(MOEDAS_NO_MAXIMO, p.colecao.moedas + moedas);
  const usou = (grupo, id) => { if (!ja || !p[grupo][id]) p[grupo][id] = (p[grupo][id] ?? 0) + 1; };
  for (const grupo of ['tecnicas', 'tracos', 'reliquias', 'emblemas', 'pactos']) for (const id of Object.keys(estado[grupo] ?? {})) usou(grupo, id);
  for (const id of caminhos) usou('caminhos', id);
  usou('especiais', especial);
  if (Number.isInteger(estado.id)) {
    const rendeu = { ...soma, moedas: ganhos.total, novas: ineditas };
    p.pagas = [...p.pagas.filter((q) => q !== ja), { id: estado.id, ...Object.fromEntries(NA_PAGA.map((k) => [k, Math.max(ja?.[k] ?? 0, rendeu[k])])) }].slice(-PAGAS);
  }
  if (!ja && estado.tempo >= LOJA.subidaMinima) novaVitrine(p.colecao, p.loja, quemCompra(p, estado.heroi));
  // Uma subida curta que não cumpriu nada deixa o pergaminho como está: desistir logo não serve para trocar as missões.
  if (!ja && (estado.tempo >= LOJA.subidaMinima || ganhos.missoes)) trocarMissoes(p);
  const irmas = !ja && voltarDaExpedicao(p.vila, estado.tempo) ? p.vila.expedicao.andar : 0; // de que andar Aia e Eni acabaram de voltar
  guardar(p, guarda);
  return { antes, batidos, moedas, ganhos, total: p.colecao.moedas, conquistas: novas, irmas };
}

/** Coleção do mostruário: cada modelo em Épico, Lendário e Mítico, os Únicos e moedas. As Secretas ficam para você achar. */
export function encherMostruario(guarda = globalThis.localStorage) {
  const novo = !guarda.getItem(CHAVE);
  const p = novo ? vazio() : carregar(guarda);
  if (novo) {
    p.dicas.historia = 1;
    Object.assign(p.colecao, { moedas: 3000, azar: SORTE_PROTEGIDA });
  }
  for (const id of JOGAVEIS) if (id !== HEROI_PADRAO) p.herois[id] = 1;
  for (const [id, m] of Object.entries(MODELOS)) {
    // Um mostruário antigo só ganha os modelos criados depois dele.
    if (!novo && (p.modelos[id] || p.colecao.pecas.some((q) => q.modelo === id))) continue;
    if (m.fixa === UNICO || m.fixa === MITICO) receberFeitaAMao(p.colecao, id);
    if (!m.fixa) for (const r of [EPICO, LENDARIO, MITICO]) novaPeca(p.colecao, id, r);
  }
  guardar(p, guarda);
}
if (MOSTRUARIO) encherMostruario();
