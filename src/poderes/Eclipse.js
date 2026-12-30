import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Sombra + Luz: um disco puxa a horda na sombra e explode em feixes. */
export class Eclipse extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.x = cena.jogador.x;
    this.y = cena.jogador.y;
    this.fase = 'descanso';
    this.t = 0.2;
    this.tique = 0;
    this.giro = 0;
    this.succao = this.imagem('succao', 0, 4).setAlpha(0.6);
    this.disco = this.imagem('eclipse', 0, 16);
    this.guardas = [0, 1, 2, 3].map(() => this.imagem('arte', 'slime_s0', 11.5).setAlpha(0.85));
    this.feixes = Array.from({ length: 12 }, () => this.imagem('feixe', 0, 13).setOrigin(0, 0.5));
  }

  medidor() {
    return this.fase === 'sombra' ? 1 - this.t / this.dados.tempoSombra : this.fase === 'luz' ? 1 : 0;
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.t -= dt;
    if (this.fase === 'descanso') {
      this.x += (jogador.x - this.x) * Math.min(1, dt * 6);
      this.y += (jogador.y - 34 - this.y) * Math.min(1, dt * 6);
      if (this.t > 0) return;
      const alvo = horda.maisDenso(jogador.x, jogador.y, 210);
      if (!alvo) return;
      // Fica afastado de Asahi para não puxar a horda para cima dela.
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      const d = Math.max(dados.distancia, Math.min(150, Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y)));
      this.dx = jogador.x + Math.cos(a) * d;
      this.dy = jogador.y + Math.sin(a) * d;
      this.fase = 'sombra';
      this.t = dados.tempoSombra;
      tocar('eclipse');
      return;
    }
    const raio = n.raio * atributos.area;
    this.escala = raio / 100;
    if (this.fase === 'sombra') {
      this.x += (this.dx - this.x) * Math.min(1, dt * 9);
      this.y += (this.dy - this.y) * Math.min(1, dt * 9);
      horda.noCirculo(this.x, this.y, raio, (e) => horda.puxar(e, this.x, this.y, dados.puxao, dt));
      this.tique -= dt;
      if (this.tique <= 0) {
        this.tique = dados.ritmo;
        horda.noCirculo(this.x, this.y, raio * 0.7, (e) => cena.danificar(e, n.dano * atributos.dano, 'eclipse', this.x, this.y, 0));
      }
      if (this.t > 0) return;
      this.fase = 'luz';
      this.t = dados.tempoLuz;
      this.n = n;
      this.giro = Math.random() * Math.PI;
      this.comprimento = dados.comprimento * atributos.area;
      this.explodir(n, atributos);
      efeitos.tremer(3.5, 220);
      tocar('eclipseLuz');
    } else if (this.t <= 0) {
      this.fase = 'descanso';
      this.t = dados.descanso * atributos.recarga;
    }
  }

  /** Cada inimigo é ferido uma vez, mesmo onde os feixes se cruzam. */
  explodir(n, atributos) {
    const { cena, dados } = this;
    const atingidos = new Set();
    for (let i = 0; i < n.feixes; i++) {
      const a = this.giro + (i / n.feixes) * Math.PI * 2;
      cena.horda.naFaixa(this.x, this.y, this.x + Math.cos(a) * this.comprimento, this.y + Math.sin(a) * this.comprimento, dados.largura, (e) => atingidos.add(e));
    }
    this.provar(atingidos.size);
    for (const e of atingidos) cena.danificar(e, n.explosao * atributos.dano, 'eclipse', this.x, this.y, 170);
    cena.efeitos.luz.explode(24, this.x, this.y);
  }

  desenhar(tempo) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const luz = this.fase === 'luz';
    const q = Math.floor(tempo * 10) % 4;
    this.disco.setVisible(true).setPosition(x, y).setFrame(luz ? 4 + q : q).setScale(this.fase === 'descanso' ? 0.5 : luz ? 1.4 : 1);
    this.succao.setVisible(this.fase === 'sombra').setPosition(x, y).setFrame(3 - q).setScale(this.escala ?? 1);
    this.guardas.forEach((g, i) => {
      const a = tempo * 2.2 + (i / 4) * Math.PI * 2;
      g.setVisible(this.fase === 'sombra').setPosition(Math.round(x + Math.cos(a) * 46), Math.round(y + Math.sin(a) * 34)).setFlipX(Math.sin(a) > 0).setFrame(`slime_s${(q + i) % 4}`);
    });
    this.feixes.forEach((f, i) => {
      const ativo = luz && i < this.n.feixes;
      f.setVisible(ativo);
      if (ativo) f.setPosition(x, y).setRotation(this.giro + (i / this.n.feixes) * Math.PI * 2).setFrame(q).setScale(this.comprimento / 264, (this.t / this.dados.tempoLuz) * 0.75);
    });
  }
}
