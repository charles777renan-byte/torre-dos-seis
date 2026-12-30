import { Poder } from './Poder.js';

/** Fogo + Vento: tornados que caçam aglomerações, puxam, queimam e crescem. */
export class TornadoFlamejante extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.tornados = [0, 1].map(() => ({
      sprite: this.imagem('tornado', 0, 13).setOrigin(0.5, 0.86).setAlpha(0.9),
      anel: this.imagem('brasas_chao', 0, 4).setAlpha(0.75),
      clones: [0, 1].map(() => this.imagem(cena.folha, cena.quadro('corre_1'), 12.5).setTint(0xffa050).setAlpha(0.75)),
      vivo: false, x: 0, y: 0, forca: 0, tique: 0, busca: 0, alvo: null,
    }));
  }

  medidor() { return this.tornados[0].forca; }

  raio(t, n, atributos) { return n.raio * atributos.area * (1 + this.dados.crescimento * t.forca); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    if (this.tornados.some((t) => t.vivo && t.forca >= 1)) this.provar(dt);
    this.tornados.forEach((t, i) => {
      if (i >= n.quantidade) return;
      if (!t.vivo) {
        Object.assign(t, { vivo: true, x: jogador.x + (i ? -50 : 50), y: jogador.y });
        for (const s of [t.sprite, t.anel, ...t.clones]) s.setVisible(true);
      }
      t.busca -= dt;
      if (t.busca <= 0 || !t.alvo?.vivo) {
        t.busca = 0.7;
        // O segundo tornado procura mais perto de Asahi, para não repetir o alvo.
        t.alvo = horda.maisDenso(jogador.x, jogador.y, i ? 120 : 230);
      }
      const destino = t.alvo ?? { x: jogador.x + 45, y: jogador.y };
      const dx = destino.x - t.x;
      const dy = destino.y - t.y;
      const d = Math.hypot(dx, dy);
      const passo = Math.min(d, dados.velocidade * (d > 260 ? 4 : 1) * dt);
      if (d > 1) { t.x += (dx / d) * passo; t.y += (dy / d) * passo; }

      const raio = this.raio(t, n, atributos);
      t.alcance = raio;
      horda.noCirculo(t.x, t.y, raio * 1.7, (e) => horda.puxar(e, t.x, t.y, dados.puxao, dt));
      t.tique -= dt;
      if (t.tique > 0) return;
      t.tique = dados.ritmo;
      let acertos = 0;
      horda.noCirculo(t.x, t.y, raio, (e) => {
        acertos++;
        horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'tornado');
        cena.danificar(e, n.dano * atributos.dano, 'tornado', t.x, t.y, 0);
      });
      t.forca = Math.max(0, Math.min(1, t.forca + (acertos ? 0.05 : -0.12)));
      cena.efeitos.fogo.explode(3, t.x, t.y);
    });
  }

  desenhar(tempo) {
    for (const t of this.tornados) {
      if (!t.vivo) continue;
      t.sprite.setPosition(Math.round(t.x), Math.round(t.y + 10)).setFrame(Math.floor(tempo * 16) % 6).setScale((1 + this.dados.crescimento * t.forca) * 1.05);
      t.anel.setPosition(Math.round(t.x), Math.round(t.y)).setFrame(Math.floor(tempo * 16) % 4).setScale(t.alcance / 40);
      t.clones.forEach((c, i) => {
        const a = tempo * 7 + i * Math.PI;
        c.setPosition(Math.round(t.x + Math.cos(a) * 26), Math.round(t.y + Math.sin(a) * 9)).setFlipX(Math.sin(a) > 0).setDepth(Math.sin(a) > 0 ? 13.5 : 12.5);
      });
    }
  }
}
