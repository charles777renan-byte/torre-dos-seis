import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { ziguezague } from './tracos.js';
import { tocar } from '../sistemas/som.js';

const { nitida, fundo } = CONTRASTE;

/** Raio + Vento: correr deixa clones elétricos no caminho, que atacam e depois estouram. */
export class PassoDoTrovao extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.andado = dados.passo;
    this.parado = 0;
    this.ox = cena.jogador.x;
    this.oy = cena.jogador.y;
    this.limite = dados.niveis[0].clones;
    this.clones = Array.from({ length: 9 }, () => ({ sprite: this.imagem(cena.folha, cena.quadro('corre_1'), nitida).setTintMode(Phaser.TintModes.ADD), poca: this.imagem('poca_passo', 0, fundo), vivo: false, x: 0, y: 0 }));
    this.corrente = this.risco(fundo);
    this.vez = 0;
  }

  get ativos() { return this.clones.filter((c) => c.vivo).length; }

  medidor() { return this.ativos / this.limite; }

  velocidade() { return this.ativos * this.dados.velocidade; }

  avancar(dt, n, atributos) {
    const { dados } = this;
    const { jogador } = this.cena;
    this.limite = n.clones;
    // Um salto longo, como o do Contratempo, conta no máximo como um passo.
    this.andado += Math.min(dados.passo, Math.hypot(jogador.x - this.ox, jogador.y - this.oy));
    this.ox = jogador.x;
    this.oy = jogador.y;
    this.parado += dt;
    if (this.andado >= dados.passo * atributos.recarga || this.parado >= dados.espera * atributos.recarga) this.deixar(n);
    for (const c of this.clones) if (c.vivo) this.avancarClone(c, dt, n, atributos);
  }

  deixar(n) {
    const { jogador } = this.cena;
    if (this.ativos >= n.clones) return;
    const c = this.clones.find((q) => !q.vivo);
    this.andado = 0;
    this.parado = 0;
    Object.assign(c, { vivo: true, vez: this.vez++, x: jogador.x, y: jogador.y, t: this.dados.dura * this.cena.atributos.aliados, golpe: 0.15 + Math.random() * 0.2, pose: 0 });
    c.sprite.setVisible(true).setFlipX(jogador.olhar < 0);
    this.provar(1);
  }

  avancarClone(c, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    c.t -= dt;
    c.pose -= dt;
    if ((c.golpe -= dt) <= 0) {
      const alvo = horda.maisProximos(c.x, c.y, dados.alcance * atributos.area, 5);
      const e = alvo[Math.floor(Math.random() * alvo.length)];
      if (e) {
        c.golpe = dados.ritmo * atributos.recarga;
        c.pose = 0.15;
        c.sprite.setFlipX(e.x < c.x);
        efeitos.raio(c.x, c.y - 6, e.x, e.y, 0xc8ff6a, 0.16, 2, true);
        horda.noCirculo(e.x, e.y, dados.arco * atributos.area, (q) => {
          horda.prender(q, dados.trava);
          cena.danificar(q, n.dano * atributos.dano, 'passoTrovao', c.x, c.y, 20);
        });
        tocar('passoTrovao', { x: c.x, y: c.y });
      } else c.golpe = 0.1;
    }
    if (c.t > 0) return;
    const raio = dados.raioEstouro * atributos.area;
    c.vivo = false;
    c.sprite.setVisible(false);
    c.poca.setVisible(false);
    efeitos.anim('estouro_passo', 6, c.x, c.y, { escala: raio / 44, duracao: 0.36, camada: nitida });
    horda.noCirculo(c.x, c.y, raio, (e) => cena.danificar(e, n.estouro * atributos.dano, 'passoTrovao', c.x, c.y, 130));
  }

  desenhar(tempo) {
    // A corrente no chão liga cada clone ao seguinte: é o caminho que você correu.
    const g = this.corrente.clear().setVisible(true);
    const fila = this.clones.filter((c) => c.vivo).sort((a, b) => a.vez - b.vez);
    fila.forEach((c, i) => {
      const d = fila[i + 1] ?? this.cena.jogador;
      if (Math.hypot(d.x - c.x, d.y - c.y) < 120) ziguezague(g, c.x, c.y + 6, d.x, d.y + 6, 0xa8f03c, tempo, i);
      c.poca.setVisible(true).setFrame(Math.floor(tempo * 14 + i) % 3).setPosition(Math.round(c.x), Math.round(c.y + 8));
    });
    for (const c of this.clones) {
      if (!c.vivo) continue;
      const treme = Math.floor(tempo * 24) % 3 === 0 ? 1 : 0;
      c.sprite.setFrame(this.cena.quadro(c.pose > 0 ? 'corte_1' : 'parada_0')).setPosition(Math.round(c.x) + treme, Math.round(c.y) - 6)
        .setTint(c.pose > 0 || (c.t < 0.5 && Math.floor(tempo * 16) % 2) ? 0xffffff : treme ? 0xa09030 : 0x648c10);
    }
  }
}
