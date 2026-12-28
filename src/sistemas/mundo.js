import { pressaDaHorda } from './surgimento.js';
import { EVENTOS, FORMACOES, CICLO, CURA_DO_EVENTO } from '../dados/eventos.js';
import { AGENDA, CHEFES, RECOMPENSA } from '../dados/chefes.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { ANDAR, ANDARES, BLOCOS, ESCADARIA } from '../dados/andares/index.js';
import { LUME } from '../dados/rupturas.js';
import { andarDe, minutoDaTorre, furiaDaTorre, sortearDoAndar, hordaNaLuta, vidaDoGuardiao, vidaDaHorda, curvaDaHorda } from './torre.js';
import { darLume } from './rupturas.js';
import { Calendario, avisoDoChefe, bonusDoEvento } from './calendario.js';
import { pontosDaFormacao } from './formacoes.js';
import { criarEvento } from '../eventos/index.js';
import { criarChefe } from '../chefes/index.js';
import { manaDoNivel } from './niveis.js';
import { premiosDoChefe, comecarLuta } from './feitos.js';
import { contarGuardiao } from './conta.js';
import { doPacto } from './pactos.js';
import { elitesNaProvacao, eventoNaProvacao, pressaNaProvacao, vidaNaProvacao } from './provacoes.js';
import { moedasDoChefe, receberFeitaAMao } from './equipamentos.js';
import { mudarColecao } from './salvamento.js';
import { filaDe, sorteDoAndar } from './dia.js';
import { tocar } from './som.js';

/** Coordena o andar: eventos, chefe, elites, formações e a hora de subir. */
export class Mundo {
  /** "ordem" é a dos eventos, quando uma subida guardada continua. */
  constructor(cena, ordem = null) {
    this.cena = cena;
    const { dia } = cena.estado;
    this.calendario = new Calendario(dia ? filaDe(`${dia.data}:eventos`) : Math.random);
    if (dia) this.calendario.idDe(BLOCOS[dia.bloco].ate); // os do dia saem todos de uma vez: continuar uma subida guardada não muda nenhum
    if (ordem) this.calendario.ordem = [...ordem];
    this.agora = null; // o que o calendário diz neste instante
    this.evento = null; // o objeto do evento em cena
    this.chefes = [];
    this.mensagem = null;
    this.depois = null; // a faixa que espera a de agora terminar
    this.fila = []; // as que esperam a vez, sem tomar o lugar de ninguém
    this.enfurecida = false;
    this.entrarNoAndar();
  }

  /** Começa o andar que está no estado. */
  entrarNoAndar() {
    const { cena } = this;
    this.andar = andarDe(cena.estado.andar);
    this.sorte = sorteDoAndar(cena.estado, 'horda');
    // O evento é o do andar em que você está, e não o do seguinte: uma subida pode começar no 5.
    this.calendario.andar = cena.estado.andar - 1;
    this.calendario.proximoAndar();
    this.formacoes = [...this.andar.formacoes];
    this.porProvacao();
    this.chamou = false; // o chefe já entrou
    this.rufou = false; // os tambores avisaram do chefe
    this.vencido = false; // o chefe caiu e a escadaria está aberta
    this.caiu = null; // onde o chefe caiu, até o fim daquele quadro
    this.desfaz = null; // onde o corpo dele ainda se desfaz, antes de a escadaria se abrir ali
    this.depois = null;
    this.fila = [];
    cena.cenario.mudarDeAndar(this.andar);
    cena.mare?.entrarNoAndar(this.andar); // antes do chão, que pergunta por ela
    cena.esteiras?.entrarNoAndar(this.andar); // correm no mapa dela
    cena.chao?.entrarNoAndar(this.andar);
    cena.barreiras?.limpar();
    cena.buracos?.limpar();
    cena.momentos?.entrarNoAndar(this.andar);
    this.avisar(`Andar ${this.andar.numero}: ${this.andar.nome}${cena.estado.provacao ? `, Provação ${cena.estado.provacao}` : ''}`, (this.jaSaiu() && this.andar.textoLivre) || this.andar.texto, 0xffd35c, ANDAR.apresentacao);
  }

  /** Quem estava preso neste bloco já saiu: livre, descansando com Kuri, ou é quem sobe agora. */
  jaSaiu() {
    const n = ANDARES.findIndex((a) => a.id === this.andar.id) + 1; // na subida sem fim, o número é outro
    const quem = Object.values(BLOCOS).find((b) => n >= b.de && n <= b.ate)?.heroi;
    return this.cena.estado.heroi === quem || Boolean(this.cena.jaSaiu?.(quem));
  }

  /** O que muda com a Provação da subida: a vida da horda, a hora dos elites e a duração do evento. */
  porProvacao() {
    const { estado } = this.cena;
    this.corpo = vidaDaHorda(estado, this.andar) * vidaNaProvacao(estado); // o que multiplica a vida de quem surge aqui
    this.elites = elitesNaProvacao(estado, this.andar.elites);
    this.calendario.duracao = eventoNaProvacao(estado, CICLO.duracao);
  }

  /** Leva o andar a um segundo dele. O que já teria acontecido até ali não vem todo de uma vez. */
  pularPara(segundo) {
    this.elites = this.elites.filter((t) => t > segundo);
    this.formacoes = this.formacoes.filter((f) => (f.em ?? f) > segundo);
    this.cena.momentos?.pular(segundo);
  }

  /** A calmaria antes do guardião: a música baixa e o chão escurece. */
  get quieto() { return Boolean(this.cena.momentos?.quieto); }

  get ativo() { return this.agora?.fase === 'ativo'; }

  /** Valor de um campo do evento ativo, ou 1. */
  fator(campo) { return this.ativo ? EVENTOS[this.agora.id][campo] ?? 1 : 1; }

  get velocidade() { return this.fator('velocidade') * pressaDaHorda(furiaDaTorre(this.cena.estado)) * (1 + doPacto(this.cena.estado, 'horda')) * pressaNaProvacao(this.cena.estado); }

  get energia() { return this.fator('energia'); }

  get surgimento() {
    if (this.vencido) return 0;
    return this.fator('surgimento') * curvaDaHorda(this.andar, this.cena.estado.noAndar) * (this.chefes.length ? hordaNaLuta(this.chefes[0].relogio) : 1);
  }

  bonus(fonte) { return this.ativo ? bonusDoEvento(this.agora.id, fonte) : 1; }

  /** Um aviso novo toma o lugar da faixa que esperava, a não ser que ela seja das que "insistem": espera de novo. */
  avisar(titulo, texto, cor, duracao = 2.6) { if (!this.depois?.insiste) this.depois = null; this.mensagem = { titulo, texto, cor, falta: duracao }; }

  /** A faixa de agora sai em até "resta" segundos. */
  encurtarFaixa(resta) { if (this.mensagem) this.mensagem.falta = Math.min(this.mensagem.falta, resta); }

  /** A faixa que não toma o lugar de ninguém: vem quando a de agora terminar. "resta" encurta a de agora para isto. */
  esperar(faixa, resta = Infinity) {
    this.fila.push({ ...faixa });
    this.encurtarFaixa(resta);
  }

  /** Com o guardião em cena, quem tem "luta: false" no andar não surge. */
  sortear() { return sortearDoAndar(this.andar, this.cena.estado.noAndar, this.sorte, this.chefes.length > 0); }

  avancar(dt) {
    const { noAndar } = this.cena.estado;
    const livre = !this.cena.teste?.semSurgir;
    if (this.mensagem && (this.mensagem.falta -= dt) <= 0) this.mensagem = null;
    if (!this.mensagem && this.fila.length) this.mensagem = this.fila.shift();
    if (!this.mensagem && this.depois) { this.mensagem = this.depois; this.depois = null; }
    if (this.desfaz && (this.desfaz.falta -= dt) <= 0) this.abrirEscadaria();
    if (this.caiu) this.vencerAndar();
    if (!this.enfurecida && furiaDaTorre(this.cena.estado) > 0) {
      this.enfurecida = true;
      this.avisar('Fúria da torre', 'Os monstros ficam mais fortes e rápidos a cada minuto', 0xff6a7a, 4);
      tocar('trompa');
    }
    this.avancarEvento(noAndar, dt);
    if (livre && !this.vencido) {
      if (!this.rufou && avisoDoChefe(noAndar) !== null) { this.rufou = true; tocar('tambores'); }
      if (!this.chamou && noAndar >= AGENDA.chega) this.chamarChefe();
      this.avancarHorda(noAndar);
    }
    this.avancarChefes(dt);
  }

  avancarChefes(dt) { for (const c of this.chefes) c.avancar(dt); }

  avancarEvento(tempo, dt) {
    const novo = this.calendario.em(tempo);
    const antes = this.agora;
    if (this.evento && (novo?.id !== antes.id || novo.inicio !== antes.inicio)) this.encerrarEvento();
    this.agora = novo;
    if (!novo) return;
    let fase = antes?.fase;
    if (!this.evento) {
      this.evento = criarEvento(this.cena, novo.id);
      fase = 'aviso';
      tocar('trompa');
    }
    if (novo.fase === 'ativo' && fase !== 'ativo') this.evento.ativar();
    if (novo.fase === 'saida' && fase === 'ativo') {
      this.evento.terminar();
      this.cena.curar(CURA_DO_EVENTO);
      this.avisar('A torre se acalma', 'Você resistiu e recuperou parte da vida', 0x9ff4c0);
    }
    this.evento.avancar(dt);
  }

  encerrarEvento() {
    if (this.agora.fase === 'ativo') this.evento.terminar();
    this.evento.destruir();
    this.evento = null;
  }

  /** O chefe do andar. Sem fim, ele volta mais forte e com um ataque a mais. */
  chamarChefe(id = this.andar.chefe, ciclo = this.andar.volta) {
    // Convergência: evento e chefe juntos. O chefe absorve o evento.
    // No último andar do bloco ela acontece sempre, com o evento daquele andar.
    const evento = this.ativo || this.agora?.fase === 'aviso' ? this.agora.id : this.andar.convergencia ? this.calendario.idDe(this.calendario.andar) : null;
    const chefe = criarChefe(this.cena, id, { ciclo, multVida: vidaDoGuardiao(id, this.cena.estado), evento });
    if (!chefe.e) return;
    this.chamou = true;
    if (this.chefes.length === 0) comecarLuta(this.cena.estado);
    chefe.e.controle = chefe;
    this.chefes.push(chefe);
    const saem = Object.keys(this.andar.inimigos).filter((i) => this.andar.inimigos[i].luta === false);
    if (saem.length) this.cena.horda.dispensar(saem);
    const d = CHEFES[id];
    this.avisar(`${d.nome}, ${d.titulo}`, d.fala, 0xffd35c, 4);
    if (evento) this.depois = { titulo: 'Convergência', texto: chefe.convergencia(EVENTOS[evento].nome), cor: EVENTOS[evento].cor, falta: 4 };
  }

  /** Recompensa: energia da tela, cura, um novo sorteio e um nível. */
  derrotarChefe(e) {
    const { cena } = this;
    const { estado } = cena;
    const c = e.controle;
    e.controle = null;
    c.cair();
    this.lutas = [...(this.lutas ?? []), `${c.dados.nome} ${Math.round(c.relogio)}s`];
    this.chefes.splice(this.chefes.indexOf(c), 1);
    estado.chefes++;
    const quem = Object.keys(CHEFES).find((id) => CHEFES[id].nome === c.dados.nome);
    if (!this.chefes.length) contarGuardiao(estado, quem, c.relogio);
    this.premiar(quem);
    cena.fortalecer();
    // A primeira vitória sobre cada chefe na partida rende uma relíquia.
    if (!cena.chefesVencidos.has(c.dados.nome)) { cena.chefesVencidos.add(c.dados.nome); cena.reliquiasPendentes++; }
    cena.pecasPendentes++;
    estado.sorteios += RECOMPENSA.sorteios;
    cena.curar(RECOMPENSA.cura);
    cena.energia.atrairTudo();
    cena.energiaExtra += Math.max(0, manaDoNivel(estado) - estado.energia);
    // Do quarto guardião da subida em diante, a luz dele passa para você. Antes de guardar, para ir junto.
    const luz = !this.chefes.length && darLume(estado);
    if (luz) { cena.recalcular(); cena.lume?.nascer(e.x, e.y); }
    // Salva já: as cartas da recompensa param a cena antes de vencerAndar, e a página pode ser fechada ali.
    if (!this.chefes.length) { this.caiu = { x: e.x, y: e.y }; cena.registrarSubida(); }
    this.avisar(`${c.dados.nome} caiu`, `${cena.teste ? '' : `+${moedasDoChefe(estado.chefes + (estado.comeco ?? 1) - 1)} moedas. `}Escolha a Fonte ou o Baú e suba a escadaria`, 0xffd35c, 5);
    if (luz) this.depois = { ...LUME.faixa, falta: LUME.faixa.dura, insiste: true }; // a escolha da Fonte ou do Baú também avisa
    if (!cena.desfecho?.ativo) tocar('vitoria'); // na cena da queda, ela toca no estouro
  }

  /** Entrega as peças Únicas e Secretas que esta vitória mereceu, se você ainda não as tem. Já ficam salvas. */
  premiar(chefe) {
    const { cena } = this;
    for (const modelo of premiosDoChefe(chefe, cena.estado, cena.atributos.vidaMax)) {
      if (cena.teste) continue;
      const { feito: peca, conquistas } = mudarColecao((p) => receberFeitaAMao(p, modelo));
      if (peca) cena.premios.push(peca);
      cena.estado.conquistas.push(...conquistas);
    }
  }

  /** A horda some e a escadaria se abre. Espera o fim do quadro em que o chefe caiu. */
  vencerAndar() {
    const { cena } = this;
    const { x, y } = this.caiu;
    this.caiu = null;
    this.vencido = true;
    cena.horda.dissipar();
    cena.ossadas.limpar();
    cena.buracos?.limpar();
    cena.barreiras?.limpar();
    cena.momentos?.limpar();
    cena.nascimentos.length = 0;
    cena.perigos.lista.length = 0;
    cena.projeteis.apagarNoCirculo(x, y, Infinity);
    cena.energia.atrairTudo();
    this.calendario.forcado = null;
    if (this.andar.numero < ESCADARIA.alto) { cena.escadaria.abrir(x, y); return; }
    cena.escadaria.escolha = null; // a do andar de baixo: a subida pode ser guardada antes de esta se abrir
    this.desfaz = { x, y, falta: ESCADARIA.corpo };
  }

  /** O corpo se desfez: a escadaria aparece ali, longe o bastante para nenhum prêmio cair em cima de você. */
  abrirEscadaria() {
    const { jogador, escadaria } = this.cena;
    const dx = this.desfaz.x - jogador.x;
    const dy = this.desfaz.y - jogador.y;
    const a = Math.atan2(dy, dx);
    const d = Math.max(ESCADARIA.folga, Math.hypot(dx, dy));
    this.desfaz = null;
    escadaria.abrir(jogador.x + Math.cos(a) * d, jogador.y + Math.sin(a) * d);
  }

  /** Continua uma subida guardada depois que o guardião caiu: sem horda, com a escadaria à frente. */
  voltarNaEscadaria(escolha) {
    const { cena } = this;
    this.chamou = true;
    this.rufou = true;
    this.vencido = true;
    cena.momentos?.doNinho?.jaAberto();
    cena.escadaria.abrir(cena.jogador.x, cena.jogador.y - 110);
    cena.escadaria.escolha = escolha;
    this.avisar('A escadaria espera', escolha ? 'Suba para o próximo andar' : 'Escolha a Fonte ou o Baú e suba', 0xffd35c, 4);
  }

  avancarHorda(noAndar) {
    if (noAndar >= this.elites[0]) {
      this.elites.shift();
      this.cena.chamarElites();
    }
    const f = this.formacoes[0];
    if (!(noAndar >= (f?.em ?? f))) return;
    this.formacoes.shift();
    const tipo = f.tipo ?? (Math.random() < 0.5 ? 'cerco' : 'parede');
    this.formar(tipo, Math.min(FORMACOES.maximo, Math.round(FORMACOES.base + FORMACOES.porMinuto * minutoDaTorre(this.cena.estado))), f.corredor);
    if (!this.mensagem) this.avisar(tipo === 'cerco' ? 'Cerco' : 'Parede', tipo === 'cerco' ? 'A horda fecha a roda. Ache a saída' : 'A horda atravessa em fila. Ache o vão', 0xc8c4f0);
  }

  /** "corredor": a parede vem no sentido das faixas congeladas, se houver alguma no chão. */
  formar(tipo, quantos, corredor = false) {
    const { cena, andar: { massa } } = this;
    const { x, y } = cena.jogador;
    const angulo = corredor ? cena.chao?.corredores?.angulo ?? null : null;
    for (const p of pontosDaFormacao(tipo, x, y, quantos, Math.random, angulo)) {
      const e = cena.surgir(massa, 1, p);
      if (!e) return;
      e.velocidade = Math.max(FORMACOES.velocidade, INIMIGOS[massa].velocidade * 1.15);
      if (tipo === 'parede') Object.assign(e, { atravessa: true, marcha: FORMACOES.marcha, vx: p.vx, vy: p.vy });
    }
  }

  /** Aviso mais importante do momento, para a faixa na tela. */
  faixa() {
    if (this.cena.desfecho?.ativo) return null; // a queda do guardião fala sozinha; o aviso vem depois, inteiro
    const chefe = this.chamou ? null : avisoDoChefe(this.cena.estado.noAndar);
    if (chefe !== null) {
      const d = CHEFES[this.andar.chefe];
      return { titulo: `O guardião desperta em ${Math.ceil(chefe)} s`, texto: `${d.nome}, ${d.titulo}`, cor: 0xff4f9a };
    }
    if (this.mensagem) return this.mensagem;
    if (this.agora?.fase === 'aviso') {
      const d = EVENTOS[this.agora.id];
      return { titulo: `${d.nome} em ${Math.ceil(this.agora.falta)} s`, texto: this.andar.avisos?.[this.agora.id] ?? this.evento?.texto ?? d.texto, cor: d.cor, favorece: d.favorece };
    }
    if (this.ativo && this.calendario.duracao - this.agora.falta < 3) {
      const d = EVENTOS[this.agora.id];
      return { titulo: d.nome, texto: this.andar.avisos?.[this.agora.id] ?? this.evento?.texto ?? d.texto, cor: d.cor, favorece: d.favorece };
    }
    return null;
  }

  desenhar(tempo) {
    const forca = this.agora?.forca ?? 0;
    this.evento?.desenhar(tempo, forca);
    const d = this.agora ? EVENTOS[this.agora.id] : null;
    this.cena.cenario.vestir(d ? this.agora.id : null, d?.enfeites ?? 0xffffff, forca, this.evento?.sombraLonga ?? 0);
  }
}
