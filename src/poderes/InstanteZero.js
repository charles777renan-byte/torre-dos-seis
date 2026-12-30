import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;

/** Gelo + Tempo: um círculo fora do tempo. O dano feito nele espera e cai de uma vez. */
export class InstanteZero extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.4;
    this.falta = 0;
    this.x = 0;
    this.y = 0;
    this.raio = 0;
    this.presos = new Map(); // inimigo → serie
    this.face = this.imagem('instante', 0, 3.7);
    this.borda = this.imagem('relogio', 0, 13.6).setTint(0xb8e4ff);
  }

  medidor() { return this.falta > 0 ? this.falta / this.dura : 0; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (this.falta <= 0) {
      if (this.espera > 0) return;
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, n.raio * 0.7);
      if (!alvo) return;
      this.dura = n.dura * atributos.efeitos;
      Object.assign(this, { x: alvo.x, y: alvo.y, raio: n.raio * atributos.area, falta: this.dura, espera: dados.recarga * atributos.recarga + this.dura });
      cena.efeitos.anim('anel_luz', 6, this.x, this.y, { escala: this.raio / 47, duracao: 0.3, camada: 13 });
      tocar('instante', this);
    }
    horda.noCirculo(this.x, this.y, this.raio, (e) => {
      horda.prender(e, 0.1);
      if (e.tipo.chefe) return; // chefes só ficam lentos, e levam o dano na hora
      e.foraDoTempo = true;
      this.presos.set(e, e.serie);
    });
    this.provar(this.presos.size);
    // Os projéteis andam depois daqui: recuar o passo deles os deixa parados no ar.
    for (const p of cena.projeteis.ativos) {
      if (Math.hypot(p.x - this.x, p.y - this.y) > this.raio) continue;
      p.x -= p.vx * dt;
      p.y -= p.vy * dt;
      p.vida += dt;
    }
    if ((this.falta -= dt) <= 0) this.soltar(n, atributos);
  }

  /** O tempo volta: cai tudo o que acumulou, com juros, mais o golpe do próprio círculo. */
  soltar(n, atributos) {
    const { cena, dados } = this;
    const { efeitos } = cena;
    this.falta = 0;
    efeitos.anim('quebra_tempo', 7, this.x, this.y, { escala: this.raio / 80, duracao: 0.6, camada: nitida, eco: false });
    efeitos.tremer(3, 180);
    cena.projeteis.apagarNoCirculo(this.x, this.y, this.raio);
    tocar('instanteFim', this);
    const chefes = [];
    cena.horda.noCirculo(this.x, this.y, this.raio, (e) => { if (e.tipo.chefe) chefes.push(e); });
    const presos = [...this.presos];
    this.presos.clear();
    for (const [e, serie] of presos) {
      if (!e.vivo || e.serie !== serie) continue;
      const guardado = e.acumulado;
      e.foraDoTempo = false;
      e.acumulado = 0;
      if (guardado > 0) cena.descontar(e, guardado);
      if (e.vivo && guardado > 0) cena.danificar(e, guardado * dados.juros * cena.herancas.forca('instante', e), 'instante', this.x, this.y, 0, true);
      if (e.vivo) cena.danificar(e, n.dano * atributos.dano, 'instante', this.x, this.y, 60);
    }
    for (const e of chefes) cena.danificar(e, n.dano * atributos.dano, 'instante', this.x, this.y, 0);
  }

  desenhar(tempo) {
    const ha = this.falta > 0;
    this.face.setVisible(ha);
    this.borda.setVisible(ha);
    if (!ha) return;
    const fim = this.falta < 0.5 && Math.floor(tempo * 16) % 2;
    this.face.setPosition(Math.round(this.x), Math.round(this.y)).setScale(this.raio / 80).setAlpha(fim ? 0.8 : 0.5);
    this.borda.setPosition(Math.round(this.x), Math.round(this.y)).setScale(this.raio / 80).setAlpha(0.8);
  }

  destruir() {
    for (const [e, serie] of this.presos) if (e.serie === serie) { e.foraDoTempo = false; if (e.vivo && e.acumulado > 0) { const d = e.acumulado; e.acumulado = 0; this.cena.descontar(e, d); } }
    super.destruir();
  }
}
