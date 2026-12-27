import { EFEITOS } from '../dados/equipamentos.js';
import { tocar } from '../sistemas/som.js';
import { PecasDoHeroi } from './PecasDoHeroi.js';

const EM_PE = 14; // pontas de pé ao mesmo tempo
const BOLAS = 2;
const FRENTE = 26; // a bola nasce estes pontos à frente
const FORCA_DO_CORPO = 0.6; // o gigante é um vulto: a horda aparece através dele
const RONDA = 0.2; // de quanto em quanto tempo as pontas olham quem passa

/**
 * As três peças de Setsu. Desde o Comum elas mudam os números; do Épico em diante, a luta:
 * a fenda que o martelo abre, o gigante de gelo às costas e a bola de neve da esquiva.
 */
export class PecasDeSetsu extends PecasDoHeroi {
  constructor(cena, dons) {
    super(cena, dons, 'giganteBranco');
    this.acertos = 0; // em inimigos lentos, desde a última fenda
    this.brotos = []; // pontas da fenda que ainda vão sair: { x, y, t }
    this.dePe = []; // pontas que ficaram: { x, y, t, sprite }
    this.ronda = 0;
    this.gigante = { erguido: false, desde: 9, soco: 0, tomba: 0, lado: 1 };
    this.socos = []; // punhos no ar: { x, y, t }
    this.bolas = []; // { x, y, dx, dy, andou, dentro: Set, sprite }
    this.esperaBola = 0;
    this.corpo = this.imagem('gigante_branco', 17.2).setAlpha(FORCA_DO_CORPO);
    this.contas = Array.from({ length: 3 }, () => this.imagem('floco_carga', 20.8));
  }

  // ---------- Cajado: a fenda ----------

  /** Quem chama é o golpe, logo depois de bater. "lentos": quantos dos atingidos já estavam lentos. */
  martelou({ x, y, raio, angulo, lentos }) {
    // Desde o Comum, duas lascas saltam dos lados da martelada.
    if (this.veste.quebraGelo) for (const lado of [-1, 1]) this.cena.efeitos.anim('ponta_gelo', 7, x + lado * raio * 0.62, y - 8, { escala: 0.75, duracao: 0.34, camada: 12.3, eco: false });
    const dom = this.efeitos.quebraGelo;
    if (!dom) return;
    const d = EFEITOS.quebraGelo;
    this.quebrarPontas(x, y, raio);
    // A fenda se abre na martelada seguinte à que encheu a conta: dá tempo de ver os três flocos acesos.
    const abre = this.acertos >= d.acertos;
    // O que passou da conta, e o que esta martelada pegou, já vale para a próxima.
    this.acertos = Math.min(d.acertos * 2, this.acertos + lentos - (abre ? d.acertos : 0));
    if (!abre) return;
    const passo = d.passo * this.cena.atuais.area;
    for (let i = 1; i <= d.pontas; i++) {
      const longe = raio * 0.5 + i * passo;
      const torto = (i % 2 ? 1 : -1) * 5;
      this.brotos.push({ x: x + Math.cos(angulo) * longe - Math.sin(angulo) * torto, y: y + Math.sin(angulo) * longe + Math.cos(angulo) * torto, t: i * d.intervalo });
    }
    this.cena.efeitos.tremer(4, 220);
    this.cena.efeitos.congelar(40);
    tocar('fendaAbre', { x, y });
  }

  abrirFenda(dt) {
    if (!this.brotos.length) return;
    const { cena } = this;
    const d = EFEITOS.quebraGelo;
    const raio = d.raio * cena.atuais.area;
    const fica = Boolean(this.efeitos.quebraGelo?.segunda);
    for (const b of this.brotos) {
      if ((b.t -= dt) > 0) continue;
      const dano = this.dons.dano('quebraGelo');
      cena.horda.noCirculo(b.x, b.y, raio, (e) => {
        cena.danificar(e, dano, 'peca_quebraGelo', b.x, b.y, d.empurrao);
        if (e.vivo) cena.horda.congelar(e, d.prende);
      });
      cena.efeitos.fagulhas('gelo', 5, b.x, b.y, 90);
      if (fica && this.dePe.length < EM_PE) this.dePe.push({ x: b.x, y: b.y, t: d.dura, sprite: cena.add.image(Math.round(b.x), Math.round(b.y) - 16, 'ponta_gelo', 0).setDepth(12.4).setScale(1.25) });
      else cena.efeitos.anim('ponta_gelo', 7, b.x, b.y - 16, { escala: 1.25, duracao: 0.5, camada: 12.4 });
    }
    this.brotos = this.brotos.filter((b) => b.t > 0);
  }

  /** De pé, a ponta deixa lento quem encosta nela. No fim, some sem ferir. */
  vigiarPontas(dt) {
    if (!this.dePe.length) return;
    const { cena } = this;
    const d = EFEITOS.quebraGelo;
    const olha = (this.ronda -= dt) <= 0;
    if (olha) this.ronda = RONDA;
    for (const p of this.dePe) {
      if ((p.t -= dt) <= 0) this.sumir(p);
      else if (olha) cena.horda.noCirculo(p.x, p.y, d.toca, (e) => cena.horda.tontear(e, d.lento));
    }
    this.dePe = this.dePe.filter((p) => p.t > 0);
  }

  sumir(p) {
    p.t = 0;
    p.sprite.destroy();
    this.cena.efeitos.anim('ponta_gelo', 7, p.x, p.y - 16, { escala: 1.25, duracao: 0.3, camada: 12.4, de: 4 });
  }

  /** O martelo pegou pontas de pé: cada uma estoura. */
  quebrarPontas(x, y, raio) {
    const { cena } = this;
    const d = EFEITOS.quebraGelo;
    const pegas = this.dePe.filter((p) => Math.hypot(p.x - x, p.y - y) <= raio + 10);
    if (!pegas.length) return;
    this.dePe = this.dePe.filter((p) => !pegas.includes(p));
    const dano = this.dons.dano('quebraGelo') * d.parte;
    const estoura = d.estoura * cena.atuais.area;
    for (const p of pegas) {
      this.sumir(p);
      cena.efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: estoura / 80, duracao: 0.3, camada: 12.6 });
      cena.horda.noCirculo(p.x, p.y, estoura, (e) => cena.danificar(e, dano, 'peca_quebraGelo', p.x, p.y, 90));
    }
    tocar('pontaQuebra', { x, y });
  }

  // ---------- Manto: o gigante ----------

  transformar() {
    Object.assign(this.gigante, { erguido: true, desde: 0, soco: 0.45, tomba: 0 });
    this.cena.efeitos.tremer(3, 200);
    this.cena.efeitos.fagulhas('gelo', 18, this.cena.jogador.x, this.cena.jogador.y - 10, 110);
    tocar('giganteErgue');
  }

  animarGigante(dt) {
    const g = this.gigante;
    const { cena } = this;
    const d = EFEITOS.giganteBranco;
    g.desde += dt;
    if (g.tomba > 0 && (g.tomba -= dt) <= 0) this.esmagar();
    if (!g.erguido) return;
    if (!this.transformada) { g.erguido = false; g.desde = 0; this.tombar(); return; }
    if ((g.soco -= dt) > 0) return;
    const { x, y } = cena.jogador;
    const e = cena.horda.maisDenso(x, y, d.alcance * cena.atuais.area);
    g.soco = e ? d.ritmo : 0.15; // sem ninguém perto, ele espera de punho pronto
    if (e) this.socos.push({ x: e.x, y: e.y, t: d.queda });
    if (!e) return;
    const escala = (d.raio * cena.atuais.area) / 43;
    cena.efeitos.anim('gigante_punho', 6, e.x, e.y - 28 * escala, { escala, duracao: d.queda * 2, camada: 16 });
  }

  baterPunhos(dt) {
    if (!this.socos.length) return;
    const { cena } = this;
    const d = EFEITOS.giganteBranco;
    const raio = d.raio * cena.atuais.area;
    for (const s of this.socos) {
      if ((s.t -= dt) > 0) continue;
      const dano = this.dons.dano('giganteBranco');
      cena.horda.noCirculo(s.x, s.y, raio, (e) => cena.danificar(e, dano, 'peca_giganteBranco', s.x, s.y, d.empurrao));
      cena.efeitos.marcar('gelo', s.x, s.y, raio * 0.7);
      cena.efeitos.tremer(2, 110);
      cena.efeitos.fagulhas('gelo', 7, s.x, s.y, 110);
      tocar('giganteSoco', s);
    }
    this.socos = this.socos.filter((s) => s.t > 0);
  }

  /** O tempo dele acabou. No Lendário, ele cai para o lado que ela olha. */
  tombar() {
    if (!this.efeitos.giganteBranco?.segunda || this.cena.morrendo >= 0) return;
    const d = EFEITOS.giganteBranco;
    const { jogador, efeitos } = this.cena;
    const g = this.gigante;
    g.lado = jogador.olhar < 0 ? -1 : 1;
    g.tomba = d.tomba;
    Object.assign(g, { x: jogador.x, y: jogador.y });
    efeitos.anim('gigante_cai', 7, g.x + g.lado * d.comprimento * 0.36 * this.cena.atuais.area, g.y - 34, { alfa: 0.8, angulo: g.lado < 0 ? Math.PI : 0, espelhar: g.lado < 0, escala: (d.comprimento / 160) * this.cena.atuais.area, duracao: d.tomba * 2, camada: 16.5 });
  }

  esmagar() {
    const { cena } = this;
    const g = this.gigante;
    const d = EFEITOS.giganteBranco;
    const forca = this.efeitos.giganteBranco?.forca ?? 1;
    const dano = (d.danoDaQueda + d.danoDaQuedaPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano * forca;
    const fim = g.x + g.lado * d.comprimento * cena.atuais.area;
    cena.horda.naFaixa(g.x, g.y, fim, g.y, d.largura * cena.atuais.area, (e) => {
      cena.danificar(e, dano, 'peca_giganteBranco', g.x, e.y, 60);
      if (e.vivo) cena.horda.congelar(e, d.prende);
    });
    cena.efeitos.tremer(5, 260);
    cena.efeitos.congelar(60);
    tocar('giganteCai', { x: (g.x + fim) / 2, y: g.y });
  }

  // ---------- Luvas: a bola de neve ----------

  aoEsquivar(x, y) {
    // Desde o Comum, a esquiva levanta neve.
    if (this.veste.bolaDeNeve) this.cena.efeitos.anim('bola_estoura', 6, x, y, { escala: 0.45, duracao: 0.26, camada: 9, eco: false });
    if (!this.efeitos.bolaDeNeve || this.bolas.length >= BOLAS) return;
    const { rumo } = this.cena.jogador;
    const m = Math.hypot(rumo.x, rumo.y) || 1;
    const [dx, dy] = [rumo.x / m, rumo.y / m];
    this.bolas.push({ x: x + dx * FRENTE, y: y + dy * FRENTE, dx, dy, andou: 0, dentro: new Set(), sprite: this.cena.add.image(x, y, 'bola_neve', 0).setDepth(12.9) });
    tocar('bolaRola');
  }

  tamanhoDaBola(b) { const d = EFEITOS.bolaDeNeve; return Math.min(d.maximo, d.raio + d.cresce * b.dentro.size) * this.cena.atuais.area; }

  rolarBolas(dt) {
    this.esperaBola = Math.max(0, this.esperaBola - dt);
    if (!this.bolas.length) return;
    const { cena } = this;
    const { horda } = cena;
    const d = EFEITOS.bolaDeNeve;
    const forca = this.efeitos.bolaDeNeve?.forca ?? 1;
    const toque = (d.toque + d.toquePorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano * forca;
    for (const b of this.bolas) {
      const passo = Math.min(d.rapidez * dt, d.comprimento - b.andou);
      b.x += b.dx * passo;
      b.y += b.dy * passo;
      b.andou += passo;
      let bateu = false;
      horda.noCirculo(b.x, b.y, this.tamanhoDaBola(b), (e) => {
        const grande = e.elite || e.tipo.chefe;
        if (!b.dentro.has(e.serie)) {
          b.dentro.add(e.serie);
          cena.danificar(e, toque, 'peca_bolaDeNeve', b.x, b.y, 0);
          if (grande) bateu = true;
        }
        if (e.vivo && !grande && !e.foraDoTempo && !cena.especial?.mundoParado) horda.deslocar(e, b.dx * passo * d.leva, b.dy * passo * d.leva);
      });
      if (bateu || b.andou >= d.comprimento) this.estourarBola(b);
    }
    this.bolas = this.bolas.filter((b) => b.sprite);
  }

  estourarBola(b) {
    const { cena } = this;
    const d = EFEITOS.bolaDeNeve;
    const juntos = b.dentro.size;
    const raio = this.tamanhoDaBola(b) + d.alem * cena.atuais.area;
    const dano = this.dons.dano('bolaDeNeve') * (1 + d.porInimigo * Math.min(d.contaAte, juntos));
    b.sprite.destroy();
    b.sprite = null;
    cena.efeitos.anim('bola_estoura', 6, b.x, b.y, { escala: raio / 48, duracao: 0.36, camada: 13 });
    cena.efeitos.tremer(2 + Math.min(2, juntos / 8), 140);
    cena.horda.noCirculo(b.x, b.y, raio, (e) => { cena.danificar(e, dano, 'peca_bolaDeNeve', b.x, b.y, d.empurrao); if (e.vivo) cena.horda.tontear(e, 1); });
    tocar('bolaEstoura', b);
    if (!this.efeitos.bolaDeNeve?.segunda || juntos < d.paraDevolver || this.esperaBola > 0) return;
    this.esperaBola = d.esperaDaVolta;
    cena.jogador.devolverEsquiva();
    cena.efeitos.anim('anel_luz', 6, cena.jogador.x, cena.jogador.y, { escala: 1.2, duracao: 0.3, camada: 19 });
    tocar('esquivaVolta');
  }

  /** O que foi plantado no andar de antes não segue para o novo. */
  aoTrocarDeAndar() {
    for (const p of this.dePe) p.sprite.destroy();
    for (const b of this.bolas) b.sprite.destroy();
    Object.assign(this, { dePe: [], bolas: [], brotos: [], socos: [] });
    this.gigante.tomba = 0;
  }

  // ---------- A cada quadro ----------

  avancar(dt) {
    this.abrirFenda(dt);
    this.vigiarPontas(dt);
    this.animarGigante(dt);
    this.baterPunhos(dt);
    this.contarManto(dt);
    this.rolarBolas(dt);
  }

  desenhar(tempo) {
    const { cena: { jogador, estado, morrendo }, efeitos, gigante: g } = this;
    const vivo = morrendo < 0;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y);
    // Três flocos acima do martelo dizem quanto falta para a fenda.
    const cheios = (3 * Math.min(EFEITOS.quebraGelo.acertos, this.acertos)) / EFEITOS.quebraGelo.acertos;
    this.contas.forEach((c, i) => c.setVisible(vivo && Boolean(efeitos.quebraGelo) && cheios > i).setPosition(x - 8 + i * 8, y - 33).setFrame(cheios >= i + 1 ? 2 : cheios > i ? 1 : 0));
    for (const p of this.dePe) p.sprite.setFrame(Math.min(3, Math.floor((EFEITOS.quebraGelo.dura - p.t) / 0.05))).setAlpha(p.t < 0.8 && Math.floor(tempo * 12) % 2 ? 0.55 : 1);
    for (const b of this.bolas) b.sprite.setPosition(Math.round(b.x), Math.round(b.y)).setScale(this.tamanhoDaBola(b) / 20).setFlipX(b.dx < 0).setFrame(Math.floor(b.andou / 11) % 4);
    const { ativo } = estado.despertar;
    // Desde o Comum, o Despertar mostra o vulto do gigante, menor e parado.
    const vulto = !g.erguido && Boolean(this.veste.giganteBranco) && !efeitos.giganteBranco && ativo > 0;
    this.corpo.setVisible(vivo && (g.erguido || vulto)).setScale(vulto ? 0.6 : 1);
    if (vulto) this.corpo.setPosition(x - jogador.olhar * 3, y - 25).setFrame(4 + (Math.floor(tempo * 3) % 2)).setFlipX(jogador.olhar < 0).setAlpha(ativo <= 1.5 && Math.floor(tempo * 10) % 2 ? 0.2 : 0.5);
    if (!g.erguido) return;
    // O gigante já mostra o Despertar: a chama dele, por cima, o esconderia.
    jogador.aura?.setVisible(false);
    const q = g.desde < 0.32 ? Math.floor(g.desde / 0.08) : 4 + (Math.floor(tempo * 3) % 2);
    const acaba = ativo > 0 ? ativo : this.doElite.t;
    this.corpo.setPosition(x - jogador.olhar * 5, y - 42 + (q > 3 ? Math.round(Math.sin(tempo * 3)) : 0)).setFrame(q).setFlipX(jogador.olhar < 0)
      .setAlpha(acaba <= 1.5 && Math.floor(tempo * 10) % 2 ? 0.35 : FORCA_DO_CORPO);
  }
}
