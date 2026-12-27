import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Sangue: estacas que custam vida e atravessam a horda. Os mortos por elas deixam gotas que curam. */
export class LancaCarmesim extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.semGota = 0;
    this.golpeando = false;
    this.nivel = dados.niveis[0];
    this.estacas = Array.from({ length: 12 }, () => ({ sprite: this.imagem('estaca', 0, 14), t: 0, feridos: new Set() }));
    this.gotas = Array.from({ length: 8 }, () => ({ sprite: this.imagem('gota_sangue', 0, 9.9), t: 0, x: 0, y: 0 }));
  }

  medidor() { return this.cena.ferida; }

  atrativos() { return this.gotas.filter((g) => g.t > 0); }

  aoAbater(e) {
    if (!this.golpeando) return;
    const { efeitos } = this.cena;
    if (this.apice) efeitos.anim('flor_sangue', 6, e.x, e.y, { duracao: 0.34, camada: 11.5, eco: false });
    else efeitos.marcar('sangue', e.x, e.y, 11);
    if (this.semGota > 0) return;
    const g = this.gotas.find((q) => q.t <= 0);
    if (!g) return;
    this.semGota = this.dados.entreGotas;
    Object.assign(g, { x: e.x, y: e.y, t: this.dados.vidaDaGota });
    g.sprite.setVisible(true);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    this.semGota -= dt;
    if ((this.espera -= dt) <= 0) {
      const alvo = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 1)[0];
      if (alvo) this.disparar(alvo, n, atributos);
    }
    for (const s of this.estacas) {
      if (s.t <= 0) continue;
      s.t -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.t <= 0) { s.sprite.setVisible(false); continue; }
      if ((s.rastro -= dt) <= 0) { s.rastro = 0.05; cena.efeitos.fagulhas('sangue', 1, s.x - s.vx * 0.03, s.y - s.vy * 0.03, 35); }
      this.golpeando = true;
      horda.noCirculo(s.x, s.y, dados.raio * atributos.area, (e) => {
        if (s.feridos.has(e.serie)) return;
        s.feridos.add(e.serie);
        cena.danificar(e, s.dano, 'sangue', s.x - s.vx, s.y - s.vy, 50);
      });
      this.golpeando = false;
    }
    for (const g of this.gotas) if (g.t > 0) this.colher(g, dt, n);
  }

  disparar(alvo, n, atributos) {
    const { cena, dados } = this;
    const { jogador } = cena;
    this.espera = n.recarga * atributos.recarga;
    // A força é medida antes de pagar: o disparo vale pela vida que Asahi tinha.
    const dano = n.dano * (1 + (this.caminho?.furiaFixa ?? dados.furia * cena.ferida)) * atributos.dano;
    cena.pagarVida(this.caminho?.custo ?? dados.custo);
    const base = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    for (let i = 0; i < n.estacas; i++) {
      const s = this.estacas.find((q) => q.t <= 0);
      if (!s) break;
      const a = base + (i - (n.estacas - 1) / 2) * dados.leque;
      s.feridos.clear();
      Object.assign(s, { x: jogador.x, y: jogador.y - 3, vx: Math.cos(a) * dados.velocidade, vy: Math.sin(a) * dados.velocidade, t: dados.alcance / dados.velocidade, dano, rastro: 0 });
      s.sprite.setVisible(true).setRotation(a).setScale(atributos.area * (this.apice ? 1.35 : 1.1));
    }
    jogador.posar('corte_0', 0.14);
    tocar('sangue');
  }

  colher(g, dt, n) {
    const { cena, dados } = this;
    const { jogador } = cena;
    g.t -= dt;
    const dx = jogador.x - g.x;
    const dy = jogador.y - g.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < cena.atributos.coleta * dados.ima) { g.x += (dx / d) * 150 * dt; g.y += (dy / d) * 150 * dt; }
    if (d < 12) {
      g.t = 0;
      cena.curarPontos(n.cura);
      tocar('gota');
    }
    if (g.t <= 0) g.sprite.setVisible(false);
  }

  desenhar(tempo) {
    for (const s of this.estacas) if (s.t > 0) s.sprite.setPosition(Math.round(s.x), Math.round(s.y));
    const q = Math.floor(tempo * 4) % 2;
    for (const g of this.gotas) if (g.t > 0) g.sprite.setFrame(q).setPosition(Math.round(g.x), Math.round(g.y - 2)).setAlpha(g.t < 2 && Math.floor(tempo * 10) % 2 ? 0.4 : 1);
  }
}
