import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Sombra + Terra: um golem só, que cresce com os mortos e desaba quando cai. */
export class GolemTumular extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.t = 0.3;
    this.golem = { sprite: this.imagem('tumular', 0, 11.5).setOrigin(0.5, 0.88), vivo: false, x: 0, y: 0, provoca: dados.provoca, almas: 0, fase: 0 };
    this.cheia = 1;
  }

  /** De 1 (recém-erguido) até 1 + cresce. */
  get tamanho() { return 1 + this.dados.cresce * Math.min(1, this.golem.almas / this.dados.almas); }

  medidor() { return this.golem.vivo ? Math.min(1, this.golem.vida / this.cheia) : 0; }

  aoAbater() {
    const g = this.golem;
    if (!g.vivo) return;
    g.almas++;
    this.provar(++g.juntou);
    g.vida += this.dados.porAlma;
    this.cheia = Math.max(this.cheia, g.vida);
  }

  erguer(n) {
    const { jogador, aliados, efeitos } = this.cena;
    const g = this.golem;
    Object.assign(g, { vivo: true, x: jogador.x + jogador.olhar * 40, y: jogador.y, vida: n.vida * this.cena.atributos.aliados, almas: 0, juntou: 0, golpe: 0.5, nasce: 0.4, soco: 0, alvo: null, busca: 0 });
    if (this.cena.estado.equipamento.efeitos.coracao) { g.almas = this.dados.almas; g.vida += this.dados.porAlma * this.dados.almas * 0.5; } // Coração do Golem
    this.cheia = g.vida;
    g.sprite.setVisible(true);
    aliados.push(g);
    efeitos.sombras.explode(14, g.x, g.y);
    tocar('erguer');
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    const g = this.golem;
    if (!g.vivo) { if ((this.t -= dt) <= 0) this.erguer(n); return; }
    if (g.nasce > 0) { g.nasce -= dt; return; }
    const tam = this.tamanho;
    const longe = Math.hypot(jogador.x - g.x, jogador.y - g.y) > 190;
    if ((g.busca -= dt) <= 0 || !g.alvo?.vivo) { g.busca = 0.5; g.alvo = longe ? null : horda.maisDenso(g.x, g.y, 140, 40); }
    const tx = g.alvo ? g.alvo.x : jogador.x + jogador.olhar * 30;
    const ty = g.alvo ? g.alvo.y : jogador.y;
    const dx = tx - g.x;
    const dy = ty - g.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > (g.alvo ? 16 * tam : 6) && g.soco <= 0) {
      const v = Math.min(d, dados.velocidade * (longe ? 2.4 : 1) * dt);
      g.x += (dx / d) * v;
      g.y += (dy / d) * v;
      g.fase += dt * 7;
      g.sprite.setFlipX(dx < 0);
    }
    g.soco -= dt;
    let cercado = 0;
    horda.noCirculo(g.x, g.y, 14 * tam, () => { cercado++; });
    g.vida -= (dados.desgaste + cercado * dados.mordida) * dt;
    if ((g.golpe -= dt) <= 0 && cercado) {
      const raio = dados.alcance * tam * atributos.area;
      g.golpe = dados.ritmo * atributos.recarga;
      g.soco = 0.24;
      efeitos.anim('batida', 5, g.x, g.y + 4, { escala: raio / 30, duracao: 0.24, camada: 9 });
      horda.noCirculo(g.x, g.y, raio, (e) => cena.danificar(e, n.dano * (0.6 + 0.4 * tam) * atributos.dano, 'tumular', g.x, g.y, 90));
      tocar('tumular', { x: g.x, y: g.y });
    }
    if (g.vida <= 0) this.desabar(n, atributos, tam);
  }

  desabar(n, atributos, tam) {
    const { cena, dados } = this;
    const g = this.golem;
    const raio = dados.raioQueda * (0.6 + 0.4 * tam) * atributos.area;
    this.dispensar();
    this.t = dados.volta * atributos.recarga;
    cena.efeitos.anim('espinhos', 6, g.x, g.y, { escala: raio / 54, duracao: 0.45, camada: 12 });
    cena.efeitos.sombras.explode(20, g.x, g.y);
    cena.efeitos.pedacos.explode(14, g.x, g.y);
    cena.efeitos.tremer(3 + tam, 220);
    tocar('tumularCai', { x: g.x, y: g.y });
    cena.horda.noCirculo(g.x, g.y, raio, (e) => cena.danificar(e, n.queda * tam * atributos.dano, 'tumular', g.x, g.y, 180));
  }

  dispensar() {
    const { aliados } = this.cena;
    this.golem.vivo = false;
    this.golem.sprite.setVisible(false);
    aliados.splice(aliados.indexOf(this.golem), 1);
  }

  desenhar() {
    const g = this.golem;
    if (!g.vivo) return;
    const nasce = Math.max(0, g.nasce) / 0.4;
    const q = g.soco > 0 ? (g.soco > 0.12 ? 4 : 5) : Math.floor(g.fase) % 4;
    g.sprite.setFrame(q).setScale(this.tamanho * 0.95).setPosition(Math.round(g.x), Math.round(g.y + 8 + nasce * 14)).setAlpha(1 - nasce * 0.7);
  }

  destruir() {
    if (this.golem.vivo) this.dispensar();
    super.destruir();
  }
}
