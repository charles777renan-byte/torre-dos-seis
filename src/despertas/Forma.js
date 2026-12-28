import { DESPERTAS } from '../dados/despertas.js';

/** O que toda forma desperta tem: os dados dela e um jeito só de ferir, com o peso da forma. */
export const forma = (Base, id) => class extends Base {
  get forma() { return DESPERTAS[id]; }

  /** "dano" já com os números do nível; aqui entram os seus atributos e o peso da forma. */
  ferir(e, dano, atributos, x, y, empurrao = 0) {
    const { forca, noChefe } = DESPERTAS[id];
    this.cena.danificar(e, dano * atributos.dano * forca * (e.tipo.chefe ? noChefe : 1), id, x, y, empurrao);
  }
};
