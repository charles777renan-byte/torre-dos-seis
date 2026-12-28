import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const TRECHO = 9; // distância entre dois pontos de um rio de lava

/** Coração de Magma desperto: um vulcão que não apaga. Rios de lava saem dele atrás da horda, e os mortos o fazem explodir. */
export class CaldeiraViva extends forma(Poder, 'magma') {
  constructor(cena, dados) {
    super(cena, dados);
    this.leito = this.risco(3.9);
    this.monte = this.imagem('caldeira', 0, 9.5).setOrigin(0.5, 0.78);
    this.rios = Array.from({ length: this.forma.rios }, () => ({ t: 0, a: 0, onda: 0, longe: 0, pontos: [] }));
    this.chuva = Array.from({ length: 12 }, () => ({ sprite: this.imagem('rocha', 0, 21).setTint(0xff9a5c), t: -1 }));
    Object.assign(this, { x: null, y: 0, muda: 0, nasce: 0, golpe: 0, mortos: 0, desvio: 0 });
  }

  medidor() { return Math.min(1, this.mortos / this.forma.mortos); }

  aoAbater(e) { if (this.x !== null && Math.hypot(e.x - this.x, e.y - this.y) < this.dados.perto * 1.4) this.mortos++; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.muda -= dt;
    this.nasce = Math.max(0, this.nasce - dt);
    const longe = this.x === null || Math.hypot(jogador.x - this.x, jogador.y - this.y) > f.segue;
    if (longe && this.muda <= 0) this.brotar(jogador);
    if (this.x === null) return;
    for (const r of this.rios) this.correr(r, dt, atributos);
    if ((this.golpe -= dt) <= 0) {
      this.golpe = f.ritmo * atributos.recarga;
      this.escaldar(n, atributos);
    }
    if (this.mortos >= f.mortos) this.explodir(n, atributos);
    for (const r of this.chuva) {
      if (r.t < 0 || (r.t += dt) < dados.voo) continue;
      r.t = -1;
      r.sprite.setVisible(false);
      const raio = dados.raioRocha * 1.2 * atributos.area;
      cena.efeitos.explosao(r.x2, r.y2, raio, false);
      horda.noCirculo(r.x2, r.y2, raio, (e) => this.ferir(e, n.dano, atributos, r.x2, r.y2, 60));
    }
  }

  brotar({ x, y }) {
    Object.assign(this, { x, y, muda: 3, nasce: 0.35 });
    for (const r of this.rios) r.t = 0;
    this.cena.efeitos.explosao(x, y, 46);
    tocar('magma');
  }

  /** Cada rio dura um pouco e renasce virado para outro inimigo. */
  correr(r, dt, atributos) {
    const { cena, forma: f } = this;
    if ((r.t -= dt) <= 0) {
      const perto = cena.horda.maisProximos(this.x, this.y, f.comprimento * 1.2, 24);
      const alvo = perto[Math.floor(Math.random() * perto.length)];
      if (!alvo) { r.t = 0.2; r.pontos.length = 0; r.longe = 0; return; }
      Object.assign(r, { t: f.duraRio, a: Math.atan2(alvo.y - this.y, alvo.x - this.x), onda: Math.random() * 6, longe: 0 });
    }
    r.longe = Math.min(f.comprimento * atributos.area, r.longe + f.corre * dt);
    r.pontos.length = 0;
    for (let d = 14; d < r.longe; d += TRECHO) {
      const lado = Math.sin(d / 21 + r.onda) * Math.min(12, d / 6);
      r.pontos.push(this.x + Math.cos(r.a) * d - Math.sin(r.a) * lado, this.y + Math.sin(r.a) * d + Math.cos(r.a) * lado);
    }
  }

  escaldar(n, atributos) {
    const { cena, dados, forma: f, x, y } = this;
    const pegos = new Set();
    cena.horda.noCirculo(x, y, dados.raioLava * 1.3 * atributos.area, (e) => pegos.add(e));
    for (const r of this.rios) {
      for (let i = 0; i < r.pontos.length; i += 4) cena.horda.noCirculo(r.pontos[i], r.pontos[i + 1], f.meia * atributos.area, (e) => pegos.add(e));
    }
    for (const e of pegos) {
      cena.horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'magma');
      cena.horda.tontear(e, 0.35);
      this.ferir(e, n.dano * f.parte, atributos, x, y, 20);
    }
    if (pegos.size) tocar('magmaCospe', { x, y });
  }

  explodir(n, atributos) {
    const { cena, forma: f, x, y } = this;
    this.mortos = 0;
    const raio = f.raio * atributos.area;
    cena.efeitos.anim('caldeira_fim', 7, x, y, { escala: raio / 84, duracao: 0.5, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.tremer(4, 260);
    tocar('magma');
    const { x: hx, y: hy } = cena.jogador;
    cena.horda.noCirculo(x, y, raio, (e) => this.ferir(e, n.dano * f.explode, atributos, hx, hy, 180));
    const alvos = cena.horda.maisProximos(x, y, this.dados.alcance * 1.3, 30);
    for (const r of this.chuva) {
      if (r.t >= 0 || !alvos.length) continue;
      const a = alvos.splice(Math.floor(Math.random() * alvos.length), 1)[0];
      Object.assign(r, { t: 0, x, y: y - 34, x2: a.x, y2: a.y });
      r.sprite.setVisible(true);
    }
  }

  desenhar(tempo) {
    const g = this.leito.clear().setVisible(this.x !== null);
    if (this.x === null) return;
    const meia = this.forma.meia * (this.areaMinha ?? this.cena.atuais.area);
    for (const r of this.rios) {
      if (r.pontos.length < 4) continue;
      const fina = Math.min(1, r.t / 0.5); // some afinando
      fita(g, r.pontos, meia * fina, [[1, 0x4a1420], [0.82, 0xc8321a], [0.55, 0xff8a24], [0.24, 0xfff0a0]]);
      // Bolhas claras descem com a corrente.
      const total = r.pontos.length / 2;
      for (let k = 0; k < 4; k++) {
        const i = Math.floor((tempo * 14 + k * 5) % total) * 2;
        g.fillStyle(0xfff6c8, 1).fillRect(Math.round(r.pontos[i]) - 1, Math.round(r.pontos[i + 1]) - 2 + (k % 2) * 3, 3, 2);
      }
    }
    this.monte.setVisible(true).setFrame(Math.floor(tempo * 7) % 4).setPosition(Math.round(this.x), Math.round(this.y) + 12)
      .setScale(1 + 0.18 * this.medidor(), (1 + 0.18 * this.medidor()) * (1 - this.nasce / 0.35)).setDepth(this.y > this.cena.jogador.y + 6 ? 20.3 : 9.5);
    for (const r of this.chuva) {
      if (r.t < 0) continue;
      const k = r.t / this.dados.voo;
      r.sprite.setFrame(Math.floor(tempo * 18) % 4).setPosition(Math.round(r.x + (r.x2 - r.x) * k), Math.round(r.y + (r.y2 - r.y) * k - Math.sin(k * Math.PI) * 70));
    }
  }
}
