import { Fera } from './Fera.js';
import { nomesDaPose } from '../arte/chefes.js';
import { fenixEm } from '../arte/fenix.js';
import { COR } from '../arte/paleta.js';
import { tocar } from '../sistemas/som.js';
import { saidaSeca } from '../sistemas/saidaSeca.js';

const { cos, sin, atan2, hypot, floor, ceil, round, min, max, random, PI } = Math;
const TAU = PI * 2;
const FOLGA = 0.35; // depois do golpe, antes de voltar a voar em volta de você
const RUMOS = 16;
const PES = 6;
const BRASA = 0xff8a2c;
const FIO = { cor: 0x14101c, meio: 0x6b4a2a, brilho: 0xc08a48, faisca: 0xffe27a, passos: 26, quantos: 4 };
const CAINDO = 0.35; // segundos em que a pena aparece no ar
const DO_ALTO = 190;
const PENAS_NO_AR = 15;
const FOGOS = 48; // línguas de fogo negro à vista
const SOME = 0.3; // o fogo encolhe no fim
const SOMBRA = 34; // quanto abaixo dela fica o chão, enquanto voa
const ACABA = 4; // segundos que as pedras ainda duram depois da vitória
const CABECA = [40, 20]; // presa na pedra, se o desenho não disser
const POUSA = 0.6; // parte da queda em que ela ainda tem forma de ave
const ROTULO_DO_OVO = { nome: 'Ovo da Fênix', titulo: 'quebre antes que choque' };
const UMA_VEZ = new Set(['penas']); // as outras poses de golpe são ciclos: o fogo e as penas tremem com o vento
const DO_OVO = ['ovo_0', 'ovo_1', 'ovo_2', 'ovo_3']; // uma pose por trinca, cada uma pulsando
const entre = ([de, ate]) => de + random() * (ate - de);
const algumLado = () => (random() < 0.5 ? -1 : 1);
const suave = (f) => f * f * (3 - 2 * f);

/**
 * Fênix Negra. Voa em volta de você e nunca sai da tela. Depois de cada mergulho fica presa um instante, e é aí que ela leva mais.
 * "forma" diz o que ela é agora: 'ave', 'cai', 'ovo' ou 'nasce'. A primeira queda não é o fim: Jogo.danificar pergunta a resiste().
 */
export class Fenix extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.fila = [...this.dados.abertura];
    this.forma = 'ave';
    this.renasceu = false; // já saiu do ovo: não há outro
    this.t = 0; // segundos na forma de agora
    this.resta = 0; // da contagem do ovo
    this.trincas = 0;
    this.rachou = 0; // há quantos segundos foi a última trinca
    this.sobra = 0; // dano que ainda vai rachar o ovo
    this.ultimaFonte = null;
    this.voo = null; // o corpo indo de um ponto a outro
    this.avisoDoGolpe = 0;
    this.ventania = 0;
    this.vento = { x: 0, y: 0 };
    this.fios = [];
    this.quadrosDe = {};
    this.alvos = [];
    this.juntar = (o) => this.alvos.push(o);
    if (!this.e) return;
    this.vidaCheia = this.e.vidaMax;
    this.visualDeAve = this.e.visual;
    this.e.cor = null; // a cor do evento fica nos perigos: por cima das penas roxas e do osso ela apaga o desenho
    this.sombra = cena.add.image(0, 0, 'arte', 'fenix_sombra_0').setDepth(-2).setVisible(false);
    this.chao = cena.add.graphics().setDepth(8.7); // os cabos e a roda do ovo, por baixo da horda
    this.conta = cena.add.bitmapText(0, 0, 'fonteContorno2', '').setOrigin(0.5).setScale(2).setDepth(23.2).setVisible(false);
    this.penasNoAr = Array.from({ length: PENAS_NO_AR }, () => cena.add.image(0, 0, 'arte', 'fenix_pena_0').setDepth(18.6).setVisible(false));
    this.fogos = Array.from({ length: FOGOS }, () => ({ x: 0, y: 0, nasceu: 0, ate: -9, pena: false, sprite: cena.add.image(0, 0, 'arte', 'fenix_fogo_0').setDepth(9).setVisible(false) }));
    this.proximoFogo = 0;
  }

  // --- O ritmo da luta

  /** A barra se enche enquanto o ovo se forma, e de novo quando ela sai dele. */
  get parteDaVida() {
    const { ovo, nasce } = this.dados;
    return this.forma === 'cai' && this.t > 0 ? min(1, this.t / ovo.cai) : this.forma === 'nasce' ? nasce.vida * min(1, this.t / nasce.tempo) : super.parteDaVida;
  }

  /** Enquanto a barra se enche, o número já é o de quem vem aí: o ovo ou a ave. A vida de verdade só troca no fim. */
  get vidaDaBarra() { return this.forma === 'cai' && this.t > 0 ? this.vidaDoOvo : this.forma === 'nasce' ? this.vidaCheia : super.vidaDaBarra; }

  /** O nome da barra muda com ela. */
  get rotulo() { return this.forma === 'ave' || this.forma === 'nasce' ? this.dados : ROTULO_DO_OVO; }

  get objetivo() { return this.forma === 'ave' || this.forma === 'nasce' ? null : 'Quebre o ovo'; }

  avancar(dt) {
    if (this.forma !== 'ave') { this.relogio += dt; this.avancarOvo(dt); return; }
    super.avancar(dt);
    const { e } = this;
    if (!e?.vivo) return;
    if (this.chegando > 0) { e.quadroFixo = this.quadroEm('mergulho3', 10); return; }
    if (this.virarEtapa()) { this.cena.efeitos.tremer(3, 420); this.cena.efeitos.fagulhas('fogo', 24, e.x, e.y - 20, 160); }
    if (this.voo) this.avancarVoo(dt);
    else if (this.tombada > 0) e.altura = 0;
    else e.altura += (this.dados.altura + 4 * sin(this.relogio * 3.2) - e.altura) * min(1, dt * 6);
    if (this.ventania > 0) { this.ventania -= dt; this.soprarHorda(dt); }
    e.manso = 1; // ela voa por cima de você: só fere o que está marcado no chão
    e.quadroFixo = this.quadroDoAtaque();
  }

  opcoes() {
    const opcoes = super.opcoes();
    if (this.renasceu && !opcoes.includes('grito')) opcoes.push('grito');
    return opcoes;
  }

  /** A abertura mostra os três golpes; depois, nunca o mesmo duas vezes seguidas. */
  atacar() {
    if (this.fila.length) { this.fazer(this.fila.shift()); return; }
    const opcoes = this.opcoes();
    if (this.evento) opcoes.push('absorvido');
    const livres = opcoes.filter((a) => a !== this.ultimo);
    this.fazer(livres[floor(random() * livres.length)]);
  }

  /** O fogo dela que ainda está no chão também fecha caminhos. */
  temSaida() {
    const { jogador: j, perigos, rastros, mare } = this.cena;
    const lista = [...perigos.lista];
    for (const f of rastros?.lista ?? []) if (f.resta > 0 && Math.abs(f.x - j.x) < 200 && Math.abs(f.y - j.y) < 200 && hypot(f.x - j.x, f.y - j.y - PES) > f.raio) lista.push({ forma: 'circulo', x: f.x, y: f.y - PES, raio: f.raio, dano: 1, t: f.t, aviso: 0, ativo: f.resta + f.t });
    return saidaSeca(j, lista, mare);
  }

  /** Junta os alvos primeiro e só depois fere: ferir dentro de uma busca pode começar outra. */
  atingir(busca, parte, x, y) {
    const { alvos, cena } = this;
    alvos.length = 0;
    busca(this.juntar);
    for (const o of alvos) if (o.vivo && !o.elite && !o.tipo.chefe) cena.danificar(o, o.vidaMax * parte, 'gigantes', x, y, 60, true);
    alvos.length = 0;
  }

  /** Leva o corpo dali até (x1, y1) em "dura" segundos, depois de "espera". "alto" é quanto ele sobe antes. */
  voar(x1, y1, espera, dura, alto, pousa, chegou) {
    const { e } = this;
    this.voo = { x0: e.x, y0: e.y, x1, y1, t: -espera, espera, dura, a0: e.altura, alto, pousa, chegou };
    e.sprite.setFlipX(x1 < e.x);
  }

  avancarVoo(dt) {
    const { e, voo: v, dados: { altura } } = this;
    v.t += dt;
    if (v.t < 0) {
      // Recua e sobe durante o aviso: o corpo também conta o que vem.
      const f = suave(1 + v.t / v.espera);
      const d = hypot(v.x1 - v.x0, v.y1 - v.y0) || 1;
      e.x = v.x0 - ((v.x1 - v.x0) / d) * 16 * f;
      e.y = v.y0 - ((v.y1 - v.y0) / d) * 16 * f;
      e.altura = v.a0 + (v.alto - v.a0) * f;
      return;
    }
    const f = min(1, v.t / v.dura);
    const d = hypot(v.x1 - v.x0, v.y1 - v.y0) || 1;
    const x0 = v.x0 - ((v.x1 - v.x0) / d) * 16;
    const y0 = v.y0 - ((v.y1 - v.y0) / d) * 16;
    e.x = x0 + (v.x1 - x0) * f;
    e.y = y0 + (v.y1 - y0) * f;
    e.altura = v.alto + ((v.pousa ? 0 : altura) - v.alto) * f;
    if (floor(f * 6) !== floor((f - dt / v.dura) * 6)) this.cena.efeitos.fagulhas('fogo', 3, e.x, e.y - 8, 70);
    if (f < 1) return;
    this.voo = null;
    v.chegou();
  }

  // --- Rasante

  rasante2() { this.rasar(); }

  /** Da segunda volta: dois seguidos. */
  cruz() {
    const { rasante2: n, cruz } = this.dados;
    this.rasar();
    const outro = n.aviso + n.dura + cruz.depois;
    this.marcar(outro, () => { this.tempoDePose = 0; this.rasar(); tocar('chefe_rasante2', this.e); });
    this.parar(outro + n.aviso + n.dura + FOLGA);
  }

  rasar() {
    const { e, cena: { jogador }, dados: { rasante2: n } } = this;
    this.avisoDoGolpe = n.aviso;
    const a = this.anguloDaHeroina();
    const d = min(n.ate, hypot(jogador.x - e.x, jogador.y - e.y) + n.passa);
    const lado = algumLado();
    const de = { x: e.x, y: e.y };
    const passar = (torto) => { const x = de.x + cos(a + torto) * d; const y = de.y + sin(a + torto) * d; this.riscar(x, y, n); return { x, y, a: a + torto }; };
    const comOnda = (torto, l, brecha) => () => this.soltarOnda(passar(torto), l, brecha);
    let fim = null;
    const guardar = (faz) => () => { fim = faz(); };
    this.comSaida([
      guardar(comOnda(0, lado, 1)), guardar(comOnda(0, -lado, 1)), guardar(comOnda(0.3 * lado, lado, 1.4)), guardar(comOnda(-0.3 * lado, -lado, 1.4)),
      guardar(() => passar(0)), guardar(() => passar(0.35 * lado)), guardar(() => passar(-0.35 * lado)),
    ]);
    this.voar(fim.x, fim.y, n.aviso, n.dura, 34, false, () => { this.cena.efeitos.tremer(2, 160); });
    this.parar(n.aviso + n.dura + n.onda.depois + FOLGA);
  }

  /** A faixa por onde o corpo passa: fere inteira enquanto ele passa. */
  riscar(x2, y2, n) {
    const { e, cena: { horda } } = this;
    const { x, y } = e;
    this.perigo({ forma: 'faixa', x, y, x2, y2, largura: n.largura, aviso: n.aviso, ativo: n.dura, dano: n.dano, aoDisparar: () => this.atingir((fn) => horda.naFaixa(x, y, x2, y2, n.largura, fn), n.horda, x, y) });
  }

  /** Ela freia, e o vento das asas abre um anel. A brecha fica do lado para onde a faixa deixa sair. */
  soltarOnda(fim, lado, folga) {
    const { rasante2: { aviso, dura, onda: n } } = this.dados;
    const { x, y } = fim;
    this.perigo({ forma: 'anel', adiante: true, x, y, r0: n.r0, velocidade: n.velocidade, espessura: n.espessura, brecha: n.brecha * folga, angulo: fim.a + PI + lado * entre(n.desvio), aviso: aviso + dura + n.depois, ativo: (n.alcance - n.r0) / n.velocidade, dano: n.dano, aoDisparar: () => {
      this.vento.x = x;
      this.vento.y = y;
      this.ventania = (n.alcance - n.r0) / n.velocidade;
      this.cena.efeitos.anim('respingo', 5, x, y + 8, { escala: 2.6, duracao: 0.35, camada: 9.5, eco: false, marca: false });
    } });
    return fim;
  }

  /** O vento leva só a horda. */
  soprarHorda(dt) {
    const { cena: { horda }, vento: { x, y }, dados: { rasante2: { onda: n } } } = this;
    const passo = n.sopra * dt;
    for (const o of horda.vivos) {
      if (!o.vivo || o.tipo.chefe) continue;
      const dx = o.x - x;
      const dy = o.y - y;
      const d = hypot(dx, dy) || 1;
      if (d < n.alcance) horda.deslocar(o, (dx / d) * passo, (dy / d) * passo);
    }
  }

  // --- Penas

  penas() {
    const { penas: n } = this.dados;
    const levas = this.parteDaVida < n.maisLevas.vida ? n.maisLevas.levas : n.levas;
    this.avisoDoGolpe = n.aviso;
    this.soltarPenas();
    for (let i = 1; i < levas; i++) this.marcar(i * n.intervalo, () => this.soltarPenas());
    this.parar(n.aviso + (levas - 1) * n.intervalo + FOLGA);
  }

  /** Três em linha, atravessadas à sua frente. Cada leva mira de novo. */
  soltarPenas() {
    const { cena: { jogador: { x, y } }, dados: { penas: n } } = this;
    const a = this.anguloDaHeroina() + PI / 2 + (random() - 0.5) * 0.9;
    const cair = (...onde) => () => { for (const k of onde) this.soltarPena(x + cos(a) * n.entre * k, y + sin(a) * n.entre * k); };
    const lado = algumLado();
    this.comSaida([cair(0, 1, -1), cair(0, lado), cair(0, -lado), cair(0), cair(0.6 * lado), cair(-0.6 * lado)]);
    tocar('chefe_penas', this.e);
  }

  soltarPena(x, y) {
    const { cena, dados: { penas: n } } = this;
    const { fogo } = n;
    this.perigo({ forma: 'circulo', pena: true, x, y, raio: n.raio, aviso: n.aviso, dano: n.dano, aoDisparar: () => {
      cena.efeitos.fagulhas('fogo', 5, x, y, 90);
      this.atingir((fn) => cena.horda.noCirculo(x, y, n.raio, fn), n.horda, x, y);
      if (this.renasceu || this.parteDaVida < fogo.vida) this.acender(x, y, fogo.raio, fogo.tempo, true);
    } });
  }

  // --- Mergulho

  mergulho3() {
    const { duplo } = this.dados.mergulho3;
    this.mergulhar(this.renasceu || this.parteDaVida < duplo.vida ? 2 : 1);
  }

  /** Passa um pouco de você e crava o bico no chão. Só o último a deixa presa. */
  mergulhar(faltam) {
    const { e, cena: { jogador }, dados: { mergulho3: n } } = this;
    this.avisoDoGolpe = n.aviso;
    this.tempoDePose = 0;
    const a = this.anguloDaHeroina();
    const longe = hypot(jogador.x - e.x, jogador.y - e.y);
    const d = max(n.minimo, min(n.ate, longe + n.passa));
    const { x: x0, y: y0 } = e;
    let fim = null;
    const ir = (torto, ate) => () => {
      const x = x0 + cos(a + torto) * ate;
      const y = y0 + sin(a + torto) * ate;
      this.riscar(x, y, n);
      this.perigo({ forma: 'circulo', x, y, raio: n.bate, aviso: n.aviso + n.dura, dano: n.dano, aoDisparar: () => this.atingir((fn) => this.cena.horda.noCirculo(x, y, n.bate, fn), n.horda, x, y) });
      fim = { x, y };
    };
    const lado = algumLado();
    this.comSaida([ir(0, d), ir(0.35 * lado, d), ir(-0.35 * lado, d), ir(0.7 * lado, d), ir(-0.7 * lado, d), ir(0, max(50, longe - n.bate - 24))]);
    this.voar(fim.x, fim.y, n.aviso, n.dura, n.sobe, true, () => this.cravar(x0, y0, fim, faltam));
    const outro = n.aviso + n.dura + n.duplo.depois;
    if (faltam > 1) this.marcar(outro, () => { this.mergulhar(faltam - 1); tocar('chefe_mergulho3', e); });
    this.parar((faltam > 1 ? outro : 0) + n.aviso + n.dura + 0.2);
  }

  cravar(x0, y0, { x, y }, faltam) {
    const { cena: { efeitos }, dados: { mergulho3: n } } = this;
    efeitos.explosao(x, y, n.bate, false);
    efeitos.fagulhas('fogo', 14, x, y, 150);
    efeitos.tremer(4, 260);
    const d = hypot(x - x0, y - y0);
    const quantos = floor((d - 24) / n.fogo.passo);
    for (let i = 0; i <= quantos; i++) { const f = (24 + i * n.fogo.passo) / d; this.acender(x0 + (x - x0) * f, y0 + (y - y0) * f, n.fogo.raio, n.fogo.tempo); }
    if (faltam > 1) return;
    const [cx, cy] = fenixEm('fenix_presa_0')?.cabeca ?? CABECA;
    this.tombar({ ...n.cravada, cabeca: [cx, cy - this.dados.sobe - 14] });
  }

  /** O fogo negro que fica. Quem queima é Rastros, que nunca fecha você; aqui mora só o desenho. */
  acender(x, y, raio, tempo, pena = false) {
    if (!this.cena.rastros?.por(x, y, raio, tempo)) return;
    const f = this.fogos[this.proximoFogo];
    this.proximoFogo = (this.proximoFogo + 1) % FOGOS;
    Object.assign(f, { x, y, pena, nasceu: this.relogio, ate: this.relogio + tempo });
  }

  // --- Grito

  grito() {
    const { dados: { grito: n } } = this;
    this.avisoDoGolpe = n.aviso;
    const giro = random() * TAU;
    this.estrela(giro);
    this.marcar(n.depois, () => this.estrela(giro + PI / n.pontas));
    this.parar(n.aviso + n.depois + n.ativo + FOLGA);
  }

  /** Linhas para todo lado, com você num vão. Se não couber, menos pontas. */
  estrela(giro) {
    const { e, cena, dados: { grito: n } } = this;
    const { x, y } = e;
    const abrir = (pontas, torto) => () => {
      for (let i = 0; i < pontas; i++) {
        const a = giro + torto + (i / pontas) * TAU;
        const [x1, y1, x2, y2] = [x + cos(a) * n.de, y + sin(a) * n.de, x + cos(a) * n.ate, y + sin(a) * n.ate];
        this.perigo({ forma: 'faixa', x: x1, y: y1, x2, y2, largura: n.largura, aviso: n.aviso, ativo: n.ativo, dano: n.dano, aoDisparar: () => {
          for (const f of [0.25, 0.55, 0.85]) cena.efeitos.explosao(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, n.largura * 0.7, false);
          if (!i) cena.efeitos.tremer(4, 240);
          this.atingir((fn) => cena.horda.naFaixa(x1, y1, x2, y2, n.largura, fn), n.horda, x, y);
        } });
      }
    };
    this.comSaida([abrir(n.pontas, 0), abrir(n.pontas, 0.2), abrir(n.pontas, -0.2), abrir(n.pontas - 2, 0), abrir(n.pontas - 2, 0.3), abrir(n.pontas - 4, 0), abrir(n.pontas - 4, 0.4)]);
  }

  // --- Evento do andar

  /** O golpe do evento também procura chão seco. Se não houver jeito, ela solta as penas. */
  absorvido() {
    this.avisoDoGolpe = 0.9;
    const doEvento = () => super.absorvido();
    if (this.comSaida([doEvento, doEvento, doEvento, () => {}]) < 3) return;
    this.ultimo = 'penas';
    this.penas();
  }

  // --- O ovo

  /**
   * A vida dela chegou a zero. Devolve true quando isso ainda não é o fim: a primeira queda vira ovo, e o ovo racha uma trinca por vez.
   * Chamado no meio dos golpes, por Jogo.danificar e Jogo.descontar: aqui só se guarda a conta, e o resto espera o quadro dela.
   */
  resiste(fonte = null) {
    const { e } = this;
    this.ultimaFonte = fonte;
    if (this.forma === 'ovo') {
      if (this.trincas >= this.dados.ovo.trincas - 1 && this.rachou >= this.dados.ovo.entre) return false;
      this.conter();
      return true;
    }
    if (this.forma === 'ave' && this.renasceu) return false;
    e.vida = 1;
    e.intocavel = true;
    if (this.forma === 'ave') { this.forma = 'cai'; this.t = 0; }
    return true;
  }

  /** O que passou do limite desta trinca fica guardado para a próxima. */
  conter() {
    const { e, dados: { ovo: n } } = this;
    const limite = max(1, e.vidaMax * (1 - (this.trincas + 1) / n.trincas));
    if (e.vida >= limite) return;
    this.sobra += limite - e.vida;
    e.vida = limite;
  }

  avancarOvo(dt) {
    const { e, cena, dados: { ovo: n, nasce } } = this;
    if (cena.especial?.mundoParado) return; // com o tempo parado, a contagem também espera
    if (this.forma === 'cai') {
      if (this.t === 0) this.comecarQueda();
      this.t += dt;
      this.cairDoCeu();
      if (this.t >= n.cai) this.firmarOvo();
      return;
    }
    this.t += dt;
    if (this.forma === 'nasce') {
      e.quadroFixo = this.quadroUmaVez('nasce', this.t / nasce.tempo);
      if (this.t >= nasce.tempo) this.voltar();
      return;
    }
    this.rachou += dt;
    e.manso = 1;
    const antes = this.resta;
    this.resta = max(0, n.tempo - this.t);
    if (ceil(this.resta) !== ceil(antes) && this.resta > 0) this.bater();
    this.conter();
    if (this.rachou >= n.entre && e.vida <= max(1, e.vidaMax * (1 - (this.trincas + 1) / n.trincas))) { this.trincar(); if (!e.vivo) return; }
    e.quadroFixo = this.quadroDoOvo();
    const susto = max(0, 1 - this.rachou / 0.25);
    e.sprite.setScale(1 + 0.05 * sin(this.t * (6 + 9 * (this.t / n.tempo))) + 0.12 * susto);
    if (this.resta <= 0) this.chocar();
  }

  /** Um batimento por segundo, mais forte nos últimos. */
  bater() {
    const { e, cena: { efeitos }, dados: { ovo: n } } = this;
    tocar('fenixOvo', { x: e.x, y: e.y, tom: 1 + 0.05 * (n.tempo - ceil(this.resta)) });
    if (this.resta <= n.ultimos) efeitos.tremer(1.5, 120);
  }

  /** Ela para tudo, escolhe onde cair, e a lava começa a subir. */
  comecarQueda() {
    const { e, cena, cena: { mare, efeitos }, dados: { ovo: n, fases } } = this;
    // O ovo conta com a força que você mostrou na luta: nenhuma build fica sem tempo.
    const porSegundo = this.vidaCheia / max(10, this.relogio);
    this.vidaDoOvo = max(this.vidaCheia * n.minimo, min(this.vidaCheia * n.parte, porSegundo * n.folego));
    this.etapa = fases.length;
    this.pararTudo();
    e.acumulado = e.queima = 0;
    const alvo = this.lugarDoOvo();
    this.queda = { x0: e.x, y0: e.y, a0: e.altura, ...alvo };
    this.abrirCaminho(alvo);
    const dura = n.cai + n.tempo + 0.5; // quem a faz descer é ela
    if (mare?.ativa) {
      if (mare.fase === 'baixa' || mare.fase === 'desce') mare.forcar('aviso', n.cai);
      mare.forcar('cheia', dura);
    }
    this.esticarFios(alvo);
    cena.mundo?.avisar('Ela virou ovo', 'Quebre antes que ele choque', COR.ouro, 3);
    cena.dicas?.mostrar('ovo');
    efeitos.congelar(140);
    efeitos.tremer(5, 420);
    cena.desacelerar?.(0.5, 0.45);
    tocar('fenixVira', e);
  }

  /** Nada do que ela fazia continua. */
  pararTudo() {
    const { cena, e } = this;
    this.agenda.length = 0;
    this.voo = null;
    this.arranque = null;
    this.ventania = 0;
    this.tombada = 0;
    this.ocupado = 0;
    e.cabeca = null;
    e.fragilAte = 0;
    cena.perigos.apagarDe(this);
    cena.projeteis.apagarDe(this);
    cena.rastros?.limpar();
  }

  /** Perto de você, na tela, e onde o chão seco já faz a maior parte do caminho. */
  lugarDoOvo() {
    const { cena: { jogador: j, mare }, e, dados: { ovo: n } } = this;
    const rumo = atan2(e.y - j.y, e.x - j.x);
    let melhor = null;
    let menor = Infinity;
    for (const d of n.longe) {
      for (let i = 0; i < RUMOS; i++) {
        const a = rumo + ceil(i / 2) * (i % 2 ? 1 : -1) * (TAU / RUMOS);
        const x = j.x + cos(a) * d;
        const y = j.y + sin(a) * d;
        if (y - j.y < n.alto[0] || y - j.y > n.alto[1]) continue;
        let custo = i * 0.05;
        if (mare?.ativa) {
          if (mare.vaiAlagar(x, y + PES)) custo += 2;
          for (let k = 0; k * n.passo < d; k++) if (mare.vaiAlagar(j.x + cos(a) * k * n.passo, j.y + sin(a) * k * n.passo + PES)) custo++;
        }
        if (custo < menor) { menor = custo; melhor = { x, y }; }
      }
    }
    return melhor;
  }

  /** Pedras frias de você até ele, só onde a lava vai cobrir, e um chão redondo para lutar em volta. */
  abrirCaminho({ x, y }) {
    const { cena: { jogador: j, mare }, dados: { ovo: n, nasce } } = this;
    if (!mare?.ativa || !mare.secar) return;
    const tempo = n.cai + n.tempo + nasce.tempo + 3;
    const d = hypot(x - j.x, y - j.y) || 1;
    mare.secar(x, y, n.chao, tempo);
    for (let k = 0; k < d - n.chao; k += n.passo) {
      const px = j.x + ((x - j.x) / d) * k;
      const py = j.y + ((y - j.y) / d) * k;
      let falta = false;
      for (let i = 0; i < 5 && !falta; i++) falta = mare.vaiAlagar(px + (i ? cos(i * PI / 2) * 16 : 0), py + PES + (i ? sin(i * PI / 2) * 16 : 0));
      if (falta) mare.secar(px, py, n.pedra, tempo);
    }
  }

  cairDoCeu() {
    const { e, queda: q, t, dados: { ovo: n } } = this;
    const ate = n.cai * POUSA;
    const f = min(1, t / ate);
    e.manso = 1;
    e.x = q.x0 + (q.x - q.x0) * suave(f);
    e.y = q.y0 + (q.y - q.y0) * suave(f);
    if (f < 1) {
      e.altura = q.a0 + 60 * sin(f * PI) * (1 - f) - q.a0 * f * f;
      e.quadroFixo = this.quadroEm('mergulho3', 10);
      return;
    }
    if (!q.pousou) { q.pousou = true; this.pousarOvo(); }
    e.altura = 0;
    e.quadroFixo = this.quadroDoOvo();
    e.sprite.setScale(0.35 + 0.65 * suave(min(1, (t - ate) / (n.cai - ate))));
  }

  /** O estrondo abre a roda: a horda voa e o caminho fica à vista. */
  pousarOvo() {
    const { e, cena, cena: { efeitos, horda }, dados: { ovo: { choque: c } } } = this;
    const { x, y } = e;
    efeitos.explosao(x, y, 46, false);
    efeitos.anim('anel_luz', 6, x, y, { escala: 3.4, duracao: 0.45, camada: 12 });
    efeitos.fagulhas('fogo', 36, x, y - 10, 220);
    efeitos.tremer(6, 420);
    this.atingir((fn) => horda.noCirculo(x, y, c.raio, fn), c.horda, x, y);
    for (const o of horda.vivos) {
      if (!o.vivo || o.tipo.chefe) continue;
      const d = hypot(o.x - x, o.y - y) || 1;
      if (d < c.raio) { o.kx = ((o.x - x) / d) * c.forca; o.ky = ((o.y - y) / d) * c.forca; }
    }
    tocar('chefeCai', e);
    cena.cenario?.escurecer?.(0.2);
  }

  firmarOvo() {
    const { e, cena } = this;
    this.forma = 'ovo';
    this.t = 0;
    this.resta = this.dados.ovo.tempo;
    this.trincas = 0;
    this.rachou = this.dados.ovo.entre;
    this.sobra = 0;
    e.vida = e.vidaMax = this.vidaDoOvo;
    e.visual = { ...this.visualDeAve, morte: [this.ultimoDoOvo(), ...this.visualDeAve.morte.slice(1)] }; // quem se parte na cena da queda é o ovo
    e.intocavel = false;
    e.sprite.setScale(1);
    cena.horda.isca = e; // as magias que miram sozinhas miram nele
    this.bater();
  }

  /** Uma trinca a mais, e um cabo a menos. O dano que sobrou já começa a próxima. */
  trincar() {
    const { e, cena, cena: { efeitos }, dados: { ovo: n } } = this;
    this.trincas++;
    this.rachou = 0;
    e.vida -= this.sobra;
    this.sobra = 0;
    const fio = this.fios[this.trincas - 1];
    if (fio) { fio.solto = true; efeitos.raio(e.x, e.y - 14, fio.x, fio.y, FIO.faisca, 0.25, 2); }
    if (this.trincas >= n.trincas) { cena.abater(e, this.ultimaFonte); return; }
    efeitos.congelar(45);
    efeitos.tremer(3, 180);
    efeitos.fagulhas('fogo', 16, e.x, e.y - 16, 170);
    efeitos.explosao(e.x, e.y - 10, 24, false);
    tocar('fenixTrinca', { x: e.x, y: e.y, tom: 1 + 0.12 * (this.trincas - 1) });
  }

  /** O tempo acabou: ela sai do ovo. A marca rosa cabe dentro do chão seco, e sobra roda para sair dela. */
  chocar() {
    const { e, cena, cena: { mare }, dados: { nasce: n } } = this;
    this.forma = 'nasce';
    this.t = 0;
    this.sobra = 0;
    if (cena.estado?.feitos) cena.estado.feitos.chocou++;
    e.intocavel = true;
    e.sprite.setScale(1);
    this.largarIsca();
    this.perigo({ forma: 'circulo', x: e.x, y: e.y, raio: n.raio, aviso: n.tempo, dano: n.dano });
    this.fios.length = 0;
    cena.mundo?.avisar('O ovo chocou', 'Ela voltou, com menos da metade da vida', BRASA, 3);
    mare?.forcar('desce');
    tocar('fenixNasce', e);
  }

  voltar() {
    const { e, cena: { efeitos }, dados: { nasce: n } } = this;
    this.forma = 'ave';
    this.renasceu = true;
    e.vidaMax = this.vidaCheia;
    e.vida = this.vidaCheia * n.vida;
    e.visual = this.visualDeAve;
    e.intocavel = false;
    e.altura = 0;
    this.espera = 0.8;
    this.ultimo = null;
    efeitos.explosao(e.x, e.y, n.raio, false);
    efeitos.anim('anel_luz', 6, e.x, e.y, { escala: 3, duracao: 0.5 });
    efeitos.fagulhas('fogo', 40, e.x, e.y - 20, 240);
    efeitos.tremer(5, 420);
  }

  largarIsca() { const { horda } = this.cena; if (horda.isca === this.e) horda.isca = null; }

  // --- As poses

  pose(nome) { return (this.quadrosDe[nome] ??= nomesDaPose(this.id, nome) ?? nomesDaPose(this.id, this.dados.poseLivre) ?? this.dados.quadros); }

  quadroEm(nome, ritmo) { const p = this.pose(nome); return p[floor(this.relogio * ritmo) % p.length]; }

  quadroUmaVez(nome, f) { const p = this.pose(nome); return p[min(p.length - 1, max(0, floor(f * p.length)))]; }

  quadroDoOvo() { const p = this.pose(DO_OVO[min(DO_OVO.length - 1, this.trincas)]); return p[floor(this.t * (this.forma === 'ovo' ? 4 + 7 * (this.t / this.dados.ovo.tempo) : 7)) % p.length]; }

  ultimoDoOvo() { return this.pose('ovo').at(-1); }

  quadroDoAtaque() {
    const { e, tempoDePose: t } = this;
    if (this.tombada > 0) return this.quadroEm('presa', 9);
    if (this.ocupado <= 0) { const p = this.pose('anda'); return p[floor(e.fase) % p.length]; }
    const id = this.ultimo === 'absorvido' ? 'grito' : this.ultimo === 'cruz' ? 'rasante2' : this.ultimo ?? this.dados.poseLivre;
    if (t < this.avisoDoGolpe) return this.quadroEm(`${id}_aviso`, 9);
    const p = this.pose(id);
    const q = floor((t - this.avisoDoGolpe) * 13);
    return p[UMA_VEZ.has(id) ? min(q, p.length - 1) : q % p.length];
  }

  // --- O que se vê

  desenhar(tempo) {
    if (!this.chao) return;
    this.desenharSombra();
    this.desenharPenas();
    this.desenharFogos();
    this.chao.clear();
    if (this.forma === 'ave') { this.conta.setVisible(false); return; }
    this.desenharFios(tempo);
    this.desenharContagem(tempo);
  }

  desenharSombra() {
    const { e, sombra: s } = this;
    const noAr = e.vivo && !(this.tombada > 0) && (this.forma === 'ave' || this.forma === 'cai' && !this.queda?.pousou);
    s.setVisible(noAr);
    if (!noAr) return;
    const alto = min(1, e.altura / 160);
    s.setFrame(this.voo ? 'fenix_sombra_1' : 'fenix_sombra_0').setPosition(round(e.x), round(e.y + SOMBRA)).setScale(1 - alto * 0.35).setAlpha(0.5 * (1 - alto * 0.5));
  }

  /** Cada pena cai no fim do aviso do próprio círculo. */
  desenharPenas() {
    let i = 0;
    for (const p of this.cena.perigos.lista) {
      if (!p.pena || p.dono !== this || i >= PENAS_NO_AR) continue;
      const falta = (p.aviso - p.t) / CAINDO;
      if (falta > 1 || p.disparou) continue;
      this.penasNoAr[i++].setFrame(`fenix_pena_${floor(this.relogio * 12 + p.x) & 3}`).setPosition(round(p.x + falta * 26), round(p.y - max(0, falta) * DO_ALTO)).setVisible(true);
    }
    for (; i < PENAS_NO_AR; i++) this.penasNoAr[i].setVisible(false);
  }

  desenharFogos() {
    const { relogio, fogos, cena: { rastros } } = this;
    for (const f of fogos) {
      const s = f.sprite;
      if (f.ate + SOME < relogio) { if (s.visible) s.setVisible(false); continue; }
      if (f.ate > relogio && !rastros?.em(f.x, f.y, 0, true)) f.ate = relogio; // a lava o engoliu
      const idade = relogio - f.nasceu;
      const fim = relogio - f.ate;
      const passo = floor(relogio * 9 + f.x * 0.3);
      s.setFrame(f.pena ? `fenix_fincada_${passo & 1}` : fim > 0 ? `fenix_fogo_some_${fim > SOME / 2 ? 1 : 0}` : idade < 0.4 ? `fenix_fogo_nasce_${idade > 0.2 ? 1 : 0}` : `fenix_fogo_${passo & 3}`)
        .setPosition(round(f.x), round(f.y - 10)).setAlpha(f.pena && fim > 0 ? 0.5 : 1).setVisible(true);
    }
  }

  /** Quatro cabos chegam de fora da tela até ele. São de Rai: a força que choca o ovo corre por eles. */
  esticarFios({ x, y }) {
    this.fios = Array.from({ length: FIO.quantos }, (_, i) => {
      const a = -PI / 2 + (i - (FIO.quantos - 1) / 2) * 0.85 + (random() - 0.5) * 0.2;
      return { x: x + cos(a) * 420, y: y + sin(a) * 300, barriga: 14 + random() * 34, fase: random(), solto: false };
    });
  }

  desenharFios(tempo) {
    const { chao: g, e, fios } = this;
    if (this.forma === 'cai' && !this.queda?.pousou) return;
    const { x: x0, y: y0 } = e;
    const total = this.dados.ovo.tempo;
    const pressa = 0.5 + 1.1 * (this.t / total);
    for (const fio of fios) {
      if (fio.solto) continue;
      for (let k = 0; k <= FIO.passos; k++) {
        const f = k / FIO.passos;
        const px = round(x0 + (fio.x - x0) * f);
        const py = round(y0 + 4 + (fio.y - y0) * f + fio.barriga * sin(f * PI));
        const nx = round(x0 + (fio.x - x0) * (f + 1 / FIO.passos));
        const ny = round(y0 + 4 + (fio.y - y0) * (f + 1 / FIO.passos) + fio.barriga * sin((f + 1 / FIO.passos) * PI));
        if (k < FIO.passos) { g.lineStyle(7, FIO.cor, 1).lineBetween(px, py, nx, ny); g.lineStyle(4, FIO.meio, 1).lineBetween(px, py, nx, ny); g.lineStyle(1, FIO.brilho, 1).lineBetween(px, py - 1, nx, ny - 1); }
      }
      for (let k = 0; k < 2; k++) {
        const f = 1 - ((tempo * pressa + fio.fase + k * 0.5) % 1); // correm para dentro
        const px = round(x0 + (fio.x - x0) * f);
        const py = round(y0 + 4 + (fio.y - y0) * f + fio.barriga * sin(f * PI));
        g.fillStyle(FIO.faisca, 0.35).fillRect(px - 7, py - 7, 14, 14).fillStyle(FIO.faisca, 1).fillRect(px - 4, py - 4, 8, 8).fillStyle(0xffffff, 1).fillRect(px - 2, py - 2, 4, 4);
      }
    }
  }

  /** A roda que se gasta em volta dele e o número por cima: lê-se do outro lado da tela. */
  desenharContagem(tempo) {
    const { chao: g, e, conta, dados: { ovo: n } } = this;
    const mostra = this.forma === 'ovo' && e.vivo;
    conta.setVisible(mostra);
    if (!mostra) return;
    const fim = this.resta <= n.ultimos;
    const cor = fim ? COR.perigo : COR.ouro;
    const r = 40 + (fim ? 2 * sin(tempo * 18) : 0);
    g.lineStyle(7, 0x12142a, 0.75).strokeCircle(e.x, e.y + 4, r);
    g.lineStyle(4, cor, 1).beginPath().arc(e.x, e.y + 4, r, -PI / 2, -PI / 2 + TAU * max(0.01, this.resta / n.tempo)).strokePath();
    const texto = String(ceil(this.resta));
    if (conta.text !== texto) conta.setText(texto);
    const salto = max(0, (this.resta % 1) - 0.8) / 0.2; // o número pula a cada segundo
    conta.setTint(fim ? COR.perigo : COR.ouro).setScale(fim ? 4 : 3).setPosition(round(e.x), round(e.y - 72 - salto * 6));
  }

  /** O tempo do ovo, por baixo da barra de vida: um tijolo por segundo. A Interface chama. */
  desenharMarca(g, direita, y, esquerda = direita - 100) {
    if (this.forma !== 'ovo' && this.forma !== 'cai') return;
    const { tempo, ultimos } = this.dados.ovo;
    const resta = this.forma === 'cai' ? tempo : this.resta;
    const l = (direita - esquerda) / tempo;
    for (let i = 0; i < tempo; i++) {
      const x = round(esquerda + i * l);
      const largo = round(esquerda + (i + 1) * l) - x - 2;
      const cheio = max(0, min(1, resta - i));
      g.fillStyle(0x12142a, 1).fillRect(x, y, largo + 2, 8);
      if (cheio > 0) g.fillStyle(resta <= ultimos ? COR.perigo : COR.ouro, 1).fillRect(x + 1, y + 1, max(1, round(largo * cheio)), 6);
    }
  }

  // --- A queda

  cair() {
    const { cena, e } = this;
    const doOvo = this.forma === 'ovo';
    this.pararTudo();
    this.largarIsca();
    if (this.forma !== 'ave') cena.mare?.forcar('desce');
    e.altura = 0;
    e.sprite.setScale(1);
    this.quebrado = doOvo;
    super.cair();
    if (doOvo) for (const f of this.fios) cena.efeitos.raio(e.x, e.y - 14, f.x, f.y, FIO.faisca, 0.4, 2);
    this.fios.length = 0;
    this.sombra?.destroy();
    this.chao?.destroy();
    this.conta?.destroy();
    for (const s of this.penasNoAr ?? []) s.destroy();
    for (const f of this.fogos ?? []) f.sprite.destroy();
    this.sombra = this.chao = this.conta = null;
    if (e.vivo) return; // tiraram-na da sala de testes
    // Com a lava descendo de vez, as pedras não precisam ficar.
    const { mare } = cena;
    for (const l of mare?.lajes ?? []) l.ate = min(l.ate, mare.relogio + ACABA);
    cena.desacelerar?.(1, 0.35);
  }

  /** Do ovo sai luz, e não ela. */
  desabar() {
    super.desabar();
    const { cena: { efeitos }, e: { x, y } } = this;
    efeitos.fagulhas('fogo', 50, x, y - 14, 260);
    if (this.quebrado) efeitos.anim('anel_luz', 6, x, y - 10, { escala: 5, duracao: 0.8, camada: 21 });
  }
}
