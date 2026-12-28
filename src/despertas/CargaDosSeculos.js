import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Exército de Ontem desperto: os mortos voltam a cavalo, em duas fileiras que saem de você para lados opostos. */
export class CargaDosSeculos extends forma(Poder, 'exercito') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.8;
    this.mortos = 0;
    this.ultimo = { quadros: INIMIGOS.slime.sombra }; // a marca da fusão pergunta quem caiu por último
    this.fileiras = [];
    this.cavaleiros = Array.from({ length: 2 * this.forma.maximo }, () => ({ sprite: this.imagem('cavaleiro_ontem', 0, CONTRASTE.fundo).setOrigin(0.5, 0.8), vivo: false }));
  }

  medidor() { return Math.min(1, this.mortos / ((this.forma.maximo - this.forma.minimo) * this.forma.porMortes)); }

  aoAbater(e) { this.mortos++; if (e.tipo.sombra) this.ultimo = { quadros: e.tipo.sombra }; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if ((this.espera -= dt) <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, 210, 60);
      if (alvo) this.partir(Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x), atributos);
    }
    for (const q of this.fileiras) {
      q.t += dt;
      const passo = f.velocidade * Math.min(1, 0.3 + q.t * 3) * dt;
      for (const c of q.tropa) {
        c.x += Math.cos(q.a) * passo;
        c.y += Math.sin(q.a) * passo;
        horda.noCirculo(c.x, c.y, f.raio * atributos.area, (e) => {
          if (q.feridos.has(e.serie)) return;
          q.feridos.add(e.serie);
          horda.tontear(e, 0.8);
          this.ferir(e, n.dano * f.parte * cena.atributos.aliados, atributos, c.x - Math.cos(q.a) * 60, c.y - Math.sin(q.a) * 60, f.arremesso);
        });
      }
      if (q.t < f.dura) continue;
      for (const c of q.tropa) { c.vivo = false; c.sprite.setVisible(false); cena.efeitos.sombras.explode(2, c.x, c.y); }
    }
    if (this.fileiras.some((q) => q.t >= f.dura)) this.fileiras = this.fileiras.filter((q) => q.t < f.dura);
  }

  /** Cada fileira tem um cavaleiro a mais para cada tantos mortos desde a última. */
  partir(mira, atributos) {
    const { cena, forma: f } = this;
    const { jogador, efeitos } = cena;
    this.espera = f.cada * atributos.recarga;
    const quantos = Math.min(f.maximo, f.minimo + Math.floor(this.mortos / f.porMortes));
    this.mortos = 0;
    for (const a of [mira, mira + Math.PI]) {
      const tropa = this.cavaleiros.filter((c) => !c.vivo).slice(0, quantos);
      tropa.forEach((c, i) => {
        const lado = (i - (tropa.length - 1) / 2) * f.vao * atributos.area;
        const atras = Math.abs(i - (tropa.length - 1) / 2) * 7; // em cunha, com a ponta na frente
        Object.assign(c, { vivo: true, x: jogador.x + Math.cos(a) * (24 - atras) - Math.sin(a) * lado, y: jogador.y + Math.sin(a) * (24 - atras) + Math.cos(a) * lado, fase: i * 0.7 });
        c.sprite.setVisible(true).setFlipX(Math.cos(a) < 0);
      });
      this.fileiras.push({ a, t: 0, tropa, feridos: new Set() });
    }
    efeitos.anim('portao_ontem', 7, jogador.x, jogador.y + 6, { escala: 0.9, duracao: 0.7, camada: 4.2, eco: false });
    efeitos.tremer(2.5, 260);
    tocar('exercito');
  }

  desenhar(tempo) {
    for (const q of this.fileiras) for (const c of q.tropa) {
      const some = this.forma.dura - q.t;
      c.sprite.setFrame(Math.floor(tempo * 14 + c.fase) % 4).setPosition(Math.round(c.x), Math.round(c.y) + 6 - Math.round(Math.abs(Math.sin(tempo * 11 + c.fase)) * 3)).setAlpha(Math.min(1, some / 0.25)).setDepth(CONTRASTE.fundo + c.y * 1e-5);
    }
  }
}
