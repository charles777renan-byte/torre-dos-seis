import { NIVEL_DO_CAMINHO } from '../dados/caminhos.js';
import { seguirCaminho } from './caminhos.js';
import { ELEMENTOS } from '../dados/poderes.js';
import { aceitarPacto } from './pactos.js';
import { FUSOES, NIVEL_MAX_FUSAO, fusaoDoPar } from '../dados/fusoes.js';
import { MORADORES, PRATOS } from '../dados/vila.js';
import { PROVACOES } from '../dados/provacoes.js';
import { PROVACAO_MAXIMA } from './provacoes.js';
import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { NIVEL_MAX_AMULETO } from '../dados/amuletos.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { CHEFES } from '../dados/chefes.js';
import { EPICO, LENDARIO, MITICO, UNICO, MODELOS } from '../dados/equipamentos.js';
import { equipadas, lerColecao, modelosDe } from './equipamentos.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { aplicarCarta, dadosDoPoder, fusoesDisponiveis } from './cartas.js';
import { girarRuptura, rupturaCom } from './rupturas.js';
import { alvoAtual } from './plano.js';
import { NIVEL_MAX_TECNICA, NIVEIS_DE_TECNICA, TECNICAS } from '../dados/tecnicas.js';
import { aprenderTecnica, elementoNoMaximo, formaFinal, nivelDaTecnica } from './tecnicas.js';
import { aprenderTraco } from './tracos.js';
import { aprenderEmblema } from './emblemas.js';
import { cheia, guardarReliquia } from './reliquias.js';
import { carregar, ensaiar } from './salvamento.js';
import { conquistasNovas, vidaNova } from './conquistas.js';
import { aoTeclar } from './teclado.js';
import { tocar } from './som.js';
import { texto } from '../cenas/ui.js';

/** Uma de cada medalha, já esperando, para experimentar a entrega. */
const PRONTAS_NO_TREINO = ['golem', 'lich', 'volta5', 'mitica', 'asahiSol'];

/** O caderno de conquistas da sala: começa em branco e some quando você sai. Nada passa para o progresso. */
const cadernoNovo = () => ensaiar(0, { getItem: () => null }, (p) => {
  Object.assign(p, { vida: vidaNova(), conquistas: { ...conquistasNovas(), feitas: Object.fromEntries(PRONTAS_NO_TREINO.map((id) => [id, 1])) }, herois: Object.fromEntries(JOGAVEIS.filter((id) => id !== HEROI_PADRAO).map((id) => [id, 1])) });
});

/** Magias que cabem no modo de testes: é o que a tela de jogo consegue mostrar. */
export const MAGIAS_NO_TREINO = 5;
const JANELA = 5; // segundos da média de dano
const ENTRE_PEIXES = 0.3; // segundos de um salto ao outro, quando você chama vários
/** Os andares de onde uma subida pode começar. A sala conta a dificuldade a partir de um deles. */
export const COMECOS = Object.values(BLOCOS).map((b) => b.de).filter((de) => ANDARES[de - 1]);
const NOS_BLOCOS = { 5: 'nas Geleiras', 9: 'na Forja', 13: 'no Reino Morto', 17: 'na Cidade dos Céus' };
/** O que o botão da maré faz em cada fase, e o que a sala diz. */
const VIRAR = {
  baixa: ['aviso', 'A lava avisa e sobe.'], desce: ['aviso', 'A lava avisa e sobe outra vez.'],
  aviso: ['desce', 'A lava desistiu de subir.'], sobe: ['desce', 'A lava volta a descer.'], cheia: ['desce', 'A lava desce.'],
};
export const FASES = { baixa: 'baixa', aviso: 'avisando', sobe: 'subindo', cheia: 'cheia', desce: 'descendo' };

/** O nome de cada cena marcada, para a sala dizer o que vem. */
const CENAS = {
  veio: 'Cristais em fila', fila: 'Fila', trio: 'Alcateia', cardume: 'Cardume', sombra: 'Sombra da Serpente',
  fileira: 'Fileira de escudos', passos: 'Passos do Rei', muralha: 'A muralha', voo: 'Sombra no alto', ritual: 'O Ritual',
  vagonete: 'Vagonete', trem: 'O trem', montinhos: 'Montinhos', vazante: 'Vazante longa', cerca: 'Cerca de fogo',
  montagem: 'Linha de montagem', apagao: 'As luzes se apagam', cabos: 'Cabos no fundo',
  rastilho: 'Rastilho de Centelhas', ponte: 'A ponte que afunda', ilha: 'Ilha cercada',
};
export const nomeDaCena = (m) => (m.tipo === 'solo' || m.tipo === 'faixa' ? INIMIGOS[m.id].nome : m.tipo === 'voo' && m.fere === false ? 'A sombra passa' : CENAS[m.tipo]);

/** Como a sala começa: calma, com você decidindo o que aparece. */
export const AJUSTES = {
  imortal: true, // no fim da vida, ela volta cheia
  pronto: false, // esquiva, habilidade e Despertar sempre carregados
  semCartas: true, // subir de nível não abre cartas
  pecas: 'nenhuma', // ver PECAS_NO_TREINO
  melhorias: false, // todas as da loja, no máximo
  calmo: true, // a torre não manda inimigos, eventos nem chefe
  congelado: false, // só você se mexe
  eternos: false, // inimigos perdem vida, mas não caem
  contar: true, // conquistas saem e avisam, só no caderno da sala
  ritmo: 1, // velocidade do jogo
};

/** O que dá para vestir na sala: nada, a sua roupa, as três peças do herói numa raridade, ou uma das "Raras", que o botão vai trocando. */
export const PECAS_NO_TREINO = { nenhuma: 'Nenhuma', minhas: 'Minhas', epico: 'Épicas', lendario: 'Lendárias', mitico: 'Míticas', forja: 'Raras' };
/** As que cabem em qualquer herói. Cada Única vem sozinha, porque só se veste uma. As Secretas ficam para você achar. */
export const RARAS_NO_TREINO = { forja: 'as duas da Forja', nascidas: 'três que nascem Míticas', prodigio: MODELOS.prodigio.nome, ...Object.fromEntries(Object.entries(MODELOS).filter(([, m]) => m.fixa === UNICO).map(([id, m]) => [id, m.nome])) };
/** A próxima da roda, ou a primeira para quem vem de fora dela. */
export function girarRaras(escolha) { const ids = Object.keys(RARAS_NO_TREINO); return ids[(ids.indexOf(escolha) + 1) % ids.length]; }
const RARIDADE_NO_TREINO = { epico: EPICO, lendario: LENDARIO, mitico: MITICO };

/** Peças com que a sala começa. "minhas" são as que o herói veste no progresso; quem ainda está preso leva a cópia que receberia ao ser solto. */
export function pecasDoTreino(escolha, heroi, colecao) {
  if (escolha === 'minhas') return equipadas(lerColecao(colecao, [HEROI_PADRAO, heroi]), heroi);
  if (escolha === 'forja') return Object.keys(MODELOS).filter((id) => MODELOS[id].bloco === 3 && !MODELOS[id].dono).map((modelo, i) => ({ n: i + 1, modelo, raridade: LENDARIO, nivel: 1, extra: null }));
  if (escolha === 'nascidas') return ['estelar', 'desmedido', 'dado'].map((modelo, i) => ({ n: i + 1, modelo, raridade: MITICO, nivel: 1, extra: null }));
  if (RARAS_NO_TREINO[escolha]) return [{ n: 1, modelo: escolha, raridade: MODELOS[escolha].fixa, nivel: 1, extra: null }];
  const raridade = RARIDADE_NO_TREINO[escolha];
  return raridade === undefined ? [] : modelosDe(heroi).map((modelo, i) => ({ n: i + 1, modelo, raridade, nivel: 1, extra: null }));
}

export const nivelMaximo = (id) => (FUSOES[id] ? NIVEL_MAX_FUSAO : NIVEL_MAX_PODER);

/** Leva para o estado novo o que a sala lembrava. Sem nada lembrado, uma magia para começar. */
export function montarTreino(estado, { nivel = 1, poderes, caminhos = {}, tecnicas = {}, tracos = [], emblemas = [], reliquias = [], pactos = [], amuletos = {}, rupturas = {}, despertas = {}, lumes = 0, brilhos = 0, comeco = 1 } = {}) {
  estado.nivel = nivel;
  estado.poderes = { ...(poderes ?? { [HEROIS[estado.heroi].magia ?? 'fogo']: 1 }) };
  estado.fusoesFeitas = Object.keys(estado.poderes).filter((id) => FUSOES[id]);
  estado.caminhos = { ...caminhos };
  for (const [id, n] of Object.entries(tecnicas)) aprenderTecnica(estado, id, n);
  for (const id of tracos) aprenderTraco(estado, id);
  for (const id of emblemas) aprenderEmblema(estado, id);
  for (const id of reliquias) guardarReliquia(estado, id);
  for (const id of pactos) aceitarPacto(estado, id);
  estado.amuletos = { ...amuletos };
  estado.rupturas = Object.fromEntries(Object.entries(rupturas).filter(([magia]) => estado.poderes[magia]).map(([magia, r]) => [magia, { ...r }]));
  Object.assign(estado, { creditoDeRuptura: {}, despertas: { ...despertas }, lumes, brilhos, comeco });
}

/** Lumes que a sala oferece e de quanto em quanto o Brilho anda a cada clique. */
export const LUMES_NO_TREINO = 6;
export const BRILHOS_NO_TREINO = { passo: 10, maximo: 50 };

/** Mais uma luz; depois da última, volta a nenhuma. */
export const girarLume = (estado) => { estado.lumes = ((estado.lumes ?? 0) + 1) % (LUMES_NO_TREINO + 1); return estado.lumes; };

export function girarBrilho(estado) {
  const { passo, maximo } = BRILHOS_NO_TREINO;
  const novo = (Math.floor((estado.brilhos ?? 0) / passo) + 1) * passo;
  estado.brilhos = novo > maximo ? 0 : novo;
  return estado.brilhos;
}

/** A magia que está com esta Ruptura na sala, ou null. */
export const quemRompeu = (estado, id) => Object.keys(estado.rupturas ?? {}).find((magia) => rupturaCom(estado, magia, id)) ?? null;

/** O nível que se vê. A subida pode ter ido além do último andar pronto: a sala volta ao andar igual. */
export const andarDaSala = (andar) => (andar - 1) % ANDARES.length + 1;

/** Sobe um nível; no máximo, tira. Devolve o nível novo, 0 se saiu, ou null se não coube. */
export function girarMagia(estado, id) {
  const agora = estado.poderes[id] ?? 0;
  if (!agora && Object.keys(estado.poderes).length >= MAGIAS_NO_TREINO) return null;
  const novo = (agora + 1) % (nivelMaximo(id) + 1);
  estado.poderes = { ...estado.poderes, [id]: novo };
  if (!novo) {
    delete estado.poderes[id];
    if (estado.rupturas) delete estado.rupturas[id];
    if (estado.despertas) delete estado.despertas[id];
    // O caminho sai junto, a não ser que alguma fusão ainda herde dele.
    for (const magia of FUSOES[id]?.par ?? [id]) if (!estado.poderes[magia] && !herdeirasDe(estado, magia).length) delete estado.caminhos[magia];
  }
  estado.fusoesFeitas = Object.keys(estado.poderes).filter((k) => FUSOES[k]);
  return novo;
}

/** Fusões da sala que têm esta magia como mãe. */
export const herdeirasDe = (estado, magia) => Object.keys(estado.poderes).filter((id) => FUSOES[id]?.par.includes(magia));

/** Põe a magia no caminho, subindo-a até o nível dele; o caminho que já estava aceso sai. Devolve true, false ou null se a magia não coube. */
export function girarCaminho(estado, magia, id) {
  // Com uma fusão dela na sala e sem a magia solta, o caminho muda só a herança.
  const soHeranca = !estado.poderes[magia] && herdeirasDe(estado, magia).length > 0;
  if (estado.caminhos[magia] === id && (soHeranca || estado.poderes[magia] >= NIVEL_DO_CAMINHO)) { delete estado.caminhos[magia]; return false; }
  if (soHeranca) { seguirCaminho(estado, magia, id); return true; }
  if (!estado.poderes[magia] && Object.keys(estado.poderes).length >= MAGIAS_NO_TREINO) return null;
  estado.poderes = { ...estado.poderes, [magia]: Math.max(NIVEL_DO_CAMINHO, estado.poderes[magia] ?? 0) };
  seguirCaminho(estado, magia, id);
  return true;
}

/** Fusões que já podem sair, com a que você persegue na frente. */
export function fusoesProntas(estado) {
  const alvo = alvoAtual(estado);
  return fusoesDisponiveis(estado).sort((a, b) => (b === alvo) - (a === alvo));
}

/** O mesmo giro para as técnicas. */
export function girarTecnica(estado, id) {
  const agora = nivelDaTecnica(estado, id);
  if (!agora && Object.keys(estado.tecnicas).length >= NIVEIS_DE_TECNICA.length) return null;
  const novo = (agora + 1) % (NIVEL_MAX_TECNICA + 1);
  if (novo) aprenderTecnica(estado, id, novo); else delete estado.tecnicas[id];
  return novo;
}

/** Leva as técnicas ao último nível e as magias delas ao máximo, enquanto couberem. Devolve os nomes das formas prontas. */
export function prepararFormas(estado) {
  for (const id of Object.keys(estado.tecnicas)) {
    const { magia } = TECNICAS[id];
    aprenderTecnica(estado, id, NIVEL_MAX_TECNICA);
    if (!elementoNoMaximo(estado, magia) && (estado.poderes[magia] || Object.keys(estado.poderes).length < MAGIAS_NO_TREINO)) estado.poderes = { ...estado.poderes, [magia]: NIVEL_MAX_PODER };
  }
  return Object.keys(estado.tecnicas).filter((id) => formaFinal(estado, id)).map((id) => TECNICAS[id].final.nome);
}

/** O mesmo giro para os amuletos. */
export function girarAmuleto(estado, id) {
  const novo = ((estado.amuletos[id] ?? 0) + 1) % (NIVEL_MAX_AMULETO + 1);
  if (novo) estado.amuletos[id] = novo; else delete estado.amuletos[id];
  return novo;
}

/** Põe ou tira. Devolve true se entrou, false se saiu, ou null se não coube. */
export function alternar(estado, grupo, id) {
  if (estado[grupo][id]) { delete estado[grupo][id]; return false; }
  if (grupo === 'tracos') aprenderTraco(estado, id);
  else if (grupo === 'emblemas') aprenderEmblema(estado, id);
  else if (grupo === 'pactos') return aceitarPacto(estado, id) || null;
  else { if (cheia(estado)) return null; guardarReliquia(estado, id); }
  return true;
}

/**
 * O modo de testes, aberto pelo início do jogo. Fica no lugar de cena.teste, então nada que olha para ele salva,
 * e o progresso inteiro fica travado enquanto a cena existir (veja travarProgresso em salvamento.js).
 */
export class ModoTreino {
  constructor(cena, lembrado = {}) {
    this.cena = cena;
    this.ajustes = { ...AJUSTES, ...lembrado.ajustes };
    this.quantos = lembrado.quantos ?? 10;
    this.elite = Boolean(lembrado.elite);
    this.conquistas = lembrado.conquistas ?? cadernoNovo();
    this.gaveta = lembrado.gaveta ?? null; // a loja de mentira, com o que você já comprou nela
    this.vestiario = lembrado.vestiario ?? null; // o guarda-roupa com tudo solto
    this.veste = lembrado.veste ?? { ...carregar().colecao.veste };
    this.robo = false;
    this.medicao = null;
    this.golpes = []; // { t, valor } dos últimos segundos
    this.vezDaCena = 0; // qual cena marcada vem no próximo clique
    this.relogio = 0;
    this.placar = texto(cena, 10, 316, '', { contorno: true }).setScrollFactor(0).setDepth(100);
    aoTeclar(cena, { KeyF: () => this.fundir(), KeyT: () => this.abrir(), Tab: () => this.abrir() });
  }

  get imortal() { return this.ajustes.imortal; }

  get semCartas() { return this.ajustes.semCartas; }

  get calmo() { return this.ajustes.calmo; }

  /** Onde a luta anota conquistas, ou null se a sala não estiver contando. */
  get caderno() { return this.ajustes.contar ? this.conquistas : null; }

  /** O mundo pergunta por este nome antes de mandar horda e chefe. */
  get semSurgir() { return this.ajustes.calmo; }

  get congelado() { return this.ajustes.congelado; }

  get eternos() { return this.ajustes.eternos; }

  get ritmo() { return this.ajustes.ritmo; }

  /** Tudo o que faz a sala voltar igual quando a partida recomeça. */
  foto() {
    const { estado, idEspecial } = this.cena;
    return {
      heroi: estado.heroi, especial: idEspecial, andar: andarDaSala(estado.andar), comeco: this.comeco, nivel: estado.nivel, poderes: { ...estado.poderes }, caminhos: { ...estado.caminhos }, tecnicas: Object.fromEntries(Object.keys(estado.tecnicas).map((id) => [id, nivelDaTecnica(estado, id)])), amuletos: { ...estado.amuletos },
      tracos: Object.keys(estado.tracos), emblemas: Object.keys(estado.emblemas), reliquias: Object.keys(estado.reliquias), pactos: Object.keys(estado.pactos),
      rupturas: structuredClone(estado.rupturas ?? {}), despertas: { ...estado.despertas }, lumes: estado.lumes ?? 0, brilhos: estado.brilhos ?? 0,
      vila: { moradores: { ...estado.vila.moradores }, prato: estado.vila.prato }, provacao: estado.provacao,
      ajustes: { ...this.ajustes }, quantos: this.quantos, elite: this.elite, conquistas: this.conquistas, veste: { ...this.veste }, gaveta: this.gaveta, vestiario: this.vestiario,
    };
  }

  /** De que andar a dificuldade conta. O começo de um bloco só vale dele em diante. */
  get comeco() {
    const { andar, comeco = 1 } = this.cena.estado;
    return andarDaSala(andar) < comeco ? 1 : comeco;
  }

  abrir() {
    const { cena } = this;
    if (cena.morrendo >= 0) return;
    tocar('menu');
    cena.scene.pause();
    cena.scene.launch('Treino', { jogo: cena });
  }

  /** Quanto dano entrou agora, para a média. */
  contar(valor) { this.golpes.push({ t: this.relogio, valor }); }

  quadro(delta) {
    const { cena } = this;
    this.relogio += delta / 1000;
    if (this.ajustes.pronto) {
      const { especial, jogador, estado: { despertar: d } } = cena;
      especial.usos = especial.dados.usos;
      especial.recarga = 0;
      jogador.guardadas = jogador.maximoDeEsquivas;
      jogador.esperaEsquiva = 0;
      d.exaustao = 0;
      if (!d.ativo) d.pontos = d.custo;
    }
    if (this.semCartas) { cena.niveisPendentes = 0; cena.reliquiasPendentes = 0; cena.pecasPendentes = 0; cena.premios.length = 0; }
    if ((this.conta = (this.conta ?? 0) + 1) % 12) return;
    while (this.golpes.length && this.golpes[0].t < this.relogio - JANELA) this.golpes.shift();
    const soma = this.golpes.reduce((s, g) => s + g.valor, 0);
    this.placar.setText(`${Math.round(soma / JANELA)} de dano por segundo\n${cena.horda.vivos.length} inimigos     ${Math.round(cena.game.loop.actualFps)} FPS`);
  }

  // ---------- O que o painel faz. Cada ação devolve a frase que aparece embaixo ----------

  nivel(n) {
    const { cena } = this;
    const { tecnicas } = this.foto(); // elas ficam no nível em que você deixou
    cena.estado.nivel = n;
    cena.estado.energia = 0;
    for (const [id, q] of Object.entries(tecnicas)) aprenderTecnica(cena.estado, id, q);
    cena.niveisPendentes = 0;
    cena.recalcular();
    return `Nível ${n}.`;
  }

  vida(parte) {
    const { estado, atributos } = this.cena;
    estado.vida = Math.max(1, Math.round(atributos.vidaMax * parte));
    return `Vida em ${estado.vida} de ${atributos.vidaMax}.`;
  }

  despertar() {
    const d = this.cena.estado.despertar;
    Object.assign(d, { pontos: d.custo, exaustao: 0 });
    return 'Despertar cheio. Aperte E na luta.';
  }

  /** Três fusões de seis elementos sorteados, no máximo, e o Despertar cheio. */
  seisElementos() {
    const { cena } = this;
    const soltos = [...ELEMENTOS].sort(() => Math.random() - 0.5);
    const tres = [0, 2, 4].map((i) => fusaoDoPar(soltos[i], soltos[i + 1]));
    cena.estado.poderes = Object.fromEntries(tres.map((id) => [id, NIVEL_MAX_FUSAO]));
    cena.estado.fusoesFeitas = tres;
    Object.assign(cena.estado, { caminhos: {}, rupturas: {}, despertas: {}, creditoDeRuptura: {} });
    this.mudou();
    this.despertar();
    return `${tres.map((id) => FUSOES[id].nome).join(', ')}. Aperte E na luta.`;
  }

  /** Une as duas magias como numa subida, com a animação. Devolve false se nenhuma está pronta. */
  fundir(id = fusoesProntas(this.cena.estado)[0]) {
    const { cena } = this;
    if (!id || cena.morrendo >= 0) return false;
    aplicarCarta(cena.estado, { tipo: 'fusao', id });
    cena.recalcular();
    cena.scene.pause();
    cena.scene.launch('Fusao', { jogo: cena, id });
    return true;
  }

  mudou() { this.cena.sincronizarPoderes(); this.cena.recalcular(); }

  /** O mesmo clique das magias: põe, sobe até o máximo do andar e tira. */
  ruptura(id) {
    const { estado } = this.cena;
    const r = girarRuptura(estado, id);
    this.mudou();
    const { nome } = RUPTURAS[id];
    if (!r) return `${nome} não cabe em nenhuma magia livre da sala. Ponha outra magia ou tire uma Ruptura.`;
    return r.nivel ? `${dadosDoPoder(r.magia).nome} rompeu com ${nome}, nível ${r.nivel}.` : `${nome} saiu.`;
  }

  /** Lume e Brilho mudam a vida máxima: o que entrou já vem cheio. */
  luz(girar, nome) {
    const { cena } = this;
    const antes = cena.atributos.vidaMax;
    const quantos = girar(cena.estado);
    cena.recalcular();
    const { vidaMax } = cena.atributos;
    cena.estado.vida = Math.min(vidaMax, cena.estado.vida + Math.max(0, vidaMax - antes));
    return quantos ? `${nome}: ${quantos}. Vida máxima de ${vidaMax}.` : `Sem ${nome}.`;
  }

  /** Troca a dificuldade: a de quem veio do andar 1 ou a de quem começou direto num bloco. Cada toque passa ao começo seguinte que este andar aceita. */
  comecoDireto(andar) {
    const { estado } = this.cena;
    const servem = COMECOS.filter((de) => de <= andar);
    if (servem.length < 2) return `Isto só vale do andar ${COMECOS[1]} ao ${ANDARES.length}. Entre num deles antes.`;
    estado.comeco = servem[(servem.indexOf(this.comeco) + 1) % servem.length];
    this.irPara(andar, estado.noAndar);
    return estado.comeco > 1 ? `A torre agora conta do andar ${estado.comeco}, como para quem começa ${NOS_BLOCOS[estado.comeco]}.` : 'A torre agora conta do andar 1, como para quem veio das Ruínas.';
  }

  /** Enche ou esvazia a lava, fora da hora. */
  mare() {
    const { mare } = this.cena;
    if (!mare?.ativa) return `Não há lava neste andar. Entre na Forja: do ${BLOCOS.forja.de} ao ${ANDARES.length}.`;
    const [fase, frase] = VIRAR[mare.fase];
    mare.forcar(fase);
    return frase;
  }

  /** Todas as esteiras correm para o outro lado por um tempo. */
  esteiras() {
    const { esteiras } = this.cena;
    if (!esteiras?.ativa) return 'Não há esteiras neste andar. Entre na Oficina dos Autômatos.';
    esteiras.virar(6);
    return 'As esteiras vão virar.';
  }

  /** Põe a Bigorna ao lado. Ela só faz sentido onde há lava. */
  bigorna() {
    const { bigorna, mare } = this.cena;
    if (!bigorna) return 'A Bigorna não está nesta sala.';
    if (mare && !mare.ativa) return `A Bigorna só surge onde há lava. Entre na Forja: do ${BLOCOS.forja.de} ao ${ANDARES.length}.`;
    return bigorna.surgir() === false ? 'Não há chão seco para a Bigorna por perto. Ande um pouco.' : 'A Bigorna surgiu por perto. Encoste nela por 1 segundo.';
  }

  /** Entra num andar, num segundo dele, com a sala vazia. */
  irPara(andar, segundo = 0) {
    const { cena } = this;
    this.limpar(true);
    this.vezDaCena = 0;
    cena.estado.andar = andar - 1;
    if ((cena.estado.comeco ?? 1) > andar) cena.estado.comeco = 1;
    cena.trocarDeAndar();
    const subidos = andar - (cena.estado.comeco ?? 1);
    Object.assign(cena.estado, { noAndar: segundo, tempo: subidos * 300 + segundo, vencidos: subidos });
    // O que já teria acontecido até ali não vem todo de uma vez.
    const { mundo } = cena;
    mundo.pularPara(segundo);
    cena.santuarios.proximo = Math.max(cena.santuarios.proximo, segundo + 20);
    return `Andar ${andar}: ${mundo.andar.nome}${this.calmo ? '' : ', com a torre agindo'}.`;
  }

  evento(id, nome) {
    const { mundo, estado } = this.cena;
    mundo.calendario.forcar(id, estado.noAndar, 2);
    return `${nome}: começa em 2 segundos.`;
  }

  chefe(id) {
    const { mundo, horda } = this.cena;
    if (mundo.chefes.length >= 2) return 'Dois chefes de cada vez é o máximo.';
    if (mundo.vencido || mundo.caiu) return 'Com a escadaria aberta não vem chefe. Escolha um andar antes.';
    const antes = mundo.chefes.length;
    mundo.chamarChefe(id);
    return mundo.chefes.length > antes ? `${CHEFES[id].nome} está chegando.` : `Não coube: há ${horda.vivos.length} inimigos na sala.`;
  }

  vencerChefe() {
    const { cena } = this;
    const c = cena.mundo.chefes[0];
    if (!c) return 'Não há chefe na sala.';
    if (c.e.intocavel) return `${c.dados.nome} ainda não pode ser ferido. Volte à luta por um instante.`;
    cena.abater(c.e);
    return `${c.dados.nome} caiu.`;
  }

  escadaria() {
    const { mundo, jogador } = this.cena;
    if (mundo.chefes.length) return 'Vença o chefe antes de abrir a escadaria.';
    if (mundo.vencido || mundo.caiu) return 'A escadaria já está aberta.';
    mundo.chamou = true;
    mundo.caiu = { x: jogador.x, y: jogador.y - 110 };
    return 'A escadaria se abre assim que você voltar.';
  }

  santuario(id, nome) {
    this.cena.santuarios.criar(id);
    return `${nome} por perto. Siga a seta na borda.`;
  }

  /** Põe por perto o que alguém da Vila perdeu. Aqui ele não é guardado. */
  pertence(id) {
    this.cena.santuarios.criarPertence(id);
    return `${MORADORES[id].objeto} por perto. Siga a seta branca na borda.`;
  }

  /** Serve um prato de Berta, ou nenhum. Vale na hora, e o Ensopado volta a poder segurar um golpe. */
  servir(id) {
    Object.assign(this.cena.estado.vila, { prato: id, gasto: false });
    return id ? `${PRATOS[id].nome} servido.` : 'Sem prato.';
  }

  /** Uma Provação de Orin acima; depois da última, nenhuma. Quem já está na luta segue como era. */
  provar() {
    const { estado, mundo } = this.cena;
    estado.provacao = ((estado.provacao ?? 0) + 1) % (PROVACAO_MAXIMA + 1);
    mundo.porProvacao();
    mundo.elites = mundo.elites.filter((t) => t > estado.noAndar);
    return estado.provacao ? `Provação ${estado.provacao}: ${PROVACOES.slice(0, estado.provacao).map((d) => d.regra.toLowerCase()).join('; ')}.` : 'Sem Provação.';
  }

  /** Chama um, ou o trio inteiro de lobos, e devolve quantos vieram. No gelo, o peixe sai de um buraco, um depois do outro; fora dele, já cai no chão. */
  chamar(id, p, vez) {
    const { cena } = this;
    const { buraco, matilha, semElite } = INIMIGOS[id];
    if (this.elite && !semElite) return cena.surgirElite(id, p) ? 1 : 0;
    if (matilha) return cena.surgirGrupo(id, 1, p).length;
    const gelo = buraco && !cena.buracos.fechado && cena.chao.geloPerto(p.x, p.y, 60);
    if (gelo) { cena.buracos.abrir(gelo.x, gelo.y, vez * ENTRE_PEIXES, id); return 1; }
    return cena.surgir(id, 1, p) ? 1 : 0;
  }

  inimigos(id) {
    const { cena } = this;
    const { nome, maximo, buraco } = INIMIGOS[id];
    let vieram = 0;
    for (let i = 0; vieram < this.quantos && i < this.quantos; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 110 + Math.random() * 90;
      const p = { x: cena.jogador.x + Math.cos(a) * d, y: cena.jogador.y + Math.sin(a) * d * 0.8 };
      if (this.elite && !cena.horda.vagas) break;
      if (!cena.horda.cabe(id, buraco ? cena.buracos.aCaminho : 0)) break;
      vieram += this.chamar(id, p, i);
    }
    if (vieram) return `${vieram} ${nome}${this.elite && !INIMIGOS[id].semElite ? ' de elite' : ''} em volta de você.`;
    return maximo && cena.horda.vagas ? `${nome}: a torre só aceita ${maximo} de cada vez.` : 'A sala está cheia: 300 inimigos.';
  }

  /** As cenas marcadas das Geleiras, fora da hora. */
  momento(tipo) {
    const { cena } = this;
    const { chao, momentos, jogador } = cena;
    if (tipo === 'cena') return this.proximaCena();
    if (tipo === 'bloco') return cena.barreiras.erguer(jogador.x + 70, jogador.y) ? 'Um bloco de gelo à sua direita. Ele derrete em 12 segundos.' : 'Já há um bloco ali.';
    if (tipo === 'trio') { momentos.agir({ tipo, elite: true, faixa: true }); return 'O Alfa vem com dois lobos.'; }
    if (!chao.tipo) return 'Isto vem de baixo do gelo, e aqui não há gelo no chão. Escolha outro andar das Geleiras.';
    if (tipo === 'cardume') { momentos.agir({ tipo }); return 'O cardume cruza você em fila.'; }
    momentos.agir({ tipo, vezes: 2, intervalo: 6 });
    return 'A sombra passa duas vezes embaixo de você.';
  }

  /** A próxima cena marcada do andar, fora da hora: cada clique traz a seguinte. */
  proximaCena() {
    const { momentos, mundo } = this.cena;
    const { cenas } = this;
    if (!cenas.length) return 'Este andar não tem cenas marcadas.';
    // Com o guardião na sala, ou caído, a torre não começa mais nada.
    if (mundo.chefes.length || mundo.vencido || mundo.caiu) return 'Com o guardião na sala, ou a escadaria aberta, as cenas não vêm.';
    const vez = this.vezDaCena % cenas.length;
    this.vezDaCena = vez + 1;
    const m = cenas[vez];
    momentos.agir(m);
    return `${nomeDaCena(m)}: cena ${vez + 1} de ${cenas.length} deste andar.${momentos.pendente === m ? ' Não coube agora: ela tenta por mais 8 segundos.' : ''}`;
  }

  /** As cenas do andar que dá para chamar. O ninho e a quietude são o próprio lugar, e não uma cena. */
  get cenas() { return (this.cena.mundo.andar.momentos ?? []).filter((m) => m.tipo !== 'ninho' && m.tipo !== 'quietude'); }

  /** Qual cena o próximo clique traz, ou null onde não há nenhuma. */
  get cenaDaVez() { const { cenas } = this; return cenas.length ? nomeDaCena(cenas[this.vezDaCena % cenas.length]) : null; }

  formar(tipo) {
    this.cena.mundo.formar(tipo, 30);
    return tipo === 'cerco' ? 'A horda fecha a roda.' : 'A horda vem em fila.';
  }

  encher() {
    const { cena } = this;
    while (cena.horda.vagas) if (!cena.surgir(cena.mundo.sortear())) break;
    return `${cena.horda.vivos.length} inimigos na sala.`;
  }

  /** Tira inimigos e perigos. "tudo" leva também chefes, evento, santuários e a escadaria. */
  limpar(tudo = false) {
    const { cena } = this;
    const { mundo, escadaria } = cena;
    if (tudo) {
      for (const c of mundo.chefes) { c.e.controle = null; c.cair(); }
      mundo.chefes.length = 0;
      mundo.caiu = mundo.desfaz = null;
      cena.efeitos.congelado = 0;
      cena.desfecho?.limpar();
      cena.celebracao?.limpar();
      Object.assign(escadaria, { aberta: false, subindo: 0 });
      escadaria.esconder();
      escadaria.veu.setVisible(false);
      mundo.calendario.forcado = null;
    }
    const chefes = new Set(mundo.chefes.map((c) => c.e));
    // Antes da horda: quem está debaixo da terra não está entre os vivos.
    for (const m of [cena.horda.torretas, cena.horda.prensas, cena.horda.centelhas, cena.horda.cinzas, cena.tocas, cena.barris, cena.rastros, cena.magmas]) m?.limpar?.();
    for (const e of cena.horda.vivos) if (e.vivo && !chefes.has(e)) { e.vivo = false; e.sprite.setVisible(false); }
    // Com o painel aberto o jogo está parado: sem isto, os lugares só se abririam ao voltar, e o próximo clique não chamaria ninguém.
    cena.horda.alcateias?.avancar(0);
    cena.horda.recolher?.();
    cena.ossadas.limpar();
    cena.buracos?.limpar?.();
    if (tudo) { cena.barreiras?.limpar?.(); cena.momentos?.limpar?.(); cena.chao?.esvaziar?.(); }
    // Uma cena que perdeu os corpos no meio não pode ficar esperando por eles.
    else for (const m of ['doForte', 'doNinho', 'dasMinas', 'doRio', 'daOficina', 'doVulcao']) cena.momentos?.[m]?.limpar?.();
    cena.nascimentos.length = 0;
    if (!chefes.size) cena.perigos.lista.length = 0;
    cena.projeteis.apagarNoCirculo(0, 0, Infinity);
    return 'Sala vazia.';
  }
}
