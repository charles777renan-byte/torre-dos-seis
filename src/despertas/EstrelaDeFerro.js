import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Ferro Magnético desperto: uma esfera imantada rola pela horda, gruda quem encosta e depois inverte os polos. */
export class EstrelaDeFerro extends forma(Poder, 'ferro') {
  constructor(cena, dados) {
    super(cena, dados);
    this.campo = this.risco(fundo);
    this.bola = this.imagem('esfera_ima', 0, 11.3);
    this.presos = []; // { e, serie, a, d }
    this.voando = []; // { e, serie, x, y, x2, y2, t }
    Object.assign(this, { x: null, y: 0, espera: 0, gira: 0, cheia: 0, tique: 0, busca: 0, alvo: null });
  }

  medidor() { return Math.min(1, Math.max(this.presos.length / this.forma.lota, this.cheia / this.forma.segura)); }

  get raio() { return this.forma.raio + this.presos.length * this.forma.porPreso; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.lancados(dt, n, atributos);
    if (this.espera > 0) { this.espera -= dt; return; }
    if (this.x === null) { this.x = jogador.x; this.y = jogador.y - 30; cena.efeitos.pedacos.explode(8, this.x, this.y); tocar('ferroMarca'); }
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) { this.busca = 0.5; this.alvo = this.procurar(jogador, horda); }
    const a = this.alvo ?? jogador;
    const [dx, dy] = [a.x - this.x, a.y - this.y];
    const d = Math.hypot(dx, dy) || 1;
    const longe = Math.hypot(jogador.x - this.x, jogador.y - this.y) > 260;
    const passo = Math.min(Math.max(0, d - (this.alvo ? 0 : 50)), f.velocidade * (longe ? 3 : 1) * dt);
    this.x += (dx / d) * passo;
    this.y += (dy / d) * passo;
    this.gira += (passo / 16) * (dx < 0 ? -1 : 1) + dt * 1.5;
    const raio = this.raio * Math.min(1.3, atributos.area);
    this.presos = this.presos.filter((p) => p.e.vivo && p.e.serie === p.serie);
    horda.noCirculo(this.x, this.y, raio * f.puxaAte, (e) => { if (!e.suspenso) horda.puxar(e, this.x, this.y, f.puxao, dt); });
    let encostou = this.presos.length > 0;
    horda.noCirculo(this.x, this.y, raio, (e) => {
      encostou = true;
      if (this.presos.length < f.lota && horda.suspender(e)) this.presos.push({ e, serie: e.serie, a: Math.atan2(e.y - this.y, e.x - this.x) - this.gira, d: raio * (0.55 + Math.random() * 0.4) });
    });
    for (const p of this.presos) {
      p.e.x = this.x + Math.cos(p.a + this.gira) * p.d;
      p.e.y = this.y + Math.sin(p.a + this.gira) * p.d * 0.85;
    }
    if ((this.tique -= dt) <= 0) {
      this.tique = f.ritmo * atributos.recarga;
      horda.noCirculo(this.x, this.y, raio + 6, (e) => this.ferir(e, n.dano * f.aperta, atributos, this.x, this.y, 0));
    }
    if (encostou) this.cheia += dt / atributos.recarga;
    if (this.presos.length >= f.lota || this.cheia >= f.segura) this.inverter(n, atributos);
  }

  /** O grupo mais cheio que não esteja já grudado nela. */
  procurar(jogador, horda) {
    const livres = horda.maisProximos(this.x, this.y, 170, 14).filter((e) => !e.suspenso && Math.hypot(e.x - jogador.x, e.y - jogador.y) < 230);
    return livres[Math.floor(livres.length / 2)] ?? horda.maisDenso(jogador.x, jogador.y, 220, 55);
  }

  inverter(n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos, jogador } = cena;
    const raio = f.raioFim * atributos.area;
    efeitos.anim('polo_inverte', 7, this.x, this.y, { escala: raio / 84, duracao: 0.5, camada: nitida, eco: false });
    efeitos.tremer(3.5, 220);
    tocar('ferro', this);
    horda.noCirculo(this.x, this.y, raio, (e) => { horda.prender(e, n.trava); this.ferir(e, n.dano * f.fim, atributos, this.x, this.y, 0); });
    for (const p of this.presos) {
      const { e } = p;
      if (!e.vivo || e.serie !== p.serie) continue;
      let a = p.a + this.gira;
      const cai = (r) => [this.x + Math.cos(r) * f.arremesso, this.y + Math.sin(r) * f.arremesso];
      let [x2, y2] = cai(a);
      if (Math.hypot(x2 - jogador.x, y2 - jogador.y) < 80) { a += Math.PI; [x2, y2] = cai(a); } // nunca em cima de você
      this.voando.push({ e, serie: e.serie, x: e.x, y: e.y, x2, y2, t: 0 });
    }
    this.presos = [];
    Object.assign(this, { espera: f.descanso * atributos.recarga, cheia: 0, x: null });
    this.bola.setVisible(false);
  }

  /** Cada um que ela atira é uma bala: fere quem está onde ele bate. */
  lancados(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    for (let i = this.voando.length - 1; i >= 0; i--) {
      const v = this.voando[i];
      if (!v.e.vivo || v.e.serie !== v.serie) { this.voando.splice(i, 1); continue; }
      v.t = Math.min(1, v.t + dt / 0.28);
      v.e.x = v.x + (v.x2 - v.x) * v.t;
      v.e.y = v.y + (v.y2 - v.y) * v.t;
      v.e.altura = Math.sin(v.t * Math.PI) * 16;
      if (v.t < 1) continue;
      this.voando.splice(i, 1);
      horda.soltar(v.e);
      efeitos.anim('batida_ferro', 6, v.x2, v.y2, { duracao: 0.32, camada: nitida, escala: atributos.area, eco: false });
      horda.noCirculo(v.x2, v.y2, dados.raioBatida * atributos.area, (e) => { horda.prender(e, n.trava * 0.6); this.ferir(e, n.dano * f.bala, atributos, this.x ?? v.x, this.y, 40); });
    }
  }

  desenhar(tempo) {
    const g = this.campo.clear().setVisible(this.x !== null);
    this.bola.setVisible(this.x !== null);
    if (this.x === null) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    const r = this.raio;
    const vira = this.medidor() > 0.8 && Math.floor(tempo * 14) % 2;
    this.bola.setFrame(vira ? 1 : 0).setPosition(x, y).setRotation(Math.round(this.gira * 5) / 5).setScale(r / 27).setAlpha(Math.hypot(x - this.cena.jogador.x, y - this.cena.jogador.y) < 40 ? 0.6 : 1);
    // Quatro arcos do campo, de um polo ao outro, correndo.
    const [ux, uy] = [Math.cos(this.gira), Math.sin(this.gira)];
    for (const lado of [-1, 1]) for (const abre of [1.5, 2.1]) for (let i = 0; i < 26; i++) {
      if ((i + Math.floor(tempo * 24)) % 4 === 0) continue;
      const b = (i / 25) * Math.PI;
      const px = Math.cos(b) * r * (0.9 + abre * 0.3 * Math.sin(b));
      const py = Math.sin(b) * r * abre * lado * 0.8;
      g.fillStyle(i < 13 ? 0xff5a4a : 0x6a9aff, 1).fillRect(Math.round(x + ux * px - uy * py) - 1, Math.round(y + uy * px + ux * py) - 1, 3, 3);
    }
  }

  destruir() {
    for (const v of [...this.presos, ...this.voando]) if (v.e.serie === v.serie) this.cena.horda.soltar(v.e);
    super.destruir();
  }
}
