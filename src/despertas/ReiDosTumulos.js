import { GolemTumular } from '../poderes/GolemTumular.js';
import { CONTRASTE } from '../dados/contraste.js';
import { forma } from './Forma.js';

/** Golem Tumular desperto: um rei que levanta lápides a cada soco e não fica no chão. */
export class ReiDosTumulos extends forma(GolemTumular, 'tumular') {
  constructor(cena, dados) {
    super(cena, dados);
    this.golem.sprite.setTexture('rei_tumular', 0).setOrigin(0.5, 0.9);
    this.fila = [];
    this.guardadas = 0; // almas que o próximo rei já traz
  }

  erguer(n) {
    super.erguer(n);
    this.golem.almas = Math.max(this.golem.almas, this.guardadas);
  }

  avancar(dt, n, atributos) {
    const { golem: g } = this;
    const antes = g.soco;
    super.avancar(dt, n, atributos);
    if (g.vivo && g.soco > antes && g.soco > 0.2) this.enfileirar(n, atributos);
    for (let i = this.fila.length - 1; i >= 0; i--) {
      const l = this.fila[i];
      if ((l.t -= dt) > 0) continue;
      this.fila.splice(i, 1);
      this.brotar(l, atributos);
    }
  }

  /** O soco anda pelo chão, na direção de quem ele persegue. */
  enfileirar(n) {
    const { golem: g, forma: f } = this;
    const alvo = this.cena.horda.maisDenso(g.x, g.y, 170, 40) ?? g.alvo;
    const a = alvo ? Math.atan2(alvo.y - g.y, alvo.x - g.x) : g.sprite.flipX ? Math.PI : 0;
    const tam = this.tamanho;
    for (let i = 1; i <= f.lapides; i++) this.fila.push({ t: i * f.entre, x: g.x + Math.cos(a) * i * f.passo * tam ** 0.5, y: g.y + Math.sin(a) * i * f.passo * tam ** 0.5, dano: n.dano * f.parte * (0.6 + 0.4 * tam), tam });
  }

  brotar({ x, y, dano, tam }, atributos) {
    const { cena, forma: f } = this;
    const raio = f.raioLapide * tam ** 0.5 * atributos.area;
    cena.efeitos.anim('lapide_real', 6, x, y - 10, { escala: raio / 20, duracao: 0.55, camada: CONTRASTE.nitida, eco: false });
    cena.horda.noCirculo(x, y, raio, (e) => { cena.horda.tontear(e, 0.6); this.ferir(e, dano, atributos, x, y, 60); });
  }

  desenhar(tempo) {
    super.desenhar(tempo);
    if (this.golem.vivo) this.golem.sprite.setScale(this.tamanho * 0.8);
  }

  desabar(n, atributos, tam) {
    super.desabar(n, atributos, tam);
    this.guardadas = Math.floor(Math.min(this.golem.almas, this.dados.almas) * this.forma.guarda);
    this.t = this.forma.volta * atributos.recarga;
  }
}
