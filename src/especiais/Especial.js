/** Base das habilidades da barra de espaço: usos, recarga e pontos de encaixe. */
export class Especial {
  constructor(cena, dados) {
    this.cena = cena;
    this.dados = dados;
    this.usos = dados.usos;
    this.recarga = 0;
  }

  /** De 0 a 1: quanto falta para o próximo uso. */
  get carga() { return this.usos >= this.dados.usos ? 1 : 1 - this.recarga / this.dados.recarga; }

  /** De 1 a 0: quanto resta para usar a segunda parte, ou 0 se não há. */
  get emVolta() { return 0; }

  /** De 1 a 0: quanto resta do efeito que está valendo, ou 0 se não há. */
  get emUso() { return 0; }

  /** Quantas vezes mais depressa as magias recarregam agora. */
  get pressa() { return 1; }

  /** Um golpe vai entrar. Devolve true se a habilidade o segurou. */
  aparar() { return false; }

  /** Com o Tempo Parado, tudo para, menos Asahi. */
  get mundoParado() { return false; }

  get chefeParado() { return false; }

  usar() {
    if (this.usos <= 0 || !this.pode()) return false;
    if (this.usos === this.dados.usos) this.recarga = this.dados.recarga;
    this.usos--;
    this.ativar();
    return true;
  }

  pode() { return true; }

  ativar() {}

  avancar(dt) {
    if (this.usos >= this.dados.usos || (this.recarga -= dt) > 0) return;
    this.usos++;
    this.recarga = this.dados.recarga;
  }

  /** Quanto da velocidade o inimigo mantém. */
  ritmoDe(_e) { return 1; }

  /** Verdadeiro se todo golpe neste inimigo é crítico. */
  critico(_e) { return false; }

  desenhar(_tempo) {}

  /** O andar mudou: o que apontava para um lugar perde o sentido. */
  aoTrocarDeAndar() {}

  /** Tira da tela o que a habilidade desenhou. */
  destruir() {}
}
