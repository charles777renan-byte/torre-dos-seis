import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Fogo + Luz: feixes giram em volta de Asahi e aceleram quando ela para. */
export class FarolSolar extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.angulo = 0;
    this.giro = dados.giro;
    this.volta = 0;
    this.feixes = [0, 1, 2].map(() => this.imagem('farol', 0, 13).setOrigin(0, 0.5).setAlpha(0.85));
    this.sol = this.imagem('carga', 0, 21).setTint(0xffc060);
  }

  medidor() { return (this.giro - this.dados.giro) / (this.dados.giroParada - this.dados.giro); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    const alvo = jogador.parada ? dados.giroParada : dados.giro;
    const muda = dados.aceleracao * dt;
    this.giro += Math.max(-muda, Math.min(muda, alvo - this.giro));
    if (this.medidor() >= 0.98) this.provar(dt);
    const passo = (this.giro / Math.max(0.4, atributos.recarga)) * dt;
    this.angulo += passo;
    this.volta += passo;
    if (this.volta > Math.PI) { this.volta -= Math.PI; tocar('farol'); }
    this.n = n;
    this.comprimento = n.alcance * atributos.area;
    const { x, y } = jogador;
    for (let i = 0; i < n.feixes; i++) {
      const a = this.angulo + (i / n.feixes) * Math.PI * 2;
      horda.naFaixa(x, y, x + Math.cos(a) * this.comprimento, y + Math.sin(a) * this.comprimento, dados.largura * atributos.area, (e) => {
        if (!this.pode(e, dados.intervalo)) return;
        horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'farol');
        cena.danificar(e, n.dano * atributos.dano, 'farol', x, y, 45);
      });
    }
  }

  desenhar(tempo) {
    if (!this.n) return;
    const { jogador } = this.cena;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y - 4);
    const q = Math.floor(tempo * 16) % 4;
    this.feixes.forEach((f, i) => {
      f.setVisible(i < this.n.feixes);
      if (i < this.n.feixes) f.setFrame(q).setPosition(x, y).setRotation(this.angulo + (i / this.n.feixes) * Math.PI * 2).setScale(this.comprimento / 200, 1);
    });
    this.sol.setVisible(true).setFrame(q).setPosition(x, y - 24).setScale(0.6 + this.medidor() * 0.5);
  }
}
