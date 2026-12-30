import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Gelo + Vento: anel de lâminas que abre e fecha. Cada acerto racha o selo, que explode em gelo. */
export class CoroaDeGranizo extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.fase = 0;
    this.angulo = 0;
    this.raio = dados.minimo;
    this.rachadura = 0;
    this.descanso = 0;
    this.selo = dados.niveis[0].selo;
    this.anel = this.imagem('anel_granizo', 0, 12).setAlpha(0.7);
    this.laminas = Array.from({ length: dados.laminas }, () => this.imagem('arte', 'granizo', 13.2));
    this.clones = [0, 1].map(() => this.imagem(cena.folha, cena.quadro('corre_1'), 13).setTint(0xa8f4ff).setAlpha(0.8));
  }

  medidor() { return Math.min(1, this.rachadura / this.selo); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.descanso -= dt;
    this.selo = n.selo;
    this.fase += (dt / (dados.pulso * Math.max(0.5, atributos.recarga))) * Math.PI * 2;
    this.angulo += dados.giro * dt;
    this.raio = dados.minimo + (n.alcance * atributos.area - dados.minimo) * (0.5 - 0.5 * Math.cos(this.fase));
    const { x, y } = jogador;
    const dentro = this.raio - dados.espessura;
    let acertos = 0;
    horda.noCirculo(x, y, this.raio + dados.espessura, (e) => {
      if (Math.hypot(e.x - x, e.y - y) + e.raio < dentro || !this.pode(e, dados.intervalo)) return;
      acertos += e.tipo.chefe ? dados.rachaduraNoChefe : 1;
      cena.danificar(e, n.dano * atributos.dano, 'coroa', x, y, 40);
    });
    if (!acertos) return;
    this.rachadura += acertos;
    tocar('coroa');
    // Numa horda densa o selo encheria várias vezes por segundo e congelaria tudo sem parar.
    if (this.rachadura >= n.selo && this.descanso <= 0) this.romper(n, atributos);
  }

  romper(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    const raio = n.alcance * atributos.area * 1.1;
    this.rachadura = 0;
    this.descanso = dados.descanso;
    efeitos.anim('nova_gelo', 7, jogador.x, jogador.y, { escala: raio / 80, duracao: 0.5, camada: 9 });
    efeitos.anim('estouro_vento', 6, jogador.x, jogador.y, { escala: raio / 36, duracao: 0.4, camada: 9 });
    efeitos.tremer(3, 180);
    tocar('selo');
    let pegos = 0;
    horda.noCirculo(jogador.x, jogador.y, raio, (e) => {
      pegos++;
      horda.prender(e, dados.congela, n.explosao * 0.35 * atributos.dano, 'coroa');
      cena.danificar(e, n.explosao * (e.tipo.chefe ? 2.5 : 1) * atributos.dano, 'coroa', jogador.x, jogador.y, 0);
    });
    this.provar(pegos);
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    this.anel.setVisible(true).setPosition(Math.round(x), Math.round(y)).setFrame(Math.floor(tempo * 14) % 4).setScale(this.raio / 60);
    this.laminas.forEach((l, i) => {
      const a = this.angulo + (i / this.laminas.length) * Math.PI * 2;
      l.setVisible(true).setPosition(Math.round(x + Math.cos(a) * this.raio), Math.round(y + Math.sin(a) * this.raio)).setRotation(a + Math.PI / 2);
    });
    this.clones.forEach((c, i) => {
      const a = this.angulo + (i + 0.25) * Math.PI;
      c.setVisible(this.raio > 40).setPosition(Math.round(x + Math.cos(a) * this.raio), Math.round(y + Math.sin(a) * this.raio) - 5)
        .setFlipX(Math.sin(a) > 0).setFrame(this.cena.quadro(`corre_${Math.floor(tempo * 16 + i * 4) % 8}`));
    });
  }
}
