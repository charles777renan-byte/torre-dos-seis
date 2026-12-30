import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Coroa de Granizo desperta: um pião de gelo ricocheteia de grupo em grupo, racha e se parte em lanças. */
export class PiaoDoInverno extends forma(Poder, 'coroa') {
  constructor(cena, dados) {
    super(cena, dados);
    this.risca = this.risco(3.8);
    this.piao = this.imagem('piao_gelo', 0, 16.2).setOrigin(0.5, 0.88);
    this.lancas = Array.from({ length: this.forma.lancas }, () => ({ sprite: this.imagem('lanca_piao', 0, nitida), t: 0, feridos: new Set() }));
    this.rastro = [];
    Object.assign(this, { x: null, y: 0, a: 0, resta: 0, rachado: 0, espera: 0, selo: dados.niveis[0].selo, som: 0 });
  }

  medidor() { return Math.min(1, this.rachado / this.selo); }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    this.relogio += dt;
    this.som -= dt;
    this.selo = n.selo;
    if (this.marcas.size > 300) this.marcas.clear();
    for (const l of this.lancas) if (l.t > 0) this.voar(l, dt, n, atributos);
    if (this.espera > 0) { this.espera -= dt; return; }
    if (this.x === null) { Object.assign(this, { x: jogador.x, y: jogador.y, resta: 0 }); this.rastro.length = 0; }
    if (this.resta <= 0) this.ricochetear();
    const passo = f.velocidade * (Math.hypot(jogador.x - this.x, jogador.y - this.y) > 260 ? 2 : 1) * dt;
    this.x += Math.cos(this.a) * passo;
    this.y += Math.sin(this.a) * passo;
    this.resta -= passo;
    const raio = f.raio * atributos.area;
    let bateu = 0;
    horda.noCirculo(this.x, this.y, raio, (e) => {
      if (!this.pode(e, f.intervalo)) return;
      bateu += e.tipo.chefe ? dados.rachaduraNoChefe : 1;
      this.ferir(e, n.dano, atributos, this.x, this.y, 70);
    });
    if (!bateu) return;
    this.rachado += bateu;
    if (this.som <= 0) { this.som = 0.16; tocar('coroa'); efeitos.anim('piao_bate', 5, this.x, this.y - 6, { escala: raio / 34, duracao: 0.24, camada: nitida, eco: false }); }
    if (this.rachado >= n.selo) this.partir(n, atributos);
  }

  /** Em linha reta até passar por alguém que esteja longe dele; sem ninguém, volta para você. */
  ricochetear() {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    const perto = horda.maisProximos(jogador.x, jogador.y, f.longe, 40);
    const longe = perto.filter((e) => Math.hypot(e.x - this.x, e.y - this.y) > 70);
    const lista = longe.length ? longe : perto;
    const giro = this.relogio * 1.7;
    const e = lista[Math.floor(Math.random() * lista.length)] ?? { x: jogador.x + Math.cos(giro) * 60, y: jogador.y + Math.sin(giro) * 45 };
    const [dx, dy] = [e.x - this.x, e.y - this.y];
    this.a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.12;
    this.resta = Math.hypot(dx, dy) + f.passa;
  }

  partir(n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    const { x, y } = this;
    const raio = 80 * atributos.area;
    efeitos.anim('nova_gelo', 7, x, y, { escala: raio / 80, duracao: 0.45, camada: 9, eco: false });
    efeitos.tremer(4, 220);
    tocar('selo');
    horda.noCirculo(x, y, raio, (e) => { horda.prender(e, dados.congela, n.explosao * 0.35 * atributos.dano, 'coroa'); this.ferir(e, n.explosao, atributos, x, y, 0); });
    const giro = Math.random();
    this.lancas.forEach((l, i) => {
      const a = giro + (i / this.lancas.length) * Math.PI * 2;
      Object.assign(l, { t: f.voo, x, y, vx: Math.cos(a) * f.corre, vy: Math.sin(a) * f.corre });
      l.feridos.clear();
      l.sprite.setVisible(true).setRotation(a);
    });
    this.piao.setVisible(false);
    Object.assign(this, { x: null, rachado: 0, espera: f.renasce * atributos.recarga });
  }

  voar(l, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    l.t -= dt;
    l.x += l.vx * dt;
    l.y += l.vy * dt;
    if (l.t <= 0) { l.sprite.setVisible(false); return; }
    cena.horda.noCirculo(l.x, l.y, f.raioLanca * atributos.area, (e) => {
      if (l.feridos.has(e.serie)) return;
      l.feridos.add(e.serie);
      cena.horda.prender(e, dados.congela * 0.6, n.dano * 0.3 * atributos.dano, 'coroa');
      this.ferir(e, n.explosao * f.lanca, atributos, l.x - l.vx, l.y - l.vy, 60);
    });
  }

  desenhar(tempo) {
    const ha = this.x !== null;
    const g = this.risca.clear().setVisible(ha);
    for (const l of this.lancas) if (l.t > 0) l.sprite.setPosition(Math.round(l.x), Math.round(l.y));
    this.piao.setVisible(ha);
    if (!ha) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    lembrar(this.rastro, x, y, 16);
    if (this.rastro.length > 6) fita(g, this.rastro, 7, [[1, 0x3a8ad0], [0.65, 0xdff8ff]]);
    this.piao.setFrame(Math.floor(tempo * 18) % 4 + (this.medidor() > 0.6 ? 4 : 0)).setPosition(x, y + 6).setRotation(Math.cos(this.a) * 0.2 + Math.sin(tempo * 11) * 0.05).setScale((this.forma.raio / 34) * Math.min(1.4, this.areaMinha ?? this.cena.atuais.area ?? 1));
  }
}
