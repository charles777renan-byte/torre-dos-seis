import { TEMPERA } from '../dados/lava.js';
import { tocar } from '../sistemas/som.js';

const PES = 6;
const OURO = 0xffd35c;
const ENTRE_BRASAS = 0.09;

/** Correr rente à lava enche três faíscas. Com as três cheias, seus golpes ferem mais por um tempo. */
export class Tempera {
  constructor(cena) {
    this.cena = cena;
    this.cheias = 0; // faíscas inteiras
    this.enche = 0; // de 0 a 1: a que está enchendo
    this.longe = 0; // segundos longe da beira
    this.resta = 0; // segundos que ela ainda fica acesa
    this.relogio = 0;
    this.brasa = 0;
    this.imagens = null;
    this.anel = null;
  }

  get acesa() { return this.resta > 0; }

  /** O quanto o dano cresce agora. */
  get forca() { return this.resta > 0 ? 1 + TEMPERA.dano : 1; }

  limpar() { this.cheias = 0; this.enche = 0; this.longe = 0; this.resta = 0; }

  /** Quem cai não leva as faíscas. */
  apagar() { this.limpar(); this.desenhar(0, 0); }

  avancar(dt) {
    const { mare, jogador } = this.cena;
    if (!mare?.ativa) { if (this.resta > 0 || this.cheias || this.enche) this.limpar(); return; }
    this.relogio += dt;
    if (this.resta > 0) this.resta -= dt;
    const y = jogador.y + PES;
    const rente = mare.beira(jogador.x, y) < TEMPERA.perto && !mare.emLava(jogador.x, y);
    if (rente) this.longe = 0; else this.longe += dt;
    if (rente && jogador.andado > 0) {
      this.enche += dt / TEMPERA.enche;
      if (this.enche >= 1) { this.enche -= 1; this.cheias++; tocar('temperaFaisca', { tom: 0.86 + 0.14 * this.cheias }); } // cada uma sobe um pouco: dá para contar sem olhar
      if (this.cheias >= TEMPERA.faiscas) this.acender();
    } else if (this.longe > TEMPERA.esfria) { // perde a de agora, depois uma a uma
      this.longe -= TEMPERA.esfria / 2;
      if (this.enche > 0) this.enche = 0; else if (this.cheias > 0) this.cheias--;
    }
  }

  acender() {
    const { cena } = this;
    this.cheias = 0;
    this.enche = 0;
    this.resta = TEMPERA.dura;
    cena.efeitos?.anim('anel_luz', 6, cena.jogador.x, cena.jogador.y + 4, { escala: 1.3, duracao: 0.35, camada: 9 });
    cena.dicas?.mostrar('tempera');
    tocar('temperaAcende');
  }

  /** As três faíscas giram nos seus pés e vão enchendo. Acesas, um anel de ouro diz quanto falta. */
  desenhar(x, y) {
    const algo = this.resta > 0 || this.cheias > 0 || this.enche > 0;
    if (!algo) { if (this.imagens?.[0].visible) for (const s of this.imagens) s.setVisible(false); this.anel?.setVisible(false); return; }
    const { cena } = this;
    this.imagens ??= Array.from({ length: TEMPERA.faiscas }, () => cena.add.image(0, 0, 'faisca_tempera', 0));
    this.anel ??= cena.add.graphics().setDepth(9.2);
    const acesa = this.resta > 0;
    const acaba = this.resta < 1.2 && Math.floor(this.relogio * 8) % 2;
    for (let i = 0; i < this.imagens.length; i++) {
      const a = this.relogio * (acesa ? 6 : 2.4) + (i / this.imagens.length) * Math.PI * 2;
      const quadro = acesa ? 5 : i < this.cheias ? 4 : i === this.cheias ? Math.floor(this.enche * 4) : 0;
      this.imagens[i].setVisible(!acesa || !acaba).setFrame(quadro).setPosition(Math.round(x + Math.cos(a) * 20), Math.round(y + 5 + Math.sin(a) * 8)).setDepth(Math.sin(a) < 0 ? 19.7 : 20.25);
    }
    this.anel.clear().setVisible(acesa);
    if (!acesa) return;
    this.anel.fillStyle(OURO, 0.14).fillEllipse(x, y + 8, 44, 20).lineStyle(2, OURO, acaba ? 0.4 : 1).strokeEllipse(x, y + 8, 44, 20);
    if (this.relogio >= this.brasa) { this.brasa = this.relogio + ENTRE_BRASAS; cena.efeitos.fogo?.explode(1, x + Math.cos(this.relogio * 9) * 14, y + 6); }
  }
}
