import { gerarTexturas } from '../arte/gerar.js';
import { familiasDoAndar } from '../arte/sobDemanda.js';
import { ANDARES } from '../dados/andares/index.js';
import { lerSubida } from '../sistemas/subida.js';

/** As famílias do andar em que a subida guardada parou: se a pessoa continuar, são as primeiras de que se vai precisar. */
function primeiras() {
  const andar = lerSubida()?.ponto?.estado.andar;
  return andar ? familiasDoAndar(ANDARES[(andar - 1) % ANDARES.length]) : [];
}

export class Inicio extends Phaser.Scene {
  constructor() { super('Inicio'); }

  create() {
    gerarTexturas(this, primeiras());
    this.scene.start('Titulo');
  }
}
