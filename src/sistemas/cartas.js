import { AMULETOS, NIVEL_MAX_AMULETO, RESERVAS } from '../dados/amuletos.js';
import { PODERES, ELEMENTOS } from '../dados/poderes.js';
import { FUSOES, NIVEL_MAX_FUSAO } from '../dados/fusoes.js';
import { EFEITOS } from '../dados/equipamentos.js';
import { espacosDePoder } from './equipamentos.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { HEROIS, NIVEL_DA_FAISCA } from '../dados/herois.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { TRACOS } from '../dados/tracos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { calcularAtributos } from './atributos.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { aprenderTecnica } from './tecnicas.js';
import { aprenderTraco } from './tracos.js';
import { PACTOS, MOEDAS_POR_PACTO } from '../dados/pactos.js';
import { aceitarPacto, parteDaCura } from './pactos.js';
import { aprenderEmblema } from './emblemas.js';
import { CAMINHOS, NIVEL_DO_CAMINHO } from '../dados/caminhos.js';
import { caminhosDevidos, numerosDe, rotulosDe, seguirCaminho } from './caminhos.js';
import { BRILHO, REGRA, RUPTURAS } from '../dados/rupturas.js';
import { herdar, ofertas, ofertasDaBigorna, romper, rupturaCom } from './rupturas.js';
import { BIGORNA, valoresDe } from '../dados/bigorna.js';

const PESO_PODER_ATUAL = 5;
const PESO_PODER_NOVO = 2;
const PESO_AMULETO = 2;
const OURO = 0xffd35c;
const ALTO = REGRA.andar; // deste andar em diante há Rupturas na mão, e o Brilho no lugar das reservas

export const dadosDoPoder = (id) => PODERES[id] ?? FUSOES[id] ?? TECNICAS[id];
const chave = (c) => (c.tipo === 'ruptura' ? `ruptura:${c.id}:${c.magia}` : `${c.tipo}:${c.id}`);
const banida = (estado, tipo, id) => estado.banidas.includes(`${tipo}:${id}`);

/** Nível que os elementos precisam ter para fundir. O Forjador pede menos. */
export const nivelParaFundir = (estado) => (estado.emblemas.forjador ? EMBLEMAS.forjador.nivel : NIVEL_MAX_PODER);

/** Fusões liberadas agora: os dois elementos prontos e fusão inédita na partida. */
export function fusoesDisponiveis(estado) {
  const nivel = nivelParaFundir(estado);
  return Object.keys(FUSOES).filter((id) => !estado.fusoesFeitas.includes(id) && !banida(estado, 'fusao', id)
    && FUSOES[id].par.every((e) => estado.poderes[e] >= nivel));
}

/** Dom de Asahi: a primeira fusão da partida já nasce no nível 2. */
export const nivelDaFusaoNova = (estado) => (HEROIS[estado.heroi].dom.id === 'faisca' && !estado.fusoesFeitas.length ? NIVEL_DA_FAISCA : 1);

/** Lista tudo o que pode aparecer agora, com peso. As fusões novas entram à parte. */
export function candidatas(estado) {
  const lista = [];
  const espacoLivre = Object.keys(estado.poderes).length < espacosDePoder(estado);
  for (const id of ELEMENTOS) {
    const nivel = estado.poderes[id] ?? 0;
    if (nivel >= NIVEL_MAX_PODER || (nivel === 0 && (!espacoLivre || banida(estado, 'poder', id)))) continue;
    lista.push({ tipo: 'poder', id, nivel: nivel + 1, peso: nivel ? PESO_PODER_ATUAL : PESO_PODER_NOVO });
  }
  for (const id of estado.fusoesFeitas) {
    const nivel = estado.poderes[id];
    if (nivel < NIVEL_MAX_FUSAO) lista.push({ tipo: 'poder', id, nivel: nivel + 1, peso: PESO_PODER_ATUAL });
  }
  for (const id of Object.keys(AMULETOS)) {
    const nivel = estado.amuletos[id] ?? 0;
    if (nivel < NIVEL_MAX_AMULETO && !banida(estado, 'amuleto', id)) lista.push({ tipo: 'amuleto', id, nivel: nivel + 1, peso: PESO_AMULETO });
  }
  return lista;
}

/** Tira cartas de "lista" por peso até completar a quantidade. */
function tirar(lista, escolhidas, quantidade, sorte) {
  while (escolhidas.length < quantidade && lista.length) {
    let alvo = sorte() * lista.reduce((s, c) => s + c.peso, 0);
    let i = 0;
    while (i < lista.length - 1 && (alvo -= lista[i].peso) >= 0) i++;
    escolhidas.push(lista.splice(i, 1)[0]);
  }
}

/** Do andar 7 em diante, o primeiro Brilho de cada andar abre a tela, e depois um em cada três: ele vem com uma reserva à sua escolha. Sem isso, quem veio do 1 passaria o andar 8 inteiro sem escolher nada. */
export function brilhoComEscolha({ andar, brilhos = 0, escolhaDoBrilho: u }) {
  return andar >= REGRA.alto && !(u?.andar === andar && brilhos + 1 - u.em < BRILHO.escolha);
}
const reservas = () => Object.keys(RESERVAS).map((id) => ({ tipo: 'reserva', id, nivel: 0, peso: 1 }));
const cartaDeBrilho = () => ({ tipo: 'reserva', id: 'brilho', nivel: 0 });
const cartasDeFusao = (estado) => fusoesDisponiveis(estado).map((id) => ({ tipo: 'fusao', id, nivel: nivelDaFusaoNova(estado), peso: 1 }));

/** Completa uma mão do andar 5 em diante: até 2 fusões, Rupturas sem repetir, cartas comuns e, se faltar, um Brilho só. A mão pode ficar menor que "quantidade". */
function completar(estado, mao, quantidade, sorte) {
  const novas = (lista) => lista.filter((c) => !mao.some((o) => chave(o) === chave(c)));
  const quantas = (tipo) => mao.filter((c) => c.tipo === tipo).length;
  tirar(novas(cartasDeFusao(estado)), mao, Math.min(quantidade, mao.length + 2 - quantas('fusao')), sorte);
  const comuns = novas(candidatas(estado));
  const temComum = comuns.length > 0 || quantas('poder') + quantas('amuleto') > 0;
  const limite = quantas('fusao') ? 1 : temComum ? 2 : 3;
  const inteiras = ofertas(estado);
  while (mao.length < quantidade && quantas('ruptura') < limite) {
    const livres = inteiras.filter((c) => !mao.some((o) => o.tipo === 'ruptura' && o.id === c.id));
    const outras = livres.filter((c) => !mao.some((o) => o.magia === c.magia)); // duas da mesma magia, só se não houver outra aberta
    const antes = mao.length;
    tirar(outras.length ? outras : livres, mao, antes + 1, sorte);
    if (mao.length === antes) break;
  }
  tirar(comuns, mao, quantidade, sorte);
  if (!mao.length && brilhoComEscolha(estado)) tirar(reservas(), mao, quantidade, sorte);
  if (mao.length < quantidade && !mao.some((c) => c.tipo === 'reserva')) mao.push(cartaDeBrilho());
  return mao;
}

/** A magia pedida ao Arquimago vem com certeza na primeira escolha de quem já começa com outra. */
function comPrometida(estado, mao, quantidade) {
  const id = estado.prometida;
  if (!ELEMENTOS.includes(id) || estado.poderes[id] || banida(estado, 'poder', id) || Object.keys(estado.poderes).length >= espacosDePoder(estado) || mao.some((c) => c.tipo === 'poder' && c.id === id)) return mao;
  return [...mao.slice(0, quantidade - 1), { tipo: 'poder', id, nivel: 1 }];
}
const DE_NIVEL = ['poder', 'fusao', 'amuleto', 'ruptura', 'reserva'];

/** Sorteia cartas diferentes: até 2 fusões garantidas, depois o resto e, se faltar, reservas. */
export const sortearCartas = (estado, sorte = Math.random, quantidade = 3) => comPrometida(estado, sortearMao(estado, sorte, quantidade), quantidade);
function sortearMao(estado, sorte, quantidade) {
  if (estado.andar >= ALTO) return completar(estado, [], quantidade, sorte);
  const escolhidas = [];
  tirar(cartasDeFusao(estado), escolhidas, 2, sorte);
  tirar(candidatas(estado), escolhidas, quantidade, sorte);
  tirar(reservas(), escolhidas, quantidade, sorte);
  return escolhidas;
}

/** A mão da Bigorna: até três Rupturas, de magias e de tipos diferentes enquanto der. Vazia se não há o que forjar. */
export function sortearNaBigorna(estado, sorte = Math.random) {
  const mao = [];
  const todas = ofertasDaBigorna(estado);
  while (mao.length < BIGORNA.opcoes) {
    const livres = todas.filter((c) => !mao.some((o) => chave(o) === chave(c)));
    const outra = (c, k) => !mao.some((o) => o[k] === c[k]);
    const [a, b, d] = [livres.filter((c) => outra(c, 'id') && outra(c, 'magia')), livres.filter((c) => outra(c, 'id')), livres];
    const antes = mao.length;
    tirar([a, b, d].find((l) => l.length) ?? [], mao, antes + 1, sorte);
    if (mao.length === antes) break;
  }
  return mao;
}

/** Só poderes novos, amuletos, fusões e Rupturas novas podem ser banidos: tirar o que já é seu o deixaria preso. */
export const podeBanir = (carta, estado) => estado.banimentos > 0
  && (carta.tipo === 'fusao' || carta.tipo === 'amuleto' || ((carta.tipo === 'poder' || carta.tipo === 'ruptura') && (carta.nivel === 1 || carta.credito === true)));

/** A carta que entra no lugar da "i", ou nada se não há outra. */
function cartaNoLugar(estado, cartas, i, sorte) {
  if (estado.andar < ALTO) return sortearCartas(estado, sorte, 9).find((c) => !cartas.some((o) => chave(o) === chave(c)));
  const resto = cartas.filter((_, k) => k !== i);
  return completar(estado, resto, cartas.length, sorte)[cartas.length - 1];
}

/** Tira a carta "i" do sorteio até o fim da partida e põe outra no lugar. */
export function banirCarta(estado, cartas, i, sorte = Math.random) {
  if (!podeBanir(cartas[i], estado)) return false;
  estado.banimentos--;
  estado.feitos.banimentos++;
  const { escriba } = estado.equipamento.efeitos;
  if (escriba) estado.sorteios++;
  if (escriba?.segunda) estado.manaGuardada += EFEITOS.escriba.mana;
  estado.banidas.push(`${cartas[i].tipo}:${cartas[i].id}`); // Ruptura banida não volta em magia nenhuma
  const nova = cartaNoLugar(estado, cartas, i, sorte);
  if (nova) cartas[i] = nova; else cartas.splice(i, 1);
  return true;
}

/** Primeira escolha da partida: 3 poderes diferentes que Asahi ainda não tem. */
export function sortearIniciais(sorte = Math.random, meus = {}, prometida = null) {
  const escolhidas = ELEMENTOS.includes(prometida) && !meus[prometida] ? [{ tipo: 'poder', id: prometida, nivel: 1 }] : [];
  tirar(ELEMENTOS.filter((id) => !meus[id] && id !== escolhidas[0]?.id).map((id) => ({ tipo: 'poder', id, nivel: 1, peso: 1 })), escolhidas, 3, sorte);
  return escolhidas;
}

/** Três traços que Asahi ainda não tem. */
export function sortearTracos(estado, sorte = Math.random) {
  const escolhidas = [];
  tirar(Object.keys(TRACOS).filter((id) => !estado.tracos[id]).map((id) => ({ tipo: 'traco', id, nivel: 0, peso: 1 })), escolhidas, 3, sorte);
  return escolhidas;
}

/** Três emblemas que Asahi ainda não tem. */
export function sortearEmblemas(estado, sorte = Math.random) {
  const escolhidas = [];
  tirar(Object.keys(EMBLEMAS).filter((id) => !estado.emblemas[id]).map((id) => ({ tipo: 'emblema', id, nivel: 0, peso: 1 })), escolhidas, 3, sorte);
  return escolhidas;
}

/** O avesso das Luvas Secretas: a primeira fusão deixa as duas magias onde estão, mesmo sem espaço livre. */
export const poupaMagias = (estado) => Boolean(estado.equipamento.efeitos.avesso) && !estado.fusoesFeitas.length;

/** Aplica a carta ao estado. */
export function aplicarCarta(estado, carta) {
  let cura = 0;
  if (DE_NIVEL.includes(carta.tipo)) estado.prometida = null; // só a primeira escolha é garantida
  if (carta.tipo === 'poder') estado.poderes[carta.id] = carta.nivel;
  if (carta.tipo === 'fusao') {
    const [a, b] = FUSOES[carta.id].par;
    if (!estado.fusoesFeitas.length) estado.conta.fusaoAos = Math.floor(estado.tempo) || 1;
    const nivel = nivelDaFusaoNova(estado);
    herdar(estado, carta.id, poupaMagias(estado));
    // A fusão fica no lugar do primeiro dos dois; o outro espaço se abre.
    if (poupaMagias(estado)) estado.poderes = { ...estado.poderes, [carta.id]: nivel };
    else estado.poderes = Object.fromEntries(Object.entries(estado.poderes)
      .filter(([id]) => id !== b).map(([id, n]) => (id === a ? [carta.id, nivel] : [id, n])));
    estado.fusoesFeitas.push(carta.id);
  }
  if (carta.tipo === 'tecnica') aprenderTecnica(estado, carta.id, carta.nivel);
  if (carta.tipo === 'traco') aprenderTraco(estado, carta.id);
  if (carta.tipo === 'pacto') aceitarPacto(estado, carta.id);
  if (carta.tipo === 'caminho') seguirCaminho(estado, carta.magia, carta.id);
  if (carta.tipo === 'ruptura') romper(estado, carta);
  if (carta.bigorna) estado.bigornaEm = estado.andar;
  if (carta.tipo === 'emblema') {
    const antes = calcularAtributos(estado).vidaMax;
    aprenderEmblema(estado, carta.id);
    cura = Math.max(0, calcularAtributos(estado).vidaMax - antes); // vida máxima nova já vem cheia
  }
  if (carta.tipo === 'amuleto') {
    estado.amuletos[carta.id] = carta.nivel;
    cura = AMULETOS[carta.id].cura ?? 0;
  }
  if (carta.tipo === 'reserva' && (carta.id === 'brilho' || brilhoComEscolha(estado))) {
    estado.brilhos = (estado.brilhos ?? 0) + 1;
    if (carta.id !== 'brilho') estado.escolhaDoBrilho = { andar: estado.andar, em: estado.brilhos };
    cura = BRILHO.cura * calcularAtributos(estado).vidaMax * parteDaCura(estado);
  }
  if (carta.tipo === 'reserva' && carta.id !== 'brilho') {
    const r = RESERVAS[carta.id];
    estado.extras.dano += r.dano ?? 0;
    estado.extras.vidaMax += r.vidaMax ?? 0;
    cura += (r.curaParcial ?? 0) * calcularAtributos(estado).vidaMax * parteDaCura(estado);
  }
  estado.vida = Math.min(calcularAtributos(estado).vidaMax, estado.vida + cura);
}

/** Duas Escolhas: a cada tantas cartas de nível, uma das recusadas também é sua. Chame depois de aplicar a escolhida. Devolve a que veio, ou null. */
export function levarRecusada(estado, cartas, i, sorte = Math.random) {
  if (!estado.equipamento.efeitos.outraMao) return null;
  estado.feitos.cartas = (estado.feitos.cartas ?? 0) + 1;
  if (estado.feitos.cartas < EFEITOS.outraMao.cada) return null;
  // Só vem o que ainda cabe: a escolhida pode ter ocupado o último espaço. Se nada couber, a conta espera a próxima.
  const cabem = candidatas(estado);
  const outras = cartas.filter((c, k) => k !== i && cabem.some((q) => q.tipo === c.tipo && q.id === c.id && q.nivel === c.nivel));
  if (!outras.length) return null;
  estado.feitos.cartas = 0;
  const veio = outras[Math.floor(sorte() * outras.length)];
  aplicarCarta(estado, veio);
  return veio;
}

/** A carta melhora algo que já é seu: não há o que escolher. */
const soMelhora = (estado, c) => (c.tipo === 'ruptura' ? Boolean(rupturaCom(estado, c.magia, c.id)) : c.tipo !== 'fusao' && c.nivel > 1);

/** Do andar 5 em diante, um nível sem escolha de verdade não abre tela: sem carta vira Brilho; com uma só, que melhora algo seu, ela entra sozinha. */
export function resolverNiveis(estado, pendentes) {
  const aplicadas = [];
  let brilhos = 0;
  while (estado.andar >= ALTO && pendentes > 0 && !caminhosDevidos(estado).length) {
    const reais = [...cartasDeFusao(estado), ...candidatas(estado), ...ofertas(estado)];
    if (reais.length > 1 || (reais.length === 1 && !soMelhora(estado, reais[0]))) break;
    if (!reais.length && brilhoComEscolha(estado)) break;
    const carta = reais[0] ?? cartaDeBrilho();
    aplicarCarta(estado, carta);
    if (reais.length) aplicadas.push(carta); else brilhos++;
    pendentes--;
  }
  return { pendentes, aplicadas, brilhos };
}

const numero = (v) => [v].flat().map((n) => String(n).replace('.', ',')).join('/');

const MENOS_E_MELHOR = new Set(['recarga', 'selo', 'abates', 'volta']);

/** Um número como ele aparece: numa lista de danos, só as partes que o caminho ainda usa. */
const visto = (k, n, caminho) => (k === 'dano' && caminho?.danos ? caminho.danos.map((i) => n.dano[i]) : n[k]);

/** Os números diferentes entre dois momentos da magia: [{ nome, antes, depois }]. */
const comparar = (rotulos, antes, novo, caminho) => Object.entries(rotulos).map(([k, r]) => [r, numero(visto(k, antes, caminho)), numero(visto(k, novo, caminho))])
  .filter(([, a, d]) => a !== d).map(([[nome, sufixo = ''], a, d]) => ({ nome, antes: a, depois: `${d}${sufixo}` }));

/** O que muda ao chegar a "nivel". Se a magia já tinha caminho e só agora ele acorda, a conta é com ele. */
export function mudancasDoNivel(dados, nivel, caminho = null) {
  if (caminho && nivel === NIVEL_DO_CAMINHO) return entrarNoCaminho(dados, caminho, dados.niveis[nivel - 2], numerosDe(dados, nivel, caminho));
  return comparar(rotulosDe(dados, caminho), numerosDe(dados, nivel - 1, caminho), numerosDe(dados, nivel, caminho), caminho);
}

/** O que muda nos números ao entrar num caminho, neste nível. "pior" marca o que o caminho cobra. */
export function mudancasDoCaminho(magia, id, nivel) {
  const dados = PODERES[magia];
  const caminho = CAMINHOS[magia][id];
  return entrarNoCaminho(dados, caminho, numerosDe(dados, nivel), numerosDe(dados, nivel, caminho));
}

function entrarNoCaminho(dados, caminho, era, fica) {
  const rotulos = rotulosDe(dados, caminho);
  const mudouDeNome = (k) => Boolean(caminho.rotulos?.[k]) && k !== 'duracao';
  const soma = (v) => [v].flat().reduce((s, x) => s + x, 0);
  // Um número que ganhou outro nome virou outra coisa: comparar com o antigo confundiria.
  return Object.keys(rotulos).flatMap((k) => comparar({ [k]: rotulos[k] }, era, fica, caminho).map((m) => ({
    ...m, antes: mudouDeNome(k) ? null : m.antes, pior: !mudouDeNome(k) && soma(fica[k]) > soma(era[k]) === MENOS_E_MELHOR.has(k),
  })));
}

/** Todos os valores de um poder no nível atual, numa linha. */
export function valoresAtuais(id, nivel, caminho = null) {
  const d = dadosDoPoder(id);
  const n = numerosDe(d, nivel, caminho);
  return Object.entries(rotulosDe(d, caminho)).map(([k, [nome, sufixo = '']]) => `${nome} ${numero(visto(k, n, caminho))}${sufixo}`).join(', ');
}

/** Elementos com que "id" pode se fundir nesta partida. */
export function parceiros(id, estado) {
  return Object.keys(FUSOES)
    .filter((f) => FUSOES[f].par.includes(id) && !estado.fusoesFeitas.includes(f) && !banida(estado, 'fusao', f))
    .map((f) => FUSOES[f].par.find((e) => e !== id))
    .filter((e) => estado.poderes[e] || !banida(estado, 'poder', e));
}

/** Dica de fusão da carta: destaca quando Asahi já tem o parceiro. */
export function dicaDeFusao(carta, estado) {
  if (carta.tipo !== 'poder' || !PODERES[carta.id]) return null;
  const todos = parceiros(carta.id, estado);
  const meus = todos.filter((e) => estado.poderes[e]);
  if (!todos.length) return null;
  if (!meus.length) return { texto: 'Funde com outros poderes', pronta: false };
  const nomes = meus.map((e) => PODERES[e].elemento);
  return { texto: `Funde com ${nomes.slice(0, 2).join(' ou ')}${nomes.length > 2 ? ` e +${nomes.length - 2}` : ''}`, pronta: true };
}

/** Textos mostrados na carta. */
export function descreverCarta(carta) {
  if (carta.tipo === 'traco') {
    const t = TRACOS[carta.id];
    return { nome: t.nome, icone: t.icone, selo: 'Traço', linhas: [t.texto], cor: t.cor };
  }
  if (carta.tipo === 'caminho') {
    const c = CAMINHOS[carta.magia][carta.id];
    return { nome: c.nome, icone: c.icone, selo: `Caminho de ${PODERES[carta.magia].elemento}`, linhas: [c.resumo], cor: c.cor };
  }
  if (carta.tipo === 'ruptura') {
    const r = RUPTURAS[carta.id];
    const sobe = carta.nivel > 1 && !carta.credito; // aí quem fala é a linha "antes → depois", como na magia
    const selo = carta.segunda && !sobe ? `Segunda Ruptura de ${dadosDoPoder(carta.magia).nome}` : `Ruptura de ${dadosDoPoder(carta.magia).nome}${carta.nivel > 1 ? `, nível ${carta.nivel}` : ''}`;
    return { nome: r.nome, icone: r.icone, selo, linhas: sobe ? [] : [r.texto(valoresDe(carta)[carta.nivel - 1])], cor: r.cor };
  }
  if (carta.tipo === 'tecnica') {
    const t = TECNICAS[carta.id];
    return { nome: t.nome, icone: t.icone, selo: carta.nivel > 1 ? `Já no nível ${carta.nivel}` : `Técnica de ${HEROIS[t.dono].nome}`, linhas: [t.resumo], magia: t.magia, cor: t.cor };
  }
  if (carta.tipo === 'pacto') {
    const p = PACTOS[carta.id];
    return { nome: p.nome, icone: p.icone, selo: `Pacto: +${Math.round(MOEDAS_POR_PACTO * 100)}% de moedas`, linhas: [p.texto], preco: p.preco, cor: p.cor };
  }
  if (carta.tipo === 'emblema') {
    const b = EMBLEMAS[carta.id];
    return { nome: b.nome, icone: b.icone, selo: 'Emblema', linhas: [b.texto], preco: b.preco, cor: b.cor };
  }
  if (carta.tipo === 'reliquia') {
    const r = RELIQUIAS[carta.id];
    return { nome: r.nome, icone: r.icone, selo: `Combina com ${r.combina}`, linhas: [r.texto], cor: r.cor };
  }
  if (carta.tipo === 'fusao') {
    const f = FUSOES[carta.id];
    const par = f.par.map((e) => PODERES[e].elemento).join(' + ');
    return { nome: f.nome, icone: f.icone, selo: `Fusão: ${par}${carta.nivel > 1 ? `, já no nível ${carta.nivel}` : ''}`, linhas: [f.resumo], cor: OURO, dourada: true };
  }
  if (carta.tipo === 'poder') {
    const p = dadosDoPoder(carta.id);
    const novo = carta.nivel === 1;
    return {
      nome: p.nome, icone: p.icone, cor: p.cor,
      selo: novo ? `Novo: ${p.elemento}` : `Nível ${carta.nivel}`,
      linhas: novo ? [p.resumo] : mudancasDoNivel(p, carta.nivel).map((m) => `${m.nome} ${m.antes} → ${m.depois}`),
    };
  }
  if (carta.tipo === 'amuleto') {
    const a = AMULETOS[carta.id];
    return { nome: a.nome, icone: a.icone, selo: carta.nivel > 1 ? `Nível ${carta.nivel}` : 'Novo amuleto', linhas: [a.texto], cor: 0xd9b45b };
  }
  const r = carta.id === 'brilho' ? BRILHO : RESERVAS[carta.id];
  return { nome: r.nome, icone: r.icone, selo: 'Reserva', linhas: [r.texto], cor: r.cor ?? 0x8fa3c8 };
}
