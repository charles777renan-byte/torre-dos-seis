import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const PERTO = 30; // onde a Ressaca larga quem ela puxa
const PEDACOS = 14; // da onda em roda, do caminho Nascente

/** Água: a onda vai, empurra, e volta trazendo a horda. Quem é pego nas duas fica encharcado. */
export class MareViva extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.recarga = 1;
    this.ondas = [0, 1].map(() => ({ sprite: this.imagem('onda_agua', 0, 11.8), sombra: this.imagem('onda_agua', 0, 4.6).setAlpha(0.4).setBlendMode(Phaser.BlendModes.ADD), viva: false, ida: new Set(), volta: new Set(), roda: [] }));
  }

  medidor() { return Math.max(0, Math.min(1, 1 - this.espera / this.recarga)); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.recarga = n.recarga * atributos.recarga;
    this.espera -= dt;
    if (this.espera <= 0) {
      // A Nascente só sai com alguém ao alcance dela, contando o corpo: um chefe grande é tocado de mais longe.
      let alvo = null;
      if (this.caminho?.roda) horda.noCirculo(jogador.x, jogador.y, (n.largura + dados.espessura) * atributos.area, (e) => { alvo = e; });
      else alvo = horda.maisProximos(jogador.x, jogador.y, dados.alcance + 50, 1)[0];
      const o = this.ondas.find((q) => !q.viva);
      if (alvo && o) {
        this.espera = this.recarga;
        // Andando, a onda segue o movimento; parada, vai até quem está mais perto.
        const a = jogador.parada ? Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x) : Math.atan2(jogador.dir.y, jogador.dir.x);
        o.ida.clear();
        o.volta.clear();
        Object.assign(o, { viva: true, redonda: Boolean(this.caminho?.roda), voltando: false, gotas: 0, x: jogador.x, y: jogador.y, a, t: 0, d: dados.inicio });
        o.sprite.setVisible(!o.redonda);
        if (o.redonda && !o.roda.length) o.roda = Array.from({ length: PEDACOS }, () => this.imagem('onda_agua', 0, 11.8));
        tocar('agua');
      }
    }
    for (const o of this.ondas) if (o.viva) this.mover(o, dt, n, atributos);
  }

  mover(o, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    const { ida, volta, inicio } = dados;
    const alcance = o.redonda ? n.largura * atributos.area : dados.alcance;
    const naVolta = this.caminho?.volta ? this.caminho : null; // Ressaca
    const antes = o.d;
    o.t += dt;
    const virou = !o.voltando && o.t > ida;
    o.voltando = o.t > ida;
    const f = o.voltando ? 1 - Math.min(1, (o.t - ida) / volta) ** 2 : 1 - (1 - o.t / ida) ** 2;
    o.d = inicio + (alcance - inicio) * f;
    const passo = o.d - antes;
    if (o.redonda) { this.moverRoda(o, dt, n, atributos, passo, virou); return; }
    const c = Math.cos(o.a);
    const s = Math.sin(o.a);
    const meia = (n.largura * atributos.area) / 2;
    o.meia = meia;
    if ((o.gotas -= dt) <= 0) {
      o.gotas = this.apice ? 0.025 : 0.05;
      const l = (Math.random() * 2 - 1) * meia;
      cena.efeitos.fagulhas('agua', 1, o.x + c * o.d - s * l, o.y + s * o.d + c * l, 75);
    }
    // No ponto mais longe, a água para um instante e molha o chão.
    if (virou) {
      for (const l of [-0.66, 0, 0.66]) {
        const px = o.x + c * o.d - s * l * meia;
        const py = o.y + s * o.d + c * l * meia;
        if (this.apice) cena.efeitos.anim('jato', 7, px, py - 24, { escala: 0.6, duracao: 0.4, camada: 12, eco: false });
        cena.efeitos.marcar('agua', px, py, meia * 0.36);
      }
    }
    const feridos = o.voltando ? o.volta : o.ida;
    const puxa = o.voltando && naVolta ? naVolta.puxa : 1;
    const espessura = dados.espessura * puxa; // quem puxa mais forte também alcança mais gente
    horda.noCirculo(o.x + c * o.d, o.y + s * o.d, meia + espessura, (e) => {
      const dx = e.x - o.x;
      const dy = e.y - o.y;
      if (Math.abs(dy * c - dx * s) > meia + e.raio || Math.abs(dx * c + dy * s - o.d) > espessura + e.raio) return;
      // Quem vem mais rápido que a água para antes de passar por dentro de você.
      const leva = puxa > 1 ? Math.min(0, Math.max(passo * puxa, PERTO - (dx * c + dy * s))) : passo;
      horda.deslocar(e, c * leva, s * leva);
      if (feridos.has(e)) return;
      feridos.add(e);
      if (o.voltando && o.ida.has(e)) horda.molhar(e, dados.tempoMolhado, n.molha / 100);
      cena.danificar(e, n.dano * (o.voltando && naVolta ? naVolta.volta : 1) * atributos.dano, 'agua', o.x, o.y, 0);
    });
    if (o.t >= ida + volta) {
      this.recolher(o);
      cena.efeitos.anim('respingo', 5, o.x + c * inicio, o.y + s * inicio, { duracao: 0.25, camada: 11 });
    }
  }

  recolher(o) {
    o.viva = false;
    o.sprite.setVisible(false);
    o.sombra.setVisible(false);
    for (const p of o.roda) p.setVisible(false);
  }

  /** Nascente: um anel de água que abre e fecha em volta de onde ele nasceu. */
  moverRoda(o, dt, n, atributos, passo, virou) {
    const { cena, dados } = this;
    const { horda } = cena;
    if ((o.gotas -= dt) <= 0) {
      o.gotas = this.apice ? 0.02 : 0.035;
      const a = Math.random() * Math.PI * 2;
      cena.efeitos.fagulhas('agua', 1, o.x + Math.cos(a) * o.d, o.y + Math.sin(a) * o.d, 75);
    }
    if (virou) for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const px = o.x + Math.cos(a) * o.d;
      const py = o.y + Math.sin(a) * o.d;
      if (this.apice) cena.efeitos.anim('jato', 7, px, py - 24, { escala: 0.6, duracao: 0.4, camada: 12, eco: false });
      cena.efeitos.marcar('agua', px, py, 16);
    }
    const feridos = o.voltando ? o.volta : o.ida;
    const espessura = dados.espessura * atributos.area;
    horda.noCirculo(o.x, o.y, o.d + espessura, (e) => {
      const dx = e.x - o.x;
      const dy = e.y - o.y;
      const d = Math.hypot(dx, dy) || 1;
      if (Math.abs(d - o.d) > espessura + e.raio) return;
      // Na volta, ninguém é arrastado para dentro de você: a água solta a horda perto do meio.
      if (!o.voltando || d > 40) horda.deslocar(e, (dx / d) * passo, (dy / d) * passo);
      if (feridos.has(e)) return;
      feridos.add(e);
      if (o.voltando && o.ida.has(e)) horda.molhar(e, dados.tempoMolhado, n.molha / 100);
      cena.danificar(e, n.dano * atributos.dano, 'agua', o.x, o.y, 0);
    });
    if (o.t >= dados.ida + dados.volta) {
      this.recolher(o);
      cena.efeitos.anim('respingo', 5, o.x, o.y, { duracao: 0.25, camada: 11 });
    }
  }

  desenhar(tempo) {
    for (const o of this.ondas) {
      if (!o.viva) continue;
      if (o.redonda) {
        const q = Math.floor(tempo * 14) % 4;
        // Cada pedaço cobre a sua parte da volta, com uma sobra para não abrir fresta.
        const alto = (2 * o.d * Math.tan(Math.PI / PEDACOS) * 1.25) / 140;
        o.roda.forEach((p, i) => { const a = (i / PEDACOS) * Math.PI * 2; p.setVisible(true).setFrame(q).setRotation(a).setScale(o.voltando ? -0.7 : 0.8, alto).setPosition(Math.round(o.x + Math.cos(a) * o.d), Math.round(o.y + Math.sin(a) * o.d)); });
        continue;
      }
      o.sprite.setFrame(Math.floor(tempo * 14) % 4).setRotation(o.a).setScale(o.voltando ? -0.9 : 1, (o.meia * 2) / 140)
        .setPosition(Math.round(o.x + Math.cos(o.a) * o.d), Math.round(o.y + Math.sin(o.a) * o.d));
      // No último nível, uma segunda onda corre por baixo, um pouco atrás.
      const atras = o.d - (o.voltando ? -16 : 16);
      o.sombra.setVisible(this.apice).setFrame(o.sprite.frame.name).setRotation(o.a).setScale(o.sprite.scaleX * 1.25, o.sprite.scaleY * 1.1)
        .setPosition(Math.round(o.x + Math.cos(o.a) * atras), Math.round(o.y + Math.sin(o.a) * atras));
    }
  }
}
