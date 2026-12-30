import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Fogo + Terra: um vulcão brota onde Asahi está e cospe mais rochas quanto mais gente morre por perto. */
export class CoracaoDeMagma extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.recarga = dados.recarga;
    this.vulcoes = [0, 1].map(() => ({ sprite: this.imagem('vulcao', 0, 11).setOrigin(0.5, 0.8), chao: this.imagem('brasas_chao', 0, 3.6), t: 0, x: 0, y: 0, mortos: 0 }));
    this.rochas = Array.from({ length: 24 }, () => ({ sprite: this.imagem('rocha', 0, 21).setTint(0xff9a5c), t: -1 }));
  }

  medidor() {
    const v = this.vulcoes.filter((q) => q.t > 0);
    return v.length ? Math.min(1, Math.max(...v.map((q) => q.mortos)) / (this.dados.porMortes * this.dados.extras)) : 0;
  }

  aoAbater(e) {
    for (const v of this.vulcoes) if (v.t > 0 && Math.hypot(e.x - v.x, e.y - v.y) < this.dados.perto) this.provar(++v.mortos);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.espera -= dt;
    const vago = this.vulcoes.slice(0, n.vulcoes).find((v) => v.t <= 0);
    if (this.espera <= 0 && vago && horda.maisProximos(jogador.x, jogador.y, dados.alcance, 1).length) {
      this.espera = dados.recarga * atributos.recarga;
      Object.assign(vago, { x: jogador.x, y: jogador.y, t: dados.dura, mortos: 0, golpe: 0.4, lava: 0, nasce: 0.3 });
      vago.sprite.setVisible(true);
      vago.chao.setVisible(true);
      efeitos.explosao(jogador.x, jogador.y, 34);
      tocar('magma');
    }
    for (const v of this.vulcoes) if (v.t > 0) this.ferver(v, dt, n, atributos);
    for (const r of this.rochas) {
      if (r.t < 0 || (r.t += dt) < dados.voo) continue;
      r.t = -1;
      r.sprite.setVisible(false);
      const raio = dados.raioRocha * atributos.area;
      efeitos.explosao(r.x2, r.y2, raio, false);
      horda.noCirculo(r.x2, r.y2, raio, (e) => {
        horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'magma');
        cena.danificar(e, n.dano * atributos.dano, 'magma', r.x2, r.y2, 60);
      });
    }
  }

  ferver(v, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    v.t -= dt;
    v.nasce = Math.max(0, v.nasce - dt);
    if (v.t <= 0) { v.sprite.setVisible(false); v.chao.setVisible(false); cena.efeitos.pedacos.explode(10, v.x, v.y); return; }
    if ((v.lava -= dt) <= 0) {
      v.lava = 0.4;
      horda.noCirculo(v.x, v.y, dados.raioLava * atributos.area, (e) => cena.danificar(e, n.dano * dados.lava * atributos.dano, 'magma', v.x, v.y, 50));
    }
    if ((v.golpe -= dt) > 0) return;
    v.golpe = dados.ritmo * atributos.recarga;
    v.cospe = 0.18;
    const quantas = n.rochas + Math.min(dados.extras, Math.floor(v.mortos / dados.porMortes));
    const alvos = horda.maisProximos(v.x, v.y, dados.alcance * Math.min(1.3, atributos.area), 40);
    for (let i = 0; i < quantas && alvos.length; i++) {
      const r = this.rochas.find((q) => q.t < 0);
      const alvo = alvos.splice(Math.floor(Math.random() * alvos.length), 1)[0];
      if (!r) break;
      Object.assign(r, { t: 0, x: v.x, y: v.y - 20, x2: alvo.x, y2: alvo.y });
      r.sprite.setVisible(true);
    }
    cena.efeitos.fogo.explode(5, v.x, v.y - 24);
    tocar('magmaCospe', { x: v.x, y: v.y });
  }

  desenhar(tempo) {
    for (const v of this.vulcoes) {
      if (v.t <= 0) continue;
      if (v.cospe > 0) v.cospe -= 1 / 60;
      const cresce = 1 + 0.35 * Math.min(1, v.mortos / (this.dados.porMortes * this.dados.extras));
      const pisca = v.t < 1.2 && Math.floor(tempo * 12) % 2 ? 0.55 : 1;
      v.sprite.setFrame(Math.floor(tempo * 8) % 4).setPosition(Math.round(v.x), Math.round(v.y + 10)).setScale(cresce * (1 + (v.cospe > 0 ? 0.08 : 0)), cresce * (1 - v.nasce / 0.3) * (v.cospe > 0 ? 0.88 : 1)).setAlpha(pisca);
      v.chao.setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(v.x), Math.round(v.y)).setScale((this.areaMinha ?? this.cena.atuais.area)).setAlpha(0.8 * pisca);
    }
    for (const r of this.rochas) {
      if (r.t < 0) continue;
      const f = r.t / this.dados.voo;
      r.sprite.setFrame(Math.floor(tempo * 18) % 4).setScale(0.75).setPosition(Math.round(r.x + (r.x2 - r.x) * f), Math.round(r.y + (r.y2 - r.y) * f - Math.sin(f * Math.PI) * 46));
    }
  }
}
