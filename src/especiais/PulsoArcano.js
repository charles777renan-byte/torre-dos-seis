import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';

/** Onda de magia que fere, empurra e apaga projéteis. */
export class PulsoArcano extends Especial {
  ativar() {
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    this.onda = { x: jogador.x, y: jogador.y, t: 0, feridos: new Set() };
    jogador.conjurar(dados.invulneravel);
    efeitos.ondaDeMagia(jogador.x, jogador.y, dados.duracao);
    tocar('pulsoArcano');
  }

  avancar(dt) {
    super.avancar(dt);
    const { cena, dados, onda: o } = this;
    if (!o) return;
    o.t += dt;
    const raio = dados.raio * Math.min(1, o.t / dados.duracao);
    cena.projeteis.apagarNoCirculo(o.x, o.y, raio);
    const dano = (dados.dano + dados.danoPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano;
    cena.horda.noCirculo(o.x, o.y, raio, (e) => {
      if (o.feridos.has(e)) return;
      o.feridos.add(e);
      cena.danificar(e, dano, 'badalada', o.x, o.y, dados.empurrao);
    });
    if (o.t >= dados.duracao) this.onda = null;
  }
}
