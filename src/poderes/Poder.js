/** Base de poderes e fusões: cuida das imagens para que nada fique na tela ao fundir. */
export class Poder {
  constructor(cena, dados) {
    this.cena = cena;
    this.dados = dados;
    this.imagens = [];
    this.relogio = 0;
    this.apice = false; // no último nível, a magia ganha formas a mais; a cena avisa a cada quadro
    this.caminho = null; // a versão escolhida no nível 3, ou null; a cena avisa a cada quadro
    this.marcas = new Map();
  }

  imagem(textura, quadro, camada) {
    const i = this.cena.add.image(0, 0, textura, quadro).setDepth(camada).setVisible(false);
    this.imagens.push(i);
    return i;
  }

  /** Uma tela para traços desenhados à mão. O poder a limpa e pinta a cada quadro. */
  risco(camada) {
    const g = this.cena.add.graphics().setDepth(camada);
    this.imagens.push(g);
    return g;
  }

  /** Verdadeiro se este poder pode ferir o inimigo de novo; marca o intervalo de proteção. */
  pode(e, intervalo) {
    if ((this.marcas.get(e) ?? 0) > this.relogio) return false;
    this.marcas.set(e, this.relogio + intervalo);
    return true;
  }

  /** Anota na prova desta fusão; ver dados/despertas.js. */
  provar(quanto) { this.cena.provar?.(this.id, quanto); }

  /** De 0 a 1: preenche a barrinha sob o ícone. null esconde a barra. */
  medidor() { return null; }

  /** Bônus de velocidade dado a Asahi. */
  velocidade() { return 0; }

  /** Bônus de dano dado a tudo o que o herói faz. 0.1 é +10%. */
  reforco() { return 0; }

  /** Quanto este poder acelera todos os outros. 0.1 é 10% mais rápido. */
  pressa() { return 0; }

  /** Quem luta acabou de esquivar, partindo de (x, y). */
  aoEsquivar(_x, _y) {}

  /** Um golpe chegou, com a força crua dele. "evitado" diz que a esquiva o deixou passar; aí o aviso se repete a cada quadro. */
  aoReceberGolpe(_dano, _evitado) {}

  /** Um golpe vai acertar Asahi: devolve o dano que ainda passa. */
  amortecer(dano) { return dano; }

  /** Avisado a cada inimigo derrotado, por qualquer poder. "fonte" é quem deu o último golpe. */
  aoAbater(_inimigo, _fonte) {}

  /** Avisado a cada golpe que feriu, de qualquer fonte. "dano" é o que saiu mesmo da vida. Repetições não avisam. */
  aoFerir(_inimigo, _dano, _fonte) {}

  /** Asahi perdeu vida, por golpe ou por magia que cobra sangue. */
  aoPerderVida(_pontos) {}

  /** Asahi se curou: "entrou" foi para a vida; "sobrou" não coube. */
  aoCurar(_entrou, _sobrou) {}

  /** Verdadeiro para poderes que só rendem com Asahi parada. O robô de teste passa a parar mais. */
  get pedeParada() { return false; }

  /** Pontos do chão que valem a pena pisar. O robô de teste vai até eles. */
  atrativos() { return []; }

  desenhar(_tempo) {}

  destruir() {
    for (const i of this.imagens) i.destroy();
  }
}
