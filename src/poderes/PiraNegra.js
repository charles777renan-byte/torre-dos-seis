import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;

/** Fogo + Sombra: chama que não apaga e salta da vítima para os vizinhos. */
export class PiraNegra extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.limite = dados.niveis[0].limite;
    this.acesos = [];
    this.saltos = [];
    this.tochas = Array.from({ length: 4 }, () => ({ sprite: this.imagem('cranio_fatuo', 0, nitida), ativa: false }));
    this.chamas = Array.from({ length: 60 }, () => this.imagem('fatuo', 0, nitida).setOrigin(0.5, 0.88));
  }

  medidor() { return this.acesos.length / this.limite; }

  acender(e) {
    if (e.pira || !e.vivo || this.acesos.length >= this.limite) return false;
    e.pira = true;
    this.acesos.push({ e, t: Math.random() * this.dados.ritmo });
    return true;
  }

  aoAbater(e) {
    if (e.pira && this.saltos.length < 30) this.saltos.push({ x: e.x, y: e.y });
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.limite = n.limite;
    this.espera -= dt;
    if (this.espera <= 0) this.lancar(n, atributos);

    for (const o of this.tochas) {
      if (!o.ativa) continue;
      if (!o.alvo.vivo) o.alvo = horda.maisProximos(o.x, o.y, 120, 1)[0];
      if (!o.alvo) { this.apagar(o); continue; }
      const dx = o.alvo.x - o.x;
      const dy = o.alvo.y - o.y;
      const d = Math.hypot(dx, dy) || 1;
      const passo = dados.velocidade * dt;
      o.a = Math.atan2(dy, dx);
      efeitos.sombras.emitParticleAt(o.x, o.y, 1);
      if (d > passo + 6) { o.x += (dx / d) * passo; o.y += (dy / d) * passo; continue; }
      horda.noCirculo(o.alvo.x, o.alvo.y, dados.toque * atributos.area, (e) => this.acender(e));
      this.apagar(o);
      tocar('pira', { x: o.alvo.x, y: o.alvo.y });
    }

    for (let i = this.acesos.length - 1; i >= 0; i--) {
      const a = this.acesos[i];
      if (a.e.vivo && (a.t -= dt) <= 0) {
        a.t += dados.ritmo;
        cena.danificar(a.e, n.dano * dados.ritmo * (a.e.tipo.chefe ? dados.danoNoChefe : 1) * atributos.dano, 'pira', a.e.x, a.e.y, 0);
      }
      if (!a.e.vivo) { this.acesos[i] = this.acesos[this.acesos.length - 1]; this.acesos.pop(); }
    }
    this.provar(this.acesos.length);
    this.saltar(n, atributos);
  }

  lancar(n, atributos) {
    const { jogador, horda } = this.cena;
    const alvos = horda.maisProximos(jogador.x, jogador.y, this.dados.alcance, 40).filter((e) => !e.pira);
    if (!alvos.length) return;
    this.espera = this.dados.recarga * atributos.recarga;
    for (let i = 0; i < n.chamas; i++) {
      const o = this.tochas.find((q) => !q.ativa);
      if (!o) break;
      Object.assign(o, { ativa: true, x: jogador.x, y: jogador.y - 6, alvo: alvos[Math.floor((i / n.chamas) * alvos.length)] });
      o.sprite.setVisible(true);
    }
    jogador.posar('corte_0', 0.14);
  }

  saltar(n, atributos) {
    const { horda, efeitos } = this.cena;
    this.saltos.forEach((s, i) => { if (i < 6) efeitos.anim('fatuo_salta', 6, s.x, s.y, { duracao: 0.34, camada: nitida, eco: false }); });
    for (const s of this.saltos) {
      let falta = n.saltos;
      for (const e of horda.maisProximos(s.x, s.y, this.dados.raioSalto * atributos.area, 10)) {
        if (!falta) break;
        if (!this.acender(e)) continue;
        falta--;
        efeitos.sombras.explode(2, (s.x + e.x) / 2, (s.y + e.y) / 2);
      }
    }
    this.saltos.length = 0;
  }

  apagar(o) { o.ativa = false; o.sprite.setVisible(false); }

  desenhar(tempo) {
    const q = Math.floor(tempo * 12);
    for (const o of this.tochas) if (o.ativa) o.sprite.setPosition(Math.round(o.x), Math.round(o.y)).setFrame(q % 4).setRotation(o.a ?? 0).setFlipY(Math.cos(o.a ?? 0) < 0);
    const { apertado } = this.cena.efeitos; // são até 60: com a tela cheia, elas deixam ver quem está embaixo
    this.chamas.forEach((c, i) => {
      const e = this.acesos[i]?.e;
      c.setVisible(Boolean(e?.vivo));
      if (e?.vivo) c.setPosition(Math.round(e.x), Math.round(e.y - e.sobe - e.raio * 0.9)).setFrame((q + i) % 6).setScale(e.raio > 20 ? 1.8 : e.raio > 10 ? 1 : 0.75).setAlpha(apertado ? 0.6 : 1);
    });
  }

  destruir() {
    for (const a of this.acesos) a.e.pira = false;
    super.destruir();
  }
}
