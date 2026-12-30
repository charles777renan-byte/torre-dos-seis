import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Glaciar desperto: dois paredões correm um contra o outro com a horda no meio. Fechados, viram uma serra de gelo que depois estoura. */
export class GargantaBranca extends forma(Poder, 'glaciar') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.deitada = false; // a direção troca a cada vez
    this.blocos = Array.from({ length: this.forma.blocos * 2 }, () => this.imagem('paredao_gelo', 0, 11).setOrigin(0.5, 0.86));
    this.boca = null;
  }

  medidor() { return this.boca ? 1 : Math.max(0, Math.min(1, 1 - this.espera / this.forma.recarga)); }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if (this.boca) { this.andar(this.boca, dt, n, atributos); return; }
    if ((this.espera -= dt) > 0) return;
    const alvo = horda.maisDenso(jogador.x, jogador.y, f.alcance, 70);
    if (!alvo) return;
    this.deitada = !this.deitada;
    const area = Math.min(1.35, atributos.area);
    this.boca = { x: alvo.x, y: alvo.y, deitada: this.deitada, de: f.abre * area, l: f.abre * area, meia: ((f.blocos - 1) / 2) * f.vao * area, vao: f.vao * area, t: 0, golpe: 0, fechou: false };
    tocar('glaciar', alvo);
  }

  /** Quem está entre os paredões: "u" é a distância até o meio, "v" anda ao longo deles. */
  entre(b, folga, fn) {
    this.cena.horda.noCirculo(b.x, b.y, Math.hypot(b.l + folga, b.meia + 20), (e) => {
      const u = b.deitada ? e.y - b.y : e.x - b.x;
      const v = b.deitada ? e.x - b.x : e.y - b.y;
      if (Math.abs(v) <= b.meia + 18 && Math.abs(u) <= b.l + folga) fn(e, u);
    });
  }

  por(b, e, u) { if (b.deitada) e.y = b.y + u; else e.x = b.x + u; }

  andar(b, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    b.t += dt;
    if (b.fechou) {
      this.entre(b, 0, (e, u) => { if (!e.tipo.chefe && !e.suspenso) this.por(b, e, (u < 0 ? -1 : 1) * b.l); });
      if (b.t >= f.fica) this.estourar(b, n, atributos);
      return;
    }
    const k = Math.min(1, b.t / f.fecha);
    b.l = b.de + (f.fim - b.de) * k * k;
    const raspa = (b.golpe -= dt) <= 0;
    if (raspa) b.golpe = dados.ritmo;
    this.entre(b, 14, (e, u) => {
      if (!e.tipo.chefe && !e.suspenso && Math.abs(u) > b.l - 9) this.por(b, e, Math.sign(u) * Math.max(0, b.l - 9));
      if (raspa) this.ferir(e, n.dano * dados.raspa, atributos, b.x, b.y);
    });
    if (k >= 1) this.fechar(b, n, atributos);
  }

  fechar(b, n, atributos) {
    const { cena, dados, forma: f } = this;
    Object.assign(b, { fechou: true, t: 0 });
    const dentro = [];
    this.entre(b, 16, (e) => dentro.push(e));
    const dano = n.dano * (1 + dados.porPreso * Math.min(dados.limite, dentro.length));
    for (const e of dentro) { cena.horda.prender(e, n.congela, dano * 0.25 * atributos.dano, 'glaciar'); this.ferir(e, dano, atributos, b.x, b.y); }
    for (const s of [-1, 0, 1]) cena.efeitos.anim('garganta_bate', 6, b.x + (b.deitada ? s * b.meia * 0.7 : 0), b.y + (b.deitada ? 0 : s * b.meia * 0.7) - 14, { duracao: 0.36, camada: nitida, eco: false });
    cena.efeitos.tremer(4, 220);
    tocar('glaciarFecha', b);
  }

  estourar(b, n, atributos) {
    const { cena, forma: f } = this;
    this.boca = null;
    this.espera = f.recarga * atributos.recarga;
    const feridos = new Set();
    for (const s of [-1, -0.33, 0.33, 1]) {
      const [x, y] = [b.x + (b.deitada ? s * b.meia : 0), b.y + (b.deitada ? 0 : s * b.meia)];
      const raio = f.raioFim * atributos.area;
      cena.efeitos.anim('nova_gelo', 7, x, y, { escala: raio / 80, duracao: 0.4, camada: 12, eco: false });
      cena.efeitos.pedacos.explode(5, x, y);
      cena.horda.noCirculo(x, y, raio, (e) => { if (!feridos.has(e)) { feridos.add(e); this.ferir(e, n.dano * f.estouro, atributos, b.x, b.y, 80); } });
    }
    tocar('geloRacha', b);
  }

  desenhar(tempo) {
    const b = this.boca;
    const { blocos, fica } = this.forma;
    const { x, y } = this.cena.jogador;
    this.blocos.forEach((s, i) => {
      s.setVisible(Boolean(b));
      if (!b) return;
      const lado = i < blocos ? -1 : 1;
      const v = ((i % blocos) - (blocos - 1) / 2) * b.vao;
      const treme = b.fechou && b.t > fica - 0.35 ? Math.round(Math.sin(tempo * 60 + i)) : 0;
      const px = b.x + (b.deitada ? v : lado * b.l) + treme;
      const py = b.y + (b.deitada ? lado * b.l : v) + 8;
      s.setFrame(i % 3).setFlipX(lado < 0).setPosition(Math.round(px), Math.round(py)).setScale(1, b.fechou ? 1 : Math.min(1, b.t / 0.16)).setDepth(py - 8 > y ? 20.4 : 11 + v * 1e-4 + lado * 1e-3)
        .setAlpha(Math.abs(px - x) < 34 && py > y && py - 84 < y ? 0.5 : 1); // na sua frente, você aparece por trás do gelo
    });
  }
}
