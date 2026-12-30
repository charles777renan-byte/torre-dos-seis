import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Gelo + Terra: um cerco de muralhas que se fecha e esmaga quem ficou dentro. */
export class Glaciar extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.muros = Array.from({ length: dados.muros }, () => this.imagem('muralha_gelo', 0, 11).setOrigin(0.5, 0.82));
    this.cerco = null;
  }

  medidor() { return this.cerco ? 1 : Math.max(0, 1 - this.espera / this.dados.recarga); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (!this.cerco && this.espera <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, 60);
      if (!alvo) return;
      this.espera = dados.recarga * atributos.recarga;
      const raio = n.cerco * Math.min(1.4, atributos.area);
      const presos = new Set();
      horda.noCirculo(alvo.x, alvo.y, raio - 6, (e) => presos.add(e));
      this.cerco = { x: alvo.x, y: alvo.y, raio, r: raio, t: 0, golpe: 0, presos };
      tocar('glaciar', { x: alvo.x, y: alvo.y });
    }
    if (this.cerco) this.fechar(this.cerco, dt, n, atributos);
  }

  fechar(c, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    c.t += dt;
    const f = Math.min(1, c.t / dados.fecha);
    c.r = c.raio + (dados.fim - c.raio) * f * f;
    c.golpe -= dt;
    const raspa = c.golpe <= 0;
    if (raspa) c.golpe = dados.ritmo;
    horda.noCirculo(c.x, c.y, c.r + 12, (e) => {
      const dx = e.x - c.x;
      const dy = e.y - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const dentro = c.presos.has(e);
      // A muralha empurra para dentro quem ficou preso e segura do lado de fora quem chega depois.
      const limite = dentro ? c.r - 7 : c.r + 9;
      if (dentro ? d <= limite : d >= limite || e.tipo.chefe) return;
      if (!e.tipo.chefe) { e.x = c.x + (dx / d) * limite; e.y = c.y + (dy / d) * limite; }
      if (raspa && dentro) cena.danificar(e, n.dano * dados.raspa * atributos.dano, 'glaciar', c.x, c.y, 0);
    });
    if (f < 1) return;
    this.cerco = null;
    const raio = (dados.fim + 16) * Math.min(1.4, atributos.area);
    let dentro = 0;
    horda.noCirculo(c.x, c.y, raio, () => { dentro++; });
    this.provar(dentro);
    const dano = n.dano * (1 + dados.porPreso * Math.min(dados.limite, dentro)) * atributos.dano;
    cena.efeitos.anim('nova_gelo', 7, c.x, c.y, { escala: (raio + 14) / 80, duracao: 0.45, camada: 12 });
    cena.efeitos.pedacos.explode(12, c.x, c.y);
    cena.efeitos.tremer(3, 170);
    tocar('glaciarFecha', { x: c.x, y: c.y });
    horda.noCirculo(c.x, c.y, raio, (e) => {
      horda.prender(e, n.congela, dano * 0.25, 'glaciar');
      cena.danificar(e, dano, 'glaciar', c.x, c.y, 0);
    });
  }

  desenhar(tempo) {
    const c = this.cerco;
    const { y } = this.cena.jogador;
    this.muros.forEach((m, i) => {
      m.setVisible(Boolean(c));
      if (!c) return;
      const a = (i / this.muros.length) * Math.PI * 2 + 0.2;
      const sobe = Math.min(1, c.t / 0.18);
      const py = c.y + Math.sin(a) * c.r;
      m.setFrame(i % 2).setPosition(Math.round(c.x + Math.cos(a) * c.r), Math.round(py + 8 + (c.t > this.dados.fecha - 0.3 ? Math.sin(tempo * 60 + i) : 0)))
        .setScale(1, sobe).setDepth(py > y ? 20.4 : 11 + Math.sin(a) * 0.05);
    });
  }
}
