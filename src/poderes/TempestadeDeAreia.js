import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Vento + Terra: a nuvem de areia cresce enquanto Asahi corre. */
export class TempestadeDeAreia extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.forca = 0;
    this.golpe = 0;
    this.som = 0;
    this.camadas = [0, 1].map((i) => this.imagem('areia', 0, i ? 19.4 : 9.5).setAlpha(i ? 0.55 : 0.85));
  }

  medidor() { return this.forca; }

  velocidade() { return this.forca * this.dados.velocidade; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.forca = Math.max(0, Math.min(1, this.forca + (jogador.parada ? -dt / dados.esvaziar : dt / dados.encher)));
    if (this.forca >= 0.98) this.provar(dt);
    this.raio = n.raio * atributos.area * (dados.minimo + (1 - dados.minimo) * this.forca);
    // A areia gira a horda em volta de Asahi, em vez de só empurrar.
    horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => {
      const dx = e.x - jogador.x;
      const dy = e.y - jogador.y;
      const d = Math.hypot(dx, dy) || 1;
      const v = (dados.giro * (0.4 + 0.6 * this.forca) * dt) / d;
      horda.deslocar(e, -dy * v, dx * v);
    });
    if ((this.golpe -= dt) > 0) return;
    this.golpe = dados.ritmo * atributos.recarga;
    const dano = n.dano * (1 + dados.reforco * this.forca) * atributos.dano;
    let acertos = 0;
    horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => {
      acertos++;
      horda.tontear(e, n.tonteia);
      cena.danificar(e, dano, 'areia', jogador.x, jogador.y, 0);
    });
    if (acertos && (this.som -= dados.ritmo) <= 0) { this.som = 0.9; tocar('areia'); }
  }

  desenhar(tempo) {
    const { jogador } = this.cena;
    this.camadas.forEach((s, i) => s.setVisible(this.raio > 0).setFrame(Math.floor(tempo * (i ? 15 : 11)) % 6).setScale((this.raio ?? 0) / 95 * (i ? 0.82 : 1))
      .setPosition(Math.round(jogador.x), Math.round(jogador.y)));
  }
}
