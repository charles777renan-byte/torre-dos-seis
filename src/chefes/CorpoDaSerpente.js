import { COR } from '../arte/paleta.js';

const PECAS = 24; // imagens de um corpo inteiro
const SURGE = 0.16;
const ONDA = 0.012; // segundos entre uma peça e a seguinte: ele se ergue da cabeça para o rabo
const SOME = 0.45;
const ARCO = 36; // altura do meio do arco
const PE = 12; // quanto o arco começa a subir antes da passagem
const DEITADO = 0.6; // inclinado mais que isto, um arco não se lê: ali o corpo mergulha
const { PI, cos, sin, abs, min, max, round, hypot, floor } = Math;

/** Um trecho do corpo fora da água. Só a aparência: quem segura é o segmento das barreiras. */
export class CorpoDaSerpente {
  constructor(cena) {
    this.pecas = Array.from({ length: PECAS }, () => ({ x: 0, y: 0, alto: 0, funda: false, sprite: cena.add.image(0, 0, 'arte', 'serpente_corpo_0').setVisible(false) }));
    this.vaos = Array.from({ length: 2 }, () => ({ x: 0, y: 0 }));
    this.t = -1; // -1: recolhido
    this.some = -1;
    this.angulo = 0;
  }

  get fora() { return this.t >= 0 && this.some < 0; }

  /** Ergue o corpo de (x, y) a (x2, y2), com as mesmas passagens do segmento. "pontas" põe rabo nos dois lados. */
  estender(x, y, x2, y2, { vaos, meia }, pontas = false) {
    const d = hypot(x2 - x, y2 - y);
    const ux = (x2 - x) / d;
    const uy = (y2 - y) / d;
    this.t = 0;
    this.some = -1;
    this.angulo = Math.atan2(uy, ux);
    this.deCostas = ux < 0; // para a esquerda, as peças giram meia volta: a luz continua vindo de cima
    this.meia = meia;
    this.pontas = pontas;
    const deitado = abs(uy) < DEITADO;
    vaos.forEach((v, i) => { this.vaos[i].x = x + ux * v; this.vaos[i].y = y + uy * v; });
    this.pecas.forEach((p, i) => {
      const c = (i / (PECAS - 1)) * d;
      p.x = x + ux * c;
      p.y = y + uy * c;
      p.alto = 0;
      p.funda = false;
      for (const v of vaos) {
        const q = abs(c - v) / (meia + PE);
        if (q >= 1) continue;
        if (deitado) p.alto = ARCO * Math.sqrt(1 - q * q);
        else p.funda = abs(c - v) < meia - 4;
      }
      p.sprite.setFrame(this.ehPonta(i) ? 'serpente_rabo' : `serpente_corpo_${i % 3}`);
    });
  }

  /** Rabo no fim e, quando a cabeça não está nele, também no começo. */
  ehPonta(i) { return i === PECAS - 1 || (this.pontas && !i); }

  giroDaPeca(i) { return this.angulo + (this.ehPonta(i) ? (i ? 0 : PI) : this.deCostas ? PI : 0); }

  recolher() { if (this.fora) this.some = 0; }

  esconder() {
    this.t = -1;
    this.some = -1;
    for (const p of this.pecas) p.sprite.setVisible(false);
  }

  avancar(dt) {
    if (this.t < 0) return;
    this.t += dt;
    if (this.some >= 0 && (this.some += dt) > SOME) this.esconder();
  }

  /** "g" recebe a marca azul das passagens. */
  desenhar(g, base) {
    if (this.t < 0) return;
    const indo = this.some < 0 ? 0 : this.some / SOME;
    this.pecas.forEach((p, i) => {
      const f = min(1, max(0, (this.t - i * ONDA) / SURGE));
      const s = p.sprite;
      if (f <= 0) { s.setVisible(false); return; }
      const deriva = sin(this.t * 2.4 - i * 0.7) * 2; // respira
      const y = p.y + (1 - f) * 22 + indo * 20 - p.alto * f * (1 - indo) + (p.alto ? 0 : deriva);
      const cima = p.alto > 14; // o arco passa por cima de você
      s.setPosition(round(p.x), round(y)).setRotation(this.giroDaPeca(i)).setFlipY(this.ehPonta(i) && this.deCostas !== !i).setAlpha((p.funda ? 0.22 : 1) * f * (1 - indo))
        .setDepth(cima ? 20.2 + i * 1e-3 : p.funda ? 9.2 : 9.7 + max(-0.08, min(0.08, (p.y - base) / 4000)) + i * 1e-4).setVisible(true);
    });
    if (indo || this.t < 0.3) return;
    const pulsa = 0.5 + 0.5 * sin(this.t * 5);
    for (const v of this.vaos) {
      g.fillStyle(COR.seguro, 0.14 + 0.1 * pulsa).fillEllipse(v.x, v.y + 6, this.meia * 2 - 6, 36);
      g.lineStyle(2, COR.seguro, 0.55 + 0.3 * pulsa).strokeEllipse(v.x, v.y + 6, this.meia * 2 - 6, 36);
    }
  }

  /** Aperto: as peças viram um pedaço do anel, da fração "de" até a "ate" do arco que começa em "angulo". */
  enrolar(x, y, raio, angulo, arco, de, ate, alfa) {
    const cabem = max(2, min(PECAS, floor((arco * raio * (ate - de)) / 23)));
    this.pecas.forEach((p, i) => {
      if (i >= cabem) { p.sprite.setVisible(false); return; }
      const a = angulo + arco * (de + ((ate - de) * i) / (cabem - 1));
      p.sprite.setFrame(`serpente_corpo_${i % 3}`).setPosition(round(x + cos(a) * raio), round(y + sin(a) * raio)).setRotation(a - PI / 2 + (sin(a) < 0 ? PI : 0)).setFlipY(false).setAlpha(alfa).setDepth(9.7 + sin(a) * 0.05).setVisible(true);
    });
  }

  destruir() { for (const p of this.pecas) p.sprite.destroy(); this.pecas = []; this.t = -1; }
}
