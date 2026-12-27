import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';

/** O mundo para. O dano feito nesse tempo se acumula e cai de uma vez no fim. */
export class TempoParado extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.falta = 0;
    const { width, height } = TELA;
    this.veu = cena.add.rectangle(0, 0, width, height, 0x2a3070, 0.5).setOrigin(0).setScrollFactor(0).setDepth(17).setVisible(false);
  }

  get mundoParado() { return this.falta > 0; }

  get chefeParado() { return this.falta > this.dados.duracao - this.dados.duracaoNoChefe; }

  pode() { return this.falta <= 0; }

  ativar() {
    const { jogador, efeitos } = this.cena;
    this.falta = this.dados.duracao;
    jogador.conjurar(0.2);
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 3.4, duracao: 0.35, camada: 19 });
    tocar('pausa');
  }

  avancar(dt) {
    super.avancar(dt);
    if (this.falta <= 0 || (this.falta -= dt) > 0) return;
    const { cena } = this;
    this.falta = 0;
    tocar('pausaFim');
    cena.efeitos.tremer(4, 260);
    let golpes = 0;
    for (const e of cena.horda.vivos) {
      if (!e.vivo || !e.acumulado) continue;
      const dano = e.acumulado;
      e.acumulado = 0;
      if (golpes++ < 24) cena.efeitos.anim('corte_trovao', 5, e.x, e.y, { escala: 0.8, angulo: Math.random() * 6, duracao: 0.2, camada: 14 });
      cena.descontar(e, dano);
    }
  }

  destruir() { this.veu.destroy(); }

  desenhar() { this.veu.setVisible(this.falta > 0); }
}
