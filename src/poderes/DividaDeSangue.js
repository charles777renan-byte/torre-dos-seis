import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Sangue + Tempo: por 4 segundos nenhum golpe custa vida. Depois vem a conta, para os dois lados. */
export class DividaDeSangue extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 1;
    this.falta = 0;
    this.golpe = 0;
    this.devendo = 0;
    this.selo = this.imagem('relogio', 0, 3.7).setTint(0xff7890);
    this.capa = this.imagem('furia', 0, 9.3);
  }

  medidor() { return this.falta > 0 ? this.falta / this.dados.dura : Math.max(0, 1 - Math.max(0, this.espera) / this.dados.recarga); }

  amortecer(dano) {
    if (this.falta <= 0 || dano <= 0) return dano;
    this.devendo += dano;
    this.cena.efeitos.luz.explode(6, this.cena.jogador.x, this.cena.jogador.y);
    tocar('dividaSegura');
    return 0;
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.espera -= dt;
    if (this.falta <= 0) {
      if (this.espera > 0 || !horda.maisProximos(jogador.x, jogador.y, n.raio, 1).length) return;
      Object.assign(this, { falta: dados.dura, devendo: 0, golpe: 0, espera: dados.recarga * atributos.recarga + dados.dura });
      efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 1.6, duracao: 0.35, camada: 19, seguir: jogador });
      tocar('divida');
    }
    if ((this.golpe -= dt) <= 0) {
      this.golpe = dados.ritmo * atributos.recarga;
      horda.noCirculo(jogador.x, jogador.y, dados.raioAura * atributos.area, (e) => cena.danificar(e, n.aura * atributos.dano, 'divida', jogador.x, jogador.y, 0));
    }
    if ((this.falta -= dt) <= 0) this.cobrar(n, atributos);
  }

  /** Asahi paga metade do que segurou, sem morrer disso; a horda paga o dobro, com juros. */
  cobrar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    const raio = n.raio * atributos.area;
    const dano = (n.dano + this.devendo * dados.dobro * dados.juros) * atributos.dano;
    this.falta = 0;
    cena.pagarVida(this.devendo * dados.paga, 0.05);
    efeitos.anim('furia', 6, jogador.x, jogador.y, { escala: raio / 82, duracao: 0.42, camada: 13 });
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: raio / 47, duracao: 0.4, camada: 13.1 });
    efeitos.tremer(this.devendo > 0 ? 4 : 2, 220);
    tocar('dividaCobra');
    horda.noCirculo(jogador.x, jogador.y, raio, (e) => cena.danificar(e, dano, 'divida', jogador.x, jogador.y, 170));
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    const ha = this.falta > 0;
    const escala = (this.dados.raioAura * (this.areaMinha ?? this.cena.atuais.area)) / 80;
    this.selo.setVisible(ha);
    this.capa.setVisible(ha);
    if (!ha) return;
    const pisca = this.falta < 1 && Math.floor(tempo * 12) % 2 ? 0.4 : 0.9;
    this.selo.setPosition(Math.round(x), Math.round(y)).setScale(escala).setAlpha(pisca).setRotation(tempo * 0.8);
    this.capa.setPosition(Math.round(x), Math.round(y)).setScale(escala * 0.98).setFrame(3 + (Math.floor(tempo * 9) % 2)).setAlpha(pisca * 0.5);
  }
}
