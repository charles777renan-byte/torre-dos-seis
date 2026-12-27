import { EFEITOS } from '../dados/equipamentos.js';
import { laco } from '../sistemas/geometria.js';
import { conjuntoDeTres } from '../sistemas/equipamentos.js';
import { tocar } from '../sistemas/som.js';
import { PecasDoHeroi } from './PecasDoHeroi.js';

const GOLPE = 'golpe_nagi';
const PASSO = 4; // de quantos em quantos pixels o caminho é anotado
const ATRAS = 8; // a cabeça do dragão vem estes pontos atrás de Nagi
const SALTO = 120; // mais que isso em um quadro não é caminho
const VERDE = 0x6ff0c0;

/**
 * As três peças de Nagi. Desde o Comum elas mudam o visual; do Épico em diante, a luta:
 * a vela que enche na corrida e vira prancha, o dragão que nasce do caminho e os selos de quem foi atravessado.
 */
export class PecasDeNagi extends PecasDoHeroi {
  constructor(cena, dons) {
    super(cena, dons, 'vendaval');
    this.relogio = 0;
    this.vela = 0; // pixels corridos perto de alguém
    this.surfe = 0; // segundos que ainda faltam surfando
    this.proximoChute = 0;
    this.chutes = 0;
    this.solto = null; // o cajado que segue sozinho: { x, y, dx, dy, andou, vistos }
    this.trilha = []; // por onde Nagi passou, do ponto mais novo ao mais velho
    this.tamanho = 0; // partes do dragão que já apareceram
    this.toque = 0;
    this.tocados = new Map(); // série do inimigo → quando pode ser tocado de novo
    this.volta = { espera: 0, andou: 0, quase: -1 };
    this.travessia = null; // a esquiva em curso: { x, y, vistos }
    this.selos = new Map(); // série → { e, dobro }
    this.pavio = 0; // tempo até todos os selos estourarem juntos
    this.esperaSelos = 0;
    this.rota = []; // quem a esquiva cruzou, para Oito Ventos: { e, serie, t }, do mais antigo ao mais novo
    this.riscos = []; // { x1, y1, x2, y2, t }

    this.velinha = this.imagem('velinha', 19.6);
    this.prancha = this.imagem('prancha', 17.3);
    this.cajado = this.imagem('cajado_solto', 17.1);
    this.olho = this.imagem('olho_dragao', 20.2);
    const { partes } = EFEITOS.vendaval;
    this.corpo = this.veste.vendaval ? Array.from({ length: partes * 2 }, (_, i) => this.imagem('dragao_corpo', 12.9 - i * 0.002)) : [];
    this.cabeca = this.imagem('dragao_cabeca', 13);
    this.marcas = this.veste.mensageiro ? Array.from({ length: EFEITOS.mensageiro.selados }, () => this.imagem('selo', 17)) : [];
    const tres = conjuntoDeTres(cena.estado);
    this.pegadas = tres ? Array.from({ length: tres.marcados }, () => this.imagem('marca_rota', 9.7)) : [];
    this.linhas = cena.add.graphics().setDepth(9.5);
  }

  // ---------- Cajado: a vela ----------

  get arco() { return this.veste.veleiro ? 'giro_vela' : null; }

  get surfando() { return this.surfe > 0; }

  pecaNoGolpe(fonte) { return this.surfando && fonte === GOLPE ? 'veleiro' : null; }

  noInstante(atuais) { if (this.surfando) atuais.velocidade *= 1 + EFEITOS.veleiro.velocidade; }

  encherVela(dt) {
    if (!this.efeitos.veleiro) return;
    const { cena } = this;
    const { jogador, horda } = cena;
    const d = EFEITOS.veleiro;
    if (this.surfando) {
      if ((this.surfe -= dt) > 0) return;
      this.surfe = 0;
      this.soltarCajado();
      return;
    }
    if (!jogador.andado || !horda.maisProximos(jogador.x, jogador.y, d.perto, 1).length) return;
    this.vela += jogador.andado;
    if (this.vela < d.corrida) return;
    this.vela = 0;
    this.surfe = d.dura;
    this.proximoChute = 0;
    cena.efeitos.anim('estouro_vento', 6, jogador.x, jogador.y, { escala: 1.3, duracao: 0.34, camada: 13 });
    tocar('velaAbre');
  }

  /** No lugar da sequência de sempre, um chute atrás do outro. Quem chama é o golpe. */
  chutarSurfando(dt, golpe, atributos) {
    if ((this.proximoChute -= dt) > 0) return;
    const d = EFEITOS.veleiro;
    this.proximoChute = Math.max(0.1, d.intervalo * atributos.recarga);
    const { cena } = this;
    const { jogador, efeitos, horda } = cena;
    const { x, y } = jogador;
    const raio = golpe.n.raio * atributos.area;
    const lado = ++this.chutes % 2;
    if (!cena.especial?.correndo) jogador.posar(`desliza_${lado}`, 0.3);
    const giro = { escala: raio / 60, angulo: this.chutes * 2.1, espelhar: lado === 1 };
    efeitos.anim(this.arco, 6, x, y, { ...giro, duracao: 0.24, seguir: jogador });
    golpe.riscar('giro_vento', x, y, giro);
    const dano = golpe.forca(golpe.n.dano) * d.parte[golpe.grau - 1];
    horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, GOLPE, x, y, d.empurrao));
    tocar('chute', jogador);
  }

  soltarCajado() {
    if (!this.efeitos.veleiro?.segunda) return;
    const { jogador } = this.cena;
    const parada = jogador.parada;
    this.solto = { x: jogador.x, y: jogador.y, dx: parada ? jogador.olhar : jogador.dir.x, dy: parada ? 0 : jogador.dir.y, andou: 0, vistos: new Set() };
    tocar('cajadoSolto', jogador);
  }

  levarCajado(dt) {
    const s = this.solto;
    if (!s) return;
    const { cena } = this;
    const d = EFEITOS.veleiro;
    const passo = Math.min(d.rapidez * dt, d.comprimento - s.andou);
    const { x, y } = s;
    s.x += s.dx * passo;
    s.y += s.dy * passo;
    s.andou += passo;
    const dano = this.dons.dano('veleiro');
    cena.horda.naFaixa(x, y, s.x, s.y, d.largura * cena.atuais.area, (e) => {
      if (s.vistos.has(e.serie)) return;
      s.vistos.add(e.serie);
      cena.danificar(e, dano, 'peca_veleiro', x, y, d.empurraoSolto);
    });
    if (s.andou < d.comprimento) return;
    this.solto = null;
    cena.efeitos.anim('impacto_vento', 5, s.x, s.y, { duracao: 0.24, camada: 14 });
  }

  // ---------- Manto: o dragão ----------

  transformar() {
    const { jogador, efeitos } = this.cena;
    this.volta.andou = 0;
    efeitos.anim('estouro_vento', 6, jogador.x, jogador.y, { escala: 1.6, duracao: 0.34, camada: 13 });
    tocar('dragaoAbre');
  }

  /** Guarda o caminho em pontos de distância igual, para o corpo não esticar com a velocidade. */
  anotarCaminho() {
    const { x, y } = this.cena.jogador;
    let [p] = this.trilha;
    if (!p || Math.hypot(x - p.x, y - p.y) > SALTO) { this.trilha = [{ x, y }]; this.volta.andou = 0; return; }
    for (let d = Math.hypot(x - p.x, y - p.y); d >= PASSO; d -= PASSO) {
      p = { x: p.x + ((x - p.x) / d) * PASSO, y: p.y + ((y - p.y) / d) * PASSO };
      this.trilha.unshift(p);
      this.volta.andou += PASSO;
    }
    const { partes, espaco } = EFEITOS.vendaval;
    this.trilha.length = Math.min(this.trilha.length, ATRAS + (partes * espaco) / PASSO + 1);
  }

  /** Pontos do corpo que já apareceram, da cabeça à cauda. */
  partes() {
    const pontos = [];
    for (let i = 0; i < Math.floor(this.tamanho); i++) {
      const p = this.trilha[ATRAS + (i * EFEITOS.vendaval.espaco) / PASSO];
      if (!p) break;
      pontos.push(p);
    }
    return pontos;
  }

  voar(dt) {
    if (!this.veste.vendaval) return;
    this.anotarCaminho();
    const d = EFEITOS.vendaval;
    // Antes do Épico, o Despertar solta só uma fita curta, que não fere.
    const fita = !this.efeitos.vendaval && this.cena.estado.despertar.ativo > 0;
    const alvo = this.transformada ? d.partes : fita ? d.fita : 0;
    this.tamanho = alvo > this.tamanho ? Math.min(alvo, this.tamanho + d.cresce * dt) : Math.max(alvo, this.tamanho - d.cresce * 2 * dt);
    this.volta.quase = -1;
    this.volta.espera = Math.max(0, this.volta.espera - dt);
    if (!this.transformada) return;
    const corpo = this.partes();
    if ((this.toque -= dt) <= 0) { this.toque = d.ritmo; this.morder(corpo); }
    if (this.efeitos.vendaval.segunda) this.verVolta(corpo);
  }

  morder(corpo) {
    const { cena, relogio, tocados } = this;
    const d = EFEITOS.vendaval;
    const dano = this.dons.dano('vendaval');
    const raio = d.raio * cena.atuais.area;
    for (const [serie, ate] of tocados) if (ate <= relogio) tocados.delete(serie);
    for (const p of corpo) {
      cena.horda.noCirculo(p.x, p.y, raio, (e) => {
        if (tocados.has(e.serie)) return;
        tocados.set(e.serie, relogio + d.descanso - 0.001);
        cena.danificar(e, dano, 'peca_vendaval', p.x, p.y, d.empurrao);
      });
    }
  }

  /** A cabeça alcançou o corpo depois de uma volta de verdade: quem ficou dentro é esmagado. */
  verVolta(corpo) {
    const d = EFEITOS.vendaval;
    // Parada no mesmo lugar, a volta de antes não vale outra vez.
    if (this.volta.espera > 0 || this.volta.andou < d.minimo * d.espaco) return;
    const v = laco(corpo, { perto: d.quase, minimo: d.minimo, area: d.area });
    if (!v) return;
    if (v.distancia > d.perto) { this.volta.quase = v.parte; return; }
    Object.assign(this.volta, { espera: d.esperaDaVolta, andou: 0 });
    const { cena } = this;
    const { efeitos, horda } = cena;
    const raio = Math.min(d.raioMaximo, v.raio);
    const dano = (d.danoDaVolta + d.danoDaVoltaPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano * this.efeitos.vendaval.forca;
    efeitos.anim('laco_vento', 6, v.x, v.y, { escala: raio / 60, duracao: 0.34, camada: 13.2 });
    efeitos.anim('estouro_vento', 6, v.x, v.y, { escala: raio / 44, duracao: 0.4, camada: 13 });
    efeitos.tremer(4, 180);
    efeitos.congelar(40);
    horda.noCirculo(v.x, v.y, raio, (e) => {
      cena.danificar(e, dano, 'peca_vendaval', v.x, v.y, 0);
      if (!e.vivo || e.tipo.chefe || e.foraDoTempo || cena.especial?.mundoParado) return;
      const puxa = d.puxao * (1 - e.firmeza);
      e.kx = (v.x - e.x) * puxa;
      e.ky = (v.y - e.y) * puxa;
    });
    tocar('lacoFecha', v);
  }

  // ---------- Luvas: os selos ----------

  aoEsquivar(x, y) { if (this.veste.mensageiro) this.travessia = { x, y, de: { x, y }, vistos: new Set() }; }

  atravessar() {
    const v = this.travessia;
    if (!v) return;
    const { cena } = this;
    const { jogador } = cena;
    const d = EFEITOS.mensageiro;
    const anota = this.anotaRota && !cena.especial?.correndo; // os saltos de Oito Ventos não anotam ninguém
    if (this.efeitos.mensageiro || anota) {
      cena.horda.naFaixa(v.x, v.y, jogador.x, jogador.y, d.largura * cena.atuais.area, (e) => {
        if (v.vistos.has(e.serie) || e.intocavel) return;
        v.vistos.add(e.serie);
        if (this.efeitos.mensageiro) this.selar(e);
        if (anota) this.anotar(e);
      });
    }
    v.x = jogador.x;
    v.y = jogador.y;
    if (jogador.esquivando > 0) return;
    this.riscos.push({ x1: v.de.x, y1: v.de.y, x2: v.x, y2: v.y, t: d.risco });
    this.travessia = null;
  }

  // ---------- Conjunto: a rota ----------

  /** Só faz sentido com as três peças e Oito Ventos. */
  get anotaRota() { const tres = conjuntoDeTres(this.cena.estado); return Boolean(tres) && this.cena.idEspecial === tres.pede; }

  anotar(e) {
    const { dura, marcados } = conjuntoDeTres(this.cena.estado);
    this.rota = [...this.rota.filter((r) => r.serie !== e.serie), { e, serie: e.serie, t: dura }].slice(-marcados);
    if (this.cena.especial?.usos > 0) this.cena.dicas?.mostrar('rotaMarcada');
  }

  daRota(alcance) {
    const { x, y } = this.cena.jogador;
    let melhor = null;
    let menor = alcance;
    for (const { e, serie } of this.rota) {
      if (!e.vivo || e.serie !== serie || e.intocavel) continue;
      const d = Math.hypot(e.x - x, e.y - y);
      if (d <= menor) { menor = d; melhor = e; }
    }
    return melhor;
  }

  tirarDaRota(e) { this.rota = this.rota.filter((r) => r.e !== e); }

  selar(e) {
    const ja = this.selos.get(e.serie);
    if (!ja && this.selos.size >= EFEITOS.mensageiro.selados) return;
    if (ja) ja.dobro = true; else this.selos.set(e.serie, { e, dobro: false });
    this.pavio = EFEITOS.mensageiro.pavio; // a conta recomeça, e todos estouram juntos
    tocar('marcaDaRota', e);
  }

  queimarPavio(dt) {
    this.esperaSelos = Math.max(0, this.esperaSelos - dt);
    if (!this.selos.size) return;
    for (const [serie, { e }] of this.selos) if (!e.vivo || e.serie !== serie) this.selos.delete(serie);
    if ((this.pavio -= dt) > 0 || !this.selos.size) return;
    const { cena } = this;
    const { efeitos, jogador } = cena;
    const d = EFEITOS.mensageiro;
    const dano = this.dons.dano('mensageiro');
    const lista = [...this.selos.values()];
    this.selos.clear();
    const angulo = -0.5 + Math.random() * 0.3;
    for (const { e, dobro } of lista) {
      efeitos.anim('corte_selo', 5, e.x, e.y - 4, { escala: dobro ? 1.4 : 1, angulo, duracao: 0.22, camada: 17 });
      cena.danificar(e, dano * (dobro ? 2 : 1), 'peca_mensageiro', e.x, e.y, 0);
    }
    efeitos.congelar(40);
    tocar('selosEstouram', jogador);
    if (!this.efeitos.mensageiro?.segunda || lista.length < d.paraDevolver || this.esperaSelos > 0) return;
    this.esperaSelos = d.espera;
    jogador.devolverEsquiva();
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 1.2, duracao: 0.3, camada: 19 });
    tocar('esquivaVolta');
  }

  // ---------- A cada quadro ----------

  avancar(dt) {
    this.relogio += dt;
    this.encherVela(dt);
    this.levarCajado(dt);
    this.voar(dt);
    this.contarManto(dt);
    this.atravessar();
    this.queimarPavio(dt);
    for (const r of this.rota) r.t -= dt;
    this.rota = this.rota.filter((r) => r.t > 0 && r.e.vivo && r.e.serie === r.serie);
    for (const r of this.riscos) r.t -= dt;
    this.riscos = this.riscos.filter((r) => r.t > 0);
  }

  desenhar(tempo) {
    const { cena: { jogador, morrendo, estado, especial }, efeitos } = this;
    const vivo = morrendo < 0;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y);
    // A velinha infla ao lado de Nagi e, cheia, vira a prancha.
    this.velinha.setVisible(vivo && Boolean(efeitos.veleiro) && !this.surfando).setPosition(x - jogador.olhar * 15, y - 16).setFlipX(jogador.olhar < 0)
      .setFrame(Math.min(4, Math.floor((5 * this.vela) / EFEITOS.veleiro.corrida)));
    // No último segundo a prancha pisca: hora de escolher a direção.
    this.prancha.setVisible(vivo && this.surfando && !especial?.correndo && (this.surfe > 1 || Math.floor(tempo * 12) % 2 === 0)).setPosition(x, y - 4).setFlipX(jogador.olhar < 0).setFrame(Math.floor(tempo * 12) % 3);
    const s = this.solto;
    this.cajado.setVisible(vivo && Boolean(s));
    if (s) this.cajado.setPosition(Math.round(s.x), Math.round(s.y)).setRotation(Math.atan2(s.dy, s.dx)).setFrame(Math.floor(tempo * 16) % 3);
    this.desenharDragao(tempo, vivo);
    const desperta = estado.despertar.ativo > 0;
    this.olho.setVisible(vivo && Boolean(efeitos.vendaval) && !this.transformada).setPosition(x - jogador.olhar * 4, y - 9).setFrame(desperta || this.mantoPronto ? 1 : 0);
    this.desenharSelos(vivo);
    // Quem está na rota tem uma marca de vento nos pés; no último segundo ela pisca.
    this.pegadas.forEach((p, i) => {
      const r = this.rota[i];
      p.setVisible(vivo && Boolean(r) && (r.t > 1 || Math.floor(tempo * 12) % 2 === 0));
      if (r) p.setPosition(Math.round(r.e.x), Math.round(r.e.y + r.e.raio * 0.5)).setScale(Math.max(1, r.e.raio / 12)).setFrame(Math.floor(tempo * 10) % 4);
    });
  }

  desenharDragao(tempo, vivo) {
    const d = EFEITOS.vendaval;
    const mostra = vivo && this.tamanho >= 1;
    const meio = d.espaco / PASSO / 2; // uma imagem a cada meia parte, para o corpo não ter vãos
    const total = Math.floor(this.tamanho * 2);
    const { quase } = this.volta;
    const pisca = quase >= 0 && Math.floor(tempo * 14) % 2 === 0;
    this.corpo.forEach((parte, i) => {
      const p = this.trilha[ATRAS + i * meio];
      const antes = this.trilha[ATRAS + i * meio - 1];
      const aparece = mostra && i > 0 && i < total && Boolean(p);
      parte.setVisible(aparece);
      if (!aparece) return;
      const a = Math.atan2(antes.y - p.y, antes.x - p.x);
      const claro = pisca && Math.abs(i / 2 - quase) <= 1;
      parte.setPosition(Math.round(p.x), Math.round(p.y + Math.sin(tempo * 7 - i * 0.5) * 1.5)).setRotation(a).setFlipY(Math.cos(a) < 0)
        .setFrame(Math.min(5, Math.floor((i / Math.max(1, total)) * 6)) + (claro ? 6 : 0));
    });
    const p = this.trilha[ATRAS];
    const voando = mostra && this.transformada && Boolean(p);
    this.cabeca.setVisible(voando);
    if (!voando) return;
    const a = Math.atan2(this.trilha[ATRAS - 2].y - p.y, this.trilha[ATRAS - 2].x - p.x);
    this.cabeca.setPosition(Math.round(p.x), Math.round(p.y)).setRotation(a).setFlipY(Math.cos(a) < 0).setFrame((Math.floor(tempo * 6) % 2) + (pisca ? 2 : 0));
  }

  desenharSelos(vivo) {
    const parte = 1 - this.pavio / EFEITOS.mensageiro.pavio;
    const selos = [...this.selos.values()];
    this.marcas.forEach((m, i) => {
      const s = selos[i];
      m.setVisible(vivo && Boolean(s));
      if (s) m.setPosition(Math.round(s.e.x), Math.round(s.e.y - s.e.raio - 9)).setFrame(Math.max(0, Math.min(7, Math.floor(parte * 8))) + (s.dobro ? 8 : 0));
    });
    const g = this.linhas.clear();
    for (const r of vivo ? this.riscos : []) {
      const f = r.t / EFEITOS.mensageiro.risco;
      g.lineStyle(3, VERDE, 0.5 * f).lineBetween(r.x1, r.y1 + 6, r.x2, r.y2 + 6);
      g.lineStyle(1, 0xffffff, f).lineBetween(r.x1, r.y1 + 6, r.x2, r.y2 + 6);
    }
  }
}
