import { BEIRA, TELA } from '../sistemas/tela.js';

/** Base dos eventos do mundo. Cuida das imagens para que nada sobre na tela. */
export class Evento {
  constructor(cena, dados) {
    this.cena = cena;
    this.dados = dados;
    this.imagens = [];
  }

  guardar(objeto) { this.imagens.push(objeto); return objeto; }

  /** Camada que cobre a tela inteira e se repete: neve, chuva. */
  clima(textura, camada) {
    const { width, height } = TELA;
    return this.guardar(this.cena.add.tileSprite(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, textura).setOrigin(0).setScrollFactor(0).setDepth(camada));
  }

  bordas(textura) { return this.guardar(this.cena.add.image(0, 0, textura).setOrigin(0).setScrollFactor(0).setDepth(26)); }

  get sombraLonga() { return 0; }

  /** Começa de verdade, depois do aviso. */
  ativar() {}

  avancar(_dt) {}

  /** Ajusta um inimigo que acaba de surgir. */
  aoSurgir(_e) {}

  /** O chão que o próprio evento põe neste ponto: 'gelo' ou null. Quem pergunta é o Chao. */
  chaoEm(_x, _y) { return null; }

  /** Pontos que a interface aponta quando saem da tela. */
  alvos() { return []; }

  terminar() {}

  /** forca: 0 a 1, acompanha a entrada e a saída. */
  desenhar(_tempo, _forca) {}

  destruir() { for (const i of this.imagens) i.destroy(); }
}
