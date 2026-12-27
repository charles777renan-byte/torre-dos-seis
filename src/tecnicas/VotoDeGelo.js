import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const CRISTAIS = 5;

/** Setsu: um voto de não esquivar. Enquanto ele dura, tudo bate mais forte; quebrá-lo congela quem está em volta. */
export class VotoDeGelo extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.voto = 0; // de 0 a 1
    this.solta = null;
    this.cristais = Array.from({ length: CRISTAIS }, () => this.imagem('cristal_voto', 0, 20.5));
  }

  medidor() { return this.voto; }

  reforco() { return (this.voto * this.n.reforco) / 100; }

  aoEsquivar(x, y) {
    if (this.voto < this.dados.minimo) return;
    this.solta = { x, y, voto: this.voto };
    this.voto *= this.final ? this.dados.final.fica : 0;
  }

  agir(dt, n, atributos) {
    if (this.solta) { this.quebrar(this.solta, n, atributos); this.solta = null; }
    const antes = this.voto;
    this.voto = Math.min(1, this.voto + dt / n.enche);
    if (antes < 1 && this.voto >= 1) tocar('votoCheio');
  }

  quebrar({ x, y, voto }, n, atributos) {
    const { cena } = this;
    const raio = n.raio * (0.6 + 0.4 * voto) * atributos.area;
    const dano = n.dano * voto * atributos.dano;
    cena.horda.noCirculo(x, y, raio, (e) => {
      cena.horda.prender(e, n.trava * voto, dano * 0.25, 'voto');
      cena.danificar(e, dano, 'voto', x, y, 0);
    });
    cena.efeitos.anim('voto_quebra', 7, x, y, { escala: raio / 64, duracao: 0.42, camada: 12 });
    cena.efeitos.tremer(1 + 2 * voto, 160);
    tocar('votoQuebra');
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    const cheio = this.voto >= 1;
    const quantos = Math.floor(this.voto * CRISTAIS + 0.001);
    this.cristais.forEach((c, i) => {
      c.setVisible(i < quantos);
      if (i >= quantos) return;
      const a = tempo * (cheio ? 2.6 : 1.5) + (i * Math.PI * 2) / CRISTAIS;
      c.setPosition(Math.round(x + Math.cos(a) * 20), Math.round(y - 5 + Math.sin(a) * 10)).setFrame(cheio && Math.floor(tempo * 7 + i) % 5 === 0 ? 1 : 0).setDepth(Math.sin(a) < 0 ? 19.3 : 20.5);
    });
  }
}
