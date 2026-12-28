import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Vento + Sombra: um buraco suga a horda e implode. Mortos dentro dele aumentam a implosão. */
export class BocaDoVazio extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.vida = 0;
    this.mortos = 0;
    this.raio = 0;
    this.tique = 0;
    this.x = 0;
    this.y = 0;
    this.succao = this.imagem('succao', 0, 4).setTint(0x9affe0).setAlpha(0.7);
    this.boca = this.imagem('vazio', 0, 9.5);
  }

  medidor() { return this.vida > 0 ? this.mortos / this.dados.limiteDeMortos : 0; }

  aoAbater(e) {
    if (this.vida > 0 && Math.hypot(e.x - this.x, e.y - this.y) <= this.raio) this.mortos = Math.min(this.dados.limiteDeMortos, this.mortos + 1);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    if (this.vida <= 0) {
      this.espera -= dt;
      const alvo = this.espera <= 0 ? horda.maisDenso(jogador.x, jogador.y, dados.alcance) : null;
      if (!alvo) return;
      // Nunca abre em cima de Asahi, para não puxar a horda até ela.
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      const d = Math.max(72, Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y));
      Object.assign(this, { vida: dados.duracao, mortos: 0, tique: 0, x: jogador.x + Math.cos(a) * d, y: jogador.y + Math.sin(a) * d });
      tocar('vazio', { x: this.x, y: this.y });
    }
    this.raio = n.raio * atributos.area;
    this.vida -= dt;
    horda.noCirculo(this.x, this.y, this.raio, (e) => horda.puxar(e, this.x, this.y, dados.puxao, dt));
    if ((this.tique -= dt) <= 0) {
      this.tique += dados.ritmo;
      horda.noCirculo(this.x, this.y, this.raio * 0.65, (e) => cena.danificar(e, n.dano * atributos.dano, 'vazio', this.x, this.y, 0));
    }
    if (this.vida <= 0) this.implodir(n, atributos);
  }

  implodir(n, atributos) {
    const { cena, dados } = this;
    this.provar(this.mortos);
    const forca = 1 + this.mortos * dados.porMorto;
    const raio = this.raio * (0.85 + 0.25 * (this.mortos / dados.limiteDeMortos));
    this.espera = dados.recarga * atributos.recarga;
    cena.efeitos.anim('implosao', 7, this.x, this.y, { escala: raio / 60, duracao: 0.42, camada: 13 });
    cena.efeitos.sombras.explode(16, this.x, this.y);
    cena.efeitos.tremer(1.5 + forca, 200);
    tocar('implosao', { x: this.x, y: this.y });
    cena.horda.noCirculo(this.x, this.y, raio, (e) => cena.danificar(e, n.implosao * forca * atributos.dano, 'vazio', this.x, this.y, 150));
  }

  desenhar(tempo) {
    const ativo = this.vida > 0;
    const q = Math.floor(tempo * 14) % 4;
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const abre = Math.min(1, (this.dados.duracao - this.vida) * 5);
    this.boca.setVisible(ativo).setPosition(x, y).setFrame(q).setScale(abre * (1 + this.mortos * 0.03));
    this.succao.setVisible(ativo).setPosition(x, y).setFrame(3 - q).setScale(this.raio / 100);
  }
}
