import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Vento + Luz: clones soltam aves de luz que perseguem inimigos e curam Asahi. */
export class RevoadaClara extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.4;
    this.folga = dados.curaPorSegundo; // quanto ainda pode curar agora
    this.usados = dados.niveis[0].clones;
    this.clones = [0, 1, 2].map(() => ({ sprite: this.imagem(cena.folha, cena.quadro('parada_0'), 16).setTint(0xf0ffc0).setAlpha(0.75), x: 0, y: 0, pose: 0 }));
    this.aves = Array.from({ length: 28 }, () => ({ sprite: this.imagem('arte', 'ave_0', 15), ativa: false }));
  }

  medidor() { return this.folga / this.dados.curaPorSegundo; }

  avancar(dt, n, atributos) {
    const { dados } = this;
    const { jogador, horda } = this.cena;
    this.relogio += dt;
    this.usados = n.clones;
    this.folga = Math.min(dados.curaPorSegundo, this.folga + dados.curaPorSegundo * dt);
    this.clones.forEach((c, i) => {
      const a = this.relogio * 0.9 + (i / n.clones) * Math.PI * 2;
      c.x += (jogador.x + Math.cos(a) * 32 - c.x) * Math.min(1, dt * 9);
      c.y += (jogador.y + Math.sin(a) * 24 - c.y) * Math.min(1, dt * 9);
      c.pose -= dt;
    });
    this.espera -= dt;
    if (this.espera <= 0) {
      const alvos = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 14);
      if (alvos.length) { this.espera = dados.recarga * atributos.recarga; this.soltar(n, alvos); }
    }
    for (const v of this.aves) if (v.ativa) this.voar(v, dt, n, atributos);
  }

  soltar(n, alvos) {
    for (let i = 0; i < n.clones; i++) {
      const c = this.clones[i];
      c.pose = 0.2;
      for (let k = 0; k < n.aves; k++) {
        const v = this.aves.find((q) => !q.ativa);
        if (!v) return;
        const alvo = alvos[Math.floor(Math.random() * alvos.length)];
        // Saem abertas e fecham a curva até o alvo.
        const a = Math.atan2(alvo.y - c.y, alvo.x - c.x) + (Math.random() - 0.5) * 2.6;
        Object.assign(v, { ativa: true, x: c.x, y: c.y - 6, a, alvo, t: this.dados.vida });
        v.sprite.setVisible(true);
      }
    }
    tocar('revoada');
  }

  voar(v, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    v.t -= dt;
    if (!v.alvo?.vivo) v.alvo = horda.maisProximos(v.x, v.y, 140, 1)[0];
    if (v.alvo) {
      const quer = Math.atan2(v.alvo.y - v.y, v.alvo.x - v.x);
      const erro = Math.atan2(Math.sin(quer - v.a), Math.cos(quer - v.a));
      const vira = dados.curva * (1 + (dados.vida - v.t) * 1.5) * dt;
      v.a += Math.max(-vira, Math.min(vira, erro));
    }
    v.x += Math.cos(v.a) * dados.velocidade * dt;
    v.y += Math.sin(v.a) * dados.velocidade * dt;
    let bateu = false;
    horda.noCirculo(v.x, v.y, 4, () => { bateu = true; });
    if (bateu) {
      horda.noCirculo(v.x, v.y, dados.estouro * atributos.area, (e) => cena.danificar(e, n.dano * atributos.dano, 'revoada', v.x, v.y, 30));
      efeitos.luz.explode(3, v.x, v.y);
      if (this.folga >= 1) {
        this.folga -= 1;
        cena.curarPontos(dados.cura);
      }
    }
    if (bateu || v.t <= 0) { v.ativa = false; v.sprite.setVisible(false); }
  }

  desenhar(tempo) {
    this.clones.forEach((c, i) => {
      c.sprite.setVisible(i < this.usados);
      if (i < this.usados) c.sprite.setPosition(Math.round(c.x), Math.round(c.y) - 6).setFrame(this.cena.quadro(c.pose > 0 ? 'corte_0' : 'parada_0')).setFlipX(this.cena.jogador.olhar < 0);
    });
    const q = Math.floor(tempo * 12) % 2 ? 'ave_1' : 'ave_0';
    for (const v of this.aves) {
      if (v.ativa) v.sprite.setPosition(Math.round(v.x), Math.round(v.y)).setFrame(q).setRotation(v.a).setFlipY(Math.cos(v.a) < 0);
    }
  }
}
