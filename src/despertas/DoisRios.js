import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const VOLTA = Math.PI * 2;

/** Rio Circular desperto: dois rios em sentidos opostos, que de tempos em tempos transbordam. */
export class DoisRios extends forma(Poder, 'rio') {
  constructor(cena, dados) {
    super(cena, dados);
    this.golpe = 0.3;
    this.som = 0;
    this.cheia = this.forma.transborda;
    this.levados = new Map(); // inimigo → { serie, giro, fora }
    this.agua = this.imagem('rio', 0, 3.8);
    this.areia = this.imagem('rio_dourado', 0, 3.7);
    this.x = null;
    this.y = 0;
    this.raio = this.fora = 0;
  }

  medidor() { return 1 - Math.max(0, this.cheia) / this.forma.transborda; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.x ??= jogador.x;
    this.y ||= jogador.y;
    const segue = Math.min(1, dt * 6);
    this.x += (jogador.x - this.x) * segue;
    this.y += (jogador.y - this.y) * segue;
    this.raio = n.raio * atributos.area;
    this.fora = (n.raio + f.fora) * atributos.area;
    const meia = (dados.largura / 2) * atributos.area;
    const agora = new Set();
    horda.noCirculo(this.x, this.y, this.fora + meia, (e) => {
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < this.raio - meia - e.raio) return;
      agora.add(e);
      const fora = d > (this.raio + this.fora) / 2;
      let l = this.levados.get(e);
      if (!l || l.serie !== e.serie) this.levados.set(e, l = { serie: e.serie, giro: 0, fora });
      l.fora = fora;
      if (e.tipo.chefe) return;
      const passo = (fora ? -0.75 : 1) * dados.giro * dt;
      l.giro += (Math.abs(passo) * (1 - e.firmeza)) / VOLTA;
      const onde = fora ? this.fora : this.raio;
      const leito = Math.sign(onde - d) * Math.min(Math.abs(onde - d), dados.segura * dt);
      horda.deslocar(e, -dy * passo + (dx / d) * leito, dx * passo + (dy / d) * leito);
    });
    for (const [e, l] of this.levados) if (!agora.has(e) || !e.vivo || e.serie !== l.serie) this.levados.delete(e);
    if ((this.cheia -= dt) <= 0) this.transbordar(n, atributos);
    if ((this.golpe -= dt) > 0) return;
    this.golpe = dados.ritmo * atributos.recarga;
    for (const [e, l] of [...this.levados]) {
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      this.ferir(e, n.dano * this.peso(l, n) * (l.fora ? f.parte : 1), atributos, this.x, this.y);
    }
    if (this.levados.size && (this.som -= dados.ritmo) <= 0) { this.som = 1.2; tocar('rio'); }
  }

  peso(l, n) { return 1 + Math.min(this.dados.voltas, Math.floor(l.giro)) * (n.porVolta / 100); }

  /** A água sobe a margem: quem estava nos dois rios sai voando, mais ferido quanto mais voltas deu. */
  transbordar(n, atributos) {
    const { cena, forma: f, x, y } = this;
    if (!this.levados.size) { this.cheia = 0.4; return; }
    this.cheia = f.transborda;
    cena.efeitos.anim('rio_cheia', 7, x, y, { escala: this.fora / 78, duracao: 0.55, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.tremer(2.5, 180);
    tocar('rio');
    for (const [e, l] of [...this.levados]) if (e.vivo) this.ferir(e, n.dano * (f.jato + f.porVolta * Math.min(this.dados.voltas, Math.floor(l.giro))), atributos, x, y, f.arremesso);
    this.levados.clear();
  }

  desenhar(tempo) {
    if (this.x === null) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    this.agua.setVisible(true).setFrame(Math.floor(tempo * 10) % 6).setPosition(x, y).setScale(this.raio / 88).setAlpha(0.85);
    this.areia.setVisible(true).setFrame(5 - (Math.floor(tempo * 10) % 6)).setPosition(x, y).setScale(this.fora / 130).setAlpha(0.9);
  }
}
