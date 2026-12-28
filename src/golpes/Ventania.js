import { Golpe } from './Golpe.js';
import { tocar } from '../sistemas/som.js';

/** Nagi: chutes que giram em volta do corpo. Correndo, o descanso entre as sequências encurta. */
export class Ventania extends Golpe {
  alcance(atributos) { return this.n.raio * atributos.area + 8; }

  get pecas() { return this.cena.dons?.doHeroi; }

  /** O Cajado Veleiro põe um chute a mais. */
  get quantas() { return this.n.chutes + this.cena.estado.equipamento.batidas; }

  pressa() { return this.cena.jogador.parada ? 1 : this.dados.correndo; }

  /** Surfando, os chutes seguem outro ritmo, e a sequência de sempre espera. */
  avancar(dt, atributos) {
    if (!this.pecas?.surfando) { super.avancar(dt, atributos); return; }
    this.evoluir();
    this.pecas.chutarSurfando(dt, this, atributos);
  }

  bater(batida, n, atributos, jogador) {
    const { cena, dados } = this;
    const raio = n.raio * atributos.area;
    const alvo = this.alvo(raio + 30);
    const angulo = alvo ? Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x) : 0;
    const x = jogador.x + Math.cos(angulo) * dados.adiante;
    const y = jogador.y + Math.sin(angulo) * dados.adiante;
    jogador.posar(batida % 2 ? 'golpe_2' : 'golpe_1', dados.intervalo + 0.04);
    const giro = { escala: raio / 60, angulo: angulo + batida * 2.1, espelhar: batida % 2 === 1 };
    if (this.pecas?.arco) cena.efeitos.anim(this.pecas.arco, 6, x, y, { ...giro, duracao: 0.24, seguir: jogador });
    this.riscar('giro_vento', x, y, giro);
    const ultimo = batida === this.quantas - 1;
    if (ultimo) {
      cena.efeitos.anim('estouro_vento', 6, x, y, { escala: raio / 42, duracao: 0.26 });
      cena.efeitos.coice(angulo, 2);
    }
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, this.forca(n.dano), dados.id, jogador.x, jogador.y, ultimo ? dados.empurrao * 1.8 : dados.empurrao * 0.4));
    tocar('chute', jogador);
  }
}
