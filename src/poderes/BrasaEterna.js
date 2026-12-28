import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { fundo } = CONTRASTE;

/** Fogo + Tempo: o chão que queimou lembra, e queima de novo, cada vez mais forte. */
export class BrasaEterna extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.brasas = Array.from({ length: 12 }, () => ({ chao: this.imagem('brasas_chao', 0, 3.8), hora: this.imagem('mostrador', 0, 3.9), vezes: 0, t: 0, x: 0, y: 0 }));
  }

  medidor() { return this.brasas.filter((b) => b.vezes > 0).length / this.brasas.length; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    if ((this.espera -= dt) <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, n.raio);
      if (alvo) {
        this.espera = dados.recarga * atributos.recarga;
        const { x, y } = alvo;
        this.queimar(x, y, 0, n, atributos);
        const b = this.brasas.find((q) => q.vezes <= 0);
        if (b) Object.assign(b, { x, y, vezes: n.vezes, feitas: 0, t: dados.intervalo });
      }
    }
    for (const b of this.brasas) {
      if (b.vezes <= 0 || (b.t -= dt) > 0) continue;
      b.vezes--;
      b.feitas++;
      b.t = dados.intervalo;
      this.queimar(b.x, b.y, b.feitas, n, atributos);
    }
  }

  queimar(x, y, feitas, n, atributos) {
    const { cena, dados } = this;
    const raio = n.raio * atributos.area * (1 + feitas * 0.15);
    const forca = (1 + feitas * dados.cresce) * atributos.dano;
    cena.efeitos.anim('flor_brasa', 7, x, y, { escala: raio / 50, duracao: 0.46, camada: fundo });
    cena.efeitos.fogo.explode(6, x, y);
    if (feitas) cena.efeitos.tremer(1.5, 90);
    tocar(feitas ? 'brasaVolta' : 'brasaEterna', { x, y });
    let pegos = 0;
    cena.horda.noCirculo(x, y, raio, (e) => {
      pegos++;
      cena.horda.queimar(e, dados.tempoQueima, dados.queima * forca, 'brasaEterna');
      cena.danificar(e, n.dano * forca, 'brasaEterna', x, y, 60);
    });
    if (feitas) this.provar(pegos);
  }

  desenhar(tempo) {
    const area = this.areaMinha ?? this.cena.atuais.area;
    for (const b of this.brasas) {
      const ha = b.vezes > 0;
      b.chao.setVisible(ha);
      b.hora.setVisible(ha);
      if (!ha) continue;
      // O mostrador fecha conforme a hora chega.
      const escala = area * (1 + b.feitas * 0.15);
      b.chao.setFrame(Math.floor(tempo * 6 + Math.abs(b.x)) % 4).setPosition(Math.round(b.x), Math.round(b.y)).setScale(escala).setAlpha(b.t < 0.6 ? 1 : 0.5);
      b.hora.setFrame(Math.min(7, Math.floor((1 - b.t / this.dados.intervalo) * 8))).setPosition(Math.round(b.x), Math.round(b.y)).setScale(escala);
    }
  }
}
