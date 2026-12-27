import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Raio + Sangue: o coração solta descargas, e bate mais rápido conforme a vida cai. */
export class Batimento extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.5;
    this.ritmo = 1;
    this.pulso = 0;
    this.coracao = this.imagem('coracao', 0, 21);
  }

  medidor() { return this.cena.ferida; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.pulso = Math.max(0, this.pulso - dt);
    if ((this.espera -= dt) > 0) return;
    const alvos = horda.maisProximos(jogador.x, jogador.y, n.alcance * atributos.area, n.alvos);
    if (!alvos.length) return;
    this.ritmo = (dados.calmo + (dados.aflito - dados.calmo) * cena.ferida) * atributos.recarga;
    this.espera = this.ritmo;
    this.pulso = 0.22;
    const { x, y } = jogador;
    efeitos.anim('anel_luz', 6, x, y, { escala: 0.7, duracao: 0.22, camada: 13, seguir: jogador });
    tocar('batimento');
    const faiscas = new Set();
    for (const e of alvos) {
      if (!e.vivo) continue;
      efeitos.raio(x, y - 8, e.x, e.y - 4, 0xff6478, 0.14);
      horda.noCirculo(e.x, e.y, dados.faisca * atributos.area, (v) => { if (v !== e) faiscas.add(v); });
      horda.prender(e, dados.trava);
      cena.danificar(e, n.dano * atributos.dano, 'batimento', x, y, 60);
    }
    // A descarga passa para quem está colado, uma vez por batida.
    for (const e of faiscas) if (!alvos.includes(e)) cena.danificar(e, n.dano * dados.forcaDaFaisca * atributos.dano, 'batimento', x, y, 0);
  }

  desenhar() {
    const { x, y } = this.cena.jogador;
    this.coracao.setVisible(true).setFrame(this.pulso > 0.14 ? 2 : this.pulso > 0 ? 1 : 0).setPosition(Math.round(x), Math.round(y) - 34);
  }
}
