import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const VOLTA = Math.PI * 2;

/** Água + Tempo: um rio sem começo nem fim leva a horda em volta de Asahi. */
export class RioCircular extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.golpe = 0.3;
    this.som = 0;
    this.levados = new Map(); // inimigo → { serie, giro }
    this.rio = this.imagem('rio', 0, 3.8);
    this.x = null;
    this.y = 0;
  }

  medidor() { return Math.min(1, this.levados.size / 30); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    // O rio acompanha Asahi com um pouco de atraso.
    this.x ??= jogador.x;
    this.y ||= jogador.y;
    const segue = Math.min(1, dt * 6);
    this.x += (jogador.x - this.x) * segue;
    this.y += (jogador.y - this.y) * segue;
    this.raio = n.raio * atributos.area;
    const meia = (dados.largura / 2) * atributos.area;
    const agora = new Set();
    horda.noCirculo(this.x, this.y, this.raio + meia, (e) => {
      const dx = e.x - this.x;
      const dy = e.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < this.raio - meia - e.raio) return;
      agora.add(e);
      let l = this.levados.get(e);
      if (!l || l.serie !== e.serie) this.levados.set(e, l = { serie: e.serie, giro: 0 });
      if (e.tipo.chefe) return;
      const passo = dados.giro * dt;
      const antes = l.giro;
      l.giro += (passo * (1 - e.firmeza)) / VOLTA;
      if (antes < 0.25 && l.giro >= 0.25) this.provar(1);
      // Leva em curva e segura no leito: quem quer sair precisa vencer a correnteza.
      const leito = Math.sign(this.raio - d) * Math.min(Math.abs(this.raio - d), dados.segura * dt);
      horda.deslocar(e, (-dy / d) * d * passo + (dx / d) * leito, (dx / d) * d * passo + (dy / d) * leito);
    });
    for (const [e, l] of this.levados) if (!agora.has(e) || !e.vivo || e.serie !== l.serie) this.levados.delete(e);
    if ((this.golpe -= dt) > 0) return;
    this.golpe = dados.ritmo * atributos.recarga;
    for (const [e, l] of [...this.levados]) {
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      const forca = 1 + Math.min(dados.voltas, Math.floor(l.giro)) * (n.porVolta / 100);
      cena.danificar(e, n.dano * forca * atributos.dano, 'rio', this.x, this.y, 0);
    }
    if (this.levados.size && (this.som -= dados.ritmo) <= 0) { this.som = 1.2; tocar('rio'); }
  }

  desenhar(tempo) {
    if (this.x === null) return;
    this.rio.setVisible(true).setFrame(Math.floor(tempo * 10) % 6).setPosition(Math.round(this.x), Math.round(this.y)).setScale((this.raio ?? 0) / 88).setAlpha(0.85);
  }
}
