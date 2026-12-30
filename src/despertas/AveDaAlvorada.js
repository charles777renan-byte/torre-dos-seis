import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Revoada Clara desperta: uma ave só, enorme, que cruza a horda de ponta a ponta e deixa cair penas acesas. */
export class AveDaAlvorada extends forma(Poder, 'revoada') {
  constructor(cena, dados) {
    super(cena, dados);
    this.cauda = this.risco(nitida - 0.02);
    this.sombra = this.imagem('sombra_ave', 0, 4);
    this.ave = this.imagem('ave_alvorada', 0, 21.5);
    this.penas = Array.from({ length: 22 }, () => ({ sprite: this.imagem('pena_acesa', 0, nitida), t: -1, x: 0, y: 0 }));
    this.rastro = [];
    this.folga = dados.curaPorSegundo;
    Object.assign(this, { x: null, y: 0, a: 0, alvo: null, rasante: false, solta: 0, canto: 0 });
  }

  medidor() { return this.folga / this.forma.curaPorSegundo; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.canto -= dt;
    if (this.marcas.size > 200) this.marcas.clear();
    this.folga = Math.min(f.curaPorSegundo, this.folga + f.curaPorSegundo * dt);
    if (this.x === null) { this.x = jogador.x - 160; this.y = jogador.y - 90; }
    if (!this.alvo) this.mirar(jogador, horda);
    const [ax, ay] = this.alvo;
    const quer = Math.atan2(ay - this.y, ax - this.x);
    const erro = Math.atan2(Math.sin(quer - this.a), Math.cos(quer - this.a));
    this.a += Math.max(-f.curva * dt, Math.min(f.curva * dt, erro));
    const v = f.velocidade * (Math.abs(erro) > 1 ? 0.7 : 1) * dt;
    this.x += Math.cos(this.a) * v;
    this.y += Math.sin(this.a) * v;
    if (Math.hypot(ax - this.x, ay - this.y) < 26 || (this.prazo -= dt) <= 0) this.alvo = null;
    horda.noCirculo(this.x, this.y, f.asa * atributos.area, (e) => {
      if (!this.pode(e, f.intervalo)) return;
      this.ferir(e, n.dano * f.garra, atributos, this.x - Math.cos(this.a) * 30, this.y - Math.sin(this.a) * 30, 70);
      this.curar();
    });
    if ((this.solta -= dt) <= 0) {
      this.solta = f.cadaPena * atributos.recarga;
      const p = this.penas.find((q) => q.t < 0);
      const s = (Math.random() - 0.5) * 70;
      if (p) { Object.assign(p, { t: 0, x: this.x - Math.sin(this.a) * s, y: this.y + Math.cos(this.a) * s }); p.sprite.setVisible(true); }
    }
    for (const p of this.penas) if (p.t >= 0) this.pousar(p, dt, n, atributos);
  }

  /** Mira um ponto depois do grupo mais cheio, para passar por cima dele inteiro. */
  mirar(jogador, horda) {
    const alvo = horda.maisDenso(jogador.x, jogador.y, 200, 50);
    const [bx, by] = alvo ? [alvo.x, alvo.y] : [jogador.x + Math.cos(this.relogio) * 70, jogador.y + Math.sin(this.relogio) * 50];
    const a = Math.atan2(by - this.y, bx - this.x);
    this.alvo = [bx + Math.cos(a) * 85, by + Math.sin(a) * 85];
    this.prazo = 2;
    if (alvo && this.canto <= 0) { this.canto = 1.4; tocar('revoada'); }
  }

  curar() {
    if (this.folga < 1) return;
    this.folga -= 1;
    this.cena.curarPontos(this.dados.cura);
  }

  pousar(p, dt, n, atributos) {
    const { cena, forma: f } = this;
    if ((p.t += dt / 0.45) < 1) return;
    p.t = -1;
    p.sprite.setVisible(false);
    const raio = f.raioPena * atributos.area;
    cena.efeitos.anim('pena_estoura', 5, p.x, p.y, { escala: raio / 26, duracao: 0.3, camada: nitida, eco: false });
    cena.horda.noCirculo(p.x, p.y, raio, (e) => this.ferir(e, n.dano * f.pena, atributos, p.x, p.y, 20));
  }

  desenhar(tempo) {
    if (this.x === null) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    lembrar(this.rastro, x, y, 20);
    const g = this.cauda.clear().setVisible(true);
    // Três fitas de cauda, cada uma ondulando do seu lado.
    for (const [lado, cor, claro] of [[-1, 0x2ca888, 0xb8ffe0], [1, 0x2ca888, 0xb8ffe0], [0, 0xe0a030, 0xfff6c8]]) {
      const pontos = [];
      for (let i = 2; i < this.rastro.length / 2; i++) {
        const s = lado * (4 + i * 0.7) + Math.sin(tempo * 9 - i * 0.6) * 2.5;
        pontos.push(this.rastro[i * 2] - Math.sin(this.a) * s, this.rastro[i * 2 + 1] + Math.cos(this.a) * s - 14);
      }
      if (pontos.length > 2) fita(g, pontos, lado ? 3.4 : 5, [[1, cor], [0.45, claro]]);
    }
    const q = [0, 1, 2, 1][Math.floor(tempo * 7) % 4];
    this.ave.setVisible(true).setFrame(q).setPosition(x, y - 14).setRotation(this.a).setAlpha(Math.hypot(x - this.cena.jogador.x, y - 14 - this.cena.jogador.y) < 44 ? 0.6 : 1);
    this.sombra.setVisible(true).setPosition(x, y + 12);
    for (const p of this.penas) if (p.t >= 0) p.sprite.setFrame(Math.floor(tempo * 8) % 2).setPosition(Math.round(p.x + Math.sin(p.t * 7) * 5), Math.round(p.y - 26 * (1 - p.t))).setRotation(Math.sin(p.t * 7) * 0.5);
  }
}
