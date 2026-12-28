import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Guarda Abissal desperta: os guardas embarcam num navio de gelo que navega por cima da horda, atira dos dois lados e atrai todo mundo. */
export class NauDosAfogados extends forma(Poder, 'guarda') {
  constructor(cena, dados) {
    super(cena, dados);
    this.esteira = this.risco(3.8);
    this.nau = { sprite: this.imagem('nau_afogados', 0, 11.4).setOrigin(0.5, 0.86), vivo: false, x: 0, y: 0, a: 0, provoca: this.forma.provoca };
    this.guardas = [this.nau]; // a marca da fusão pergunta por eles
    this.balas = Array.from({ length: 12 }, () => ({ sprite: this.imagem('bala_afogada', 0, nitida), t: -1 }));
    this.rastro = [];
    Object.assign(this, { salva: 0.8, destino: null, prazo: 0, fumo: 0 });
  }

  medidor() { return Math.max(0, Math.min(1, 1 - this.salva / this.forma.cada)); }

  avancar(dt, n, atributos) {
    const { cena, forma: f, nau } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.fumo -= dt;
    if (this.marcas.size > 300) this.marcas.clear();
    if (!nau.vivo) this.lancar();
    this.navegar(dt);
    horda.noCirculo(nau.x, nau.y, f.casco * atributos.area, (e) => {
      if (!this.pode(e, f.intervalo)) return;
      horda.prender(e, f.prende);
      this.ferir(e, n.dano * f.proa, atributos, nau.x, nau.y, 60);
    });
    if ((this.salva -= dt) <= 0) {
      const alvos = horda.maisProximos(nau.x, nau.y, f.alcance * Math.min(1.3, atributos.area), 40);
      if (alvos.length) { this.salva = f.cada * atributos.recarga; this.atirar(alvos); }
    }
    for (const b of this.balas) if (b.t >= 0) this.voar(b, dt, n, atributos);
    if (Math.hypot(nau.x - jogador.x, nau.y - jogador.y) > f.perde) { this.recolher(); }
  }

  lancar() {
    const { cena, nau } = this;
    const { jogador, aliados, efeitos } = cena;
    Object.assign(nau, { vivo: true, x: jogador.x - 70, y: jogador.y - 30, a: 0, nasce: 0.6 });
    this.rastro.length = 0;
    this.destino = null;
    nau.sprite.setVisible(true);
    aliados.push(nau);
    efeitos.sombras.explode(16, nau.x, nau.y);
    tocar('selo', nau);
  }

  recolher() {
    const { aliados } = this.cena;
    this.nau.vivo = false;
    this.nau.sprite.setVisible(false);
    aliados.splice(aliados.indexOf(this.nau), 1);
  }

  /** Mira um ponto depois do grupo mais cheio; sem ninguém, dá voltas em você. */
  navegar(dt) {
    const { cena, forma: f, nau } = this;
    const { jogador, horda } = cena;
    nau.nasce = Math.max(0, nau.nasce - dt);
    if (!this.destino || (this.prazo -= dt) <= 0 || Math.hypot(this.destino[0] - nau.x, this.destino[1] - nau.y) < 26) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, 190, 60);
      const [x, y] = alvo ? [alvo.x, alvo.y] : [jogador.x + Math.cos(this.relogio) * 90, jogador.y + Math.sin(this.relogio) * 60];
      const a = Math.atan2(y - nau.y, x - nau.x);
      const passa = alvo?.tipo.chefe ? 20 : 55;
      this.destino = [x + Math.cos(a) * passa, y + Math.sin(a) * passa];
      this.prazo = 1.8;
    }
    const quer = Math.atan2(this.destino[1] - nau.y, this.destino[0] - nau.x);
    const erro = Math.atan2(Math.sin(quer - nau.a), Math.cos(quer - nau.a));
    nau.a += Math.max(-f.curva * dt, Math.min(f.curva * dt, erro));
    nau.x += Math.cos(nau.a) * f.velocidade * dt;
    nau.y += Math.sin(nau.a) * f.velocidade * dt;
  }

  /** Metade da salva sai para cada bordo; sem gente num deles, tudo vai para o outro. */
  atirar(alvos) {
    const { nau, forma: f } = this;
    const lado = (e) => Math.sin(Math.atan2(e.y - nau.y, e.x - nau.x) - nau.a) > 0;
    const [um, outro] = [alvos.filter(lado), alvos.filter((e) => !lado(e))];
    for (let i = 0; i < f.canhoes * 2; i++) {
      const b = this.balas.find((q) => q.t < 0);
      const lista = (i % 2 ? um : outro).length ? (i % 2 ? um : outro) : alvos;
      if (!b) break;
      const e = lista[Math.floor(Math.random() * lista.length)];
      const onde = (Math.floor(i / 2) - (f.canhoes - 1) / 2) * 20;
      Object.assign(b, { t: 0, x: nau.x + Math.cos(nau.a) * onde, y: nau.y - 14, x2: e.x, y2: e.y });
      b.sprite.setVisible(true);
    }
    this.fumo = 0.2;
    tocar('guarda', nau);
  }

  voar(b, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    if ((b.t += dt / 0.34) < 1) return;
    b.t = -1;
    b.sprite.setVisible(false);
    const raio = f.raio * atributos.area;
    cena.efeitos.anim('nau_estoura', 6, b.x2, b.y2, { escala: raio / 42, duracao: 0.36, camada: nitida, eco: false });
    cena.horda.noCirculo(b.x2, b.y2, raio, (e) => { cena.horda.prender(e, dados.congela, n.explosao * 0.3 * atributos.dano, 'guarda'); this.ferir(e, n.explosao, atributos, b.x2, b.y2, 0); });
  }

  desenhar(tempo) {
    const { nau } = this;
    const g = this.esteira.clear().setVisible(nau.vivo);
    if (!nau.vivo) return;
    const [x, y] = [Math.round(nau.x), Math.round(nau.y)];
    lembrar(this.rastro, x, y, 34);
    if (this.rastro.length > 8) fita(g, this.rastro, 24, [[1, 0x2a3f8a], [0.8, 0x8fd8ff], [0.6, 0x3a5cb0]]);
    nau.sprite.setFrame((Math.floor(tempo * 5) % 3) + (this.fumo > 0 ? 3 : 0)).setFlipX(Math.cos(nau.a) < 0).setPosition(x, y + 14 + Math.round(Math.sin(tempo * 3) * 2) + Math.round(nau.nasce * 40)).setRotation(Math.sin(tempo * 2.2) * 0.04)
      .setAlpha(Math.hypot(x - this.cena.jogador.x, y - 20 - this.cena.jogador.y) < 52 ? 0.6 : 1 - nau.nasce).setDepth(y > this.cena.jogador.y ? 20.3 : 11.4);
    for (const b of this.balas) if (b.t >= 0) b.sprite.setFrame(Math.floor(tempo * 14) % 2).setPosition(Math.round(b.x + (b.x2 - b.x) * b.t), Math.round(b.y + (b.y2 - b.y) * b.t - Math.sin(b.t * Math.PI) * 26));
  }

  destruir() {
    if (this.nau.vivo) this.recolher();
    super.destruir();
  }
}
