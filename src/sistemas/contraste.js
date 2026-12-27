import { CONTRASTE, MODOS_DE_CONTRASTE } from '../dados/contraste.js';
import { mudarOpcao, opcoes } from './opcoes.js';
import { BEIRA, TELA } from './tela.js';

const LADOS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const VIVO = 3;
const CHEFES = 3; // quantos chefes ganham contorno ao mesmo tempo

/** De 0 a 1: quanto a tela está cheia. */
export const enchimento = (inimigos, magias, c = CONTRASTE) => Math.max(0, Math.min(1, (inimigos + magias * c.magia - c.comeca) / (c.cheia - c.comeca)));

/** Para onde a força do contraste deve ir, no modo escolhido. */
export const alvoDoContraste = (modo, cheia) => (modo === 0 ? 0 : modo === 2 ? 1 : cheia);

/** Só muda o desenho: nenhuma regra da luta passa por aqui. */
export class Contraste {
  constructor(cena) {
    this.cena = cena;
    this.forca = 0;
    this.porBaixo = false; // no modo Vivo, com a tela cheia
    this.magias = 0; // magias à vista por cima da horda
    this.recado = '';
    this.falta = 0;
    const { veu, camada } = CONTRASTE;
    this.veu = cena.add.rectangle(-BEIRA, -BEIRA, TELA.width + BEIRA * 2, TELA.height + BEIRA * 2, veu.cor).setOrigin(0).setScrollFactor(0).setDepth(veu.camada).setVisible(false);
    this.frente = cena.add.layer().setDepth(camada).setVisible(false);
    this.filtro = this.frente.enableFilters().filters?.internal.addColorMatrix() ?? null; // sem placa de vídeo não há filtro
    this.linhas = Array.from({ length: CHEFES + 1 }, () => LADOS.map(() => cena.add.image(0, 0, 'arte', 'ponto').setTintMode(Phaser.TintModes.FILL).setVisible(false)));
  }

  get modo() { return opcoes.contraste; }

  /** Passa para o próximo modo e conta qual é. */
  alternar() {
    mudarOpcao('contraste', (this.modo + 1) % MODOS_DE_CONTRASTE.length);
    this.recado = MODOS_DE_CONTRASTE[this.modo].recado;
    this.falta = CONTRASTE.recado;
  }

  avancar(dt) {
    if (this.recado && ((this.falta -= dt) <= 0 || this.recado !== MODOS_DE_CONTRASTE[this.modo].recado)) this.recado = ''; // mudou nas Opções: o aviso ficou velho
    const { jogador, horda, efeitos } = this.cena;
    let n = 0;
    for (const e of horda.vivos) if (e.vivo && Math.abs(e.x - jogador.x) < 330 && Math.abs(e.y - jogador.y) < 190) n++;
    const alvo = alvoDoContraste(this.modo, enchimento(n, this.magias));
    const passo = (alvo > this.forca ? CONTRASTE.sobe : CONTRASTE.desce) * dt;
    this.forca += Math.max(-passo, Math.min(passo, alvo - this.forca));
    if (!this.modo) this.forca = 0;
    this.porBaixo = this.modo === VIVO && this.forca > (this.porBaixo ? CONTRASTE.vivo.sai : CONTRASTE.vivo.entra);
    efeitos.apertado = this.forca >= CONTRASTE.aperto;
  }

  desenhar() {
    const ligado = this.modo > 0;
    const { veu, magias, magiasForte } = CONTRASTE;
    const forte = this.modo === 2;
    this.veu.setVisible(ligado).setAlpha(veu.sempre + ((forte ? veu.forte : veu.cheia) - veu.sempre) * this.forca);
    this.separar(ligado);
    this.frente.setVisible(ligado).setDepth(this.porBaixo ? CONTRASTE.vivo.camada : CONTRASTE.camada);
    if (this.filtro && this.modo === VIVO) {
      const { miolo, claro } = CONTRASTE.vivo;
      const l = claro * this.forca; // o que é claro ganha de volta o que o miolo perde
      this.filtro.setActive(this.porBaixo);
      this.filtro.colorMatrix.set([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, l, l, l, 1 - (1 - miolo) * this.forca, 0]);
    } else if (this.filtro) {
      const f = 1 - (1 - (forte ? magiasForte : magias)) * this.forca;
      this.filtro.setActive(ligado && f < 0.995); // com a tela vazia, as magias saem direto, sem custo
      this.filtro.colorMatrix.set([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, f, 0]);
    }
    this.contornar(ligado);
  }

  /** As magias que passam por cima da horda vão para uma camada só. Desligado, tudo volta ao lugar. */
  separar(ligado) {
    const { cena: { children }, frente, porBaixo } = this; // "porCima": o que conta algo de um inimigo e não pode sumir debaixo dele
    const { de, ate } = CONTRASTE;
    const vao = [];
    const voltam = [];
    this.magias = 0;
    if (ligado) for (const o of children.list) if (o.depth >= de && o.depth < ate && o !== frente && !(porBaixo && o.porCima)) vao.push(o);
    for (const o of frente.list) {
      if (!ligado || o.depth < de || o.depth >= ate || (porBaixo && o.porCima)) voltam.push(o);
      else if (o.visible && o.type === 'Image') this.magias++;
    }
    for (const o of vao) frente.add(o);
    for (const o of voltam) children.add(o);
  }

  contornar(ligado) {
    const { cena: { jogador, horda }, linhas } = this;
    const { linha } = CONTRASTE;
    let vez = 0;
    if (ligado) {
      const forca = linha.sempre + (1 - linha.sempre) * this.forca;
      this.tracar(linhas[vez++], jogador.sprite, linha.heroi, forca);
      for (const e of horda.vivos) if (e.vivo && e.tipo.chefe && vez <= CHEFES) this.tracar(linhas[vez++], e.sprite, linha.chefe, forca);
    }
    for (; vez <= CHEFES; vez++) for (const l of linhas[vez]) l.setVisible(false);
  }

  tracar(linha, s, cor, forca) {
    const { sombra } = s.frame.customData ?? {}; // a sombra no chão não ganha contorno: viraria uma mancha clara
    linha.forEach((l, i) => (sombra ? l.setTexture(s.texture.key, s.frame.name).setCrop(0, 0, s.frame.realWidth, sombra) : l.setTexture(s.texture.key, s.frame.name).setCrop()).setPosition(s.x + LADOS[i][0], s.y + LADOS[i][1]).setOrigin(s.originX, s.originY)
      .setScale(s.scaleX, s.scaleY).setFlip(s.flipX, s.flipY).setRotation(s.rotation).setDepth(s.depth - 0.0001).setTint(cor).setAlpha(forca * s.alpha).setVisible(s.visible));
  }
}
