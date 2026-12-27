import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';

/** Cúpula fixa: quem está dentro fica lento e recebe só golpes críticos. */
export class Recinto extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.falta = 0;
    this.x = 0;
    this.y = 0;
    this.sprite = cena.add.image(0, 0, 'recinto', 0).setDepth(3).setVisible(false);
    this.borda = cena.add.image(0, 0, 'recinto', 4).setDepth(16).setVisible(false);
  }

  pode() { return this.falta <= 0; }

  dentro(e) { return this.falta > 0 && Math.hypot(e.x - this.x, e.y - this.y) <= this.dados.raio + e.raio; }

  ativar() {
    const { jogador, efeitos } = this.cena;
    this.falta = this.dados.duracao;
    this.x = jogador.x;
    this.y = jogador.y;
    jogador.conjurar(0.3);
    efeitos.anim('anel_luz', 6, this.x, this.y, { escala: 3, duracao: 0.4, camada: 16 });
    efeitos.tremer(3, 220);
    tocar('recinto');
  }

  avancar(dt) {
    super.avancar(dt);
    if (this.falta <= 0) return;
    this.falta -= dt;
    if (this.falta <= 0) this.cena.efeitos.luz.explode(20, this.x, this.y);
  }

  ritmoDe(e) { return this.dentro(e) ? (e.tipo.chefe ? this.dados.lentidaoDoChefe : this.dados.lentidao) : 1; }

  critico(e) { return this.dentro(e); }

  desenhar(tempo) {
    const visivel = this.falta > 0 && (this.falta > 1 || Math.floor(tempo * 10) % 2 === 0);
    const q = Math.floor(tempo * 6) % 4;
    const abre = Math.min(1, (this.dados.duracao - this.falta) * 6);
    this.sprite.setVisible(visivel).setFrame(q).setPosition(Math.round(this.x), Math.round(this.y)).setScale(abre).setAlpha(0.8);
    this.borda.setVisible(visivel).setFrame(4 + q).setPosition(Math.round(this.x), Math.round(this.y)).setScale(abre);
  }
}
