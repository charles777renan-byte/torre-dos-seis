import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;
const CORES = [0xff8a5a, 0xffd860, 0x7affb8, 0x7ad8ff, 0xb090ff, 0xffffff];
const VOLTA = [[0, 2], [2, 4], [4, 0], [1, 3], [3, 5], [5, 1]]; // a estrela, salto por salto

/** Prisma desperto: seis espelhos em volta de você. O feixe salta de um a outro, fecha uma estrela e ela dispara para fora. */
export class CasaDosEspelhos extends forma(Poder, 'prisma') {
  constructor(cena, dados) {
    super(cena, dados);
    this.feixes = CORES.map((cor) => this.imagem('feixe', 0, nitida - 0.1).setOrigin(0, 0.5).setTint(cor));
    this.espelhos = CORES.map(() => ({ sprite: this.imagem('espelho_prisma', 0, nitida), x: 0, y: 0, acende: 0 }));
    Object.assign(this, { fase: 'carga', carga: 0.5, feitos: 0, t: 0, tique: 0, giro: 0, x: cena.jogador.x, y: cena.jogador.y });
  }

  medidor() { return this.fase === 'carga' ? Math.min(1, this.carga) : 1; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.x = jogador.x;
    this.y = jogador.y;
    this.giro += f.giro * dt * (this.fase === 'carga' ? 2.4 : 1);
    this.raio = f.raio * Math.min(1.4, atributos.area);
    this.largura = f.largura * atributos.area;
    this.fora = f.fora * atributos.area;
    this.espelhos.forEach((m, i) => {
      const a = this.giro + (i / 6) * Math.PI * 2;
      m.x = this.x + Math.cos(a) * this.raio;
      m.y = this.y + Math.sin(a) * this.raio * 0.86;
      m.acende -= dt;
    });
    if (this.fase === 'carga') {
      this.carga += (dt * (jogador.parada ? 1.6 : 1)) / (f.recarga * atributos.recarga);
      if (this.carga < 1 || !horda.maisProximos(this.x, this.y, this.raio + 90, 1).length) return;
      Object.assign(this, { fase: 'salta', carga: 0, feitos: 0, t: 0, tique: 0 });
    }
    this.t -= dt;
    if (this.fase === 'salta' && this.t <= 0) {
      if (this.feitos < 6) {
        const [a, b] = VOLTA[this.feitos++];
        this.t = f.salto;
        this.espelhos[a].acende = this.espelhos[b].acende = 0.14;
        this.queimar([[this.espelhos[a], this.espelhos[b]]], n.dano, n, atributos);
        if (this.feitos % 2) tocar('gelo', this.espelhos[b]);
      } else { this.fase = 'brilha'; this.t = f.brilha; tocar('prisma', this); }
    }
    if (this.fase === 'brilha') {
      if ((this.tique -= dt) <= 0) { this.tique = f.ritmo; this.queimar(this.linhas(), n.dano, n, atributos); }
      if (this.t <= 0) this.disparar(n, atributos);
    } else if (this.fase === 'fora' && this.t <= 0) this.fase = 'carga';
  }

  linhas() { return VOLTA.slice(0, this.feitos).map(([a, b]) => [this.espelhos[a], this.espelhos[b]]); }

  /** Quem está em dois feixes ao mesmo tempo leva um golpe só. */
  queimar(linhas, dano, n, atributos, congela = 0) {
    const { horda } = this.cena;
    const atingidos = new Set();
    for (const [a, b] of linhas) horda.naFaixa(a.x, a.y, b.x, b.y, this.largura, (e) => atingidos.add(e));
    for (const e of atingidos) {
      if (congela) horda.prender(e, congela, n.dano * atributos.dano, 'prisma');
      this.ferir(e, dano, atributos, this.x, this.y, 10);
    }
  }

  disparar(n, atributos) {
    const { cena, forma: f } = this;
    this.fase = 'fora';
    this.t = f.dura;
    this.queimar(this.raiosDeFora(), n.dano * f.fim, n, atributos, n.congela);
    cena.efeitos.anim('estrela_prisma', 6, this.x, this.y, { escala: this.raio / 108, angulo: this.giro, duracao: 0.42, camada: 9, eco: false });
    cena.horda.noCirculo(this.x, this.y, this.raio * 0.86, (e) => { cena.horda.prender(e, n.congela, n.dano * atributos.dano, 'prisma'); this.ferir(e, n.dano, atributos, this.x, this.y, 90); });
    for (const m of this.espelhos) m.acende = f.dura;
    cena.efeitos.tremer(3, 200);
    tocar('eclipse', this);
  }

  raiosDeFora() {
    return this.espelhos.map((m) => {
      const a = Math.atan2(m.y - this.y, m.x - this.x);
      return [m, { x: m.x + Math.cos(a) * this.fora, y: m.y + Math.sin(a) * this.fora }];
    });
  }

  desenhar(tempo) {
    if (!this.raio) return;
    const fora = this.fase === 'fora';
    const linhas = fora ? this.raiosDeFora() : this.fase === 'carga' ? [] : this.linhas();
    const q = Math.floor(tempo * 20) % 4;
    this.feixes.forEach((s, i) => {
      const l = linhas[i];
      s.setVisible(Boolean(l));
      if (!l) return;
      const [dx, dy] = [l[1].x - l[0].x, l[1].y - l[0].y];
      s.setPosition(Math.round(l[0].x), Math.round(l[0].y)).setRotation(Math.atan2(dy, dx)).setFrame(q).setScale(Math.hypot(dx, dy) / 252, (this.largura / 24) * (fora ? 1.3 : 0.75));
    });
    this.espelhos.forEach((m, i) => m.sprite.setVisible(true).setFrame(m.acende > 0 ? 2 : Math.floor(tempo * 2 + i) % 5 === 0 ? 1 : 0).setPosition(Math.round(m.x), Math.round(m.y + Math.sin(tempo * 2 + i) * 2)).setFlipX(m.x < this.x));
  }
}
