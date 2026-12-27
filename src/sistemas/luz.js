import { ACESOS, DEITADOS, LUZ, LUZ_DO_ANDAR } from '../dados/luz.js';
import { SOMBRAS } from '../arte/luz.js';
import { caixaDe } from './restos.js';
import { TELA } from './tela.js';

const prender = (v, m) => Math.max(-m, Math.min(m, v));

/** Qual das sombras prontas serve para esta largura. */
export const porteDaSombra = (larga) => { const i = SOMBRAS.findIndex((l) => l >= larga); return i < 0 ? SOMBRAS.length - 1 : i; };

/** A luz em volta de você, o escuro nas bordas e a sombra de cada um no chão. Só desenha. */
export class Luz {
  constructor(cena) {
    this.cena = cena;
    const { MULTIPLY, ADD } = Phaser.BlendModes;
    const escuro = (camada, alfa) => cena.add.image(0, 0, 'luz_escuro').setScrollFactor(0).setDepth(camada).setBlendMode(MULTIPLY).setAlpha(alfa);
    this.escuros = [escuro(LUZ.camada, 1), escuro(LUZ.corpos, LUZ.parteDosCorpos)];
    this.halo = cena.add.image(0, 0, 'luz_redonda').setDepth(LUZ.halo.camada).setBlendMode(ADD).setAlpha(LUZ.halo.forca).setScale(2.3, 1.7);
    this.pes = []; // as sombras da horda, criadas conforme ela cresce
    this.emUso = 0;
    this.medidas = new Map(); // tipo do inimigo → largura do corpo e altura dos pés
    this.doChao = cena.cenario.enfeites.map(() => cena.add.image(0, 0, 'sombra_no_chao', 0).setDepth(-5.5).setAlpha(LUZ.sombra.forca).setVisible(false));
    this.acesos = Array.from({ length: LUZ.aceso.maximo }, () => cena.add.image(0, 0, 'luz_redonda').setDepth(LUZ.aceso.camada).setBlendMode(ADD).setScale(LUZ.aceso.escala).setVisible(false));
    this.andar = this.coluna = this.linha = this.versao = null;
  }

  desenhar(tempo) {
    const { cena: { jogador, cameras: { main } } } = this;
    const { width, height } = TELA;
    const x = width / 2 + prender(Math.round(jogador.x) - main.scrollX - width / 2, LUZ.folga);
    const y = height / 2 + prender(Math.round(jogador.y) - main.scrollY - height / 2, LUZ.folga);
    for (const e of this.escuros) e.setPosition(x, y);
    this.halo.setPosition(Math.round(jogador.x), Math.round(jogador.y));
    this.arrumarChao();
    this.acesos.forEach((a, i) => { if (a.visible) a.setAlpha(LUZ.aceso.forca * (0.88 + Math.sin(tempo * 2.6 + i * 1.9) * 0.12)); });
    this.sombrear();
  }

  /** Os enfeites só mudam quando a tela anda uma casa. */
  arrumarChao() {
    const { cena: { cenario } } = this;
    if (cenario.andar === this.andar && cenario.coluna === this.coluna && cenario.linha === this.linha && cenario.versao === this.versao) return;
    if (cenario.andar !== this.andar) {
      const { borda, halo } = LUZ_DO_ANDAR[cenario.andar] ?? LUZ_DO_ANDAR.masmorra;
      for (const e of this.escuros) e.setTint(borda);
      this.halo.setTint(halo);
    }
    this.andar = cenario.andar; this.coluna = cenario.coluna; this.linha = cenario.linha; this.versao = cenario.versao;
    let n = 0;
    cenario.enfeites.forEach((e, i) => {
      const nome = String(e.frame.name).replace('chao_', '');
      const de = this.doChao[i];
      de.setVisible(e.visible && !DEITADOS.has(nome));
      if (de.visible) de.setFrame(porteDaSombra(caixaDe(e.frame).l)).setPosition(e.x + 2, e.y - 2);
      if (e.visible && ACESOS[nome] && n < this.acesos.length) this.acesos[n++].setTint(ACESOS[nome]).setPosition(e.x, e.y - 8).setVisible(true);
    });
    for (; n < this.acesos.length; n++) this.acesos[n].setVisible(false);
  }

  /** O corpo do primeiro quadro vale para todos: a sombra não treme com o passo. */
  medir(e) {
    let m = this.medidas.get(e.tipo);
    if (!m) {
      const { sprite: s } = e;
      const nome = e.visual?.quadros[0];
      const quadro = nome && s.texture.has(nome) ? s.texture.get(nome) : s.frame;
      const c = caixaDe(quadro);
      m = { larga: c.l, pes: c.y + c.a - c.A * s.originY, propria: Boolean(e.tipo.chefe) }; // cada guardião já cuida da sua, pintada ou solta no chão
      this.medidas.set(e.tipo, m);
    }
    return m;
  }

  sombrear() {
    const { cena, pes: sombras } = this;
    const { camada, forca, maximo, parte, abaixo } = LUZ.sombra;
    let n = 0;
    for (const e of cena.horda.vivos) {
      if (n >= maximo) break;
      if (!e.vivo || !e.sprite.visible) continue;
      const m = this.medir(e);
      if (m.propria) continue;
      const longe = 1 / (1 + e.altura / 60); // quem está no alto faz sombra menor e mais fraca
      const s = sombras[n] ??= cena.add.image(0, 0, 'sombra_no_chao', 0).setDepth(camada);
      n++;
      const pes = Math.max(m.pes * e.escala - e.sobe - 4, e.raio + abaixo);
      s.setFrame(porteDaSombra(m.larga * parte * e.escala * longe)).setPosition(Math.round(e.x) + 2, Math.round(e.y + pes)).setAlpha(forca * longe * e.sprite.alpha).setVisible(true);
    }
    for (let i = n; i < this.emUso; i++) sombras[i].setVisible(false);
    this.emUso = n;
  }
}
