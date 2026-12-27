import { EFEITOS } from '../dados/equipamentos.js';

/** Base das peças com efeito grande. Cada uma só existe se você a veste. Quem guarda e avisa é Dons. */
export class PecaRara {
  constructor(cena, dons, id) {
    this.cena = cena;
    this.dons = dons;
    this.id = id;
    this.d = EFEITOS[id];
    this.alvos = [];
    this.guardar = (e) => { if (e.vivo && !e.intocavel) this.alvos.push(e); };
  }

  /** { forca, segunda } da peça agora: a Mítica cresce com os guardiões. */
  get dom() { return this.dons.efeitos[this.id]; }
  /** Cada Única tem uma fusão que combina com ela. */
  get combina() { return Boolean(this.cena.estado.poderes[this.d.fusao]); }
  get dano() { return this.dons.dano(this.id); }

  imagem(textura, camada, quadro = 0) { return this.cena.add.image(0, 0, textura, quadro).setDepth(camada).setVisible(false); }

  juntar(busca) { this.alvos.length = 0; busca(this.guardar); return this.alvos; }

  /** Primeiro anota, depois fere: ferir pode começar outra busca na horda. */
  ferir(busca, dano, x, y, empurrao = 0, serve = null) {
    for (const e of this.juntar(busca)) if (!serve || serve(e)) this.cena.danificar(e, dano, `peca_${this.id}`, x, y, empurrao);
    this.alvos.length = 0;
  }

  noInstante() {}
  aoAbater() {}
  aoSofrer() {}
  aoSubirDeNivel() {}
  atropela() { return false; }
  avancar() {}
  limpar() {}
  desenhar() {}
}
