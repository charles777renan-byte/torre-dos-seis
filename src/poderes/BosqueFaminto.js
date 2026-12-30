import { Poder } from './Poder.js';
import { EFEITOS } from '../dados/equipamentos.js';
import { tocar } from '../sistemas/som.js';

/** Terra + Água: mortos viram sementes, sementes viram vinhas, e quem morre nelas deixa outra semente. */
export class BosqueFaminto extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.contagem = 0;
    this.nivel = dados.niveis[0];
    this.vinhas = Array.from({ length: 16 }, () => ({ sprite: this.imagem('vinha', 0, 11.6).setOrigin(0.5, 0.72), t: 0, x: 0, y: 0 }));
    this.sementes = [];
    this.graos = Array.from({ length: 12 }, () => this.imagem('semente', 0, 9.8));
  }

  /** Vinhas do nível, mais as do Tear da Rainha. */
  limite(n) { return Math.min(this.vinhas.length, n.vinhas + (this.cena.estado.equipamento.efeitos.tear ? EFEITOS.tear.vinhas : 0)); }

  get vivas() { return this.vinhas.filter((v) => v.t > 0).length; }

  medidor() { return this.vivas / this.limite(this.nivel); }

  aoAbater(e) {
    const naVinha = this.vinhas.some((v) => v.t > 0 && Math.hypot(v.x - e.x, v.y - e.y) < this.dados.raio + 6);
    if (naVinha || ++this.contagem >= this.dados.abates) {
      if (!naVinha) this.contagem = 0;
      this.semear(e.x, e.y);
    }
  }

  semear(x, y) {
    const longe = (p) => Math.hypot(p.x - x, p.y - y) > this.dados.espaco;
    if (this.sementes.length < 12 && this.sementes.every(longe) && this.vinhas.every((v) => v.t <= 0 || longe(v))) this.sementes.push({ x, y, t: this.dados.brota });
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    if (this.vivas >= 12) this.provar(dt);
    // Sem mortos, como num duelo, Asahi planta a semente ao lado do inimigo.
    if ((this.espera -= dt) <= 0) {
      this.espera = dados.espera * atributos.recarga;
      const e = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 1)[0];
      if (e) this.semear(e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 30);
    }
    for (let i = this.sementes.length - 1; i >= 0; i--) {
      const s = this.sementes[i];
      if ((s.t -= dt) > 0) continue;
      this.sementes.splice(i, 1);
      // Com o bosque cheio, a planta mais velha dá lugar à nova.
      const usadas = this.vinhas.slice(0, this.limite(n));
      const v = usadas.find((q) => q.t <= 0) ?? usadas.reduce((a, b) => (a.t < b.t ? a : b));
      Object.assign(v, { x: s.x, y: s.y, t: n.dura, nasce: 0.3, golpe: 0.3 + Math.random() * 0.2, morde: 0, fase: Math.random() * 6 });
      v.sprite.setVisible(true);
      tocar('bosque', { x: s.x, y: s.y });
    }
    for (const v of this.vinhas) if (v.t > 0) this.morder(v, dt, n, atributos);
  }

  morder(v, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    v.t -= dt;
    v.nasce = Math.max(0, v.nasce - dt);
    v.morde -= dt;
    if (v.t <= 0) { v.sprite.setVisible(false); return; }
    if ((v.golpe -= dt) > 0) return;
    const alvos = horda.maisProximos(v.x, v.y, dados.raio * atributos.area, dados.bocas);
    if (!alvos.length) { v.golpe = 0.15; return; }
    v.golpe = dados.ritmo * atributos.recarga;
    v.morde = 0.2;
    v.sprite.setFlipX(alvos[0].x < v.x);
    for (const e of alvos) {
      horda.prender(e, dados.trava);
      cena.danificar(e, n.dano * atributos.dano, 'bosque', v.x, v.y, 0);
    }
    tocar('bosqueMorde', { x: v.x, y: v.y });
  }

  desenhar(tempo) {
    const { y } = this.cena.jogador;
    for (const v of this.vinhas) {
      if (v.t <= 0) continue;
      const q = v.nasce > 0 ? Math.floor((0.3 - v.nasce) / 0.1) : v.morde > 0 ? 5 : 3 + (Math.floor(tempo * 4 + v.fase) % 2);
      v.sprite.setFrame(q).setPosition(Math.round(v.x), Math.round(v.y + 8)).setScale(Math.min(1.3, (this.areaMinha ?? this.cena.atuais.area))).setAlpha(v.t < 0.8 && Math.floor(tempo * 12) % 2 ? 0.5 : 1)
        .setDepth(v.y > y ? 20.3 : 11.6);
    }
    this.graos.forEach((g, i) => {
      const s = this.sementes[i];
      g.setVisible(Boolean(s));
      if (s) g.setPosition(Math.round(s.x), Math.round(s.y + 4 - Math.abs(Math.sin(s.t * 12)) * 3));
    });
  }
}
