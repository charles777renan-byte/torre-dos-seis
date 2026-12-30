import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Brasa Eterna desperta: um titã que só se vê pelos pés anda por cima da horda, e cada pegada queima de novo. */
export class PassosDoTita extends forma(Poder, 'brasaEterna') {
  constructor(cena, dados) {
    super(cena, dados);
    this.pegadas = Array.from({ length: 12 }, () => ({ sprite: this.imagem('pegada_tita', 0, 3.8), vezes: 0, feitas: 0, t: 0, x: 0, y: 0, a: 0, lado: 1 }));
    this.sombra = this.imagem('pegada_tita', 3, 3.9);
    this.pe = this.imagem('pe_tita', 0, nitida).setOrigin(0.5, 0.86);
    Object.assign(this, { x: null, y: 0, a: 0, lado: 1, espera: 0.3, cai: null, solta: 0 });
  }

  medidor() { return this.pegadas.filter((p) => p.vezes > 0).length / this.pegadas.length; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    this.solta -= dt;
    if (this.x === null) { this.x = jogador.x; this.y = jogador.y; }
    if (this.cai) {
      if ((this.cai.t -= dt) <= 0) this.pisar(n, atributos);
    } else if (this.espera <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, f.longe, 50);
      if (alvo) this.levantar(alvo, atributos);
    }
    for (const p of this.pegadas) {
      if (p.vezes <= 0 || (p.t -= dt) > 0) continue;
      p.vezes--;
      p.feitas++;
      p.t = f.volta;
      this.queimar(p, f.parte * (1 + p.feitas * this.dados.cresce), n, atributos);
    }
  }

  /** Um passo de gigante na direção do grupo: longe, ele atravessa a tela em dois ou três. */
  levantar(alvo, atributos) {
    const { forma: f } = this;
    const [dx, dy] = [alvo.x - this.x, alvo.y - this.y];
    const d = Math.hypot(dx, dy);
    if (d > 6) this.a = Math.atan2(dy, dx);
    const passo = d > f.passo * 2.5 ? d - f.passo : Math.min(d, f.passo);
    this.x += Math.cos(this.a) * passo;
    this.y += Math.sin(this.a) * passo;
    this.lado = -this.lado;
    this.cai = { t: f.cai, x: this.x - Math.sin(this.a) * this.lado * f.lado, y: this.y + Math.cos(this.a) * this.lado * f.lado };
    this.espera = f.cada * atributos.recarga;
  }

  pisar(n, atributos) {
    const { cena, forma: f, cai: c } = this;
    this.cai = null;
    this.solta = 0.16;
    this.ultimo = c;
    const p = this.pegadas.find((q) => q.vezes <= 0) ?? this.pegadas.reduce((a, b) => (a.vezes < b.vezes ? a : b));
    Object.assign(p, { x: c.x, y: c.y, a: this.a, lado: this.lado, vezes: n.vezes, feitas: 0, t: f.volta });
    cena.efeitos.tremer(4, 130);
    cena.efeitos.pedacos.explode(7, c.x, c.y);
    this.queimar(p, 1, n, atributos);
  }

  queimar(p, parte, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    const raio = f.raio * atributos.area * (1 + p.feitas * 0.12);
    efeitos.anim('pegada_fogo', 6, p.x, p.y, { escala: raio / 46, angulo: p.a + Math.PI / 2, inverter: p.lado < 0, duracao: 0.42, camada: fundo, eco: false });
    tocar(p.feitas ? 'brasaVolta' : 'eraDePedra', p);
    horda.noCirculo(p.x, p.y, raio, (e) => {
      if (!p.feitas) horda.tontear(e, 0.6);
      horda.queimar(e, dados.tempoQueima, dados.queima * parte * atributos.dano, 'brasaEterna');
      this.ferir(e, n.dano * parte, atributos, p.x, p.y, p.feitas ? 30 : 80);
    });
  }

  desenhar(tempo) {
    const area = this.areaMinha ?? this.cena.atuais.area ?? 1;
    for (const p of this.pegadas) {
      const ha = p.vezes > 0;
      p.sprite.setVisible(ha);
      if (ha) p.sprite.setFrame(p.t < 0.3 ? 2 : Math.floor(tempo * 5 + p.feitas) % 2).setPosition(Math.round(p.x), Math.round(p.y)).setRotation(p.a + Math.PI / 2).setFlipX(p.lado < 0).setScale(area * (1 + p.feitas * 0.12));
    }
    const c = this.cai ?? (this.solta > 0 ? this.ultimo : null);
    this.pe.setVisible(Boolean(c));
    this.sombra.setVisible(Boolean(this.cai));
    if (!c) return;
    const alto = this.cai ? (this.cai.t / this.forma.cai) ** 0.6 * 130 : 0;
    this.pe.setFrame(this.cai ? 0 : 1).setPosition(Math.round(c.x), Math.round(c.y - alto) + 14).setFlipX(Math.cos(this.a) < 0).setScale(area).setAlpha(Math.hypot(c.x - this.cena.jogador.x, c.y - 30 - this.cena.jogador.y) < 60 ? 0.6 : 1);
    if (this.cai) this.sombra.setPosition(Math.round(c.x), Math.round(c.y)).setRotation(this.a + Math.PI / 2).setFlipX(this.lado < 0).setScale(area * (1 - alto / 260));
  }
}
