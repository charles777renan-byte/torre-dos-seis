import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Relâmpago em Brasa desperto: riscos de inimigo em inimigo ficam no ar e, depois de uma pausa, cortam todos juntos. */
export class MilCortes extends forma(Poder, 'dancaTrovao') {
  constructor(cena, dados) {
    super(cena, dados);
    this.fio = this.risco(nitida);
    this.riscos = []; // { x1, y1, x2, y2 }
    Object.assign(this, { espera: 0.3, fase: 'espera', falta: 0, t: 0, ponta: null });
  }

  medidor() { return this.fase === 'espera' ? Math.max(0, Math.min(1, 1 - this.espera / this.forma.recarga)) : 1; }

  avancar(dt, n, atributos) {
    const { forma: f } = this;
    const { jogador, horda } = this.cena;
    this.espera -= dt;
    this.t -= dt;
    if (this.fase === 'espera') {
      if (this.espera > 0 || !horda.maisProximos(jogador.x, jogador.y, f.longe, 1).length) return;
      Object.assign(this, { fase: 'risca', falta: f.riscos, t: 0, ponta: { x: jogador.x, y: jogador.y } });
      this.riscos.length = 0;
    }
    if (this.fase === 'risca') {
      while (this.falta && this.t <= 0) { this.t += f.entre; this.falta--; this.riscar(); }
      if (!this.falta) { this.fase = 'pausa'; this.t = f.pausa; }
    } else if (this.fase === 'pausa' && this.t <= 0) {
      this.cortar(n, atributos);
      this.fase = 'some';
      this.t = f.some;
    } else if (this.fase === 'some' && this.t <= 0) {
      this.riscos.length = 0;
      this.fase = 'espera';
      this.espera = f.recarga * atributos.recarga;
    }
  }

  /** Cada risco sai de onde o último parou e passa por dentro de alguém. */
  riscar() {
    const { cena, forma: f, ponta: p } = this;
    const { jogador, horda, efeitos } = cena;
    const perto = horda.maisProximos(jogador.x, jogador.y, f.longe, 40);
    const longe = perto.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) > 60);
    const e = (longe.length ? longe : perto)[Math.floor(Math.random() * (longe.length || perto.length))];
    let a = e ? Math.atan2(e.y - p.y, e.x - p.x) : Math.random() * Math.PI * 2;
    if (e && Math.hypot(e.x - p.x, e.y - p.y) < 12) a = Math.random() * Math.PI * 2;
    const d = (e ? Math.hypot(e.x - p.x, e.y - p.y) : 80) + f.passa;
    let [x2, y2] = [p.x + Math.cos(a) * d, p.y + Math.sin(a) * d];
    const fora = Math.hypot(x2 - jogador.x, y2 - jogador.y) / (f.longe + f.passa);
    if (fora > 1) { x2 = jogador.x + (x2 - jogador.x) / fora; y2 = jogador.y + (y2 - jogador.y) / fora; }
    this.riscos.push({ x1: p.x, y1: p.y, x2, y2 });
    efeitos.imagem(x2, y2, this.riscos.length % 2 ? 0xffc23c : 0xff7a2c, { quadro: 'corte_1', espelhar: x2 < p.x, duracao: 0.3 });
    this.ponta = { x: x2, y: y2 };
    jogador.posar('corte_1', 0.1);
    if (this.riscos.length % 3 === 1) tocar('dancaTrovao');
  }

  cortar(n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos, jogador } = cena;
    const vezes = new Map();
    for (const r of this.riscos) horda.naFaixa(r.x1, r.y1, r.x2, r.y2, f.largura * atributos.area, (e) => vezes.set(e, (vezes.get(e) ?? 0) + 1));
    let faiscas = 0;
    for (const [e, v] of vezes) {
      horda.prender(e, dados.trava);
      if (faiscas++ < 14) efeitos.anim('mil_faisca', 6, e.x, e.y - 4, { escala: v > 1 ? 1.3 : 0.9, angulo: (e.serie % 7) * 0.4, duracao: 0.32, camada: nitida, eco: false });
      this.ferir(e, n.dano * 2 * (1 + f.cruzado * (Math.min(f.maximo, v) - 1)), atributos, jogador.x, jogador.y, 60);
    }
    efeitos.tremer(3.5, 160);
    tocar('sentenca');
  }

  desenhar() {
    const g = this.fio.clear().setVisible(this.riscos.length > 0);
    const some = this.fase === 'some' ? Math.max(0, this.t / this.forma.some) : 0;
    for (const { x1, y1, x2, y2 } of this.riscos) {
      const d = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d];
      const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
      // Antes do golpe, um fio; no golpe, uma lâmina larga que afina.
      for (const [cor, meia] of some ? [[0xff5a1c, 9], [0xffc23c, 6.5], [0xffffff, 3.6]] : [[0xff9a3c, 1.3], [0xffffff, 0.6]]) {
        const l = meia * (some || 1);
        g.fillStyle(cor, 1).fillTriangle(x1 - ux * 12, y1 - uy * 12, mx - uy * l, my + ux * l, mx + uy * l, my - ux * l).fillTriangle(x2 + ux * 12, y2 + uy * 12, mx - uy * l, my + ux * l, mx + uy * l, my - ux * l);
      }
    }
  }
}
