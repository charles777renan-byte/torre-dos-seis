import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Luz + Terra: um círculo que protege Asahi e devolve em clarão o que segurou. */
export class Obelisco extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.pedra = this.imagem('obelisco', 0, 11).setOrigin(0.5, 0.88);
    this.chao = this.imagem('circulo_sol', 0, 3.5);
    this.t = 0;
    this.x = 0;
    this.y = 0;
    this.guardado = 0; // dano segurado desde o último clarão
    this.recarga = 1;
  }

  medidor() { return this.t > 0 ? this.t / this.dados.dura : 0; }

  get dentro() { return this.t > 0 && Math.hypot(this.cena.jogador.x - this.x, this.cena.jogador.y - this.y) <= this.raio; }

  amortecer(dano) {
    if (!this.dentro) return dano;
    this.guardado += dano * this.dados.protege;
    this.clarear = true;
    return dano * (1 - this.dados.protege);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.raio = n.raio * atributos.area;
    this.espera -= dt;
    // Se Asahi foi embora, o próximo nasce antes.
    const longe = this.t > 0 && Math.hypot(jogador.x - this.x, jogador.y - this.y) > this.raio + dados.longe;
    if (longe) this.espera -= dt;
    if (this.espera <= 0 && horda.maisProximos(jogador.x, jogador.y, 150, 1).length) {
      if (this.t > 0) this.clarao(n, atributos);
      this.espera = dados.recarga * atributos.recarga;
      Object.assign(this, { x: jogador.x, y: jogador.y - 14, t: dados.dura, golpe: 0.3, nasce: 0.25 });
      efeitos.anim('coluna', 6, this.x, this.y - 74, { duracao: 0.35, camada: 13 });
      tocar('obelisco');
    }
    if (this.t <= 0) return;
    this.t -= dt;
    if (this.dentro) this.provar(dt);
    this.nasce = Math.max(0, this.nasce - dt);
    if (this.clarear) this.clarao(n, atributos);
    if ((this.golpe -= dt) <= 0) {
      this.golpe = dados.ritmo * atributos.recarga;
      this.pulso = 0.15;
      horda.noCirculo(this.x, this.y, this.raio, (e) => cena.danificar(e, n.dano * atributos.dano, 'obelisco', this.x, this.y, 0));
    }
    if (this.t <= 0) this.clarao(n, atributos);
  }

  clarao(n, atributos) {
    const { cena, dados } = this;
    const raio = this.raio * dados.alem;
    const dano = (n.clarao + this.guardado * dados.devolve) * atributos.dano;
    this.clarear = false;
    this.guardado = 0;
    cena.efeitos.anim('anel_luz', 6, this.x, this.y, { escala: raio / 47, duracao: 0.35, camada: 13 });
    cena.efeitos.luz.explode(16, this.x, this.y);
    cena.efeitos.tremer(2, 120);
    tocar('obeliscoClarao', { x: this.x, y: this.y });
    cena.horda.noCirculo(this.x, this.y, raio, (e) => cena.danificar(e, dano, 'obelisco', this.x, this.y, 120));
  }

  desenhar(tempo) {
    const ha = this.t > 0;
    this.pedra.setVisible(ha);
    this.chao.setVisible(ha);
    if (!ha) return;
    if (this.pulso > 0) this.pulso -= 1 / 60;
    const some = this.t < 1 && Math.floor(tempo * 12) % 2 ? 0.5 : 1;
    this.pedra.setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(this.x), Math.round(this.y + 6)).setScale(1, 1 - this.nasce / 0.25).setAlpha(some)
      .setDepth(this.y > this.cena.jogador.y ? 20.4 : 11);
    this.chao.setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(this.x), Math.round(this.y)).setScale(this.raio / 80).setAlpha((this.pulso > 0 ? 1 : 0.7) * some);
  }
}
