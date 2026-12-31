import { PODERES, PISO_DO_SANGUE } from '../dados/poderes.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { SOPRO } from '../dados/inimigosDoNinho.js';
import { ANDARES, BLOCOS, cartasDoComeco } from '../dados/andares/index.js';
import { HEROIS, JOGAVEIS, HEROI_PADRAO } from '../dados/herois.js';
import { minutoDaTorre, furiaDaTorre, danoDaTorre } from '../sistemas/torre.js';
import { ModoTreino, montarTreino, pecasDoTreino } from '../sistemas/treino.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { caminhoDe, caminhosDevidos, numerosDe } from '../sistemas/caminhos.js';
import { nivelDaTecnica, tecnicasDevidas } from '../sistemas/tecnicas.js';
import { criarGolpe } from '../golpes/index.js';
import { GOLPE_DA_FONTE, GRAU_MAXIMO } from '../dados/golpes.js';
import { ESPECIAIS, especialDe } from '../dados/especiais.js';
import { Uniao } from '../entidades/Uniao.js';
import { UNIAO } from '../dados/uniao.js';
import { uniaoDe } from '../sistemas/uniao.js';
import { doPacto, manaExtra, parteDaCura } from '../sistemas/pactos.js';
import { DESPERTAR } from '../dados/despertar.js';
import { Herancas } from '../entidades/Herancas.js';
import { Marcas } from '../entidades/Marcas.js';
import { Brasas } from '../entidades/Brasas.js';
import { dadosDoPoder, descreverCarta, fusoesDisponiveis, resolverNiveis } from '../sistemas/cartas.js';
import { REGRA, BRILHO } from '../dados/rupturas.js';
import { andarDeInicio, jaSaiu } from '../sistemas/mapa.js';
import { Chao } from '../sistemas/chao.js';
import { Barreiras } from '../entidades/Barreiras.js';
import { Mare } from '../entidades/Mare.js';
import { Tempera } from '../entidades/Tempera.js';
import { Esteiras } from '../entidades/Esteiras.js';
import { Buracos } from '../entidades/Buracos.js';
import { Momentos } from '../entidades/Momentos.js';
import { Lume } from '../entidades/Lume.js';
import { Rastros } from '../entidades/Rastros.js';
import { Magmas } from '../entidades/Magmas.js';
import { criarEstado } from '../sistemas/estado.js';
import { calcularAtributos } from '../sistemas/atributos.js';
import { ganharEnergia, manaDoNivel } from '../sistemas/niveis.js';
import { Surgimento, pontoDeSurgimento, multiplicadorVida } from '../sistemas/surgimento.js';
import { direcao, aoTeclar } from '../sistemas/teclado.js';
import { ativar, avancarDespertar, atributosDoInstante, poderDominante, pontuar } from '../sistemas/despertar.js';
import { tracosDevidos, tracosNoInstante, avancarTracos, contarAbate, contarCristais, soltarGolpeUnico } from '../sistemas/tracos.js';
import { TRACOS } from '../dados/tracos.js';
import { bonusDe, equipadas, forcaDoEquipamento } from '../sistemas/equipamentos.js';
import { ganhoDe, melhoriasCompletas } from '../sistemas/loja.js';
import { SORTEIOS_INICIAIS, BANIMENTOS } from '../dados/jogador.js';
import { emblemasDevidos, avancarEmblemas, emblemasNoInstante, abateNosEmblemas, forcaDosEmblemas, parteDaFonte } from '../sistemas/emblemas.js';
import { ESQUIVA } from '../dados/movimento.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { forcaDasReliquias, reliquiasNoInstante } from '../sistemas/reliquias.js';
import { avancarFrenesi, contarNoFrenesi, energiaDoFrenesi } from '../sistemas/frenesi.js';
import { Dicas } from '../sistemas/dicas.js';
import { pronto } from '../sistemas/despertar.js';
import { Reliquias } from '../entidades/Reliquias.js';
import { Pratos } from '../entidades/Pratos.js';
import { Cacadas } from '../entidades/Cacadas.js';
import { levarDaVila } from '../sistemas/vila.js';
import { provacaoDoComeco } from '../sistemas/provacoes.js';
import { Dons } from '../entidades/Dons.js';
import { Tracos } from '../entidades/Tracos.js';
import { MITICO } from '../dados/equipamentos.js';
import { Santuarios } from '../entidades/Santuarios.js';
import { Bigorna } from '../entidades/Bigorna.js';
import { Escadaria } from '../entidades/Escadaria.js';
import { Ossadas } from '../entidades/Ossadas.js';
import { carregar, comecarDia, registrarDesperta, registrarAndar, registrarPartida, registrarProvacao, libertar, cenaPorVer, travarProgresso, conferirConquistas } from '../sistemas/salvamento.js';
import { especialDoDia, hoje, levarDia } from '../sistemas/dia.js';
import { REGRAS } from '../dados/dia.js';
import { conferirMissoes, levarMissoes } from '../sistemas/missoes.js';
import { anunciar, calarAvisos } from '../sistemas/conquistas.js';
import { fotografar, guardarSubida, largarSubida, voltarEstado } from '../sistemas/subida.js';
import { Mundo } from '../sistemas/mundo.js';
import { contarAndarNovo, contarQueda, contarUso } from '../sistemas/conta.js';
import { Efeitos } from '../sistemas/efeitos.js';
import { Desfecho } from '../sistemas/desfecho.js';
import { Celebracao } from '../sistemas/celebracao.js';
import { Cenario } from '../sistemas/cenario.js';
import { tocar, ouvir } from '../sistemas/som.js';
import { ModoTeste, TESTE } from '../sistemas/teste.js';
import { Jogador } from '../entidades/Jogador.js';
import { Horda } from '../entidades/Horda.js';
import { Perigos } from '../entidades/Perigos.js';
import { Pedras } from '../entidades/Pedras.js';
import { Projeteis } from '../entidades/Projeteis.js';
import { Energia } from '../entidades/Energia.js';
import { criarPoder } from '../poderes/index.js';
import { AO_DESPERTAR, DESPERTAS } from '../dados/despertas.js';
import { FUSOES } from '../dados/fusoes.js';
import { contarProva, desperta, provaDe } from '../sistemas/despertas.js';
import { adiantarDesperta } from '../arte/efeitosDespertos.js';
import { criarEspecial } from '../especiais/index.js';
import { folhaDe } from '../arte/vestir.js';
import { prepararAndar } from '../arte/sobDemanda.js';
import { gerarEfeitosDaForja } from '../arte/efeitosDaForja.js';
import { gerarSinaisDasMarcas } from '../arte/sinaisDasMarcas.js';
import { gerarEfeitosDasRaras } from '../arte/efeitosDasRaras.js';
import { comecarAndar } from '../sistemas/feitos.js';
import { TELA } from '../sistemas/tela.js';
import { Contraste } from '../sistemas/contraste.js';
import { Luz } from '../sistemas/luz.js';

const FONTE_DE_ALIADO = 'legiao'; // uma das fusões que as relíquias e os emblemas tratam como aliados
const RITMO_DE_GUARDAR = 10; // segundos de luta entre uma gravação e outra dos ganhos
const ESPERA_DO_NASCIMENTO = 3; // segundos que um filhote espera por vaga na horda
const DE_ELITE = { elite: true, reserva: true };
const CEU = 60; // pixels por segundo com que a tela se ajeita para um guardião alto
const BREVE = 0.5; // segundos que a faixa ainda fica quando uma dica urgente pede a vez
const SEGURADO = 0xaab4c4; // o número do que ficou no broquel

export class Jogo extends Phaser.Scene {
  constructor() { super('Jogo'); }

  /** Sem "especial", "pecas" ou "heroi" informados, usa o que foi escolhido na preparação. "ponto" continua uma subida guardada. "comeco" é o andar em que ela começa. "dia" é o Andar do Dia: true ou, nas medições, o que ele traz. */
  create({ especial, pecas, heroi, ponto = null, treino = null, comeco = null, provacao = 0, dia = null } = {}) {
    // O Phaser repete os dados da última vez quando a cena recomeça sem nenhum: um ponto só vale uma vez.
    this.scene.settings.data = {};
    travarProgresso(Boolean(treino));
    if (dia === true) dia = comecarDia(hoje());
    if (dia) { ({ heroi } = dia); comeco = BLOCOS[dia.bloco].de; }
    const salvo = carregar();
    if (dia && !TESTE) especial = especialDoDia(salvo, heroi);
    this.setsuLivre = Boolean(salvo.herois.setsu); // o ninho do andar 8 já está vazio
    if (treino) { heroi = treino.heroi; especial = treino.especial; pecas = pecasDoTreino(treino.ajustes?.pecas, heroi ?? HEROI_PADRAO, salvo.colecao); }
    this.estado = ponto ? voltarEstado(ponto) : criarEstado(heroi ?? (TESTE ? HEROI_PADRAO : salvo.heroi));
    // Fora dos testes, só se começa num bloco já aberto. Precisa ser antes do Mundo, que entra no andar do estado.
    if (!ponto) this.estado.comeco = this.estado.andar = TESTE || treino ? comeco ?? treino?.comeco ?? 1 : andarDeInicio(salvo, comeco ?? 1);
    // O prato fica o do começo da subida; quem voltou para a Vila no meio dela já conta.
    if (ponto) this.estado.vila.moradores = { ...salvo.vila.moradores };
    else if (treino) this.estado.vila = { moradores: { ...treino.vila?.moradores }, prato: treino.vila?.prato ?? null, gasto: false, primeira: null };
    else if (!TESTE) this.estado.vila = levarDaVila(salvo.vila);
    if (dia) this.estado.dia = levarDia(dia); // antes do Mundo, que lê as regras e sorteia os eventos
    else if (!ponto) this.estado.provacao = TESTE ? provacao : treino ? treino.provacao ?? 0 : provacaoDoComeco(salvo, this.estado.comeco); // antes do Mundo, que a lê ao entrar no andar
    // A skin muda só a folha de onde saem os quadros. As medições usam sempre a roupa de sempre.
    this.skin = TESTE ? null : (treino?.veste ?? salvo.colecao.veste)[this.estado.heroi] ?? null;
    this.folha = folhaDe(this, this.estado.heroi, this.skin);
    this.idEspecial = ponto?.especial ?? especialDe(this.estado.heroi, especial ?? salvo.especial);
    // No modo de teste, só entram as peças pedidas, para as medições não dependerem da coleção.
    this.pecas = ponto?.pecas ?? pecas ?? (TESTE ? [] : equipadas(salvo.colecao, this.estado.heroi));
    // As melhorias da loja também ficam fora das medições. Na sala de testes, um botão liga todas.
    this.melhorias = treino ? (treino.ajustes?.melhorias ? melhoriasCompletas() : {}) : TESTE ? {} : salvo.loja.melhorias;
    this.pecasPendentes = 0;
    this.premios = []; // peças Únicas e Secretas para mostrar
    this.achadas = []; // peças que ficaram com você nesta partida
    this.reliquiasPendentes = 0;
    this.bigornasPendentes = 0; // a Bigorna tocada, esperando a escolha
    this.pactosPendentes = 0; // altares tocados, esperando resposta
    this.oferta = null; // as três peças que o chefe mostrou, até você escolher
    this.faltaMagia = false;
    this.ponto = ponto; // de onde se continua se a página fechar
    this.encerrada = false;
    this.semGuardar = 0;
    this.melhores = ponto?.melhores ?? null;
    this.tempoDoBloco = ponto?.tempoDoBloco ?? null;
    if (!ponto && !TESTE && !treino) this.estado.missoes = levarMissoes(salvo.missoes.ids);
    this.missoesAgora = []; // as que acabaram de sair, para o pergaminho mostrar
    this.estado.id ??= Date.now(); // não deixa a mesma subida ser paga duas vezes, se o jogo estiver aberto em duas abas
    if (!ponto) { this.vestir(); this.comecar(); }
    if (treino) { montarTreino(this.estado, treino); this.faltaMagia = false; }
    this.quedas = []; // a hora de cada abate recente, para contar os que vêm juntos
    this.semConferir = 0;
    this.camaraLenta = 0;
    this.ritmoLento = 1;
    this.impulso = 0; // segundos de dano extra depois de um Por um Fio
    this.ardendo = false;
    this.chefesVencidos = new Set(ponto?.chefesVencidos);
    this.venceu = false;
    this.decidindo = false; // a tela de vitória está aberta; as cartas esperam
    this.dicas = TESTE || treino ? null : new Dicas();
    this.enredada = false;
    this.corDaAura = 0xffffff;
    this.atuais = {};
    this.recalcular();
    if (!ponto) this.estado.vida = this.atributos.vidaMax;
    gerarEfeitosDaForja(this);
    gerarSinaisDasMarcas(this);
    gerarEfeitosDasRaras(this, this.pecas.map((q) => q.modelo));
    prepararAndar(ANDARES[(this.estado.andar - 1) % ANDARES.length]);
    this.cenario = new Cenario(this);
    this.energia = new Energia(this);
    this.horda = new Horda(this);
    this.jogador = new Jogador(this);
    this.efeitos = new Efeitos(this);
    this.desfecho = new Desfecho(this);
    this.celebracao = new Celebracao(this);
    this.perigos = new Perigos(this);
    this.pedras = new Pedras(this); // as da Erupção: o evento e quem o absorve
    this.projeteis = new Projeteis(this);
    // Antes do Mundo, que põe cada um deles no andar.
    this.mare = new Mare(this); // a lava da Forja; o chão pergunta por ela
    this.tempera = new Tempera(this);
    this.esteiras = new Esteiras(this); // as da Oficina
    this.chao = new Chao(this);
    this.barreiras = new Barreiras(this);
    this.buracos = new Buracos(this);
    this.momentos = new Momentos(this);
    this.lume = new Lume(this);
    this.rastros = new Rastros(this); // o fogo da horda no chão
    this.magmas = new Magmas(this);
    this.mundo = new Mundo(this, ponto?.ordem);
    this.reliquias = new Reliquias(this);
    this.pratos = new Pratos(this);
    this.cacadas = new Cacadas(this);
    this.dons = new Dons(this);
    this.tracos = new Tracos(this);
    this.santuarios = new Santuarios(this);
    this.bigorna = new Bigorna(this);
    this.escadaria = new Escadaria(this);
    this.ossadas = new Ossadas(this);
    this.surgimento = new Surgimento();
    this.poderes = {};
    this.aliados = [];
    this.estilhacos = [];
    this.nascimentos = [];
    this.energiaExtra = 0;
    this.dividaDeGrupo = 0;
    this.niveisPendentes = ponto || treino ? 0 : cartasDoComeco(this.estado.comeco); // quem começa num bloco mais alto escolhe mais
    this.recado = null; // aviso curto, sem parar a luta: { texto, falta }
    this.recados = []; // os que esperam a vez
    this.brilhosDeAgora = { quantos: 0, ate: 0 };
    this.brasas = new Brasas(this);
    this.herancas = new Herancas(this);
    this.marcas = new Marcas(this); // o que cada fusão deixa em cada tipo de inimigo
    this.uniao = new Uniao(this);
    this.golpe = criarGolpe(this);
    this.especial = criarEspecial(this, this.idEspecial);
    this.luz = new Luz(this);
    this.contraste = new Contraste(this);
    this.olho = { x: this.jogador.x, y: this.jogador.y, folga: 0, ceu: 0 }; // para onde a tela olha
    this.morrendo = -1;
    this.batida = 0;
    if (ponto) this.retomar(ponto);
    else for (const id of this.estado.dia?.regras ?? []) this.recadear(`Regra do dia: ${REGRAS[id].texto}`);

    this.scene.launch('Interface', { jogo: this });
    aoTeclar(this, {
      Space: () => this.usarEspecial(),
      KeyQ: () => this.esquivar(),
      KeyJ: () => this.esquivar(),
      KeyE: () => this.despertar(),
      Escape: () => this.pausar(),
      KeyP: () => this.pausar(),
      Enter: () => this.desfecho.pular(),
      ...(TESTE ? {} : { KeyC: () => this.contraste.alternar() }), // nas medições, a tecla C chama o chefe
    });
    this.input?.on(Phaser.Input.Events.POINTER_DOWN, () => this.desfecho.pular());
    const semFoco = () => { if (!TESTE) this.pausar(); };
    this.game.events.on(Phaser.Core.Events.BLUR, semFoco);
    this.game.events.on(Phaser.Core.Events.HIDDEN, semFoco);
    const aoFechar = () => this.guardar();
    globalThis.addEventListener('pagehide', aoFechar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      // O que saiu na sala de testes não é anunciado fora dela.
      if (treino) { calarAvisos(); this.scene.stop('Medalha'); }
      this.game.events.off(Phaser.Core.Events.BLUR, semFoco);
      this.game.events.off(Phaser.Core.Events.HIDDEN, semFoco);
      globalThis.removeEventListener('pagehide', aoFechar);
      travarProgresso(false);
      this.scene.stop('Interface');
    });
    this.treino = treino ? new ModoTreino(this, treino) : null;
    this.teste = this.treino ?? (TESTE ? new ModoTeste(this) : null);
    if (treino?.andar > 1) this.treino.irPara(treino.andar);
    this.desenhar();
  }

  /** Devolve à cena o que a subida guardada lembrava. O estado e as peças já voltaram. */
  retomar(ponto) {
    for (const k of ['energiaExtra', 'premios', 'achadas', 'oferta']) this[k] = structuredClone(ponto[k]);
    for (const k of ['niveisPendentes', 'reliquiasPendentes', 'pecasPendentes', 'pactosPendentes']) this[k] = Math.max(0, ponto[k] ?? 0); // subidas de antes dos pactos não têm o último
    Object.assign(this.especial, { usos: ponto.usos, recarga: ponto.recarga });
    this.dons.renasceu = ponto.renasceu;
    this.reliquias.voltou = ponto.voltou;
    if (ponto.escadaria) this.mundo.voltarNaEscadaria(ponto.escadaria.escolha);
  }

  /** Guarda a subida. "chegou" diz que o andar acabou de começar; com o guardião vencido, o ponto acompanha você até a escadaria. */
  guardar(chegou = false) {
    if (this.teste || this.encerrada) return;
    this.semGuardar = 0;
    if (this.morrendo < 0 && (chegou || this.mundo.caiu || this.mundo.vencido)) this.ponto = fotografar(this);
    guardarSubida({ ponto: this.ponto, agora: { estado: this.estado, especial: this.idEspecial } });
  }

  /** Subir outra vez é com quem estava subindo, que numa subida guardada pode não ser quem está na Preparação. */
  deNovo(cena) { return this.treino && cena === 'Jogo' ? { treino: this.treino.foto() } : cena === 'Jogo' && this.estado.dia ? { dia: true } : cena === 'Jogo' ? { heroi: this.estado.heroi, especial: this.idEspecial, comeco: this.estado.comeco ?? 1 } : undefined; }

  /** A subida terminou: some o ponto e ficam os recordes, as moedas e as descobertas. */
  encerrar() {
    // Pedir duas vezes não paga duas vezes.
    if (this.encerrada) return this.resultado;
    this.encerrada = true;
    this.verMissoes();
    largarSubida();
    return this.resultado = registrarPartida(this.estado, this.idEspecial);
  }

  /** Quadro de uma pose do herói em jogo: 'corre_1' → 'nagi_corre_1'. */
  quadro(pose) { return `${this.estado.heroi}_${pose}`; }

  /** Quem tem magia própria já entra com ela; os outros escolhem, ou a pediram ao Arquimago antes de subir. As Luvas de Aprendiz valem para todos. */
  comecar() {
    const { magia } = HEROIS[this.estado.heroi];
    const { aprendiz } = this.estado.equipamento.efeitos;
    const { primeira } = this.estado.vila;
    const comeca = magia ?? primeira;
    if (comeca) this.estado.poderes[comeca] = aprendiz ? 2 : 1;
    this.faltaMagia = !comeca || Boolean(aprendiz?.segunda);
    if (primeira && primeira !== comeca) this.estado.prometida = primeira;
  }

  /** Leva para a partida o que as peças equipadas e as melhorias da loja dão. */
  vestir() {
    const { estado } = this;
    estado.equipamento = bonusDe(this.pecas);
    estado.sorteios = Math.max(0, SORTEIOS_INICIAIS + estado.equipamento.sorteios + ganhoDe(this.melhorias, 'baralho'));
    estado.banimentos = Math.max(0, BANIMENTOS + estado.equipamento.banimentos + ganhoDe(this.melhorias, 'tesoura'));
    estado.conta.vestidas = this.pecas.length;
    estado.primeiraLivre = ganhoDe(this.melhorias, 'pagina') > 0;
    const { ferreiro, colecionadora } = estado.equipamento.efeitos;
    estado.sorteioGratis = Boolean(ferreiro?.segunda);
    if (colecionadora) this.reliquiasPendentes = colecionadora.segunda ? 2 : 1;
  }

  /** Peça viva: um chefe caiu, e as Míticas crescem. */
  fortalecer() {
    if (!this.pecas.some((q) => q.raridade === MITICO)) return;
    this.estado.equipamento = bonusDe(this.pecas, this.estado.chefes);
    this.recalcular();
    this.efeitos.anim('anel_luz', 6, this.jogador.x, this.jogador.y, { escala: 1.6, duracao: 0.5, camada: 19 });
  }

  recalcular() {
    this.atributos = calcularAtributos(this.estado);
    this.estado.vida = Math.min(this.estado.vida, this.atributos.vidaMax);
    atributosDoInstante(this.atributos, this.estado.despertar, this.enredada, this.atuais);
    emblemasNoInstante(this.estado.emblemas, this.atuais);
    reliquiasNoInstante(this.estado, this.atuais, this.atributos.vidaMax);
    this.dons?.noInstante(this.atuais);
  }

  pausar() {
    if (this.scene.isActive() && this.morrendo < 0) {
      this.guardar();
      this.scene.pause();
      this.scene.launch('Pausa', { jogo: this });
    }
  }

  update(_, delta) {
    let dt = Math.min(delta, 50) / 1000;
    if (this.faltaMagia || !this.treino && !Object.keys(this.estado.poderes).length) { this.faltaMagia = false; this.abrirCartas(true); return; }
    this.teste?.quadro(delta);
    if (!this.teste?.robo) direcao(this.jogador.dir);
    if (this.desfecho.ativo && this.morrendo < 0) { this.desfecho.avancar(dt); this.desenhar(); return; } // a queda do guardião: o mundo espera
    if (this.celebracao.ativo && this.morrendo < 0) { this.celebracao.avancar(dt); this.desenhar(); return; } // a subida de nível, antes das cartas
    if (this.efeitos.congelado > 0) { this.efeitos.congelado -= dt; return; }
    if (this.camaraLenta > 0) { this.camaraLenta -= dt; dt *= this.ritmoLento; }
    const ritmo = this.treino?.ritmo ?? 1;
    if (ritmo < 1) dt *= ritmo;
    for (let i = 0; i < Math.max(1, ritmo) && !(i && !this.scene.isActive()); i++) this.avancar(dt);
    if ((this.semGuardar += dt) >= RITMO_DE_GUARDAR) this.guardar();
    if ((this.semConferir += dt) >= 1) this.verConquistas();
    this.aconselhar(dt);
    this.passarRecado(dt);
    this.contraste.avancar(dt);
    this.desenhar();
  }

  /** Há carta, caminho, emblema, traço, relíquia ou pacto esperando escolha. O pacto aparece até com as cartas desligadas na sala de testes: ninguém o toca sem querer ver. */
  get temEscolha() { return this.pactosPendentes > 0 || this.bigornasPendentes > 0 || !this.treino?.semCartas && (this.niveisPendentes > 0 || caminhosDevidos(this.estado).length > 0 || tecnicasDevidas(this.estado) > 0 || emblemasDevidos(this.estado) > 0 || tracosDevidos(this.estado) > 0 || this.reliquiasPendentes > 0 || this.pecasPendentes > 0 || this.premios.length > 0); }

  /** O nível de agora traz mais que uma melhoria. */
  get nivelMarcante() { const { estado } = this; return caminhosDevidos(estado).length > 0 || tecnicasDevidas(estado) > 0 || emblemasDevidos(estado) > 0 || tracosDevidos(estado) > 0; }

  desacelerar(tempo, ritmo) {
    this.camaraLenta = tempo;
    this.ritmoLento = ritmo;
  }

  /** Dicas da primeira partida, quando a situação de cada uma acontece. */
  aconselhar(dt) {
    const { dicas, estado } = this;
    if (!dicas) return;
    if (estado.tempo > 1) dicas.mostrar('mover');
    if (this.energia.ativos.length > 2) dicas.mostrar('energia');
    if (estado.tempo > 25) dicas.mostrar('esquiva');
    if (estado.tempo > 40 && estado.vida < this.atributos.vidaMax * 0.75 && this.especial.usos > 0) dicas.mostrar('especial');
    if (estado.frenesi.grau > 0) dicas.mostrar('frenesi');
    if (pronto(estado.despertar)) dicas.mostrar('despertar');
    if (fusoesDisponiveis(estado).length) dicas.mostrar('fundir');
    if (this.contraste.modo === 1 && this.contraste.forca > 0.9) dicas.mostrar('contraste');
    if (estado.andar < REGRA.alto) { dicas.avancar(dt); return; }
    // Do andar 7 em diante o relógio da dica só anda com ela à vista. A que não pode esperar apressa a faixa que a cobre.
    if (dicas.temPressa) this.mundo.encurtarFaixa(BREVE);
    if (!this.mundo.faixa() && !this.contraste.recado && !this.recado) dicas.avancar(dt);
  }

  /** Avisos curtos, um de cada vez. A faixa da torre tem a preferência: enquanto ela fala, o relógio deles espera. */
  passarRecado(dt) {
    if (!this.recado) { if (this.recados.length) this.recado = this.recados.shift(); return; }
    if (!this.mundo.faixa() && (this.recado.falta -= dt) <= 0) this.recado = null;
  }

  recadear(texto) { this.recados.push({ texto, falta: BRILHO.recado }); }

  /** Avança a partida. Toda regra passa por aqui, sem depender do relógio real. */
  avancar(dt) {
    this.desfecho.terminar(); // quem avança a partida por fora da tela não espera cena nenhuma
    this.celebracao.limpar();
    if (this.morrendo >= 0) { this.avancarMorte(dt); return; }
    dt *= this.dons.ritmoDoTempo(dt); // Manto da Hora Parada
    const { estado, jogador, horda, especial } = this;
    especial.avancar(dt);
    const congelado = Boolean(this.treino?.congelado);
    const parado = especial.mundoParado || congelado; // Tempo Parado: só Asahi, poderes e, depois, chefes
    if (!parado) { estado.tempo += dt; if (!this.treino?.calmo || this.mundo.calendario.forcado) estado.noAndar += dt; }
    const minutos = minutoDaTorre(estado);

    const bonus = Object.values(this.poderes).reduce((s, p) => s + p.velocidade(), 0);
    if (avancarDespertar(estado.despertar, dt, 1 + doPacto(estado, 'exaustao'))) {
      this.efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { duracao: 0.4, camada: 19 });
      this.uniao.terminar();
      this.dons.doHeroi?.aoAdormecer();
    }
    // "atuais" são os atributos com Despertar, exaustão e teia; "atributos" são os de base.
    const atuais = atributosDoInstante(this.atributos, estado.despertar, this.enredada, this.atuais);
    if (!parado) avancarEmblemas(estado.emblemas, dt, jogador.parada);
    emblemasNoInstante(estado.emblemas, atuais);
    reliquiasNoInstante(estado, atuais, this.atributos.vidaMax);
    this.dons.noInstante(atuais);
    tracosNoInstante(estado.tracos, atuais);
    atuais.dano *= 1 + Object.values(this.poderes).reduce((s, p) => s + p.reforco(), 0);
    if (this.impulso > 0) { this.impulso -= dt; atuais.dano *= 1 + ESQUIVA.fio.dano; }
    atuais.dano *= this.tempera?.forca ?? 1;
    if (estado.despertar.ativo > 0) this.brilhar(dt);
    if (!parado) { this.mundo.avancar(dt); this.esteiras.avancar(dt); } // antes do seu passo: elas empurram junto com ele
    else if (!especial.chefeParado && !congelado) this.mundo.avancarChefes(dt);
    jogador.avancar(dt, atuais, bonus);
    if (!parado && !this.teste?.semSurgir) {
      for (const extra of this.surgimento.avancar(dt, minutos, horda.vagas, this.mundo.surgimento)) this.surgirSorteado(extra);
    }
    if (parado) horda.avancarParada(dt); else horda.avancar(dt);
    this.barreiras.avancar(dt, parado);
    this.chao.avancar(dt);
    if (!parado) { this.mare.avancar(dt); this.tempera.avancar(dt); }
    this.sincronizarPoderes();
    // A Ampulheta Rachada acelera a recarga: em alguns poderes ela é uma espera, em outros, uma carga que enche.
    const { acelerado } = this.reliquias;
    // A Pressa Antiga, do Tempo, acelera do mesmo jeito.
    const pressa = Object.values(this.poderes).reduce((s, p) => s + p.pressa(), 0);
    const vezes = (acelerado ? RELIQUIAS.metronomo.vezes : 1) * (1 + pressa) * especial.pressa * this.dons.pressa;
    const rapidos = vezes > 1 ? { ...atuais, recarga: atuais.recarga / vezes } : atuais;
    for (const [id, poder] of Object.entries(this.poderes)) {
      const temEspera = poder.espera !== undefined;
      if (temEspera) poder.espera -= dt * (vezes - 1);
      const nivel = estado.poderes[id] ?? (this.dons.emprestada?.id === id ? this.dons.emprestada.nivel : nivelDaTecnica(estado, id));
      this.efeitos.apice = poder.apice = nivel >= poder.dados.niveis.length;
      poder.caminho = caminhoDe(estado, id);
      const numeros = numerosDe(poder.dados, nivel, poder.caminho);
      const meus = this.herancas.atributos(id, temEspera ? atuais : rapidos);
      poder.areaMinha = meus.area; // o desenho cresce junto com o golpe, também com a Maré Alta
      poder.avancar(dt, numeros, meus);
      if (this.herancas.dobra?.(id)) poder.avancar(dt, numeros, meus); // Galope: o relógio desta magia anda duas vezes
    }
    this.golpe.espera -= dt * (vezes - 1);
    this.efeitos.apice = this.golpe.grau >= GRAU_MAXIMO;
    this.golpe.avancar(dt, atuais);
    this.efeitos.apice = false;
    this.brasas.avancar(dt);
    this.marcas.avancar(dt);
    this.herancas.avancar(dt);
    this.uniao.avancar(dt);
    this.reliquias.avancar(dt, jogador.andado);
    this.pratos.avancar();
    this.dons.avancar(dt);
    if (estado.manaGuardada > 0) { this.energiaExtra += manaDoNivel(estado) * estado.manaGuardada; estado.manaGuardada = 0; }
    if (estado.equipamento.regenera && jogador.parada && estado.vida > 0) this.curarPontos(estado.equipamento.regenera * dt);
    if (!parado || !(especial.chefeParado || congelado)) {
      this.perigos.avancar(dt, parado);
      this.projeteis.avancar(dt, parado);
    }
    this.avancarEstilhacos();
    this.tracos.avancar(dt);
    if (!parado) { this.nascer(dt); this.ossadas.avancar(dt); this.buracos.avancar(dt); this.momentos.avancar(dt); this.santuarios.avancar(dt); this.bigorna.avancar(dt); this.cacadas.avancar(dt); this.escadaria.avancar(dt); }
    this.lume.avancar(dt);
    if (!parado) { this.magmas.avancar(dt); this.rastros.avancar(dt); }
    if (!parado && avancarFrenesi(estado.frenesi, dt) > 0) tocar('grau');
    this.viverTracos(dt);
    this.efeitos.avancar(dt);
    const subiu = ganharEnergia(estado, this.energia.avancar(dt, this.atributos.coleta) * energiaDoFrenesi(estado.frenesi) * (1 + manaExtra(estado)) + this.energiaExtra);
    this.energiaExtra = 0;
    estado.conta.cristais += this.energia.colhidos;
    if (this.energia.colhidos) contarCristais(estado.tracos, this.energia.colhidos);

    if (estado.vida <= 0 && this.treino?.imortal) estado.vida = this.atributos.vidaMax;
    if (estado.vida <= 0) { this.morrer(); return; }
    this.pulsar(dt);
    this.niveisPendentes += subiu;
    if (subiu > 0) { this.reliquias.aoSubir(); this.dons.aoSubirDeNivel(); }
    this.resolverNiveis();
    if (this.temEscolha && !this.decidindo) this.abrirCartas();
  }

  /** Do andar 5 em diante, um nível sem escolha de verdade não para a luta: a única carta que resta entra sozinha, ou vira Brilho. */
  resolverNiveis() {
    const { estado } = this;
    if (estado.andar < REGRA.andar || this.niveisPendentes <= 0 || this.decidindo || this.morrendo >= 0 || this.treino?.semCartas || this.teste?.medicao) return;
    const { pendentes, aplicadas, brilhos } = resolverNiveis(estado, this.niveisPendentes);
    this.niveisPendentes = pendentes;
    if (!aplicadas.length && !brilhos) return;
    this.recalcular();
    for (const c of aplicadas) this.recadear(`${descreverCarta(c).nome}, nível ${c.nivel}`);
    if (brilhos) this.somarBrilho(brilhos);
    this.efeitos.luz.explode(10, this.jogador.x, this.jogador.y);
    tocar('nivel');
  }

  /** Vários Brilhos seguidos somam no mesmo aviso. */
  somarBrilho(quantos) {
    const { tempo } = this.estado;
    const b = this.brilhosDeAgora;
    const aberto = [this.recado, ...this.recados].find((r) => r?.brilho);
    b.quantos = aberto || tempo < b.ate ? b.quantos + quantos : quantos;
    b.ate = tempo + BRILHO.junta;
    const texto = `+${Math.round(BRILHO.dano * 100) * b.quantos}% de dano e +${BRILHO.vidaMax * b.quantos} de vida`;
    if (aberto) Object.assign(aberto, { texto, falta: BRILHO.recado }); else this.recados.push({ texto, falta: BRILHO.recado, brilho: true });
  }

  /** Com pouca vida, o coração de Asahi bate, cada vez mais rápido. */
  pulsar(dt) {
    const parte = this.estado.vida / this.atributos.vidaMax;
    if (parte > 0.3) { this.batida = 0; return; }
    if ((this.batida -= dt) > 0) return;
    this.batida = 0.55 + parte * 1.6;
    tocar('coracao');
  }

  /** Cria os poderes que faltam e desfaz os que foram fundidos. */
  sincronizarPoderes() {
    const { emprestada } = this.dons; // a do Cajado de Mil Nomes não ocupa espaço nem fica na sua lista
    for (const id of Object.keys(this.poderes)) {
      if (!this.estado.poderes[id] && !this.estado.tecnicas[id] && emprestada?.id !== id) { this.poderes[id].destruir(); delete this.poderes[id]; }
    }
    for (const id of Object.keys(this.estado.poderes)) {
      const acordada = desperta(this.estado, id);
      const mudou = Boolean(this.poderes[id]) && Boolean(this.poderes[id].acordada) !== acordada;
      if (mudou) { this.poderes[id].destruir(); delete this.poderes[id]; }
      this.poderes[id] ??= criarPoder(this, id, acordada);
      if (mudou && acordada) this.festejar(id);
      if (!acordada && id in this.estado.provas) adiantarDesperta(this, id);
      if (id in this.estado.provas || !provaDe(this.estado, id)) continue;
      this.estado.provas[id] = 0;
      if (!this.treino) this.mundo.esperar({ titulo: 'Prova da fusão', texto: DESPERTAS[id].prova.texto, cor: FUSOES[id].cor, falta: 4 });
    }
    for (const id of Object.keys(this.estado.tecnicas)) this.poderes[id] ??= criarPoder(this, id);
    if (emprestada) this.poderes[emprestada.id] ??= criarPoder(this, emprestada.id);
    this.herancas.sincronizar();
    this.seis = uniaoDe(this.estado); // os elementos da União dos Seis, ou null
  }

  /** A forma acabou de acordar: ela o cura e abre espaço em volta. */
  festejar(id) {
    const { x, y } = this.jogador;
    this.curar(AO_DESPERTAR.cura);
    this.horda.noCirculo(x, y, AO_DESPERTAR.raio, (e) => { this.horda.tontear(e, AO_DESPERTAR.tonto); this.danificar(e, 1, id, x, y, AO_DESPERTAR.empurrao, true); });
  }

  /** Uma fusão avançou na prova dela. A forma nova entra no quadro seguinte, em sincronizarPoderes: aqui um golpe ainda pode estar no meio. */
  provar(id, quanto) {
    if (!contarProva(this.estado, id, quanto)) return;
    const { x, y } = this.jogador;
    const { nome, cor } = DESPERTAS[id];
    if (!TESTE && !this.treino) registrarDesperta(id);
    this.mundo.avisar(nome, `${FUSOES[id].nome} despertou`, cor, 4);
    this.efeitos.ondaDeMagia(x, y, 0.5);
    this.efeitos.congelar(120);
    tocar('fusao', { par: FUSOES[id].par });
  }

  /** Grupos chegam juntos e "pagam" os próximos surgimentos, para o ritmo não mudar. */
  surgirSorteado(extraVida) {
    if (this.dividaDeGrupo > 0) { this.dividaDeGrupo--; return; }
    let id = this.mundo.sortear();
    // Quem vem de baixo do gelo não entra pela borda da tela. Sem lugar para mais um, vem a massa do andar.
    if (INIMIGOS[id].buraco) {
      if (this.buracos.pedir(id, extraVida)) return;
      id = this.mundo.andar.massa;
    } else if (!this.horda.cabe(id)) id = this.mundo.andar.massa;
    this.dividaDeGrupo = (INIMIGOS[id].grupo ?? 1) - 1;
    this.surgirGrupo(id, extraVida);
  }

  /** O bando inteiro, junto. Com "elite", o primeiro é o chefe do bando. Devolve quem entrou. */
  surgirGrupo(id, extraVida = 1, ponto = null, elite = false) {
    const lider = this.surgir(id, extraVida, ponto, elite ? DE_ELITE : undefined);
    if (!lider) return [];
    const lista = [lider];
    for (let i = 1; i < (INIMIGOS[id].grupo ?? 1); i++) {
      const e = this.surgir(id, extraVida, { x: lider.x + (Math.random() - 0.5) * 60, y: lider.y + (Math.random() - 0.5) * 60 });
      if (e) { e.vx = lider.vx; e.vy = lider.vy; lista.push(e); }
    }
    if (INIMIGOS[id].matilha && lista.length === 3) this.horda.agrupar(lista);
    return lista;
  }

  /** "reserva" usa as vagas guardadas para quem precisa entrar mesmo com a tela cheia. */
  surgir(id, extraVida = 1, ponto = null, { elite = false, reserva = false } = {}) {
    if (!reserva && !this.horda.vagas) return null;
    const m = minutoDaTorre(this.estado);
    const f = furiaDaTorre(this.estado);
    const p = ponto ?? pontoDeSurgimento(this.jogador.x, this.jogador.y, this.jogador.dir.x, this.jogador.dir.y);
    return this.horda.criar(id, p.x, p.y, multiplicadorVida(m, f) * extraVida * (this.mundo.corpo ?? 1), danoDaTorre(this.estado), elite);
  }

  /** Um elite do andar, ou dois com a Moeda de Duas Faces. */
  chamarElites(ponto = null) { for (let i = this.estado.reliquias.duasFaces ? 2 : 1; i > 0; i--) this.surgirElite(this.mundo.sortear(), ponto); }

  surgirElite(id, ponto = null) {
    if (INIMIGOS[id].semElite || !this.horda.cabe(id)) id = this.mundo.andar.massa;
    if (INIMIGOS[id].matilha) return this.surgirGrupo(id, 1, ponto, true)[0] ?? null;
    return this.surgir(id, 1, ponto, DE_ELITE);
  }

  /** O casulo não foi destruído a tempo: some e solta o que guardava. */
  eclodir(e) {
    e.vivo = false;
    e.sprite.setVisible(false);
    this.nascimentos.push({ x: e.x, y: e.y, ...e.tipo.choca });
    this.estado.feitos.casulos++;
    tocar('casuloAbre', e);
  }

  /** Nascimentos esperam o fim do quadro, para não mexer na horda durante um golpe. Com a tela cheia, esperam também uma vaga. */
  nascer(dt = 0) {
    for (const n of this.nascimentos) {
      if (!n.espera) this.efeitos.pedacos.explode(8, n.x, n.y);
      n.espera = (n.espera ?? 0) + dt;
      for (let i = n.nascidos ?? 0; i < n.quantos; i++) {
        const a = (n.giro ?? 0) + (i / n.quantos) * Math.PI * 2;
        const f = this.surgir(n.id, 1, { x: n.x + Math.cos(a) * 10, y: n.y + Math.sin(a) * 8 });
        if (!f) break;
        n.nascidos = i + 1;
        f.kx = Math.cos(a) * 90;
        f.ky = Math.sin(a) * 90;
        f.remontado = Boolean(n.remontado);
        if (n.pulo) this.magmas.pular(f, a, n);
      }
    }
    this.nascimentos = this.nascimentos.filter((n) => (n.nascidos ?? 0) < n.quantos && n.espera < ESPERA_DO_NASCIMENTO).slice(-60);
  }

  /** Único caminho para ferir um inimigo. "repetido" é dano que já passou por todos os bônus e volta a cair: não soma de novo nem avisa ninguém. */
  danificar(e, dano, fonte, ox, oy, empurrao, repetido = false) {
    if (!e.vivo || e.intocavel) return;
    if (e.tipo.pavio && empurrao > 0 && fonte?.startsWith('golpe') && this.horda.barris.chutar(e, ox, oy)) return; // o Barril Vivo não apanha de perto: voa
    if (e.escudo) {
      e.escudo = false;
      e.brilho = 0.06;
      this.efeitos.anim('nova_gelo', 7, e.x, e.y, { escala: 0.22, duracao: 0.2, eco: false, marca: false });
      tocar('bloqueio', e);
      return;
    }
    const critico = !repetido && (Math.random() < this.atributos.critico + this.herancas.critico(fonte) || this.especial.critico(e) || (this.golpe?.certeiro && fonte === this.golpe.dados.id));
    if (critico && this.golpe && fonte === this.golpe.dados.id) this.golpe.foiCritico = true;
    // Fusões e algumas magias têm um fator contra chefes: as que limpam a horda não podem ser inúteis no duelo. O que as heranças causam por conta própria não usa esse fator.
    const magia = TECNICAS[fonte]?.magia ?? fonte; // técnicas aproveitam o que ajuda o elemento delas
    const contraChefe = e.tipo.chefe && !this.herancas.agindo ? dadosDoPoder(fonte)?.noChefe ?? 1 : 1;
    const tropa = this.herancas.soldado ? FONTE_DE_ALIADO : fonte; // soldado herdado é aliado, venha de que fusão vier
    const valor = repetido ? dano : dano * contraChefe * (critico ? this.atributos.forcaCritica : 1) * this.mundo.bonus(magia)
      * forcaDasReliquias(this.estado.reliquias, tropa, e, this.estado.equipamento.reliquias) * forcaDoEquipamento(this.estado.equipamento, magia) * forcaDosEmblemas(this.estado.emblemas, tropa, e, critico) * this.dons.forcaNoAlvo(e) * this.herancas.forca(fonte, e)
      * (e.molhado > 0 ? 1 + e.forcaMolhado : 1) * (e.exposto ? 1 + TRACOS.analise.dano : 1)
      * (e.fragilAte > this.estado.tempo ? 1 + e.fragil : 1) * (this.herancas.trinca?.(fonte, e) ?? 1);
    const { danoPorPoder } = this.estado;
    // O broquel do Escudeiro segura o que vem da frente; pelas costas, dói mais. Sem broquel, tudo passa.
    const passa = e.broquelMax > 0 ? this.horda.broqueis.receber(e, valor, ox, oy, repetido) : e.tipo.rebites ? this.horda.cinzas.receber(e, valor, fonte) : e.tipo.porGolpe ? Math.min(valor, e.vidaMax * e.tipo.porGolpe) : valor; // o do Cavaleiro de Cinza conta acertos
    const segurado = e.broquelMax > 0 ? this.horda.broqueis.gasto : e.tipo.rebites ? this.horda.cinzas.gasto : 0;
    const efetivo = segurado + Math.max(0, Math.min(passa, e.vida - e.acumulado));
    danoPorPoder[fonte] = (danoPorPoder[fonte] ?? 0) + efetivo;
    const peca = this.dons.doHeroi?.pecaNoGolpe(fonte, empurrao);
    if (peca) this.estado.danoComPeca[peca] = (this.estado.danoComPeca[peca] ?? 0) + efetivo;
    // No Tempo Parado e no Instante Zero o dano espera e cai de uma vez quando o tempo volta.
    const parado = this.especial.mundoParado || e.foraDoTempo;
    if (parado) e.acumulado += passa; else e.vida -= passa;
    // Chefes piscam no máximo 4 vezes por segundo, para não ficarem brancos sob vários poderes. A horda acende em Impacto.acender.
    if (e.tipo.chefe && this.estado.tempo >= e.proximoBrilho) { e.brilho = 0.06; e.proximoBrilho = this.estado.tempo + 0.25; }
    this.efeitos.acertar(e, valor, fonte, ox, oy, critico);
    this.treino?.contar(valor);
    if (e.tipo.rebites && !(passa > 0)); // o rebite que acende já diz tudo
    else if (segurado > 0 && !(passa > 0)) this.efeitos.numero(e, segurado, false, SEGURADO);
    else this.efeitos.numero(e, passa, critico, this.corDoGolpe(fonte) ?? (fonte === 'uniao' ? PODERES[this.uniao.tocando] : dadosDoPoder(fonte) ?? GOLPE_DA_FONTE[fonte] ?? TRACOS[fonte] ?? ((ESPECIAIS[fonte]?.dono || ESPECIAIS[fonte]?.morador) && ESPECIAIS[fonte]))?.cor ?? 0xfff2b0);
    if (empurrao > 0 && !parado) {
      const dx = e.x - ox;
      const dy = e.y - oy;
      const f = empurrao * (1 - e.firmeza) / (Math.hypot(dx, dy) || 1);
      e.kx = dx * f;
      e.ky = dy * f;
    }
    if (!repetido) for (const id in this.poderes) this.poderes[id].aoFerir(e, efetivo, fonte);
    if (!repetido && !this.herancas.agindo) this.marcas?.aoFerir(e, valor, efetivo, fonte, this.ardendo);
    if (!this.ardendo && !repetido) { this.reliquias.aoFerir(e, valor, fonte); this.dons.aoFerir(e, valor, fonte, empurrao); this.tracos.aoFerir(e, valor, fonte, critico, empurrao); this.herancas.aoFerir(e, valor, fonte); }
    e.controle?.aoLevar?.(passa, ox, oy); // o Colosso conta em que peça você bate
    if (e.vida <= 0 && this.treino?.eternos) e.vida = e.vidaMax;
    if (e.vida <= 0 && !e.controle?.resiste?.(fonte)) this.abater(e, fonte); // o Colosso e a Fênix têm uma última forma: quem resiste devolve um resto de vida
    else tocar(critico ? 'critico' : e.firmeza >= 0.6 ? 'acertoDuro' : 'acerto', e);
    if (fonte !== 'golpeUnico' && !repetido) this.golpeUnico(valor / (critico ? this.atributos.forcaCritica : 1));
  }

  /** O martelo de Setsu mostra em outra cor quando pega alguém lento. */
  corDoGolpe(fonte) {
    const dados = GOLPE_DA_FONTE[fonte];
    return dados?.corNoLento && (this.golpe?.noLento ? dados.corNoLento : dados.corComum);
  }

  /** Aplica o dano acumulado durante o Tempo Parado. */
  descontar(e, dano) {
    e.vida -= dano;
    e.controle?.segurar?.(); // o Colosso perde uma peça de cada vez, mesmo com o dano guardado
    e.brilho = 0.08;
    if (e.vida <= 0 && this.treino?.eternos) e.vida = e.vidaMax;
    if (e.vida <= 0 && !e.controle?.resiste?.()) this.abater(e);
  }

  /** Traço Golpe Final: o ataque que completa a conta explode no mais forte da tela. */
  golpeUnico(dano) {
    if (!this.estado.tracos.golpeUnico || this.estado.tracos.golpeUnico.abates < TRACOS.golpeUnico.abates) return;
    const { x, y } = this.jogador;
    let alvo = null;
    for (const e of this.horda.vivos) {
      if (e.vivo && !e.intocavel && Math.abs(e.x - x) < 300 && Math.abs(e.y - y) < 175 && (!alvo || e.vida > alvo.vida)) alvo = e;
    }
    if (!alvo) return;
    const forca = soltarGolpeUnico(this.estado.tracos, dano);
    const angulo = Math.atan2(alvo.y - y, alvo.x - x);
    this.efeitos.anim('punho', 6, alvo.x, alvo.y, { angulo, duracao: 0.36, camada: 16 });
    this.efeitos.imagem(alvo.x - Math.cos(angulo) * 22, alvo.y - Math.sin(angulo) * 22, 0xffffff, { quadro: 'corte_1', espelhar: alvo.x < x, duracao: 0.35 });
    this.efeitos.tremer(4, 260);
    this.efeitos.congelar(60);
    tocar('golpeUnico');
    this.danificar(alvo, forca, 'golpeUnico', x, y, 400);
  }

  /** Regras dos traços que dependem do tempo. */
  viverTracos(dt) {
    const { estado, atributos, jogador, horda, mundo } = this;
    for (const fato of avancarTracos(estado.tracos, dt)) {
      if (fato === 'refaz') this.curarPontos(atributos.vidaMax * TRACOS.refaz.cura * dt);
      else if (fato === 'exagero') this.tracos.exagerar();
      else if (fato === 'presenca') {
        const d = TRACOS.presenca;
        const perto = [];
        horda.noCirculo(jogador.x, jogador.y, d.raio * this.atuais.area, (e) => { if (!e.elite && !e.tipo.chefe) perto.push(e); });
        if (!perto.length) continue; // espera alguém chegar perto
        for (const e of perto) horda.prender(e, d.trava);
        estado.tracos.presenca.espera = d.intervalo;
        this.efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 2.2, duracao: 0.4, camada: 9 });
        tocar('presenca');
      } else if (fato === 'missao') tocar('missao');
      else if (fato === 'cumprida') {
        this.energiaExtra += manaDoNivel(estado) * TRACOS.chamado.premio;
        mundo.avisar('Missão cumprida', 'Metade da barra de mana', TRACOS.chamado.cor);
        tocar('vitoria');
      }
    }
  }

  /** "fonte" é quem deu o último golpe; no Tempo Parado, ninguém em especial. */
  abater(e, fonte = null) {
    e.vivo = false;
    this.marcas?.aoAbater(e);
    const monte = this.ossadas.guardar(e); // o monte nasce onde ele caiu, então esse corpo não voa
    const parte = Boolean(e.tipo.parte) && !e.engolido; // o Slime de Magma se abre em dois no lugar
    if (e.tipo.estoura && !e.engolido) this.horda.centelhas.cair(e);
    if (parte) this.magmas.partir(e); else if (monte || e.tipo.chefe) this.efeitos.queda(e, monte); else this.efeitos.fim(e, fonte);
    e.sprite.setVisible(false);
    if (e.gelo && e.estilhaco > 0) this.estilhacos.push({ x: e.x, y: e.y, dano: e.estilhaco, fonte: e.fonteEstilhaco });
    // Virou um monte de ossos: o corpo ainda explode, queima e pinga, mas não conta como abate, porque vai voltar.
    if (monte) { this.reliquias.aoCair(e); this.poderes.pira?.aoAbater(e); return; }
    this.estado.abates++;
    contarQueda(this.estado, fonte, this.quedas ??= []);
    if (e.elite) this.estado.conta.elites++;
    if (e.tipo.placa) this.chao?.porPlaca(e.x, e.y); // o Slime Glacial congela a neve onde cai
    contarAbate(this.estado.tracos);
    contarNoFrenesi(this.estado.frenesi);
    const cura = abateNosEmblemas(this.estado.emblemas);
    if (cura) this.curarPontos(cura);
    this.reliquias.aoAbater(e);
    this.dons.aoAbater(e);
    this.cacadas?.aoAbater(e);
    this.energia.soltar(e.x, e.y, e.energia * this.mundo.energia);
    pontuar(this.estado.despertar, e.tipo.chefe ? 'chefe' : e.elite && !e.cacador ? 'elite' : 'comum'); // o prêmio do caçador é a carta
    if (e.controle) this.mundo.derrotarChefe(e);
    if (e.elite) { this.efeitos.congelar(40); this.efeitos.luz.explode(12, e.x, e.y); }
    if (e.modo === 1) this.perigos.apagarDe(e);
    if (e.tipo.divide && !e.engolido && !parte) this.nascimentos.push({ x: e.x, y: e.y, ...e.tipo.divide });
    this.efeitos.quebrar(e);
    this.herancas.aoAbater(e, fonte);
    for (const p of Object.values(this.poderes)) p.aoAbater(e, fonte);
    tocar(e.tipo.chefe ? e.tipo.queda ?? 'chefeCai' : `abate_${e.tipo.som}`, e);
    if (e.elite) tocar('abateElite', e);
  }

  /** Congelados que morreram ferem os vizinhos; isso pode encadear. */
  avancarEstilhacos() {
    const raio = PODERES.gelo.raioEstilhaco * this.atuais.area;
    for (let i = 0; i < this.estilhacos.length && i < 40; i++) {
      const s = this.estilhacos[i];
      this.efeitos.anim('nova_gelo', 7, s.x, s.y, { escala: raio / 80, duracao: 0.28 });
      this.horda.noCirculo(s.x, s.y, raio, (e) => this.danificar(e, s.fonte === 'sopro' && e.tipo.chefe ? Math.min(s.dano, e.vidaMax * SOPRO.noChefe) : s.dano, s.fonte, s.x, s.y, 40));
    }
    this.estilhacos.length = 0;
  }

  /** Toda cura passa por aqui, porque poderes e relíquias aproveitam o que entrou e o que sobrou. */
  curarPontos(pontos) {
    const { estado, atributos } = this;
    if (pontos <= 0 || estado.vida <= 0) return;
    pontos *= parteDaCura(estado);
    const entrou = Math.min(pontos, Math.max(0, atributos.vidaMax - estado.vida));
    estado.vida += entrou;
    if (entrou > 0 && this.marcas) this.marcas.curouEm = estado.tempo;
    for (const id in this.poderes) this.poderes[id].aoCurar(entrou, pontos - entrou);
    this.reliquias.aoCurar(pontos - entrou);
  }

  /** Magias de Sangue cobram vida, mas nunca abaixo de uma parte dela. Devolve quanto foi pago. */
  pagarVida(pontos, piso = PISO_DO_SANGUE) {
    const { estado, atributos } = this;
    const pago = Math.max(0, Math.min(pontos, estado.vida - atributos.vidaMax * piso));
    if (pago > 0) { estado.vida -= pago; this.perderVida(pago); }
    return pago;
  }

  /** Avisa que a vida caiu. */
  perderVida(pontos) {
    for (const id in this.poderes) this.poderes[id].aoPerderVida(pontos);
    this.dons.aoPerderVida();
  }

  /** O quanto Asahi está ferida: 0 com a vida cheia, 1 de um quarto para baixo. */
  get ferida() { return Math.max(0, Math.min(1, (1 - this.estado.vida / this.atributos.vidaMax) / (1 - PISO_DO_SANGUE))); }

  esquivar() { if (this.morrendo < 0 && !this.emCena) this.jogador.esquivar(); }

  /** Recupera uma parte da vida máxima. */
  curar(parte, deFonte = false) {
    const { vidaMax } = this.atributos;
    this.curarPontos(vidaMax * parte * (deFonte ? parteDaFonte(this.estado.emblemas) : 1));
    this.efeitos.luz.explode(12, this.jogador.x, this.jogador.y);
  }

  despertar() {
    if (this.morrendo >= 0 || this.emCena) return;
    const seis = uniaoDe(this.estado);
    if (!ativar(this.estado.despertar, this.estado.equipamento.despertar, (seis ? UNIAO.duracao : DESPERTAR.duracao) + doPacto(this.estado, 'despertar'))) return;
    const { x, y } = this.jogador;
    this.corDaAura = dadosDoPoder(poderDominante(this.estado))?.cor ?? 0xffd35c;
    this.efeitos.anim('anel_luz', 6, x, y, { escala: 2.4, duracao: 0.45, camada: 19 });
    this.efeitos.luz.explode(40, x, y);
    this.efeitos.tremer(3, 260);
    this.anelDaAura = 0;
    tocar('despertar');
    if (seis) this.uniao.comecar(seis);
    this.dons.doHeroi?.aoDespertar();
  }

  /** Anéis de luz e rastro enquanto Asahi está desperta. */
  brilhar(dt) {
    const { jogador, efeitos } = this;
    if (this.uniao.ativa) this.corDaAura = this.uniao.cor;
    this.anelDaAura -= dt;
    if (this.anelDaAura > 0) return;
    this.anelDaAura = 0.5;
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y + 4, { duracao: 0.45, camada: 7, seguir: jogador });
    if (!jogador.parada) efeitos.imagem(jogador.x, jogador.y, this.corDaAura, { espelhar: jogador.olhar < 0, alfa: 0.5, duracao: 0.3 });
  }

  /** A tela fica presa ao herói. Nos saltos de Oito Ventos ela segue mais solta, para não chacoalhar. */
  olhar() {
    const { olho, jogador } = this;
    const dt = Math.min(0.05, this.game.loop.delta / 1000);
    olho.folga = this.especial.cameraSolta ? 1 : Math.max(0, olho.folga - dt * 2.5);
    const resta = olho.folga > 0 ? Math.exp((-7 * dt) / olho.folga ** 2) : 0;
    olho.x = jogador.x + (olho.x - jogador.x) * resta;
    olho.y = jogador.y + (olho.y - jogador.y) * resta;
    // Guardião muito alto: a tela sobe um pouco, para a cabeça dele não morar atrás da barra de vida.
    let ceu = 0;
    for (const c of this.mundo.chefes) if (c.e.vivo) ceu = Math.max(ceu, c.dados.ceu ?? 0);
    olho.ceu += Math.max(-CEU * dt, Math.min(CEU * dt, ceu - olho.ceu));
  }

  usarEspecial() {
    const volta = this.especial.volta > 0;
    if (this.morrendo < 0 && !this.emCena && this.especial.usar()) contarUso(this.estado.conta, volta);
  }

  /** Uma cena está no ar e o mundo espera por ela. */
  get emCena() { return Boolean(this.desfecho?.ativo || this.celebracao?.ativo); }

  /** "festejado": a coluna de luz deste nível já passou. */
  abrirCartas(inicial = false, festejado = false) {
    if (this.emCena) return; // quando a cena acaba, elas abrem
    if (this.teste?.medicao) { this.niveisPendentes = 0; this.reliquiasPendentes = 0; this.pecasPendentes = 0; this.pactosPendentes = 0; this.bigornasPendentes = 0; this.premios.length = 0; return; }
    if (this.teste?.robo) { this.teste.escolherCartas(); return; }
    if (!inicial && !festejado) {
      if (this.niveisPendentes > 0 && this.celebracao?.cabe) { this.celebracao.comecar(this.nivelMarcante); return; }
      if (this.niveisPendentes > 0) tocar('nivel');
      this.efeitos.luz.explode(20, this.jogador.x, this.jogador.y);
    }
    this.scene.pause();
    this.scene.launch('Cartas', { jogo: this, inicial });
  }

  /** Fecha a animação de fusão: a onda limpa os inimigos comuns próximos. */
  concluirFusao(id) {
    const { x, y } = this.jogador;
    const antes = this.seis;
    this.sincronizarPoderes();
    if (this.seis && !antes) this.mundo.avisar('Seis elementos unidos', 'O próximo Despertar é a União dos Seis', UNIAO.cor, 4);
    this.efeitos.ondaDeMagia(x, y, 0.35);
    this.horda.noCirculo(x, y, 130, (e) => {
      e.escudo = false;
      if (!e.elite) { e.broquel = 0; if (e.tipo.rebites) this.horda.cinzas.quebrar(e); }
      this.danificar(e, e.elite || e.tipo.chefe ? 80 : Math.max(80, e.vida), id, x, y, 200);
    });
    this.scene.resume();
    this.resolverNiveis(); // o nível que não pede escolha não abre tela
    if (this.temEscolha) this.abrirCartas();
  }

  verMissoes() { this.missoesAgora.push(...conferirMissoes(this.estado)); }

  /** Vê se alguma conquista saiu e avisa. "vitoria" é o bloco que acabou de ser vencido, ou false. */
  verConquistas(vitoria = false) {
    this.semConferir = 0;
    this.verMissoes();
    if (this.teste && !this.treino?.caderno) return;
    // Se o navegador não deixar salvar, a mesma conquista volta como nova: ela só avisa uma vez.
    const { conquistas } = this.estado;
    const novas = conferirConquistas(this.estado, vitoria, this.treino?.caderno).filter((id) => !conquistas.includes(id));
    conquistas.push(...novas);
    anunciar(novas);
  }

  /** Meio da passagem, com a tela escura. No fim de um bloco, ou depois do último andar pronto, a pessoa decide se para. */
  chegarAoTopoDosDegraus() {
    const { estado } = this;
    estado.vencidos = estado.andar - (estado.comeco ?? 1) + 1;
    const bloco = Object.keys(BLOCOS).find((id) => BLOCOS[id].ate === estado.andar);
    if (estado.semFim || (!bloco && estado.andar !== ANDARES.length)) { this.trocarDeAndar(); return; }
    // As Ruínas só contam para quem subiu desde o andar 1.
    this.verConquistas(bloco === 'ruinas' && (estado.comeco ?? 1) !== 1 ? false : bloco ?? false);
    if (this.teste?.robo) {
      // O robô para no fim do bloco. "seguir" leva até o último andar pronto; "semFim", além dele.
      const { seguir } = this.teste;
      if (seguir === 'semFim' && estado.andar >= ANDARES.length) estado.semFim = true;
      if (seguir && (estado.semFim || estado.andar < ANDARES.length)) this.trocarDeAndar(); else this.venceu = true;
      return;
    }
    this.decidindo = true;
    this.scene.pause();
    this.scene.launch(this.cenaDoFim(), { jogo: this });
  }

  /** Quem estava preso já saiu? O texto do último andar do bloco muda com isso. */
  jaSaiu(heroi) { return jaSaiu(carregar(), heroi); }

  /** O que abre no alto da escadaria: uma vez só, quem foi achado ali; depois, e em toda outra vez, a vitória. */
  cenaDoFim() {
    return this.teste ? 'Vitoria' : cenaPorVer() ?? 'Vitoria';
  }

  /** O chefe caiu: guarda os tempos e solta quem estava preso ali. Salva já, para não perder se a página fechar. */
  registrarSubida() {
    const { estado, mundo: { andar } } = this;
    if (this.teste) return;
    if (!andar.volta) {
      const bloco = Object.keys(BLOCOS).find((id) => BLOCOS[id].ate === andar.numero) ?? null;
      // O relógio segue até a escadaria; o recorde não. Null: ninguém sabe quando este bloco começou.
      const noBloco = estado.blocoDesde === null ? null : estado.tempo - estado.blocoDesde;
      this.melhores = registrarAndar(andar.id, estado.noAndar, bloco, noBloco);
      if (bloco || andar.numero === ANDARES.length) this.tempoDoBloco = noBloco;
      if (bloco && estado.provacao) this.provacaoNova = registrarProvacao(bloco, estado.provacao);
      const preso = JOGAVEIS.find((id) => HEROIS[id].andar === andar.numero);
      if (preso) libertar(preso);
    }
    this.verConquistas();
    this.guardar();
  }

  /** Níveis, poderes e relíquias seguem; o que era do andar fica. */
  trocarDeAndar() {
    const { estado } = this;
    this.decidindo = false;
    estado.andar++;
    estado.noAndar = 0;
    if (Object.values(BLOCOS).some((b) => b.de === estado.andar)) estado.blocoDesde = estado.tempo; // o recorde de um bloco conta só o tempo dele
    contarAndarNovo(estado.conta);
    estado.sorteioGratis = Boolean(estado.equipamento.efeitos.ferreiro?.segunda);
    this.santuarios.reiniciar();
    this.bigorna.reiniciar();
    this.ossadas.limpar();
    this.rastros.limpar();
    this.magmas.limpar();
    this.especial.aoTrocarDeAndar();
    this.tracos.aoTrocarDeAndar();
    this.dons?.doHeroi?.aoTrocarDeAndar();
    this.dons?.aoTrocarDeAndar();
    comecarAndar(estado);
    this.uniao.limpar();
    this.efeitos.limpar();
    for (const id in this.poderes) this.poderes[id].aoTrocarDeAndar?.();
    this.surgimento = new Surgimento();
    this.dividaDeGrupo = 0;
    prepararAndar(ANDARES[(estado.andar - 1) % ANDARES.length]); // com a tela escura
    this.mundo.entrarNoAndar();
    this.guardar(true);
  }

  morrer() {
    this.uniao.apagar();
    this.tempera?.apagar();
    this.morrendo = 0;
    this.niveisPendentes = 0;
    // Fechar a página durante a queda não desfaz a queda.
    this.ponto = null;
    this.guardar();
    this.jogador.sprite.setAlpha(1);
    this.jogador.aura.setVisible(false);
    this.jogador.barras.clear();
    tocar('queda');
  }

  avancarMorte(dt) {
    this.morrendo += dt;
    this.efeitos.avancar(dt);
    if (this.morrendo > 1.6 && !this.teste?.robo) {
      this.scene.pause();
      this.scene.stop('Interface');
      this.scene.launch('Fim', { jogo: this });
    }
  }

  desenhar() {
    const { jogador, cameras: { main } } = this;
    const { width, height } = TELA;
    ouvir(jogador.x, jogador.y);
    this.olhar();
    const { desvio } = this.efeitos.impacto;
    const { olhar } = this.desfecho;
    main.setScroll(Math.round(this.olho.x + desvio.x + olhar.x) - width / 2, Math.round(this.olho.y + desvio.y + olhar.y - this.olho.ceu) - height / 2);
    this.mundo.desenhar(this.estado.tempo);
    this.cenario.atualizar(main);
    if (this.morrendo >= 0) jogador.sprite.setFrame(this.quadro(`queda_${Math.min(4, Math.floor(this.morrendo / 0.22))}`));
    else { jogador.desenhar(); this.tempera.desenhar(jogador.x, jogador.y); }
    this.horda.desenhar();
    this.ossadas.desenhar();
    this.cacadas.desenhar(this.estado.tempo);
    this.buracos.desenhar(this.estado.tempo);
    this.barreiras.desenhar(this.estado.tempo);
    this.momentos.desenhar(this.estado.tempo);
    this.lume.desenhar(this.estado.tempo);
    this.rastros.desenhar(this.estado.tempo);
    this.magmas.desenhar();
    for (const c of this.mundo.chefes) c.desenhar(this.estado.tempo);
    this.energia.desenhar(this.estado.tempo);
    for (const p of Object.values(this.poderes)) p.desenhar(this.estado.tempo);
    this.perigos.desenhar(this.estado.tempo);
    this.pedras.desenhar(this.estado.tempo);
    this.projeteis.desenhar(this.estado.tempo);
    this.brasas.desenhar(this.estado.tempo);
    this.herancas.desenhar(this.estado.tempo);
    this.marcas.desenhar(this.estado.tempo);
    this.uniao.desenhar();
    this.especial.desenhar(this.estado.tempo);
    this.reliquias.desenhar(this.estado.tempo);
    this.dons.desenhar(this.estado.tempo);
    this.tracos.desenhar(this.estado.tempo);
    this.santuarios.desenhar(this.estado.tempo);
    this.bigorna.desenhar(this.estado.tempo);
    this.escadaria.desenhar(this.estado.tempo);
    this.efeitos.desenhar();
    this.desfecho.desenhar();
    this.celebracao.desenhar();
    this.luz.desenhar(this.estado.tempo);
    this.contraste.desenhar(); // por último: ele copia o que os outros já puseram no lugar
  }
}
