import { Evento } from './Evento.js';

/** Horda mais rápida e numerosa, que deixa mais energia. Os números ficam em dados/eventos.js. */
export class LuaVermelha extends Evento {
  constructor(cena, dados) {
    super(cena, dados);
    this.vinheta = this.bordas('vinheta_escura');
    this.forca = 0;
  }

  get sombraLonga() { return this.forca; }

  desenhar(_tempo, forca) {
    this.forca = Math.round(forca * 20) / 20;
    this.vinheta.setAlpha(forca * 0.55);
  }
}
