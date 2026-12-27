import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Vento + Água: cada gota fere quem está colado no alvo, então a chuva castiga aglomerações. */
export class Moncao extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.nuvem = this.imagem('nuvem', 0, 16.9).setAlpha(0.78);
    this.chao = this.imagem('chuva_chao', 0, 3.6);
    this.gotas = Array.from({ length: 16 }, () => ({ sprite: this.imagem('gota', 0, 16.8), t: 0 }));
    this.x = null;
    this.busca = 0;
    this.divida = 0;
    this.som = 0;
    this.juntos = 0;
  }

  medidor() { return Math.min(1, this.juntos / 25); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    if (this.x === null) { this.x = jogador.x; this.y = jogador.y; this.nuvem.setVisible(true); this.chao.setVisible(true); }
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) { this.busca = 0.6; this.alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, 50); }
    const a = this.alvo ?? jogador;
    const dx = a.x - this.x;
    const dy = a.y - this.y;
    const d = Math.hypot(dx, dy);
    const passo = Math.min(d, dados.velocidade * (d > 260 ? 3.5 : 1) * dt);
    if (d > 1) { this.x += (dx / d) * passo; this.y += (dy / d) * passo; }
    this.raio = n.raio * atributos.area;
    this.divida += (n.gotas * dt) / atributos.recarga;
    if (this.divida >= 1) {
      const embaixo = [];
      horda.noCirculo(this.x, this.y, this.raio, (e) => embaixo.push(e));
      this.juntos = embaixo.length;
      while (this.divida >= 1) {
        this.divida--;
        const e = embaixo[Math.floor(Math.random() * embaixo.length)];
        const g = this.gotas.find((q) => q.t <= 0);
        if (!e?.vivo || !g) continue;
        Object.assign(g, { t: 0.14, x: e.x, y: e.y });
        g.sprite.setVisible(true);
      }
    }
    for (const g of this.gotas) {
      if (g.t <= 0 || (g.t -= dt) > 0) continue;
      g.sprite.setVisible(false);
      efeitos.anim('respingo', 5, g.x, g.y, { duracao: 0.2, camada: 11.5, escala: 0.8 });
      horda.noCirculo(g.x, g.y, dados.respingo * atributos.area, (e) => {
        horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
        cena.danificar(e, n.dano * atributos.dano, 'moncao', g.x, g.y, 0);
      });
      if ((this.som -= 1) <= 0) { this.som = 6; tocar('moncao', { x: g.x, y: g.y }); }
    }
  }

  desenhar(tempo) {
    if (this.x === null) return;
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    this.nuvem.setFrame(Math.floor(tempo * 5) % 4).setPosition(x, y - 74 + Math.round(Math.sin(tempo * 1.7) * 2)).setScale(this.raio / 58);
    this.chao.setFrame(Math.floor(tempo * 8) % 3).setPosition(x, y).setScale(this.raio / 58);
    for (const g of this.gotas) if (g.t > 0) g.sprite.setPosition(Math.round(g.x + g.t * 30), Math.round(g.y - g.t * 480));
  }
}
