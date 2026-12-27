import { Fera } from './Fera.js';
import { CorpoDaSerpente } from './CorpoDaSerpente.js';
import { nomesDaPose } from '../arte/chefes.js';
import { fimDoPerigo, raioDoAnel } from '../sistemas/perigo.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, hypot, floor, random, PI, min, max } = Math;
const TAU = PI * 2;
const SUMIR = 0.2; // a cabeça baixa antes de entrar na água
const NO_AR = 0.35; // tempo que ela fica à mostra entre dois mergulhos seguidos
const FOLEGO = 2.3; // passou disto sem golpe marcado, ela volta de qualquer jeito
const PES = 6; // o chão de um ponto é lido um pouco abaixo dele, como o seu
const VULTO = 260; // comprimento da imagem da sombra

/**
 * Só a cabeça está na horda. O corpo aparece na Travessia, como parede com passagens, e no Aperto, como o próprio anel.
 * Embaixo da água nada a fere, por no máximo dois segundos de cada vez.
 */
export class Serpente extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.submersa = 0; // segundos embaixo da água; 0 quando está à mostra
    this.abriu = false;
    this.atravessou = -Infinity; // quando foi a última Travessia
    this.segue = 0; // segundos em que a sombra ainda corre atrás de você
    this.vezes = 0; // mergulhos que faltam na sequência
    this.anel = null; // o perigo do Aperto, enquanto o corpo está em volta de você
    this.segmentos = [];
    if (!this.e) return;
    this.corpos = [new CorpoDaSerpente(cena), new CorpoDaSerpente(cena)];
    this.marcas = cena.add.graphics().setDepth(9.4);
    // O fundo é quase tão escuro quanto ela: a cópia clara por baixo acende o contorno. As duas passam embaixo das ilhas.
    this.contorno = cena.add.image(0, 0, 'sombra_serpente').setDepth(-8.75).setTint(0x7ad8e8).setTintMode(Phaser.TintModes.FILL).setVisible(false);
    this.vulto = cena.add.image(0, 0, 'sombra_serpente').setDepth(-8.7).setVisible(false);
    this.rota = null; // por onde o vulto passa durante o aviso da Travessia
    this.afundar();
  }

  // Chega e vai embora por baixo

  alturaDaChegada() { return 0; }

  pousar() { this.emergir(this.e.x, this.e.y); this.cena.efeitos.tremer(4, 260); tocar('chefe', this.e); }

  /** Longe demais, ela nada até você em vez de pular. */
  surgirPerto() {
    if (this.ocupado <= 0 && this.tombada <= 0 && !this.agenda.length) this.fazer('mergulho');
    return false;
  }

  afundar() {
    const { e } = this;
    this.submersa = 1e-6;
    e.intocavel = true;
    e.sprite.setVisible(false);
    this.espirrar(e.x, e.y, 0.9);
    for (const c of this.corpos) c.recolher();
    this.soltarParedes();
  }

  emergir(x, y) {
    const { e, cena: { jogador } } = this;
    this.submersa = 0;
    this.segue = 0;
    e.x = x;
    e.y = y;
    e.intocavel = false;
    e.sprite.setVisible(true).setFlipX(jogador.x < x);
    this.espirrar(x, y, 1.3);
    tocar('serpenteSobe', e);
  }

  espirrar(x, y, forca) {
    const { efeitos } = this.cena;
    efeitos.anim('respingo', 5, x, y + 4, { duracao: 0.35, camada: 12, escala: 1.6 * forca, marca: false });
    efeitos.fagulhas('agua', floor(8 * forca), x, y, 90 * forca);
  }

  soltarParedes() { for (const s of this.segmentos) s.retirar(); this.segmentos.length = 0; }

  avancar(dt) {
    const { e, cena: { jogador } } = this;
    super.avancar(dt);
    if (!this.corpos) return;
    for (const c of this.corpos) c.avancar(dt);
    if (this.anel && this.anel.t >= fimDoPerigo(this.anel)) this.anel = null;
    if (this.submersa > 0) this.submersa += dt;
    if (this.chegando > 0) return;
    if (this.segue > 0) {
      // Alcança você bem na hora em que para, venha de onde vier.
      const f = min(1, dt / this.segue);
      this.segue -= dt;
      if (this.submersa > 0) { this.rumo = Math.atan2(jogador.y - e.y, jogador.x - e.x); e.x += (jogador.x - e.x) * f; e.y += (jogador.y - e.y) * f; }
    }
    if (this.submersa > 0 && this.submersa > FOLEGO && !this.agenda.length) this.emergir(e.x, e.y);
    // Presa ao próprio corpo e sem golpe em curso, ela só balança.
    if (this.descansando) { e.quadroFixo = null; e.fase += dt * this.dados.ritmo; e.sprite.setFlipX(jogador.x < e.x); }
  }

  get descansando() { return this.ocupado > 0 && this.tombada <= 0 && !this.submersa && this.tempoDePose > this.poseAte; }

  /** Quanto tempo a pose deste ataque dura; depois disso a cabeça volta a balançar. */
  parar(tempo, pose = tempo) {
    super.parar(tempo);
    this.poseAte = this.tempoDePose + pose;
  }

  quadroDoAtaque() {
    // Descendo, a pose é sempre a do mergulho, seja qual for o ataque.
    if (this.tombada <= 0 && this.descendo) {
      const pose = (this.poses.descida ??= nomesDaPose(this.id, 'mergulho_aviso') ?? nomesDaPose(this.id, this.dados.poseLivre));
      return pose[floor(this.tempoDePose * 9) % pose.length];
    }
    // Entre as duas levas de jatos ela enche a boca de novo.
    const { aviso, depois } = this.dados.jatos;
    const t = this.tempoDePose;
    if (this.tombada > 0 || this.ultimo !== 'jatos' || t < aviso + 0.3) return super.quadroDoAtaque();
    this.tempoDePose -= depois;
    const q = super.quadroDoAtaque();
    this.tempoDePose = t;
    return q;
  }

  /** Baixa a cabeça e entra na água daqui a um instante. */
  descer() {
    this.descendo = true;
    this.e.sprite.setFlipX(this.cena.jogador.x < this.e.x);
    this.marcar(SUMIR, () => { this.descendo = false; this.afundar(); });
  }

  tombar(n) { this.descendo = false; super.tombar(n); }

  // Ataques

  /** Começa por baixo se houver uma ilha perto de você: a primeira lição da luta é levá-la até lá. */
  atacar() {
    if (this.abriu) { super.atacar(); return; }
    this.abriu = true;
    const { chao, jogador } = this.cena;
    this.fazer(chao?.ilhaPerto?.(jogador.x, jogador.y, this.dados.mergulho.perto) ? 'mergulho' : 'jatos');
  }

  opcoes() {
    const pode = this.relogio - this.atravessou >= this.dados.travessia.pausa;
    return super.opcoes().filter((id) => (id === 'travessia' || id === 'cruz' ? pode : true));
  }

  /** O corpo inteiro sai da água por onde você está e fica: uma parede com duas passagens. Presa a ele, ela só tem os Jatos. */
  travessia() {
    const n = this.dados.travessia;
    this.descer();
    this.atravessar(this.anguloDeTravessia(), n, 0);
    this.marcar(n.aviso + n.jatosEm, () => this.fazer('jatos'));
    this.parar(n.aviso + n.dura, n.aviso + 0.6);
  }

  /** Extra da segunda volta: outro corpo cruza o primeiro. */
  cruz() {
    const n = this.dados.travessia;
    const c = this.dados.cruz;
    const angulo = this.anguloDeTravessia();
    const lado = random() < 0.5 ? PI / 2 : -PI / 2;
    this.descer();
    this.atravessar(angulo, { ...n, ...c }, 0, false);
    this.marcar(c.intervalo, () => this.atravessar(angulo + lado, { ...n, ...c }, 1));
    this.parar(c.intervalo + c.aviso + c.dura, c.intervalo + c.aviso + 0.6);
  }

  anguloDeTravessia() { return (random() < 0.5 ? PI : 0) + (random() * 2 - 1) * this.dados.travessia.inclina; }

  atravessar(angulo, n, qual, cabeca = true) {
    const { cena, cena: { jogador, barreiras, horda, efeitos } } = this;
    const ux = cos(angulo);
    const uy = sin(angulo);
    const x = jogador.x - ux * n.cabeca;
    const y = jogador.y - uy * n.cabeca;
    const x2 = jogador.x + ux * n.corpo;
    const y2 = jogador.y + uy * n.corpo;
    const vaos = n.vaos.map((v) => v + n.cabeca); // as passagens são contadas de você; a parede, da cabeça
    this.atravessou = this.relogio;
    this.rota = { x, y, x2, y2, desde: this.relogio, dura: n.aviso };
    this.perigo({ forma: 'faixa', x, y, x2, y2, largura: n.largura, aviso: n.aviso, ativo: n.ativo, dano: n.dano, aoDisparar: () => {
      this.rota = null;
      if (cabeca) this.emergir(x, y);
      this.corpos[qual].estender(x, y, x2, y2, { vaos, meia: n.meia }, !cabeca);
      // O corpo some pelo relógio dela; a folga só cobre o Tempo Parado, em que as barreiras esperam.
      const s = barreiras?.segmento({ x, y, x2, y2, largura: n.largura, vaos, meia: n.meia, tempo: n.dura + 6 });
      if (s) this.segmentos.push(s);
      this.marcar(n.dura, () => { this.corpos[qual].recolher(); s?.retirar(); });
      for (let i = 0; i < 6; i++) { const f = (i + random()) / 6; efeitos.anim('respingo', 5, x + (x2 - x) * f, y + (y2 - y) * f, { duracao: 0.35, camada: 12, escala: 1.3, marca: false }); }
      efeitos.tremer(4, 260);
      this.ferirComuns(n.horda, 'feras', x, y, (fn) => horda.naFaixa(x, y, x2, y2, n.largura, fn));
    } });
    tocar('sombraPassa', cena.jogador);
  }

  mergulho() {
    const n = this.dados.mergulho;
    this.cena.dicas?.mostrar('mergulho');
    const { fases } = this.dados;
    this.vezes = n.vezes[fases.filter((f) => this.parteDaVida < f).length];
    this.descer();
    this.cacar(n.segue);
    this.parar(n.segue + n.aviso + 0.5);
  }

  /** A sombra segue você sem ferir, para e vira o golpe. */
  cacar(tempo) {
    const n = this.dados.mergulho;
    this.segue = tempo;
    this.marcar(tempo, () => {
      const { e, cena: { jogador } } = this;
      const { x, y } = jogador;
      e.x = x;
      e.y = y;
      this.segue = 0;
      this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, ativo: 0.2, dano: n.dano, aoDisparar: () => this.morder(x, y) });
    });
  }

  /** Ela quebra gelo, não ilha: se parou embaixo de uma, encalha. */
  morder(x, y) {
    const { cena, cena: { chao, efeitos } } = this;
    const n = this.dados.mergulho;
    this.emergir(x, y);
    efeitos.tremer(4, 220);
    efeitos.anim('jato', 7, x, y - 24, { duracao: 0.45, camada: 12, escala: 1.1, marca: false });
    this.tempoDePose = n.aviso; // direto na pose do golpe
    this.poseAte = n.aviso + 0.5;
    const ilha = chao?.ilhaEm?.(x, y + PES);
    if (ilha) {
      chao.quebrarIlha(ilha);
      this.vezes = 0;
      this.tombar(this.dados.encalhada);
      efeitos.anim('nova_gelo', 7, x, y, { escala: 0.8, duracao: 0.45, camada: 9.9 });
      efeitos.fagulhas('gelo', 14, x, y, 120);
      tocar('encalha', this.e);
      return;
    }
    if (--this.vezes <= 0) return;
    this.marcar(NO_AR, () => this.descer());
    this.cacar(n.intervalo);
    super.parar(n.intervalo + n.aviso + 0.5);
  }

  /** Três jatos e, em seguida, dois nos vãos: a saída troca de lugar. */
  jatos() {
    const { e } = this;
    const n = this.dados.jatos;
    const a = this.anguloDaHeroina();
    const { x, y } = e;
    const jato = (angulo, atraso) => this.perigo({ forma: 'leque', x, y, raio: n.raio, angulo, abertura: n.abertura, aviso: n.aviso, atraso, ativo: n.ativo, dano: n.dano, aoDisparar: () => this.jorrar(x, y, angulo) });
    e.sprite.setFlipX(cos(a) < 0);
    for (const i of [-1, 0, 1]) jato(a + i * n.entre, 0);
    for (const i of [-0.5, 0.5]) jato(a + i * n.entre, n.depois);
    this.parar(n.aviso + n.depois + n.ativo + 0.25);
  }

  jorrar(x, y, angulo) {
    const { efeitos } = this.cena;
    for (const d of [60, 125, 190]) efeitos.anim('respingo', 5, x + cos(angulo) * d, y + sin(angulo) * d, { angulo, duracao: 0.24 + d / 900, camada: 12, escala: 0.8 + d / 220, marca: false });
  }

  /** O corpo fecha uma roda em volta de você. A cabeça fica de fora, do lado contrário à brecha. */
  aperto() {
    const { cena, cena: { jogador, horda, efeitos } } = this;
    const n = this.dados.aperto;
    const { x, y } = jogador;
    const angulo = random() * TAU;
    const fecha = (n.raio - n.ate) / n.velocidade;
    this.descer();
    this.anel = this.perigo({ forma: 'anel', x, y, r0: n.raio, velocidade: -n.velocidade, espessura: n.espessura, brecha: n.brecha, angulo, aviso: n.aviso, ativo: fecha, dano: n.dano, aoDisparar: () => this.emergir(x - cos(angulo) * n.longe, y - sin(angulo) * n.longe) });
    // O meio também cai no fim: ficar parado nele não é saída.
    this.perigo({ forma: 'circulo', x, y, raio: n.meio, aviso: n.aviso + fecha, dano: n.dano, aoDisparar: () => {
      efeitos.tremer(4, 260);
      this.espirrar(x, y, 1.6);
      this.ferirComuns(n.horda, 'feras', x, y, (fn) => horda.noCirculo(x, y, n.esmaga, fn));
    } });
    this.parar(n.aviso + fecha + 0.4);
    tocar('sombraPassa', cena.jogador);
  }

  // O que se vê

  desenhar(tempo) {
    if (!this.corpos) return;
    const { e, vulto, marcas, cena: { jogador } } = this;
    marcas.clear();
    for (const c of this.corpos) c.desenhar(marcas, jogador.y);
    this.desenharAperto();
    this.desenharVulto(vulto, e, tempo);
    this.contorno.setVisible(vulto.visible);
    if (vulto.visible) this.contorno.setPosition(vulto.x, vulto.y).setRotation(vulto.rotation).setFlipY(vulto.flipY).setScale(vulto.scaleX * 1.06, vulto.scaleY * 1.24).setAlpha(vulto.alpha * (0.65 + 0.15 * sin(tempo * 9)));
  }

  /** O corpo é o próprio anel: mostra embaixo da água de onde vai sair e, depois, aperta. */
  desenharAperto() {
    const { anel: p } = this;
    if (!p) {
      if (this.enrolado) { this.enrolado = false; for (const c of this.corpos) if (c.t < 0) c.esconder(); }
      return;
    }
    this.enrolado = true;
    const raio = raioDoAnel(p, p.t);
    const alfa = p.disparou ? min(1, (p.t - p.aviso) / 0.12) : 0.3 * max(0, p.t / p.aviso);
    const arco = TAU - p.brecha * 2;
    this.corpos[0].enrolar(p.x, p.y, raio, p.angulo + p.brecha, arco, 0, 0.5, alfa);
    this.corpos[1].enrolar(p.x, p.y, raio, p.angulo + p.brecha, arco, 0.5, 1, alfa);
  }

  desenharVulto(vulto, e, tempo) {
    const { rota: r } = this;
    if (r) {
      // Corre pela racha durante o aviso, da ponta do rabo até onde a cabeça vai sair.
      const f = min(1, max(0, (this.relogio - r.desde) / r.dura));
      const a = Math.atan2(r.y - r.y2, r.x - r.x2);
      vulto.setPosition(r.x2 + (r.x - r.x2) * f, r.y2 + (r.y - r.y2) * f).setRotation(a).setFlipY(cos(a) < 0).setScale(1.2, 1).setAlpha(0.75).setVisible(true);
      return;
    }
    const nadando = this.submersa > 0 && !this.anel;
    vulto.setVisible(nadando);
    if (!nadando) return;
    const chega = this.chegando > 0;
    const parada = chega || this.segue <= 0;
    const giro = parada ? tempo * 2.2 : this.rumo ?? 0; // parada, ela gira em volta do lugar em que vai subir
    vulto.setPosition(e.x, e.y).setRotation(giro).setFlipY(!parada && cos(giro) < 0).setScale(parada ? 90 / VULTO : 0.6, parada ? 0.8 : 0.75).setAlpha(min(0.8, this.submersa * 4));
  }

  cair() {
    this.soltarParedes();
    super.cair();
    for (const c of this.corpos ?? []) {
      if (c.t >= 0) for (const p of c.pecas) if (random() < 0.4) this.cena.efeitos.anim('respingo', 5, p.x, p.y, { duracao: 0.4, camada: 12, marca: false });
      c.destruir();
    }
    this.marcas?.destroy();
    this.vulto?.destroy();
    this.contorno?.destroy();
    this.corpos = null;
    this.anel = this.rota = null;
    this.espirrar(this.e.x, this.e.y, 2);
  }
}
