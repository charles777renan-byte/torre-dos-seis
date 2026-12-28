import { EFEITOS, RARIDADES, LENDARIO } from '../dados/equipamentos.js';
import { tocar } from '../sistemas/som.js';
import { PecasDeAsahi } from './PecasDeAsahi.js';
import { PecasDeNagi } from './PecasDeNagi.js';
import { PecasDeSetsu } from './PecasDeSetsu.js';
import { PecasDeRai } from './PecasDeRai.js';
import { PecasDaForja } from './PecasDaForja.js';
import { CajadoEstelar, LuvasDaSorte, MantoDesmedido, MantoDoProdigio } from './PecasMiticas.js';
import { CajadoDaGoela, LuvasDoOutroLado, MantoDoNinho } from './PecasUnicas.js';
import { CajadoDeMilNomes, MantoDaHoraParada } from './PecasSecretas.js';

/** Quem cuida das peças que são só de um herói. */
const DO_HEROI = { asahi: PecasDeAsahi, nagi: PecasDeNagi, setsu: PecasDeSetsu, rai: PecasDeRai };

/** Peças de efeito grande: cada uma tem a sua classe, criada só para quem a veste. */
const RARAS = { estelar: CajadoEstelar, desmedido: MantoDesmedido, dado: LuvasDaSorte, prodigio: MantoDoProdigio, ninho: MantoDoNinho, outroLado: LuvasDoOutroLado, goela: CajadoDaGoela, milNomes: CajadoDeMilNomes, horaParada: MantoDaHoraParada };

const VERDE = 0xb6e87a;
const FIO = 0xe8fffc;
const TRAMA = 0x3fe8d8;
const LINHA = 0xc8fffa;
const AGUA = 0x1c8ab0;
const ACO = 0xffffff;
const CONTORNO = 0x12142a;
/** Lugares prontos para guardar inimigos, para não criar nada no meio da luta. */
const vagas = (n) => Array.from({ length: n }, () => ({ e: null, serie: 0, longe: 0 }));

/**
 * Efeitos próprios das peças equipadas, do Épico em diante. "efeitos" vem de bonusDe(): modelo → { forca, segunda }.
 * Os golpes entram numa fila e saem no quadro seguinte, porque uma busca na horda não pode acontecer dentro de outra.
 */
export class Dons {
  constructor(cena) {
    this.cena = cena;
    this.fila = [];
    this.abates = 0;
    this.pesado = false; // a Martelada está pronta
    this.descansos = new WeakMap(); // inimigo → { serie, ate } das Garras e da Avalanche
    this.empurrados = [];
    this.aliados = new Map(); // aliado → onde estava no último quadro
    this.correndo = 0;
    this.embalo = 0; // segundos que o bônus ainda dura
    this.jura = 0; // segundos que a Palavra Dada ainda dura
    this.casca = { parada: 0, espera: 0, escudo: false };
    this.ligados = [];
    this.cobranca = 0;
    this.renasceu = false;
    const { quantos, espera } = EFEITOS.anzol;
    // dx, dy: para onde a linha foi lançada. "presos" vêm para a frente de quem joga; "marcados" são grandes demais e só levam mais dano.
    this.fisgada = { espera: espera / 2, falta: 0, dx: 1, dy: 0, presos: vagas(quantos), n: 0, marcados: vagas(quantos), m: 0, marca: 0 };
    this.escolherPreso = (e) => this.guardarPreso(e);
    this.escolherGrande = (e) => this.guardarGrande(e);
    const Classe = DO_HEROI[cena.estado.heroi];
    this.doHeroi = Classe ? new Classe(cena, this) : null;
    this.daForja = new PecasDaForja(cena, this); // Cajado de Pavio e Manto de Fuligem
    this.raras = {};
    for (const { modelo } of cena.pecas) if (RARAS[modelo] && this.efeitos[modelo]) this.raras[modelo] = new RARAS[modelo](cena, this);
    this.listaDeRaras = Object.values(this.raras);
    this.quieto = 0; // segundos sem se mover, para quem conta isso
    this.bolha = cena.add.image(0, 0, 'arte', 'bolha').setDepth(20.4).setAlpha(0.8).setTint(VERDE).setVisible(false);
    this.linhas = cena.add.graphics().setDepth(12.1);
    // Quem veste Lendário ou melhor solta centelhas da cor da peça.
    const melhor = cena.pecas.reduce((m, q) => Math.max(m, q.raridade), 0);
    this.corDasCentelhas = melhor >= LENDARIO ? RARIDADES[melhor].cor : null;
    this.centelhas = this.corDasCentelhas === null ? [] : Array.from({ length: 5 }, (_, i) => ({ t: i * 0.35, dx: 0, sprite: cena.add.image(0, 0, 'arte', 'estrela').setDepth(20.6).setScale(0.6).setTint(this.corDasCentelhas).setVisible(false) }));
  }

  get efeitos() { return this.cena.estado.equipamento.efeitos; }

  /** Quantas vezes o seu tamanho normal: o Manto Desmedido muda isto. */
  get tamanho() { return this.raras.desmedido?.escala ?? 1; }
  /** A magia que o Cajado de Mil Nomes emprestou: { id, nivel }, ou null. */
  get emprestada() { return this.raras.milNomes?.emprestada ?? null; }
  /** Quanto o tempo da torre anda neste quadro. Chame uma vez por quadro, com o tempo de verdade. */
  ritmoDoTempo(dt) { return this.raras.horaParada?.ritmo(dt) ?? 1; }
  /** Quanto as magias aceleram para não sentir a Hora Parada. */
  get pressa() { return this.raras.horaParada?.pressa ?? 1; }
  aoSubirDeNivel() { for (const r of this.listaDeRaras) r.aoSubirDeNivel(); }
  /** Um comum encostou em você. Devolve true se isso não fere. */
  atropela(e) { return this.raras.desmedido?.atropela(e) ?? false; }

  /** Dano de um efeito: cresce com o nível de Asahi e com a força da peça. */
  dano(id) {
    const d = EFEITOS[id];
    return (d.dano + d.danoPorNivel * (this.cena.estado.nivel - 1)) * this.cena.atuais.dano * this.efeitos[id].forca;
  }

  /** Marca um intervalo por inimigo. Devolve false se ele ainda está no intervalo. */
  pode(e, tempo) {
    const agora = this.cena.estado.tempo;
    const m = this.descansos.get(e);
    if (m && m.serie === e.serie && m.ate > agora) return false;
    this.descansos.set(e, { serie: e.serie, ate: agora + tempo });
    return true;
  }

  // ---------- Avisos do jogo ----------

  /** Atributos que mudam a cada instante. */
  noInstante(atuais) {
    this.doHeroi?.noInstante(atuais);
    for (const r of this.listaDeRaras) r.noInstante(atuais);
    if (this.jura > 0 && this.efeitos.juramento) atuais.dano *= 1 + EFEITOS.juramento.dano * this.efeitos.juramento.forca;
    if (this.embalo > 0 && this.efeitos.viagem) atuais.dano *= 1 + EFEITOS.viagem.dano * this.efeitos.viagem.forca;
  }

  /** Quanto o efeito das peças muda o dano neste alvo. */
  forcaNoAlvo(e) {
    const { raiz } = this.efeitos;
    return raiz?.segunda && (e.preso > 0 || e.lento > 0) ? 1 + EFEITOS.raiz.dano * raiz.forca : 1;
  }

  aoFerir(e, valor, fonte, empurrao) {
    const { forja, raiz, inverno, tear } = this.efeitos;
    // Só o empurrão passa de uma peça para outra: a Lufada do manto pode começar uma Avalanche.
    if (inverno && empurrao > 0 && !e.tipo.chefe && this.empurrados.length < 40) this.empurrados.push({ e, serie: e.serie, t: 0.25 });
    if (typeof fonte === 'string' && fonte.startsWith('peca_')) return;
    this.doHeroi?.aoFerir(fonte, empurrao);
    if (forja && this.pesado) {
      this.pesado = false;
      this.fila.push({ id: 'forja', x: e.x, y: e.y });
    }
    if (raiz && e.preso <= 0 && Math.random() < EFEITOS.raiz.chance * raiz.forca && this.pode(e, EFEITOS.raiz.descanso)) this.cena.horda.prender(e, EFEITOS.raiz.prende);
    if (tear) this.ligar(e, valor);
  }

  aoAbater(e) {
    this.doHeroi?.aoAbater(e);
    this.daForja.aoAbater(e);
    for (const r of this.listaDeRaras) r.aoAbater(e);
    if (!this.efeitos.forja || this.pesado || ++this.abates < EFEITOS.forja.abates) return;
    this.abates = 0;
    this.pesado = true;
  }

  aoEsquivar(x, y) {
    this.cena.estado.feitos.esquivas++;
    if (this.efeitos.penas) this.fila.push({ id: 'penas', x, y });
    const { nevisco } = this.efeitos;
    if (nevisco) {
      const d = EFEITOS.nevisco;
      const { rumo } = this.cena.jogador;
      const tamanho = Math.hypot(rumo.x, rumo.y) || 1;
      this.cena.chao?.porPista(x, y, x + (rumo.x / tamanho) * d.comprimento, y + (rumo.y / tamanho) * d.comprimento, d.largura, d.dura * nevisco.forca);
      tocar('pista');
    }
    this.doHeroi?.aoEsquivar(x, y);
  }

  /** A Disparada derrubou alguém: no Lendário, a Pista adianta a esquiva. Quem devolve a esquiva é o próprio relógio dela. */
  aoAtropelar() {
    const { jogador } = this.cena;
    if (this.efeitos.nevisco?.segunda && jogador.esperaEsquiva > 0) jogador.esperaEsquiva = Math.max(0.01, jogador.esperaEsquiva - EFEITOS.nevisco.adianta);
  }

  /** Parte do golpe que passa. */
  amparo() { return this.efeitos.coracao && this.cena.jogador.parada ? 1 - EFEITOS.coracao.protege : 1; }

  /** A vida caiu, por golpe ou por magia que cobra sangue. */
  aoPerderVida() { if (this.efeitos.juramento) this.jura = EFEITOS.juramento.dura; }

  /** Um golpe entrou. */
  aoSofrer(causa) {
    const { jogador, estado } = this.cena;
    if (causa?.chefe) estado.feitos.golpesDoChefe++;
    this.daForja.aoSofrer(jogador.x, jogador.y);
    for (const r of this.listaDeRaras) r.aoSofrer(causa);
    if (this.efeitos.brasas) {
      this.fila.push({ id: 'brasas', x: jogador.x, y: jogador.y });
      if (this.efeitos.brasas.segunda) jogador.devolverEsquiva();
    }
    if (this.efeitos.coracao && jogador.parada) this.fila.push({ id: 'coracao', x: jogador.x, y: jogador.y });
  }

  /** Gasta o escudo da Casca Viva, se houver. */
  gastarCasca() {
    const { casca, cena: { jogador } } = this;
    if (!casca.escudo) return false;
    Object.assign(casca, { escudo: false, espera: EFEITOS.musgo.descanso / (this.efeitos.musgo?.forca ?? 1), parada: 0 });
    if (this.efeitos.musgo?.segunda) this.fila.push({ id: 'musgo', x: jogador.x, y: jogador.y });
    return true;
  }

  /** Véu da Última Hora: a primeira morte da partida não vale. */
  voltarDaMorte() {
    const { estado, jogador, atributos, efeitos } = this.cena;
    if (!this.efeitos.veu || this.renasceu) return false;
    this.renasceu = true;
    estado.vida = Math.ceil(atributos.vidaMax * EFEITOS.veu.vida);
    jogador.invulneravel = EFEITOS.veu.invulneravel;
    this.fila.push({ id: 'veu', x: jogador.x, y: jogador.y });
    efeitos.congelar(120);
    this.cena.desacelerar(1, 0.35);
    this.cena.mundo.avisar('A ÚLTIMA HORA PASSOU', 'O véu se desfez. Não há outra chance', 0xf0e4ff, 3);
    tocar('renascer');
    return true;
  }

  // ---------- A cada quadro ----------

  avancar(dt) {
    this.contarQuieto(dt);
    this.verAliados();
    this.correr(dt);
    if (this.jura > 0) {
      this.jura -= dt;
      if (this.efeitos.juramento?.segunda) this.cena.curarPontos(EFEITOS.juramento.cura * dt);
    }
    this.descansar(dt);
    this.colidir(dt);
    this.cobrar(dt);
    this.fisgar(dt);
    this.doHeroi?.avancar(dt);
    this.daForja.avancar(dt);
    for (const r of this.listaDeRaras) r.avancar(dt);
    for (const g of this.fila.splice(0, 12)) this.golpear(g);
  }

  /** O maior tempo sem se mover neste andar, depois do primeiro passo. */
  contarQuieto(dt) {
    const { cena: { jogador, estado: { feitos, conta } } } = this;
    if (!jogador.parada) { this.quieto = 0; feitos.andou = true; } else if (feitos.andou) { feitos.imovel = Math.max(feitos.imovel ?? 0, this.quieto += dt); if (conta) conta.parado += dt; }
  }

  /** O que ficou no chão é do andar que passou. */
  aoTrocarDeAndar() {
    this.quieto = 0;
    this.daForja.limpar();
    for (const r of this.listaDeRaras) r.limpar();
  }

  /** Solta um golpe da fila: círculo de dano com o efeito de cada peça. */
  golpear({ id, x, y }) {
    const d = EFEITOS[id];
    const dom = this.efeitos[id];
    if (!dom) return;
    const { cena } = this;
    const { horda, efeitos } = cena;
    const raio = d.raio * cena.atuais.area;
    const fonte = `peca_${id}`;
    if (id === 'musgo') {
      efeitos.anim('espinhos', 6, x, y, { escala: raio / 54, duracao: 0.4, camada: 12.4 });
      horda.noCirculo(x, y, raio, (e) => horda.prender(e, d.prende * dom.forca));
      tocar('espinhos', { x, y });
      return;
    }
    const dano = this.dano(id);
    if (id === 'forja') { efeitos.explosao(x, y, raio); tocar('martelada', { x, y }); }
    if (id === 'crepusculo') { efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.3, camada: 13 }); tocar('clarao', { x, y }); if (dom.segunda) cena.curarPontos(d.cura); }
    if (id === 'penas') { efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.26, camada: 9, alfa: 0.7 }); tocar('pena'); }
    if (id === 'brasas') { for (let i = 0; i < 3; i++) efeitos.anim('giro_fogo', 6, x, y, { escala: raio / 60, angulo: i * 2.1, duracao: 0.26 + i * 0.08, camada: 12, alfa: 0.85 }); tocar('revide'); }
    if (id === 'coracao') { efeitos.anim('batida', 5, x, y + 6, { escala: raio / 30, duracao: 0.3, camada: 9 }); efeitos.tremer(3, 160); tocar('tumular', { x, y }); }
    if (id === 'veu') efeitos.ondaDeMagia(x, y, 0.5);
    horda.noCirculo(x, y, raio, (e) => {
      cena.danificar(e, dano, fonte, x, y, d.empurrao);
      if (id === 'forja' && dom.segunda && e.vivo) horda.queimar(e, d.queima, dano * d.parteDaQueima, fonte);
    });
  }

  /** Crepúsculo: quem estava aqui no quadro anterior e não está mais solta um clarão. */
  verAliados() {
    if (!this.efeitos.crepusculo) return;
    const { aliados } = this.cena;
    for (const [a, p] of this.aliados) {
      if (aliados.includes(a)) continue;
      if (this.fila.length < 12) this.fila.push({ id: 'crepusculo', x: p.x, y: p.y });
      this.aliados.delete(a);
    }
    for (const a of aliados) {
      const p = this.aliados.get(a);
      if (p) { p.x = a.x; p.y = a.y; } else this.aliados.set(a, { x: a.x, y: a.y });
    }
  }

  /** Embalo: enche correndo e, no Lendário, demora a acabar. */
  correr(dt) {
    const { viagem } = this.efeitos;
    if (!viagem) return;
    this.embalo = Math.max(0, this.embalo - dt);
    if (this.cena.jogador.parada) { this.correndo = 0; return; }
    const antes = this.correndo;
    this.correndo += dt;
    if (this.correndo < EFEITOS.viagem.corrida) return;
    if (antes < EFEITOS.viagem.corrida) this.cena.efeitos.anim('anel_luz', 6, this.cena.jogador.x, this.cena.jogador.y, { duracao: 0.3, camada: 9 });
    this.embalo = viagem.segunda ? EFEITOS.viagem.resto : dt * 1.5;
  }

  /** Casca Viva: o escudo se forma enquanto Asahi fica parada. */
  descansar(dt) {
    const { casca } = this;
    if (!this.efeitos.musgo || casca.escudo) return;
    const d = EFEITOS.musgo;
    casca.espera = Math.max(0, casca.espera - dt);
    casca.parada = this.cena.jogador.parada ? casca.parada + dt : 0;
    if (casca.espera > 0 || casca.parada < d.parada) return;
    casca.escudo = true;
    this.cena.efeitos.luz.explode(8, this.cena.jogador.x, this.cena.jogador.y);
    tocar('escudo');
  }

  /** Avalanche: um empurrado que ainda corre bate no vizinho mais perto. */
  colidir(dt) {
    const { empurrados, cena } = this;
    if (!empurrados.length) return;
    const d = EFEITOS.inverno;
    const dom = this.efeitos.inverno;
    let batidas = 0;
    for (let i = empurrados.length - 1; i >= 0; i--) {
      const p = empurrados[i];
      const { e } = p;
      p.t -= dt;
      if (!dom || p.t <= 0 || !e.vivo || e.serie !== p.serie) { empurrados.splice(i, 1); continue; }
      if (batidas >= d.porQuadro || Math.hypot(e.kx, e.ky) < d.impulso) continue;
      let outro = null;
      cena.horda.noCirculo(e.x, e.y, e.raio + 2, (o) => { if (o !== e) outro ??= o; });
      if (!outro || !this.pode(e, d.descanso)) continue;
      batidas++;
      empurrados.splice(i, 1);
      const dano = this.dano('inverno');
      cena.efeitos.anim('nova_gelo', 7, (e.x + outro.x) / 2, (e.y + outro.y) / 2, { escala: 0.22, duracao: 0.2, marca: false });
      for (const o of [e, outro]) {
        cena.danificar(o, dano, 'peca_inverno', e.x, e.y, 0);
        if (dom.segunda && o.vivo) cena.horda.tontear(o, d.lento);
      }
    }
  }

  /** Tear: entra na trama, e parte deste golpe vai para os outros ligados. */
  ligar(e, valor) {
    const d = EFEITOS.tear;
    const parte = Math.min(valor, e.vidaMax) * d.passa * this.efeitos.tear.forca;
    this.ligados = this.ligados.filter((l) => l.e.vivo && l.e.serie === l.serie);
    if (!this.ligados.some((l) => l.e === e) && this.ligados.length < d.ligados && e.vivo) this.ligados.push({ e, serie: e.serie, divida: 0 });
    if (!this.ligados.some((l) => l.e === e)) return;
    for (const l of this.ligados) if (l.e !== e) l.divida += parte;
  }

  cobrar(dt) {
    if (!this.efeitos.tear || (this.cobranca -= dt) > 0) return;
    const d = EFEITOS.tear;
    this.cobranca = d.ritmo;
    const { jogador } = this.cena;
    this.ligados = this.ligados.filter((l) => l.e.vivo && l.e.serie === l.serie && Math.hypot(l.e.x - jogador.x, l.e.y - jogador.y) < d.alcance);
    for (const l of this.ligados) {
      if (l.divida <= 0) continue;
      const { divida } = l;
      l.divida = 0;
      this.cena.danificar(l.e, divida, 'peca_tear', l.e.x, l.e.y, 0);
    }
  }

  // ---------- Luvas de Anzol ----------

  fisgar(dt) {
    const dom = this.efeitos.anzol;
    if (!dom) return;
    const f = this.fisgada;
    if (f.marca > 0) f.marca -= dt;
    if (f.falta > 0) this.recolher(dt);
    if ((f.espera -= dt) > 0) return;
    // Sem alvo, tenta de novo logo depois, sem gastar a espera.
    f.espera = this.lancarAnzol(dom) ? EFEITOS.anzol.espera : 0.2;
  }

  /** Escolhe quem vem e lança as linhas. Devolve false se não vale a pena agora. */
  lancarAnzol(dom) {
    const d = EFEITOS.anzol;
    const f = this.fisgada;
    const { jogador, horda } = this.cena;
    f.n = 0;
    f.m = 0;
    horda.noCirculo(jogador.x, jogador.y, d.alcance, this.escolherPreso);
    // Só no Lendário os grandes contam: antes disso a linha não faria nada neles.
    if (dom.segunda) horda.noCirculo(jogador.x, jogador.y, d.chefe, this.escolherGrande);
    let temChefe = false;
    for (let i = 0; i < f.m; i++) temChefe ||= Boolean(f.marcados[i].e.tipo.chefe);
    if (f.n < d.minimo && !temChefe) { f.n = 0; f.m = 0; return false; }
    const tamanho = Math.hypot(jogador.dir.x, jogador.dir.y);
    f.dx = tamanho ? jogador.dir.x / tamanho : jogador.olhar;
    f.dy = tamanho ? jogador.dir.y / tamanho : 0;
    f.falta = d.dura;
    // Quem vem na linha não fere: puxar o perigo por cima de quem lançou seria castigo, não prêmio.
    for (let i = 0; i < f.n; i++) f.presos[i].e.manso = Math.max(f.presos[i].e.manso ?? 0, d.dura + 0.15);
    if (dom.segunda) {
      f.marca = d.tempo;
      for (let i = 0; i < f.n; i++) horda.fragilizar?.(f.presos[i].e, d.tempo, d.fragil * dom.forca);
      for (let i = 0; i < f.m; i++) horda.fragilizar?.(f.marcados[i].e, d.tempo, d.noChefe * dom.forca);
    }
    this.cena.efeitos.anim('anel_luz', 6, jogador.x + f.dx * d.frente, jogador.y + f.dy * d.frente, { escala: 0.7, duracao: 0.3, camada: 9 });
    tocar('fisgada');
    return true;
  }

  /** Guarda os comuns mais perto; com a lista cheia, o mais longe dá o lugar. */
  guardarPreso(e) {
    if (e.elite || e.tipo.chefe || e.suspenso || e.intocavel || e.firmeza >= 1) return;
    const { jogador } = this.cena;
    const f = this.fisgada;
    const longe = Math.hypot(e.x - jogador.x, e.y - jogador.y);
    let vaga = f.presos[f.n];
    if (vaga) f.n++;
    else {
      vaga = f.presos[0];
      for (const p of f.presos) if (p.longe > vaga.longe) vaga = p;
      if (vaga.longe <= longe) return;
    }
    vaga.e = e;
    vaga.serie = e.serie;
    vaga.longe = longe;
  }

  guardarGrande(e) {
    const f = this.fisgada;
    const { jogador } = this.cena;
    const { chefe } = e.tipo;
    if (e.intocavel || !chefe && !(e.elite && Math.hypot(e.x - jogador.x, e.y - jogador.y) <= EFEITOS.anzol.alcance)) return;
    const cheio = f.m >= f.marcados.length;
    if (cheio && !chefe) return;
    const vaga = f.marcados[cheio ? 0 : f.m++]; // um chefe sempre tem lugar
    vaga.e = e;
    vaga.serie = e.serie;
  }

  /** O ponto acompanha quem joga, sempre do lado para onde a linha foi: os fisgados nunca acabam em cima de você. */
  recolher(dt) {
    const d = EFEITOS.anzol;
    const f = this.fisgada;
    const { jogador, horda } = this.cena;
    f.falta -= dt;
    const x = jogador.x + f.dx * d.frente;
    const y = jogador.y + f.dy * d.frente;
    for (let i = 0; i < f.n; i++) {
      const { e, serie } = f.presos[i];
      if (e.vivo && e.serie === serie && !e.suspenso) horda.puxar(e, x, y, d.puxa, dt);
    }
  }

  /** Linhas esticadas enquanto puxa e, no Lendário, um anzol sobre quem leva mais dano. */
  desenharFisgada(g, tempo) {
    const f = this.fisgada;
    if (f.falta > 0) {
      const estica = Math.min(1, (EFEITOS.anzol.dura - f.falta) / 0.08);
      for (let i = 0; i < f.n; i++) this.linhaDePesca(g, f.presos[i], estica, tempo);
      for (let i = 0; i < f.m; i++) this.linhaDePesca(g, f.marcados[i], estica, tempo);
    }
    if (f.falta <= 0 && f.marca <= 0) return;
    for (let i = 0; i < f.n; i++) this.anzolEm(g, f.presos[i], tempo);
    for (let i = 0; i < f.m; i++) this.anzolEm(g, f.marcados[i], tempo);
  }

  linhaDePesca(g, { e, serie }, estica, tempo) {
    if (!e?.vivo || e.serie !== serie) return;
    const { jogador } = this.cena;
    const x = jogador.x + jogador.olhar * 6;
    const y = jogador.y - 4;
    const ex = x + (e.x - x) * estica;
    const ey = y + (e.y - y) * estica;
    // Uma dobra no meio, que vibra: linha esticada, não raio.
    const mx = Math.round((x + ex) / 2);
    const my = Math.round((y + ey) / 2 + Math.sin(tempo * 60 + e.x) * 1.5);
    for (let volta = 0; volta < 2; volta++) {
      g.lineStyle(volta ? 1 : 3, volta ? LINHA : AGUA, volta ? 1 : 0.45);
      g.lineBetween(Math.round(x), Math.round(y), mx, my);
      g.lineBetween(mx, my, Math.round(ex), Math.round(ey));
    }
  }

  anzolEm(g, { e, serie }, tempo) {
    if (!e?.vivo || e.serie !== serie) return;
    const x = Math.round(e.x) - 2;
    const alto = (e.sobe ?? 0) + (e.sprite?.displayHeight ?? 40) * 0.46; // logo acima da cabeça, em qualquer tamanho
    const y = Math.round(e.y - alto - 8 + Math.sin(tempo * 6 + e.x) * 1.5);
    g.fillStyle(CONTORNO, 0.85).fillRect(x + 2, y - 1, 3, 7).fillRect(x - 1, y + 2, 6, 5);
    g.fillStyle(ACO, 1).fillRect(x + 3, y, 1, 5).fillRect(x + 1, y + 5, 2, 1).fillRect(x, y + 3, 1, 2);
  }

  desenhar(tempo) {
    this.doHeroi?.desenhar(tempo);
    this.daForja.desenhar(tempo);
    for (const r of this.listaDeRaras) r.desenhar(tempo);
    const { jogador } = this.cena;
    this.bolha.setVisible(this.casca.escudo).setPosition(Math.round(jogador.x), Math.round(jogador.y) - 5 + Math.round(Math.cos(tempo * 4)));
    const g = this.linhas.clear();
    if (this.efeitos.anzol) this.desenharFisgada(g, tempo);
    const vivos = this.ligados.filter((l) => l.e.vivo && l.e.serie === l.serie);
    if (vivos.length > 1) {
      for (const [largura, cor, alfa] of [[3, TRAMA, 0.55], [1, FIO, 1]]) {
        g.lineStyle(largura, cor, alfa);
        for (let i = 1; i < vivos.length; i++) g.lineBetween(Math.round(vivos[i - 1].e.x), Math.round(vivos[i - 1].e.y), Math.round(vivos[i].e.x), Math.round(vivos[i].e.y));
      }
    }
    for (const c of this.centelhas) {
      const t = (tempo + c.t) % 1.75;
      if (t < 0.05) c.dx = Math.round((Math.random() - 0.5) * 22);
      c.sprite.setVisible(t < 1.1).setPosition(Math.round(jogador.x) + c.dx, Math.round(jogador.y + 6 - t * 26)).setAlpha(0.9 - t * 0.75);
    }
  }
}

