/**
 * Grade espacial: guarda índices por célula para achar vizinhos sem comparar
 * todos com todos. Não aloca memória durante o jogo.
 */
export class Grade {
  constructor(celula, colunas, linhas, capacidade) {
    this.celula = celula;
    this.colunas = colunas;
    this.linhas = linhas;
    this.inicio = new Int32Array(colunas * linhas).fill(-1); // vazia desde o começo
    this.proximo = new Int32Array(capacidade);
    this.x0 = 0;
    this.y0 = 0;
  }

  /** Esvazia e centraliza a grade em (cx, cy). */
  limpar(cx, cy) {
    this.x0 = cx - (this.colunas * this.celula) / 2;
    this.y0 = cy - (this.linhas * this.celula) / 2;
    this.inicio.fill(-1);
  }

  coluna(x) {
    return Math.max(0, Math.min(this.colunas - 1, Math.floor((x - this.x0) / this.celula)));
  }

  linha(y) {
    return Math.max(0, Math.min(this.linhas - 1, Math.floor((y - this.y0) / this.celula)));
  }

  inserir(indice, x, y) {
    const c = this.linha(y) * this.colunas + this.coluna(x);
    this.proximo[indice] = this.inicio[c];
    this.inicio[c] = indice;
  }

  /** Preenche "saida" com os índices das células tocadas pelo círculo; devolve a quantidade. */
  consultar(x, y, raio, saida) {
    const c0 = this.coluna(x - raio);
    const c1 = this.coluna(x + raio);
    const l0 = this.linha(y - raio);
    const l1 = this.linha(y + raio);
    let n = 0;
    for (let l = l0; l <= l1; l++) {
      for (let c = c0; c <= c1; c++) {
        for (let i = this.inicio[l * this.colunas + c]; i !== -1; i = this.proximo[i]) saida[n++] = i;
      }
    }
    return n;
  }
}
