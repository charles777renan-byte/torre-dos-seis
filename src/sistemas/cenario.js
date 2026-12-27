import { semente, prepararPisos, chaveDoPiso } from '../arte/pisos.js';
import { ENFEITES_DO_ANDAR } from '../arte/enfeites.js';
import { misturarCor } from './geometria.js';
import { BEIRA, TELA } from './tela.js';

const CELULA = 128;
const COLUNAS = 7;
const LINHAS = 5;
const NADA = '__WHITE'; // até o primeiro andar ser escolhido

/** Chão infinito: um piso que se repete e enfeites definidos pela posição. */
export class Cenario {
  constructor(cena) {
    this.cena = cena;
    const { width, height } = TELA;
    // Sobra BEIRA de cada lado: quando a câmera treme, nenhuma tira vazia aparece.
    this.piso = cena.add.tileSprite(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, NADA).setOrigin(0).setScrollFactor(0).setDepth(-10);
    // Piso do evento, que aparece por cima do comum conforme o evento se aproxima.
    this.outro = cena.add.tileSprite(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, NADA).setOrigin(0).setScrollFactor(0).setDepth(-9).setVisible(false);
    const n = COLUNAS * LINHAS * 2;
    this.sombras = Array.from({ length: n }, () => cena.add.image(0, 0, 'arte', 'chao_ossos').setOrigin(0.5, 1).setDepth(-6)
      .setTint(0x12060e).setTintMode(Phaser.TintModes.FILL).setAlpha(0.45).setVisible(false));
    this.enfeites = Array.from({ length: n }, () => cena.add.image(0, 0, 'arte', 'chao_ossos').setOrigin(0.5, 1).setDepth(-5));
    this.coluna = null;
    this.linha = null;
    this.sombra = 0;
  }

  mudarDeAndar(andar) {
    prepararPisos(this.cena, andar.id);
    this.andar = andar.id;
    this.sorteio = Math.imul(andar.numero, 83492791); // o mesmo lugar nunca se repete entre andares
    this.tipos = ENFEITES_DO_ANDAR[andar.id];
    this.piso.setTexture(chaveDoPiso(andar.id));
    this.coluna = null;
  }

  /** Veste o cenário do evento. forca vai de 0 (andar comum) a 1. */
  vestir(evento, corDosEnfeites, forca, sombraLonga = 0) {
    const piso = chaveDoPiso(this.andar, evento);
    this.outro.setVisible(forca > 0);
    if (forca > 0) {
      if (this.outro.texture.key !== piso) this.outro.setTexture(piso);
      this.outro.setAlpha(forca);
    }
    const cor = misturarCor(0xffffff, corDosEnfeites, forca);
    if (cor !== this.cor) { this.cor = cor; for (const e of this.enfeites) e.setTint(cor); }
    this.cena.chao?.vestir(cor);
    if (sombraLonga !== this.sombra) {
      this.sombra = sombraLonga;
      this.sombras.forEach((s, i) => s.setVisible(sombraLonga > 0 && this.enfeites[i].visible).setScale(1, 0.4 + sombraLonga * 1.9));
    }
  }

  atualizar(camera) {
    this.piso.setTilePosition(camera.scrollX - BEIRA, camera.scrollY - BEIRA);
    this.outro.setTilePosition(camera.scrollX - BEIRA, camera.scrollY - BEIRA);
    const { chao } = this.cena;
    this.cena.mare?.desenhar(camera);
    this.cena.esteiras?.desenhar(camera);
    chao?.desenhar(camera);
    const c = Math.floor(camera.scrollX / CELULA);
    const l = Math.floor(camera.scrollY / CELULA);
    // Quando a água do Degelo muda de lugar, os enfeites do caminho dela saem.
    if (c === this.coluna && l === this.linha && this.versao === chao?.versao) return;
    this.versao = chao?.versao;
    this.coluna = c;
    this.linha = l;
    let n = 0;
    for (let j = 0; j < LINHAS; j++) {
      for (let i = 0; i < COLUNAS; i++) {
        const cx = c + i;
        const cy = l + j;
        const r = semente(Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ this.sorteio);
        for (let k = 0; k < 2; k++) {
          const s = this.sombras[n];
          const e = this.enfeites[n++];
          const sorteado = r() < 0.6;
          const tipo = `chao_${this.tipos[Math.floor(r() * this.tipos.length)]}`;
          const x = cx * CELULA + Math.floor(r() * 112);
          const y = cy * CELULA + Math.floor(r() * 112);
          const espelhado = r() < 0.5;
          const visivel = sorteado && (chao?.cabeEnfeite(x, y) ?? true);
          e.setVisible(visivel).setFrame(tipo).setPosition(x, y).setFlipX(espelhado);
          s.setVisible(visivel && this.sombra > 0).setFrame(tipo).setPosition(x, y - 1).setFlipX(espelhado).setRotation(2.2);
        }
      }
    }
  }
}
