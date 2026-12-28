import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Luz + Água: sete faixas em arco. Cada cor aplica um efeito, e a última pune cada efeito ativo. */
export class ArcoIris extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.arco = null;
    this.sprite = this.imagem('arco_iris', 0, 13);
  }

  medidor() { return this.arco ? 1 : Math.max(0, 1 - this.espera / this.dados.recarga); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (!this.arco && this.espera <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance);
      if (!alvo) return;
      this.espera = dados.recarga * atributos.recarga;
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      const larg = n.largura * atributos.area;
      this.arco = { x: jogador.x, y: jogador.y, c: Math.cos(a), s: Math.sin(a), a, d: -dados.atras, larg, passou: new Map(), cura: 0 };
      tocar('arcoIris');
    }
    if (this.arco) this.cruzar(this.arco, dt, n, atributos);
  }

  cruzar(o, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    o.d += dados.velocidade * dt;
    const raio = o.larg / 2;
    const cx = o.x + o.c * o.d;
    const cy = o.y + o.s * o.d;
    const faixa = dados.faixa * (o.larg / 170);
    horda.noCirculo(cx, cy, raio + 20, (e) => {
      const dx = e.x - cx;
      const dy = e.y - cy;
      const u = dx * o.c + dy * o.s;
      const v = (dy * o.c - dx * o.s) / raio;
      if (Math.abs(v) > 1) return;
      // O arco é curvo: as pontas vêm atrasadas em relação ao meio.
      const k = Math.min(6, Math.floor((-v * v * raio * 0.55 + 28 * (o.larg / 170) - u) / faixa));
      const feitas = o.passou.get(e) ?? 0;
      if (k < feitas) return;
      for (let i = feitas; i <= k && e.vivo; i++) this.colorir(i, e, o, n, atributos);
      o.passou.set(e, k + 1);
    });
    this.provar(o.passou.size);
    if (o.d > dados.alcance) this.arco = null;
  }

  /** Vermelho, laranja, amarelo, verde, azul, anil e violeta. */
  colorir(i, e, o, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    let dano = n.dano;
    if (i === 0) horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'arcoIris');
    else if (i === 2) horda.prender(e, dados.trava);
    else if (i === 3 && o.cura < dados.curaMaxima) { o.cura += dados.cura; cena.curarPontos(dados.cura); }
    else if (i === 4) horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
    else if (i === 5) horda.prender(e, dados.congela, n.golpe * atributos.dano, 'arcoIris');
    else if (i === 6) dano = n.golpe * ((e.queima > 0) + (e.preso > 0) + (e.gelo ? 1 : 0) + (e.molhado > 0) + (e.lento > 0) * 2 + (e.tonto > 0));
    cena.danificar(e, dano * atributos.dano, 'arcoIris', o.x, o.y, i === 1 ? dados.empurrao : 0);
  }

  desenhar(tempo) {
    const o = this.arco;
    this.sprite.setVisible(Boolean(o));
    if (o) this.sprite.setFrame(Math.floor(tempo * 10) % 2).setRotation(o.a).setScale(o.larg / 170).setPosition(Math.round(o.x + o.c * o.d), Math.round(o.y + o.s * o.d)).setAlpha(o.d > this.dados.alcance - 40 ? 0.6 : 0.9);
  }
}
